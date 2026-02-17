import { v4 as uuidv4, validate as uuidValidate } from "uuid";
import type { SchemaNode } from "@tempflow/shared";

const VALID_TYPES = new Set([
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
]);

const LEAF_TYPES = new Set([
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
]);

const TYPE_MAPPING: Record<string, string> = {
  Paragraph: "Text",
  paragraph: "Text",
  text: "Text",
  header: "Heading",
  heading: "Heading",
  img: "Image",
  image: "Image",
  btn: "Button",
  button: "Button",
  section: "Section",
  column: "Column",
  container: "Container",
  row: "Section",
  div: "Container",
  spacer: "Spacer",
  divider: "Divider",
  hr: "Divider",
  grid: "Grid",
  video: "Video",
  list: "List",
  quote: "Quote",
  icon: "Icon",
  badge: "Badge",
  testimonial: "Testimonial",
  pricingcard: "PricingCard",
  "pricing-card": "PricingCard",
  alert: "Alert",
  avatar: "Avatar",
  counter: "Counter",
  html: "HTML",
  sociallinks: "SocialLinks",
  "social-links": "SocialLinks",
  map: "Map",
  calendar: "Calendar",
  countdown: "Countdown",
  progressbar: "ProgressBar",
  "progress-bar": "ProgressBar",
  rating: "Rating",
  table: "Table",
  accordion: "Accordion",
  tabs: "Tabs",
  carousel: "Carousel",
  imageslider: "ImageSlider",
  "image-slider": "ImageSlider",
  navbar: "Navbar",
};

/** Fix common AI output issues in the node tree. */
export function healNodes(nodes: unknown[]): SchemaNode[] {
  if (!Array.isArray(nodes)) return [];
  return nodes.map(healNode).filter((n): n is SchemaNode => n !== null);
}

function healNode(raw: unknown): SchemaNode | null {
  if (!raw || typeof raw !== "object") return null;
  const node = raw as Record<string, unknown>;

  // Fix type
  let type = String(node.type ?? "Container");
  if (!VALID_TYPES.has(type)) {
    const mapped = TYPE_MAPPING[type] ?? TYPE_MAPPING[type.toLowerCase()];
    type = mapped ?? "Container";
  }

  // Fix ID
  let id = String(node.id ?? "");
  if (!uuidValidate(id)) {
    id = uuidv4();
  }

  // Fix props
  const props =
    node.props && typeof node.props === "object"
      ? (node.props as Record<string, unknown>)
      : {};

  // Fix style
  const style =
    node.style && typeof node.style === "object"
      ? (node.style as Record<string, unknown>)
      : {};

  // Sanitize: strip dangerous props
  delete props["onclick"];
  delete props["onload"];
  delete props["onerror"];
  if (typeof props["src"] === "string" && props["src"].startsWith("javascript:")) {
    props["src"] = "https://placehold.co/600x400";
  }

  // Fix children
  let children: SchemaNode[] = [];
  if (Array.isArray(node.children)) {
    children = healNodes(node.children);
  }

  // Leaf nodes must not have children
  if (LEAF_TYPES.has(type) && children.length > 0) {
    children = [];
  }

  // Sections must have at least one Column child
  if (type === "Section" && !children.some((c) => c.type === "Column")) {
    // Wrap existing children in a Column
    children = [
      {
        id: uuidv4(),
        type: "Column",
        props: {},
        style: {},
        children,
      },
    ];
  }

  return {
    id,
    type: type as SchemaNode["type"],
    props,
    style: style as SchemaNode["style"],
    children,
  };
}
