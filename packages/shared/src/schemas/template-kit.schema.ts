import { z } from "zod";
import { nodeSchema } from "./node.schema.js";
import { globalStylesSchema } from "./global-styles.schema.js";

export const pageTemplateSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  tree: z.array(nodeSchema),
});

export const blockTemplateSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  tree: z.array(nodeSchema),
});

export const templateKitSchema = z.object({
  kitName: z.string().min(1),
  globalStyles: globalStylesSchema,
  pages: z.array(pageTemplateSchema).min(1),
  blockTemplates: z.array(blockTemplateSchema).optional(),
});

export type PageTemplate = z.infer<typeof pageTemplateSchema>;
export type BlockTemplate = z.infer<typeof blockTemplateSchema>;
export type TemplateKit = z.infer<typeof templateKitSchema>;
