import React from "react";

const INDUSTRIES = [
  "Restaurant & Food",
  "Legal & Law",
  "Healthcare & Medical",
  "Technology & SaaS",
  "Real Estate",
  "Education",
  "Fitness & Wellness",
  "Photography",
  "Agency & Consulting",
  "E-commerce & Retail",
  "Non-profit",
  "Construction",
  "Finance & Accounting",
  "Travel & Hospitality",
  "Beauty & Salon",
];

interface Props {
  industry: string;
  businessName: string;
  businessDescription: string;
  onChange: (field: string, value: string) => void;
}

export function IndustryStep({
  industry,
  businessName,
  businessDescription,
  onChange,
}: Props) {
  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Tell us about your business</h2>

      <label style={styles.label}>Business Name</label>
      <input
        type="text"
        value={businessName}
        onChange={(e) => onChange("businessName", e.target.value)}
        placeholder="e.g. Sunrise Cafe"
        style={styles.input}
      />

      <label style={styles.label}>Industry</label>
      <div style={styles.grid}>
        {INDUSTRIES.map((ind) => (
          <button
            key={ind}
            type="button"
            onClick={() => onChange("industry", ind)}
            style={{
              ...styles.chip,
              ...(industry === ind ? styles.chipActive : {}),
            }}
          >
            {ind}
          </button>
        ))}
      </div>
      <input
        type="text"
        value={INDUSTRIES.includes(industry) ? "" : industry}
        onChange={(e) => onChange("industry", e.target.value)}
        placeholder="Or type your own industry..."
        style={{ ...styles.input, marginTop: "12px" }}
      />

      <label style={styles.label}>Describe your business</label>
      <textarea
        value={businessDescription}
        onChange={(e) => onChange("businessDescription", e.target.value)}
        placeholder="Briefly describe what your business does, who your customers are, and what makes you unique..."
        rows={4}
        style={styles.textarea}
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: "8px" },
  heading: { fontSize: "22px", fontWeight: 600, marginBottom: "12px" },
  label: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#444",
    marginTop: "12px",
  },
  input: {
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    outline: "none",
  },
  textarea: {
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "15px",
    outline: "none",
    resize: "vertical",
    fontFamily: "inherit",
  },
  grid: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
  },
  chip: {
    padding: "8px 16px",
    border: "1px solid #ddd",
    borderRadius: "20px",
    background: "#fff",
    fontSize: "13px",
    cursor: "pointer",
  },
  chipActive: {
    background: "#2563eb",
    color: "#fff",
    borderColor: "#2563eb",
  },
};
