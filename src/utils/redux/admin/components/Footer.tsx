/* Optional page footer – not mounted by DashboardLayout yet (add <Footer /> under <main> to show it). */
export default function Footer() {
  return (
    <footer className="app-footer" style={{ padding: "12px 24px", fontSize: 12, color: "#64748b", textAlign: "center" }}>
      © {new Date().getFullYear()} Travel Rich. All rights reserved.
    </footer>
  );
}
