import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listAuditFeed } from "../../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminAuditPage() {
  const viewer = await getViewerContext("/admin/audit");

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Audit" title="Masuk sebagai admin untuk melihat jejak perubahan platform." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const logs = await listAuditFeed(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Audit trail" title="Jejak keputusan dan perubahan yang perlu dapat dipertanggungjawabkan." />
          <div className="timeline">
            {logs.map((log) => (
              <article className="timeline-item vendor" key={log.id}><p className="card-label">{log.action}</p><h3>{log.targetType}</h3><p>{log.targetId}</p><p className="supporting-copy">{formatDateTime(log.createdAt)}</p></article>
            ))}
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

