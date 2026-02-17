import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getSites, type SiteResponse } from "../api/sites.api";
import { setToken } from "../api/client";

export function Dashboard() {
  const navigate = useNavigate();
  const [sites, setSites] = useState<SiteResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSites()
      .then(setSites)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    setToken(null);
    navigate("/login");
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>Tempflow</h1>
        <div style={styles.headerActions}>
          <Link to="/templates" style={styles.templatesBtn}>
            Browse Templates
          </Link>
          <Link to="/clone-wizard" style={styles.cloneBtn}>
            Clone a Website
          </Link>
          <Link to="/ai-wizard" style={styles.createBtn}>
            Create with AI
          </Link>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>
      <main style={styles.main}>
        <h2 style={styles.sectionTitle}>Your Sites</h2>
        {loading ? (
          <p>Loading...</p>
        ) : sites.length === 0 ? (
          <div style={styles.empty}>
            <p>No sites yet.</p>
            <Link to="/ai-wizard" style={styles.createBtn}>
              Create your first site with AI
            </Link>
          </div>
        ) : (
          <div style={styles.grid}>
            {sites.map((site) => (
              <Link
                key={site._id}
                to={`/sites/${site._id}`}
                style={styles.card}
              >
                <h3>{site.name}</h3>
                <p style={styles.cardMeta}>
                  {new Date(site.updatedAt).toLocaleDateString()}
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: "100vh", background: "#f5f5f5" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 32px",
    background: "#fff",
    borderBottom: "1px solid #e5e5e5",
  },
  logo: { fontSize: "22px", fontWeight: 700 },
  headerActions: { display: "flex", gap: "12px", alignItems: "center" },
  templatesBtn: {
    padding: "8px 20px",
    background: "#059669",
    color: "#fff",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
  },
  cloneBtn: {
    padding: "8px 20px",
    background: "#7c3aed",
    color: "#fff",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
  },
  createBtn: {
    padding: "8px 20px",
    background: "#2563eb",
    color: "#fff",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
  },
  logoutBtn: {
    padding: "8px 16px",
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: "8px",
    fontSize: "14px",
  },
  main: { padding: "32px" },
  sectionTitle: { fontSize: "20px", fontWeight: 600, marginBottom: "20px" },
  empty: {
    textAlign: "center",
    padding: "60px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "20px",
  },
  card: {
    padding: "24px",
    background: "#fff",
    borderRadius: "12px",
    border: "1px solid #e5e5e5",
    display: "block",
  },
  cardMeta: { fontSize: "13px", color: "#888", marginTop: "8px" },
};
