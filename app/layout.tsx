import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://travendor.id"),
  title: {
    default: "Travendor | Marketplace Vendor Wisata Terverifikasi",
    template: "%s | Travendor",
  },
  description:
    "Travendor menghubungkan perusahaan travel dengan vendor wisata terkurasi melalui pencarian cepat, inquiry terarah, dan chat in-app real-time.",
  keywords: [
    "travendor",
    "vendor wisata",
    "marketplace travel",
    "vendor event",
    "vendor pariwisata Indonesia",
    "travel supplier marketplace",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Travendor",
    description:
      "Marketplace B2B untuk buyer travel dan vendor wisata terkurasi dengan verifikasi admin, review, inquiry, dan chat in-app.",
    url: "https://travendor.id",
    siteName: "Travendor",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travendor",
    description:
      "Cari vendor wisata terpercaya, kirim inquiry lebih cepat, dan bangun trust dengan verifikasi admin serta review buyer.",
  },
  category: "travel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        <a className="skip-link" href="#main-content">
          Langsung ke konten
        </a>
        {children}
      </body>
    </html>
  );
}
