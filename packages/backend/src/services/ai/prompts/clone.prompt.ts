import type { ScrapedSite } from "../scraper.js";

export function buildClonePrompt(
  scraped: ScrapedSite,
  businessName?: string,
): string {
  const name = businessName || inferBusinessName(scraped);

  const sections: string[] = [];

  // Business identity
  sections.push(`BUSINESS: ${name}`);
  if (scraped.title) sections.push(`Page Title: ${scraped.title}`);
  if (scraped.metaDescription)
    sections.push(`Description: ${scraped.metaDescription}`);

  // Navigation
  if (scraped.navItems.length > 0) {
    const navStr = scraped.navItems
      .map((n) => `  "${n.text}" → ${n.href}`)
      .join("\n");
    sections.push(`NAVIGATION:\n${navStr}`);
  }

  // Headings (cap to 20)
  if (scraped.headings.length > 0) {
    const headStr = scraped.headings
      .slice(0, 20)
      .map((h) => `  ${h.level}: ${h.text}`)
      .join("\n");
    sections.push(`HEADINGS:\n${headStr}`);
  }

  // Content (cap to 15 paragraphs to save tokens for output)
  if (scraped.paragraphs.length > 0) {
    const paraStr = scraped.paragraphs
      .slice(0, 15)
      .map((p, i) => `  ${i + 1}. ${p.slice(0, 300)}`)
      .join("\n");
    sections.push(`TEXT CONTENT:\n${paraStr}`);
  }

  // List items (cap to 15)
  if (scraped.listItems.length > 0) {
    sections.push(
      `LIST ITEMS:\n${scraped.listItems.slice(0, 15).map((l) => `  • ${l}`).join("\n")}`,
    );
  }

  // Button texts
  if (scraped.buttonTexts.length > 0) {
    sections.push(`CTA BUTTONS FOUND: ${scraped.buttonTexts.join(", ")}`);
  }

  // Contact info
  const contact: string[] = [];
  if (scraped.phones.length > 0)
    contact.push(`Phone: ${scraped.phones.join(", ")}`);
  if (scraped.emails.length > 0)
    contact.push(`Email: ${scraped.emails.join(", ")}`);
  if (scraped.address) contact.push(`Address: ${scraped.address}`);
  if (contact.length > 0) sections.push(`CONTACT INFO:\n  ${contact.join("\n  ")}`);

  // Social media
  if (scraped.socialLinks.length > 0) {
    sections.push(`SOCIAL MEDIA:\n  ${scraped.socialLinks.join("\n  ")}`);
  }

  // Images (cap to 10)
  if (scraped.images.length > 0) {
    const imgStr = scraped.images
      .slice(0, 10)
      .map((img) => `  - ${img.alt || "image"}`)
      .join("\n");
    sections.push(`IMAGES FOUND:\n${imgStr}`);
  }

  // Colors
  if (scraped.colors.length > 0) {
    sections.push(`COLORS FOUND: ${scraped.colors.join(", ")}`);
  }

  // Footer
  if (scraped.footerText) {
    sections.push(`FOOTER CONTENT: ${scraped.footerText}`);
  }

  return `You are REDESIGNING an existing website into a modern, polished Tempflow template. Take this website's content, branding, and structure — then create a PREMIUM, agency-quality redesign.

SOURCE: ${scraped.url}

${sections.join("\n\n")}

═══════════════════════════════════════════════
REDESIGN INSTRUCTIONS
═══════════════════════════════════════════════

GOAL: Take everything above and build a BEAUTIFUL, modern website. Not a 1:1 pixel clone — a professional REDESIGN that keeps the content and brand but elevates the design to premium quality.

PAGES TO CREATE:
${buildPageInstructions(scraped, name)}

DESIGN APPROACH:
- Extract the color palette from the scraped colors. Pick a strong primary, complementary secondary, and neutral tones.
- If no clear colors found, choose a professional palette that fits the industry.
- Use the business name "${name}" throughout.
- Use ALL scraped content — headings, paragraphs, list items, CTAs. Don't summarize or cut content.
- For images, use https://placehold.co/ with dimensions: hero 1200x500, features 400x300, team 200x200, logos 200x80.

USE RICH WIDGETS:
- Navigation items → Navbar widget (variant "classic" or "elevated", with the scraped nav links)
- Statistics/numbers → Counter widgets (e.g. "500+ Members", "75 Counties")
- Testimonials/quotes → Testimonial widget
- FAQ content → Accordion widget
- Feature lists → List widget or multi-column with Icon + Heading + Text
- Contact info → Counter or Icon widgets for phone/email/address
- Social links → SocialLinks widget: ${scraped.socialLinks.length > 0 ? scraped.socialLinks.join("\\n") : "add placeholder social links"}
- CTA buttons → Button widget with full styling

SECTION STRUCTURE FOR HOME PAGE:
1. Navbar section with logo and nav links
2. Hero — dark/primary bg, large heading, subtitle from scraped content, CTA button
3. About/Mission — introduction paragraph(s) from scraped content
4. Features/Services — 3-4 column grid with Icon + Heading + Text per column
5. Stats — Counter widgets showing key numbers (members, years, locations, etc.)
6. Content section — additional paragraphs, list items, or testimonials
7. CTA — eye-catching section with action button
8. Footer — dark bg, contact info, social links, copyright

Each additional page should follow a similar structure with 6+ sections.

Generate the complete kit JSON now.`;
}

