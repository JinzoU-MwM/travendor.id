import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getVendorWorkspaceOverview } from "../../../lib/workspaces";

const vendorTabs = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/profile", label: "Profil" },
  { href: "/vendor/services", label: "Layanan & Harga" },
  { href: "/vendor/verification", label: "Verifikasi" },
  { href: "/vendor/inquiries", label: "Inbox" },
];

export default async function VendorVerificationPage() {
  const viewer = await getViewerContext("/vendor/verification");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "VENDOR" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Verifikasi vendor" title="Masuk untuk melihat status verifikasi profil usaha Anda." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk vendor</Link></section><SiteFooter /></div></main>
    );
  }

  const overview = await getVendorWorkspaceOverview(viewer);
  const verification = overview?.verification;

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={vendorTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Status verifikasi" title="Pantau progres review admin terhadap profil vendor Anda." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">Status</p><h3>{verification?.status ?? (overview?.vendor.verified ? "APPROVED" : "PENDING")}</h3><p>{overview?.vendor.verified ? "Badge verified sudah tampil di profil publik." : "Lengkapi profil untuk mempercepat keputusan admin."}</p></article>
            <article className="note-card"><p className="card-label">Dikirim</p><h3>{verification ? formatDateTime(verification.submittedAt) : "Belum ada data"}</h3><p>Tanggal awal data vendor masuk ke antrian verifikasi.</p></article>
            <article className="note-card"><p className="card-label">Catatan admin</p><h3>{verification?.notes ?? "Belum ada catatan"}</h3><p>{verification?.rejectionReason ?? "Gunakan halaman profil untuk melengkapi informasi yang masih kurang."}</p></article>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

