import { z } from "zod";

export const stylePreferenceEnum = z.enum([
  "modern",
  "classic",
  "bold",
  "minimal",
  "playful",
]);

export const colorMoodEnum = z.enum([
  "warm",
  "cool",
  "neutral",
  "vibrant",
  "muted",
]);

export const pageSlugEnum = z.enum([
  "home",
  "about",
  "services",
  "contact",
  "landing",
  "portfolio",
  "pricing",
  "blog",
  "faq",
]);

export const questionnaireSchema = z.object({
  industry: z.string().min(1),
  businessName: z.string().min(1),
  businessDescription: z.string().min(10).max(5000),
  stylePreference: stylePreferenceEnum,
  colorPreference: z
    .object({
      primary: z.string().optional(),
      secondary: z.string().optional(),
      mood: colorMoodEnum.optional(),
    })
    .optional(),
  pagesNeeded: z.array(pageSlugEnum).min(1).max(10),
  sectionsPreference: z
    .object({
      hero: z.boolean().default(true),
      features: z.boolean().default(true),
      pricing: z.boolean().default(false),
      testimonials: z.boolean().default(false),
      faq: z.boolean().default(false),
      cta: z.boolean().default(true),
      team: z.boolean().default(false),
      gallery: z.boolean().default(false),
    })
    .optional(),
  additionalNotes: z.string().max(1000).optional(),
});

export type QuestionnaireInput = z.infer<typeof questionnaireSchema>;
