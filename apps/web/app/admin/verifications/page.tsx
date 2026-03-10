import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listVerificationQueue } from "../../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminVerificationsPage() {
  const viewer = await getViewerContext("/admin/verifications");

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Verifikasi admin" title="Masuk sebagai admin untuk memutuskan antrian verifikasi vendor." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const items = await listVerificationQueue(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Queue verifikasi" title="Tentukan vendor mana yang siap mendapat badge verified dan tayang publik." />
          <div className="results-grid">
            {items.map((item) => (
              <article className="vendor-card" key={item.id}>
                <div className="vendor-topline"><span className="verified-badge">{item.status}</span><span>{item.vendor.categoryName}</span></div>
                <h3>{item.vendor.name}</h3>
                <p>{item.vendor.city}, {item.vendor.province}</p>
                <p className="supporting-copy">Diajukan {formatDateTime(item.submittedAt)}</p>
                <div className="inline-forms">
                  <form action={`/api/admin/verifications/${item.id}/approve`} method="post"><button className="button button-dark" type="submit">Approve</button></form>
                  <form action={`/api/admin/verifications/${item.id}/reject`} method="post"><input name="rejectionReason" placeholder="Alasan perlu dilengkapi" type="text" /><button className="button button-ghost" type="submit">Reject</button></form>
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

