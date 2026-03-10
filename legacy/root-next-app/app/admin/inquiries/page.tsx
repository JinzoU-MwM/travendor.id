import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getInquiryPathForRole, listRoleScopedInquiries } from "../../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminInquiriesPage() {
  const viewer = await getViewerContext("/admin/inquiries");

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Inquiry admin" title="Masuk sebagai admin untuk memantau thread lintas buyer dan vendor." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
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
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Oversight inquiry" title="Pantau thread yang memerlukan perhatian platform atau eskalasi operasional." />
          <div className="results-grid">
            {inquiries.map((item) => (
              <article className="vendor-card" key={item.id}>
                <div className="vendor-topline"><span className="verified-badge">{item.status}</span><span>{item.vendorName}</span></div>
                <h3>{item.subject}</h3>
                <p>{item.buyerOrganizationName}</p>
                <p className="supporting-copy">{item.lastMessage}</p>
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

