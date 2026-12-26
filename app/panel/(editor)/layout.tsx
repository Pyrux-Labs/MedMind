import Image from "next/image";
import Link from "next/link";
import { requireEditor } from "@/lib/panel/session";
import { logout } from "../actions";

const LINKS = [
    ["/panel", "Notas"],
    ["/panel/firmas", "Firmas"],
    ["/panel/cuenta", "Mi cuenta"],
];
const item = "label px-2 py-3 hover:opacity-70 transition-opacity duration-200 cursor-pointer";

export default async function EditorLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireEditor();
    return (
        <>
            <header className="flex flex-wrap items-center justify-between gap-x-6 border border-secondary-bg px-5 py-2 shadow-custom md:px-8">
                <Link href="/panel" aria-label="Panel de MedMind">
                    <Image
                        src="/icons/logo.svg"
                        alt=""
                        width={177}
                        height={62}
                        className="h-auto w-32"
                    />
                </Link>
                <nav aria-label="Panel" className="flex flex-wrap items-center gap-x-3 md:gap-x-6">
                    {LINKS.map(([href, text]) => (
                        <Link key={href} href={href} className={item}>
                            {text}
                        </Link>
                    ))}
                    <form action={logout}>
                        <button type="submit" className={item}>
                            Salir
                        </button>
                    </form>
                </nav>
            </header>
            <main className="mx-auto max-w-6xl px-5 py-8 md:px-8 md:py-12">{children}</main>
        </>
    );
}
