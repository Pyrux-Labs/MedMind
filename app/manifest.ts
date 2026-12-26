import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "MedMind Linguistic Solutions",
        short_name: "MedMind",
        description:
            "Professional medical and educational translation and linguistic services.",
        start_url: "/",
        display: "standalone",
        background_color: "#dae1e2",
        theme_color: "#003c42",
        icons: [
            {
                src: "/icons/favicon.svg",
                sizes: "any",
                type: "image/svg+xml",
            },
            {
                src: "/icons/icon-192x192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512x512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
    };
}
