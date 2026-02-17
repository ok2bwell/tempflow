import { useEffect, useState, useCallback, useRef } from "react";
import { getPage, updatePage, getSite, updateSite, type PageResponse } from "../../../api/sites.api";
import type { SchemaNode, NodeType } from "@tempflow/shared";
import { findNode } from "@tempflow/shared";
import * as mutations from "./tree-mutations";
import { useUndoRedo } from "./use-undo-redo";

type Breakpoint = "desktop" | "tablet" | "mobile";

export type NodeZone = "header" | "page" | "footer";

export interface EditorState {
  page: PageResponse | null;
  nodes: SchemaNode[];
  headerNodes: SchemaNode[];
  footerNodes: SchemaNode[];
  error: string | null;
  loading: boolean;

  selectedNodeId: string | null;
  selectNode: (id: string | null) => void;
  /** Returns which zone the selected node belongs to */
  selectedNodeZone: NodeZone | null;

  editingNodeId: string | null;
  startInlineEdit: (id: string) => void;
  finishInlineEdit: () => void;

  updateProps: (nodeId: string, props: Record<string, unknown>) => void;
  updateStyle: (nodeId: string, style: Record<string, string>) => void;
  deleteNode: (nodeId: string) => void;
  duplicateNode: (nodeId: string) => void;
  reorderNode: (nodeId: string, direction: -1 | 1) => void;
  insertChild: (parentId: string, type: NodeType, index?: number) => void;
  insertBeside: (siblingId: string, type: NodeType, position: "before" | "after") => void;
  addRootNode: (type: NodeType, index?: number) => void;
  addHeaderNode: (type: NodeType, index?: number) => void;
  addFooterNode: (type: NodeType, index?: number) => void;
  wrapInRow: (targetNodeId: string, type: NodeType, position: "left" | "right") => void;
  moveNodeToParent: (nodeId: string, newParentId: string, index: number) => void;
  replaceAllNodes: (nodes: SchemaNode[]) => void;

  dirty: boolean;
  saving: boolean;
  saved: boolean;
  handleSave: () => Promise<void>;

  canUndo: boolean;
  canRedo: boolean;
  handleUndo: () => void;
  handleRedo: () => void;

  breakpoint: Breakpoint;
  setBreakpoint: (bp: Breakpoint) => void;

  draggedWidgetType: NodeType | null;
  setDraggedWidgetType: (type: NodeType | null) => void;
}

function normalizeNodes(raw: unknown[]): SchemaNode[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeNode);
}

function normalizeNode(raw: unknown): SchemaNode {
  const n = raw as Record<string, unknown>;
  return {
    id: String(n.id ?? ""),
    type: String(n.type ?? "Container") as SchemaNode["type"],
    props: (n.props && typeof n.props === "object" ? n.props : {}) as Record<string, unknown>,
    style: (n.style && typeof n.style === "object" ? n.style : {}) as SchemaNode["style"],
    children: Array.isArray(n.children) ? normalizeNodes(n.children) : [],
  };
}

