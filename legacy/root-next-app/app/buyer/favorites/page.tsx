import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listFavoriteVendors } from "../../../lib/favorites";
import { formatRupiah } from "../../data";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerFavoritesPage() {
  const viewer = await getViewerContext("/buyer/favorites");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "BUYER" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Favorit buyer" title="Masuk untuk melihat shortlist vendor yang disimpan tim Anda." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk buyer</Link></section><SiteFooter /></div></main>
    );
  }

  const favorites = await listFavoriteVendors(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={buyerTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Vendor favorit" title="Shortlist vendor yang siap dibuka kembali saat proyek bergerak cepat." text="Gunakan daftar ini untuk mempersingkat sourcing ulang ketika buyer perlu menghubungi vendor yang sudah pernah dipertimbangkan." />
          {favorites.length > 0 ? (
            <div className="results-grid">
              {favorites.map((vendor) => (
                <article className="vendor-card" key={vendor.id}>
                  <div className="vendor-topline"><span className="verified-badge">{vendor.verified ? "Verified" : "Vendor"}</span><span>{vendor.categoryName}</span></div>
                  <h3>{vendor.name}</h3>
                  <p className="vendor-meta">{vendor.city}, {vendor.province} | Mulai {vendor.startingPrice ? formatRupiah(vendor.startingPrice) : "Hubungi tim"}</p>
                  <p>{vendor.summary}</p>
                  <div className="vendor-footer">
                    <span>{vendor.rating.toFixed(1)}/5 | {vendor.reviewCount} review</span>
                    <div className="header-actions">
                      <form action="/api/favorites" method="post">
                        <input name="vendorId" type="hidden" value={vendor.id} />
                        <input name="intent" type="hidden" value="remove" />
                        <button className="button button-ghost" type="submit">Hapus</button>
                      </form>
                      <Link className="text-link" href={`/vendors/${vendor.slug}`}>Buka profil</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <article className="empty-state"><p className="eyebrow">Belum ada favorit</p><h3>Tim Anda belum menyimpan vendor.</h3><p>Simpan vendor dari marketplace untuk membangun shortlist proyek berikutnya.</p><Link className="button button-dark" href="/vendors">Jelajahi marketplace</Link></article>
          )}
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

