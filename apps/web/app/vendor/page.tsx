import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getInquiryPathForRole, getVendorWorkspaceOverview } from "../../lib/workspaces";

const vendorTabs = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/profile", label: "Profil" },
  { href: "/vendor/services", label: "Layanan & Harga" },
  { href: "/vendor/verification", label: "Verifikasi" },
  { href: "/vendor/inquiries", label: "Inbox" },
];

export default async function VendorWorkspacePage() {
  const viewer = await getViewerContext("/vendor");

  if (!viewer.isAuthenticated || !viewer.user || !viewer.organization || (viewer.role !== "VENDOR" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Vendor workspace" title="Masuk sebagai vendor untuk mengelola profil usaha dan inbox inquiry." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk vendor</Link></section><SiteFooter /></div></main>
    );
  }

  const overview = await getVendorWorkspaceOverview(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={vendorTabs} />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Vendor workspace</p>
            <h1 className="page-title">Jaga profil usaha tetap meyakinkan dan tindak lanjuti peluang inquiry lebih cepat.</h1>
            <p className="hero-text">Workspace vendor menggabungkan pengelolaan profil publik, status verifikasi, dan inbox inquiry yang datang dari buyer Travendor.</p>
          </div>
        </section>

        <section className="section-frame feature-layout">
          <SectionHeading kicker="Kinerja vendor" title="Empat indikator cepat untuk menjaga profil tetap sehat dan respons tetap konsisten." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">Inquiry terbuka</p><h3>{overview?.metrics.openInquiries ?? 0}</h3><p>Peluang buyer yang masih menunggu balasan atau tindak lanjut.</p></article>
            <article className="note-card"><p className="card-label">Status publikasi</p><h3>{overview?.metrics.publishedScore ?? "-"}</h3><p>Menunjukkan apakah profil sudah siap tampil di marketplace publik.</p></article>
            <article className="note-card"><p className="card-label">Skor review</p><h3>{overview?.metrics.reviewScore ?? "0/5"}</h3><p>Digunakan buyer sebagai sinyal kualitas ketika membandingkan vendor.</p></article>
            <article className="note-card"><p className="card-label">Target respons</p><h3>{overview?.metrics.responseTime ?? "-"}</h3><p>Standar ekspektasi awal untuk menjaga kecepatan follow-up inquiry.</p></article>
          </div>
        </section>

        <section className="results-layout">
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Profil aktif" title={overview?.vendor.name ?? "Profil vendor"} text="Ringkas, jelas, dan mudah dievaluasi buyer serta admin verifikasi." />
            <div className="dashboard-list">
              <article className="flow-item"><span>CT</span><div><h3>{overview?.vendor.categoryName ?? "Kategori"}</h3><p>{overview?.vendor.city}, {overview?.vendor.province}</p></div></article>
              <article className="flow-item"><span>PR</span><div><h3>{overview?.vendor.profile?.summary ?? "Ringkasan profil belum tersedia"}</h3></div></article>
            </div>
          </aside>

          <div className="results-content">
            <div className="results-header"><div><p className="eyebrow">Inbox terbaru</p><h2>Peluang buyer yang perlu dibalas</h2></div><Link className="text-link" href="/vendor/inquiries">Lihat seluruh inbox</Link></div>
            <div className="results-grid">
              {(overview?.recentInquiries ?? []).map((item) => (
                <article className="vendor-card" key={item.id}>
                  <div className="vendor-topline"><span className="verified-badge">{item.status}</span><span>{item.buyerOrganizationName}</span></div>
                  <h3>{item.subject}</h3>
                  <p>Update terakhir {formatDateTime(item.updatedAt)}</p>
                  <div className="vendor-footer"><span>Vendor inbox</span><Link className="text-link" href={getInquiryPathForRole(viewer.role, item.id)}>Buka thread</Link></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

