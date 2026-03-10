import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader, SectionHeading } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listFavoriteVendorIds } from "../../../lib/favorites";
import { getPublishedVendorBySlug, getRelatedPublishedVendors } from "../../../lib/catalog";
import { formatRupiah } from "../../data";
import { findInquiryForVendor, getInquiryPathForRole } from "../../../lib/workspaces";

type VendorPageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

export async function generateMetadata({ params }: VendorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const vendor = await getPublishedVendorBySlug(slug);

  if (!vendor) {
    return {
      title: "Vendor tidak ditemukan",
    };
  }

  return {
    title: vendor.name,
    description: `${vendor.name} di ${vendor.city}. ${vendor.summary}`,
    alternates: {
      canonical: `/vendors/${vendor.slug}`,
    },
  };
}

export default async function VendorDetailPage({ params }: VendorPageProps) {
  const { slug } = await params;
  const vendor = await getPublishedVendorBySlug(slug);

  if (!vendor) {
    notFound();
  }

  const [relatedVendors, viewer] = await Promise.all([
    getRelatedPublishedVendors(vendor.slug, vendor.categorySlug),
    getViewerContext(`/vendors/${vendor.slug}`),
  ]);

  const canUseWorkspace = viewer.isAuthenticated && (viewer.role === "BUYER" || viewer.role === "ADMIN");
  const [favoriteSlugs, existingInquiry] = canUseWorkspace
    ? await Promise.all([listFavoriteVendorIds(viewer), findInquiryForVendor(viewer, vendor.id)])
    : [[], null];
  const isFavorited = favoriteSlugs.includes(vendor.slug);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />

        <SiteHeader />

        <section className="section-frame detail-hero">
          <div className="detail-copy fade-up" style={{ animationDelay: "120ms" }}>
            <div className="breadcrumbs">
              <Link href="/">Beranda</Link>
              <span>/</span>
              <Link href="/vendors">Marketplace</Link>
              <span>/</span>
              <span>{vendor.name}</span>
            </div>

            <p className="eyebrow">{vendor.categoryName}</p>
            <h1 className="page-title">{vendor.name}</h1>
            <p className="hero-text">{vendor.description}</p>

            <div className="chip-row" aria-label="Status vendor">
              <span className="chip">{vendor.city}, {vendor.province}</span>
              {vendor.capacity ? <span className="chip">{vendor.capacity}</span> : null}
              {vendor.responseTime ? <span className="chip">Respons {vendor.responseTime}</span> : null}
              <span className="chip">{vendor.reviewCount} review</span>
            </div>

            <div className="hero-actions">
              {canUseWorkspace ? (
                existingInquiry ? (
                  <Link className="button button-dark" href={getInquiryPathForRole(viewer.role, existingInquiry.id)}>Lanjutkan thread</Link>
                ) : (
                  <a className="button button-dark" href="#inquiry-form">Kirim inquiry</a>
                )
              ) : (
                <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk untuk menghubungi vendor</Link>
              )}
              <Link className="button button-ghost" href="/buyer/favorites">
                Lihat shortlist buyer
              </Link>
            </div>
          </div>

          <aside className="detail-aside fade-up" style={{ animationDelay: "180ms" }}>
            <article className="detail-card">
              <p className="card-label">Sinyal trust</p>
              <div className="trust-score">
                <strong>{vendor.rating.toFixed(1)}</strong>
                <span>{vendor.verified ? "Verified by admin" : "Vendor aktif di marketplace"}</span>
              </div>
              <p>Harga mulai {vendor.startingPrice ? formatRupiah(vendor.startingPrice) : "Hubungi tim"} dan review buyer membantu tim Anda menilai kecocokan dengan lebih cepat.</p>
            </article>

            <article className="detail-card">
              <p className="card-label">Layanan utama</p>
              <ul className="detail-list">
                {vendor.services.map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </article>
          </aside>
        </section>

        <section className="detail-grid">
          <section className="section-frame detail-section">
            <SectionHeading
              kicker="Galeri singkat"
              title="Preview visual untuk membantu buyer memahami konteks layanan vendor."
              text="Gunakan galeri, ringkasan layanan, dan review untuk memutuskan apakah vendor ini perlu masuk shortlist tim Anda."
            />
            <div className="gallery-grid">
              {vendor.gallery.map((item, index) => (
                <article className={`gallery-card tone-${item.tone} fade-up`} key={item.label} style={{ animationDelay: `${120 + index * 60}ms` }}>
                  <span className="card-label">Preview</span>
                  <h3>{item.label}</h3>
                </article>
              ))}
            </div>
          </section>

          <section className="section-frame detail-section">
            <SectionHeading
              kicker="Mengapa vendor ini dipilih"
              title="Sorotan kualitas yang paling membantu buyer saat membandingkan opsi vendor."
            />
            <div className="detail-columns">
              <ul className="detail-list strong-list">
                {vendor.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <article className="note-card">
                <p className="card-label">Opsi tindak lanjut</p>
                <h3>Pilih jalur komunikasi yang paling sesuai dengan ritme tim Anda.</h3>
                <p>Mulai dari inquiry platform untuk menyimpan brief awal, lanjutkan ke thread bila masih perlu koordinasi, lalu gunakan handoff WhatsApp bila diperlukan.</p>
              </article>
            </div>
          </section>

          <section className="section-frame detail-section" id="inquiry-form">
            <SectionHeading
              kicker="Inquiry & favorit"
              title="Simpan vendor ke shortlist atau kirim permintaan penawaran langsung dari profil ini."
              text="Kedua aksi ini membantu buyer merapikan proses sourcing sebelum pembahasan masuk ke tahap negosiasi atau koordinasi lebih detail."
            />
            <div className="results-grid compact-grid">
              <article className="note-card">
                <p className="card-label">Shortlist</p>
                <h3>{isFavorited ? "Vendor sudah tersimpan" : "Simpan vendor favorit"}</h3>
                {canUseWorkspace ? (
                  <form action="/api/favorites" className="stack-form" method="post">
                    <input name="vendorId" type="hidden" value={vendor.id} />
                    <input name="intent" type="hidden" value={isFavorited ? "remove" : "save"} />
                    <button className="button button-ghost" type="submit">{isFavorited ? "Hapus dari favorit" : "Simpan ke favorit"}</button>
                  </form>
                ) : (
                  <Link className="button button-ghost" href={viewer.signInUrl ?? "/sign-in"}>Masuk untuk menyimpan vendor</Link>
                )}
              </article>
              <article className="note-card">
                <p className="card-label">Thread platform</p>
                <h3>{existingInquiry ? "Sudah ada thread aktif" : "Mulai inquiry baru"}</h3>
                <p>{existingInquiry ? "Tim Anda sudah memiliki thread dengan vendor ini. Lanjutkan dari buyer workspace." : "Kirim brief kebutuhan agar vendor menerima konteks yang lebih jelas sejak awal."}</p>
                {existingInquiry ? <Link className="text-link" href={getInquiryPathForRole(viewer.role, existingInquiry.id)}>Buka thread buyer</Link> : null}
              </article>
            </div>
            {canUseWorkspace && !existingInquiry ? (
              <form action="/api/inquiries" className="stack-form top-gap" method="post">
                <input name="vendorId" type="hidden" value={vendor.id} />
                <input name="vendorSlug" type="hidden" value={vendor.slug} />
                <div className="input-group">
                  <input defaultValue={`Permintaan penawaran untuk ${vendor.name}`} maxLength={120} name="subject" placeholder=" " type="text" />
                  <label>Subjek inquiry</label>
                </div>
                <div className="input-group">
                  <textarea className="form-textarea" defaultValue={`Halo ${vendor.name}, kami ingin mendiskusikan kebutuhan layanan untuk proyek perjalanan/operasional berikut.`} name="requirements" placeholder=" " rows={6} />
                  <label>Kebutuhan</label>
                </div>
                <button className="button button-dark" type="submit">Kirim inquiry</button>
              </form>
            ) : null}
          </section>

          <section className="section-frame detail-section">
            <SectionHeading kicker="Review buyer" title="Ulasan dari buyer lain membantu tim Anda membaca kualitas layanan secara lebih cepat." />
            <div className="review-grid">
              {vendor.reviews.map((review, index) => (
                <article className="review-card fade-up" key={`${review.author}-${index}`} style={{ animationDelay: `${120 + index * 60}ms` }}>
                  <p className="card-label">{review.company}</p>
                  <h3>{review.author}</h3>
                  <p className="rating-line">{review.rating.toFixed(1)} / 5.0</p>
                  <p>{review.comment}</p>
                </article>
              ))}
            </div>
          </section>

          {relatedVendors.length > 0 ? (
            <section className="section-frame detail-section">
              <SectionHeading kicker="Alternatif terkait" title="Bandingkan vendor serupa sebelum tim Anda mengambil keputusan." />
              <div className="results-grid">
                {relatedVendors.map((item, index) => (
                  <article className="vendor-card fade-up" key={item.slug} style={{ animationDelay: `${120 + index * 60}ms` }}>
                    <div className="vendor-topline">
                      <span className="verified-badge">{item.verified ? "Verified" : "Vendor aktif"}</span>
                      <span>{item.categoryName}</span>
                    </div>
                    <h3>{item.name}</h3>
                    <p className="vendor-meta">{item.city} | Mulai {item.startingPrice ? formatRupiah(item.startingPrice) : "Hubungi tim"}</p>
                    <p>{item.summary}</p>
                    <div className="vendor-footer">
                      <strong>{item.rating.toFixed(1)}/5</strong>
                      <Link className="text-link" href={`/vendors/${item.slug}`}>Lihat profil</Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}


