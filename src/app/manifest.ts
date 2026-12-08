import type { MetadataRoute } from "next";

type ExtendedManifest = MetadataRoute.Manifest & {
  user_preferences?: {
    color_scheme_dark?: {
      theme_color: string;
      background_color: string;
    };
  };
};

export default function manifest(): ExtendedManifest {
  return {
    name: "Sparky English",
    short_name: "Sparky",
    description: "Inglês para falantes de português do Brasil.",
    lang: "pt-BR",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#090d0b",
    theme_color: "#090d0b",
    user_preferences: {
      color_scheme_dark: {
        theme_color: "#090d0b",
        background_color: "#090d0b",
      },
    },
    categories: ["education", "productivity"],
    prefer_related_applications: false,
    icons: [
      { src: "/icons/sparky-192-v2.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/sparky-512-v2.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/sparky-maskable-512-v2.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
