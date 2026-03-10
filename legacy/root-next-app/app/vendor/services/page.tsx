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

export default async function VendorServicesPage() {
  const viewer = await getViewerContext("/vendor/services");

  if (!viewer.isAuthenticated || !viewer.user || (viewer.role !== "VENDOR" && viewer.role !== "ADMIN")) {
    return (
      <main id="main-content"><div className="page-shell"><SiteHeader /><section className="section-frame detail-section"><SectionHeading kicker="Layanan vendor" title="Masuk untuk mengelola layanan, galeri, dan harga mulai." /> <Link className="button button-dark" href={viewer.signInUrl ?? "/sign-in"}>Masuk vendor</Link></section><SiteFooter /></div></main>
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
          <SectionHeading kicker="Layanan & harga" title="Jelaskan ruang lingkup layanan agar buyer lebih cepat menilai kecocokan vendor." />
          {vendor ? (
            <form action="/api/vendor/profile" className="stack-form" method="post">
              <input name="name" type="hidden" value={vendor.name} />
              <input name="categorySlug" type="hidden" value={vendor.categorySlug} />
              <input name="categoryName" type="hidden" value={vendor.categoryName} />
              <input name="city" type="hidden" value={vendor.city} />
              <input name="province" type="hidden" value={vendor.province} />
              <input name="summary" type="hidden" value={vendor.profile?.summary ?? ""} />
              <input name="description" type="hidden" value={vendor.profile?.description ?? ""} />
              <input name="highlightsText" type="hidden" value={vendor.profile?.highlights?.join("\n") ?? ""} />
              <div className="results-grid compact-grid">
                <div className="input-group">
                  <input defaultValue={vendor.startingPrice ?? ""} name="startingPrice" placeholder=" " type="number" />
                  <label>Harga mulai</label>
                </div>
                <div className="input-group">
                  <input defaultValue={vendor.responseTime ?? ""} name="responseTime" placeholder=" " type="text" />
                  <label>Waktu respons</label>
                </div>
                <div className="input-group">
                  <input defaultValue={vendor.capacity ?? ""} name="capacity" placeholder=" " type="text" />
                  <label>Kapasitas</label>
                </div>
                <div className="input-group">
                  <input defaultValue={vendor.whatsappNumber ?? ""} name="whatsappNumber" placeholder=" " type="text" />
                  <label>WhatsApp bisnis</label>
                </div>
              </div>
              <div className="input-group">
                <textarea className="form-textarea" defaultValue={vendor.profile?.services?.join("\n") ?? ""} name="servicesText" placeholder=" " rows={5} />
                <label>Layanan (pisahkan dengan enter atau koma)</label>
              </div>
              <div className="input-group">
                <textarea className="form-textarea" defaultValue={Array.isArray(vendor.profile?.gallery) ? vendor.profile.gallery.map((item: any) => item && typeof item === "object" ? `${item.label ?? "Galeri"} | ${item.tone ?? "sunset"}` : "").filter(Boolean).join("\n") : ""} name="galleryText" placeholder=" " rows={5} />
                <label>Galeri (format: Judul | tone)</label>
              </div>
              <button className="button button-dark" type="submit">Simpan layanan & harga</button>
            </form>
          ) : <p>Profil vendor belum tersedia.</p>}
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}

