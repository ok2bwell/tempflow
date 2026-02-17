import { v4 as uuid } from "uuid";
import type { SchemaNode } from "@tempflow/shared";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface KitTemplate {
  name: string;
  industry: string;
  description: string;
  category: "business" | "portfolio" | "agency" | "government" | "ecommerce" | "blog" | "landing";
  tags: string[];
  previewColors: { primary: string; secondary: string; accent: string };
  globalStyles: ReturnType<typeof makeGlobalStyles>;
  schemaJson: SchemaNode[];
}

// ---------------------------------------------------------------------------
// Stock images (Unsplash – free, no auth required)
// ---------------------------------------------------------------------------
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const IMG = {
  restaurant:    u("1517248135467-4c7edcad34c4"),
  food:          u("1414235077428-338989a2e8c0", 800),
  lawBooks:      u("1589829545856-d10d557cf95f"),
  office:        u("1497366216548-37526070297c", 800),
  doctor:        u("1631217868264-e5b90bb7e133"),
  hospital:      u("1519494026892-80bbd2d6fd0d", 800),
  tech:          u("1518770660439-4636190af475"),
  laptop:        u("1460925895917-afdab827c52f", 800),
  house:         u("1600596542815-ffad4c1539a9"),
  interior:      u("1600585154340-be6161a56a0c", 800),
  gym:           u("1534438327276-14e5300c3a48"),
  workout:       u("1571019614242-c5c5dee9f50b", 800),
  camera:        u("1452587925148-ce544e77e70d"),
  landscape:     u("1506905925346-21bda4d32df4", 800),
  team:          u("1522071820081-009f0129c71c"),
  creative:      u("1531973576160-7125cd663d86", 800),
  fashion:       u("1441986300917-64674bd600d8"),
  product:       u("1523275335684-37898b6baf30", 800),
  volunteers:    u("1488521787991-ed7bbaae773c"),
  construction:  u("1504307651254-35680f356dfd"),
  charts:        u("1554224155-6726b3ff858f"),
  salon:         u("1560066984-138dadb4c035"),
  campus:        u("1523050854058-8df90110c9f1"),
  church:        u("1438232992991-995b7058bbb3"),
  city:          u("1477959858617-67f85cf4f1df"),
  library:       u("1521587760476-6c12a4b040da"),
  nature:        u("1441974231531-c6227db76b6e"),
  wedding:       u("1519741497674-611481863552"),
  travel:        u("1476514525535-07fb3b4ae5f1"),
  car:           u("1492144534655-ae79c964c9d7"),
  smile:         u("1606811971618-4486d14f3f99", 800),
  building:      u("1487958449943-2429e8be8625"),
  concert:       u("1493225457124-a3eb161ffa5f"),
  portrait:      u("1507003211169-0a1dd7228f2d", 800),
  microphone:    u("1478737270239-2f02b77fc618"),
  coffee:        u("1495474472287-4d71bcdd2085"),
  writing:       u("1499750310107-5fef28a66643"),
  charity:       u("1532629345422-7515f3d16bb6", 800),
  nails:         u("1604654894610-df63bc536371", 800),
  tools:         u("1581092160607-ee22621dd758", 800),
  suitMan:       u("1507679799987-c73779587ccf", 800),
  yoga:          u("1544367567-0f2fcb009e0b", 800),
  bridge:        u("1449824913935-59a10b8d2000"),
  sheriff:       u("1617839625591-e5a789e0d5d1"),
  parkTrail:     u("1510797215324-95aa89f43c33"),
  flowers:       u("1519378058457-4c29a0a2efac", 800),
  airplane:      u("1436491865332-7a61a109db05"),
  dental:        u("1588776814546-1ffcf47267a5", 800),
  modernArch:    u("1486325212027-8a9f16f0286b"),
  guitar:        u("1511671782779-c97d3d27a1d4", 800),
  podcasting:    u("1590602847861-f357a9332bbc", 800),
  coffeeBeans:   u("1447933601403-0c6688de566e", 800),
  blogDesk:      u("1488190211105-8b0e65b80b4e"),
  weddingFloral: u("1465495976277-4387d4b0b4c6", 800),
};

// ---------------------------------------------------------------------------
// Low-level node builders
// ---------------------------------------------------------------------------
function n(
  type: string,
  props: Record<string, unknown>,
  style: Record<string, string>,
  children: SchemaNode[] = [],
): SchemaNode {
  return { id: uuid(), type: type as SchemaNode["type"], props, style: style as any, children };
}

const hd = (text: string, level: string, s: Record<string, string>) =>
  n("Heading", { text, level }, s);

const tx = (content: string, s: Record<string, string>) =>
  n("Text", { text: content }, s);

const btn = (label: string, s: Record<string, string>) =>
  n("Button", { text: label }, s);

const img = (src: string, alt: string, s: Record<string, string>) =>
  n("Image", { src, alt }, s);

const sp = (h: string) => n("Spacer", {}, { height: h });

const cnt = (value: string, label: string, s: Record<string, string>) =>
  n("Counter", { value, label }, s);

const col = (s: Record<string, string>, ch: SchemaNode[]) =>
  n("Column", {}, { display: "flex", flexDirection: "column", ...s }, ch);

const sec = (s: Record<string, string>, ch: SchemaNode[]) =>
  n("Section", {}, s, ch);

const grd = (cols: string, gap: string, s: Record<string, string>, ch: SchemaNode[]) =>
  n("Container", {}, {
    display: "grid",
    gridTemplateColumns: cols,
    gap,
    width: "100%",
    ...s,
  }, ch);

// ---------------------------------------------------------------------------
// Composite section builders
// ---------------------------------------------------------------------------

/** Navbar with logo + links */
function navbar(logo: string, links: string[], bg: string, color: string): SchemaNode {
  return n("Navbar", {
    logo,
    links: links.map((l) => `${l}|#`).join("\n"),
  }, {
    backgroundColor: bg,
    color,
    padding: "16px 48px",
  });
}

