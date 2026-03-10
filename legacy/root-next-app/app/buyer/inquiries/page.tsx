import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getInquiryPathForRole, listRoleScopedInquiries } from "../../../lib/workspaces";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerInquiriesPage() {
  const viewer = await getViewerContext("/buyer/inquiries");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "BUYER" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Inquiry buyer" title="Masuk untuk melihat riwayat inquiry organisasi Anda." /><Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk buyer</Link></section><SiteFooter /></div></main>
    );
  }

  const inquiries = await listRoleScopedInquiries(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={buyerTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Inquiry buyer" title="Pantau semua percakapan vendor yang sedang berjalan." text="Setiap thread menyimpan brief awal, balasan vendor, dan jejak handoff bila percakapan berpindah kanal." />
          <div className="results-grid">
            {inquiries.map((item) => (
              <article className="vendor-card" key={item.id}>
                <div className="vendor-topline"><span className="verified-badge">{item.status}</span><span>{item.vendorName}</span></div>
                <h3>{item.subject}</h3>
                <p>{item.lastMessage}</p>
                <div className="vendor-footer">
                  <span>{formatDateTime(item.updatedAt)}</span>
                  <Link className="text-link" href={getInquiryPathForRole(viewer.role, item.id)}>Buka thread</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

