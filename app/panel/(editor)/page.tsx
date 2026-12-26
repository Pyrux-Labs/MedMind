import Image from "next/image";
import Link from "next/link";
import { card, primary } from "@/components/Panel/styles";
import { formatNewsDate, mediaUrl } from "@/lib/news";
import { LANGUAGE_NAME, LOCALES, type Locale } from "@/lib/panel/note";
import { requireEditor } from "@/lib/panel/session";

/** Where the note can be read today. */
function siteState(texts: { locale: Locale; published: boolean }[]): string {
    const live = texts.filter((t) => t.published);
    if (live.length === 0) return "Borrador";
    if (live.length === LOCALES.length) return "Publicada en los dos idiomas";
    return `Publicada sólo en ${LANGUAGE_NAME[live[0].locale]}`;
}

export default async function NotesPage() {
    const { supabase } = await requireEditor();
    const { data: notes, error } = await supabase
        .from("notes")
        .select(
            "id, cover_path, updated_at, authors(name), note_texts(locale, title, published, published_at)",
        )
        .order("updated_at", { ascending: false });
    if (error) throw error;

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="main-title">Notas</h1>
                <Link href="/panel/notas/nueva" className={primary}>
                    Nueva nota
                </Link>
            </div>
            {notes.length === 0 && <p className="text">Todavía no hay notas.</p>}
            <ul className="flex flex-col gap-4">
                {notes.map((note) => {
                    const texts = LOCALES.flatMap((locale) => {
                        const text = note.note_texts.find((t) => t.locale === locale);
                        return text ? [{ ...text, locale }] : [];
                    });
                    const date = texts.find((t) => t.published)?.published_at;
                    return (
                        <li key={note.id}>
                            <Link
                                href={`/panel/notas/${note.id}`}
                                className={`${card} flex items-center gap-4 md:gap-6 p-3! md:p-4! hover:shadow-lg transition-shadow duration-200`}
                            >
                                <div className="relative size-20 shrink-0 overflow-hidden rounded-sm bg-secondary-bg md:h-20 md:w-32">
                                    {note.cover_path && (
                                        <Image
                                            src={mediaUrl(note.cover_path)}
                                            alt=""
                                            fill
                                            sizes="128px"
                                            className="object-cover"
                                        />
                                    )}
                                </div>
                                <div className="flex min-w-0 flex-col gap-1">
                                    <h2 className="subtitle line-clamp-2">
                                        {texts.find((t) => t.title)?.title ?? "Sin título"}
                                    </h2>
                                    <p className="label font-normal!">
                                        {siteState(texts)}
                                    </p>
                                    <p className="label font-normal!">
                                        {[
                                            note.authors?.name,
                                            date && formatNewsDate(date, "es"),
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
