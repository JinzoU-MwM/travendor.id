import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Travendor",
    short_name: "Travendor",
    description: "Marketplace B2B untuk buyer travel dan vendor wisata dengan inquiry terarah, review buyer, dan workspace operasional.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4ebde",
    theme_color: "#b85c38",
    lang: "id-ID",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}

