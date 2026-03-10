import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getInquiryPathForRole, listRoleScopedInquiries } from "../../../lib/workspaces";

const vendorTabs = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/profile", label: "Profil" },
  { href: "/vendor/services", label: "Layanan & Harga" },
  { href: "/vendor/verification", label: "Verifikasi" },
  { href: "/vendor/inquiries", label: "Inbox" },
];

export default async function VendorInquiriesPage() {
  const viewer = await getViewerContext("/vendor/inquiries");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "VENDOR" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Inbox vendor" title="Masuk untuk melihat inquiry yang masuk ke organisasi vendor Anda." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk vendor</Link></section><SiteFooter /></div></main>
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
        <WorkspaceTabs items={vendorTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Inbox vendor" title="Peluang buyer yang membutuhkan respons dari tim Anda." />
          <div className="results-grid">
            {inquiries.map((item) => (
              <article className="vendor-card" key={item.id}>
                <div className="vendor-topline"><span className="verified-badge">{item.status}</span><span>{item.buyerOrganizationName}</span></div>
                <h3>{item.subject}</h3>
                <p>{item.lastMessage}</p>
                <div className="vendor-footer"><span>{formatDateTime(item.updatedAt)}</span><Link className="text-link" href={getInquiryPathForRole(viewer.role, item.id)}>Buka thread</Link></div>
              </article>
            ))}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

