import type { TemplateKit } from "@tempflow/shared";
import { v4 as uuid } from "uuid";

// Generate fresh UUIDs for each node
const id = () => uuid();

export const keystoneTemplate: TemplateKit = {
  kitName: "Keystone Solutions",
  globalStyles: {
    colors: {
      primary: "#11a2ff",
      secondary: "#04578a",
      accent: "#00a856",
      neutral: "#f1f1f1",
      background: "#ffffff",
      surface: "#f9fafb",
      text: "#333333",
      textLight: "#666666",
    },
    typography: {
      headingFont: "'Rubik', sans-serif",
      bodyFont: "'Rubik', sans-serif",
      scale: {
        h1: "48px",
        h2: "36px",
        h3: "24px",
        h4: "20px",
        h5: "18px",
        h6: "16px",
        body: "16px",
        small: "14px",
      },
    },
    buttons: {
      borderRadius: "6px",
      paddingX: "32px",
      paddingY: "14px",
      fontSize: "16px",
      fontWeight: "600",
    },
    spacing: {
      sectionPaddingY: "80px",
      containerMaxWidth: "1250px",
      gap: "24px",
    },
  },
  pages: [
    {
      slug: "home",
      title: "Home",
      description: "Main landing page — Keystone Solutions",
      tree: [
        // ── HERO SECTION ──
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "120px 20px",
            backgroundColor: "#04578a",
            backgroundImage:
              "linear-gradient(135deg, #04578a 0%, #11a2ff 100%)",
            textAlign: "center",
            color: "#ffffff",
            minHeight: "500px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "800px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "24px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: {
                    text: "The Next Generation QCloud",
                    level: "h1",
                  },
                  style: {
                    fontSize: "52px",
                    fontWeight: "700",
                    color: "#ffffff",
                    fontFamily: "'Rubik', sans-serif",
                    lineHeight: "1.2",
                    overrides: {
                      tablet: { fontSize: "40px" },
                      mobile: { fontSize: "32px" },
                    },
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "Keystone Quantum Cloud: The Ultimate Solution for Secure, Accessible, and Innovative AI-Integrated Cloud Services!",
                  },
                  style: {
                    fontSize: "20px",
                    lineHeight: "1.6",
                    color: "#e0f0ff",
                    maxWidth: "650px",
                    overrides: {
                      mobile: { fontSize: "16px" },
                    },
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Button",
                  props: {
                    text: "Learn More",
                    href: "#services",
                  },
                  style: {
                    padding: "16px 40px",
                    backgroundColor: "#00a856",
                    color: "#ffffff",
                    borderRadius: "6px",
                    fontSize: "18px",
                    fontWeight: "600",
                    border: "none",
                  },
                  children: [],
                },
              ],
            },
          ],
        },

        // ── SERVICES SECTION ──
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "80px 20px",
            backgroundColor: "#ffffff",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "1250px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "48px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: {
                    text: "Our Services",
                    level: "h2",
                  },
                  style: {
                    fontSize: "36px",
                    fontWeight: "700",
                    textAlign: "center",
                    color: "#04578a",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Container",
                  props: {},
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "24px",
                    overrides: {
                      tablet: { gridTemplateColumns: "repeat(2, 1fr)" },
                      mobile: { gridTemplateColumns: "1fr" },
                    },
                  },
                  children: [
                    // Card 1: Managed Security
                    createServiceCard(
                      "Managed Security",
                      "24/7 monitoring and device protection to keep your business safe from evolving cyber threats. Our team watches your network around the clock.",
                    ),
                    // Card 2: IT Consulting
                    createServiceCard(
                      "IT Consulting",
                      "Expert infrastructure optimization within your budget constraints. We align your technology strategy with your business goals.",
                    ),
                    // Card 3: Data Backup & Protection
                    createServiceCard(
                      "Data Backup & Protection",
                      "Comprehensive local and cloud storage solutions ensuring your critical data is always recoverable and protected.",
                    ),
                    // Card 4: Network Security
                    createServiceCard(
                      "Network Security",
                      "Advanced Cyberfence technology that blocks threats before they reach your network. Multi-layered defense for complete protection.",
                    ),
                    // Card 5: VoIP
                    createServiceCard(
                      "VoIP Solutions",
                      "MyPBXNow service for cost-effective business communications. Crystal clear calls with enterprise features at a fraction of the cost.",
                    ),
                    // Card 6: Managed IT Services
                    createServiceCard(
                      "Managed IT Services",
                      "Proactive monitoring with 24/7 support so you can focus on growing your business while we handle the technology.",
                    ),
                  ],
                },
              ],
            },
          ],
        },

        // ── CLOUD BENEFITS SECTION ──
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "80px 20px",
            backgroundColor: "#f1f1f1",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "1250px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "48px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: {
                    text: "Why Choose Our Cloud",
                    level: "h2",
                  },
                  style: {
                    fontSize: "36px",
                    fontWeight: "700",
                    textAlign: "center",
                    color: "#04578a",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Container",
                  props: {},
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "32px",
                    overrides: {
                      mobile: { gridTemplateColumns: "1fr" },
                    },
                  },
                  children: [
                    createBenefitColumn(
                      "Peace of Mind",
                      "Enterprise-grade security, automated backups, and 99.99% uptime guarantee. Your data is protected by military-grade encryption.",
                    ),
                    createBenefitColumn(
                      "Cost Reduction",
                      "Eliminate expensive hardware investments. Pay only for what you use with transparent, predictable monthly pricing.",
                    ),
                    createBenefitColumn(
                      "Innovation",
                      "AI-integrated cloud services that adapt to your needs. Stay ahead with cutting-edge quantum computing capabilities.",
                    ),
                  ],
                },
              ],
            },
          ],
        },

        // ── CTA / NEWSLETTER SECTION ──
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "60px 20px",
            backgroundColor: "#11a2ff",
            textAlign: "center",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "600px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "20px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: {
                    text: "Stay Updated",
                    level: "h3",
                  },
                  style: {
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffffff",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "Subscribe to our newsletter for the latest in cloud technology, cybersecurity insights, and IT best practices.",
                  },
                  style: {
                    fontSize: "16px",
                    color: "#e0f0ff",
                    lineHeight: "1.6",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Button",
                  props: {
                    text: "Subscribe Now",
                    href: "#contact",
                  },
                  style: {
                    padding: "14px 36px",
                    backgroundColor: "#ffffff",
                    color: "#11a2ff",
                    borderRadius: "6px",
                    fontSize: "16px",
                    fontWeight: "600",
                    border: "none",
                  },
                  children: [],
                },
              ],
            },
          ],
        },

        // ── FOOTER SECTION ──
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "60px 20px 40px",
            backgroundColor: "#222222",
            color: "#cccccc",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "1250px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "24px",
              },
              children: [
                {
                  id: id(),
                  type: "Container",
                  props: {},
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "40px",
                    overrides: {
                      mobile: { gridTemplateColumns: "1fr" },
                    },
                  },
                  children: [
                    // Contact Info
                    {
                      id: id(),
                      type: "Container",
                      props: {},
                      style: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      },
                      children: [
                        {
                          id: id(),
                          type: "Heading",
                          props: { text: "Contact Us", level: "h4" },
                          style: {
                            fontSize: "20px",
                            fontWeight: "600",
                            color: "#ffffff",
                          },
                          children: [],
                        },
                        {
                          id: id(),
                          type: "Text",
                          props: {
                            text: "3900 Dave Ward Dr\nConway, AR 72034",
                          },
                          style: {
                            fontSize: "14px",
                            lineHeight: "1.8",
                            color: "#cccccc",
                          },
                          children: [],
                        },
                        {
                          id: id(),
                          type: "Text",
                          props: {
                            text: "info@keystonesolutions.io",
                          },
                          style: {
                            fontSize: "14px",
                            color: "#11a2ff",
                          },
                          children: [],
                        },
                      ],
                    },
                    // Phone Numbers
                    {
                      id: id(),
                      type: "Container",
                      props: {},
                      style: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      },
                      children: [
                        {
                          id: id(),
                          type: "Heading",
                          props: { text: "Phone", level: "h4" },
                          style: {
                            fontSize: "20px",
                            fontWeight: "600",
                            color: "#ffffff",
                          },
                          children: [],
                        },
                        {
                          id: id(),
                          type: "Text",
                          props: {
                            text: "Batesville: (870) 612-6800\nLittle Rock: (501) 404-3400\nToll Free: (866) 865-6800",
                          },
                          style: {
                            fontSize: "14px",
                            lineHeight: "1.8",
                            color: "#cccccc",
                          },
                          children: [],
                        },
                      ],
                    },
                    // Quick Links
                    {
                      id: id(),
                      type: "Container",
                      props: {},
                      style: {
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                      },
                      children: [
                        {
                          id: id(),
                          type: "Heading",
                          props: { text: "Quick Links", level: "h4" },
                          style: {
                            fontSize: "20px",
                            fontWeight: "600",
                            color: "#ffffff",
                          },
                          children: [],
                        },
                        {
                          id: id(),
                          type: "Text",
                          props: {
                            text: "Services\nCloud Solutions\nIndustries\nSupport\nAbout Us",
                          },
                          style: {
                            fontSize: "14px",
                            lineHeight: "2",
                            color: "#cccccc",
                          },
                          children: [],
                        },
                      ],
                    },
                  ],
                },
                {
                  id: id(),
                  type: "Divider",
                  props: {},
                  style: {
                    borderTop: "1px solid #444444",
                    width: "100%",
                    margin: "16px 0",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "\u00a9 2026 Keystone Solutions. All rights reserved.",
                  },
                  style: {
                    fontSize: "13px",
                    color: "#888888",
                    textAlign: "center",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },

    // ── ABOUT PAGE ──
    {
      slug: "about",
      title: "About Us",
      description: "About Keystone Solutions",
      tree: [
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "100px 20px",
            backgroundColor: "#04578a",
            textAlign: "center",
            color: "#ffffff",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "800px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: { text: "About Keystone Solutions", level: "h1" },
                  style: {
                    fontSize: "44px",
                    fontWeight: "700",
                    color: "#ffffff",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "Empowering businesses across Arkansas with innovative IT solutions since day one.",
                  },
                  style: {
                    fontSize: "18px",
                    color: "#e0f0ff",
                    lineHeight: "1.6",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "80px 20px",
            backgroundColor: "#ffffff",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "900px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "24px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: { text: "Our Mission", level: "h2" },
                  style: {
                    fontSize: "32px",
                    fontWeight: "700",
                    color: "#04578a",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "Keystone Solutions is dedicated to providing cutting-edge technology services that empower businesses to operate more efficiently and securely. We combine deep industry expertise with innovative solutions to deliver measurable results for our clients.",
                  },
                  style: {
                    fontSize: "16px",
                    lineHeight: "1.8",
                    color: "#555555",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "With offices in Conway, Batesville, and Little Rock, we serve businesses across Arkansas and beyond, offering managed IT services, cybersecurity, cloud solutions, and VoIP communications.",
                  },
                  style: {
                    fontSize: "16px",
                    lineHeight: "1.8",
                    color: "#555555",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Image",
                  props: {
                    src: "https://placehold.co/900x400/04578a/ffffff?text=Keystone+Solutions+Team",
                    alt: "Keystone Solutions team",
                  },
                  style: {
                    width: "100%",
                    borderRadius: "8px",
                    marginTop: "16px",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "60px 20px",
            backgroundColor: "#11a2ff",
            textAlign: "center",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "600px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "20px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: { text: "Ready to Get Started?", level: "h3" },
                  style: {
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#ffffff",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Button",
                  props: { text: "Contact Us", href: "/contact" },
                  style: {
                    padding: "14px 36px",
                    backgroundColor: "#ffffff",
                    color: "#11a2ff",
                    borderRadius: "6px",
                    fontSize: "16px",
                    fontWeight: "600",
                    border: "none",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    },

    // ── SERVICES PAGE ──
    {
      slug: "services",
      title: "Services",
      description: "Our IT services and solutions",
      tree: [
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "100px 20px",
            backgroundColor: "#04578a",
            textAlign: "center",
            color: "#ffffff",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "800px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: { text: "Our Services", level: "h1" },
                  style: {
                    fontSize: "44px",
                    fontWeight: "700",
                    color: "#ffffff",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "Comprehensive IT solutions tailored to your business needs.",
                  },
                  style: {
                    fontSize: "18px",
                    color: "#e0f0ff",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
        {
          id: id(),
          type: "Section",
          props: {},
          style: { padding: "80px 20px", backgroundColor: "#ffffff" },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "1250px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "48px",
              },
              children: [
                createServiceDetail(
                  "Managed Security",
                  "Our managed security service provides 24/7 monitoring and threat detection across all your devices and network endpoints. We use industry-leading tools to identify and neutralize threats before they cause damage, keeping your business compliant and secure.",
                  "https://placehold.co/500x300/11a2ff/ffffff?text=Security",
                ),
                createServiceDetail(
                  "IT Consulting",
                  "Strategic technology consulting to optimize your infrastructure within budget constraints. We assess your current environment, identify gaps, and build a roadmap that aligns IT investments with your business objectives.",
                  "https://placehold.co/500x300/04578a/ffffff?text=Consulting",
                ),
                createServiceDetail(
                  "Cloud Solutions",
                  "Our Keystone Quantum Cloud provides secure, scalable, and AI-integrated cloud services. Whether you need public, private, or hybrid cloud infrastructure, we design and manage solutions that grow with your business.",
                  "https://placehold.co/500x300/00a856/ffffff?text=Cloud",
                ),
                createServiceDetail(
                  "VoIP Communications",
                  "MyPBXNow delivers enterprise-grade phone systems at a fraction of the cost. Features include auto-attendant, call recording, voicemail-to-email, mobile apps, and seamless integration with your existing tools.",
                  "https://placehold.co/500x300/11a2ff/ffffff?text=VoIP",
                ),
              ],
            },
          ],
        },
      ],
    },

    // ── CONTACT PAGE ──
    {
      slug: "contact",
      title: "Contact",
      description: "Get in touch with Keystone Solutions",
      tree: [
        {
          id: id(),
          type: "Section",
          props: {},
          style: {
            padding: "100px 20px",
            backgroundColor: "#04578a",
            textAlign: "center",
            color: "#ffffff",
          },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "800px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              },
              children: [
                {
                  id: id(),
                  type: "Heading",
                  props: { text: "Contact Us", level: "h1" },
                  style: {
                    fontSize: "44px",
                    fontWeight: "700",
                    color: "#ffffff",
                  },
                  children: [],
                },
                {
                  id: id(),
                  type: "Text",
                  props: {
                    text: "We'd love to hear from you. Reach out to our team today.",
                  },
                  style: {
                    fontSize: "18px",
                    color: "#e0f0ff",
                  },
                  children: [],
                },
              ],
            },
          ],
        },
        {
          id: id(),
          type: "Section",
          props: {},
          style: { padding: "80px 20px", backgroundColor: "#ffffff" },
          children: [
            {
              id: id(),
              type: "Column",
              props: {},
              style: {
                maxWidth: "1000px",
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                gap: "40px",
              },
              children: [
                {
                  id: id(),
                  type: "Container",
                  props: {},
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "32px",
                    overrides: {
                      mobile: { gridTemplateColumns: "1fr" },
                    },
                  },
                  children: [
                    createContactCard(
                      "Conway Office",
                      "3900 Dave Ward Dr\nConway, AR 72034",
                    ),
                    createContactCard(
                      "Batesville",
                      "Phone: (870) 612-6800",
                    ),
                    createContactCard(
                      "Little Rock",
                      "Phone: (501) 404-3400",
                    ),
                  ],
                },
                {
                  id: id(),
                  type: "Container",
                  props: {},
                  style: {
                    padding: "40px",
                    backgroundColor: "#f9fafb",
                    borderRadius: "12px",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "16px",
                  },
                  children: [
                    {
                      id: id(),
                      type: "Heading",
                      props: { text: "Send Us a Message", level: "h3" },
                      style: {
                        fontSize: "24px",
                        fontWeight: "600",
                        color: "#04578a",
                      },
                      children: [],
                    },
                    {
                      id: id(),
                      type: "Text",
                      props: {
                        text: "Email us at info@keystonesolutions.io or call toll-free at (866) 865-6800. Our team is available Monday through Friday, 8am to 5pm CST.",
                      },
                      style: {
                        fontSize: "16px",
                        lineHeight: "1.6",
                        color: "#555555",
                        maxWidth: "500px",
                      },
                      children: [],
                    },
                    {
                      id: id(),
                      type: "Button",
                      props: {
                        text: "Email Us",
                        href: "mailto:info@keystonesolutions.io",
                      },
                      style: {
                        padding: "14px 36px",
                        backgroundColor: "#11a2ff",
                        color: "#ffffff",
                        borderRadius: "6px",
                        fontSize: "16px",
                        fontWeight: "600",
                        border: "none",
                      },
                      children: [],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

// ── Helper functions ──

function createServiceCard(title: string, description: string) {
  return {
    id: id(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "32px 24px",
      backgroundColor: "#f9fafb",
      borderRadius: "12px",
      border: "1px solid #e5e5e5",
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
    },
    children: [
      {
        id: id(),
        type: "Heading" as const,
        props: { text: title, level: "h3" },
        style: { fontSize: "20px", fontWeight: "600", color: "#04578a" },
        children: [],
      },
      {
        id: id(),
        type: "Text" as const,
        props: { text: description },
        style: { fontSize: "15px", lineHeight: "1.6", color: "#555555" },
        children: [],
      },
      {
        id: id(),
        type: "Button" as const,
        props: { text: "Learn More", href: "/services" },
        style: {
          padding: "10px 20px",
          backgroundColor: "#11a2ff",
          color: "#ffffff",
          borderRadius: "6px",
          fontSize: "14px",
          fontWeight: "600",
          border: "none",
          alignSelf: "flex-start",
          marginTop: "8px",
        },
        children: [],
      },
    ],
  };
}

function createBenefitColumn(title: string, description: string) {
  return {
    id: id(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "32px",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
      textAlign: "center" as const,
    },
    children: [
      {
        id: id(),
        type: "Heading" as const,
        props: { text: title, level: "h3" },
        style: { fontSize: "22px", fontWeight: "600", color: "#04578a" },
        children: [],
      },
      {
        id: id(),
        type: "Text" as const,
        props: { text: description },
        style: { fontSize: "15px", lineHeight: "1.6", color: "#555555" },
        children: [],
      },
    ],
  };
}

function createServiceDetail(
  title: string,
  description: string,
  imageSrc: string,
) {
  return {
    id: id(),
    type: "Container" as const,
    props: {},
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "40px",
      alignItems: "center",
      overrides: {
        mobile: { gridTemplateColumns: "1fr" },
      },
    },
    children: [
      {
        id: id(),
        type: "Container" as const,
        props: {},
        style: {
          display: "flex",
          flexDirection: "column" as const,
          gap: "16px",
        },
        children: [
          {
            id: id(),
            type: "Heading" as const,
            props: { text: title, level: "h3" },
            style: { fontSize: "28px", fontWeight: "600", color: "#04578a" },
            children: [],
          },
          {
            id: id(),
            type: "Text" as const,
            props: { text: description },
            style: {
              fontSize: "16px",
              lineHeight: "1.7",
              color: "#555555",
            },
            children: [],
          },
          {
            id: id(),
            type: "Button" as const,
            props: { text: "Get Started", href: "/contact" },
            style: {
              padding: "12px 28px",
              backgroundColor: "#11a2ff",
              color: "#ffffff",
              borderRadius: "6px",
              fontSize: "15px",
              fontWeight: "600",
              border: "none",
              alignSelf: "flex-start",
            },
            children: [],
          },
        ],
      },
      {
        id: id(),
        type: "Image" as const,
        props: { src: imageSrc, alt: title },
        style: { width: "100%", borderRadius: "8px" },
        children: [],
      },
    ],
  };
}

function createContactCard(title: string, info: string) {
  return {
    id: id(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "28px 24px",
      backgroundColor: "#f9fafb",
      borderRadius: "12px",
      border: "1px solid #e5e5e5",
      display: "flex",
      flexDirection: "column" as const,
      gap: "8px",
      textAlign: "center" as const,
    },
    children: [
      {
        id: id(),
        type: "Heading" as const,
        props: { text: title, level: "h4" },
        style: { fontSize: "18px", fontWeight: "600", color: "#04578a" },
        children: [],
      },
      {
        id: id(),
        type: "Text" as const,
        props: { text: info },
        style: {
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#555555",
        },
        children: [],
      },
    ],
  };
}
