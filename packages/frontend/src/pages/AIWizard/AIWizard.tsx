import React, { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import type { AIGeneratedKit, AIMessage, QuestionnaireInput } from "@tempflow/shared";
import { generateKit, refineKit } from "../../api/ai.api";
import { createSite, createPage } from "../../api/sites.api";
import { IndustryStep } from "./steps/IndustryStep";
import { StyleStep } from "./steps/StyleStep";
import { PagesStep } from "./steps/PagesStep";
import { SectionsStep } from "./steps/SectionsStep";
import { ReviewStep } from "./steps/ReviewStep";
import { GenerationPreview } from "./GenerationPreview";
import { RefinementChat } from "./RefinementChat";

interface WizardState {
  step: number;
  industry: string;
  businessName: string;
  businessDescription: string;
  stylePreference: string;
  colorMood: string;
  primaryColor: string;
  selectedPages: string[];
  sections: Record<string, boolean>;
  additionalNotes: string;
  status: "wizard" | "generating" | "preview" | "applying" | "error";
  generatedKit: AIGeneratedKit | null;
  refinementHistory: AIMessage[];
  refining: boolean;
  error: string | null;
}

type Action =
  | { type: "SET_FIELD"; field: string; value: unknown }
  | { type: "SET_STEP"; step: number }
  | { type: "SET_PAGES"; pages: string[] }
  | { type: "SET_SECTIONS"; sections: Record<string, boolean> }
  | { type: "SET_STATUS"; status: WizardState["status"] }
  | { type: "GENERATION_SUCCESS"; kit: AIGeneratedKit }
  | { type: "GENERATION_ERROR"; error: string }
  | { type: "REFINE_START"; message: string }
  | { type: "REFINE_SUCCESS"; kit: AIGeneratedKit }
  | { type: "REFINE_ERROR"; error: string };

const initialState: WizardState = {
  step: 0,
  industry: "",
  businessName: "",
  businessDescription: "",
  stylePreference: "modern",
  colorMood: "",
  primaryColor: "",
  selectedPages: ["home"],
  sections: {
    hero: true,
    features: true,
    cta: true,
    testimonials: false,
    pricing: false,
    faq: false,
    team: false,
    gallery: false,
  },
  additionalNotes: "",
  status: "wizard",
  generatedKit: null,
  refinementHistory: [],
  refining: false,
  error: null,
};

function reducer(state: WizardState, action: Action): WizardState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_PAGES":
      return { ...state, selectedPages: action.pages };
    case "SET_SECTIONS":
      return { ...state, sections: action.sections };
    case "SET_STATUS":
      return { ...state, status: action.status, error: null };
    case "GENERATION_SUCCESS":
      return {
        ...state,
        status: "preview",
        generatedKit: action.kit,
        error: null,
      };
    case "GENERATION_ERROR":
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

const STEPS = ["Business", "Style", "Pages", "Sections", "Review"];

export function AIWizard() {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);

  function handleFieldChange(field: string, value: string) {
    dispatch({ type: "SET_FIELD", field, value });
  }

  async function handleGenerate() {
    dispatch({ type: "SET_STATUS", status: "generating" });

    const input: QuestionnaireInput = {
      industry: state.industry,
      businessName: state.businessName,
      businessDescription: state.businessDescription,
      stylePreference: state.stylePreference as QuestionnaireInput["stylePreference"],
      colorPreference: {
        primary: state.primaryColor || undefined,
        mood: (state.colorMood || undefined) as QuestionnaireInput["colorPreference"] extends { mood?: infer M } ? M : never,
      },
      pagesNeeded: state.selectedPages as QuestionnaireInput["pagesNeeded"],
      sectionsPreference: state.sections as QuestionnaireInput["sectionsPreference"],
      additionalNotes: state.additionalNotes || undefined,
    };

    try {
      const kit = await generateKit(input);
      dispatch({ type: "GENERATION_SUCCESS", kit });
    } catch (err) {
      dispatch({
        type: "GENERATION_ERROR",
        error: err instanceof Error ? err.message : "Generation failed",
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
        type: "GENERATION_ERROR",
        error: err instanceof Error ? err.message : "Failed to create site",
      });
    }
  }

  // Preview / refinement view
  if (state.status === "preview" && state.generatedKit) {
    return (
      <div style={previewStyles.container}>
        <header style={previewStyles.header}>
          <button
            onClick={() => dispatch({ type: "SET_STATUS", status: "wizard" })}
            style={previewStyles.backBtn}
          >
            Back to wizard
          </button>
          <span style={previewStyles.title}>Generated Template</span>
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

  // Generating / applying loading
  if (state.status === "generating" || state.status === "applying") {
    return (
      <div style={wizardStyles.loadingContainer}>
        <div style={wizardStyles.spinner} />
        <h2 style={wizardStyles.loadingText}>
          {state.status === "generating"
            ? "Generating your template..."
            : "Creating your site..."}
        </h2>
        <p style={wizardStyles.loadingSub}>
          This may take 15-30 seconds
        </p>
      </div>
    );
  }

  // Wizard steps
  const canProceed = (() => {
    switch (state.step) {
      case 0:
        return (
          state.businessName.trim() &&
          state.industry.trim() &&
          state.businessDescription.trim().length >= 10
        );
      case 1:
        return !!state.stylePreference;
      case 2:
        return state.selectedPages.length >= 1;
      case 3:
        return true;
      case 4:
        return true;
      default:
        return false;
    }
  })();

  return (
    <div style={wizardStyles.container}>
      <header style={wizardStyles.header}>
        <button onClick={() => navigate("/")} style={wizardStyles.backBtn}>
          Cancel
        </button>
        <div style={wizardStyles.stepIndicator}>
          {STEPS.map((name, i) => (
            <span
              key={name}
              style={{
                ...wizardStyles.stepDot,
                ...(i === state.step ? wizardStyles.stepDotActive : {}),
                ...(i < state.step ? wizardStyles.stepDotDone : {}),
              }}
            >
              {name}
            </span>
          ))}
        </div>
        <div style={{ width: "60px" }} />
      </header>

      <main style={wizardStyles.content}>
        {state.error && <div style={wizardStyles.errorBanner}>{state.error}</div>}

        {state.step === 0 && (
          <IndustryStep
            industry={state.industry}
            businessName={state.businessName}
            businessDescription={state.businessDescription}
            onChange={handleFieldChange}
          />
        )}
        {state.step === 1 && (
          <StyleStep
            stylePreference={state.stylePreference}
            colorMood={state.colorMood}
            primaryColor={state.primaryColor}
            onChange={handleFieldChange}
          />
        )}
        {state.step === 2 && (
          <PagesStep
            selectedPages={state.selectedPages}
            onChange={(pages) => dispatch({ type: "SET_PAGES", pages })}
          />
        )}
        {state.step === 3 && (
          <SectionsStep
            sections={state.sections}
            onChange={(sections) =>
              dispatch({ type: "SET_SECTIONS", sections })
            }
          />
        )}
        {state.step === 4 && (
          <ReviewStep
            businessName={state.businessName}
            industry={state.industry}
            businessDescription={state.businessDescription}
            stylePreference={state.stylePreference}
            colorMood={state.colorMood}
            primaryColor={state.primaryColor}
            selectedPages={state.selectedPages}
            sections={state.sections}
            additionalNotes={state.additionalNotes}
            onNotesChange={(notes) =>
              handleFieldChange("additionalNotes", notes)
            }
          />
        )}
      </main>

      <footer style={wizardStyles.footer}>
        <button
          onClick={() => dispatch({ type: "SET_STEP", step: state.step - 1 })}
          style={wizardStyles.prevBtn}
          disabled={state.step === 0}
        >
          Back
        </button>

        {state.step < 4 ? (
          <button
            onClick={() =>
              dispatch({ type: "SET_STEP", step: state.step + 1 })
            }
            style={{
              ...wizardStyles.nextBtn,
              ...(!canProceed ? wizardStyles.disabledBtn : {}),
            }}
            disabled={!canProceed}
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleGenerate}
            style={{
              ...wizardStyles.generateBtn,
              ...(!canProceed ? wizardStyles.disabledBtn : {}),
            }}
            disabled={!canProceed}
          >
            Generate Template
          </button>
        )}
      </footer>
    </div>
  );
}

const wizardStyles: Record<string, React.CSSProperties> = {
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
  backBtn: {
    padding: "6px 16px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "14px",
    cursor: "pointer",
  },
  stepIndicator: { display: "flex", gap: "8px" },
  stepDot: {
    padding: "4px 12px",
    fontSize: "13px",
    borderRadius: "16px",
    color: "#888",
    background: "#f0f0f0",
  },
  stepDotActive: {
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
  },
  stepDotDone: { background: "#dcfce7", color: "#166534" },
  content: {
    flex: 1,
    maxWidth: "700px",
    margin: "0 auto",
    width: "100%",
    padding: "40px 24px",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    padding: "16px 32px",
    background: "#fff",
    borderTop: "1px solid #e5e5e5",
  },
  prevBtn: {
    padding: "10px 24px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",
  },
  nextBtn: {
    padding: "10px 32px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
  },
  generateBtn: {
    padding: "10px 32px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
  },
  disabledBtn: { opacity: 0.5, cursor: "not-allowed" },
  errorBanner: {
    padding: "12px 16px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: "8px",
    color: "#dc2626",
    fontSize: "14px",
    marginBottom: "16px",
  },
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
    borderTop: "4px solid #2563eb",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  loadingText: { fontSize: "22px", fontWeight: 600 },
  loadingSub: { fontSize: "14px", color: "#888" },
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
  previewPanel: {
    flex: 1,
    overflow: "auto",
    background: "#f5f5f5",
  },
  chatPanel: { width: "380px", background: "#fff" },
};
