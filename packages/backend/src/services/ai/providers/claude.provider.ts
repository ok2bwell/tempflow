import Anthropic from "@anthropic-ai/sdk";
import type {
  AIProvider,
  AIProviderConfig,
  AICompletionOptions,
  AICompletionResult,
} from "../ai-provider.interface.js";

export class ClaudeProvider implements AIProvider {
  readonly name = "claude";
  private client: Anthropic;
  private config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
    this.client = new Anthropic({ apiKey: config.apiKey });
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    // Claude takes system as a top-level param, not a message
    const systemMessage = options.messages.find((m) => m.role === "system");
    const conversationMessages = options.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

    let system = systemMessage?.content ?? "";
    if (options.jsonMode) {
      system +=
        "\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no explanations, no code fences.";
    }

    const response = await this.client.messages.create({
      model: this.config.model,
      max_tokens: options.maxTokens ?? this.config.maxTokens,
      temperature: options.temperature ?? this.config.temperature,
      system,
      messages: conversationMessages,
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const content = textBlock ? textBlock.text : "";

    return {
      content,
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens:
          response.usage.input_tokens + response.usage.output_tokens,
      },
      finishReason: response.stop_reason === "end_turn" ? "stop" : "length",
    };
  }
}
