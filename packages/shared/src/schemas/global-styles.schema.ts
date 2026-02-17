import { z } from "zod";

export const globalStylesSchema = z.object({
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string().optional(),
    neutral: z.string(),
    background: z.string(),
    surface: z.string(),
    text: z.string(),
    textLight: z.string(),
  }),
  typography: z.object({
    headingFont: z.string(),
    bodyFont: z.string(),
    scale: z.object({
      h1: z.string(),
      h2: z.string(),
      h3: z.string(),
      h4: z.string(),
      h5: z.string(),
      h6: z.string(),
      body: z.string(),
      small: z.string(),
    }),
  }),
  buttons: z.object({
    borderRadius: z.string(),
    paddingX: z.string(),
    paddingY: z.string(),
    fontSize: z.string(),
    fontWeight: z.string(),
  }),
  spacing: z.object({
    sectionPaddingY: z.string(),
    containerMaxWidth: z.string(),
    gap: z.string(),
  }),
});

export type GlobalStyles = z.infer<typeof globalStylesSchema>;
