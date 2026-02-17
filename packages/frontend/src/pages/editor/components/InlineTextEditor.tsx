import React, { useRef, useEffect } from "react";

interface InlineTextEditorProps {
  initialText: string;
  onCommit: (newText: string) => void;
  onCancel: () => void;
}

export function InlineTextEditor({ initialText, onCommit, onCancel }: InlineTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.textContent = initialText;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
  }, []);

  const commit = () => {
    const newText = ref.current?.textContent ?? initialText;
    onCommit(newText);
  };

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      style={{
        outline: "2px solid #2563eb",
        outlineOffset: "2px",
        minHeight: "1em",
        cursor: "text",
        whiteSpace: "pre-wrap",
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          commit();
        }
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain");
        document.execCommand("insertText", false, text);
      }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
