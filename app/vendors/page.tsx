import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading } from "../components";
import { formatRupiah } from "../data";
import { getViewerContext } from "../../lib/auth";
import { listPublicCategories } from "../../lib/categories";
import { listFavoriteVendorIds } from "../../lib/favorites";
import { listPublishedVendors } from "../../lib/catalog";

export const metadata: Metadata = {
  title: "Marketplace Vendor",
  description: "Jelajahi vendor wisata berdasarkan kategori, kota, harga mulai, rating, dan status verifikasi untuk kebutuhan perjalanan Anda.",
  alternates: {
    canonical: "/vendors",
  },
};

export const revalidate = 300;

type VendorsPageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
    city?: string;
    verified?: string;
    page?: string;
    priceMax?: string;
    ratingMin?: string;
  }>;
};

function buildPageHref(params: { q: string; category: string; city: string; verified: boolean; priceMax: string; ratingMin: string; page: number }) {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.category) search.set("category", params.category);
  if (params.city) search.set("city", params.city);
  if (params.verified) search.set("verified", "true");
  if (params.priceMax) search.set("priceMax", params.priceMax);
  if (params.ratingMin) search.set("ratingMin", params.ratingMin);
  if (params.page > 1) search.set("page", params.page.toString());
  const query = search.toString();
  return query ? `/vendors?${query}` : "/vendors";
}

