import type { Metadata } from "next";

export const metadata: Metadata = {
    title: { default: "Panel de MedMind", template: "%s · Panel de MedMind" },
    robots: { index: false, follow: false },
    icons: { icon: "/icons/favicon.svg", apple: "/icons/apple-touch-icon.png" },
};

export default function PanelLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="es">
            <body>{children}</body>
        </html>
    );
}
