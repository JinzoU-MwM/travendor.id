import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../../components";
import { getViewerContext } from "../../../../lib/auth";
import { getWorkspaceInquiryThread } from "../../../../lib/workspaces";

const vendorTabs = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/profile", label: "Profil" },
  { href: "/vendor/services", label: "Layanan & Harga" },
  { href: "/vendor/verification", label: "Verifikasi" },
  { href: "/vendor/inquiries", label: "Inbox" },
];

export default async function VendorInquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewerContext(`/vendor/inquiries/${id}`);

  if (!viewer.isAuthenticated || !viewer.user) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Akses dibutuhkan" title="Masuk untuk melihat thread vendor ini." />{viewer.signInUrl ? <Link className="button button-dark" href={viewer.signInUrl}>Masuk SSO</Link> : null}</section><SiteFooter /></div></main>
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
        <WorkspaceTabs items={vendorTabs} />

        <section className="section-frame detail-hero">
          <div className="detail-copy fade-up" style={{ animationDelay: "120ms" }}>
            <div className="breadcrumbs"><Link href="/vendor/inquiries">Inbox</Link><span>/</span><span>{inquiry.subject}</span></div>
            <p className="eyebrow">Vendor thread</p>
            <h1 className="page-title">{inquiry.subject}</h1>
            <p className="hero-text">{inquiry.requirements}</p>
            <div className="chip-row"><span className="chip">{inquiry.status}</span><span className="chip">Buyer {inquiry.buyerOrganization.name}</span><span className="chip">Vendor {inquiry.vendor.name}</span></div>
          </div>
          <aside className="detail-aside fade-up" style={{ animationDelay: "180ms" }}>
            <article className="detail-card"><p className="card-label">Permintaan masuk</p><div className="trust-score"><strong>{formatDateTime(inquiry.createdAt)}</strong><span>Requester {inquiry.requester.email}</span></div></article>
          </aside>
        </section>

        <section className="detail-grid">
          <section className="section-frame detail-section">
            <SectionHeading kicker="Percakapan" title="Balas buyer dari thread yang sama agar konteks tetap utuh untuk tim Anda." />
            <div className="timeline">
              {inquiry.messages.map((message) => (
                <article className={`timeline-item ${message.authorRole === "VENDOR" ? "vendor" : "buyer"}`} key={message.id}>
                  <p className="card-label">{message.authorRole} · {message.author.email}</p>
                  <p>{message.body}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="section-frame detail-section">
            <SectionHeading kicker="Balas buyer" title="Jaga respons tetap cepat dengan update langsung dari inbox vendor." />
            <form action={`/api/inquiries/${inquiry.id}/messages`} className="stack-form" method="post">
              <label><span>Pesan baru</span><textarea className="form-textarea" name="body" rows={5} placeholder="Sampaikan ketersediaan, estimasi harga, atau pertanyaan klarifikasi." /></label>
              <button className="button button-dark" type="submit">Kirim balasan</button>
            </form>
          </section>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

