import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NeoLab | Ayo Main Hitung Bareng Neo!",
    short_name: "NeoLab",
    description:
      "Game latihan hitung seru untuk semua usia bersama robot Neo.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F4F7FF",
    theme_color: "#6C5CE7",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
