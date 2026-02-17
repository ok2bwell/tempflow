import type { QuestionnaireInput, AIGeneratedKit, AIMessage } from "@tempflow/shared";
import { SYSTEM_PROMPT } from "./prompts/system-prompt.js";
import { buildKitGenerationPrompt } from "./prompts/kit-generation.prompt.js";
import { buildRefinementPrompt } from "./prompts/refinement.prompt.js";

export class PromptBuilder {
  buildKitGenerationMessages(input: QuestionnaireInput): AIMessage[] {
    return [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildKitGenerationPrompt(input) },
    ];
  }

  buildRefinementMessages(
    currentKit: AIGeneratedKit,
    userInstruction: string,
    history: AIMessage[],
  ): AIMessage[] {
    // Keep only the last 6 conversation messages to stay within token limits
    const recentHistory = history.slice(-6);

    return [
      { role: "system", content: SYSTEM_PROMPT },
      ...recentHistory,
      { role: "user", content: buildRefinementPrompt(currentKit, userInstruction) },
    ];
  }

  buildRetryMessages(
    originalMessages: AIMessage[],
    failedOutput: string,
    errors: string[],
  ): AIMessage[] {
    return [
      ...originalMessages,
      { role: "assistant", content: failedOutput },
      {
        role: "user",
        content: `The JSON you produced had these validation errors:\n${errors.join("\n")}\n\nPlease fix them and output the corrected COMPLETE JSON. Respond with ONLY valid JSON.`,
      },
    ];
  }
}
