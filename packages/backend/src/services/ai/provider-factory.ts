import type { EnvConfig } from "../../config/env.js";
import type { AIProvider } from "./ai-provider.interface.js";
import { ClaudeProvider } from "./providers/claude.provider.js";
import { OpenAIProvider } from "./providers/openai.provider.js";

export function createAIProvider(config: EnvConfig): AIProvider {
  switch (config.AI_PROVIDER) {
    case "claude":
      if (!config.ANTHROPIC_API_KEY) {
        throw new Error("ANTHROPIC_API_KEY is required when AI_PROVIDER=claude");
      }
      return new ClaudeProvider({
        apiKey: config.ANTHROPIC_API_KEY,
        model: config.CLAUDE_MODEL,
        maxTokens: config.AI_MAX_TOKENS,
        temperature: config.AI_TEMPERATURE,
      });
    case "openai":
      if (!config.OPENAI_API_KEY) {
        throw new Error("OPENAI_API_KEY is required when AI_PROVIDER=openai");
      }
      return new OpenAIProvider({
        apiKey: config.OPENAI_API_KEY,
        model: config.OPENAI_MODEL,
        maxTokens: config.AI_MAX_TOKENS,
        temperature: config.AI_TEMPERATURE,
      });
    default:
      throw new Error(`Unknown AI provider: ${config.AI_PROVIDER}`);
  }
}