export default async function VendorsPage({ searchParams }: VendorsPageProps) {
  const params = searchParams ? await searchParams : {};
  const query = params.q ?? "";
  const category = params.category ?? "";
  const city = params.city ?? "";
  const verified = params.verified === "true";
  const priceMax = params.priceMax ?? "";
  const ratingMin = params.ratingMin ?? "";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const [results, categories, viewer] = await Promise.all([
    listPublishedVendors({
      q: query,
      category,
      city,
      verified,
      page,
      pageSize: 6,
      priceMax: priceMax ? Number(priceMax) : undefined,
      ratingMin: ratingMin ? Number(ratingMin) : undefined,
    }),
    listPublicCategories(),
    getViewerContext("/vendors"),
  ]);

  const favoriteSlugs = viewer.isAuthenticated && (viewer.role === "BUYER" || viewer.role === "ADMIN")
    ? await listFavoriteVendorIds(viewer)
    : [];

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame page-intro">
          <div className="intro-copy fade-up" style={{ animationDelay: "100ms" }}>
            <p className="eyebrow">Marketplace vendor</p>
            <h1 className="page-title">Cari vendor berdasarkan kebutuhan layanan, kota, budget awal, dan rating buyer.</h1>
            <p className="hero-text">Gunakan filter untuk mempersempit shortlist vendor yang paling relevan sebelum tim Anda menyimpan favorit atau mengirim inquiry.</p>
          </div>
        </section>

        <section className="results-layout">
          <aside className="section-frame filter-panel fade-up" style={{ animationDelay: "140ms" }}>
            <SectionHeading
              kicker="Filter pencarian"
              title="Bangun shortlist yang lebih cepat."
              text="Sesuaikan kategori, lokasi, kisaran harga awal, rating minimum, dan status verifikasi vendor."
            />

            <form action="/vendors" className="filter-form">
              <div className="input-group">
                <input defaultValue={query} name="q" placeholder=" " type="text" />
                <label>Kata kunci</label>
              </div>
              <div className="input-group">
                <select defaultValue={category} name="category">
                  <option value="">Semua kategori</option>
                  {categories.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <label>Kategori</label>
              </div>
              <div className="input-group">
                <select defaultValue={city} name="city">
                  <option value="">Semua kota</option>
                  {results.cityOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <label>Kota</label>
              </div>
              <div className="input-group">
                <input defaultValue={priceMax} name="priceMax" placeholder=" " type="number" />
                <label>Harga mulai maksimum</label>
              </div>
              <div className="input-group">
                <select defaultValue={ratingMin} name="ratingMin">
                  <option value="">Semua rating</option>
                  <option value="3">3.0+</option>
                  <option value="4">4.0+</option>
                  <option value="4.5">4.5+</option>
                </select>
                <label>Rating minimum</label>
              </div>
              <label className="checkbox-row">
                <input defaultChecked={verified} name="verified" type="checkbox" value="true" />
                Hanya tampilkan vendor verified
              </label>
              <button className="button button-accent" type="submit">
                Terapkan filter
              </button>
            </form>
          </aside>

          <div className="results-content">
            <div className="results-header fade-up" style={{ animationDelay: "180ms" }}>
              <div>
                <p className="eyebrow">Hasil pencarian</p>
                <h2>{results.total} vendor sesuai kebutuhan Anda</h2>
              </div>
              <p className="supporting-copy">Bandingkan harga mulai, lokasi operasi, rating buyer, dan kesiapan vendor sebelum meneruskan ke inquiry.</p>
            </div>

            {results.items.length > 0 ? (
              <>
                <div className="results-grid">
                  {results.items.map((vendor, index) => {
                    const isFavorited = favoriteSlugs.includes(vendor.slug);
                    return (
                      <article className="vendor-card fade-up" key={vendor.slug} style={{ animationDelay: `${220 + index * 60}ms` }}>
                        <div className="vendor-topline">
                          <span className="verified-badge">{vendor.verified ? "Verified" : "Vendor aktif"}</span>
                          <span>{vendor.categoryName}</span>
                        </div>
                        <h3>{vendor.name}</h3>
                        <p className="vendor-meta">
                          {vendor.city}, {vendor.province} | Mulai {vendor.startingPrice ? formatRupiah(vendor.startingPrice) : "Hubungi tim"}
                        </p>
                        <p>{vendor.summary}</p>
                        <div className="chip-row" aria-label="Highlight vendor">
                          {vendor.responseTime ? <span className="chip">Respons {vendor.responseTime}</span> : null}
                          {vendor.capacity ? <span className="chip">{vendor.capacity}</span> : null}
                          <span className="chip">{vendor.reviewCount} review</span>
                        </div>
                        <div className="vendor-footer">
                          <div>
                            <strong>{vendor.rating.toFixed(1)}/5</strong>
                            <span>Rating buyer</span>
                          </div>
                          <div className="header-actions">
                            {viewer.isAuthenticated && (viewer.role === "BUYER" || viewer.role === "ADMIN") ? (
                              <form action="/api/favorites" method="post">
                                <input name="vendorId" type="hidden" value={vendor.id} />
                                <input name="intent" type="hidden" value={isFavorited ? "remove" : "save"} />
                                <button className="button button-ghost" type="submit">{isFavorited ? "Tersimpan" : "Simpan"}</button>
                              </form>
                            ) : null}
                            <Link className="text-link" href={`/vendors/${vendor.slug}`}>
                              Lihat detail
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="pagination-row fade-up" style={{ animationDelay: "260ms" }}>
                  <span>
                    Halaman {results.page} dari {results.pageCount}
                  </span>
                  <div className="pagination-actions">
                    {results.page > 1 ? (
                      <Link className="button button-ghost" href={buildPageHref({ q: query, category, city, verified, priceMax, ratingMin, page: results.page - 1 })}>
                        Halaman sebelumnya
                      </Link>
                    ) : <span className="pagination-placeholder" />}
                    {results.page < results.pageCount ? (
                      <Link className="button button-dark" href={buildPageHref({ q: query, category, city, verified, priceMax, ratingMin, page: results.page + 1 })}>
                        Halaman berikutnya
                      </Link>
                    ) : null}
                  </div>
                </div>
              </>
            ) : (
              <article className="section-frame empty-state fade-up" style={{ animationDelay: "220ms" }}>
                <p className="eyebrow">Belum ada hasil</p>
                <h2>Tidak ada vendor yang cocok dengan kombinasi filter saat ini.</h2>
                <p>Coba longgarkan budget maksimum, ubah kota, atau matikan filter verified untuk membuka opsi yang lebih luas.</p>
              </article>
            )}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
