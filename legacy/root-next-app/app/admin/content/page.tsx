import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listContentEntries } from "../../../lib/workspaces";
import { testimonials, faqItems, workflows } from "../../data";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminContentPage({ searchParams }: { searchParams?: Promise<{ content?: string; error?: string }> }) {
  const viewer = await getViewerContext("/admin/content");
  const params = searchParams ? await searchParams : {};

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Konten" title="Masuk sebagai admin untuk mengelola narasi publik marketplace." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const entries = await listContentEntries(viewer);

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={adminTabs} />

        <section className="results-layout">
          <aside className="section-frame filter-panel">
            <SectionHeading kicker="Tambah content entry" title="Simpan heading, ringkasan, atau payload JSON yang akan dipakai tim platform." />
            {params.error ? <p className="supporting-copy">{params.error}</p> : null}
            {params.content ? <p className="supporting-copy">Perubahan konten telah disimpan.</p> : null}
            <form action="/api/admin/content" className="stack-form" method="post">
              <div className="input-group">
                <input name="key" placeholder="homepage.hero" type="text" />
                <label>Key</label>
              </div>
              <div className="input-group">
                <input name="title" placeholder=" " type="text" />
                <label>Judul</label>
              </div>
              <div className="input-group">
                <textarea className="form-textarea" name="summary" placeholder=" " rows={3} />
                <label>Ringkasan</label>
              </div>
              <div className="input-group">
                <textarea className="form-textarea" name="bodyText" placeholder='{"cta":"Jelajahi marketplace"}' rows={6} />
                <label>Body JSON / teks (opsional)</label>
              </div>
              <div className="input-group">
                <input defaultValue="LIVE" name="status" placeholder=" " type="text" />
                <label>Status</label>
              </div>
              <button className="button button-dark" type="submit">Simpan content entry</button>
            </form>
          </aside>

          <div className="results-content">
            <div className="results-header"><div><p className="eyebrow">Konten publik</p><h2>Entry yang dapat mengarahkan narasi marketplace dan support pages</h2></div></div>
            <div className="results-grid">
              <article className="note-card"><p className="card-label">Homepage</p><h3>{workflows.length} blok operasional inti</h3><p>Menjelaskan alur buyer, vendor, dan admin dengan bahasa yang siap dipahami pasar.</p></article>
              <article className="note-card"><p className="card-label">Testimoni</p><h3>{testimonials.length} kutipan aktif</h3><p>Menjaga halaman publik tetap terasa kredibel dan relevan bagi pengunjung baru.</p></article>
              <article className="note-card"><p className="card-label">FAQ</p><h3>{faqItems.length} pertanyaan kunci</h3><p>Membantu buyer dan vendor memahami alur akses, inquiry, dan trust layer.</p></article>
              <article className="note-card"><p className="card-label">Entry database</p><h3>{entries.length}</h3><p>Entry ini bisa dipakai tim platform untuk mengelola heading, summary, dan payload konten berikutnya.</p></article>
            </div>
            <div className="results-grid top-gap">
              {entries.map((entry) => (
                <article className="note-card" key={entry.id}>
                  <p className="card-label">{entry.key}</p>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary ?? "Tidak ada ringkasan"}</p>
                  <form action={`/api/admin/content/${entry.id}`} className="stack-form top-gap" method="post">
                    <input name="key" type="hidden" value={entry.key} />
                    <div className="input-group">
                      <input defaultValue={entry.title} name="title" placeholder=" " type="text" />
                      <label>Judul</label>
                    </div>
                    <div className="input-group">
                      <textarea className="form-textarea" defaultValue={entry.summary ?? ""} name="summary" placeholder=" " rows={3} />
                      <label>Ringkasan</label>
                    </div>
                    <div className="input-group">
                      <textarea className="form-textarea" defaultValue={entry.body ? JSON.stringify(entry.body, null, 2) : ""} name="bodyText" placeholder=" " rows={6} />
                      <label>Body JSON / teks</label>
                    </div>
                    <div className="input-group">
                      <input defaultValue={entry.status} name="status" placeholder=" " type="text" />
                      <label>Status</label>
                    </div>
                    <button className="button button-ghost" type="submit">Perbarui entry</button>
                  </form>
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
