import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../../components";

export default function BuyerOnboardingPage() {
  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Onboarding buyer</p>
            <h1 className="page-title">Siapkan tim buyer untuk sourcing vendor yang lebih cepat dan terdokumentasi.</h1>
            <p className="hero-text">Buyer workspace membantu tim travel menyimpan shortlist vendor, mengirim inquiry dengan brief yang rapi, dan menjaga histori diskusi sampai tahap review.</p>
          </div>
        </section>

        <section className="section-frame detail-section">
          <SectionHeading kicker="Yang perlu disiapkan" title="Tiga hal yang mempercepat aktivasi buyer workspace." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">1</p><h3>Nama organisasi dan domain email kerja</h3><p>Dipakai untuk mengikat workspace buyer ke tim yang benar.</p></article>
            <article className="note-card"><p className="card-label">2</p><h3>Daftar kota, kategori, dan kisaran budget yang paling sering dicari</h3><p>Membantu buyer memulai pencarian vendor lebih cepat.</p></article>
            <article className="note-card"><p className="card-label">3</p><h3>Standar follow-up inquiry</h3><p>Memudahkan tim buyer melanjutkan diskusi vendor tanpa kehilangan konteks permintaan.</p></article>
          </div>
          <div className="cta-actions top-gap">
            <Link className="button button-dark" href="/sign-in">Masuk sebagai buyer</Link>
            <Link className="button button-ghost" href="/vendors">Lihat marketplace</Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

