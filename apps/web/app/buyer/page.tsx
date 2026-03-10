import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getBuyerWorkspaceOverview, getInquiryPathForRole } from "../../lib/workspaces";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerWorkspacePage() {
  const viewer = await getViewerContext("/buyer");

  if (!viewer.isAuthenticated || !viewer.user || !viewer.organization || (viewer.role !== "BUYER" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content">
        <div className="page-shell">
          <div className="ambient ambient-left" />
          <div className="ambient ambient-right" />
          <div className="grain" />
          <SiteHeader />
          <section className="section-frame detail-section">
            <SectionHeading kicker="Buyer workspace" title="Masuk sebagai buyer untuk membuka shortlist, inquiry, dan review tim Anda." />
            <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk buyer</Link>
          </section>
          <SiteFooter />
        </div>
      </main>
    );
  }

  const overview = await getBuyerWorkspaceOverview(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={buyerTabs} />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Buyer workspace</p>
            <h1 className="page-title">Kelola shortlist vendor, inquiry aktif, dan tindak lanjut buyer dalam satu tempat.</h1>
            <p className="hero-text">Workspace ini dibuat untuk tim travel yang perlu bergerak cepat dari pencarian vendor ke proses penawaran tanpa kehilangan jejak diskusi.</p>
          </div>
        </section>

        <section className="section-frame feature-layout">
          <SectionHeading kicker="Ringkasan hari ini" title="Angka yang membantu tim buyer memutuskan prioritas tindak lanjut." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">Inquiry aktif</p><h3>{overview?.metrics.activeInquiries ?? 0}</h3><p>Permintaan penawaran yang masih berjalan dan membutuhkan tindak lanjut.</p></article>
            <article className="note-card"><p className="card-label">Vendor favorit</p><h3>{overview?.metrics.favorites ?? 0}</h3><p>Vendor yang sudah disimpan untuk shortlist proyek berjalan atau tender berikutnya.</p></article>
            <article className="note-card"><p className="card-label">Peluang review</p><h3>{overview?.metrics.pendingReviews ?? 0}</h3><p>Interaksi vendor yang sudah siap diberi ulasan untuk membantu buyer lain.</p></article>
            <article className="note-card"><p className="card-label">Coverage respons</p><h3>{overview?.metrics.responseCoverage ?? "0%"}</h3><p>Indikator sederhana untuk memantau sejauh mana inquiry mendapatkan respons.</p></article>
          </div>
        </section>

        <section className="results-layout">
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Aksi cepat" title="Lanjutkan tugas buyer tanpa membuka terlalu banyak halaman." />
            <div className="dashboard-list">
              <article className="flow-item"><span>01</span><div><h3>Simpan vendor favorit</h3><p>Bangun shortlist sebelum kebutuhan final siap dikirim ke vendor.</p></div></article>
              <article className="flow-item"><span>02</span><div><h3>Kirim inquiry dengan brief yang rapi</h3><p>Pastikan vendor menerima konteks kebutuhan sejak pesan pertama.</p></div></article>
              <article className="flow-item"><span>03</span><div><h3>Lanjutkan ke thread atau handoff</h3><p>Pilih channel lanjutan yang paling efisien untuk tim Anda.</p></div></article>
            </div>
          </aside>

          <div className="results-content">
            <div className="results-header">
              <div>
                <p className="eyebrow">Inquiry terbaru</p>
                <h2>Update buyer yang perlu ditindaklanjuti</h2>
              </div>
              <Link className="text-link" href="/buyer/inquiries">Lihat semua inquiry</Link>
            </div>
            <div className="results-grid">
              {(overview?.recentInquiries ?? []).map((item) => (
                <article className="vendor-card" key={item.id}>
                  <div className="vendor-topline">
                    <span className="verified-badge">{item.status}</span>
                    <span>{item.vendorName}</span>
                  </div>
                  <h3>{item.subject}</h3>
                  <p>Terakhir diperbarui {formatDateTime(item.updatedAt)}</p>
                  <div className="vendor-footer">
                    <span>Buyer thread</span>
                    <Link className="text-link" href={getInquiryPathForRole(viewer.role, item.id)}>Buka thread</Link>
                  </div>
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

