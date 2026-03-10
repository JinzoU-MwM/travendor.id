import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { listAdminCategories } from "../../../lib/categories";

const adminTabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/verifications", label: "Verifikasi" },
  { href: "/admin/reviews", label: "Review" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/inquiries", label: "Inquiry" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/content", label: "Konten" },
];

export default async function AdminCategoriesPage({ searchParams }: { searchParams?: Promise<{ category?: string; error?: string }> }) {
  const viewer = await getViewerContext("/admin/categories");
  const params = searchParams ? await searchParams : {};

  if (!viewer.isAuthenticated || viewer.role !== "ADMIN") {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Kategori" title="Masuk sebagai admin untuk mengelola kategori marketplace." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk admin</Link></section><SiteFooter /></div></main>
    );
  }

  const categories = await listAdminCategories();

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
            <SectionHeading kicker="Tambah kategori" title="Tambahkan atau aktifkan kategori baru ketika cakupan marketplace berkembang." />
            {params.error ? <p className="supporting-copy">{params.error}</p> : null}
            {params.category ? <p className="supporting-copy">Perubahan kategori telah disimpan.</p> : null}
            <form action="/api/admin/categories" className="stack-form" method="post">
              <div className="input-group">
                <input name="slug" placeholder=" " type="text" />
                <label>Slug</label>
              </div>
              <div className="input-group">
                <input name="name" placeholder=" " type="text" />
                <label>Nama kategori</label>
              </div>
              <div className="input-group">
                <textarea className="form-textarea" name="description" placeholder=" " rows={4} />
                <label>Deskripsi</label>
              </div>
              <div className="input-group">
                <input name="icon" placeholder=" " type="text" />
                <label>Icon (opsional)</label>
              </div>
              <div className="input-group">
                <input defaultValue="0" name="sortOrder" placeholder=" " type="number" />
                <label>Urutan</label>
              </div>
              <label className="checkbox-row"><input defaultChecked name="isActive" type="checkbox" value="true" />Aktif di marketplace</label>
              <button className="button button-dark" type="submit">Simpan kategori</button>
            </form>
          </aside>

          <div className="results-content">
            <div className="results-header"><div><p className="eyebrow">Kategori marketplace</p><h2>Struktur kategori yang dipakai buyer saat mencari vendor</h2></div></div>
            <div className="results-grid">
              {categories.map((category) => (
                <article className="note-card" key={category.id}>
                  <p className="card-label">{category.slug}</p>
                  <h3>{category.name}</h3>
                  <p>{category.description ?? "Tidak ada deskripsi"}</p>
                  <p className="supporting-copy">{category.vendorCount} vendor | {category.isActive ? "Aktif" : "Nonaktif"}</p>
                  <form action={`/api/admin/categories/${category.id}`} className="stack-form top-gap" method="post">
                    <input name="slug" type="hidden" value={category.slug} />
                    <div className="input-group">
                      <input defaultValue={category.name} name="name" placeholder=" " type="text" />
                      <label>Nama kategori</label>
                    </div>
                    <div className="input-group">
                      <textarea className="form-textarea" defaultValue={category.description ?? ""} name="description" placeholder=" " rows={3} />
                      <label>Deskripsi</label>
                    </div>
                    <div className="results-grid compact-grid">
                      <div className="input-group">
                        <input defaultValue={category.icon ?? ""} name="icon" placeholder=" " type="text" />
                        <label>Icon</label>
                      </div>
                      <div className="input-group">
                        <input defaultValue={category.sortOrder} name="sortOrder" placeholder=" " type="number" />
                        <label>Urutan</label>
                      </div>
                    </div>
                    <label className="checkbox-row"><input defaultChecked={category.isActive} name="isActive" type="checkbox" value="true" />Tampilkan di marketplace</label>
                    <button className="button button-ghost" type="submit">Perbarui kategori</button>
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
