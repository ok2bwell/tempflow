import React, { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import type { AIGeneratedKit, AIMessage } from "@tempflow/shared";
import { cloneFromUrl, refineKit } from "../api/ai.api";
import { createSite, createPage } from "../api/sites.api";
import { GenerationPreview } from "./AIWizard/GenerationPreview";
import { RefinementChat } from "./AIWizard/RefinementChat";

interface State {
  url: string;
  businessName: string;
  status: "form" | "cloning" | "preview" | "applying" | "error";
  generatedKit: AIGeneratedKit | null;
  refinementHistory: AIMessage[];
  refining: boolean;
  error: string | null;
}

type Action =
  | { type: "SET_FIELD"; field: string; value: string }
  | { type: "SET_STATUS"; status: State["status"] }
  | { type: "CLONE_SUCCESS"; kit: AIGeneratedKit }
  | { type: "CLONE_ERROR"; error: string }
  | { type: "REFINE_START"; message: string }
  | { type: "REFINE_SUCCESS"; kit: AIGeneratedKit }
  | { type: "REFINE_ERROR"; error: string };

const initialState: State = {
  url: "",
  businessName: "",
  status: "form",
  generatedKit: null,
  refinementHistory: [],
  refining: false,
  error: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_STATUS":
      return { ...state, status: action.status, error: null };
    case "CLONE_SUCCESS":
      return { ...state, status: "preview", generatedKit: action.kit, error: null };
    case "CLONE_ERROR":
      return { ...state, status: "error", error: action.error };
    case "REFINE_START":
      return {
        ...state,
        refining: true,
        refinementHistory: [
          ...state.refinementHistory,
          { role: "user", content: action.message },
        ],
      };
    case "REFINE_SUCCESS":
      return {
        ...state,
        refining: false,
        generatedKit: action.kit,
        refinementHistory: [
          ...state.refinementHistory,
          { role: "assistant", content: "Changes applied successfully." },
        ],
      };
    case "REFINE_ERROR":
      return {
        ...state,
        refining: false,
        refinementHistory: [
          ...state.refinementHistory,
          { role: "assistant", content: `Error: ${action.error}` },
        ],
      };
    default:
      return state;
  }
}

