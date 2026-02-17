import { z } from "zod";

export const nodeTypeEnum = z.enum([
  "Section",
  "Column",
  "Container",
  "Grid",
  "Row",
  "Heading",
  "Text",
  "Image",
  "Button",
  "Video",
  "List",
  "Quote",
  "Icon",
  "Badge",
  "Testimonial",
  "PricingCard",
  "Alert",
  "Avatar",
  "Counter",
  "Spacer",
  "Divider",
  "HTML",
  "SocialLinks",
  "Map",
  "Calendar",
  "Countdown",
  "ProgressBar",
  "Rating",
  "Table",
  "Accordion",
  "Tabs",
  "Carousel",
  "ImageSlider",
  "Navbar",
  "ContactForm",
  "SearchBar",
  "NewsletterSignup",
  "ProductCard",
  "PriceList",
  "FAQ",
  "Timeline",
  "TeamMemberCard",
  "BlogPostCard",
  "Marquee",
  "NotificationBar",
  "PopupModal",
  "Tooltip",
  "IframeEmbed",
  "CodeBlock",
  "CookieConsent",
]);

export type NodeType = z.infer<typeof nodeTypeEnum>;

const breakpointOverridesSchema = z
  .object({
    tablet: z.record(z.string(), z.unknown()).optional(),
    mobile: z.record(z.string(), z.unknown()).optional(),
  })
  .optional();

export const nodeStyleSchema = z
  .object({
    padding: z.string().optional(),
    margin: z.string().optional(),
    backgroundColor: z.string().optional(),
    color: z.string().optional(),
    fontSize: z.string().optional(),
    fontWeight: z.string().optional(),
    fontFamily: z.string().optional(),
    textAlign: z.string().optional(),
    lineHeight: z.string().optional(),
    width: z.string().optional(),
    maxWidth: z.string().optional(),
    minHeight: z.string().optional(),
    display: z.string().optional(),
    flexDirection: z.string().optional(),
    justifyContent: z.string().optional(),
    alignItems: z.string().optional(),
    gap: z.string().optional(),
    borderRadius: z.string().optional(),
    border: z.string().optional(),
    boxShadow: z.string().optional(),
    backgroundImage: z.string().optional(),
    backgroundSize: z.string().optional(),
    backgroundPosition: z.string().optional(),
    overrides: breakpointOverridesSchema,
  })
  .passthrough();

export type NodeStyle = z.infer<typeof nodeStyleSchema>;

const nodeSchemaBase = z.object({
  id: z.string().uuid(),
  type: nodeTypeEnum,
  props: z.record(z.string(), z.unknown()).default({}),
  style: nodeStyleSchema.default({}),
});

export type SchemaNode = z.output<typeof nodeSchemaBase> & {
  children: SchemaNode[];
};

// Use z.ZodType<SchemaNode, z.ZodTypeDef, unknown> to avoid input/output type mismatch with defaults
export const nodeSchema: z.ZodType<SchemaNode, z.ZodTypeDef, unknown> =
  nodeSchemaBase.extend({
    children: z.lazy(() => z.array(nodeSchema)).default([]),
  });
