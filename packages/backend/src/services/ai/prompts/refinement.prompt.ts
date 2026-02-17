import type { AIGeneratedKit } from "@tempflow/shared";

export function buildRefinementPrompt(
  currentKit: AIGeneratedKit,
  userInstruction: string,
): string {
  return `The user has a generated website template kit. Here is the current state:

<current_kit>
${JSON.stringify(currentKit, null, 2)}
</current_kit>

The user wants the following change:
"${userInstruction}"

Output the COMPLETE updated kit JSON with the requested changes applied.
Only modify what the user asked for. Keep everything else the same.
All node IDs must remain valid UUID v4 strings. If you add new nodes, give them fresh UUIDs.

Respond with ONLY valid JSON. No other text.`;
}
