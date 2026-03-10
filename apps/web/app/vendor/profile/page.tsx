import Link from "next/link";
import { SiteFooter, SiteHeader, SectionHeading, WorkspaceTabs } from "../../components";
import { getViewerContext } from "../../../lib/auth";
import { getVendorWorkspaceOverview } from "../../../lib/workspaces";

const vendorTabs = [
  { href: "/vendor", label: "Overview" },
  { href: "/vendor/profile", label: "Profil" },
  { href: "/vendor/services", label: "Layanan & Harga" },
  { href: "/vendor/verification", label: "Verifikasi" },
  { href: "/vendor/inquiries", label: "Inbox" },
];

export default async function VendorProfilePage() {
  const viewer = await getViewerContext("/vendor/profile");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "VENDOR" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Profil vendor" title="Masuk untuk memperbarui profil usaha Anda." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk vendor</Link></section><SiteFooter /></div></main>
    );
  }

  const overview = await getVendorWorkspaceOverview(viewer);
  const vendor = overview?.vendor;

  return (
    <main id="main-content">
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <div className="grain" />
        <SiteHeader />
        <WorkspaceTabs items={vendorTabs} />

        <section className="section-frame detail-section">
          <SectionHeading kicker="Profil usaha" title="Pastikan profil publik menjelaskan kekuatan operasional vendor dengan jelas." />
          {vendor ? (
            <form action="/api/vendor/profile" className="stack-form" method="post">
              <label><span>Nama usaha</span><input defaultValue={vendor.name} name="name" type="text" /></label>
              <div className="results-grid compact-grid">
                <label><span>Kategori slug</span><input defaultValue={vendor.categorySlug} name="categorySlug" type="text" /></label>
                <label><span>Nama kategori</span><input defaultValue={vendor.categoryName} name="categoryName" type="text" /></label>
                <label><span>Kota</span><input defaultValue={vendor.city} name="city" type="text" /></label>
                <label><span>Provinsi</span><input defaultValue={vendor.province} name="province" type="text" /></label>
              </div>
              <label><span>Ringkasan singkat</span><input defaultValue={vendor.profile?.summary ?? ""} name="summary" type="text" /></label>
              <label><span>Deskripsi bisnis</span><textarea className="form-textarea" defaultValue={vendor.profile?.description ?? ""} name="description" rows={6} /></label>
              <label><span>Keunggulan (pisahkan dengan enter atau koma)</span><textarea className="form-textarea" defaultValue={vendor.profile?.highlights?.join("\n") ?? ""} name="highlightsText" rows={4} /></label>
              <button className="button button-dark" type="submit">Simpan profil</button>
            </form>
          ) : <p>Profil vendor belum tersedia.</p>}
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

