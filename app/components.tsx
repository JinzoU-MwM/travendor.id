import Link from "next/link";
import { getViewerContext, performSignOut } from "../lib/auth";
import { getWorkspacePathForRole } from "../lib/workspaces";

const primaryNavigation = [
  { href: "/vendors", label: "Marketplace" },
  { href: "/buyer", label: "Buyer Workspace" },
  { href: "/vendor", label: "Vendor Workspace" },
  { href: "/admin", label: "Admin Panel" },
  { href: "/access", label: "Akses & SSO" },
];

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`site-header section-frame fade-up${scrolled ? " scrolled" : ""}`} style={{ animationDelay: "80ms" }}>
      <Link className="brand" href="/">
        <span className="brand-mark">TV</span>
        <span>
          Travendor
          <small>Marketplace B2B vendor wisata untuk tim travel dan event</small>
        </span>
      </Link>

      <nav aria-label="Navigasi utama" className="site-nav">
        {primaryNavigation.map((item) => (
          <Link href={item.href} key={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="header-actions">
        <Link className="text-link" href="/access">
          Pelajari akses organisasi
        </Link>
        <Link className="button button-dark" href="/sign-in">
          Masuk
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

export function WorkspaceTabs({ items }: { items: Array<{ href: string; label: string }> }) {
  return (
    <div className="workspace-tabs fade-up" style={{ animationDelay: "110ms" }}>
      {items.map((item) => (
        <Link className="workspace-tab" href={item.href} key={item.href}>
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <p className="footer-brand">Travendor</p>
        <p>Temukan vendor wisata terpercaya, kirim inquiry lebih cepat, dan kelola tindak lanjut buyer, vendor, serta admin dalam satu alur kerja yang rapi.</p>
      </div>
      <div className="footer-links" aria-label="Akses cepat">
        <Link href="/vendors">Marketplace</Link>
        <Link href="/buyer">Buyer Workspace</Link>
        <Link href="/vendor">Vendor Workspace</Link>
        <Link href="/admin">Admin Panel</Link>
        <Link href="/api/health">Health check</Link>
      </div>
    </footer>
  );
}

