import { z } from "zod";
import { templateKitSchema } from "./template-kit.schema.js";

/** The validated output from AI generation — same shape as TemplateKit */
export const aiGeneratedKitSchema = templateKitSchema;

export type AIGeneratedKit = z.infer<typeof aiGeneratedKitSchema>;
