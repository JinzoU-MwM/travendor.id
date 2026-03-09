import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { categories, cityOptions, filterVendors, formatRupiah } from "../data";

export const metadata: Metadata = {
  title: "Katalog Vendor",
  description:
    "Jelajahi vendor wisata terkurasi berdasarkan kategori, kota, verifikasi admin, dan kebutuhan operasional perjalanan.",
  alternates: {
    canonical: "/vendors",
  },
};

type VendorsPageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
    city?: string;
    verified?: string;
  }>;
};

export default async function VendorsPage({ searchParams }: VendorsPageProps) {
  const params = searchParams ? await searchParams : {};
  const query = params.q ?? "";
  const category = params.category ?? "";
  const city = params.city ?? "";
  const verified = params.verified === "true";

  const results = filterVendors({
    query,
    category,
    city,
    verified,
  });

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame page-intro">
          <div className="intro-copy fade-up" style={{ animationDelay: "100ms" }}>
            <p className="eyebrow">Katalog vendor</p>
            <h1 className="page-title">Shortlist vendor terkurasi berdasarkan kategori, kota, dan bukti trust.</h1>
            <p className="hero-text">
              Halaman ini mensimulasikan flow buyer ketika mencari supply partner untuk perjalanan, event, dan kebutuhan operasional wisata.
            </p>
          </div>
        </section>

        <section className="results-layout">
          <aside className="section-frame filter-panel fade-up" style={{ animationDelay: "140ms" }}>
            <SectionHeading
              kicker="Filter cerdas"
              title="Persempit vendor yang paling relevan."
              text="Filter bekerja secara server-rendered lewat query string agar mudah dibagikan dan tetap ringan."
            />

            <form action="/vendors" className="filter-form">
              <label>
                <span>Kata kunci</span>
                <input defaultValue={query} name="q" placeholder="Mis. sewa bus di Bali" type="text" />
              </label>
              <label>
                <span>Kategori</span>
                <select defaultValue={category} name="category">
                  <option value="">Semua kategori</option>
                  {categories.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Kota</span>
                <select defaultValue={city} name="city">
                  <option value="">Semua kota</option>
                  {cityOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="checkbox-row">
                <input defaultChecked={verified} name="verified" type="checkbox" value="true" />
                Hanya tampilkan vendor verified
              </label>
              <button className="button button-accent" type="submit">
                Terapkan Filter
              </button>
            </form>
          </aside>

          <div className="results-content">
            <div className="results-header fade-up" style={{ animationDelay: "180ms" }}>
              <div>
                <p className="eyebrow">Hasil pencarian</p>
                <h2>{results.length} vendor cocok untuk kebutuhan Anda</h2>
              </div>
              <p className="supporting-copy">
                Buyer dapat membandingkan harga awal, SLA respons, badge verified, dan jenis layanan sebelum lanjut ke inquiry.
              </p>
            </div>

            {results.length > 0 ? (
              <div className="results-grid">
                {results.map((vendor, index) => (
                  <article
                    className="vendor-card fade-up"
                    key={vendor.slug}
                    style={{ animationDelay: `${220 + index * 60}ms` }}
                  >
                    <div className="vendor-topline">
                      <span className="verified-badge">{vendor.verified ? "Verified" : "Pending verification"}</span>
                      <span>{vendor.categoryName}</span>
                    </div>
                    <h3>{vendor.name}</h3>
                    <p className="vendor-meta">
                      {vendor.city}, {vendor.province} | Mulai {formatRupiah(vendor.startingPrice)}
                    </p>
                    <p>{vendor.summary}</p>
                    <div className="chip-row" aria-label="Highlight vendor">
                      <span className="chip">Respons {vendor.responseTime}</span>
                      <span className="chip">{vendor.capacity}</span>
                      <span className="chip">{vendor.reviewCount} review</span>
                    </div>
                    <div className="vendor-footer">
                      <div>
                        <strong>{vendor.rating.toFixed(1)}/5</strong>
                        <span>Rating buyer</span>
                      </div>
                      <Link className="text-link" href={`/vendors/${vendor.slug}`}>
                        Lihat detail
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <article className="section-frame empty-state fade-up" style={{ animationDelay: "220ms" }}>
                <p className="eyebrow">Belum ada hasil</p>
                <h2>Tidak ada vendor yang cocok dengan kombinasi filter saat ini.</h2>
                <p>Coba longgarkan kata kunci, ubah kota, atau matikan filter verified untuk melihat opsi yang lebih luas.</p>
              </article>
            )}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
