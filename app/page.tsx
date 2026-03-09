import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "./components";
import {
  categories,
  faqItems,
  featuredVendors,
  marketStats,
  rolePanels,
  testimonials,
  trustSignals,
  workflows,
  formatRupiah,
} from "./data";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Travendor",
  url: "https://travendor.id",
  description:
    "Marketplace B2B yang menghubungkan perusahaan travel dengan vendor wisata terverifikasi di Indonesia.",
  sameAs: ["https://travendor.id"],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Travendor",
  url: "https://travendor.id",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://travendor.id/vendors?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

const heroProofs = [
  { value: "24/7", label: "Vendor response window untuk lead prioritas" },
  { value: "1 panel", label: "Shortlist, inquiry, dan chat dalam satu alur" },
  { value: "Admin-checked", label: "Trust layer untuk vendor yang tampil publik" },
];

const curationSignals = [
  "Marketplace trust-first untuk buyer B2B",
  "Shortlist vendor dengan konteks harga awal",
  "Review buyer dan status verifikasi terlihat jelas",
  "Chat in-app tetap bisa handoff ke WhatsApp",
];

export default function Home() {
  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="hero section-frame">
          <div className="hero-copy fade-up" style={{ animationDelay: "160ms" }}>
            <div className="hero-topline">
              <p className="eyebrow">B2B travel marketplace untuk buyer dan vendor Indonesia</p>
              <span className="hero-note">Curated for travel operators, EO, dan tim MICE</span>
            </div>
            <h1>Temukan partner operasional wisata yang cepat, rapi, dan benar-benar terverifikasi.</h1>
            <p className="hero-text">
              Travendor membantu perusahaan travel, tour operator, dan event organizer mencari vendor
              berkualitas melalui katalog pintar, inquiry terarah, serta chat real-time dalam satu alur.
            </p>

            <div className="proof-strip" aria-label="Bukti nilai produk">
              {heroProofs.map((item) => (
                <article className="proof-card" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </article>
              ))}
            </div>

            <form action="/vendors" className="search-panel" aria-label="Form pencarian vendor">
              <label>
                <span>Layanan</span>
                <input defaultValue="Sewa bus di Bali" name="q" type="text" />
              </label>
              <label>
                <span>Kategori</span>
                <select defaultValue="transportasi" name="category">
                  <option value="">Semua kategori</option>
                  {categories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Kota</span>
                <input defaultValue="Denpasar" name="city" type="text" />
              </label>
              <button className="button button-accent" type="submit">
                Mulai Pencarian
              </button>
            </form>

            <div className="hero-actions">
              <Link className="button button-dark" href="/vendors">
                Lihat Katalog
              </Link>
              <Link className="button button-ghost" href="/dashboard">
                Pelajari Alur MVP
              </Link>
            </div>

            <div className="hero-tags" aria-label="Sorotan fitur">
              <span>Verified badge manual admin</span>
              <span>Review & rating buyer nyata</span>
              <span>Chat in-app + WhatsApp handoff</span>
            </div>
          </div>

          <div className="hero-visual fade-up" style={{ animationDelay: "240ms" }}>
            <div className="visual-stack">
              <article className="insight-card primary-card control-board">
                <div className="board-header">
                  <div>
                    <p className="card-label">Marketplace pulse</p>
                    <h2>Control room untuk buyer yang tidak punya waktu sourcing manual.</h2>
                  </div>
                  <span className="status-pill">Live marketplace</span>
                </div>
                <div className="metric-stack">
                  {marketStats.map((metric) => (
                    <div key={metric.label} className="metric-item">
                      <strong>{metric.value}</strong>
                      <span>{metric.label}</span>
                    </div>
                  ))}
                </div>
                <div className="signal-list">
                  {curationSignals.map((signal) => (
                    <div className="signal-line" key={signal}>
                      <span />
                      <p>{signal}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="insight-card floating-card">
                <p className="card-label">Live inquiry</p>
                <h2>Arunika Travel menghubungi vendor bus terverifikasi.</h2>
                <ul className="chat-preview">
                  <li>
                    <span>Buyer</span>
                    Butuh 3 armada hi-deck untuk outing kantor tanggal 14 Mei.
                  </li>
                  <li>
                    <span>Vendor</span>
                    Siap, estimasi harga kami kirim hari ini lewat chat dan PDF penawaran.
                  </li>
                </ul>
                <div className="status-row">
                  <span className="status-pill">Status: Dibaca</span>
                  <span>2 menit lalu</span>
                </div>
              </article>

              <article className="spotlight-card">
                <p className="card-label">Buyer momentum</p>
                <h3>Shortlist vendor dalam satu sesi kerja, bukan tiga hari follow-up.</h3>
                <p>
                  Visual language Travendor sekarang menempatkan trust, operasional, dan keputusan cepat
                  sebagai pusat pengalaman.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="market-marquee fade-up" style={{ animationDelay: "280ms" }} aria-label="Sorotan positioning">
          {curationSignals.map((signal) => (
            <span key={signal}>{signal}</span>
          ))}
        </section>

        <section className="trust-band fade-up" style={{ animationDelay: "320ms" }}>
          <p>Dirancang untuk buyer yang butuh kecepatan, dan vendor yang perlu tampil kredibel sejak kontak pertama.</p>
          <div className="trust-grid">
            {trustSignals.map((signal) => (
              <article className="trust-card" key={signal.title}>
                <p className="card-label">Trust layer</p>
                <h2>{signal.title}</h2>
                <p>{signal.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame section-grid" id="kategori">
          <SectionHeading
            kicker="Kategori inti"
            title="Katalog dibangun untuk kebutuhan perjalanan yang paling sering bikin proses sourcing lambat."
            text="Setiap kategori diarahkan untuk buyer B2B yang butuh shortlist cepat, parameter jelas, dan vendor yang bisa ditindaklanjuti segera."
          />
          <div className="category-grid">
            {categories.map((category, index) => (
              <article
                className="category-card fade-up"
                key={category.name}
                style={{ animationDelay: `${120 + index * 70}ms` }}
              >
                <span className="index-tag">{category.marker}</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <p className="supporting-copy">{category.spotlight}</p>
                <Link className="text-link" href={`/vendors?category=${category.slug}`}>
                  Lihat vendor terkait
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame feature-layout" id="unggulan">
          <SectionHeading
            kicker="Vendor unggulan"
            title="Contoh tampilan vendor yang menonjolkan kualitas, lokasi, harga awal, dan bukti kepercayaan."
            text="Halaman detail vendor disusun supaya buyer bisa menilai kelayakan sebelum menghubungi vendor."
          />
          <div className="vendor-grid">
            {featuredVendors.map((vendor, index) => (
              <article
                className="vendor-card fade-up"
                key={vendor.slug}
                style={{ animationDelay: `${140 + index * 90}ms` }}
              >
                <div className="vendor-topline">
                  <span className="verified-badge">{vendor.verified ? "Verified" : "Pending"}</span>
                  <span>{vendor.categoryName}</span>
                </div>
                <h3>{vendor.name}</h3>
                <p className="vendor-meta">
                  {vendor.city}, {vendor.province} | Mulai {formatRupiah(vendor.startingPrice)}
                </p>
                <p>{vendor.summary}</p>
                <div className="vendor-footer">
                  <div>
                    <strong>{vendor.rating.toFixed(1)}/5</strong>
                    <span>{vendor.reviewCount} review buyer</span>
                  </div>
                  <Link className="text-link" href={`/vendors/${vendor.slug}`}>
                    Detail vendor
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame dashboard-layout">
          <div className="dashboard-copy fade-up" style={{ animationDelay: "100ms" }}>
            <p className="eyebrow">Alur kerja produk</p>
            <h2>Buyer, vendor, dan admin bergerak dalam satu sistem yang sama.</h2>
            <p>
              Dari pencarian vendor sampai chat real-time dan monitoring inquiry, seluruh proses dirancang
              supaya lead tidak hilang di tengah jalan.
            </p>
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
                <p className="card-label">Role-based workspace</p>
                <h3>Buyer, vendor, admin</h3>
              </div>
              <span className="status-pill">Realtime enabled</span>
            </div>

            <div className="panel-grid">
              {rolePanels.map((panel) => (
                <article key={panel.title}>
                  <p className="mini-label">Surface</p>
                  <strong>{panel.title}</strong>
                  <p>{panel.text}</p>
                </article>
              ))}
              <article>
                <p className="mini-label">Trust metrics</p>
                <strong>Review + verification</strong>
                <p>Marketplace mengangkat vendor yang terbukti responsif dan tervalidasi, bukan sekadar tampil paling awal.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section-frame testimonial-layout" id="testimoni">
          <SectionHeading
            kicker="Suara pasar"
            title="Front end ini menekankan rasa percaya, kecepatan, dan kejelasan operasional."
            text="Pesan visual dan copy diarahkan untuk buyer B2B yang mengejar efisiensi tanpa mengorbankan kualitas vendor."
          />
          <div className="testimonial-grid">
            {testimonials.map((item, index) => (
              <blockquote
                className="testimonial-card fade-up"
                key={item.author}
                style={{ animationDelay: `${140 + index * 80}ms` }}
              >
                <p>{item.quote}</p>
                <footer>
                  <strong>{item.author}</strong>
                  <span>{item.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        <section className="section-frame faq-layout" id="faq">
          <SectionHeading
            kicker="Pertanyaan umum"
            title="Fondasi MVP dirancang untuk segera dipahami oleh buyer, vendor, dan tim internal."
            text="Bagian ini membantu menjelaskan positioning produk sebelum user benar-benar masuk ke katalog dan flow inquiry."
          />
          <div className="faq-grid">
            {faqItems.map((item, index) => (
              <details className="faq-card fade-up" key={item.question} style={{ animationDelay: `${120 + index * 60}ms` }}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section-frame cta-section fade-up" id="cta" style={{ animationDelay: "120ms" }}>
          <div>
            <p className="eyebrow">Siap dipakai untuk presentasi dan validasi MVP</p>
            <h2>Masuk ke katalog vendor, lihat flow dashboard, dan gunakan ini sebagai basis build produksi berikutnya.</h2>
          </div>
          <div className="cta-actions">
            <Link className="button button-dark" href="/vendors">
              Jelajahi Vendor
            </Link>
            <Link className="button button-ghost" href="/dashboard">
              Buka Dashboard MVP
            </Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
