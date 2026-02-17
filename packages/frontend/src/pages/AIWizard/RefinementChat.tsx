import React, { useState } from "react";
import type { AIMessage } from "@tempflow/shared";

interface Props {
  history: AIMessage[];
  loading: boolean;
  onSend: (message: string) => void;
}

export function RefinementChat({ history, loading, onSend }: Props) {
  const [input, setInput] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input.trim());
    setInput("");
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Refine your template</h3>
        <p style={styles.sub}>
          Describe changes you'd like to make
        </p>
      </div>

      <div style={styles.messages}>
        {history
          .filter((m) => m.role !== "system")
          .map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.message,
                ...(msg.role === "user" ? styles.userMessage : styles.aiMessage),
              }}
            >
              <span style={styles.messageRole}>
                {msg.role === "user" ? "You" : "AI"}
              </span>
              <p style={styles.messageText}>{msg.content}</p>
            </div>
          ))}
        {loading && (
          <div style={{ ...styles.message, ...styles.aiMessage }}>
            <span style={styles.messageRole}>AI</span>
            <p style={styles.messageText}>Applying changes...</p>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} style={styles.inputRow}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Make the hero taller and change colors to blue..."
          style={styles.input}
          disabled={loading}
        />
        <button type="submit" style={styles.sendBtn} disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100%",
    borderLeft: "1px solid #e5e5e5",
  },
  header: { padding: "14px 16px", borderBottom: "1px solid #eee" },
  title: { fontSize: "15px", fontWeight: 600 },
  sub: { fontSize: "12px", color: "#888", marginTop: "2px" },
  messages: {
    flex: 1,
    overflow: "auto",
    padding: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  message: {
    padding: "10px 14px",
    borderRadius: "10px",
    maxWidth: "90%",
  },
  userMessage: {
    background: "#2563eb",
    color: "#fff",
    alignSelf: "flex-end",
  },
  aiMessage: {
    background: "#f0f0f0",
    alignSelf: "flex-start",
  },
  messageRole: {
    fontSize: "11px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    opacity: 0.7,
  },
  messageText: { fontSize: "14px", margin: "4px 0 0" },
  inputRow: {
    display: "flex",
    gap: "8px",
    padding: "12px",
    borderTop: "1px solid #eee",
  },
  input: {
    flex: 1,
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
  },
  sendBtn: {
    padding: "10px 20px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
  },
};
