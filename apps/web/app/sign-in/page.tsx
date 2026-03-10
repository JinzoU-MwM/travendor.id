import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getWorkspacePathForRole } from "../../lib/workspaces";

export default async function SignInPage() {
  const viewer = await getViewerContext("/dashboard");

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="hero section-frame">
          <div className="hero-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Masuk organisasi</p>
            <h1>Akses workspace Travendor sesuai peran tim Anda.</h1>
            <p className="hero-text">Gunakan akses SSO organisasi untuk membuka buyer workspace, vendor workspace, atau admin panel dengan hak akses yang tepat.</p>
            <div className="hero-actions">
              {viewer.isAuthenticated ? (
                <Link className="button button-dark" href={getWorkspacePathForRole(viewer.role)}>
                  Buka workspace saya
                </Link>
              ) : viewer.signInUrl ? (
                <Link className="button button-dark" href={viewer.signInUrl}>
                  Lanjutkan dengan SSO
                </Link>
              ) : (
                <Link className="button button-dark" href="/access">
                  Lihat panduan akses
                </Link>
              )}
              <Link className="button button-ghost" href="/access">
                Pelajari alur akses
              </Link>
            </div>
          </div>

          <div className="hero-visual fade-up" style={{ animationDelay: "180ms" }}>
            <div className="visual-stack">
              <article className="insight-card primary-card control-board">
                <div className="board-header">
                  <div>
                    <p className="card-label">Ruang kerja</p>
                    <h2>Satu akun, akses yang disesuaikan dengan tanggung jawab tim.</h2>
                  </div>
                  <span className="status-pill">SSO-first</span>
                </div>
                <div className="panel-grid compact-grid">
                  <article>
                    <p className="mini-label">Buyer</p>
                    <strong>Shortlist, favorit, inquiry, review</strong>
                  </article>
                  <article>
                    <p className="mini-label">Vendor</p>
                    <strong>Profil, layanan, verifikasi, inbox</strong>
                  </article>
                  <article>
                    <p className="mini-label">Admin</p>
                    <strong>Verifikasi, moderasi, kategori, audit</strong>
                  </article>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section-frame detail-section">
          <SectionHeading
            kicker="Akses yang disarankan"
            title="Pilih jalur yang sesuai dengan organisasi Anda."
            text="Buyer dan vendor memiliki onboarding yang berbeda agar data awal yang dikumpulkan sejak hari pertama lebih relevan."
          />
          <div className="results-grid">
            <article className="note-card">
              <p className="card-label">Buyer</p>
              <h3>Untuk tim travel, procurement, dan operasional perjalanan</h3>
              <p>Masuk untuk menyimpan vendor, mengelola inquiry, dan memantau tindak lanjut penawaran.</p>
              <Link className="text-link" href="/onboarding/buyer">Lihat onboarding buyer</Link>
            </article>
            <article className="note-card">
              <p className="card-label">Vendor</p>
              <h3>Untuk penyedia layanan wisata, event, dan operasional lapangan</h3>
              <p>Masuk untuk melengkapi profil usaha, mengelola layanan, dan membalas inquiry dari buyer.</p>
              <Link className="text-link" href="/onboarding/vendor">Lihat onboarding vendor</Link>
            </article>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

