import type { SchemaNode } from "../schemas/node.schema.js";
import { generateId } from "./uuid.js";

/** Deep-clone a node tree, assigning fresh UUIDs to every node. */
export function cloneTreeWithNewIds(node: SchemaNode): SchemaNode {
  return {
    ...node,
    id: generateId(),
    children: node.children.map(cloneTreeWithNewIds),
  };
}

/** Walk every node in the tree, calling the visitor function on each. */
export function walkTree(
  nodes: SchemaNode[],
  visitor: (node: SchemaNode, depth: number) => void,
  depth = 0,
): void {
  for (const node of nodes) {
    visitor(node, depth);
    walkTree(node.children, visitor, depth + 1);
  }
}

/** Find a node by ID anywhere in the tree. Returns undefined if not found. */
export function findNode(
  nodes: SchemaNode[],
  id: string,
): SchemaNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNode(node.children, id);
    if (found) return found;
  }
  return undefined;
}

/** Remove a node by ID from the tree. Returns a new tree without the node. */
export function removeNode(nodes: SchemaNode[], id: string): SchemaNode[] {
  return nodes
    .filter((node) => node.id !== id)
    .map((node) => ({
      ...node,
      children: removeNode(node.children, id),
    }));
}

/** Collect all node IDs in the tree. */
export function collectIds(nodes: SchemaNode[]): Set<string> {
  const ids = new Set<string>();
  walkTree(nodes, (node) => ids.add(node.id));
  return ids;
}
