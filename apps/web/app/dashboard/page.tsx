import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getWorkspacePathForRole } from "../../lib/workspaces";
import { rolePanels, platformSafeguards } from "../data";

export const metadata = {
  title: "Workspace Overview",
  description: "Pilih workspace Travendor untuk buyer, vendor, atau admin dan lanjutkan tugas operasional dengan akses yang tepat.",
};

export default async function DashboardPage() {
  const viewer = await getViewerContext("/dashboard");
  const workspaceHref = getWorkspacePathForRole(viewer.role);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Workspace overview</p>
            <h1 className="page-title">Pilih area kerja yang sesuai dengan peran tim Anda di Travendor.</h1>
            <p className="hero-text">Marketplace publik tetap terbuka untuk discovery, sementara buyer, vendor, dan admin memiliki workspace khusus untuk menjalankan tugas sehari-hari.</p>
            <div className="hero-actions">
              <Link className="button button-dark" href={viewer.isAuthenticated ? workspaceHref : "/sign-in"}>
                {viewer.isAuthenticated ? "Buka workspace saya" : "Masuk ke workspace"}
              </Link>
              <Link className="button button-ghost" href="/vendors">Jelajahi marketplace</Link>
            </div>
          </div>
        </section>

        <section className="section-frame section-grid">
          <SectionHeading
            kicker="Tiga surface kerja"
            title="Setiap tim punya area fokus yang berbeda, tetapi semuanya bertemu pada konteks vendor dan inquiry yang sama."
          />
          <div className="panel-grid">
            {rolePanels.map((panel, index) => (
              <article className="role-card fade-up" key={panel.title} style={{ animationDelay: `${120 + index * 60}ms` }}>
                <p className="card-label">Workspace</p>
                <h3>{panel.title}</h3>
                <p>{panel.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame detail-section">
          <SectionHeading kicker="Kontrol platform" title="Lapisan pengaman yang membantu marketplace tetap sehat saat volume pengguna meningkat." />
          <div className="results-grid">
            {platformSafeguards.map((item) => (
              <article className="note-card" key={item.title}>
                <p className="card-label">Control</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="cta-actions top-gap">
            <Link className="button button-dark" href="/buyer">Buyer Workspace</Link>
            <Link className="button button-ghost" href="/vendor">Vendor Workspace</Link>
            <Link className="button button-ghost" href="/admin">Admin Panel</Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

