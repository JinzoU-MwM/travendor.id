import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { adminSignals, rolePanels, workflows } from "../data";

export const metadata: Metadata = {
  title: "Dashboard MVP",
  description:
    "Ringkasan flow buyer, vendor, dan admin untuk inquiry, verifikasi, review, dan chat real-time di Travendor.",
  alternates: {
    canonical: "/dashboard",
  },
};

export default function DashboardPage() {
  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame page-intro dashboard-hero">
          <div className="intro-copy fade-up" style={{ animationDelay: "100ms" }}>
            <p className="eyebrow">Dashboard MVP</p>
            <h1 className="page-title">Buyer, vendor, dan admin punya panel kerja yang saling terhubung.</h1>
            <p className="hero-text">
              Halaman ini merangkum surface utama produk sesuai PRD: discovery vendor, trust management, inquiry, review, dan chat yang siap dikembangkan ke backend produksi.
            </p>
          </div>
        </section>

        <section className="section-frame section-grid">
          <SectionHeading
            kicker="Role surfaces"
            title="Setiap peran punya fokus yang berbeda, tapi data dan konteksnya tetap satu."
            text="Ini penting untuk menjaga lead tetap terhubung dari pencarian awal sampai evaluasi pasca layanan."
          />
          <div className="panel-grid">
            {rolePanels.map((panel, index) => (
              <article className="role-card fade-up" key={panel.title} style={{ animationDelay: `${120 + index * 60}ms` }}>
                <p className="card-label">Role view</p>
                <h3>{panel.title}</h3>
                <p>{panel.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame dashboard-layout">
          <div className="dashboard-copy fade-up" style={{ animationDelay: "120ms" }}>
            <SectionHeading
              kicker="Operational flow"
              title="Lead yang masuk tidak berhenti di satu sentuhan."
              text="Inquiry menjadi jangkar untuk chat, monitoring admin, dan pengumpulan review yang membangun trust jangka panjang."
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
          </div>

          <div className="dashboard-panel fade-up" style={{ animationDelay: "180ms" }}>
            <div className="panel-header">
              <div>
                <p className="card-label">Admin control room</p>
                <h3>Sinyal yang diawasi tim platform</h3>
              </div>
              <span className="status-pill">Monitoring aktif</span>
            </div>

            <div className="panel-grid">
              {adminSignals.map((signal) => (
                <article key={signal.label}>
                  <p className="mini-label">Metric</p>
                  <strong>{signal.value}</strong>
                  <p>{signal.label}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-frame feature-layout">
          <SectionHeading
            kicker="Komponen MVP"
            title="Empat area yang paling menentukan kesiapan operasional."
            text="Buyer perlu vendor discovery, vendor perlu workspace, admin perlu trust system, dan semuanya butuh histori inquiry yang rapi."
          />
          <div className="results-grid">
            <article className="note-card fade-up" style={{ animationDelay: "120ms" }}>
              <p className="card-label">Auth & roles</p>
              <h3>Admin, vendor, buyer</h3>
              <p>Role-based access membatasi siapa yang bisa memverifikasi vendor, membalas inquiry, dan menulis review.</p>
            </article>
            <article className="note-card fade-up" style={{ animationDelay: "180ms" }}>
              <p className="card-label">Inquiry ledger</p>
              <h3>Lead generation terstruktur</h3>
              <p>Setiap permintaan penawaran menjadi titik awal percakapan, monitoring, dan analitik komersial berikutnya.</p>
            </article>
            <article className="note-card fade-up" style={{ animationDelay: "240ms" }}>
              <p className="card-label">Review & rating</p>
              <h3>Trust dibangun dari pengalaman buyer</h3>
              <p>Skor dan komentar memberi sinyal kualitas yang lebih kuat daripada listing tanpa konteks.</p>
            </article>
            <article className="note-card fade-up" style={{ animationDelay: "300ms" }}>
              <p className="card-label">Chat real-time</p>
              <h3>Diskusi lebih cepat, histori tetap aman</h3>
              <p>Buyer dan vendor bisa lanjut di platform atau handoff ke WhatsApp tanpa kehilangan jejak awal inquiry.</p>
            </article>
          </div>
        </section>

        <section className="section-frame cta-section fade-up" style={{ animationDelay: "160ms" }}>
          <div>
            <p className="eyebrow">Langkah berikutnya</p>
            <h2>Gunakan halaman ini sebagai peta build backend produksi: auth, database, inquiry API, dan websocket chat.</h2>
          </div>
          <div className="cta-actions">
            <Link className="button button-dark" href="/vendors">
              Lihat Katalog
            </Link>
            <Link className="button button-ghost" href="/">
              Kembali ke Beranda
            </Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
