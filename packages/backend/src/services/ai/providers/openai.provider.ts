import OpenAI from "openai";
import type {
  AIProvider,
  AIProviderConfig,
  AICompletionOptions,
  AICompletionResult,
} from "../ai-provider.interface.js";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  private client: OpenAI;
  private config: AIProviderConfig;

  constructor(config: AIProviderConfig) {
    this.config = config;
    this.client = new OpenAI({ apiKey: config.apiKey });
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] =
      options.messages.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      }));

    const response = await this.client.chat.completions.create({
      model: this.config.model,
      max_tokens: options.maxTokens ?? this.config.maxTokens,
      temperature: options.temperature ?? this.config.temperature,
      messages,
      ...(options.jsonMode
        ? { response_format: { type: "json_object" as const } }
        : {}),
    });

    const choice = response.choices[0];

    return {
      content: choice?.message?.content ?? "",
      usage: {
        promptTokens: response.usage?.prompt_tokens ?? 0,
        completionTokens: response.usage?.completion_tokens ?? 0,
        totalTokens: response.usage?.total_tokens ?? 0,
      },
      finishReason: choice?.finish_reason === "stop" ? "stop" : "length",
    };
  }
}
