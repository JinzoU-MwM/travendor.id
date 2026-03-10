import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getAdminWorkspaceOverview } from "../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminPage() {
  const viewer = await getViewerContext("/admin");

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Admin panel" title="Masuk sebagai admin untuk mengelola kualitas marketplace." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const overview = await getAdminWorkspaceOverview(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Admin panel</p>
            <h1 className="page-title">Kelola kualitas katalog, trust layer, dan ritme operasional marketplace dari satu panel.</h1>
            <p className="hero-text">Admin panel membantu tim platform memantau vendor yang siap dipublikasikan, review yang perlu dimoderasi, serta inquiry yang butuh perhatian lintas organisasi.</p>
          </div>
        </section>

        <section className="section-frame feature-layout">
          <SectionHeading kicker="Metrik inti" title="Ringkasan cepat yang membantu tim platform mengatur prioritas harian." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">Vendor tayang</p><h3>{overview?.totals.publishedVendors ?? 0}</h3><p>Profil vendor yang sudah aman untuk marketplace publik.</p></article>
            <article className="note-card"><p className="card-label">Vendor draft</p><h3>{overview?.totals.draftVendors ?? 0}</h3><p>Profil yang masih membutuhkan perbaikan sebelum dipublikasikan.</p></article>
            <article className="note-card"><p className="card-label">Inquiry terbuka</p><h3>{overview?.totals.openInquiries ?? 0}</h3><p>Thread yang masih aktif di buyer/vendor workspace.</p></article>
            <article className="note-card"><p className="card-label">Review pending</p><h3>{overview?.totals.pendingReviews ?? 0}</h3><p>Ulasan buyer yang masih menunggu moderasi admin.</p></article>
          </div>
        </section>

        <section className="results-layout">
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Perlu perhatian" title="Antrian yang sebaiknya dibuka lebih dulu oleh admin." />
            <div className="dashboard-list">
              {(overview?.pendingVerifications ?? []).slice(0, 4).map((item) => (
                <article className="flow-item" key={item.id}><span>VC</span><div><h3>{item.vendor.name}</h3><p>Diajukan {formatDateTime(item.submittedAt)}</p></div></article>
              ))}
            </div>
          </aside>

          <div className="results-content">
            <div className="results-header"><div><p className="eyebrow">Audit terbaru</p><h2>Jejak perubahan yang baru terjadi di platform</h2></div><Link className="text-link" href="/admin/audit">Buka audit lengkap</Link></div>
            <div className="results-grid">
              {(overview?.recentAuditLogs ?? []).map((log) => (
                <article className="note-card" key={log.id}><p className="card-label">{log.action}</p><h3>{log.targetType}</h3><p>{log.targetId}</p><p className="supporting-copy">{formatDateTime(log.createdAt)}</p></article>
              ))}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

