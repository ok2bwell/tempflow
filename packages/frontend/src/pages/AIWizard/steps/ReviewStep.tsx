import React from "react";

interface Props {
  businessName: string;
  industry: string;
  businessDescription: string;
  stylePreference: string;
  colorMood: string;
  primaryColor: string;
  selectedPages: string[];
  sections: Record<string, boolean>;
  additionalNotes: string;
  onNotesChange: (notes: string) => void;
}

export function ReviewStep(props: Props) {
  const enabledSections = Object.entries(props.sections)
    .filter(([, v]) => v)
    .map(([k]) => k);

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Review your selections</h2>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Business</h3>
        <p>
          <strong>{props.businessName}</strong> — {props.industry}
        </p>
        <p style={styles.desc}>{props.businessDescription}</p>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Style</h3>
        <p>
          {props.stylePreference}
          {props.colorMood ? ` / ${props.colorMood} mood` : ""}
          {props.primaryColor ? ` / ${props.primaryColor}` : ""}
        </p>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Pages ({props.selectedPages.length})</h3>
        <p>{props.selectedPages.join(", ")}</p>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Sections</h3>
        <p>{enabledSections.join(", ") || "Default sections"}</p>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Additional notes (optional)</h3>
        <textarea
          value={props.additionalNotes}
          onChange={(e) => props.onNotesChange(e.target.value)}
          placeholder="Any special requirements or preferences..."
          rows={3}
          style={styles.textarea}
        />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: "4px" },
  heading: { fontSize: "22px", fontWeight: 600, marginBottom: "12px" },
  section: {
    padding: "14px 0",
    borderBottom: "1px solid #eee",
  },
  sectionTitle: {
    fontSize: "13px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#888",
    marginBottom: "6px",
  },
  desc: { fontSize: "14px", color: "#555", marginTop: "4px" },
  textarea: {
    width: "100%",
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
    fontFamily: "inherit",
    resize: "vertical",
    outline: "none",
  },
};
