import type { QuestionnaireInput } from "@tempflow/shared";

export function buildKitGenerationPrompt(input: QuestionnaireInput): string {
  const enabledSections = input.sectionsPreference
    ? Object.entries(input.sectionsPreference)
        .filter(([, enabled]) => enabled)
        .map(([name]) => name)
    : ["hero", "features", "cta"];

  const colorNote = input.colorPreference
    ? [
        input.colorPreference.primary
          ? `Preferred primary color: ${input.colorPreference.primary}`
          : null,
        input.colorPreference.secondary
          ? `Preferred secondary color: ${input.colorPreference.secondary}`
          : null,
        input.colorPreference.mood
          ? `Color mood: ${input.colorPreference.mood}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  return `Generate a STUNNING, production-ready website template kit for:

Business: ${input.businessName}
Industry: ${input.industry}
Description: ${input.businessDescription}
Design Style: ${input.stylePreference}
${colorNote}

PAGES TO CREATE: ${input.pagesNeeded.join(", ")}

HOME PAGE SECTIONS: ${enabledSections.join(", ")}
- Each section must be visually rich with alternating backgrounds, proper spacing, and styled elements.
- Hero: dark/primary background, large bold heading (48px), subtitle, prominent CTA button.
- Features: 3-4 column grid layout, each with icon-like image, heading, description.
- Testimonials: styled quote cards with names and roles.
- Pricing: 3 pricing tier cards with highlighted "popular" option.
- CTA: eye-catching background color, bold heading, action button.
- FAQ: clean accordion-style layout with questions and answers.
- Team: grid of team member cards with photos, names, titles.
- Gallery: grid of images with consistent sizing.

OTHER PAGES — each must have 6+ full Sections:
- about: Hero → Mission statement → Values (multi-column) → Team grid → History/Story → CTA
- services: Hero → Service overview → Individual service cards (3-4 columns) → Process/How it works → CTA
- contact: Hero → Contact info cards (3 columns: phone, email, address) → Map placeholder → Hours/Availability → CTA
- portfolio: Hero → Featured project → Gallery grid → Testimonials → CTA
- pricing: Hero → Pricing comparison (3 cards) → Feature list → FAQ → CTA
- blog: Hero → Featured article → Article grid → Newsletter signup → CTA
- faq: Hero → FAQ sections grouped by category → Still have questions? CTA
- landing: Hero → Key benefits → Features grid → Social proof → Testimonials → CTA

QUALITY REQUIREMENTS:
- Every page must feel COMPLETE and POLISHED — like a real production website.
- Use the business description to write compelling, specific copy. Not generic filler.
- Every Button must be fully styled (backgroundColor, color, padding, borderRadius, fontWeight).
- Alternate Section backgrounds: white → #f8fafc → dark (#1e293b with white text) → primary color.
- All text must have explicit color set. Dark backgrounds = white text.
- Include responsive overrides (tablet + mobile) on every Section and Column.

${input.additionalNotes ? `ADDITIONAL REQUIREMENTS: ${input.additionalNotes}` : ""}

Generate the complete kit JSON now.`;
}