export function CloneWizard() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);

  async function handleClone() {
    if (!state.url.trim()) return;
    dispatch({ type: "SET_STATUS", status: "cloning" });
    try {
      const kit = await cloneFromUrl(
        state.url.trim(),
        state.businessName.trim() || undefined,
      );
      dispatch({ type: "CLONE_SUCCESS", kit });
    } catch (err) {
      dispatch({
        type: "CLONE_ERROR",
        error: err instanceof Error ? err.message : "Clone failed",
      });
    }
  }

  async function handleRefine(message: string) {
    if (!state.generatedKit) return;
    dispatch({ type: "REFINE_START", message });
    try {
      const kit = await refineKit(
        state.generatedKit,
        message,
        state.refinementHistory,
      );
      dispatch({ type: "REFINE_SUCCESS", kit });
    } catch (err) {
      dispatch({
        type: "REFINE_ERROR",
        error: err instanceof Error ? err.message : "Refinement failed",
      });
    }
  }

  async function handleApplyToSite() {
    if (!state.generatedKit) return;
    dispatch({ type: "SET_STATUS", status: "applying" });
    try {
      const kit = state.generatedKit;
      const site = await createSite({
        name: kit.kitName,
        globalStyles: kit.globalStyles as unknown as Record<string, unknown>,
      });
      for (const page of kit.pages) {
        await createPage(site._id, {
          title: page.title,
          slug: page.slug,
          schemaJson: page.tree as unknown[],
        });
      }
      navigate(`/sites/${site._id}`);
    } catch (err) {
      dispatch({
        type: "CLONE_ERROR",
        error: err instanceof Error ? err.message : "Failed to create site",
      });
    }
  }

  // Preview + refinement
  if (state.status === "preview" && state.generatedKit) {
    return (
      <div style={previewStyles.container}>
        <header style={previewStyles.header}>
          <button
            onClick={() => dispatch({ type: "SET_STATUS", status: "form" })}
            style={previewStyles.backBtn}
          >
            Back
          </button>
          <span style={previewStyles.title}>Cloned Template</span>
          <button onClick={handleApplyToSite} style={previewStyles.applyBtn}>
            Apply to Site
          </button>
        </header>
        <div style={previewStyles.body}>
          <div style={previewStyles.previewPanel}>
            <GenerationPreview kit={state.generatedKit} />
          </div>
          <div style={previewStyles.chatPanel}>
            <RefinementChat
              history={state.refinementHistory}
              loading={state.refining}
              onSend={handleRefine}
            />
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (state.status === "cloning" || state.status === "applying") {
    return (
      <div style={formStyles.loadingContainer}>
        <div style={formStyles.spinner} />
        <h2 style={formStyles.loadingText}>
          {state.status === "cloning"
            ? "Analyzing & cloning website..."
            : "Creating your site..."}
        </h2>
        <p style={formStyles.loadingSub}>
          {state.status === "cloning"
            ? "Scraping content, analyzing design, generating template"
            : "Setting up pages and content"}
        </p>
        <p style={formStyles.loadingSub}>This may take 20-40 seconds</p>
      </div>
    );
  }

  // Form
  const isValidUrl = (() => {
    try {
      const u = new URL(state.url);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  })();

  return (
    <div style={formStyles.container}>
      <header style={formStyles.header}>
        <button onClick={() => navigate("/")} style={formStyles.cancelBtn}>
          Cancel
        </button>
        <span style={formStyles.headerTitle}>Clone a Website with AI</span>
        <div style={{ width: 60 }} />
      </header>

      <main style={formStyles.content}>
        <div style={formStyles.card}>
          <div style={formStyles.iconWrap}>
            <span style={formStyles.icon}>&#x1F4CB;</span>
          </div>
          <h1 style={formStyles.title}>Clone a Website</h1>
          <p style={formStyles.subtitle}>
            Enter the URL of any website and our AI will analyze its design,
            content, and structure to create a replica in Tempflow.
          </p>

          {state.error && (
            <div style={formStyles.errorBanner}>{state.error}</div>
          )}

          <div style={formStyles.field}>
            <label style={formStyles.label}>Website URL *</label>
            <input
              type="url"
              value={state.url}
              onChange={(e) =>
                dispatch({ type: "SET_FIELD", field: "url", value: e.target.value })
              }
              placeholder="https://example.com"
              style={formStyles.input}
            />
            {state.url && !isValidUrl && (
              <span style={formStyles.hint}>Enter a valid URL starting with http:// or https://</span>
            )}
          </div>

          <div style={formStyles.field}>
            <label style={formStyles.label}>
              Business Name <span style={formStyles.optional}>(optional)</span>
            </label>
            <input
              type="text"
              value={state.businessName}
              onChange={(e) =>
                dispatch({
                  type: "SET_FIELD",
                  field: "businessName",
                  value: e.target.value,
                })
              }
              placeholder="Leave blank to keep the original name"
              style={formStyles.input}
            />
            <span style={formStyles.hint}>
              Override the business name in the cloned site
            </span>
          </div>

          <button
            onClick={handleClone}
            disabled={!isValidUrl}
            style={{
              ...formStyles.cloneBtn,
              ...(!isValidUrl ? formStyles.disabledBtn : {}),
            }}
          >
            Clone with AI
          </button>
        </div>
      </main>
    </div>
  );
}

const formStyles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    background: "#f9fafb",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
  },
  cancelBtn: {
    padding: "6px 16px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    cursor: "pointer",
  },
  headerTitle: { fontWeight: 600, fontSize: "16px" },
  content: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 24px",
  },
  card: {
    background: "#fff",
    borderRadius: "16px",
    border: "1px solid #e5e5e5",
    padding: "48px 40px",
    maxWidth: "520px",
    width: "100%",
    textAlign: "center",
  },
  iconWrap: {
    width: "64px",
    height: "64px",
    borderRadius: "16px",
    background: "#eff6ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 20px",
  },
  icon: { fontSize: "28px" },
  title: { fontSize: "24px", fontWeight: 700, marginBottom: "8px" },
  subtitle: {
    fontSize: "14px",
    color: "#666",
    lineHeight: "1.6",
    marginBottom: "28px",
  },
  errorBanner: {
    padding: "12px 16px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    color: "#dc2626",
    fontSize: "14px",
    marginBottom: "16px",
    textAlign: "left",
  },
  field: {
    marginBottom: "20px",
    textAlign: "left",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "6px",
    color: "#333",
  },
  optional: { fontWeight: 400, color: "#888" },
  input: {
    width: "100%",
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  },
  hint: {
    display: "block",
    fontSize: "12px",
    color: "#888",
    marginTop: "4px",
  },
  cloneBtn: {
    width: "100%",
    padding: "12px 24px",
    background: "#7c3aed",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    marginTop: "8px",
  },
  disabledBtn: { opacity: 0.5, cursor: "not-allowed" },
  loadingContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    gap: "16px",
  },
  spinner: {
    width: "48px",
    height: "48px",
    border: "4px solid #e5e5e5",
    borderTop: "4px solid #7c3aed",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: { fontSize: "22px", fontWeight: 600 },
  loadingSub: { fontSize: "14px", color: "#888", margin: 0 },
};

const previewStyles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 24px",
    background: "#1e1e2e",
    color: "#fff",
  },
  backBtn: {
    padding: "6px 16px",
    background: "transparent",
    border: "1px solid #555",
    borderRadius: "6px",
    color: "#ccc",
    fontSize: "13px",
    cursor: "pointer",
  },
  title: { fontWeight: 600, fontSize: "15px" },
  applyBtn: {
    padding: "8px 24px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    cursor: "pointer",
  },
  body: { display: "flex", flex: 1, overflow: "hidden" },
  previewPanel: { flex: 1, overflow: "auto", background: "#f5f5f5" },
  chatPanel: { width: "380px", background: "#fff" },
};
