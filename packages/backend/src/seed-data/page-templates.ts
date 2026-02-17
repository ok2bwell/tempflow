import { v4 as uuid } from "uuid";

export interface PageTemplate {
  name: string;
  category: string;
  schemaJson: () => unknown[];
}

export const PAGE_TEMPLATES: PageTemplate[] = [
  // ────────────────────────────────────────────────────────────────────────────
  // 1. LANDING PAGE
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Landing Page",
    category: "marketing",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "120px 20px",
          backgroundColor: "#2563eb",
          backgroundImage:
            "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
          textAlign: "center",
          color: "#ffffff",
          minHeight: "520px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
        children: [
          {
            id: uuid(),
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
                id: uuid(),
                type: "Badge",
                props: { text: "Now Available" },
                style: {
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "#ffffff",
                  padding: "6px 16px",
                  borderRadius: "20px",
                  fontSize: "14px",
                  fontWeight: "600",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Build Something Extraordinary with Confidence",
                  level: "h1",
                },
                style: {
                  fontSize: "52px",
                  fontWeight: "800",
                  color: "#ffffff",
                  lineHeight: "1.15",
                  overrides: {
                    tablet: { fontSize: "40px" },
                    mobile: { fontSize: "32px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Streamline your workflow, accelerate your growth, and delight your customers with an all-in-one platform designed for modern teams.",
                },
                style: {
                  fontSize: "20px",
                  lineHeight: "1.6",
                  color: "#dbeafe",
                  maxWidth: "640px",
                  overrides: {
                    mobile: { fontSize: "16px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Row",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "row",
                  gap: "16px",
                  width: "100%",
                  justifyContent: "center",
                  overrides: {
                    mobile: { flexDirection: "column", alignItems: "center" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Button",
                    props: { text: "Get Started Free", href: "#" },
                    style: {
                      padding: "16px 40px",
                      backgroundColor: "#ffffff",
                      color: "#2563eb",
                      borderRadius: "8px",
                      fontSize: "18px",
                      fontWeight: "700",
                      border: "none",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Button",
                    props: { text: "Watch Demo", href: "#" },
                    style: {
                      padding: "16px 40px",
                      backgroundColor: "transparent",
                      color: "#ffffff",
                      borderRadius: "8px",
                      fontSize: "18px",
                      fontWeight: "600",
                      border: "2px solid rgba(255,255,255,0.4)",
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── Features Grid Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1200px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "56px",
            },
            children: [
              {
                id: uuid(),
                type: "Column",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                  textAlign: "center",
                },
                children: [
                  {
                    id: uuid(),
                    type: "Heading",
                    props: {
                      text: "Everything You Need to Scale",
                      level: "h2",
                    },
                    style: {
                      fontSize: "40px",
                      fontWeight: "700",
                      color: "#1e293b",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Text",
                    props: {
                      text: "Powerful features that grow with your business, from startup to enterprise.",
                    },
                    style: {
                      fontSize: "18px",
                      color: "#64748b",
                      lineHeight: "1.6",
                      maxWidth: "560px",
                    },
                    children: [],
                  },
                ],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr 1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  createFeatureCard(
                    "Lightning Fast",
                    "Optimized performance ensures your applications load in milliseconds, keeping users engaged and conversions high.",
                  ),
                  createFeatureCard(
                    "Bank-Grade Security",
                    "End-to-end encryption, SOC 2 compliance, and real-time threat monitoring protect your data around the clock.",
                  ),
                  createFeatureCard(
                    "Seamless Integrations",
                    "Connect with over 200 tools your team already uses, from Slack and Salesforce to custom APIs.",
                  ),
                  createFeatureCard(
                    "Real-Time Analytics",
                    "Beautiful dashboards and actionable insights help you make data-driven decisions with confidence.",
                  ),
                  createFeatureCard(
                    "24/7 Expert Support",
                    "Our dedicated support team is available around the clock via chat, email, and phone whenever you need help.",
                  ),
                  createFeatureCard(
                    "Global Infrastructure",
                    "Deploy across 30+ regions worldwide with automatic failover and 99.99% uptime guaranteed.",
                  ),
                ],
              },
            ],
          },
        ],
      },

      // ── Testimonials Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1200px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Trusted by Industry Leaders",
                  level: "h2",
                },
                style: {
                  fontSize: "40px",
                  fontWeight: "700",
                  color: "#1e293b",
                  textAlign: "center",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Testimonial",
                    props: {
                      text: "Since switching to this platform, our team productivity has increased by 40%. The onboarding was seamless and support has been incredible.",
                      name: "Sarah Chen",
                      role: "VP of Engineering, Lumina Tech",
                      avatar: "https://placehold.co/80x80",
                    },
                    style: {
                      padding: "32px",
                      backgroundColor: "#ffffff",
                      borderRadius: "12px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Testimonial",
                    props: {
                      text: "The analytics alone paid for the subscription in the first month. We finally have visibility into metrics that actually matter for our growth.",
                      name: "Marcus Williams",
                      role: "CEO, GrowthPath Inc.",
                      avatar: "https://placehold.co/80x80",
                    },
                    style: {
                      padding: "32px",
                      backgroundColor: "#ffffff",
                      borderRadius: "12px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Testimonial",
                    props: {
                      text: "We evaluated a dozen solutions before choosing this one. Two years later, it remains the best decision we made for our infrastructure.",
                      name: "Emily Rodriguez",
                      role: "CTO, Nexus Digital",
                      avatar: "https://placehold.co/80x80",
                    },
                    style: {
                      padding: "32px",
                      backgroundColor: "#ffffff",
                      borderRadius: "12px",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── CTA Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#2563eb",
          textAlign: "center",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "640px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Ready to Transform Your Business?",
                  level: "h2",
                },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "28px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Join over 10,000 companies already using our platform. Start your free 14-day trial today — no credit card required.",
                },
                style: {
                  fontSize: "18px",
                  color: "#dbeafe",
                  lineHeight: "1.6",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Button",
                props: { text: "Start Free Trial", href: "#" },
                style: {
                  padding: "16px 48px",
                  backgroundColor: "#ffffff",
                  color: "#2563eb",
                  borderRadius: "8px",
                  fontSize: "18px",
                  fontWeight: "700",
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

  // ────────────────────────────────────────────────────────────────────────────
  // 2. ABOUT US
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "About Us",
    category: "company",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#1e293b",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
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
                id: uuid(),
                type: "Heading",
                props: { text: "About Our Company", level: "h1" },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "We are a passionate team of creators, engineers, and strategists building tools that help businesses thrive in the digital age.",
                },
                style: {
                  fontSize: "20px",
                  color: "#cbd5e1",
                  lineHeight: "1.6",
                  overrides: {
                    mobile: { fontSize: "16px" },
                  },
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Mission Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Container",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "48px",
                  alignItems: "center",
                  overrides: {
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Column",
                    props: {},
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                    },
                    children: [
                      {
                        id: uuid(),
                        type: "Heading",
                        props: { text: "Our Mission", level: "h2" },
                        style: {
                          fontSize: "36px",
                          fontWeight: "700",
                          color: "#1e293b",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "Text",
                        props: {
                          text: "We believe that great technology should be accessible to every business, regardless of size. Our mission is to democratize powerful digital tools and empower teams to do their best work.",
                        },
                        style: {
                          fontSize: "16px",
                          lineHeight: "1.8",
                          color: "#475569",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "Text",
                        props: {
                          text: "Founded in 2018, we have grown from a small startup to a global team of over 150 professionals serving thousands of customers across 40 countries. Every product decision we make is guided by a simple question: does this make our customers more successful?",
                        },
                        style: {
                          fontSize: "16px",
                          lineHeight: "1.8",
                          color: "#475569",
                        },
                        children: [],
                      },
                    ],
                  },
                  {
                    id: uuid(),
                    type: "Image",
                    props: {
                      src: "https://placehold.co/560x400",
                      alt: "Our team collaborating in the office",
                    },
                    style: {
                      width: "100%",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                ],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "10,000+", label: "Happy Customers" },
                    style: {
                      textAlign: "center",
                      padding: "32px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "150+", label: "Team Members" },
                    style: {
                      textAlign: "center",
                      padding: "32px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "40+", label: "Countries Served" },
                    style: {
                      textAlign: "center",
                      padding: "32px",
                      backgroundColor: "#f9fafb",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── Team Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Column",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "12px",
                  textAlign: "center",
                },
                children: [
                  {
                    id: uuid(),
                    type: "Heading",
                    props: { text: "Meet the Leadership Team", level: "h2" },
                    style: {
                      fontSize: "36px",
                      fontWeight: "700",
                      color: "#1e293b",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Text",
                    props: {
                      text: "Experienced professionals dedicated to your success.",
                    },
                    style: {
                      fontSize: "18px",
                      color: "#64748b",
                      lineHeight: "1.6",
                    },
                    children: [],
                  },
                ],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr 1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  createTeamMember(
                    "Alexandra Rivera",
                    "Chief Executive Officer",
                    "Former VP at a Fortune 500 tech company with 15 years of leadership experience in SaaS.",
                  ),
                  createTeamMember(
                    "Daniel Park",
                    "Chief Technology Officer",
                    "Architect of scalable systems serving millions. Previously led engineering at two successful startups.",
                  ),
                  createTeamMember(
                    "Priya Sharma",
                    "Head of Product",
                    "Product leader with a track record of launching award-winning tools used by teams worldwide.",
                  ),
                  createTeamMember(
                    "James O'Brien",
                    "VP of Sales",
                    "Revenue strategist who has helped scale ARR from $2M to $50M across multiple companies.",
                  ),
                  createTeamMember(
                    "Mei-Lin Wu",
                    "Head of Design",
                    "Design leader passionate about accessibility and creating delightful user experiences at scale.",
                  ),
                  createTeamMember(
                    "Carlos Mendez",
                    "VP of Customer Success",
                    "Customer advocate with a 98% retention rate track record and deep expertise in onboarding.",
                  ),
                ],
              },
            ],
          },
        ],
      },

      // ── CTA Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#2563eb",
          textAlign: "center",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "640px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Join Our Growing Team", level: "h2" },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "28px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "We are always looking for talented people who share our passion for building great products. Explore our open positions.",
                },
                style: {
                  fontSize: "18px",
                  color: "#dbeafe",
                  lineHeight: "1.6",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Button",
                props: { text: "View Open Positions", href: "#" },
                style: {
                  padding: "16px 40px",
                  backgroundColor: "#ffffff",
                  color: "#2563eb",
                  borderRadius: "8px",
                  fontSize: "18px",
                  fontWeight: "700",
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

  // ────────────────────────────────────────────────────────────────────────────
  // 3. CONTACT
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Contact",
    category: "company",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#1e293b",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Get in Touch", level: "h1" },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Have a question, a project idea, or just want to say hello? We would love to hear from you. Our team typically responds within 24 hours.",
                },
                style: {
                  fontSize: "18px",
                  color: "#cbd5e1",
                  lineHeight: "1.6",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Contact Info Cards ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  createContactInfoCard(
                    "Office Address",
                    "742 Innovation Drive, Suite 300\nSan Francisco, CA 94107",
                  ),
                  createContactInfoCard(
                    "Phone",
                    "Main: (415) 555-0192\nSupport: (415) 555-0234\nMon - Fri, 9am - 6pm PT",
                  ),
                  createContactInfoCard(
                    "Email",
                    "General: hello@acmecorp.com\nSupport: support@acmecorp.com\nPress: press@acmecorp.com",
                  ),
                ],
              },
              {
                id: uuid(),
                type: "Container",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "48px",
                  alignItems: "center",
                  overrides: {
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Image",
                    props: {
                      src: "https://placehold.co/560x400",
                      alt: "Map showing our office location",
                    },
                    style: {
                      width: "100%",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Column",
                    props: {},
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                    },
                    children: [
                      {
                        id: uuid(),
                        type: "Heading",
                        props: {
                          text: "Visit Our Office",
                          level: "h2",
                        },
                        style: {
                          fontSize: "32px",
                          fontWeight: "700",
                          color: "#1e293b",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "Text",
                        props: {
                          text: "We are located in the heart of San Francisco's SoMa district, just steps from the Caltrain station. Visitor parking is available in the building garage.",
                        },
                        style: {
                          fontSize: "16px",
                          lineHeight: "1.8",
                          color: "#475569",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "SocialLinks",
                        props: {
                          links:
                            "https://facebook.com\nhttps://twitter.com\nhttps://instagram.com\nhttps://linkedin.com",
                        },
                        style: {},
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

      // ── Email CTA Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "600px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
              textAlign: "center",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Prefer Email?", level: "h2" },
                style: {
                  fontSize: "32px",
                  fontWeight: "700",
                  color: "#1e293b",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Drop us a line and we will get back to you within one business day. Include as much detail as possible so we can route your message to the right team.",
                },
                style: {
                  fontSize: "16px",
                  color: "#475569",
                  lineHeight: "1.7",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Button",
                props: {
                  text: "Send Us an Email",
                  href: "mailto:hello@acmecorp.com",
                },
                style: {
                  padding: "16px 40px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: "8px",
                  fontSize: "18px",
                  fontWeight: "700",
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

  // ────────────────────────────────────────────────────────────────────────────
  // 4. PRICING
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Pricing",
    category: "marketing",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#1e293b",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Simple, Transparent Pricing",
                  level: "h1",
                },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "No hidden fees. No surprises. Choose the plan that fits your needs and scale as you grow.",
                },
                style: {
                  fontSize: "20px",
                  color: "#cbd5e1",
                  lineHeight: "1.6",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Pricing Cards ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "PricingCard",
                    props: {
                      title: "Starter",
                      price: "$19",
                      period: "/month",
                      features:
                        "Up to 5 team members\n10 GB storage\nBasic analytics dashboard\nEmail support\nAPI access (1,000 calls/day)\nCommunity forum access",
                      ctaText: "Start Free Trial",
                      ctaHref: "#",
                      highlighted: "false",
                    },
                    style: {
                      padding: "40px 32px",
                      backgroundColor: "#ffffff",
                      borderRadius: "16px",
                      border: "1px solid #e2e8f0",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "PricingCard",
                    props: {
                      title: "Professional",
                      price: "$49",
                      period: "/month",
                      features:
                        "Up to 25 team members\n100 GB storage\nAdvanced analytics & reports\nPriority email & chat support\nAPI access (50,000 calls/day)\nCustom integrations\nRole-based permissions",
                      ctaText: "Start Free Trial",
                      ctaHref: "#",
                      highlighted: "true",
                    },
                    style: {
                      padding: "40px 32px",
                      backgroundColor: "#2563eb",
                      borderRadius: "16px",
                      color: "#ffffff",
                      boxShadow: "0 8px 32px rgba(37,99,235,0.25)",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "PricingCard",
                    props: {
                      title: "Enterprise",
                      price: "$149",
                      period: "/month",
                      features:
                        "Unlimited team members\n1 TB storage\nEnterprise analytics & BI\nDedicated account manager\nUnlimited API access\nSSO & SAML\nSLA & uptime guarantee\nCustom onboarding",
                      ctaText: "Contact Sales",
                      ctaHref: "#",
                      highlighted: "false",
                    },
                    style: {
                      padding: "40px 32px",
                      backgroundColor: "#ffffff",
                      borderRadius: "16px",
                      border: "1px solid #e2e8f0",
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── FAQ Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "800px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "40px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Frequently Asked Questions",
                  level: "h2",
                },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#1e293b",
                  textAlign: "center",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Accordion",
                props: {
                  items:
                    "Can I switch plans at any time?|Absolutely. You can upgrade or downgrade your plan at any time from your account settings. Changes take effect at the start of your next billing cycle, and we will prorate any differences.\nIs there a free trial available?|Yes, every plan comes with a free 14-day trial. No credit card is required to start. You will have full access to all features in your chosen plan during the trial period.\nWhat payment methods do you accept?|We accept all major credit cards (Visa, Mastercard, American Express) as well as PayPal and bank transfers for annual plans. Enterprise customers can also pay via invoice.\nCan I cancel my subscription?|You can cancel at any time with no penalty. Your account will remain active until the end of your current billing period. We do not offer partial refunds for unused time.\nDo you offer discounts for nonprofits or education?|Yes, we offer a 30% discount for verified nonprofit organizations and educational institutions. Contact our sales team with proof of status to get started.\nWhat happens to my data if I cancel?|After cancellation, your data is retained for 30 days so you can export it. After that period, all data is permanently and securely deleted from our servers.",
                },
                style: {
                  width: "100%",
                },
                children: [],
              },
            ],
          },
        ],
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────────
  // 5. FAQ
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "FAQ",
    category: "support",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#2563eb",
          backgroundImage:
            "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Frequently Asked Questions",
                  level: "h1",
                },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Find answers to the most common questions about our platform, billing, and technical setup.",
                },
                style: {
                  fontSize: "20px",
                  color: "#dbeafe",
                  lineHeight: "1.6",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── FAQ Sections ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "800px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "56px",
            },
            children: [
              // General Questions
              {
                id: uuid(),
                type: "Column",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                },
                children: [
                  {
                    id: uuid(),
                    type: "Heading",
                    props: { text: "General Questions", level: "h2" },
                    style: {
                      fontSize: "28px",
                      fontWeight: "700",
                      color: "#1e293b",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Accordion",
                    props: {
                      items:
                        "What is your platform and who is it for?|Our platform is an all-in-one solution for businesses that need to manage projects, collaborate with teams, and track performance. It is ideal for startups, agencies, and mid-size companies looking to streamline their operations.\nHow do I create an account?|Simply click the \"Get Started\" button on our homepage, enter your email address, and follow the verification steps. You will be up and running in under two minutes.\nIs my data secure on your platform?|Security is our top priority. We use AES-256 encryption at rest, TLS 1.3 in transit, and our infrastructure is SOC 2 Type II certified. We also conduct regular third-party penetration tests.\nDo you offer a mobile app?|Yes, we have native apps for both iOS and Android. You can download them from the App Store or Google Play. All features available on the web are also available on mobile.",
                    },
                    style: { width: "100%" },
                    children: [],
                  },
                ],
              },
              // Billing Questions
              {
                id: uuid(),
                type: "Column",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                },
                children: [
                  {
                    id: uuid(),
                    type: "Heading",
                    props: { text: "Billing & Pricing", level: "h2" },
                    style: {
                      fontSize: "28px",
                      fontWeight: "700",
                      color: "#1e293b",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Accordion",
                    props: {
                      items:
                        "What plans are available?|We offer three plans: Starter at $19/month, Professional at $49/month, and Enterprise at $149/month. Annual billing saves you 20% compared to monthly.\nCan I change my plan later?|Yes, you can upgrade or downgrade at any time. When upgrading, you get immediate access to new features. When downgrading, the change takes effect at your next billing date.\nDo you offer refunds?|We offer a full refund within the first 30 days if you are not satisfied. After that, we do not provide partial refunds but you can cancel at any time to stop future charges.\nAre there any hidden fees?|No. The price you see is the price you pay. There are no setup fees, no overage charges, and no cancellation penalties.",
                    },
                    style: { width: "100%" },
                    children: [],
                  },
                ],
              },
              // Technical Questions
              {
                id: uuid(),
                type: "Column",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
                },
                children: [
                  {
                    id: uuid(),
                    type: "Heading",
                    props: { text: "Technical & Setup", level: "h2" },
                    style: {
                      fontSize: "28px",
                      fontWeight: "700",
                      color: "#1e293b",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Accordion",
                    props: {
                      items:
                        "How do I integrate with my existing tools?|We offer pre-built integrations with over 200 popular tools including Slack, Jira, Salesforce, HubSpot, and Google Workspace. Our REST API and webhooks enable custom integrations as well.\nWhat browsers are supported?|We support the latest versions of Chrome, Firefox, Safari, and Edge. We recommend keeping your browser updated for the best experience.\nCan I import my existing data?|Yes, we support CSV, JSON, and Excel imports. We also offer migration assistance for customers coming from competing platforms. Contact our support team for help.\nWhat is your uptime guarantee?|We guarantee 99.99% uptime backed by our SLA. Our status page at status.example.com shows real-time and historical availability data.",
                    },
                    style: { width: "100%" },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── Still Have Questions CTA ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#f9fafb",
          textAlign: "center",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "600px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Still Have Questions?", level: "h2" },
                style: {
                  fontSize: "32px",
                  fontWeight: "700",
                  color: "#1e293b",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Our support team is happy to help. Reach out and we will get you the answers you need.",
                },
                style: {
                  fontSize: "16px",
                  color: "#475569",
                  lineHeight: "1.7",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Button",
                props: { text: "Contact Support", href: "#" },
                style: {
                  padding: "16px 40px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: "8px",
                  fontSize: "18px",
                  fontWeight: "700",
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

  // ────────────────────────────────────────────────────────────────────────────
  // 6. BLOG
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Blog",
    category: "content",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#1e293b",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Our Blog", level: "h1" },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Insights, tutorials, and updates from our team. Stay ahead with the latest in technology, design, and business strategy.",
                },
                style: {
                  fontSize: "18px",
                  color: "#cbd5e1",
                  lineHeight: "1.6",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Featured Article ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "64px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            },
            children: [
              {
                id: uuid(),
                type: "Badge",
                props: { text: "Featured" },
                style: {
                  backgroundColor: "#dbeafe",
                  color: "#2563eb",
                  padding: "4px 12px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: "600",
                  alignSelf: "flex-start",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Container",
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
                    id: uuid(),
                    type: "Image",
                    props: {
                      src: "https://placehold.co/600x400",
                      alt: "Featured article hero image",
                    },
                    style: {
                      width: "100%",
                      borderRadius: "12px",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Column",
                    props: {},
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                    },
                    children: [
                      {
                        id: uuid(),
                        type: "Heading",
                        props: {
                          text: "The Future of Remote Work: Trends Shaping 2026 and Beyond",
                          level: "h2",
                        },
                        style: {
                          fontSize: "28px",
                          fontWeight: "700",
                          color: "#1e293b",
                          lineHeight: "1.3",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "Text",
                        props: {
                          text: "Remote work is evolving beyond simple video calls. Discover how AI assistants, virtual offices, and asynchronous workflows are redefining what it means to work together across time zones.",
                        },
                        style: {
                          fontSize: "16px",
                          lineHeight: "1.7",
                          color: "#475569",
                        },
                        children: [],
                      },
                      {
                        id: uuid(),
                        type: "Button",
                        props: { text: "Read Article", href: "#" },
                        style: {
                          padding: "12px 28px",
                          backgroundColor: "#2563eb",
                          color: "#ffffff",
                          borderRadius: "8px",
                          fontSize: "15px",
                          fontWeight: "600",
                          border: "none",
                          alignSelf: "flex-start",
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

      // ── Article Grid ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "64px 20px 96px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "40px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Latest Articles", level: "h2" },
                style: {
                  fontSize: "32px",
                  fontWeight: "700",
                  color: "#1e293b",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr 1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  createArticleCard(
                    "10 Design Principles Every Founder Should Know",
                    "Good design is not just aesthetics. Learn the foundational principles that separate products users love from ones they abandon.",
                    "https://placehold.co/400x250",
                  ),
                  createArticleCard(
                    "How We Reduced Our Build Time by 80%",
                    "A deep dive into the tooling changes, caching strategies, and CI pipeline optimizations that transformed our development workflow.",
                    "https://placehold.co/400x250",
                  ),
                  createArticleCard(
                    "A Beginner's Guide to Data-Driven Decisions",
                    "Stop relying on gut feeling. This guide walks you through setting up dashboards, defining KPIs, and building a data culture.",
                    "https://placehold.co/400x250",
                  ),
                  createArticleCard(
                    "Why We Open-Sourced Our Component Library",
                    "Sharing our design system with the community was scary but rewarding. Here is what we learned about building in the open.",
                    "https://placehold.co/400x250",
                  ),
                  createArticleCard(
                    "Scaling Customer Support Without Losing the Human Touch",
                    "Automation and AI can handle volume, but empathy cannot be scripted. Our framework for blending technology with genuine care.",
                    "https://placehold.co/400x250",
                  ),
                  createArticleCard(
                    "The Security Checklist Every SaaS Startup Needs",
                    "From authentication to audit logs, these are the non-negotiable security measures you should implement before your first customer.",
                    "https://placehold.co/400x250",
                  ),
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // ────────────────────────────────────────────────────────────────────────────
  // 7. PORTFOLIO
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Portfolio",
    category: "creative",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#0f172a",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "20px",
            },
            children: [
              {
                id: uuid(),
                type: "Avatar",
                props: {
                  src: "https://placehold.co/120x120",
                  alt: "Studio logo",
                  size: "80",
                },
                style: {},
                children: [],
              },
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Our Creative Portfolio", level: "h1" },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "A curated selection of projects spanning brand identity, web design, product photography, and digital campaigns. Every project tells a story.",
                },
                style: {
                  fontSize: "18px",
                  color: "#94a3b8",
                  lineHeight: "1.6",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Stats Row ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "48px 20px",
          backgroundColor: "#1e293b",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "900px",
              margin: "0 auto",
            },
            children: [
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "120+", label: "Projects Completed" },
                    style: {
                      textAlign: "center",
                      padding: "24px",
                      color: "#ffffff",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "85+", label: "Happy Clients" },
                    style: {
                      textAlign: "center",
                      padding: "24px",
                      color: "#ffffff",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Counter",
                    props: { value: "15", label: "Design Awards" },
                    style: {
                      textAlign: "center",
                      padding: "24px",
                      color: "#ffffff",
                    },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },

      // ── Gallery Grid ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1200px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "48px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Selected Work", level: "h2" },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#1e293b",
                  textAlign: "center",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Grid",
                props: {},
                style: {
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: "24px",
                  width: "100%",
                  overrides: {
                    tablet: { gridTemplateColumns: "1fr 1fr" },
                    mobile: { gridTemplateColumns: "1fr" },
                  },
                },
                children: [
                  createGalleryItem(
                    "Solaris Brand Identity",
                    "Branding",
                    "https://placehold.co/400x400/1e3a8a/ffffff?text=Solaris",
                  ),
                  createGalleryItem(
                    "Verdant E-Commerce Redesign",
                    "Web Design",
                    "https://placehold.co/400x400/059669/ffffff?text=Verdant",
                  ),
                  createGalleryItem(
                    "Apex Fitness App UI",
                    "Mobile Design",
                    "https://placehold.co/400x400/dc2626/ffffff?text=Apex",
                  ),
                  createGalleryItem(
                    "Orion Product Photography",
                    "Photography",
                    "https://placehold.co/400x400/7c3aed/ffffff?text=Orion",
                  ),
                  createGalleryItem(
                    "Cascade SaaS Dashboard",
                    "UI/UX Design",
                    "https://placehold.co/400x400/0891b2/ffffff?text=Cascade",
                  ),
                  createGalleryItem(
                    "Mosaic Annual Report",
                    "Print Design",
                    "https://placehold.co/400x400/ca8a04/ffffff?text=Mosaic",
                  ),
                ],
              },
            ],
          },
        ],
      },

      // ── Contact CTA ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#0f172a",
          textAlign: "center",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "600px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Have a Project in Mind?",
                  level: "h2",
                },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "28px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "We are always excited to take on new creative challenges. Let us talk about how we can bring your vision to life.",
                },
                style: {
                  fontSize: "18px",
                  color: "#94a3b8",
                  lineHeight: "1.6",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Button",
                props: { text: "Start a Conversation", href: "#" },
                style: {
                  padding: "16px 40px",
                  backgroundColor: "#2563eb",
                  color: "#ffffff",
                  borderRadius: "8px",
                  fontSize: "18px",
                  fontWeight: "700",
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

  // ────────────────────────────────────────────────────────────────────────────
  // 8. SERVICES
  // ────────────────────────────────────────────────────────────────────────────
  {
    name: "Services",
    category: "company",
    schemaJson: () => [
      // ── Hero Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "100px 20px",
          backgroundColor: "#2563eb",
          backgroundImage:
            "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
          textAlign: "center",
          color: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "800px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: { text: "Our Services", level: "h1" },
                style: {
                  fontSize: "48px",
                  fontWeight: "800",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "34px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "End-to-end solutions tailored to your business goals. From strategy to execution, we partner with you every step of the way.",
                },
                style: {
                  fontSize: "20px",
                  color: "#dbeafe",
                  lineHeight: "1.6",
                  overrides: {
                    mobile: { fontSize: "16px" },
                  },
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── Service Detail Sections ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "96px 20px",
          backgroundColor: "#ffffff",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "1100px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              gap: "80px",
            },
            children: [
              createServiceDetailBlock(
                "Strategy & Consulting",
                "We begin every engagement with a thorough discovery process. Our strategists analyze your market landscape, competitive positioning, and internal capabilities to craft a roadmap that aligns technology investments with measurable business outcomes. Whether you are planning a digital transformation or optimizing existing processes, we provide the clarity and direction you need.",
                "https://placehold.co/520x360/1e3a8a/ffffff?text=Strategy",
                [
                  "Market & competitive analysis",
                  "Digital transformation roadmaps",
                  "Technology stack evaluation",
                  "ROI modeling & business cases",
                ],
              ),
              createServiceDetailBlock(
                "Product Design & UX",
                "Great products start with a deep understanding of the people who use them. Our design team combines user research, rapid prototyping, and iterative testing to create interfaces that are intuitive, accessible, and beautiful. We work across web, mobile, and embedded platforms to deliver cohesive experiences at every touchpoint.",
                "https://placehold.co/520x360/7c3aed/ffffff?text=Design",
                [
                  "User research & personas",
                  "Wireframing & prototyping",
                  "Visual design systems",
                  "Usability testing & iteration",
                ],
              ),
              createServiceDetailBlock(
                "Custom Development",
                "Our engineering team builds scalable, maintainable software using modern technologies and best practices. From full-stack web applications and APIs to cloud infrastructure and DevOps pipelines, we deliver production-ready code that your team can confidently maintain and extend over time.",
                "https://placehold.co/520x360/059669/ffffff?text=Development",
                [
                  "Full-stack web applications",
                  "API design & microservices",
                  "Cloud infrastructure & DevOps",
                  "Performance optimization",
                ],
              ),
              createServiceDetailBlock(
                "Growth & Marketing",
                "Building a great product is only half the battle. Our growth team helps you reach the right audience through data-driven campaigns, conversion optimization, and content strategies that drive sustainable, long-term results. We focus on metrics that matter: qualified leads, customer acquisition cost, and lifetime value.",
                "https://placehold.co/520x360/dc2626/ffffff?text=Growth",
                [
                  "SEO & content strategy",
                  "Paid acquisition campaigns",
                  "Conversion rate optimization",
                  "Analytics & attribution",
                ],
              ),
            ],
          },
        ],
      },

      // ── Testimonial Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#f9fafb",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "700px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
              textAlign: "center",
            },
            children: [
              {
                id: uuid(),
                type: "Rating",
                props: { value: "5", max: "5" },
                style: {},
                children: [],
              },
              {
                id: uuid(),
                type: "Quote",
                props: {
                  text: "Working with this team transformed our entire digital presence. They did not just deliver a product — they became true partners in our growth story.",
                  citation: "Rachel Kim, Founder of Elevate Health",
                },
                style: {
                  fontSize: "20px",
                  lineHeight: "1.7",
                  color: "#1e293b",
                  fontStyle: "italic",
                },
                children: [],
              },
            ],
          },
        ],
      },

      // ── CTA Section ──
      {
        id: uuid(),
        type: "Section",
        props: {},
        style: {
          padding: "80px 20px",
          backgroundColor: "#2563eb",
          textAlign: "center",
        },
        children: [
          {
            id: uuid(),
            type: "Column",
            props: {},
            style: {
              maxWidth: "640px",
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "24px",
            },
            children: [
              {
                id: uuid(),
                type: "Heading",
                props: {
                  text: "Ready to Bring Your Vision to Life?",
                  level: "h2",
                },
                style: {
                  fontSize: "36px",
                  fontWeight: "700",
                  color: "#ffffff",
                  overrides: {
                    mobile: { fontSize: "28px" },
                  },
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Text",
                props: {
                  text: "Tell us about your project and we will schedule a free consultation to discuss how we can help.",
                },
                style: {
                  fontSize: "18px",
                  color: "#dbeafe",
                  lineHeight: "1.6",
                },
                children: [],
              },
              {
                id: uuid(),
                type: "Row",
                props: {},
                style: {
                  display: "flex",
                  flexDirection: "row",
                  gap: "16px",
                  width: "100%",
                  justifyContent: "center",
                  overrides: {
                    mobile: { flexDirection: "column", alignItems: "center" },
                  },
                },
                children: [
                  {
                    id: uuid(),
                    type: "Button",
                    props: { text: "Schedule a Call", href: "#" },
                    style: {
                      padding: "16px 40px",
                      backgroundColor: "#ffffff",
                      color: "#2563eb",
                      borderRadius: "8px",
                      fontSize: "18px",
                      fontWeight: "700",
                      border: "none",
                    },
                    children: [],
                  },
                  {
                    id: uuid(),
                    type: "Button",
                    props: { text: "View Case Studies", href: "#" },
                    style: {
                      padding: "16px 40px",
                      backgroundColor: "transparent",
                      color: "#ffffff",
                      borderRadius: "8px",
                      fontSize: "18px",
                      fontWeight: "600",
                      border: "2px solid rgba(255,255,255,0.4)",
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
];

// ── Helper functions ──────────────────────────────────────────────────────────

function createFeatureCard(title: string, description: string) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "32px 28px",
      backgroundColor: "#f9fafb",
      borderRadius: "12px",
      border: "1px solid #e2e8f0",
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
    },
    children: [
      {
        id: uuid(),
        type: "Heading" as const,
        props: { text: title, level: "h3" },
        style: {
          fontSize: "20px",
          fontWeight: "600",
          color: "#1e293b",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Text" as const,
        props: { text: description },
        style: {
          fontSize: "15px",
          lineHeight: "1.7",
          color: "#475569",
        },
        children: [],
      },
    ],
  };
}

function createTeamMember(name: string, role: string, bio: string) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "32px 24px",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      border: "1px solid #e2e8f0",
      display: "flex",
      flexDirection: "column" as const,
      alignItems: "center",
      gap: "16px",
      textAlign: "center" as const,
    },
    children: [
      {
        id: uuid(),
        type: "Avatar" as const,
        props: {
          src: "https://placehold.co/120x120",
          alt: name,
          size: "80",
        },
        style: {},
        children: [],
      },
      {
        id: uuid(),
        type: "Heading" as const,
        props: { text: name, level: "h3" },
        style: {
          fontSize: "20px",
          fontWeight: "600",
          color: "#1e293b",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Text" as const,
        props: { text: role },
        style: {
          fontSize: "14px",
          fontWeight: "600",
          color: "#2563eb",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Text" as const,
        props: { text: bio },
        style: {
          fontSize: "14px",
          lineHeight: "1.6",
          color: "#64748b",
        },
        children: [],
      },
    ],
  };
}

function createContactInfoCard(title: string, info: string) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      padding: "32px 24px",
      backgroundColor: "#f9fafb",
      borderRadius: "12px",
      border: "1px solid #e2e8f0",
      display: "flex",
      flexDirection: "column" as const,
      gap: "12px",
      textAlign: "center" as const,
    },
    children: [
      {
        id: uuid(),
        type: "Heading" as const,
        props: { text: title, level: "h3" },
        style: {
          fontSize: "20px",
          fontWeight: "600",
          color: "#1e293b",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Text" as const,
        props: { text: info },
        style: {
          fontSize: "15px",
          lineHeight: "1.8",
          color: "#475569",
        },
        children: [],
      },
    ],
  };
}

function createArticleCard(
  title: string,
  excerpt: string,
  imageSrc: string,
) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      border: "1px solid #e2e8f0",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column" as const,
    },
    children: [
      {
        id: uuid(),
        type: "Image" as const,
        props: { src: imageSrc, alt: title },
        style: {
          width: "100%",
          borderRadius: "0",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Container" as const,
        props: {},
        style: {
          padding: "24px",
          display: "flex",
          flexDirection: "column" as const,
          gap: "12px",
        },
        children: [
          {
            id: uuid(),
            type: "Heading" as const,
            props: { text: title, level: "h3" },
            style: {
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
              lineHeight: "1.4",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "Text" as const,
            props: { text: excerpt },
            style: {
              fontSize: "14px",
              lineHeight: "1.6",
              color: "#64748b",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "Button" as const,
            props: { text: "Read More", href: "#" },
            style: {
              padding: "8px 0",
              backgroundColor: "transparent",
              color: "#2563eb",
              borderRadius: "0",
              fontSize: "14px",
              fontWeight: "600",
              border: "none",
              alignSelf: "flex-start",
            },
            children: [],
          },
        ],
      },
    ],
  };
}

function createGalleryItem(title: string, category: string, imageSrc: string) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      borderRadius: "12px",
      overflow: "hidden",
      backgroundColor: "#f9fafb",
      display: "flex",
      flexDirection: "column" as const,
    },
    children: [
      {
        id: uuid(),
        type: "Image" as const,
        props: { src: imageSrc, alt: title },
        style: {
          width: "100%",
          borderRadius: "0",
        },
        children: [],
      },
      {
        id: uuid(),
        type: "Container" as const,
        props: {},
        style: {
          padding: "20px",
          display: "flex",
          flexDirection: "column" as const,
          gap: "4px",
        },
        children: [
          {
            id: uuid(),
            type: "Text" as const,
            props: { text: category },
            style: {
              fontSize: "12px",
              fontWeight: "600",
              color: "#2563eb",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "Heading" as const,
            props: { text: title, level: "h3" },
            style: {
              fontSize: "18px",
              fontWeight: "600",
              color: "#1e293b",
            },
            children: [],
          },
        ],
      },
    ],
  };
}

function createServiceDetailBlock(
  title: string,
  description: string,
  imageSrc: string,
  features: string[],
) {
  return {
    id: uuid(),
    type: "Container" as const,
    props: {},
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "48px",
      alignItems: "center",
      overrides: {
        mobile: { gridTemplateColumns: "1fr" },
      },
    },
    children: [
      {
        id: uuid(),
        type: "Column" as const,
        props: {},
        style: {
          display: "flex",
          flexDirection: "column" as const,
          gap: "20px",
        },
        children: [
          {
            id: uuid(),
            type: "Heading" as const,
            props: { text: title, level: "h3" },
            style: {
              fontSize: "28px",
              fontWeight: "700",
              color: "#1e293b",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "Text" as const,
            props: { text: description },
            style: {
              fontSize: "16px",
              lineHeight: "1.7",
              color: "#475569",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "List" as const,
            props: {
              items: features.join("\n"),
              listType: "ul",
            },
            style: {
              fontSize: "15px",
              lineHeight: "1.8",
              color: "#475569",
            },
            children: [],
          },
          {
            id: uuid(),
            type: "Button" as const,
            props: { text: "Learn More", href: "#" },
            style: {
              padding: "12px 28px",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              borderRadius: "8px",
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
        id: uuid(),
        type: "Image" as const,
        props: { src: imageSrc, alt: title },
        style: {
          width: "100%",
          borderRadius: "12px",
        },
        children: [],
      },
    ],
  };
}
