import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "./components";
import { faqItems, marketStats, platformSafeguards, testimonials, trustSignals, workflows, formatRupiah } from "./data";
import { getFeaturedVendors } from "../lib/catalog";
import { listPublicCategories } from "../lib/categories";
import { getPublicContentEntry } from "../lib/content";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Travendor",
  url: "https://travendor.id",
  description: "Marketplace B2B yang menghubungkan buyer travel dengan vendor wisata terkurasi melalui katalog publik dan inquiry terarah.",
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
  { value: "Vendor terkurasi", label: "Profil dirancang agar buyer bisa menilai kecocokan lebih cepat" },
  { value: "Inquiry rapi", label: "Setiap brief buyer punya jejak tindak lanjut yang mudah dibaca" },
  { value: "Workspace per peran", label: "Buyer, vendor, dan admin bekerja dari konteks yang sama" },
];

const capabilitySignals = [
  "Filter marketplace berdasarkan kategori, kota, harga mulai, dan rating",
  "Simpan vendor favorit untuk membangun shortlist proyek",
  "Lanjutkan diskusi di thread platform atau handoff WhatsApp",
  "Moderasi review dan verifikasi vendor dari admin panel",
];

export default async function Home() {
  const [featuredVendors, categories, heroContent, testimonialContent, faqContent] = await Promise.all([
    getFeaturedVendors(3),
    listPublicCategories(),
    getPublicContentEntry("homepage.hero", {
      title: "Temukan vendor wisata yang lebih siap untuk dinilai, dihubungi, dan ditindaklanjuti.",
      summary:
        "Travendor membantu tim buyer mempercepat sourcing vendor melalui katalog publik yang jelas, inquiry yang rapi, serta workspace yang memudahkan buyer, vendor, dan admin menjaga ritme operasional sehari-hari.",
    }),
    getPublicContentEntry("homepage.testimonials", {
      title: "Dirancang agar buyer, vendor, dan admin sama-sama merasa prosesnya lebih mudah dioperasikan.",
      summary:
        "Narasi produk dibangun dari kebutuhan operasional sehari-hari: discovery yang cepat, follow-up yang rapi, dan kualitas katalog yang terjaga.",
    }),
    getPublicContentEntry("support.faq", {
      title: "Jawaban singkat untuk buyer dan vendor yang baru mulai menggunakan Travendor.",
      summary: "Bagian ini membantu pengunjung memahami alur akses, inquiry, dan trust layer yang tampil di marketplace.",
    }),
  ]);

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />

      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="hero section-frame">
          <div className="hero-copy fade-up" style={{ animationDelay: "160ms" }}>
            <div className="hero-topline">
              <p className="eyebrow">Marketplace B2B vendor wisata</p>
              <span className="hero-note">Untuk biro perjalanan, tour operator, event organizer, dan vendor operasional</span>
            </div>
            <h1>{heroContent.title}</h1>
            <p className="hero-text">{heroContent.summary}</p>

            <div className="proof-strip" aria-label="Sorotan nilai Travendor">
              {heroProofs.map((item) => (
                <article className="proof-card" key={item.label}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </article>
              ))}
            </div>

            <form action="/vendors" className="search-panel" aria-label="Form pencarian vendor">
              <div className="input-group">
                <input defaultValue="sewa bus bali" name="q" placeholder=" " type="text" />
                <label>Kebutuhan</label>
              </div>
              <div className="input-group">
                <select defaultValue="transportasi" name="category">
                  <option value="">Semua kategori</option>
                  {categories.map((category) => (
                    <option key={category.slug} value={category.slug}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <label>Kategori</label>
              </div>
              <div className="input-group">
                <input defaultValue="Denpasar" name="city" placeholder=" " type="text" />
                <label>Kota</label>
              </div>
              <button className="button button-accent" type="submit">
                Cari Vendor
              </button>
            </form>

            <div className="hero-actions">
              <Link className="button button-dark" href="/vendors">
                Jelajahi marketplace
              </Link>
              <Link className="button button-ghost" href="/sign-in">
                Masuk ke workspace
              </Link>
            </div>

            <div className="hero-tags" aria-label="Sorotan fitur">
              <span>Katalog vendor publik</span>
              <span>Inquiry & thread platform</span>
              <span>Review buyer & verifikasi admin</span>
            </div>
          </div>

          <div className="hero-visual fade-up" style={{ animationDelay: "240ms" }}>
            <div className="visual-stack">
              <article className="insight-card primary-card control-board">
                <div className="board-header">
                  <div>
                    <p className="card-label">Mengapa buyer memilih Travendor</p>
                    <h2>Shortlist vendor terasa lebih cepat ketika profil, harga mulai, dan sinyal trust tampil lebih jelas.</h2>
                  </div>
                  <span className="status-pill">Siap untuk operasional</span>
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
                  {capabilitySignals.map((signal) => (
                    <div className="signal-line" key={signal}>
                      <span />
                      <p>{signal}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="insight-card floating-card">
                <p className="card-label">Buyer to vendor flow</p>
                <h2>Inquiry menjadi pintu masuk yang rapi sebelum percakapan berlanjut lebih jauh.</h2>
                <ul className="chat-preview">
                  <li>
                    <span>Buyer</span>
                    Simpan shortlist dan kirim brief yang jelas sejak kontak pertama.
                  </li>
                  <li>
                    <span>Vendor</span>
                    Balas dari inbox yang sama atau lanjutkan ke WhatsApp bila dibutuhkan.
                  </li>
                </ul>
                <div className="status-row">
                  <span className="status-pill">End-to-end</span>
                  <span>Discovery | inquiry | follow-up</span>
                </div>
              </article>

              <article className="spotlight-card">
                <p className="card-label">Trust layer</p>
                <h3>Review buyer dan verifikasi admin membantu marketplace terasa lebih kredibel bagi seluruh organisasi.</h3>
                <p>Buyer menilai vendor lebih cepat, vendor memahami ekspektasi pasar lebih jelas, dan admin menjaga kualitas katalog tetap konsisten.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="market-marquee fade-up" style={{ animationDelay: "280ms" }} aria-label="Sorotan positioning">
          {capabilitySignals.map((signal) => (
            <span key={signal}>{signal}</span>
          ))}
        </section>

        <section className="trust-band fade-up" style={{ animationDelay: "320ms" }}>
          <p>Dirancang untuk buyer yang membutuhkan kecepatan sourcing, vendor yang ingin tampil lebih meyakinkan, dan admin yang perlu menjaga kualitas marketplace setiap hari.</p>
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
            title="Mulai dari kategori yang paling sering dicari tim travel dan event."
            text="Setiap kategori dirancang untuk membantu buyer bergerak dari discovery ke shortlist tanpa harus membuka terlalu banyak tab atau vendor."
          />
          <div className="category-grid">
            {categories.map((category, index) => (
              <article className="category-card fade-up" key={category.name} style={{ animationDelay: `${120 + index * 70}ms` }}>
                <span className="index-tag">{category.marker}</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <p className="supporting-copy">{category.spotlight}</p>
                <Link className="text-link" href={`/vendors?category=${category.slug}`}>
                  Lihat vendor kategori ini
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame feature-layout" id="unggulan">
          <SectionHeading
            kicker="Vendor unggulan"
            title="Profil vendor publik yang membantu buyer membandingkan opsi dengan lebih percaya diri."
            text="Harga mulai, lokasi, kategori, rating, dan ringkasan layanan ditampilkan agar tim buyer bisa membuat shortlist lebih cepat."
          />
          <div className="vendor-grid">
            {featuredVendors.map((vendor, index) => (
              <article className="vendor-card fade-up" key={vendor.slug} style={{ animationDelay: `${140 + index * 90}ms` }}>
                <div className="vendor-topline">
                  <span className="verified-badge">{vendor.verified ? "Verified" : "Vendor aktif"}</span>
                  <span>{vendor.categoryName}</span>
                </div>
                <h3>{vendor.name}</h3>
                <p className="vendor-meta">
                  {vendor.city}, {vendor.province} | Mulai {vendor.startingPrice ? formatRupiah(vendor.startingPrice) : "Hubungi tim"}
                </p>
                <p>{vendor.summary}</p>
                <div className="vendor-footer">
                  <div>
                    <strong>{vendor.rating.toFixed(1)}/5</strong>
                    <span>{vendor.reviewCount} review buyer</span>
                  </div>
                  <Link className="text-link" href={`/vendors/${vendor.slug}`}>
                    Lihat profil vendor
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section-frame dashboard-layout">
          <div className="dashboard-copy fade-up" style={{ animationDelay: "100ms" }}>
            <p className="eyebrow">Cara kerja</p>
            <h2>Buyer, vendor, dan admin terhubung lewat alur kerja yang jelas dari discovery sampai tindak lanjut.</h2>
            <p>
              Marketplace publik membantu discovery, buyer workspace merapikan proses inquiry, vendor workspace mempercepat respons,
              dan admin panel menjaga kualitas katalog tetap sehat.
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
                <p className="card-label">Kontrol operasional</p>
                <h3>Empat pengaman yang membantu buyer dan vendor bekerja dengan ritme yang lebih sehat</h3>
              </div>
              <span className="status-pill">Marketplace ready</span>
            </div>

            <div className="panel-grid">
              {platformSafeguards.map((panel) => (
                <article key={panel.title}>
                  <p className="mini-label">Control</p>
                  <strong>{panel.title}</strong>
                  <p>{panel.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-frame testimonial-layout" id="testimoni">
          <SectionHeading
            kicker="Suara pasar"
            title={testimonialContent.title}
            text={testimonialContent.summary}
          />
          <div className="testimonial-grid">
            {testimonials.map((item, index) => (
              <blockquote className="testimonial-card fade-up" key={item.author} style={{ animationDelay: `${140 + index * 80}ms` }}>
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
            title={faqContent.title}
            text={faqContent.summary}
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
            <p className="eyebrow">Siap mulai</p>
            <h2>Buka marketplace, simpan shortlist vendor, lalu lanjutkan kebutuhan Anda melalui inquiry yang lebih rapi.</h2>
          </div>
          <div className="cta-actions">
            <Link className="button button-dark" href="/vendors">
              Jelajahi vendor
            </Link>
            <Link className="button button-ghost" href="/sign-in">
              Masuk ke workspace
            </Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
