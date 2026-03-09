import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header section-frame fade-up" style={{ animationDelay: "80ms" }}>
      <Link className="brand" href="/">
        <span className="brand-mark">TV</span>
        <span>
          Travendor
          <small>Marketplace vendor wisata terpercaya</small>
        </span>
      </Link>

      <nav aria-label="Navigasi utama" className="site-nav">
        <Link href="/#kategori">Kategori</Link>
        <Link href="/vendors">Katalog Vendor</Link>
        <Link href="/dashboard">Dashboard MVP</Link>
        <Link href="/#faq">FAQ</Link>
      </nav>

      <div className="header-actions">
        <Link className="text-link" href="/dashboard">
          Lihat Flow Produk
        </Link>
        <Link className="button button-dark" href="/vendors">
          Jelajahi Vendor
        </Link>
      </div>
    </header>
  );
}

type SectionHeadingProps = {
  kicker: string;
  title: string;
  text?: string;
};

export function SectionHeading({ kicker, title, text }: SectionHeadingProps) {
  return (
    <div className="section-heading fade-up" style={{ animationDelay: "80ms" }}>
      <p className="eyebrow">{kicker}</p>
      <h2>{title}</h2>
      {text ? <p className="section-copy">{text}</p> : null}
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p className="footer-brand">Travendor</p>
        <p>Marketplace B2B untuk buyer travel, vendor terkurasi, inquiry terarah, dan trust layer yang jelas.</p>
      </div>
      <div className="footer-links" aria-label="Akses cepat">
        <Link href="/vendors">Katalog vendor</Link>
        <Link href="/dashboard">Dashboard MVP</Link>
        <Link href="mailto:hello@travendor.id">hello@travendor.id</Link>
      </div>
    </footer>
  );
}
