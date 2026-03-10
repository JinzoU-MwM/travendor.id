import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content">
      <div className="page-shell">
        <section className="section-frame empty-state">
          <p className="eyebrow">404</p>
          <h1 className="page-title">Halaman yang Anda cari tidak ditemukan.</h1>
          <p>Link mungkin sudah berubah, atau vendor yang dicari belum tersedia di katalog publik.</p>
          <div className="cta-actions">
            <Link className="button button-dark" href="/">
              Kembali ke beranda
            </Link>
            <Link className="button button-ghost" href="/vendors">
              Buka katalog vendor
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