export function useEditorState(pageId: string | undefined): EditorState {
  const [page, setPage] = useState<PageResponse | null>(null);
  const [nodes, setNodes] = useState<SchemaNode[]>([]);
  const [headerNodes, setHeaderNodes] = useState<SchemaNode[]>([]);
  const [footerNodes, setFooterNodes] = useState<SchemaNode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [siteDirty, setSiteDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [breakpoint, setBreakpoint] = useState<Breakpoint>("desktop");
  const [draggedWidgetType, setDraggedWidgetType] = useState<NodeType | null>(null);
  const [historyVersion, setHistoryVersion] = useState(0);
  const siteIdRef = useRef<string>("");

  // Refs to track latest values for snapshot capture (avoids stale closures)
  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;
  const headerNodesRef = useRef(headerNodes);
  headerNodesRef.current = headerNodes;
  const footerNodesRef = useRef(footerNodes);
  footerNodesRef.current = footerNodes;

  const history = useUndoRedo();

  /** Get a snapshot of the current state */
  const getSnapshot = useCallback(() => ({
    nodes: nodesRef.current,
    headerNodes: headerNodesRef.current,
    footerNodes: footerNodesRef.current,
  }), []);

  /** Determine which zone a node lives in */
  const findNodeZone = useCallback((nodeId: string): NodeZone | null => {
    if (findNode(headerNodes, nodeId)) return "header";
    if (findNode(nodes, nodeId)) return "page";
    if (findNode(footerNodes, nodeId)) return "footer";
    return null;
  }, [headerNodes, nodes, footerNodes]);

  /** Get the correct setter for a zone */
  const getMutator = useCallback((zone: NodeZone) => {
    if (zone === "header") return { set: setHeaderNodes, markDirty: () => setSiteDirty(true) };
    if (zone === "footer") return { set: setFooterNodes, markDirty: () => setSiteDirty(true) };
    return { set: setNodes, markDirty: () => setDirty(true) };
  }, []);

  /** Zone-aware mutate helper (with undo snapshot) */
  const zoneMutate = useCallback((nodeId: string, fn: (prev: SchemaNode[]) => SchemaNode[], debounce = false) => {
    const zone = findNodeZone(nodeId);
    if (!zone) return;
    history.pushSnapshot(getSnapshot(), debounce);
    const { set, markDirty } = getMutator(zone);
    set(fn);
    markDirty();
    setHistoryVersion((v) => v + 1);
  }, [findNodeZone, getMutator, history, getSnapshot]);

  useEffect(() => {
    if (!pageId) return;
    setLoading(true);
    getPage(pageId)
      .then((p) => {
        setPage(p);
        const raw = p.schemaJson;
        setNodes(normalizeNodes(Array.isArray(raw) ? (raw as unknown[]) : []));
        setDirty(false);
        history.clearHistory();
        // Load site header/footer
        if (p.siteId) {
          siteIdRef.current = p.siteId;
          getSite(p.siteId).then((site) => {
            setHeaderNodes(normalizeNodes(Array.isArray(site.headerJson) ? site.headerJson : []));
            setFooterNodes(normalizeNodes(Array.isArray(site.footerJson) ? site.footerJson : []));
            setSiteDirty(false);
          }).catch(() => {});
        }
      })
      .catch((err) => {
        setError(err.message || "Failed to load page");
      })
      .finally(() => setLoading(false));
  }, [pageId, history]);

  const mutate = useCallback((fn: (prev: SchemaNode[]) => SchemaNode[], debounce = false) => {
    history.pushSnapshot(getSnapshot(), debounce);
    setNodes(fn);
    setDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  const mutateHeader = useCallback((fn: (prev: SchemaNode[]) => SchemaNode[], debounce = false) => {
    history.pushSnapshot(getSnapshot(), debounce);
    setHeaderNodes(fn);
    setSiteDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  const mutateFooter = useCallback((fn: (prev: SchemaNode[]) => SchemaNode[], debounce = false) => {
    history.pushSnapshot(getSnapshot(), debounce);
    setFooterNodes(fn);
    setSiteDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  const selectNode = useCallback((id: string | null) => {
    setSelectedNodeId(id);
    if (editingNodeId && editingNodeId !== id) setEditingNodeId(null);
  }, [editingNodeId]);

  const startInlineEdit = useCallback((id: string) => {
    setEditingNodeId(id);
    setSelectedNodeId(id);
  }, []);

  const finishInlineEdit = useCallback(() => {
    setEditingNodeId(null);
  }, []);

  const updateProps = useCallback((nodeId: string, props: Record<string, unknown>) => {
    const fn = (prev: SchemaNode[]) => {
      let tree = mutations.updateNodeProps(prev, nodeId, props);
      // Sync Grid columns prop → gridTemplateColumns style
      if (props.columns !== undefined) {
        const cols = Number(props.columns) || 2;
        tree = mutations.updateNodeStyle(tree, nodeId, {
          gridTemplateColumns: Array(cols).fill("1fr").join(" "),
        });
      }
      return tree;
    };
    zoneMutate(nodeId, fn, true); // debounce prop updates
  }, [zoneMutate]);

  const updateStyle = useCallback((nodeId: string, style: Record<string, string>) => {
    zoneMutate(nodeId, (prev) => mutations.updateNodeStyle(prev, nodeId, style), true); // debounce style updates
  }, [zoneMutate]);

  const deleteNode = useCallback((nodeId: string) => {
    zoneMutate(nodeId, (prev) => mutations.removeNode(prev, nodeId));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
    if (editingNodeId === nodeId) setEditingNodeId(null);
  }, [zoneMutate, selectedNodeId, editingNodeId]);

  const duplicateNodeAction = useCallback((nodeId: string) => {
    zoneMutate(nodeId, (prev) => {
      const [newTree, newId] = mutations.duplicateNode(prev, nodeId);
      if (newId) setTimeout(() => setSelectedNodeId(newId), 0);
      return newTree;
    });
  }, [zoneMutate]);

  const reorderNodeAction = useCallback((nodeId: string, direction: -1 | 1) => {
    zoneMutate(nodeId, (prev) => mutations.reorderNode(prev, nodeId, direction));
  }, [zoneMutate]);

  const insertChildAction = useCallback((parentId: string, type: NodeType, index?: number) => {
    const newNode = mutations.createNode(type);
    zoneMutate(parentId, (prev) => mutations.insertChild(prev, parentId, newNode, index));
    setTimeout(() => setSelectedNodeId(newNode.id), 0);
  }, [zoneMutate]);

  const insertBesideAction = useCallback((siblingId: string, type: NodeType, position: "before" | "after") => {
    const newNode = mutations.createNode(type);
    zoneMutate(siblingId, (prev) => mutations.insertBeside(prev, siblingId, newNode, position));
    setTimeout(() => setSelectedNodeId(newNode.id), 0);
  }, [zoneMutate]);

  const addRootNode = useCallback((type: NodeType, index?: number) => {
    const newNode = mutations.createNode(type);
    mutate((prev) => mutations.appendAtRoot(prev, newNode, index));
    setTimeout(() => setSelectedNodeId(newNode.id), 0);
  }, [mutate]);

  const addHeaderNode = useCallback((type: NodeType, index?: number) => {
    const newNode = mutations.createNode(type);
    mutateHeader((prev) => mutations.appendAtRoot(prev, newNode, index));
    setTimeout(() => setSelectedNodeId(newNode.id), 0);
  }, [mutateHeader]);

  const addFooterNode = useCallback((type: NodeType, index?: number) => {
    const newNode = mutations.createNode(type);
    mutateFooter((prev) => mutations.appendAtRoot(prev, newNode, index));
    setTimeout(() => setSelectedNodeId(newNode.id), 0);
  }, [mutateFooter]);

  const wrapInRowAction = useCallback((targetNodeId: string, type: NodeType, position: "left" | "right") => {
    const newNode = mutations.createNode(type);
    zoneMutate(targetNodeId, (prev) => {
      const [newTree, newId] = mutations.wrapInRow(prev, targetNodeId, newNode, position);
      if (newId) setTimeout(() => setSelectedNodeId(newId), 0);
      return newTree;
    });
  }, [zoneMutate]);

  const moveNodeToParentAction = useCallback((nodeId: string, newParentId: string, index: number) => {
    zoneMutate(nodeId, (prev) => mutations.moveNodeToParent(prev, nodeId, newParentId, index));
  }, [zoneMutate]);

  const replaceAllNodes = useCallback((newNodes: SchemaNode[]) => {
    history.pushSnapshot(getSnapshot());
    setNodes(normalizeNodes(newNodes as unknown[]));
    setDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  /* ── Undo / Redo ────────────────────────────────────────────────── */

  const handleUndo = useCallback(() => {
    const snapshot = history.undo(getSnapshot());
    if (!snapshot) return;
    setNodes(snapshot.nodes);
    setHeaderNodes(snapshot.headerNodes);
    setFooterNodes(snapshot.footerNodes);
    setDirty(true);
    setSiteDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  const handleRedo = useCallback(() => {
    const snapshot = history.redo(getSnapshot());
    if (!snapshot) return;
    setNodes(snapshot.nodes);
    setHeaderNodes(snapshot.headerNodes);
    setFooterNodes(snapshot.footerNodes);
    setDirty(true);
    setSiteDirty(true);
    setHistoryVersion((v) => v + 1);
  }, [history, getSnapshot]);

  const handleSave = useCallback(async () => {
    if (!page || !pageId) return;
    setSaving(true);
    try {
      const promises: Promise<unknown>[] = [];
      if (dirty) {
        promises.push(updatePage(pageId, { schemaJson: nodes as unknown[] }));
      }
      if (siteDirty && siteIdRef.current) {
        promises.push(
          updateSite(siteIdRef.current, {
            headerJson: headerNodes as unknown[],
            footerJson: footerNodes as unknown[],
          }),
        );
      }
      await Promise.all(promises);
      setDirty(false);
      setSiteDirty(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }, [page, pageId, nodes, dirty, siteDirty, headerNodes, footerNodes]);

  const selectedNodeZone = selectedNodeId ? findNodeZone(selectedNodeId) : null;

  // Derive canUndo/canRedo (historyVersion triggers re-evaluation)
  const _hv = historyVersion; // referenced so React knows this depends on it
  void _hv;
  const canUndo = history.canUndo();
  const canRedo = history.canRedo();

  return {
    page,
    nodes,
    headerNodes,
    footerNodes,
    error,
    loading,
    selectedNodeId,
    selectNode,
    selectedNodeZone,
    editingNodeId,
    startInlineEdit,
    finishInlineEdit,
    updateProps,
    updateStyle,
    deleteNode,
    duplicateNode: duplicateNodeAction,
    reorderNode: reorderNodeAction,
    insertChild: insertChildAction,
    insertBeside: insertBesideAction,
    addRootNode,
    addHeaderNode,
    addFooterNode,
    wrapInRow: wrapInRowAction,
    moveNodeToParent: moveNodeToParentAction,
    replaceAllNodes,
    dirty: dirty || siteDirty,
    saving,
    saved,
    handleSave,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo,
    breakpoint,
    setBreakpoint,
    draggedWidgetType,
    setDraggedWidgetType,
  };
}
