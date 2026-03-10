import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { workflows } from "../data";

export default function AccessPage() {
  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "120ms" }}>
            <p className="eyebrow">Akses & SSO</p>
            <h1 className="page-title">Travendor dirancang untuk buyer, vendor, dan admin yang bekerja lintas tim dalam satu organisasi.</h1>
            <p className="hero-text">Halaman ini menjelaskan cara akses diberikan, data apa yang muncul di tiap workspace, dan kapan SSO organisasi dibutuhkan.</p>
          </div>
        </section>

        <section className="section-frame section-grid">
          <SectionHeading
            kicker="Alur akses"
            title="Masuk sekali, lalu lanjut ke workspace yang paling relevan."
            text="Buyer, vendor, dan admin berbagi platform yang sama, tetapi masing-masing melihat data dan aksi yang sesuai dengan tugas mereka."
          />
          <div className="dashboard-list">
            {workflows.map((item) => (
              <article className="flow-item" key={item.step}>
                <span>{item.step}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame detail-section">
          <SectionHeading kicker="Siapa melihat apa" title="Hak akses dibagi untuk menjaga fokus kerja dan kualitas data." />
          <div className="results-grid">
            <article className="note-card">
              <p className="card-label">Buyer</p>
              <h3>Melihat katalog, favorit, inquiry, dan review milik organisasinya.</h3>
            </article>
            <article className="note-card">
              <p className="card-label">Vendor</p>
              <h3>Melihat profil usaha sendiri, status verifikasi, serta inquiry yang masuk ke organisasinya.</h3>
            </article>
            <article className="note-card">
              <p className="card-label">Admin</p>
              <h3>Melihat metrik platform, queue verifikasi, moderasi review, pengelolaan kategori, dan jejak audit.</h3>
            </article>
            <article className="note-card">
              <p className="card-label">Kapan SSO dipakai</p>
              <h3>SSO digunakan untuk aksi yang menyentuh data internal dan tindak lanjut komersial.</h3>
              <p>Pengunjung tetap dapat menelusuri marketplace publik tanpa login, lalu masuk ketika ingin menyimpan vendor atau mengirim inquiry.</p>
            </article>
          </div>
          <div className="cta-actions top-gap">
            <Link className="button button-dark" href="/sign-in">Masuk ke Travendor</Link>
            <Link className="button button-ghost" href="/vendors">Jelajahi marketplace</Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

