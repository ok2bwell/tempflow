import type {
  QuestionnaireInput,
  AIGeneratedKit,
  AIMessage,
} from "@tempflow/shared";
import { questionnaireSchema } from "@tempflow/shared";
import type { AIProvider } from "./ai-provider.interface.js";
import { PromptBuilder } from "./prompt-builder.js";
import { OutputParser } from "./output-parser.js";
import { scrapeUrl } from "./scraper.js";
import { buildClonePrompt } from "./prompts/clone.prompt.js";
import { SYSTEM_PROMPT } from "./prompts/system-prompt.js";
import {
  PAGE_GENERATION_SYSTEM_PROMPT,
  buildPageGenerationPrompt,
} from "./prompts/page-generation.prompt.js";

export class AIService {
  private provider: AIProvider;
  private promptBuilder: PromptBuilder;
  private outputParser: OutputParser;

  constructor(provider: AIProvider) {
    this.provider = provider;
    this.promptBuilder = new PromptBuilder();
    this.outputParser = new OutputParser();
  }

  async generateKit(input: QuestionnaireInput): Promise<AIGeneratedKit> {
    // Validate input
    const validated = questionnaireSchema.parse(input);

    // Build messages
    const messages =
      this.promptBuilder.buildKitGenerationMessages(validated);

    // Call with retry
    return this.callWithRetry(messages);
  }

  async refineKit(
    currentKit: AIGeneratedKit,
    userInstruction: string,
    history: AIMessage[],
  ): Promise<AIGeneratedKit> {
    const messages = this.promptBuilder.buildRefinementMessages(
      currentKit,
      userInstruction,
      history,
    );

    return this.callWithRetry(messages);
  }

  async cloneFromUrl(
    url: string,
    businessName?: string,
  ): Promise<AIGeneratedKit> {
    const scraped = await scrapeUrl(url);
    const prompt = buildClonePrompt(scraped, businessName);

    const messages: AIMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ];

    return this.callWithRetry(messages);
  }

  async generatePage(
    pageType: string,
    businessName?: string,
    industry?: string,
  ): Promise<{ title: string; schemaJson: unknown[] }> {
    const userPrompt = buildPageGenerationPrompt(pageType, businessName, industry);

    const messages: AIMessage[] = [
      { role: "system", content: PAGE_GENERATION_SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ];

    const result = await this.provider.complete({
      messages,
      jsonMode: true,
    });

    const parsed = this.parsePageResult(result.content);
    return parsed;
  }

  private parsePageResult(rawContent: string): { title: string; schemaJson: unknown[] } {
    let str = rawContent.trim();

    // Strip markdown code fences
    const fenceMatch = str.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
    if (fenceMatch) {
      str = fenceMatch[1].trim();
    }

    // Extract JSON object
    const firstBrace = str.indexOf("{");
    const lastBrace = str.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      str = str.slice(firstBrace, lastBrace + 1);
    }

    const parsed = JSON.parse(str) as Record<string, unknown>;
    const title = typeof parsed.title === "string" ? parsed.title : "New Page";
    const tree = Array.isArray(parsed.tree) ? parsed.tree : [];

    return { title, schemaJson: tree };
  }

  private async callWithRetry(
    messages: AIMessage[],
    maxRetries = 2,
  ): Promise<AIGeneratedKit> {
    let lastErrors: string[] = [];
    let lastRawContent = "";
    let currentMessages = messages;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const result = await this.provider.complete({
        messages: currentMessages,
        jsonMode: true,
      });

      const parseResult = this.outputParser.parse(result.content);

      if (parseResult.success) {
        return parseResult.kit;
      }

      lastErrors = parseResult.errors;
      lastRawContent = result.content;

      // Build retry messages with error feedback
      if (attempt < maxRetries) {
        currentMessages = this.promptBuilder.buildRetryMessages(
          messages,
          lastRawContent,
          lastErrors,
        );
      }
    }

    throw new Error(
      `AI generation failed after ${maxRetries + 1} attempts. Last errors:\n${lastErrors.join("\n")}`,
    );
  }
}
