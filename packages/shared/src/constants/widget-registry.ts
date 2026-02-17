import type { NodeType } from "../schemas/node.schema.js";

export interface WidgetMeta {
  type: NodeType;
  label: string;
  category: "layout" | "content" | "utility" | "tools" | "forms" | "media" | "navigation" | "ecommerce" | "interactive" | "data" | "developer";
  isContainer: boolean;
  defaultProps: Record<string, unknown>;
  defaultStyle: Record<string, string>;
}

export const WIDGET_REGISTRY: Record<NodeType, WidgetMeta> = {
  Section: {
    type: "Section",
    label: "Section",
    category: "layout",
    isContainer: true,
    defaultProps: {},
    defaultStyle: {
      display: "flex",
      flexDirection: "column",
      padding: "60px 20px",
      width: "100%",
    },
  },
  Column: {
    type: "Column",
    label: "Column",
    category: "layout",
    isContainer: true,
    defaultProps: {},
    defaultStyle: {
      display: "flex",
      flexDirection: "column",
      flex: "1",
      gap: "16px",
    },
  },
  Container: {
    type: "Container",
    label: "Container",
    category: "layout",
    isContainer: true,
    defaultProps: {},
    defaultStyle: {
      maxWidth: "1200px",
      margin: "0 auto",
      width: "100%",
    },
  },
  Heading: {
    type: "Heading",
    label: "Heading",
    category: "content",
    isContainer: false,
    defaultProps: { text: "Heading", level: "h2" },
    defaultStyle: { fontSize: "32px", fontWeight: "700" },
  },
  Text: {
    type: "Text",
    label: "Text",
    category: "content",
    isContainer: false,
    defaultProps: { text: "Enter your text here." },
    defaultStyle: { fontSize: "16px", lineHeight: "1.6" },
  },
  Image: {
    type: "Image",
    label: "Image",
    category: "content",
    isContainer: false,
    defaultProps: {
      src: "https://placehold.co/600x400",
      alt: "Placeholder image",
    },
    defaultStyle: { width: "100%", maxWidth: "100%" },
  },
  Button: {
    type: "Button",
    label: "Button",
    category: "content",
    isContainer: false,
    defaultProps: { text: "Click Me", href: "#" },
    defaultStyle: {
      padding: "12px 24px",
      borderRadius: "6px",
      fontSize: "16px",
      fontWeight: "600",
    },
  },
  Grid: {
    type: "Grid",
    label: "Grid",
    category: "layout",
    isContainer: true,
    defaultProps: { columns: "2" },
    defaultStyle: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "16px",
      width: "100%",
    },
  },
  Row: {
    type: "Row",
    label: "Row",
    category: "layout",
    isContainer: true,
    defaultProps: {},
    defaultStyle: {
      display: "flex",
      flexDirection: "row",
      gap: "16px",
      width: "100%",
      alignItems: "flex-start",
    },
  },
  Video: {
    type: "Video",
    label: "Video",
    category: "content",
    isContainer: false,
    defaultProps: {
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      title: "Video",
    },
    defaultStyle: {
      width: "100%",
      aspectRatio: "16 / 9",
    },
  },
  List: {
    type: "List",
    label: "List",
    category: "content",
    isContainer: false,
    defaultProps: {
      items: "First item\nSecond item\nThird item",
      listType: "ul",
    },
    defaultStyle: {
      fontSize: "16px",
      lineHeight: "1.6",
      paddingLeft: "20px",
    },
  },
  Quote: {
    type: "Quote",
    label: "Quote",
    category: "content",
    isContainer: false,
    defaultProps: {
      text: "This is an inspiring quote.",
      citation: "Author Name",
    },
    defaultStyle: {
      padding: "20px 24px",
      borderLeft: "4px solid #2563eb",
      fontSize: "18px",
      fontStyle: "italic",
      lineHeight: "1.6",
    },
  },
  Icon: {
    type: "Icon",
    label: "Icon",
    category: "content",
    isContainer: false,
    defaultProps: { emoji: "\u2B50", label: "Star" },
    defaultStyle: {
      fontSize: "48px",
      lineHeight: "1",
      textAlign: "center",
    },
  },
  Badge: {
    type: "Badge",
    label: "Badge",
    category: "content",
    isContainer: false,
    defaultProps: { text: "New" },
    defaultStyle: {
      display: "inline-block",
      padding: "4px 12px",
      borderRadius: "9999px",
      fontSize: "12px",
      fontWeight: "600",
      backgroundColor: "#2563eb",
      color: "#ffffff",
    },
  },
  Testimonial: {
    type: "Testimonial",
    label: "Testimonial",
    category: "content",
    isContainer: false,
    defaultProps: {
      text: "This product completely transformed how we work. Highly recommended!",
      name: "Jane Doe",
      role: "CEO, Acme Inc.",
      avatar: "https://placehold.co/80x80",
    },
    defaultStyle: {
      padding: "24px",
      backgroundColor: "#f9fafb",
      borderRadius: "12px",
      textAlign: "center",
    },
  },
  PricingCard: {
    type: "PricingCard",
    label: "Pricing",
    category: "content",
    isContainer: false,
    defaultProps: {
      title: "Pro Plan",
      price: "$29",
      period: "/month",
      features: "Unlimited projects\nPriority support\nAdvanced analytics\nCustom domain",
      ctaText: "Get Started",
      ctaHref: "#",
      highlighted: "false",
    },
    defaultStyle: {
      padding: "32px 24px",
      borderRadius: "12px",
      border: "1px solid #e5e5e5",
      textAlign: "center",
      backgroundColor: "#ffffff",
    },
  },
  Alert: {
    type: "Alert",
    label: "Alert",
    category: "content",
    isContainer: false,
    defaultProps: {
      text: "This is an important notice for your attention.",
      variant: "info",
    },
    defaultStyle: {
      padding: "12px 16px",
      borderRadius: "8px",
      fontSize: "14px",
      width: "100%",
    },
  },
  Avatar: {
    type: "Avatar",
    label: "Avatar",
    category: "content",
    isContainer: false,
    defaultProps: {
      src: "https://placehold.co/120x120",
      alt: "Profile photo",
      size: "80",
    },
    defaultStyle: {
      borderRadius: "50%",
      overflow: "hidden",
    },
  },
  Counter: {
    type: "Counter",
    label: "Counter",
    category: "content",
    isContainer: false,
    defaultProps: {
      value: "500+",
      label: "Happy Clients",
    },
    defaultStyle: {
      textAlign: "center",
      padding: "16px",
    },
  },
  Spacer: {
    type: "Spacer",
    label: "Spacer",
    category: "utility",
    isContainer: false,
    defaultProps: {},
    defaultStyle: { height: "40px" },
  },
  Divider: {
    type: "Divider",
    label: "Divider",
    category: "utility",
    isContainer: false,
    defaultProps: {},
    defaultStyle: {
      borderTop: "1px solid #e0e0e0",
      width: "100%",
      margin: "20px 0",
    },
  },
  HTML: {
    type: "HTML",
    label: "HTML",
    category: "utility",
    isContainer: false,
    defaultProps: { code: "<div style=\"padding:20px;background:#f5f5f5;border-radius:8px;\">Custom HTML block</div>" },
    defaultStyle: { width: "100%" },
  },
  SocialLinks: {
    type: "SocialLinks",
    label: "Social Links",
    category: "utility",
    isContainer: false,
    defaultProps: {
      links: "https://facebook.com\nhttps://twitter.com\nhttps://instagram.com\nhttps://linkedin.com",
    },
    defaultStyle: {
      display: "flex",
      gap: "12px",
      justifyContent: "center",
      fontSize: "24px",
    },
  },
  Map: {
    type: "Map",
    label: "Map",
    category: "utility",
    isContainer: false,
    defaultProps: {
      embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.30596698663!2d-74.25986548248684!3d40.69714941932609!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY!5e0!3m2!1sen!2sus!4v1234567890",
      title: "Location",
    },
    defaultStyle: {
      width: "100%",
      aspectRatio: "16 / 9",
      borderRadius: "8px",
    },
  },
  Calendar: {
    type: "Calendar",
    label: "Calendar",
    category: "tools",
    isContainer: false,
    defaultProps: {
      events:
        "2026 Winter Conference|2026-02-01|2026-02-04|All Day|Little Rock Marriott, AR|The annual Winter Conference featuring workshops, keynote speakers, and networking events.|https://placehold.co/400x200?text=Winter+Conference\n" +
        "Community Safety Workshop|2026-02-22||10:00 AM - 2:00 PM|City Hall, Room 301|Free workshop on community safety best practices and emergency preparedness.|\n" +
        "Summer Leadership Summit|2026-05-31|2026-06-03|9:00 AM - 5:00 PM|55 South 7th Street, Fort Smith|Multi-day leadership development summit for department heads.|https://placehold.co/400x200?text=Summer+Summit\n" +
        "National Annual Conference|2026-06-08|2026-06-11|All Day|JW Marriott, Washington DC|National conference — save the date! Click the link for registration details.|https://placehold.co/400x200?text=National+Conference",
      defaultView: "list",
      title: "Upcoming Events",
    },
    defaultStyle: {
      width: "100%",
      maxWidth: "800px",
      fontFamily: "inherit",
    },
  },
  Countdown: {
    type: "Countdown",
    label: "Countdown",
    category: "tools",
    isContainer: false,
    defaultProps: {
      targetDate: "2026-12-31T00:00:00",
      label: "Time Remaining",
    },
    defaultStyle: {
      display: "flex",
      gap: "16px",
      justifyContent: "center",
      textAlign: "center",
      padding: "24px",
    },
  },
  ProgressBar: {
    type: "ProgressBar",
    label: "Progress",
    category: "tools",
    isContainer: false,
    defaultProps: {
      value: "75",
      label: "Project Progress",
      showPercent: "true",
    },
    defaultStyle: {
      width: "100%",
      padding: "8px 0",
    },
  },
  Rating: {
    type: "Rating",
    label: "Rating",
    category: "tools",
    isContainer: false,
    defaultProps: {
      value: "4",
      max: "5",
    },
    defaultStyle: {
      fontSize: "28px",
      display: "flex",
      gap: "4px",
    },
  },
  Table: {
    type: "Table",
    label: "Table",
    category: "tools",
    isContainer: false,
    defaultProps: {
      headers: "Name|Role|Status",
      rows: "Alice|Designer|Active\nBob|Developer|Active\nCharlie|Manager|Away",
    },
    defaultStyle: {
      width: "100%",
      fontSize: "14px",
      borderRadius: "8px",
      overflow: "hidden",
    },
  },
  Accordion: {
    type: "Accordion",
    label: "Accordion",
    category: "tools",
    isContainer: false,
    defaultProps: {
      items: "What is Tempflow?|Tempflow is a modern drag-and-drop website builder.\nHow do I get started?|Simply sign up, choose a template, and start editing.\nIs there a free plan?|Yes! We offer a generous free tier for small projects.",
    },
    defaultStyle: {
      width: "100%",
      borderRadius: "8px",
      border: "1px solid #e5e5e5",
      overflow: "hidden",
    },
  },
  Tabs: {
    type: "Tabs",
    label: "Tabs",
    category: "tools",
    isContainer: false,
    defaultProps: {
      items: "Overview|This is the overview content for the first tab.\nFeatures|Here are all the amazing features we offer.\nPricing|Check out our competitive pricing plans.",
    },
    defaultStyle: {
      width: "100%",
      borderRadius: "8px",
      border: "1px solid #e5e5e5",
      overflow: "hidden",
    },
  },
  Carousel: {
    type: "Carousel",
    label: "Carousel",
    category: "tools",
    isContainer: false,
    defaultProps: {
      items: "https://placehold.co/200x100?text=Logo+1|Logo 1\nhttps://placehold.co/200x100?text=Logo+2|Logo 2\nhttps://placehold.co/200x100?text=Logo+3|Logo 3\nhttps://placehold.co/200x100?text=Logo+4|Logo 4\nhttps://placehold.co/200x100?text=Logo+5|Logo 5\nhttps://placehold.co/200x100?text=Logo+6|Logo 6",
      speed: "3",
      visibleCount: "4",
      autoPlay: "true",
    },
    defaultStyle: {
      width: "100%",
      padding: "24px 0",
      overflow: "hidden",
    },
  },
  ImageSlider: {
    type: "ImageSlider",
    label: "Image Slider",
    category: "content",
    isContainer: false,
    defaultProps: {
      items:
        "https://placehold.co/1200x500?text=Slide+1|First slide|Welcome to Our Site\n" +
        "https://placehold.co/1200x500?text=Slide+2|Second slide|Discover Our Services\n" +
        "https://placehold.co/1200x500?text=Slide+3|Third slide|Get Started Today",
      speed: "5",
      autoPlay: "true",
      transition: "fade",
      showDots: "true",
      showArrows: "true",
    },
    defaultStyle: {
      width: "100%",
      overflow: "hidden",
      borderRadius: "8px",
      position: "relative",
    },
  },
  Navbar: {
    type: "Navbar",
    label: "Navbar",
    category: "layout",
    isContainer: false,
    defaultProps: {
      variant: "classic",
      logo: "Tempflow",
      logoType: "text",
      bgImage: "",
      topBarText: "Call us: (555) 123-4567 | info@example.com",
      links:
        "Home|/\n" +
        "About|/about\n" +
        "Services|#|Web Design>/web-design,SEO>/seo,Hosting>/hosting\n" +
        "Portfolio|/portfolio\n" +
        "Contact|/contact",
      sticky: "false",
    },
    defaultStyle: {
      width: "100%",
      padding: "12px 24px",
      backgroundColor: "#ffffff",
      borderBottom: "1px solid #e5e7eb",
    },
  },
  ContactForm: {
    type: "ContactForm",
    label: "Contact Form",
    category: "forms",
    isContainer: false,
    defaultProps: {
      fields: "Name|text\nEmail|email\nMessage|textarea",
      submitText: "Send Message",
      successMessage: "Thank you! We'll be in touch.",
    },
    defaultStyle: {
      padding: "24px",
      borderRadius: "8px",
      border: "1px solid #e5e5e5",
      backgroundColor: "#ffffff",
      width: "100%",
    },
  },
  SearchBar: {
    type: "SearchBar",
    label: "Search Bar",
    category: "forms",
    isContainer: false,
    defaultProps: {
      placeholder: "Search...",
      buttonText: "Search",
      variant: "inline",
    },
    defaultStyle: {
      width: "100%",
      maxWidth: "600px",
      margin: "0 auto",
    },
  },
  NewsletterSignup: {
    type: "NewsletterSignup",
    label: "Newsletter",
    category: "forms",
    isContainer: false,
    defaultProps: {
      headline: "Stay in the Loop",
      placeholder: "Enter your email",
      buttonText: "Subscribe",
      disclaimer: "",
    },
    defaultStyle: {
      padding: "32px",
      textAlign: "center",
      borderRadius: "8px",
      backgroundColor: "#f0f9ff",
      width: "100%",
    },
  },
  ProductCard: {
    type: "ProductCard",
    label: "Product Card",
    category: "ecommerce",
    isContainer: false,
    defaultProps: {
      name: "Premium Headphones",
      price: "$149",
      originalPrice: "$199",
      image: "https://placehold.co/400x400",
      badge: "Sale",
      href: "#",
    },
    defaultStyle: {
      borderRadius: "12px",
      overflow: "hidden",
      border: "1px solid #e5e5e5",
      backgroundColor: "#ffffff",
    },
  },
  PriceList: {
    type: "PriceList",
    label: "Price List",
    category: "ecommerce",
    isContainer: false,
    defaultProps: {
      items:
        "Website Design|$2,500|Full custom design with responsive layout\n" +
        "SEO Package|$800/mo|Monthly optimization and reporting\n" +
        "Brand Identity|$1,200|Logo, colors, and brand guidelines",
    },
    defaultStyle: {
      width: "100%",
      padding: "16px 0",
    },
  },
  FAQ: {
    type: "FAQ",
    label: "FAQ",
    category: "content",
    isContainer: false,
    defaultProps: {
      items:
        "What is Tempflow?|Tempflow is a modern drag-and-drop website builder that helps you create stunning websites without coding.\n" +
        "How much does it cost?|We offer flexible pricing plans starting from free. Check our pricing page for details.\n" +
        "Can I use my own domain?|Yes! You can connect any custom domain to your Tempflow site.",
      variant: "simple",
    },
    defaultStyle: {
      width: "100%",
      borderRadius: "8px",
    },
  },
  Timeline: {
    type: "Timeline",
    label: "Timeline",
    category: "content",
    isContainer: false,
    defaultProps: {
      items:
        "2020|Founded|Company started in a small garage with big dreams\n" +
        "2022|Series A|Raised $5M to expand the team and product\n" +
        "2024|Global Launch|Expanded to 40+ countries worldwide",
      orientation: "vertical",
    },
    defaultStyle: {
      width: "100%",
      padding: "16px 0",
    },
  },
  TeamMemberCard: {
    type: "TeamMemberCard",
    label: "Team Member",
    category: "content",
    isContainer: false,
    defaultProps: {
      name: "Jane Doe",
      role: "Chief Executive Officer",
      bio: "Jane has over 15 years of experience leading product teams and building innovative solutions.",
      photo: "https://placehold.co/300x300",
      socialLinks: "linkedin|https://linkedin.com\ntwitter|https://twitter.com",
    },
    defaultStyle: {
      textAlign: "center",
      padding: "24px",
      borderRadius: "12px",
      backgroundColor: "#ffffff",
      border: "1px solid #e5e5e5",
    },
  },
  BlogPostCard: {
    type: "BlogPostCard",
    label: "Blog Card",
    category: "content",
    isContainer: false,
    defaultProps: {
      title: "10 Tips for Better Web Design",
      excerpt: "Discover the principles that separate great websites from mediocre ones.",
      date: "2026-01-15",
      image: "https://placehold.co/400x225",
      href: "#",
      category: "Design Tips",
    },
    defaultStyle: {
      borderRadius: "12px",
      overflow: "hidden",
      border: "1px solid #e5e5e5",
      backgroundColor: "#ffffff",
    },
  },
  Marquee: {
    type: "Marquee",
    label: "Marquee",
    category: "content",
    isContainer: false,
    defaultProps: {
      items:
        "https://placehold.co/160x60?text=Logo+1|Logo 1\n" +
        "https://placehold.co/160x60?text=Logo+2|Logo 2\n" +
        "https://placehold.co/160x60?text=Logo+3|Logo 3\n" +
        "https://placehold.co/160x60?text=Logo+4|Logo 4",
      speed: "30",
      contentType: "logos",
      direction: "left",
    },
    defaultStyle: {
      overflow: "hidden",
      padding: "16px 0",
      width: "100%",
    },
  },
  NotificationBar: {
    type: "NotificationBar",
    label: "Notice Bar",
    category: "utility",
    isContainer: false,
    defaultProps: {
      text: "Limited time offer! Get 20% off with code SAVE20.",
      variant: "info",
      dismissible: "true",
      linkText: "Learn more",
      linkHref: "#",
    },
    defaultStyle: {
      padding: "12px 24px",
      width: "100%",
      fontSize: "14px",
      textAlign: "center",
    },
  },
  PopupModal: {
    type: "PopupModal",
    label: "Modal",
    category: "interactive",
    isContainer: false,
    defaultProps: {
      triggerText: "Open Modal",
      modalTitle: "Modal Title",
      modalContent: "This is the modal content. You can put any information here that you want to show in a popup overlay.",
      triggerStyle: "button",
    },
    defaultStyle: {
      width: "100%",
    },
  },
  Tooltip: {
    type: "Tooltip",
    label: "Tooltip",
    category: "content",
    isContainer: false,
    defaultProps: {
      text: "Hover me",
      tip: "This is a helpful tooltip with additional information.",
      position: "top",
    },
    defaultStyle: {
      display: "inline-block",
    },
  },
  IframeEmbed: {
    type: "IframeEmbed",
    label: "iFrame",
    category: "utility",
    isContainer: false,
    defaultProps: {
      src: "https://example.com",
      title: "Embedded Content",
      height: "400",
    },
    defaultStyle: {
      width: "100%",
      borderRadius: "8px",
      border: "1px solid #e5e5e5",
    },
  },
  CodeBlock: {
    type: "CodeBlock",
    label: "Code Block",
    category: "developer",
    isContainer: false,
    defaultProps: {
      code: 'function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("World"));',
      language: "javascript",
      showLineNumbers: "true",
    },
    defaultStyle: {
      width: "100%",
      borderRadius: "8px",
      overflow: "hidden",
    },
  },
  CookieConsent: {
    type: "CookieConsent",
    label: "Cookie Banner",
    category: "utility",
    isContainer: false,
    defaultProps: {
      message: "We use cookies to enhance your browsing experience. By continuing, you agree to our use of cookies.",
      acceptText: "Accept",
      declineText: "Decline",
      position: "bottom",
    },
    defaultStyle: {
      padding: "16px 24px",
      backgroundColor: "#1e293b",
      color: "#ffffff",
      width: "100%",
      borderRadius: "8px",
    },
  },
};
