import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import Link from "next/link";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerAccountPage() {
  const viewer = await getViewerContext("/buyer/account");

  if (!viewer.isAuthenticated || !viewer.user || !viewer.organization || (viewer.role !== "BUYER" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Akun buyer" title="Masuk untuk melihat detail organisasi buyer Anda." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk buyer</Link></section><SiteFooter /></div></main>
    );
  }

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={buyerTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Profil akun" title="Detail organisasi buyer yang sedang aktif di Travendor." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">Organisasi</p><h3>{viewer.organization.name}</h3><p>Slug workspace: {viewer.organization.slug}</p></article>
            <article className="note-card"><p className="card-label">Pengguna aktif</p><h3>{viewer.user.firstName ?? viewer.user.email}</h3><p>Email kerja: {viewer.user.email}</p></article>
            <article className="note-card"><p className="card-label">Peran</p><h3>{viewer.role}</h3><p>Akses ini dapat menyimpan vendor, mengirim inquiry, dan memberi review.</p></article>
            <article className="note-card"><p className="card-label">Aksi berikutnya</p><h3>Lengkapi kebiasaan sourcing tim</h3><p>Simpan vendor yang sering dipakai dan jaga standar brief inquiry agar respons vendor lebih konsisten.</p></article>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