function buildPageInstructions(
  scraped: ScrapedSite,
  name: string,
): string {
  const pages: string[] = [];

  // Always have home
  pages.push(
    `- "home" — Main landing page with hero, about, features/services, stats, CTA, footer (8+ sections)`,
  );

  // Infer pages from navigation
  const navTexts = scraped.navItems.map((n) => n.text.toLowerCase());
  const slugMap: Record<string, string> = {
    about: "about",
    "about us": "about",
    "who we are": "about",
    services: "services",
    "our services": "services",
    contact: "contact",
    "contact us": "contact",
    "get in touch": "contact",
    pricing: "pricing",
    plans: "pricing",
    faq: "faq",
    "frequently asked": "faq",
    blog: "blog",
    news: "blog",
    portfolio: "portfolio",
    gallery: "portfolio",
    work: "portfolio",
    team: "about",
    events: "blog",
    resources: "blog",
  };

  const addedSlugs = new Set(["home"]);
  for (const navText of navTexts) {
    for (const [keyword, slug] of Object.entries(slugMap)) {
      if (navText.includes(keyword) && !addedSlugs.has(slug)) {
        addedSlugs.add(slug);
        const desc = getPageDescription(slug, name, scraped);
        pages.push(`- "${slug}" — ${desc}`);
        break;
      }
    }
  }

  // If no pages detected from nav, add defaults
  if (addedSlugs.size === 1) {
    pages.push(
      `- "about" — About page with mission, team, history (6+ sections)`,
    );
    pages.push(
      `- "contact" — Contact page with info, form placeholder, map (6+ sections)`,
    );
  }

  return pages.join("\n");
}

function getPageDescription(
  slug: string,
  name: string,
  scraped: ScrapedSite,
): string {
  const hasContact =
    scraped.phones.length > 0 ||
    scraped.emails.length > 0 ||
    scraped.address;

  switch (slug) {
    case "about":
      return `About ${name} — hero, mission/story, team grid, values, history timeline, CTA (6+ sections)`;
    case "services":
      return `Services — hero, service cards (3-4 columns), detailed service sections, CTA (6+ sections)`;
    case "contact":
      return `Contact — hero, ${hasContact ? "contact info cards (phone/email/address), " : ""}form placeholder, map, CTA (6+ sections)`;
    case "pricing":
      return `Pricing — hero, 3 PricingCard tiers (one highlighted), feature comparison, FAQ accordion, CTA (6+ sections)`;
    case "faq":
      return `FAQ — hero, Accordion with questions and answers, contact CTA (6+ sections)`;
    case "blog":
      return `Blog/News — hero, featured article, article grid with images, newsletter CTA (6+ sections)`;
    case "portfolio":
      return `Portfolio — hero, featured project, image gallery grid, testimonials, CTA (6+ sections)`;
    default:
      return `${slug} page with hero, content, CTA (6+ sections)`;
  }
}

function inferBusinessName(scraped: ScrapedSite): string {
  if (scraped.title) {
    const cleaned = scraped.title
      .replace(/&[a-z]+;/gi, " ")
      .split(/\s*[|–—\-:]\s*/)[0]
      .trim();
    if (cleaned.length > 2 && cleaned.length < 60) return cleaned;
  }
  try {
    const host = new URL(scraped.url).hostname.replace(/^www\./, "");
    return host.split(".")[0].charAt(0).toUpperCase() + host.split(".")[0].slice(1);
  } catch {
    return "Business";
  }
}
