import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../../components";
import { getViewerContext } from "../../../../lib/auth";
import { getWorkspaceInquiryThread } from "../../../../lib/workspaces";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminInquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewerContext(`/admin/inquiries/${id}`);

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Thread inquiry" title="Masuk sebagai admin untuk membuka thread lintas organisasi." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const inquiry = await getWorkspaceInquiryThread(viewer, id);
  if (!inquiry) {
    notFound();
  }

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="section-frame detail-hero">
          <div className="detail-copy fade-up" style={{ animationDelay: "120ms" }}>
            <div className="breadcrumbs"><Link href="/admin/inquiries">Inquiry</Link><span>/</span><span>{inquiry.subject}</span></div>
            <p className="eyebrow">Admin oversight</p>
            <h1 className="page-title">{inquiry.subject}</h1>
            <p className="hero-text">{inquiry.requirements}</p>
            <div className="chip-row"><span className="chip">{inquiry.status}</span><span className="chip">Buyer {inquiry.buyerOrganization.name}</span><span className="chip">Vendor {inquiry.vendor.name}</span></div>
          </div>
          <aside className="detail-aside fade-up" style={{ animationDelay: "180ms" }}>
            <article className="detail-card"><p className="card-label">Admin monitor</p><div className="trust-score"><strong>{formatDateTime(inquiry.updatedAt)}</strong><span>Requester {inquiry.requester.email}</span></div></article>
          </aside>
        </section>

        <section className="detail-grid">
          <section className="section-frame detail-section">
            <SectionHeading kicker="Percakapan" title="Lihat konteks thread untuk memahami kualitas penanganan inquiry." />
            <div className="timeline">
              {inquiry.messages.map((message) => (
                <article className={`timeline-item ${message.authorRole === "VENDOR" ? "vendor" : "buyer"}`} key={message.id}><p className="card-label">{message.authorRole} · {message.author.email}</p><p>{message.body}</p></article>
              ))}
            </div>
          </section>
          <section className="section-frame detail-section">
            <SectionHeading kicker="Jejak handoff" title="Pantau perpindahan channel ketika buyer dan vendor melanjutkan percakapan di luar platform." />
            <div className="timeline">
              {inquiry.handoffs.map((handoff) => (
                <article className="timeline-item vendor" key={handoff.id}><p className="card-label">{handoff.channel} · {handoff.status}</p><p>{handoff.destination}</p></article>
              ))}
            </div>
          </section>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

