import { aiGeneratedKitSchema, type AIGeneratedKit } from "@tempflow/shared";
import { healNodes } from "./output-healer.js";

export interface ParseResult {
  success: true;
  kit: AIGeneratedKit;
}

export interface ParseFailure {
  success: false;
  errors: string[];
  rawContent: string;
}

export type ParseOutcome = ParseResult | ParseFailure;

export class OutputParser {
  parse(rawContent: string): ParseOutcome {
    // Step 1: Extract JSON from potential markdown wrapping
    const jsonStr = this.extractJson(rawContent);

    // Step 2: Attempt JSON.parse
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (e) {
      // Try to fix truncated JSON by completing brackets
      const fixed = this.tryFixBrackets(jsonStr);
      if (fixed) {
        try {
          parsed = JSON.parse(fixed);
        } catch {
          return {
            success: false,
            errors: [`Invalid JSON: ${e instanceof Error ? e.message : String(e)}`],
            rawContent,
          };
        }
      } else {
        return {
          success: false,
          errors: [`Invalid JSON: ${e instanceof Error ? e.message : String(e)}`],
          rawContent,
        };
      }
    }

    // Step 3: Heal node trees before validation
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.pages)) {
        obj.pages = (obj.pages as Array<Record<string, unknown>>).map(
          (page) => ({
            ...page,
            tree: Array.isArray(page.tree) ? healNodes(page.tree) : [],
          }),
        );
      }
      if (Array.isArray(obj.blockTemplates)) {
        obj.blockTemplates = (
          obj.blockTemplates as Array<Record<string, unknown>>
        ).map((block) => ({
          ...block,
          tree: Array.isArray(block.tree) ? healNodes(block.tree) : [],
        }));
      }
    }

    // Step 4: Validate with Zod
    const result = aiGeneratedKitSchema.safeParse(parsed);
    if (!result.success) {
      const errors = result.error.issues.map(
        (issue) => `${issue.path.join(".")}: ${issue.message}`,
      );
      return { success: false, errors, rawContent };
    }

    return { success: true, kit: result.data };
  }

  private extractJson(raw: string): string {
    let str = raw.trim();

    // Strip markdown code fences
    const fenceMatch = str.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
    if (fenceMatch) {
      str = fenceMatch[1].trim();
    }

    // Strip any leading/trailing non-JSON text
    const firstBrace = str.indexOf("{");
    const lastBrace = str.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      str = str.slice(firstBrace, lastBrace + 1);
    }

    return str;
  }

  private tryFixBrackets(json: string): string | null {
    // Step 1: If we're inside an unterminated string, close it
    let fixed = json;
    let inString = false;
    let escape = false;
    for (let i = 0; i < fixed.length; i++) {
      const ch = fixed[i];
      if (escape) { escape = false; continue; }
      if (ch === "\\") { escape = true; continue; }
      if (ch === '"') inString = !inString;
    }
    if (inString) {
      fixed += '"';
    }

    // Step 2: Remove trailing incomplete key-value pairs and trailing commas
    // Trim trailing whitespace, then remove dangling commas or colons
    fixed = fixed.replace(/,\s*$/, "");
    fixed = fixed.replace(/:\s*$/, ': ""');
    fixed = fixed.replace(/,\s*"[^"]*"\s*$/, ""); // remove trailing `,"key`
    fixed = fixed.replace(/,\s*"[^"]*"\s*:\s*$/, ""); // remove trailing `,"key":`

    // Step 3: Count and close brackets/braces
    let braces = 0;
    let brackets = 0;
    inString = false;
    escape = false;
    for (const char of fixed) {
      if (escape) { escape = false; continue; }
      if (char === "\\") { escape = true; continue; }
      if (char === '"') { inString = !inString; continue; }
      if (inString) continue;
      if (char === "{") braces++;
      if (char === "}") braces--;
      if (char === "[") brackets++;
      if (char === "]") brackets--;
    }

    if (braces === 0 && brackets === 0) return null;

    while (brackets > 0) { fixed += "]"; brackets--; }
    while (braces > 0) { fixed += "}"; braces--; }

    return fixed;
  }
}
