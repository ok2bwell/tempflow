import { useCallback, useMemo, useRef } from "react";
import type { SchemaNode } from "@tempflow/shared";

export interface Snapshot {
  nodes: SchemaNode[];
  headerNodes: SchemaNode[];
  footerNodes: SchemaNode[];
}

const MAX_HISTORY = 50;
const DEBOUNCE_MS = 300;

export function useUndoRedo() {
  const undoStack = useRef<Snapshot[]>([]);
  const redoStack = useRef<Snapshot[]>([]);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSnapshot = useRef<Snapshot | null>(null);

  /** Flush any pending debounced snapshot into the undo stack. */
  const flush = useCallback(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
    if (pendingSnapshot.current) {
      undoStack.current.push(pendingSnapshot.current);
      if (undoStack.current.length > MAX_HISTORY) undoStack.current.shift();
      pendingSnapshot.current = null;
    }
  }, []);

  /** Push a snapshot onto the undo stack. Call BEFORE the mutation.
   *  Use debounce=true for rapid prop/style edits so they batch. */
  const pushSnapshot = useCallback((snapshot: Snapshot, debounce = false) => {
    if (debounce) {
      // For debounced: save the FIRST snapshot in a burst, ignore subsequent
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      } else {
        // First in the burst — capture this snapshot
        pendingSnapshot.current = snapshot;
      }
      debounceTimer.current = setTimeout(() => {
        // Burst ended — commit the pending snapshot
        if (pendingSnapshot.current) {
          undoStack.current.push(pendingSnapshot.current);
          if (undoStack.current.length > MAX_HISTORY) undoStack.current.shift();
          pendingSnapshot.current = null;
        }
        debounceTimer.current = null;
      }, DEBOUNCE_MS);
      // Any new mutation clears redo
      redoStack.current = [];
      return;
    }

    // Non-debounced: flush any pending debounce first, then push immediately
    flush();
    undoStack.current.push(snapshot);
    if (undoStack.current.length > MAX_HISTORY) undoStack.current.shift();
    redoStack.current = [];
  }, [flush]);

  /** Undo: pops from undo stack, pushes current to redo stack.
   *  Returns the snapshot to restore, or null if nothing to undo. */
  const undo = useCallback((current: Snapshot): Snapshot | null => {
    flush();
    const prev = undoStack.current.pop();
    if (!prev) return null;
    redoStack.current.push(current);
    return prev;
  }, [flush]);

  /** Redo: pops from redo stack, pushes current to undo stack.
   *  Returns the snapshot to restore, or null if nothing to redo. */
  const redo = useCallback((current: Snapshot): Snapshot | null => {
    const next = redoStack.current.pop();
    if (!next) return null;
    undoStack.current.push(current);
    return next;
  }, []);

  const canUndo = useCallback(
    () => undoStack.current.length > 0 || pendingSnapshot.current !== null,
    [],
  );

  const canRedo = useCallback(() => redoStack.current.length > 0, []);

  /** Reset all history (on page load or after save). */
  const clearHistory = useCallback(() => {
    undoStack.current = [];
    redoStack.current = [];
    pendingSnapshot.current = null;
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
      debounceTimer.current = null;
    }
  }, []);

  return useMemo(
    () => ({ pushSnapshot, undo, redo, canUndo, canRedo, clearHistory }),
    [pushSnapshot, undo, redo, canUndo, canRedo, clearHistory],
  );
}
