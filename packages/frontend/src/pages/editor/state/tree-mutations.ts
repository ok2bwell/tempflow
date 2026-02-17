import type { SchemaNode, NodeType } from "@tempflow/shared";
import { generateId, cloneTreeWithNewIds, removeNode } from "@tempflow/shared";
import { WIDGET_REGISTRY } from "@tempflow/shared";

export { removeNode };

/** Create a new node from the widget registry with a fresh ID. */
export function createNode(type: NodeType): SchemaNode {
  const meta = WIDGET_REGISTRY[type];
  return {
    id: generateId(),
    type,
    props: { ...meta.defaultProps } as Record<string, unknown>,
    style: { ...meta.defaultStyle } as SchemaNode["style"],
    children: [],
  };
}

/** Update a node's props immutably. Returns a new tree. */
export function updateNodeProps(
  nodes: SchemaNode[],
  nodeId: string,
  propsUpdate: Record<string, unknown>,
): SchemaNode[] {
  return nodes.map((node) => {
    if (node.id === nodeId) {
      return {
        ...node,
        props: { ...(node.props as Record<string, unknown>), ...propsUpdate },
      };
    }
    if (node.children.length > 0) {
      const updated = updateNodeProps(node.children, nodeId, propsUpdate);
      if (updated !== node.children) return { ...node, children: updated };
    }
    return node;
  });
}

/** Update a node's style immutably. Empty string values remove the key. Returns a new tree. */
export function updateNodeStyle(
  nodes: SchemaNode[],
  nodeId: string,
  styleUpdate: Record<string, string>,
): SchemaNode[] {
  return nodes.map((node) => {
    if (node.id === nodeId) {
      const current = { ...(node.style as Record<string, unknown>) };
      for (const [key, val] of Object.entries(styleUpdate)) {
        if (val === "") {
          delete current[key];
        } else {
          current[key] = val;
        }
      }
      return { ...node, style: current as SchemaNode["style"] };
    }
    if (node.children.length > 0) {
      const updated = updateNodeStyle(node.children, nodeId, styleUpdate);
      if (updated !== node.children) return { ...node, children: updated };
    }
    return node;
  });
}

/** Insert a child node into a parent container at the given index. Returns a new tree. */
export function insertChild(
  nodes: SchemaNode[],
  parentId: string,
  child: SchemaNode,
  index?: number,
): SchemaNode[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      const newChildren = [...node.children];
      const idx = index !== undefined ? Math.min(index, newChildren.length) : newChildren.length;
      newChildren.splice(idx, 0, child);
      return { ...node, children: newChildren };
    }
    if (node.children.length > 0) {
      const updated = insertChild(node.children, parentId, child, index);
      if (updated !== node.children) return { ...node, children: updated };
    }
    return node;
  });
}

/** Append a node at the root level, optionally at a specific index. */
export function appendAtRoot(nodes: SchemaNode[], child: SchemaNode, index?: number): SchemaNode[] {
  if (index !== undefined) {
    const result = [...nodes];
    result.splice(Math.min(index, result.length), 0, child);
    return result;
  }
  return [...nodes, child];
}

/** Insert a node beside a sibling (before or after). Works at any depth including root. */
export function insertBeside(
  nodes: SchemaNode[],
  siblingId: string,
  child: SchemaNode,
  position: "before" | "after",
): SchemaNode[] {
  // Check root level
  const rootIdx = nodes.findIndex((n) => n.id === siblingId);
  if (rootIdx !== -1) {
    const result = [...nodes];
    result.splice(position === "before" ? rootIdx : rootIdx + 1, 0, child);
    return result;
  }
  // Recurse into children
  return nodes.map((node) => {
    if (node.children.length === 0) return node;
    const childIdx = node.children.findIndex((c) => c.id === siblingId);
    if (childIdx !== -1) {
      const newChildren = [...node.children];
      newChildren.splice(position === "before" ? childIdx : childIdx + 1, 0, child);
      return { ...node, children: newChildren };
    }
    const updated = insertBeside(node.children, siblingId, child, position);
    if (updated !== node.children) return { ...node, children: updated };
    return node;
  });
}

