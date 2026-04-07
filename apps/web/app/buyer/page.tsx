import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../components";
import { getViewerContext } from "../../lib/auth";
import { getBuyerWorkspaceOverview, getInquiryPathForRole } from "../../lib/workspaces";
import { BuyerDashboardStats } from "../../components/dashboard/BuyerDashboardStats";
import { DraftInquiriesList } from "../../components/inquiry/DraftInquiriesList";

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

        {/* Stats Section - New Component */}
        <section className="section-frame feature-layout">
          <SectionHeading kicker="Statistik Dashboard" title="Pantau performa dan aktivitas inquiry Anda secara real-time." />
          <BuyerDashboardStats className="mb-8" />

          {/* Draft Inquiries Section - From Task 9 */}
          <div className="mt-8">
            <SectionHeading kicker="Draft Inquiry" title="Lanjutkan inquiry yang tersimpan" />
            <DraftInquiriesList
              userId={viewer.user?.id}
              onEditDraft={(draftId) => {
                // Navigate to draft edit page
                window.location.href = `/inquiries/draft/${draftId}`;
              }}
              className="mt-4"
            />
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
          {/* Quick Actions Section */}
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Aksi Cepat" title="Lanjutkan tugas buyer tanpa membuka terlalu banyak halaman." />
            <div className="dashboard-list">
              <Link href="/vendors" className="flow-item group cursor-pointer">
                <span>01</span>
                <div>
                  <h3 className="group-hover:text-[#b85c38] transition-colors">Cari Vendor Baru</h3>
                  <p>Temukan vendor yang sesuai dengan kebutuhan perjalanan Anda.</p>
                </div>
              </Link>
              <Link href="/buyer/inquiries" className="flow-item group cursor-pointer">
                <span>02</span>
                <div>
                  <h3 className="group-hover:text-[#b85c38] transition-colors">Kelola Inquiry Aktif</h3>
                  <p>Pantau dan lanutkan percakapan dengan vendor yang ada.</p>
                </div>
              </Link>
              <Link href="/buyer/favorites" className="flow-item group cursor-pointer">
                <span>03</span>
                <div>
                  <h3 className="group-hover:text-[#b85c38] transition-colors">Lihat Vendor Favorit</h3>
                  <p>Akses daftar vendor yang sudah Anda simpan sebelumnya.</p>
                </div>
              </Link>
              <Link href="/buyer/reviews" className="flow-item group cursor-pointer">
                <span>04</span>
                <div>
                  <h3 className="group-hover:text-[#b85c38] transition-colors">Beri Ulasan Vendor</h3>
                  <p>Bagikan pengalaman Anda untuk membantu buyer lain.</p>
                </div>
              </Link>
            </div>

            {/* Vendor Recommendations Section */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-[#201816] mb-4">Rekomendasi Vendor</h3>
              <div className="space-y-3">
                <div className="p-3 rounded-lg border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] hover:bg-[rgba(255,251,245,0.72)] transition-colors">
                  <p className="text-sm font-medium text-[#201816]">Transportasi Bus</p>
                  <p className="text-xs text-[#655752] mt-1">Temukan penyedia bus terpercaya untuk grup</p>
                  <Link href="/vendors?category=transportasi-bus" className="text-sm text-[#b85c38] hover:text-[#9a4a2f] mt-2 inline-block">
                    Lihat Semua →
                  </Link>
                </div>
                <div className="p-3 rounded-lg border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] hover:bg-[rgba(255,251,245,0.72)] transition-colors">
                  <p className="text-sm font-medium text-[#201816]">Hotel & Akomodasi</p>
                  <p className="text-xs text-[#655752] mt-1">Pilihan hotel terbaik untuk rombongan</p>
                  <Link href="/vendors?category=hotel" className="text-sm text-[#b85c38] hover:text-[#9a4a2f] mt-2 inline-block">
                    Lihat Semua →
                  </Link>
                </div>
                <div className="p-3 rounded-lg border border-[rgba(32,24,22,0.12)] bg-[rgba(255,255,255,0.54)] hover:bg-[rgba(255,251,245,0.72)] transition-colors">
                  <p className="text-sm font-medium text-[#201816]">Tour Guide</p>
                  <p className="text-xs text-[#655752] mt-1">Pemandu wisata profesional untuk destinasi Anda</p>
                  <Link href="/vendors?category=tour-guide" className="text-sm text-[#b85c38] hover:text-[#9a4a2f] mt-2 inline-block">
                    Lihat Semua →
                  </Link>
                </div>
              </div>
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

