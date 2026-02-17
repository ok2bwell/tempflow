import type { QuestionnaireInput, AIGeneratedKit, AIMessage } from "@tempflow/shared";
import { apiFetch } from "./client";

export function generateKit(input: QuestionnaireInput): Promise<AIGeneratedKit> {
  return apiFetch<AIGeneratedKit>("/ai/generate-kit", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function cloneFromUrl(
  url: string,
  businessName?: string,
): Promise<AIGeneratedKit> {
  return apiFetch<AIGeneratedKit>("/ai/clone-from-url", {
    method: "POST",
    body: JSON.stringify({ url, businessName }),
  });
}

export function refineKit(
  currentKit: AIGeneratedKit,
  prompt: string,
  history: AIMessage[],
): Promise<AIGeneratedKit> {
  return apiFetch<AIGeneratedKit>("/ai/refine", {
    method: "POST",
    body: JSON.stringify({ currentKit, prompt, history }),
  });
}

export interface GeneratedPage {
  title: string;
  schemaJson: unknown[];
}

export function generatePage(
  pageType: string,
  businessName?: string,
  industry?: string,
): Promise<GeneratedPage> {
  return apiFetch<GeneratedPage>("/ai/generate-page", {
    method: "POST",
    body: JSON.stringify({ pageType, businessName, industry }),
  });
}
