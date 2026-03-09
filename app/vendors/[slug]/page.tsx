import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader, SectionHeading } from "../../components";
import { buildWhatsAppLink, formatRupiah, getRelatedVendors, getVendorBySlug, vendors } from "../../data";

type VendorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return vendors.map((vendor) => ({ slug: vendor.slug }));
}

export async function generateMetadata({ params }: VendorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const vendor = getVendorBySlug(slug);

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
  const vendor = getVendorBySlug(slug);

  if (!vendor) {
    notFound();
  }

  const relatedVendors = getRelatedVendors(vendor.slug, vendor.categorySlug);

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
              <Link href="/vendors">Vendor</Link>
              <span>/</span>
              <span>{vendor.name}</span>
            </div>

            <p className="eyebrow">{vendor.categoryName}</p>
            <h1 className="page-title">{vendor.name}</h1>
            <p className="hero-text">{vendor.description}</p>

            <div className="chip-row" aria-label="Status vendor">
              <span className="chip">
                {vendor.city}, {vendor.province}
              </span>
              <span className="chip">{vendor.capacity}</span>
              <span className="chip">Respons {vendor.responseTime}</span>
              <span className="chip">{vendor.reviewCount} review</span>
            </div>

            <div className="hero-actions">
              <Link className="button button-dark" href="mailto:hello@travendor.id?subject=Inquiry%20Travendor">
                Kirim Permintaan Penawaran
              </Link>
              <Link className="button button-ghost" href={buildWhatsAppLink(vendor.name, vendor.waNumber)}>
                Lanjut via WhatsApp
              </Link>
            </div>
          </div>

          <aside className="detail-aside fade-up" style={{ animationDelay: "180ms" }}>
            <article className="detail-card">
              <p className="card-label">Trust score</p>
              <div className="trust-score">
                <strong>{vendor.rating.toFixed(1)}</strong>
                <span>{vendor.verified ? "Verified by admin" : "Menunggu verifikasi admin"}</span>
              </div>
              <p>Harga mulai {formatRupiah(vendor.startingPrice)} dan bukti sosial ditampilkan agar buyer bisa menilai lebih cepat.</p>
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
              title="Buyer melihat konteks visual sebelum menghubungi vendor."
              text="Panel visual ini merepresentasikan foto armada, venue, atau setup yang akan tampil di profil vendor."
            />
            <div className="gallery-grid">
              {vendor.gallery.map((item, index) => (
                <article
                  className={`gallery-card tone-${item.tone} fade-up`}
                  key={item.label}
                  style={{ animationDelay: `${120 + index * 60}ms` }}
                >
                  <span className="card-label">Preview</span>
                  <h3>{item.label}</h3>
                </article>
              ))}
            </div>
          </section>

          <section className="section-frame detail-section">
            <SectionHeading
              kicker="Kenapa buyer memilih vendor ini"
              title="Sorotan kualitas yang seharusnya muncul di halaman detail."
            />
            <div className="detail-columns">
              <ul className="detail-list strong-list">
                {vendor.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <article className="note-card">
                <p className="card-label">Inquiry context</p>
                <h3>Lead masuk selalu terkait kebutuhan nyata buyer.</h3>
                <p>
                  Setelah inquiry terkirim, buyer dapat berpindah ke chat in-app atau WhatsApp sambil menjaga
                  riwayat komunikasi tetap tercatat.
                </p>
              </article>
            </div>
          </section>

          <section className="section-frame detail-section">
            <SectionHeading
              kicker="Preview chat in-app"
              title="Percakapan terhubung langsung ke inquiry."
              text="Ini menggambarkan bagaimana buyer dan vendor bisa menegosiasikan kebutuhan tanpa keluar dari platform."
            />
            <div className="timeline">
              {vendor.recentChat.map((message, index) => (
                <article
                  className={`timeline-item ${message.sender} fade-up`}
                  key={`${message.time}-${index}`}
                  style={{ animationDelay: `${120 + index * 60}ms` }}
                >
                  <p className="card-label">
                    {message.sender === "buyer" ? "Buyer" : "Vendor"} - {message.time}
                  </p>
                  <p>{message.content}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="section-frame detail-section">
            <SectionHeading
              kicker="Review & rating"
              title="Ulasan buyer meningkatkan trust dan membantu keputusan vendor shortlist."
            />
            <div className="review-grid">
              {vendor.reviews.map((review, index) => (
                <article className="review-card fade-up" key={review.author} style={{ animationDelay: `${120 + index * 60}ms` }}>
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
              <SectionHeading
                kicker="Alternatif terkait"
                title="Buyer bisa membandingkan vendor serupa sebelum mengambil keputusan."
              />
              <div className="results-grid">
                {relatedVendors.map((item, index) => (
                  <article className="vendor-card fade-up" key={item.slug} style={{ animationDelay: `${120 + index * 60}ms` }}>
                    <div className="vendor-topline">
                      <span className="verified-badge">{item.verified ? "Verified" : "Pending verification"}</span>
                      <span>{item.categoryName}</span>
                    </div>
                    <h3>{item.name}</h3>
                    <p className="vendor-meta">
                      {item.city} | Mulai {formatRupiah(item.startingPrice)}
                    </p>
                    <p>{item.summary}</p>
                    <div className="vendor-footer">
                      <strong>{item.rating.toFixed(1)}/5</strong>
                      <Link className="text-link" href={`/vendors/${item.slug}`}>
                        Detail vendor
                      </Link>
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