/** Hero with full-bleed background image + dark overlay */
function bgHero(
  imgUrl: string, overlay: number,
  heading: string, sub: string,
  ctaText: string, ctaBg: string, ctaColor: string,
): SchemaNode {
  return sec({
    backgroundImage: `linear-gradient(rgba(0,0,0,${overlay}),rgba(0,0,0,${overlay})),url(${imgUrl})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    minHeight: "520px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "80px 48px",
    textAlign: "center",
  }, [
    hd(heading, "h1", { fontSize: "56px", fontWeight: "800", color: "#fff", maxWidth: "800px", lineHeight: "1.1", letterSpacing: "-0.02em" }),
    sp("16px"),
    tx(sub, { fontSize: "20px", color: "rgba(255,255,255,0.85)", maxWidth: "600px", lineHeight: "1.6" }),
    sp("28px"),
    btn(ctaText, { padding: "16px 40px", backgroundColor: ctaBg, color: ctaColor, borderRadius: "8px", fontSize: "16px", fontWeight: "600" }),
  ]);
}

/** Split hero: text on one side, image on the other */
function splitHero(
  bg: string, textColor: string,
  heading: string, sub: string,
  ctaText: string, ctaBg: string, ctaColor: string,
  imgUrl: string, reverse = false,
): SchemaNode {
  const textCol = col({ justifyContent: "center", padding: "60px 48px", flex: "1", gap: "16px" }, [
    hd(heading, "h1", { fontSize: "52px", fontWeight: "800", color: textColor, lineHeight: "1.1", letterSpacing: "-0.02em" }),
    tx(sub, { fontSize: "18px", color: textColor, opacity: "0.8", lineHeight: "1.7", maxWidth: "480px" }),
    sp("8px"),
    btn(ctaText, { padding: "16px 36px", backgroundColor: ctaBg, color: ctaColor, borderRadius: "8px", fontSize: "15px", fontWeight: "600", alignSelf: "flex-start" }),
  ]);
  const imgCol = col({ flex: "1", minHeight: "480px" }, [
    img(imgUrl, heading, { width: "100%", height: "100%", objectFit: "cover" }),
  ]);
  return sec({
    backgroundColor: bg,
    display: "flex",
    flexDirection: "row",
    minHeight: "520px",
  }, reverse ? [imgCol, textCol] : [textCol, imgCol]);
}

/** 3-column feature cards */
function features(
  bg: string, title: string, titleColor: string,
  items: { title: string; desc: string }[],
  cardBg: string, cardText: string,
): SchemaNode {
  return sec({ backgroundColor: bg, padding: "80px 48px" }, [
    hd(title, "h2", { fontSize: "36px", fontWeight: "700", color: titleColor, textAlign: "center", marginBottom: "8px" }),
    sp("40px"),
    grd(`repeat(${Math.min(items.length, 3)}, 1fr)`, "28px", {}, items.map((it) =>
      col({ backgroundColor: cardBg, padding: "36px 28px", borderRadius: "12px", gap: "12px" }, [
        hd(it.title, "h3", { fontSize: "20px", fontWeight: "700", color: cardText }),
        tx(it.desc, { fontSize: "15px", color: cardText, opacity: "0.75", lineHeight: "1.6" }),
      ]),
    )),
  ]);
}

/** Row of stats counters */
function stats(
  bg: string, items: { value: string; label: string }[],
  valueColor: string, labelColor: string,
): SchemaNode {
  return sec({ backgroundColor: bg, padding: "60px 48px" }, [
    grd(`repeat(${items.length}, 1fr)`, "24px", {}, items.map((it) =>
      cnt(it.value, it.label, { color: valueColor, fontSize: "48px", textAlign: "center" }),
    )),
  ]);
}

/** Image + text side by side */
function imgText(
  bg: string, heading: string, hColor: string,
  body: string, bColor: string,
  imgUrl: string, reverse = false,
): SchemaNode {
  const textCol = col({ flex: "1", justifyContent: "center", padding: "40px 48px", gap: "16px" }, [
    hd(heading, "h2", { fontSize: "36px", fontWeight: "700", color: hColor, lineHeight: "1.2" }),
    tx(body, { fontSize: "16px", color: bColor, lineHeight: "1.7", opacity: "0.85" }),
  ]);
  const imgCol = col({ flex: "1" }, [
    img(imgUrl, heading, { width: "100%", height: "100%", objectFit: "cover", borderRadius: "12px" }),
  ]);
  return sec({ backgroundColor: bg, display: "flex", flexDirection: "row", padding: "60px 48px", gap: "48px", alignItems: "center" },
    reverse ? [imgCol, textCol] : [textCol, imgCol],
  );
}

/** CTA banner */
function ctaBanner(
  bg: string, heading: string, hColor: string,
  sub: string, sColor: string,
  btnText: string, btnBg: string, btnColor: string,
): SchemaNode {
  return sec({ backgroundColor: bg, padding: "80px 48px", textAlign: "center" }, [
    col({ alignItems: "center", gap: "16px" }, [
      hd(heading, "h2", { fontSize: "40px", fontWeight: "700", color: hColor, lineHeight: "1.15" }),
      tx(sub, { fontSize: "18px", color: sColor, maxWidth: "560px", lineHeight: "1.6" }),
      sp("12px"),
      btn(btnText, { padding: "16px 44px", backgroundColor: btnBg, color: btnColor, borderRadius: "8px", fontSize: "16px", fontWeight: "600" }),
    ]),
  ]);
}

/** CTA banner with background image */
function ctaBg(
  imgUrl: string, overlay: number,
  heading: string, sub: string,
  btnText: string, btnBg: string, btnColor: string,
): SchemaNode {
  return sec({
    backgroundImage: `linear-gradient(rgba(0,0,0,${overlay}),rgba(0,0,0,${overlay})),url(${imgUrl})`,
    backgroundSize: "cover", backgroundPosition: "center",
    padding: "80px 48px", textAlign: "center",
  }, [
    col({ alignItems: "center", gap: "16px" }, [
      hd(heading, "h2", { fontSize: "40px", fontWeight: "700", color: "#fff", lineHeight: "1.15" }),
      tx(sub, { fontSize: "18px", color: "rgba(255,255,255,0.85)", maxWidth: "560px", lineHeight: "1.6" }),
      sp("12px"),
      btn(btnText, { padding: "16px 44px", backgroundColor: btnBg, color: btnColor, borderRadius: "8px", fontSize: "16px", fontWeight: "600" }),
    ]),
  ]);
}

/** Testimonials row */
function testimonialsRow(
  bg: string, title: string, titleColor: string,
  items: { quote: string; name: string; role: string }[],
  cardBg: string, cardColor: string,
): SchemaNode {
  return sec({ backgroundColor: bg, padding: "80px 48px" }, [
    hd(title, "h2", { fontSize: "36px", fontWeight: "700", color: titleColor, textAlign: "center" }),
    sp("40px"),
    grd(`repeat(${Math.min(items.length, 3)}, 1fr)`, "28px", {}, items.map((t) =>
      n("Testimonial", { quote: t.quote, name: t.name, role: t.role }, {
        backgroundColor: cardBg, padding: "32px", borderRadius: "12px", color: cardColor,
      }),
    )),
  ]);
}

// ---------------------------------------------------------------------------
// Global styles builder
// ---------------------------------------------------------------------------
function makeGlobalStyles(primary: string, secondary: string, accent: string) {
  return {
    colors: { primary, secondary, accent, neutral: "#f8fafc", background: "#ffffff", surface: "#f1f5f9", text: "#1e293b", textLight: "#64748b" },
    typography: {
      headingFont: "Inter, system-ui, sans-serif",
      bodyFont: "Inter, system-ui, sans-serif",
      scale: { h1: "56px", h2: "36px", h3: "24px", h4: "20px", h5: "18px", h6: "16px", body: "16px", small: "14px" },
    },
    buttons: { borderRadius: "8px", paddingX: "32px", paddingY: "14px", fontSize: "15px", fontWeight: "600" },
    spacing: { sectionPaddingY: "80px", containerMaxWidth: "1200px", gap: "24px" },
  };
}

// ╔═════════════════════════════════════════════════════════════════════════╗
// ║  TEMPLATES                                                            ║
// ╚═════════════════════════════════════════════════════════════════════════╝

export function getKitTemplates(): KitTemplate[] {
  return [

    // ── 1. Modern Restaurant ──────────────────────────────────────────
    {
      name: "Modern Restaurant",
      industry: "Restaurant & Food",
      description: "Warm, inviting restaurant template with rich food photography and elegant dark tones.",
      category: "business",
      tags: ["restaurant", "food", "dining", "menu", "hospitality"],
      previewColors: { primary: "#c2410c", secondary: "#1c1917", accent: "#f59e0b" },
      globalStyles: makeGlobalStyles("#c2410c", "#1c1917", "#f59e0b"),
      schemaJson: [
        navbar("La Maison", ["Menu", "Reservations", "About", "Contact"], "#1c1917", "#fff"),
        bgHero(IMG.restaurant, 0.45,
          "A Culinary Experience Like No Other",
          "Handcrafted dishes made with locally sourced ingredients, served in a warm and welcoming atmosphere.",
          "Reserve a Table", "#f59e0b", "#1c1917"),
        features("#fff", "Our Specialties", "#1c1917", [
          { title: "Farm-to-Table", desc: "We partner with local farms to bring you the freshest seasonal ingredients every day." },
          { title: "Craft Cocktails", desc: "Our mixologists create unique cocktails that perfectly complement every dish on our menu." },
          { title: "Private Dining", desc: "Elegant private rooms for celebrations, corporate events, and special occasions." },
        ], "#fef3c7", "#1c1917"),
        imgText("#fafaf9", "Our Story", "#1c1917",
          "Founded in 2010 by Chef Marie Laurent, La Maison brings together French culinary tradition with bold modern flavors. Every plate tells a story of passion and craft.",
          "#57534e", IMG.food),
        ctaBanner("#1c1917", "Ready for an Unforgettable Evening?", "#fff",
          "Book your table and discover why we've been voted the city's best dining experience three years running.",
          "#f5f5f4", "Make a Reservation", "#f59e0b", "#1c1917"),
      ],
    },

    // ── 2. Elegant Law Firm ───────────────────────────────────────────
    {
      name: "Elegant Law Firm",
      industry: "Legal & Law",
      description: "Professional, trust-inspiring law firm template with navy and gold accents.",
      category: "business",
      tags: ["lawyer", "attorney", "legal", "law firm", "justice"],
      previewColors: { primary: "#1e3a5f", secondary: "#0f172a", accent: "#d4a843" },
      globalStyles: makeGlobalStyles("#1e3a5f", "#0f172a", "#d4a843"),
      schemaJson: [
        navbar("Sterling & Associates", ["Practice Areas", "Attorneys", "Results", "Contact"], "#0f172a", "#fff"),
        bgHero(IMG.lawBooks, 0.55,
          "Relentless Advocacy. Proven Results.",
          "For over 30 years, our trial attorneys have secured landmark verdicts for clients nationwide.",
          "Free Consultation", "#d4a843", "#0f172a"),
        stats("#0f172a", [
          { value: "500+", label: "Cases Won" },
          { value: "$2.1B", label: "Recovered" },
          { value: "30+", label: "Years Experience" },
          { value: "98%", label: "Client Satisfaction" },
        ], "#d4a843", "#94a3b8"),
        features("#fff", "Practice Areas", "#0f172a", [
          { title: "Corporate Law", desc: "Mergers, acquisitions, and corporate governance for businesses of all sizes." },
          { title: "Litigation", desc: "Aggressive courtroom representation with a track record of favorable outcomes." },
          { title: "Real Estate", desc: "Commercial and residential transactions, zoning, and property disputes." },
        ], "#f8fafc", "#0f172a"),
        ctaBanner("#1e3a5f", "Your Case Deserves the Best", "#fff",
          "Schedule a free, confidential consultation with one of our senior partners today.",
          "rgba(255,255,255,0.8)", "Schedule Consultation", "#d4a843", "#0f172a"),
      ],
    },

    // ── 3. Medical Practice ───────────────────────────────────────────
    {
      name: "Medical Practice",
      industry: "Healthcare",
      description: "Clean, trustworthy medical practice template with calming teal tones and professional imagery.",
      category: "business",
      tags: ["doctor", "healthcare", "medical", "clinic", "health"],
      previewColors: { primary: "#0d9488", secondary: "#134e4a", accent: "#f0fdfa" },
      globalStyles: makeGlobalStyles("#0d9488", "#134e4a", "#f0fdfa"),
      schemaJson: [
        navbar("CarePoint Medical", ["Services", "Physicians", "Patient Portal", "Contact"], "#fff", "#134e4a"),
        splitHero("#f0fdfa", "#134e4a",
          "Compassionate Care, Modern Medicine",
          "Our board-certified physicians combine cutting-edge treatments with a patient-first approach to deliver exceptional healthcare outcomes.",
          "Book Appointment", "#0d9488", "#fff", IMG.doctor),
        stats("#0d9488", [
          { value: "15,000+", label: "Patients Served" },
          { value: "25+", label: "Specialist Doctors" },
          { value: "99%", label: "Patient Rating" },
        ], "#fff", "rgba(255,255,255,0.7)"),
        features("#fff", "Our Services", "#134e4a", [
          { title: "Primary Care", desc: "Comprehensive annual exams, preventive screenings, and chronic disease management." },
          { title: "Urgent Care", desc: "Walk-in availability for non-emergency conditions with minimal wait times." },
          { title: "Specialist Referrals", desc: "Seamless referral network connecting you with top specialists in every field." },
        ], "#f0fdfa", "#134e4a"),
        ctaBg(IMG.hospital, 0.6,
          "Your Health is Our Priority",
          "New patients welcome. Same-day appointments available.",
          "Schedule Today", "#0d9488", "#fff"),
      ],
    },

    // ── 4. SaaS Startup ──────────────────────────────────────────────
    {
      name: "SaaS Startup",
      industry: "Technology",
      description: "Bold, modern SaaS template with gradient accents and clean product showcasing.",
      category: "business",
      tags: ["saas", "startup", "technology", "software", "app"],
      previewColors: { primary: "#7c3aed", secondary: "#1e1b4b", accent: "#06b6d4" },
      globalStyles: makeGlobalStyles("#7c3aed", "#1e1b4b", "#06b6d4"),
      schemaJson: [
        navbar("Flowbase", ["Features", "Pricing", "Docs", "Sign Up"], "#1e1b4b", "#fff"),
        bgHero(IMG.tech, 0.7,
          "Where Big Ideas Come to Life",
          "The all-in-one platform that helps teams ship products faster, with built-in CI/CD, analytics, and real-time collaboration.",
          "Start Free Trial", "#7c3aed", "#fff"),
        stats("#1e1b4b", [
          { value: "50K+", label: "Active Users" },
          { value: "99.9%", label: "Uptime SLA" },
          { value: "2.5x", label: "Faster Deploys" },
          { value: "500+", label: "Integrations" },
        ], "#06b6d4", "rgba(255,255,255,0.6)"),
        features("#fff", "Everything You Need to Ship", "#1e1b4b", [
          { title: "Real-time Collaboration", desc: "Work together with live cursors, inline comments, and shared dashboards." },
          { title: "One-click Deploys", desc: "Push to production with confidence. Automatic rollbacks if anything goes wrong." },
          { title: "Built-in Analytics", desc: "Track every metric that matters with customizable dashboards and alerts." },
        ], "#f5f3ff", "#1e1b4b"),
        ctaBanner("#7c3aed", "Ready to Transform Your Workflow?", "#fff",
          "Join 50,000+ teams already building faster with Flowbase. No credit card required.",
          "rgba(255,255,255,0.8)", "Get Started Free", "#fff", "#7c3aed"),
      ],
    },

    // ── 5. Luxury Real Estate ────────────────────────────────────────
    {
      name: "Luxury Real Estate",
      industry: "Real Estate",
      description: "Upscale real estate template with stunning property photography and dark gold accents.",
      category: "business",
      tags: ["real estate", "property", "homes", "luxury", "agent"],
      previewColors: { primary: "#1c1917", secondary: "#292524", accent: "#d4a843" },
      globalStyles: makeGlobalStyles("#1c1917", "#292524", "#d4a843"),
      schemaJson: [
        navbar("Aria Blake Realty", ["Listings", "About", "Services", "Contact"], "transparent", "#fff"),
        bgHero(IMG.house, 0.4,
          "Stop Searching.\nStart Living.",
          "Exclusive luxury properties in the most sought-after neighborhoods. Your dream home is waiting.",
          "View Listings", "#d4a843", "#1c1917"),
        stats("#1c1917", [
          { value: "$850M+", label: "Property Sold" },
          { value: "1,200+", label: "Homes Closed" },
          { value: "15", label: "Years Experience" },
        ], "#d4a843", "#a8a29e"),
        imgText("#fff", "A Personalized Approach", "#1c1917",
          "We don't just sell homes — we craft lifestyles. Our agents combine deep market knowledge with white-glove service to match you with the perfect property.",
          "#57534e", IMG.interior, true),
        ctaBanner("#292524", "Find Your Perfect Home", "#fff",
          "Let's start the conversation. Schedule a private showing or browse our exclusive listings.",
          "#a8a29e", "Get a Free Consultation", "#d4a843", "#1c1917"),
      ],
    },

    // ── 6. Fitness Studio ────────────────────────────────────────────
    {
      name: "Fitness Studio",
      industry: "Fitness & Wellness",
      description: "High-energy fitness template with bold typography, dark backgrounds, and vibrant lime accents.",
      category: "business",
      tags: ["fitness", "gym", "workout", "training", "health"],
      previewColors: { primary: "#0a0a0a", secondary: "#171717", accent: "#84cc16" },
      globalStyles: makeGlobalStyles("#0a0a0a", "#171717", "#84cc16"),
      schemaJson: [
        navbar("ANESS", ["Classes", "Trainers", "Membership", "Book"], "#0a0a0a", "#fff"),
        bgHero(IMG.gym, 0.5,
          "REDEFINE YOUR LIMITS",
          "Step into a dynamic fitness environment built to challenge and empower you every single day.",
          "Book Your Class", "#84cc16", "#0a0a0a"),
        stats("#0a0a0a", [
          { value: "50+", label: "Classes Weekly" },
          { value: "12", label: "Expert Trainers" },
          { value: "5AM-11PM", label: "Open Hours" },
          { value: "2,000+", label: "Active Members" },
        ], "#84cc16", "#a3a3a3"),
        features("#171717", "Train Your Way", "#fff", [
          { title: "HIIT & Cardio", desc: "Burn calories and build endurance with our high-intensity interval sessions." },
          { title: "Strength Training", desc: "Olympic lifting, powerlifting, and functional strength programs." },
          { title: "Yoga & Recovery", desc: "Restore your body and mind with guided yoga, stretching, and meditation." },
        ], "#262626", "#fff"),
        ctaBg(IMG.workout, 0.55,
          "Your Transformation Starts Today",
          "First class is free. No commitment, no excuses.",
          "Start Free Trial", "#84cc16", "#0a0a0a"),
      ],
    },

    // ── 7. Photography Portfolio ─────────────────────────────────────
    {
      name: "Photography Portfolio",
      industry: "Photography",
      description: "Minimal, elegant photography portfolio with full-bleed imagery and clean typography.",
      category: "portfolio",
      tags: ["photography", "portfolio", "gallery", "creative", "photographer"],
      previewColors: { primary: "#0a0a0a", secondary: "#262626", accent: "#e5e5e5" },
      globalStyles: makeGlobalStyles("#0a0a0a", "#262626", "#e5e5e5"),
      schemaJson: [
        navbar("Lens & Light", ["Portfolio", "About", "Prints", "Contact"], "#0a0a0a", "#fff"),
        bgHero(IMG.landscape, 0.3,
          "Capturing Moments\nThat Last Forever",
          "Award-winning photography for weddings, portraits, and commercial projects.",
          "View Portfolio", "#fff", "#0a0a0a"),
        sec({ backgroundColor: "#0a0a0a", padding: "60px 48px" }, [
          grd("repeat(3, 1fr)", "12px", {}, [
            img(IMG.camera, "Camera setup", { width: "100%", height: "240px", objectFit: "cover", borderRadius: "4px" }),
            img(IMG.portrait, "Portrait work", { width: "100%", height: "240px", objectFit: "cover", borderRadius: "4px" }),
            img(IMG.flowers, "Nature detail", { width: "100%", height: "240px", objectFit: "cover", borderRadius: "4px" }),
          ]),
        ]),
        imgText("#0a0a0a", "About the Artist", "#fff",
          "With over a decade behind the lens, I specialize in capturing authentic emotion and raw beauty. My work has been featured in Vogue, National Geographic, and The New York Times.",
          "#a3a3a3", IMG.camera, true),
        ctaBanner("#171717", "Let's Create Something Beautiful", "#fff",
          "Available for bookings worldwide. Limited availability for 2026.",
          "#a3a3a3", "Get in Touch", "#fff", "#0a0a0a"),
      ],
    },

    // ── 8. Creative Agency ───────────────────────────────────────────
    {
      name: "Creative Agency",
      industry: "Agency & Consulting",
      description: "Vibrant agency template showcasing creativity, teamwork, and bold design thinking.",
      category: "agency",
      tags: ["agency", "creative", "design", "marketing", "consulting"],
      previewColors: { primary: "#2563eb", secondary: "#0f172a", accent: "#f97316" },
      globalStyles: makeGlobalStyles("#2563eb", "#0f172a", "#f97316"),
      schemaJson: [
        navbar("Pixel & Co", ["Work", "Services", "Team", "Contact"], "#0f172a", "#fff"),
        splitHero("#0f172a", "#fff",
          "Crafting Digital Experiences That Feel Effortless",
          "We're a full-service creative agency helping brands connect with their audiences through design, development, and strategy.",
          "See Our Work", "#f97316", "#fff", IMG.team, true),
        stats("#2563eb", [
          { value: "200+", label: "Projects Delivered" },
          { value: "50+", label: "Happy Clients" },
          { value: "15", label: "Awards Won" },
          { value: "8", label: "Team Members" },
        ], "#fff", "rgba(255,255,255,0.7)"),
        features("#fff", "What We Do", "#0f172a", [
          { title: "Brand Strategy", desc: "Define your brand's voice, positioning, and visual identity from the ground up." },
          { title: "Web Development", desc: "Custom websites and web apps built with cutting-edge technologies." },
          { title: "Digital Marketing", desc: "Data-driven campaigns across SEO, social, PPC, and content marketing." },
        ], "#f1f5f9", "#0f172a"),
        ctaBanner("#0f172a", "Have a Project in Mind?", "#fff",
          "Let's talk about how we can bring your vision to life.",
          "rgba(255,255,255,0.7)", "Start a Project", "#f97316", "#fff"),
      ],
    },

    // ── 9. Online Store ──────────────────────────────────────────────
    {
      name: "Online Store",
      industry: "E-commerce",
      description: "Clean, modern e-commerce template with elegant product photography and warm neutral tones.",
      category: "ecommerce",
      tags: ["ecommerce", "shop", "retail", "store", "products"],
      previewColors: { primary: "#78716c", secondary: "#292524", accent: "#a8a29e" },
      globalStyles: makeGlobalStyles("#78716c", "#292524", "#a8a29e"),
      schemaJson: [
        navbar("Umbral", ["All Products", "Living", "Bedroom", "New Arrivals", "Sale"], "#fff", "#292524"),
        splitHero("#f5f5f4", "#292524",
          "Naturally Made for Living",
          "Thoughtfully made textiles that bring warmth, texture, and story into every room.",
          "Shop Now", "#292524", "#fff", IMG.fashion),
        sec({ backgroundColor: "#fff", padding: "60px 48px" }, [
          hd("Best Sellers", "h2", { fontSize: "28px", fontWeight: "700", color: "#292524", marginBottom: "8px" }),
          sp("32px"),
          grd("repeat(3, 1fr)", "24px", {}, [
            col({ gap: "12px" }, [
              img(IMG.product, "Product 1", { width: "100%", height: "280px", objectFit: "cover", borderRadius: "8px" }),
              tx("Linen Throw Blanket", { fontSize: "15px", fontWeight: "600", color: "#292524" }),
              tx("$89", { fontSize: "14px", color: "#78716c" }),
            ]),
            col({ gap: "12px" }, [
              img(IMG.coffeeBeans, "Product 2", { width: "100%", height: "280px", objectFit: "cover", borderRadius: "8px" }),
              tx("Ceramic Vase Set", { fontSize: "15px", fontWeight: "600", color: "#292524" }),
              tx("$64", { fontSize: "14px", color: "#78716c" }),
            ]),
            col({ gap: "12px" }, [
              img(IMG.nails, "Product 3", { width: "100%", height: "280px", objectFit: "cover", borderRadius: "8px" }),
              tx("Scented Candle Trio", { fontSize: "15px", fontWeight: "600", color: "#292524" }),
              tx("$42", { fontSize: "14px", color: "#78716c" }),
            ]),
          ]),
        ]),
        ctaBanner("#292524", "Join the Umbral Family", "#fff",
          "Subscribe for 15% off your first order plus early access to new collections.",
          "#a8a29e", "Subscribe", "#f5f5f4", "#292524"),
      ],
    },

    // ── 10. Charity Foundation ────────────────────────────────────────
    {
      name: "Charity Foundation",
      industry: "Non-profit",
      description: "Inspiring non-profit template with warm green tones and powerful impact storytelling.",
      category: "business",
      tags: ["charity", "non-profit", "donate", "volunteer", "cause"],
      previewColors: { primary: "#16a34a", secondary: "#14532d", accent: "#fbbf24" },
      globalStyles: makeGlobalStyles("#16a34a", "#14532d", "#fbbf24"),
      schemaJson: [
        navbar("Hope Foundation", ["Our Mission", "Programs", "Get Involved", "Donate"], "#14532d", "#fff"),
        bgHero(IMG.volunteers, 0.45,
          "Together, We Can\nChange the World",
          "Empowering communities through education, clean water, and sustainable development since 1998.",
          "Donate Now", "#fbbf24", "#14532d"),
        stats("#14532d", [
          { value: "2M+", label: "Lives Impacted" },
          { value: "45", label: "Countries" },
          { value: "500+", label: "Active Projects" },
          { value: "$120M", label: "Funds Raised" },
        ], "#fbbf24", "rgba(255,255,255,0.7)"),
        features("#fff", "Our Programs", "#14532d", [
          { title: "Clean Water Initiative", desc: "Building wells and water filtration systems in underserved communities worldwide." },
          { title: "Education for All", desc: "Providing scholarships, school supplies, and teacher training in developing regions." },
          { title: "Sustainable Farming", desc: "Teaching modern agricultural techniques to help communities feed themselves." },
        ], "#f0fdf4", "#14532d"),
        ctaBanner("#16a34a", "Every Dollar Makes a Difference", "#fff",
          "100% of donations go directly to our programs. Join 50,000+ monthly donors.",
          "rgba(255,255,255,0.8)", "Give Today", "#fbbf24", "#14532d"),
      ],
    },

    // ── 11. Construction Company ─────────────────────────────────────
    {
      name: "Construction Company",
      industry: "Construction",
      description: "Rugged, professional construction template with bold yellows and industrial imagery.",
      category: "business",
      tags: ["construction", "builder", "contractor", "building", "renovation"],
      previewColors: { primary: "#ca8a04", secondary: "#1c1917", accent: "#fbbf24" },
      globalStyles: makeGlobalStyles("#ca8a04", "#1c1917", "#fbbf24"),
      schemaJson: [
        navbar("Ironclad Builders", ["Services", "Projects", "About", "Get a Quote"], "#1c1917", "#fff"),
        bgHero(IMG.construction, 0.5,
          "Building Tomorrow's Landmarks",
          "Commercial and residential construction with an unwavering commitment to quality, safety, and on-time delivery.",
          "Request a Quote", "#fbbf24", "#1c1917"),
        stats("#1c1917", [
          { value: "1,500+", label: "Projects Completed" },
          { value: "35+", label: "Years in Business" },
          { value: "100%", label: "Licensed & Insured" },
        ], "#fbbf24", "#a8a29e"),
        features("#fff", "Our Services", "#1c1917", [
          { title: "Commercial Construction", desc: "Office buildings, retail spaces, and industrial facilities from ground up." },
          { title: "Residential Builds", desc: "Custom homes, renovations, and additions built to your exact specifications." },
          { title: "Project Management", desc: "End-to-end oversight ensuring projects stay on budget and on schedule." },
        ], "#fefce8", "#1c1917"),
        ctaBg(IMG.tools, 0.6,
          "Ready to Break Ground?",
          "Get a free project estimate from our experienced team.",
          "Get Free Estimate", "#fbbf24", "#1c1917"),
      ],
    },

    // ── 12. Accounting Firm ──────────────────────────────────────────
    {
      name: "Accounting Firm",
      industry: "Finance",
      description: "Professional accounting firm template with navy blues and trust-building design.",
      category: "business",
      tags: ["accounting", "finance", "tax", "bookkeeping", "CPA"],
      previewColors: { primary: "#1e40af", secondary: "#0f172a", accent: "#38bdf8" },
      globalStyles: makeGlobalStyles("#1e40af", "#0f172a", "#38bdf8"),
      schemaJson: [
        navbar("Summit Financial", ["Services", "Industries", "Team", "Contact"], "#fff", "#0f172a"),
        splitHero("#0f172a", "#fff",
          "Financial Clarity for Growing Businesses",
          "Strategic tax planning, auditing, and advisory services that help you make smarter decisions with your money.",
          "Free Consultation", "#38bdf8", "#0f172a", IMG.charts),
        stats("#1e40af", [
          { value: "$500M+", label: "Assets Managed" },
          { value: "2,000+", label: "Clients Served" },
          { value: "40+", label: "Years Experience" },
        ], "#fff", "rgba(255,255,255,0.7)"),
        features("#fff", "How We Help", "#0f172a", [
          { title: "Tax Strategy", desc: "Minimize your tax burden with proactive planning and year-round advisory." },
          { title: "Audit & Assurance", desc: "Thorough financial audits that build investor and stakeholder confidence." },
          { title: "Business Advisory", desc: "Growth strategies, M&A support, and CFO-level insights on demand." },
        ], "#f0f9ff", "#0f172a"),
        ctaBanner("#0f172a", "Let's Talk About Your Finances", "#fff",
          "Schedule a complimentary 30-minute consultation with one of our CPAs.",
          "#94a3b8", "Book a Call", "#38bdf8", "#0f172a"),
      ],
    },

    // ── 13. Beauty Salon ─────────────────────────────────────────────
    {
      name: "Beauty Salon",
      industry: "Beauty & Salon",
      description: "Elegant beauty salon template with soft pink tones and stylish photography.",
      category: "business",
      tags: ["beauty", "salon", "spa", "hair", "nails", "makeup"],
      previewColors: { primary: "#be185d", secondary: "#1c1917", accent: "#fda4af" },
      globalStyles: makeGlobalStyles("#be185d", "#1c1917", "#fda4af"),
      schemaJson: [
        navbar("Erella Hair Studio", ["Services", "Gallery", "Pricing", "Book Now"], "#fff", "#1c1917"),
        splitHero("#fff", "#1c1917",
          "Bespoke Craftsmanship,\nUnapologetic Confidence",
          "Discover a salon experience where artistry meets self-expression. Your style, elevated.",
          "Book Now", "#be185d", "#fff", IMG.salon),
        features("#fdf2f8", "Our Services", "#1c1917", [
          { title: "Hair Design", desc: "Precision cuts, vibrant color, and styling by award-winning artists." },
          { title: "Skincare & Facials", desc: "Customized treatments using premium organic and clinical-grade products." },
          { title: "Nails & Lashes", desc: "Meticulous manicures, pedicures, and lash extensions for every occasion." },
        ], "#fff", "#1c1917"),
        testimonialsRow("#fff", "What Our Clients Say", "#1c1917", [
          { quote: "I've never felt more confident. The team truly understands modern beauty.", name: "Sarah M.", role: "Client since 2021" },
          { quote: "The attention to detail is incredible. I won't go anywhere else.", name: "Jennifer L.", role: "Client since 2019" },
          { quote: "A transformative experience every single visit. Absolutely world-class.", name: "Priya K.", role: "Client since 2022" },
        ], "#fdf2f8", "#1c1917"),
        ctaBanner("#be185d", "Your Transformation Awaits", "#fff",
          "Book your appointment online and step into a new level of confidence.",
          "rgba(255,255,255,0.8)", "Book Appointment", "#fff", "#be185d"),
      ],
    },

    // ── 14. School Academy ───────────────────────────────────────────
    {
      name: "School Academy",
      industry: "Education",
      description: "Warm, welcoming school template with blue and yellow accents and campus photography.",
      category: "business",
      tags: ["school", "education", "academy", "learning", "students"],
      previewColors: { primary: "#1d4ed8", secondary: "#1e293b", accent: "#eab308" },
      globalStyles: makeGlobalStyles("#1d4ed8", "#1e293b", "#eab308"),
      schemaJson: [
        navbar("Westfield Academy", ["Programs", "Admissions", "Campus Life", "Apply"], "#1d4ed8", "#fff"),
        bgHero(IMG.campus, 0.45,
          "Where Curiosity Becomes Achievement",
          "A rigorous academic environment nurturing tomorrow's leaders through innovation, creativity, and character.",
          "Apply Now", "#eab308", "#1e293b"),
        stats("#1e293b", [
          { value: "12:1", label: "Student-Teacher Ratio" },
          { value: "98%", label: "College Acceptance" },
          { value: "50+", label: "Clubs & Activities" },
          { value: "1965", label: "Established" },
        ], "#eab308", "#94a3b8"),
        features("#fff", "Why Westfield", "#1e293b", [
          { title: "STEM Excellence", desc: "State-of-the-art labs, robotics program, and partnerships with leading universities." },
          { title: "Arts & Humanities", desc: "Theater, music, visual arts, and creative writing woven into every student's journey." },
          { title: "Athletics", desc: "25 varsity sports teams with championship-caliber coaching and facilities." },
        ], "#eff6ff", "#1e293b"),
        ctaBanner("#1d4ed8", "Begin Your Journey", "#fff",
          "Schedule a campus tour or start your application today. Enrollment for 2026-2027 is now open.",
          "rgba(255,255,255,0.8)", "Schedule a Tour", "#eab308", "#1e293b"),
      ],
    },

    // ── 15. Church Community ─────────────────────────────────────────
    {
      name: "Church Community",
      industry: "Religious",
      description: "Warm, inviting church template with purple and gold tones and community-focused design.",
      category: "business",
      tags: ["church", "faith", "community", "worship", "religious"],
      previewColors: { primary: "#7e22ce", secondary: "#1e1b4b", accent: "#fbbf24" },
      globalStyles: makeGlobalStyles("#7e22ce", "#1e1b4b", "#fbbf24"),
      schemaJson: [
        navbar("Grace Community Church", ["Sermons", "Ministries", "Events", "Visit Us"], "#1e1b4b", "#fff"),
        bgHero(IMG.church, 0.5,
          "A Place to Belong, Believe, and Become",
          "Join a vibrant community of faith where everyone is welcome. Sunday services at 9 AM and 11 AM.",
          "Plan Your Visit", "#fbbf24", "#1e1b4b"),
        features("#fff", "Get Connected", "#1e1b4b", [
          { title: "Sunday Worship", desc: "Uplifting worship, powerful messages, and a welcoming atmosphere for all ages." },
          { title: "Small Groups", desc: "Build deeper relationships through weekly Bible study and fellowship groups." },
          { title: "Youth Ministry", desc: "Engaging programs for teens including retreats, service projects, and mentorship." },
        ], "#f5f3ff", "#1e1b4b"),
        imgText("#fafaf9", "Our Mission", "#1e1b4b",
          "We exist to love God, love people, and make a difference. Since 1987, Grace Community has been a beacon of hope, serving our city through outreach, education, and compassion.",
          "#4c1d95", IMG.charity, true),
        ctaBanner("#7e22ce", "You're Invited This Sunday", "#fff",
          "Experience the warmth of our community. First-time guests receive a welcome gift.",
          "rgba(255,255,255,0.8)", "Plan Your Visit", "#fbbf24", "#1e1b4b"),
      ],
    },

    // ── 16. City Government Portal ───────────────────────────────────
    {
      name: "City Government Portal",
      industry: "Government",
      description: "Clean, accessible city government portal with navy and white civic design.",
      category: "government",
      tags: ["government", "city", "municipal", "civic", "public"],
      previewColors: { primary: "#1e3a5f", secondary: "#0f172a", accent: "#2563eb" },
      globalStyles: makeGlobalStyles("#1e3a5f", "#0f172a", "#2563eb"),
      schemaJson: [
        navbar("City of Springfield", ["Services", "Government", "Residents", "Business"], "#0f172a", "#fff"),
        bgHero(IMG.city, 0.5,
          "Welcome to Springfield",
          "Your gateway to city services, public records, meetings, and community resources.",
          "Find Services", "#2563eb", "#fff"),
        features("#fff", "Quick Access", "#0f172a", [
          { title: "Pay Bills Online", desc: "Water, utilities, property tax, and parking tickets — all payable securely online." },
          { title: "Report an Issue", desc: "Potholes, streetlights, graffiti, or noise complaints. Report it and we'll handle it." },
          { title: "Meeting Calendar", desc: "City council agendas, public hearings, and community board meeting schedules." },
        ], "#f0f9ff", "#0f172a"),
        stats("#0f172a", [
          { value: "185K", label: "Residents Served" },
          { value: "24/7", label: "Online Services" },
          { value: "12", label: "City Departments" },
          { value: "95%", label: "Satisfaction Rate" },
        ], "#2563eb", "#94a3b8"),
        ctaBanner("#1e3a5f", "Stay Informed", "#fff",
          "Sign up for emergency alerts, newsletter updates, and community event notifications.",
          "rgba(255,255,255,0.8)", "Subscribe to Alerts", "#2563eb", "#fff"),
      ],
    },

    // ── 17. County Sheriff ───────────────────────────────────────────
    {
      name: "County Sheriff Office",
      industry: "Government",
      description: "Authoritative sheriff's office template with dark blue and gold badge-inspired design.",
      category: "government",
      tags: ["sheriff", "police", "law enforcement", "public safety", "government"],
      previewColors: { primary: "#1e3a5f", secondary: "#0a1628", accent: "#d4a843" },
      globalStyles: makeGlobalStyles("#1e3a5f", "#0a1628", "#d4a843"),
      schemaJson: [
        navbar("County Sheriff's Office", ["Services", "Most Wanted", "Records", "Contact"], "#0a1628", "#fff"),
        bgHero(IMG.bridge, 0.55,
          "Protecting Our Community\nWith Honor and Integrity",
          "The County Sheriff's Office is committed to maintaining public safety through professionalism, transparency, and community partnership.",
          "Report a Tip", "#d4a843", "#0a1628"),
        features("#fff", "Public Services", "#0a1628", [
          { title: "Crime Reporting", desc: "File a report online for non-emergency incidents including theft, vandalism, and fraud." },
          { title: "Background Checks", desc: "Request criminal background checks for employment, housing, or personal use." },
          { title: "Community Programs", desc: "Neighborhood watch, Citizens Academy, and youth outreach programs." },
        ], "#f8fafc", "#0a1628"),
        stats("#0a1628", [
          { value: "450+", label: "Deputies on Duty" },
          { value: "911", label: "Emergency Line" },
          { value: "24/7", label: "Dispatch Center" },
        ], "#d4a843", "#94a3b8"),
        ctaBanner("#1e3a5f", "See Something? Say Something.", "#fff",
          "Your tips help keep our community safe. All reports can be made anonymously.",
          "rgba(255,255,255,0.8)", "Submit a Tip", "#d4a843", "#0a1628"),
      ],
    },

    // ── 18. Public Library ───────────────────────────────────────────
    {
      name: "Public Library",
      industry: "Government",
      description: "Warm, knowledge-focused library template with rich browns and inviting book imagery.",
      category: "government",
      tags: ["library", "books", "reading", "public", "education"],
      previewColors: { primary: "#92400e", secondary: "#451a03", accent: "#fbbf24" },
      globalStyles: makeGlobalStyles("#92400e", "#451a03", "#fbbf24"),
      schemaJson: [
        navbar("Springfield Public Library", ["Catalog", "Programs", "Hours", "My Account"], "#451a03", "#fff"),
        bgHero(IMG.library, 0.4,
          "Discover, Learn, Connect",
          "Your free gateway to books, digital media, community programs, and lifelong learning.",
          "Search Catalog", "#fbbf24", "#451a03"),
        features("#fff", "Library Services", "#451a03", [
          { title: "Digital Library", desc: "Access thousands of e-books, audiobooks, and streaming content from home." },
          { title: "Children's Programs", desc: "Story time, summer reading challenges, and STEM workshops for ages 3-12." },
          { title: "Meeting Rooms", desc: "Reserve quiet study rooms or large meeting spaces for your group — free of charge." },
        ], "#fffbeb", "#451a03"),
        stats("#451a03", [
          { value: "250K+", label: "Books & Media" },
          { value: "1,200", label: "Daily Visitors" },
          { value: "Free", label: "Library Card" },
          { value: "6", label: "Branch Locations" },
        ], "#fbbf24", "rgba(255,255,255,0.7)"),
        ctaBanner("#92400e", "Get Your Free Library Card", "#fff",
          "All residents can sign up for a library card online. Instant access to our entire collection.",
          "rgba(255,255,255,0.8)", "Sign Up Today", "#fbbf24", "#451a03"),
      ],
    },

    // ── 19. Parks & Recreation ───────────────────────────────────────
    {
      name: "Parks & Recreation",
      industry: "Government",
      description: "Fresh, nature-inspired parks department template with vibrant greens and outdoor photography.",
      category: "government",
      tags: ["parks", "recreation", "nature", "outdoor", "community"],
      previewColors: { primary: "#15803d", secondary: "#14532d", accent: "#86efac" },
      globalStyles: makeGlobalStyles("#15803d", "#14532d", "#86efac"),
      schemaJson: [
        navbar("Parks & Recreation Dept", ["Parks", "Programs", "Facilities", "Events"], "#14532d", "#fff"),
        bgHero(IMG.nature, 0.35,
          "Explore the Great Outdoors\nIn Your Own Backyard",
          "42 parks, 120 miles of trails, and hundreds of programs for every age and ability.",
          "Find a Park", "#86efac", "#14532d"),
        stats("#14532d", [
          { value: "42", label: "City Parks" },
          { value: "120mi", label: "Trails & Paths" },
          { value: "8", label: "Community Centers" },
          { value: "300+", label: "Annual Programs" },
        ], "#86efac", "rgba(255,255,255,0.7)"),
        features("#fff", "What's Available", "#14532d", [
          { title: "Youth Sports Leagues", desc: "Soccer, basketball, baseball, and swimming for kids ages 5-17." },
          { title: "Nature Programs", desc: "Guided hikes, bird watching, gardening workshops, and ecology camps." },
          { title: "Facility Rentals", desc: "Pavilions, athletic fields, and community rooms available for your event." },
        ], "#f0fdf4", "#14532d"),
        ctaBg(IMG.parkTrail, 0.45,
          "Get Outside This Weekend",
          "Check our events calendar for festivals, concerts, and family activities.",
          "View Events", "#86efac", "#14532d"),
      ],
    },

    // ── 20. Wedding Planner ──────────────────────────────────────────
    {
      name: "Wedding Planner",
      industry: "Events",
      description: "Romantic wedding planner template with blush tones, elegant typography, and floral imagery.",
      category: "business",
      tags: ["wedding", "planner", "events", "bridal", "celebration"],
      previewColors: { primary: "#be185d", secondary: "#1c1917", accent: "#fda4af" },
      globalStyles: makeGlobalStyles("#be185d", "#1c1917", "#fda4af"),
      schemaJson: [
        navbar("Blooming Events", ["Services", "Portfolio", "About", "Inquire"], "#fff", "#1c1917"),
        bgHero(IMG.wedding, 0.35,
          "Your Dream Wedding,\nFlawlessly Executed",
          "Full-service wedding planning and coordination for the most important day of your life.",
          "Start Planning", "#be185d", "#fff"),
        features("#fff", "Our Packages", "#1c1917", [
          { title: "Full Planning", desc: "From engagement to honeymoon send-off — we handle every last detail." },
          { title: "Day-of Coordination", desc: "We execute your vision so you can be fully present on your big day." },
          { title: "Design & Decor", desc: "Custom floral arrangements, tablescapes, and venue styling." },
        ], "#fdf2f8", "#1c1917"),
        imgText("#fafaf9", "Meet Your Planner", "#1c1917",
          "Hi, I'm Sophie. With 12 years of experience and 400+ weddings, I bring calm, creativity, and meticulous attention to every celebration I touch.",
          "#57534e", IMG.weddingFloral, true),
        ctaBanner("#be185d", "Let's Create Something Magical", "#fff",
          "Book a complimentary consultation to discuss your vision.",
          "rgba(255,255,255,0.8)", "Book Consultation", "#fff", "#be185d"),
      ],
    },

    // ── 21. Travel Agency ────────────────────────────────────────────
    {
      name: "Travel Agency",
      industry: "Travel & Tourism",
      description: "Adventurous travel agency template with stunning destination photography and warm accents.",
      category: "business",
      tags: ["travel", "tourism", "vacation", "adventure", "agency"],
      previewColors: { primary: "#0369a1", secondary: "#0c4a6e", accent: "#f97316" },
      globalStyles: makeGlobalStyles("#0369a1", "#0c4a6e", "#f97316"),
      schemaJson: [
        navbar("Wanderlust Travel", ["Destinations", "Packages", "About", "Book Trip"], "#0c4a6e", "#fff"),
        bgHero(IMG.travel, 0.4,
          "Adventure Awaits Around Every Corner",
          "Curated travel experiences to the world's most breathtaking destinations. Let us plan your perfect escape.",
          "Explore Destinations", "#f97316", "#fff"),
        stats("#0c4a6e", [
          { value: "120+", label: "Destinations" },
          { value: "50K+", label: "Happy Travelers" },
          { value: "4.9★", label: "Average Rating" },
        ], "#f97316", "rgba(255,255,255,0.7)"),
        features("#fff", "Popular Packages", "#0c4a6e", [
          { title: "European Discovery", desc: "14 days across Paris, Rome, Barcelona, and the Greek Islands. From $3,499." },
          { title: "Tropical Paradise", desc: "All-inclusive beachfront resorts in Bali, Maldives, or the Caribbean." },
          { title: "African Safari", desc: "Witness the Big Five with expert guides in Kenya and Tanzania." },
        ], "#fff7ed", "#0c4a6e"),
        ctaBg(IMG.airplane, 0.55,
          "Where Will You Go Next?",
          "Get a custom trip quote in 24 hours. Zero planning stress guaranteed.",
          "Plan My Trip", "#f97316", "#fff"),
      ],
    },

    // ── 22. Auto Dealership ──────────────────────────────────────────
    {
      name: "Auto Dealership",
      industry: "Automotive",
      description: "Sleek auto dealership template with dark tones and bold red accents.",
      category: "business",
      tags: ["auto", "cars", "dealership", "automotive", "vehicles"],
      previewColors: { primary: "#dc2626", secondary: "#0a0a0a", accent: "#ef4444" },
      globalStyles: makeGlobalStyles("#dc2626", "#0a0a0a", "#ef4444"),
      schemaJson: [
        navbar("Metro Motors", ["Inventory", "Finance", "Service", "Contact"], "#0a0a0a", "#fff"),
        bgHero(IMG.car, 0.45,
          "Drive Your Dream",
          "Certified pre-owned and new vehicles at unbeatable prices. Trade-in welcome.",
          "Browse Inventory", "#dc2626", "#fff"),
        stats("#0a0a0a", [
          { value: "500+", label: "Vehicles in Stock" },
          { value: "0%", label: "APR Available" },
          { value: "4.8★", label: "Google Rating" },
          { value: "25+", label: "Years Trusted" },
        ], "#ef4444", "#a3a3a3"),
        features("#fff", "Why Metro Motors", "#0a0a0a", [
          { title: "Certified Pre-Owned", desc: "Every vehicle passes our rigorous 150-point inspection before hitting the lot." },
          { title: "Easy Financing", desc: "In-house financing with competitive rates. Apply online in minutes." },
          { title: "Service Center", desc: "Factory-trained technicians with genuine parts and a lifetime warranty option." },
        ], "#fef2f2", "#0a0a0a"),
        ctaBanner("#0a0a0a", "Your Next Car is Waiting", "#fff",
          "Schedule a test drive or get pre-approved for financing today.",
          "#a3a3a3", "Get Pre-Approved", "#dc2626", "#fff"),
      ],
    },

    // ── 23. Dental Office ────────────────────────────────────────────
    {
      name: "Dental Office",
      industry: "Dental",
      description: "Bright, friendly dental practice template with sky blue tones and a welcoming feel.",
      category: "business",
      tags: ["dental", "dentist", "teeth", "smile", "orthodontics"],
      previewColors: { primary: "#0284c7", secondary: "#0c4a6e", accent: "#7dd3fc" },
      globalStyles: makeGlobalStyles("#0284c7", "#0c4a6e", "#7dd3fc"),
      schemaJson: [
        navbar("BrightSmile Dental", ["Services", "Team", "Patient Info", "Book"], "#fff", "#0c4a6e"),
        splitHero("#f0f9ff", "#0c4a6e",
          "A Smile You'll Love to Show Off",
          "Gentle, modern dentistry for the whole family. From cleanings to cosmetic transformations.",
          "Book Appointment", "#0284c7", "#fff", IMG.smile),
        features("#fff", "Our Services", "#0c4a6e", [
          { title: "General Dentistry", desc: "Cleanings, exams, fillings, and preventive care for healthy smiles." },
          { title: "Cosmetic Dentistry", desc: "Veneers, whitening, and smile makeovers that boost your confidence." },
          { title: "Orthodontics", desc: "Invisalign and traditional braces for children, teens, and adults." },
        ], "#f0f9ff", "#0c4a6e"),
        testimonialsRow("#fff", "Patient Stories", "#0c4a6e", [
          { quote: "The most comfortable dental experience I've ever had. Truly caring team.", name: "David R.", role: "Patient since 2020" },
          { quote: "My kids actually WANT to go to the dentist now. That says everything.", name: "Lisa T.", role: "Patient since 2018" },
          { quote: "Invisalign changed my life. The results exceeded all my expectations.", name: "Maria S.", role: "Patient since 2022" },
        ], "#f0f9ff", "#0c4a6e"),
        ctaBanner("#0284c7", "Ready for Your Best Smile?", "#fff",
          "New patients receive a comprehensive exam, x-rays, and cleaning for $99.",
          "rgba(255,255,255,0.8)", "Book Today", "#fff", "#0284c7"),
      ],
    },

    // ── 24. Architecture Studio ──────────────────────────────────────
    {
      name: "Architecture Studio",
      industry: "Architecture",
      description: "Minimalist architecture studio template with monochrome tones and bold building photography.",
      category: "portfolio",
      tags: ["architecture", "design", "studio", "building", "interior design"],
      previewColors: { primary: "#171717", secondary: "#0a0a0a", accent: "#e5e5e5" },
      globalStyles: makeGlobalStyles("#171717", "#0a0a0a", "#e5e5e5"),
      schemaJson: [
        navbar("FORM Studio", ["Projects", "Practice", "Team", "Contact"], "#0a0a0a", "#fff"),
        bgHero(IMG.modernArch, 0.35,
          "Where Form\nMeets Function",
          "Award-winning architecture and interior design for residential, commercial, and cultural spaces.",
          "View Projects", "#fff", "#0a0a0a"),
        sec({ backgroundColor: "#0a0a0a", padding: "60px 48px" }, [
          grd("repeat(3, 1fr)", "8px", {}, [
            img(IMG.building, "Project 1", { width: "100%", height: "260px", objectFit: "cover" }),
            img(IMG.modernArch, "Project 2", { width: "100%", height: "260px", objectFit: "cover" }),
            img(IMG.interior, "Project 3", { width: "100%", height: "260px", objectFit: "cover" }),
          ]),
        ]),
        stats("#171717", [
          { value: "75+", label: "Projects Built" },
          { value: "12", label: "Design Awards" },
          { value: "20", label: "Years Practice" },
        ], "#e5e5e5", "#737373"),
        ctaBanner("#0a0a0a", "Let's Design Something Remarkable", "#fff",
          "We take on a limited number of projects each year to ensure exceptional quality.",
          "#737373", "Start a Conversation", "#fff", "#0a0a0a"),
      ],
    },

    // ── 25. Music Band ───────────────────────────────────────────────
    {
      name: "Music Band",
      industry: "Entertainment",
      description: "Energetic band/musician template with dark backgrounds, purple accents, and concert imagery.",
      category: "portfolio",
      tags: ["music", "band", "concert", "musician", "entertainment"],
      previewColors: { primary: "#7c3aed", secondary: "#0a0a0a", accent: "#c084fc" },
      globalStyles: makeGlobalStyles("#7c3aed", "#0a0a0a", "#c084fc"),
      schemaJson: [
        navbar("The Wavelengths", ["Music", "Tour", "Merch", "Contact"], "#0a0a0a", "#fff"),
        bgHero(IMG.concert, 0.45,
          "FEEL THE FREQUENCY",
          "New album 'Electric Dreams' out now. Stream everywhere.",
          "Listen Now", "#7c3aed", "#fff"),
        sec({ backgroundColor: "#0a0a0a", padding: "60px 48px" }, [
          hd("Tour Dates", "h2", { fontSize: "36px", fontWeight: "700", color: "#fff", textAlign: "center" }),
          sp("32px"),
          grd("1fr", "0px", {}, [
            sec({ display: "flex", flexDirection: "row", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid #262626" }, [
              tx("Mar 15 — Los Angeles, CA", { color: "#fff", fontSize: "16px" }),
              btn("Get Tickets", { padding: "8px 24px", backgroundColor: "#7c3aed", color: "#fff", borderRadius: "6px", fontSize: "14px", fontWeight: "600" }),
            ]),
            sec({ display: "flex", flexDirection: "row", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid #262626" }, [
              tx("Apr 02 — New York, NY", { color: "#fff", fontSize: "16px" }),
              btn("Get Tickets", { padding: "8px 24px", backgroundColor: "#7c3aed", color: "#fff", borderRadius: "6px", fontSize: "14px", fontWeight: "600" }),
            ]),
            sec({ display: "flex", flexDirection: "row", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid #262626" }, [
              tx("Apr 20 — Chicago, IL", { color: "#fff", fontSize: "16px" }),
              btn("Get Tickets", { padding: "8px 24px", backgroundColor: "#7c3aed", color: "#fff", borderRadius: "6px", fontSize: "14px", fontWeight: "600" }),
            ]),
          ]),
        ]),
        ctaBanner("#7c3aed", "Join the Mailing List", "#fff",
          "Get early access to tickets, exclusive merch drops, and behind-the-scenes content.",
          "rgba(255,255,255,0.8)", "Sign Up", "#fff", "#7c3aed"),
      ],
    },

    // ── 26. Personal Portfolio ────────────────────────────────────────
    {
      name: "Personal Portfolio",
      industry: "Portfolio",
      description: "Modern personal portfolio with split layout, portrait photo, and clean typography.",
      category: "portfolio",
      tags: ["portfolio", "personal", "developer", "designer", "freelancer"],
      previewColors: { primary: "#6d28d9", secondary: "#1e1b4b", accent: "#a78bfa" },
      globalStyles: makeGlobalStyles("#6d28d9", "#1e1b4b", "#a78bfa"),
      schemaJson: [
        navbar("John Douanias", ["About Me", "Resume", "Projects", "Contact"], "#1e1b4b", "#fff"),
        sec({ backgroundColor: "#1e1b4b", display: "flex", flexDirection: "row", minHeight: "520px" }, [
          col({ flex: "1", backgroundColor: "#6d28d9", padding: "60px", justifyContent: "center", alignItems: "center", gap: "16px" }, [
            hd("Hello", "h1", { fontSize: "72px", fontWeight: "800", color: "#fff", lineHeight: "1.0" }),
            img(IMG.portrait, "John Douanias", { width: "180px", height: "180px", borderRadius: "50%", objectFit: "cover", border: "4px solid rgba(255,255,255,0.3)" }),
            tx("John Douanias", { fontSize: "18px", fontWeight: "600", color: "#fff" }),
            tx("Project Manager", { fontSize: "14px", color: "rgba(255,255,255,0.7)" }),
          ]),
          col({ flex: "1", padding: "60px", justifyContent: "center", gap: "20px", backgroundColor: "#1e1b4b" }, [
            tx("I'm a paragraph. Click here to add your own text and edit me. It's easy. Just click \"Edit Text\" or double click me to add your own content.", { fontSize: "15px", color: "rgba(255,255,255,0.8)", lineHeight: "1.7" }),
            tx("This is a great place to introduce yourself, share what you do, and highlight what makes your work truly unique.", { fontSize: "15px", color: "rgba(255,255,255,0.8)", lineHeight: "1.7" }),
            sec({ display: "flex", flexDirection: "row", gap: "12px" }, [
              btn("Resume", { padding: "12px 28px", backgroundColor: "transparent", color: "#a78bfa", borderRadius: "8px", fontSize: "14px", fontWeight: "600", border: "2px solid #a78bfa" }),
              btn("Projects", { padding: "12px 28px", backgroundColor: "#6d28d9", color: "#fff", borderRadius: "8px", fontSize: "14px", fontWeight: "600" }),
            ]),
          ]),
        ]),
        features("#fff", "What I Do", "#1e1b4b", [
          { title: "UX Design", desc: "User research, wireframing, prototyping, and usability testing." },
          { title: "Frontend Development", desc: "React, TypeScript, and modern CSS — pixel-perfect and performant." },
          { title: "Brand Strategy", desc: "Visual identity, brand guidelines, and design systems." },
        ], "#f5f3ff", "#1e1b4b"),
        ctaBanner("#1e1b4b", "Let's Work Together", "#fff",
          "Open for freelance projects and full-time opportunities.",
          "rgba(255,255,255,0.7)", "Get in Touch", "#6d28d9", "#fff"),
      ],
    },

    // ── 27. Podcast Show ─────────────────────────────────────────────
    {
      name: "Podcast Show",
      industry: "Media",
      description: "Bold podcast template with dark theme, yellow accents, and microphone imagery.",
      category: "blog",
      tags: ["podcast", "audio", "media", "show", "interviews"],
      previewColors: { primary: "#eab308", secondary: "#0a0a0a", accent: "#fde047" },
      globalStyles: makeGlobalStyles("#eab308", "#0a0a0a", "#fde047"),
      schemaJson: [
        navbar("The Deep Dive", ["Episodes", "About", "Guests", "Subscribe"], "#0a0a0a", "#fff"),
        splitHero("#0a0a0a", "#fff",
          "Conversations That Go Beneath the Surface",
          "Weekly long-form interviews with founders, scientists, artists, and thinkers who are shaping our world.",
          "Latest Episode", "#eab308", "#0a0a0a", IMG.podcasting, true),
        sec({ backgroundColor: "#171717", padding: "60px 48px" }, [
          hd("Recent Episodes", "h2", { fontSize: "32px", fontWeight: "700", color: "#fff", marginBottom: "8px" }),
          sp("32px"),
          grd("1fr", "0px", {}, [
            sec({ display: "flex", flexDirection: "row", gap: "20px", padding: "20px 0", borderBottom: "1px solid #262626", alignItems: "center" }, [
              col({ width: "60px", height: "60px", backgroundColor: "#eab308", borderRadius: "8px", alignItems: "center", justifyContent: "center", flexShrink: "0" }, [
                tx("▶", { fontSize: "24px", color: "#0a0a0a" }),
              ]),
              col({ gap: "4px", flex: "1" }, [
                tx("#127 — The Future of AI with Dr. Sarah Chen", { fontSize: "16px", fontWeight: "600", color: "#fff" }),
                tx("1hr 23min • Jan 15, 2026", { fontSize: "13px", color: "#737373" }),
              ]),
            ]),
            sec({ display: "flex", flexDirection: "row", gap: "20px", padding: "20px 0", borderBottom: "1px solid #262626", alignItems: "center" }, [
              col({ width: "60px", height: "60px", backgroundColor: "#eab308", borderRadius: "8px", alignItems: "center", justifyContent: "center", flexShrink: "0" }, [
                tx("▶", { fontSize: "24px", color: "#0a0a0a" }),
              ]),
              col({ gap: "4px", flex: "1" }, [
                tx("#126 — Building a Billion-Dollar Brand from Scratch", { fontSize: "16px", fontWeight: "600", color: "#fff" }),
                tx("58min • Jan 8, 2026", { fontSize: "13px", color: "#737373" }),
              ]),
            ]),
          ]),
        ]),
        ctaBanner("#eab308", "Never Miss an Episode", "#0a0a0a",
          "Subscribe on Apple Podcasts, Spotify, or wherever you listen.",
          "#44403c", "Subscribe Now", "#0a0a0a", "#eab308"),
      ],
    },

    // ── 28. Coffee Shop ──────────────────────────────────────────────
    {
      name: "Coffee Shop",
      industry: "Restaurant & Food",
      description: "Cozy coffee shop template with warm brown tones, cafe photography, and artisan vibes.",
      category: "business",
      tags: ["coffee", "cafe", "bakery", "drinks", "barista"],
      previewColors: { primary: "#78350f", secondary: "#1c1917", accent: "#f59e0b" },
      globalStyles: makeGlobalStyles("#78350f", "#1c1917", "#f59e0b"),
      schemaJson: [
        navbar("Toulouse Cafe", ["Menu", "Reservations", "Our Story", "Catering"], "#1c1917", "#fff"),
        bgHero(IMG.coffee, 0.4,
          "TOULOUSE",
          "Family-Owned Brasserie & Cafe. Est. 1987.",
          "Reserve a Table", "#f59e0b", "#1c1917"),
        features("#fefce8", "Our Offerings", "#1c1917", [
          { title: "Single-Origin Brews", desc: "Ethically sourced beans roasted in-house daily for peak flavor and freshness." },
          { title: "Artisan Pastries", desc: "Freshly baked croissants, sourdough, and seasonal treats from our kitchen." },
          { title: "Weekend Brunch", desc: "Locally famous brunch menu served Saturday & Sunday from 9AM to 2PM." },
        ], "#fff", "#1c1917"),
        imgText("#fff", "Roasted with Love", "#1c1917",
          "Every cup tells a story. We work directly with farmers in Colombia, Ethiopia, and Guatemala to bring you exceptional coffee. Our roasting process is slow, intentional, and always small-batch.",
          "#57534e", IMG.coffeeBeans, true),
        ctaBanner("#1c1917", "Visit Us Today", "#fff",
          "Open daily 6AM–9PM. 42 Main Street, Downtown.",
          "#a8a29e", "Get Directions", "#f59e0b", "#1c1917"),
      ],
    },

    // ── 29. Tech Blog ────────────────────────────────────────────────
    {
      name: "Tech Blog",
      industry: "Technology",
      description: "Clean tech blog template with modern typography and a focus on readability.",
      category: "blog",
      tags: ["blog", "tech", "writing", "articles", "news"],
      previewColors: { primary: "#2563eb", secondary: "#0f172a", accent: "#3b82f6" },
      globalStyles: makeGlobalStyles("#2563eb", "#0f172a", "#3b82f6"),
      schemaJson: [
        navbar("TechPulse", ["Articles", "Tutorials", "Newsletter", "About"], "#fff", "#0f172a"),
        splitHero("#f8fafc", "#0f172a",
          "Ideas, Insights, and Innovation",
          "A curated collection of deep dives into technology, product design, and the future of software.",
          "Read Latest", "#2563eb", "#fff", IMG.blogDesk),
        sec({ backgroundColor: "#fff", padding: "60px 48px" }, [
          hd("Latest Articles", "h2", { fontSize: "28px", fontWeight: "700", color: "#0f172a" }),
          sp("32px"),
          grd("repeat(3, 1fr)", "28px", {}, [
            col({ gap: "16px" }, [
              img(IMG.tech, "AI article", { width: "100%", height: "200px", objectFit: "cover", borderRadius: "10px" }),
              tx("The State of AI in 2026: What's Real and What's Hype", { fontSize: "16px", fontWeight: "600", color: "#0f172a", lineHeight: "1.4" }),
              tx("Jan 10, 2026 · 8 min read", { fontSize: "13px", color: "#64748b" }),
            ]),
            col({ gap: "16px" }, [
              img(IMG.laptop, "Dev article", { width: "100%", height: "200px", objectFit: "cover", borderRadius: "10px" }),
              tx("Why TypeScript Won: Lessons from 10 Years of Web Dev", { fontSize: "16px", fontWeight: "600", color: "#0f172a", lineHeight: "1.4" }),
              tx("Jan 5, 2026 · 6 min read", { fontSize: "13px", color: "#64748b" }),
            ]),
            col({ gap: "16px" }, [
              img(IMG.creative, "Design article", { width: "100%", height: "200px", objectFit: "cover", borderRadius: "10px" }),
              tx("Design Systems That Actually Scale", { fontSize: "16px", fontWeight: "600", color: "#0f172a", lineHeight: "1.4" }),
              tx("Dec 28, 2025 · 10 min read", { fontSize: "13px", color: "#64748b" }),
            ]),
          ]),
        ]),
        ctaBanner("#0f172a", "Stay in the Loop", "#fff",
          "Join 25,000 developers and designers who get our weekly newsletter.",
          "#94a3b8", "Subscribe Free", "#2563eb", "#fff"),
      ],
    },

    // ── 30. Coming Soon Landing ──────────────────────────────────────
    {
      name: "Coming Soon Landing",
      industry: "Landing Page",
      description: "Bold, minimal coming soon page with vibrant blue background and eye-catching typography.",
      category: "landing",
      tags: ["coming soon", "landing", "launch", "pre-launch", "minimal"],
      previewColors: { primary: "#2563eb", secondary: "#1e40af", accent: "#fff" },
      globalStyles: makeGlobalStyles("#2563eb", "#1e40af", "#fff"),
      schemaJson: [
        sec({ display: "flex", flexDirection: "row", justifyContent: "space-between", padding: "20px 48px", backgroundColor: "#2563eb", alignItems: "center" }, [
          tx("Sooni", { fontSize: "18px", fontWeight: "700", color: "#fff" }),
          sec({ display: "flex", flexDirection: "row", gap: "24px" }, [
            tx("About", { fontSize: "14px", color: "rgba(255,255,255,0.8)" }),
            n("SocialLinks", { links: "https://x.com\nhttps://linkedin.com\nhttps://github.com" }, { color: "#fff" }),
          ]),
        ]),
        sec({
          backgroundColor: "#2563eb",
          minHeight: "600px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "80px 48px",
          textAlign: "center",
        }, [
          tx("Our New Site is", { fontSize: "18px", color: "rgba(255,255,255,0.7)" }),
          sp("8px"),
          hd("COMING SOON", "h1", { fontSize: "80px", fontWeight: "900", color: "#fff", letterSpacing: "-0.03em", lineHeight: "1.0" }),
          sp("32px"),
          sec({ display: "flex", flexDirection: "row", gap: "16px" }, [
            btn("Book My Session", { padding: "14px 32px", backgroundColor: "#fff", color: "#2563eb", borderRadius: "8px", fontSize: "15px", fontWeight: "600" }),
            btn("Explore Services", { padding: "14px 32px", backgroundColor: "transparent", color: "#fff", borderRadius: "8px", fontSize: "15px", fontWeight: "600", border: "2px solid rgba(255,255,255,0.5)" }),
          ]),
        ]),
      ],
    },

  ];
}
