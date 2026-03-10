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
              <label><span>Key</span><input name="key" placeholder="homepage.hero" type="text" /></label>
              <label><span>Judul</span><input name="title" type="text" /></label>
              <label><span>Ringkasan</span><textarea className="form-textarea" name="summary" rows={3} /></label>
              <label><span>Body JSON / teks (opsional)</span><textarea className="form-textarea" name="bodyText" rows={6} placeholder='{"cta":"Jelajahi marketplace"}' /></label>
              <label><span>Status</span><input defaultValue="LIVE" name="status" type="text" /></label>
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
                    <label><span>Judul</span><input defaultValue={entry.title} name="title" type="text" /></label>
                    <label><span>Ringkasan</span><textarea className="form-textarea" defaultValue={entry.summary ?? ""} name="summary" rows={3} /></label>
                    <label><span>Body JSON / teks</span><textarea className="form-textarea" defaultValue={entry.body ? JSON.stringify(entry.body, null, 2) : ""} name="bodyText" rows={6} /></label>
                    <label><span>Status</span><input defaultValue={entry.status} name="status" type="text" /></label>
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
