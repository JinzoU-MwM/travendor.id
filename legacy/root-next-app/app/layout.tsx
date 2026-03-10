import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://travendor.id"),
  title: {
    default: "Travendor | Marketplace Vendor Wisata untuk Tim Travel dan Event",
    template: "%s | Travendor",
  },
  description:
    "Travendor menghubungkan buyer travel dengan vendor wisata terkurasi melalui katalog publik, inquiry yang rapi, review buyer, dan workspace operasional untuk buyer, vendor, serta admin.",
  keywords: [
    "travendor",
    "vendor wisata",
    "marketplace travel",
    "vendor event",
    "vendor pariwisata Indonesia",
    "travel supplier marketplace",
    "sewa bus wisata",
    "hotel dan venue corporate trip",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Travendor",
    description:
      "Marketplace B2B untuk buyer travel dan vendor wisata dengan katalog terkurasi, inquiry terarah, review buyer, dan workspace operasional.",
    url: "https://travendor.id",
    siteName: "Travendor",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Travendor",
    description:
      "Temukan vendor wisata terpercaya, kirim inquiry lebih cepat, dan kelola tindak lanjut buyer-vendor dari satu platform.",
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

