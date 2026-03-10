import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../../components";
import { getViewerContext } from "../../../../lib/auth";
import { getWorkspaceInquiryThread } from "../../../../lib/workspaces";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerInquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewerContext(`/buyer/inquiries/${id}`);

  if (!viewer.isAuthenticated || !viewer.user) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Akses dibutuhkan" title="Masuk untuk melihat thread buyer ini." />{viewer.signInUrl ? <Link className="button button-dark" href={viewer.signInUrl}>Masuk SSO</Link> : null}</section><SiteFooter /></div></main>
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
        <WorkspaceTabs items={buyerTabs} />

        <section className="section-frame detail-hero">
          <div className="detail-copy fade-up" style={{ animationDelay: "120ms" }}>
            <div className="breadcrumbs"><Link href="/buyer/inquiries">Inquiry</Link><span>/</span><span>{inquiry.subject}</span></div>
            <p className="eyebrow">Buyer thread</p>
            <h1 className="page-title">{inquiry.subject}</h1>
            <p className="hero-text">{inquiry.requirements}</p>
            <div className="chip-row"><span className="chip">{inquiry.status}</span><span className="chip">Vendor {inquiry.vendor.name}</span><span className="chip">{inquiry.buyerOrganization.name}</span></div>
          </div>
          <aside className="detail-aside fade-up" style={{ animationDelay: "180ms" }}>
            <article className="detail-card"><p className="card-label">Aktivitas terakhir</p><div className="trust-score"><strong>{formatDateTime(inquiry.updatedAt)}</strong><span>Requester {inquiry.requester.email}</span></div></article>
          </aside>
        </section>

        <section className="detail-grid">
          <section className="section-frame detail-section">
            <SectionHeading kicker="Riwayat percakapan" title="Lanjutkan diskusi dengan vendor langsung dari thread platform." />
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
            <SectionHeading kicker="Balas vendor" title="Tambahkan pesan baru tanpa kehilangan konteks brief awal." />
            <form action={`/api/inquiries/${inquiry.id}/messages`} className="stack-form" method="post">
              <label><span>Pesan</span><textarea className="form-textarea" name="body" rows={5} placeholder="Tambahkan klarifikasi kebutuhan, tanggal, atau detail layanan." /></label>
              <button className="button button-dark" type="submit">Kirim pesan</button>
            </form>
          </section>

          <section className="section-frame detail-section">
            <SectionHeading kicker="Handoff" title="Lanjutkan ke WhatsApp bila tim Anda membutuhkan channel eksternal." />
            <form action={`/api/inquiries/${inquiry.id}/handoffs/whatsapp`} className="stack-form" method="post">
              <label><span>Nomor tujuan (opsional)</span><input name="destination" placeholder="62812xxxx" type="text" /></label>
              <button className="button button-ghost" type="submit">Catat handoff WhatsApp</button>
            </form>
            <div className="timeline compact-timeline">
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

