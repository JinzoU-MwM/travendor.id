import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../../components";

export default function VendorOnboardingPage() {
  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Onboarding vendor</p>
            <h1 className="page-title">Tampilkan profil usaha yang siap dinilai buyer dan mudah diverifikasi admin.</h1>
            <p className="hero-text">Vendor workspace membantu tim penjualan atau operasional menyajikan layanan, harga mulai, galeri, dan respons inquiry dalam satu alur yang lebih profesional.</p>
          </div>
        </section>

        <section className="section-frame detail-section">
          <SectionHeading kicker="Yang perlu disiapkan" title="Data yang paling penting untuk mempercepat publish dan verifikasi." />
          <div className="results-grid">
            <article className="note-card"><p className="card-label">1</p><h3>Profil usaha dan ringkasan layanan</h3><p>Menjelaskan nilai utama vendor di halaman katalog publik.</p></article>
            <article className="note-card"><p className="card-label">2</p><h3>Harga mulai, kota operasi, dan kapasitas</h3><p>Membantu buyer menyaring vendor yang paling relevan lebih awal.</p></article>
            <article className="note-card"><p className="card-label">3</p><h3>Galeri, kontak, dan kesiapan tindak lanjut inquiry</h3><p>Menjadi dasar bagi admin untuk memverifikasi kualitas profil yang tampil ke buyer.</p></article>
          </div>
          <div className="cta-actions top-gap">
            <Link className="button button-dark" href="/sign-in">Masuk sebagai vendor</Link>
            <Link className="button button-ghost" href="/access">Pelajari akses organisasi</Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

