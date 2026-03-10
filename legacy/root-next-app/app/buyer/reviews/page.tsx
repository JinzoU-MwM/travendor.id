import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs, formatDateTime } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listBuyerReviews } from "../../../lib/reviews";
import Link from "next/link";

const buyerTabs = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/inquiries", label: "Inquiry" },
  { href: "/buyer/favorites", label: "Favorit" },
  { href: "/buyer/reviews", label: "Review" },
  { href: "/buyer/account", label: "Akun" },
];

export default async function BuyerReviewsPage() {
  const viewer = await getViewerContext("/buyer/reviews");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "BUYER" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Review buyer" title="Masuk untuk mengirim dan memantau ulasan vendor." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk buyer</Link></section><SiteFooter /></div></main>
    );
  }

  const reviews = await listBuyerReviews(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={buyerTabs} />

        <section className="results-layout">
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Siap diberi review" title="Berikan ulasan untuk interaksi vendor yang sudah selesai ditinjau tim Anda." />
            <div className="dashboard-list">
              {reviews.opportunities.length > 0 ? reviews.opportunities.map((item) => (
                <article className="flow-item" key={item.inquiryId}>
                  <span>RV</span>
                  <div>
                    <h3>{item.vendorName}</h3>
                    <p>{item.subject}</p>
                    <form action="/api/reviews" className="stack-form top-gap" method="post">
                      <input name="vendorId" type="hidden" value={item.vendorId} />
                      <input name="inquiryId" type="hidden" value={item.inquiryId} />
                      <div className="input-group">
                        <input max="5" min="1" name="rating" placeholder=" " type="number" />
                        <label>Rating (1-5)</label>
                      </div>
                      <div className="input-group">
                        <textarea className="form-textarea" name="comment" placeholder="Bagikan pengalaman kerja sama, kualitas respons, atau kecocokan layanan." rows={4} />
                        <label>Ulasan</label>
                      </div>
                      <button className="button button-dark" type="submit">Kirim review</button>
                    </form>
                  </div>
                </article>
              )) : <p className="supporting-copy">Belum ada inquiry yang siap diberi review.</p>}
            </div>
          </aside>

          <div className="results-content">
            <div className="results-header"><div><p className="eyebrow">Riwayat review</p><h2>Ulasan yang pernah dikirim buyer</h2></div></div>
            <div className="results-grid">
              {reviews.history.map((review) => (
                <article className="review-card" key={review.id}>
                  <p className="card-label">{review.vendorName}</p>
                  <h3>{review.rating.toFixed(1)} / 5.0</h3>
                  <p>{review.comment}</p>
                  <p className="supporting-copy">{review.status} · {formatDateTime(review.createdAt)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