/** Duplicate a node (deep clone with new IDs) placed right after the original. Returns [newTree, newNodeId]. */
export function duplicateNode(
  nodes: SchemaNode[],
  nodeId: string,
): [SchemaNode[], string] {
  let newId = "";
  const result = nodes.flatMap((node) => {
    if (node.id === nodeId) {
      const clone = cloneTreeWithNewIds(node);
      newId = clone.id;
      return [node, clone];
    }
    if (node.children.length > 0) {
      const [updated, clonedId] = duplicateNode(node.children, nodeId);
      if (clonedId) {
        newId = clonedId;
        return [{ ...node, children: updated }];
      }
    }
    return [node];
  });
  return [result, newId];
}

/** Move a node up (-1) or down (+1) among its siblings. Returns a new tree. */
export function reorderNode(
  nodes: SchemaNode[],
  nodeId: string,
  direction: -1 | 1,
): SchemaNode[] {
  const idx = nodes.findIndex((n) => n.id === nodeId);
  if (idx !== -1) {
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= nodes.length) return nodes;
    const result = [...nodes];
    [result[idx], result[newIdx]] = [result[newIdx], result[idx]];
    return result;
  }
  return nodes.map((node) => {
    if (node.children.length > 0) {
      const updated = reorderNode(node.children, nodeId, direction);
      if (updated !== node.children) return { ...node, children: updated };
    }
    return node;
  });
}

/** Find the parent of a node. Returns { parent, index } or null. */
export function findParent(
  nodes: SchemaNode[],
  nodeId: string,
  parentNode?: SchemaNode,
): { parent: SchemaNode; index: number } | null {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === nodeId && parentNode) {
      return { parent: parentNode, index: i };
    }
    const found = findParent(nodes[i].children, nodeId, nodes[i]);
    if (found) return found;
  }
  return null;
}

/** Move a node from its current position to a new parent at the given index. */
export function moveNodeToParent(
  nodes: SchemaNode[],
  nodeId: string,
  targetParentId: string,
  index: number,
): SchemaNode[] {
  const node = findNodeInTree(nodes, nodeId);
  if (!node) return nodes;
  const withoutNode = removeNode(nodes, nodeId);
  return insertChild(withoutNode, targetParentId, node, index);
}

/** Wrap a target node and a new node side by side in a Row container.
 *  If the target is already inside a flex-row parent, inserts beside it instead. */
export function wrapInRow(
  nodes: SchemaNode[],
  targetNodeId: string,
  newNode: SchemaNode,
  position: "left" | "right",
): [SchemaNode[], string] {
  // Check if the target's parent is already a flex row — if so, just insert beside
  const parentInfo = findParent(nodes, targetNodeId);
  if (parentInfo) {
    const parentStyle = parentInfo.parent.style as Record<string, unknown>;
    if (
      parentStyle.display === "flex" &&
      (parentStyle.flexDirection === "row" || parentStyle.flexDirection === undefined)
    ) {
      const idx = position === "left" ? parentInfo.index : parentInfo.index + 1;
      return [insertChild(nodes, parentInfo.parent.id, newNode, idx), newNode.id];
    }
  }

  // Also check root-level: if targetNode IS a root node AND the root is not in a row, wrap it
  const targetNode = findNodeInTree(nodes, targetNodeId);
  if (!targetNode) return [nodes, ""];

  // Create a Row container
  const rowNode: SchemaNode = {
    id: generateId(),
    type: "Row",
    props: {},
    style: {
      display: "flex",
      flexDirection: "row",
      gap: "16px",
      width: "100%",
      alignItems: "flex-start",
    },
    children: position === "left" ? [newNode, targetNode] : [targetNode, newNode],
  };

  // Replace the target node with the row node
  return [replaceNode(nodes, targetNodeId, rowNode), newNode.id];
}

/** Replace a node in the tree by its ID with a replacement node. */
function replaceNode(nodes: SchemaNode[], nodeId: string, replacement: SchemaNode): SchemaNode[] {
  return nodes.map((node) => {
    if (node.id === nodeId) return replacement;
    if (node.children.length > 0) {
      const updated = replaceNode(node.children, nodeId, replacement);
      if (updated !== node.children) return { ...node, children: updated };
    }
    return node;
  });
}

function findNodeInTree(nodes: SchemaNode[], id: string): SchemaNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNodeInTree(node.children, id);
    if (found) return found;
  }
  return undefined;
}
