import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { env } from "./lib/env";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
    reactCompiler: true,
    poweredByHeader: false,
    experimental: {
        // The panel sends the photo with the note; Vercel takes up to 4.5 MB per request.
        serverActions: { bodySizeLimit: "4mb" },
    },
    images: {
        remotePatterns: [
            new URL("/storage/v1/object/public/news/**", env("SUPABASE_URL")),
        ],
    },
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    { key: "X-Content-Type-Options", value: "nosniff" },
                    { key: "X-Frame-Options", value: "DENY" },
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=()",
                    },
                ],
            },
            {
                source: "/panel/:path*",
                headers: [
                    { key: "Referrer-Policy", value: "no-referrer" },
                    { key: "X-Robots-Tag", value: "noindex, nofollow" },
                ],
            },
        ];
    },
};

export default withNextIntl(nextConfig);
