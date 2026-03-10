import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getAdminWorkspaceOverview } from "../../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminReviewsPage() {
  const viewer = await getViewerContext("/admin/reviews");

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Moderasi review" title="Masuk sebagai admin untuk meninjau ulasan buyer." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const overview = await getAdminWorkspaceOverview(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Review moderation" title="Pastikan ulasan buyer layak tampil di profil vendor publik." />
          <div className="results-grid">
            {(overview?.reviewQueue ?? []).map((review) => (
              <article className="review-card" key={review.id}>
                <p className="card-label">{review.vendor.name}</p>
                <h3>{review.authorName}</h3>
                <p>{review.comment}</p>
                <p className="supporting-copy">{formatDateTime(review.createdAt)}</p>
                <div className="inline-forms">
                  <form action={`/api/admin/reviews/${review.id}/moderate`} method="post"><input name="status" type="hidden" value="PUBLISHED" /><button className="button button-dark" type="submit">Publish</button></form>
                  <form action={`/api/admin/reviews/${review.id}/moderate`} method="post"><input name="status" type="hidden" value="HIDDEN" /><button className="button button-ghost" type="submit">Hide</button></form>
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

