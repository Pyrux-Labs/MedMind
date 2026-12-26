"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { deleteNote, saveNote } from "@/app/panel/(editor)/notas/actions";
import {
    LANGUAGE_NAME,
    LIMITS,
    LOCALES,
    isEmpty,
    missingIn,
    type Locale,
    type NoteInput,
    type NoteText,
} from "@/lib/panel/note";
import ConfirmDialog, { type Question } from "./ConfirmDialog";
import MarkdownField from "./MarkdownField";
import Message from "./Message";
import PhotoField from "./PhotoField";
import { card, input, primary, secondary } from "./styles";
import { useAttempt } from "./useAttempt";

export interface EditorNote {
    id: number | null;
    seen: string | null;
    authorId: number | null;
    coverUrl: string | null;
    texts: Record<Locale, NoteText & { published: boolean; slug: string | null }>;
}

interface Draft {
    authorId: number | null;
    texts: Record<Locale, NoteText>;
}

const draftOf = (note: EditorNote): Draft => {
    const text = ({ title, content, coverAlt }: NoteText) => ({
        title,
        content,
        coverAlt,
    });
    return {
        authorId: note.authorId,
        texts: { es: text(note.texts.es), en: text(note.texts.en) },
    };
};

const same = (a: Draft, b: Draft) => JSON.stringify(a) === JSON.stringify(b);

/** What was being written, kept in this browser until it's saved. */
const backup = {
    key: (id: number | null) => `medmind-nota-${id ?? "nueva"}`,
    read: (key: string) => {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    write: (key: string, value: string | null) => {
        try {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        } catch {
            // Without storage there's no copy; saving works the same.
        }
    },
};
const never = () => () => {};

interface NoteEditorProps {
    note: EditorNote;
    authors: { id: number; name: string }[];
    siteUrl: string;
}

const NoteEditor = ({ note, authors, siteUrl }: NoteEditorProps) => {
    const router = useRouter();
    const [saved, setSaved] = useState(note);
    const [draft, setDraft] = useState(() => draftOf(note));
    const [photo, setPhoto] = useState<File | null | undefined>();
    const [locale, setLocale] = useState<Locale>("es");
    const [question, setQuestion] = useState<Question | null>(null);
    const { message, setMessage, pending, attempt } = useAttempt();

    const textChanged = !same(draft, draftOf(saved));
    const changed = textChanged || photo !== undefined;

    // A copy from last time (closed tab, expired session): it waits for an answer before anything is written.
    const key = backup.key(saved.id);
    const [answered, setAnswered] = useState(false);
    const stored = useSyncExternalStore(
        never,
        () => backup.read(key),
        () => null,
    );
    const pendingCopy = !answered && !changed && stored !== null;

    useEffect(() => {
        if (answered)
            backup.write(
                key,
                textChanged ? JSON.stringify({ seen: saved.seen, draft }) : null,
            );
    }, [answered, textChanged, key, saved.seen, draft]);

    useEffect(() => {
        if (!changed) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [changed]);

    const edit = (change: Partial<NoteText>) => {
        setAnswered(true);
        setMessage({});
        setDraft((d) => ({
            ...d,
            texts: { ...d.texts, [locale]: { ...d.texts[locale], ...change } },
        }));
    };

    const recover = () => {
        setAnswered(true);
        try {
            const copy = JSON.parse(stored ?? "") as {
                seen: string | null;
                draft: Draft;
            };
            setDraft(copy.draft);
            setMessage(
                copy.seen === saved.seen
                    ? {}
                    : {
                          error: "Ojo: la nota se guardó de nuevo después de esta copia. Revisá que no se pierda nada antes de guardar.",
                      },
            );
        } catch {
            backup.write(key, null);
        }
    };

    const send = (published: Record<Locale, boolean>, done: string) => {
        const body: NoteInput = {
            id: saved.id,
            seen: saved.seen,
            authorId: draft.authorId,
            removeCover: photo === null,
            texts: {
                es: { ...draft.texts.es, published: published.es },
                en: { ...draft.texts.en, published: published.en },
            },
        };
        const form = new FormData();
        form.set("note", JSON.stringify(body));
        if (photo) form.set("photo", photo);
        attempt(
            () => saveNote(form),
            ({ id, seen, coverUrl, slugs }) => {
                backup.write(key, null);
                setAnswered(true);
                setSaved({
                    id,
                    seen,
                    authorId: body.authorId,
                    coverUrl,
                    texts: {
                        es: { ...body.texts.es, slug: slugs.es ?? null },
                        en: { ...body.texts.en, slug: slugs.en ?? null },
                    },
                });
                // what was changed while it was being saved stays as unsaved
                setPhoto((p) => (p === photo ? undefined : p));
                setMessage({ done });
                // only `?id=` changes: another path would load a new editor while they're still typing
                if (saved.id === null)
                    window.history.replaceState(null, "", `?id=${id}`);
            },
        );
    };

    const now = { es: saved.texts.es.published, en: saved.texts.en.published };
    const onSite = now.es || now.en;

    const save = () => {
        const cut = LOCALES.find((l) => now[l] && missingIn(draft.texts[l], l));
        if (cut) {
            setLocale(cut);
            setMessage({
                error: `${missingIn(draft.texts[cut], cut)} Esa versión está publicada: completala o quitá la nota del sitio.`,
            });
            return;
        }
        send(now, onSite ? "Guardado. El sitio ya muestra los cambios." : "Borrador guardado.");
    };

    const incomplete = (l: Locale) => {
        setLocale(l);
        setMessage({ error: missingIn(draft.texts[l], l) ?? undefined });
    };

    /** Says what is going to be on the site, language by language, and asks: a translation may be only half done. */
    const publish = () => {
        const waiting = LOCALES.filter((l) => !now[l] && !isEmpty(draft.texts[l]));
        const ready = waiting.filter((l) => !missingIn(draft.texts[l], l));
        const cut = LOCALES.find((l) => now[l] && missingIn(draft.texts[l], l));
        if (cut || ready.length === 0) return incomplete(cut ?? waiting[0]);

        const answer = (label: string, out: Locale[]) => ({
            label,
            run: () =>
                send(
                    {
                        es: now.es || out.includes("es"),
                        en: now.en || out.includes("en"),
                    },
                    "Publicada. Ya se ve en el sitio.",
                ),
        });
        if (ready.length > 1)
            return setQuestion({
                title: "¿En qué idiomas la publicamos?",
                text: "Se va a ver tal como está ahora. Si una traducción no está terminada, dejala como borrador y publicala después.",
                answers: [
                    answer("En los dos", ready),
                    ...ready.map((l) => answer(`Sólo en ${LANGUAGE_NAME[l]}`, [l])),
                ],
            });
        const [l] = ready;
        const other = LOCALES.find((x) => x !== l) ?? l;
        const rest = now[other]
            ? `La versión en ${LANGUAGE_NAME[other]} ya está en el sitio y se actualiza también.`
            : isEmpty(draft.texts[other])
              ? `Falta la versión en ${LANGUAGE_NAME[other]}: la podés agregar después.`
              : `La versión en ${LANGUAGE_NAME[other]} está incompleta: queda como borrador.`;
        setQuestion({
            title: `¿Publicar en ${LANGUAGE_NAME[l]}?`,
            text: rest,
            answers: [answer(`Publicar en ${LANGUAGE_NAME[l]}`, ready)],
        });
    };

    const unpublish = () =>
        setQuestion({
            title: "¿Quitar la nota del sitio?",
            text: "Deja de verse en los dos idiomas. Queda guardada acá como borrador y la podés volver a publicar.",
            answers: [
                {
                    label: "Quitar del sitio",
                    run: () =>
                        send({ es: false, en: false }, "La nota ya no está en el sitio."),
                },
            ],
        });

    const remove = (id: number) =>
        setQuestion({
            title: "¿Borrar la nota?",
            text: "Se borra en los dos idiomas, con su foto. No se puede deshacer.",
            answers: [
                {
                    label: "Borrar para siempre",
                    run: () =>
                        attempt(
                            () => deleteNote(id),
                            () => {
                                backup.write(key, null);
                                setDraft(draftOf(saved));
                                setPhoto(undefined);
                                router.replace("/panel");
                            },
                        ),
                },
            ],
        });

    const text = draft.texts[locale];
    const state = saved.texts[locale];
    const toPublish = LOCALES.some((l) => !now[l] && !isEmpty(draft.texts[l]));

    return (
        <div className="flex flex-col gap-6 pb-32">
            {pendingCopy && (
                <div className={`${card} flex flex-col gap-3`}>
                    <p className="text text-main-color!">
                        La última vez quedaron textos sin guardar en esta nota.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <button type="button" onClick={recover} className={primary}>
                            Recuperarlos
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                backup.write(key, null);
                                setAnswered(true);
                            }}
                            className={secondary}
                        >
                            Descartarlos
                        </button>
                    </div>
                </div>
            )}

            <fieldset
                disabled={pendingCopy}
                className="grid gap-6 lg:grid-cols-[1fr_20rem] items-start"
            >
                <div className={`${card} flex flex-col gap-5 min-w-0`}>
                    <div role="group" aria-label="Idioma de la nota" className="flex gap-2">
                        {LOCALES.map((l) => (
                            <button
                                key={l}
                                type="button"
                                aria-pressed={l === locale}
                                onClick={() => setLocale(l)}
                                className={`label min-h-11 px-4 py-1.5 rounded-t-lg border-b-2 cursor-pointer ${
                                    l === locale
                                        ? "border-main-color bg-white"
                                        : "border-transparent hover:bg-white/50"
                                }`}
                            >
                                {l === "es" ? "Español" : "English"}{" "}
                                <span className="block font-normal opacity-80 sm:inline">
                                    {saved.texts[l].published
                                        ? "publicada"
                                        : isEmpty(draft.texts[l])
                                          ? "sin escribir"
                                          : "borrador"}
                                </span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-5">
                        <label className="flex flex-col gap-1.5">
                            <span className="label">Título</span>
                            <input
                                value={text.title}
                                lang={locale}
                                maxLength={LIMITS.title}
                                onChange={(e) => edit({ title: e.target.value })}
                                className={input}
                            />
                        </label>
                        {/* one per language: each keeps its own undo history */}
                        <MarkdownField
                            key={locale}
                            label="Texto"
                            lang={locale}
                            value={text.content}
                            maxLength={LIMITS.content}
                            onChange={(content) => edit({ content })}
                        />
                        <label className="flex flex-col gap-1.5">
                            <span className="label">
                                Descripción de la foto en {LANGUAGE_NAME[locale]}
                            </span>
                            <input
                                value={text.coverAlt}
                                lang={locale}
                                maxLength={LIMITS.coverAlt}
                                onChange={(e) => edit({ coverAlt: e.target.value })}
                                className={input}
                            />
                            <span className="label font-normal!">
                                Opcional. La escuchan las personas que no ven la foto.
                            </span>
                        </label>
                        {state.published && state.slug && (
                            <a
                                href={`${siteUrl}/${locale}/news/${state.slug}`}
                                target="_blank"
                                rel="noopener"
                                className="label underline underline-offset-4 self-start py-2"
                            >
                                Ver en el sitio
                            </a>
                        )}
                    </div>
                </div>

                <div className={`${card} flex flex-col gap-6`}>
                    <label className="flex flex-col gap-1.5">
                        <span className="label">Escrito por</span>
                        <select
                            value={draft.authorId ?? ""}
                            onChange={(e) => {
                                setAnswered(true);
                                setMessage({});
                                setDraft((d) => ({
                                    ...d,
                                    authorId: Number(e.target.value) || null,
                                }));
                            }}
                            className={input}
                        >
                            <option value="">Sin firma</option>
                            {authors.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <PhotoField
                        label="Foto"
                        url={saved.coverUrl}
                        value={photo}
                        maxSide={2000}
                        onChange={(value) => {
                            setAnswered(true);
                            setMessage({});
                            setPhoto(value);
                        }}
                    />
                    {saved.id !== null && (
                        <div className="flex flex-col gap-2 border-t border-main-color/20 pt-5">
                            {onSite && (
                                <button type="button" onClick={unpublish} className={secondary}>
                                    Quitar del sitio
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => saved.id !== null && remove(saved.id)}
                                className={secondary}
                            >
                                Borrar la nota
                            </button>
                        </div>
                    )}
                </div>
            </fieldset>

            <div className="fixed inset-x-0 bottom-0 z-10 border-t border-main-color/20 bg-main-bg px-5 py-3">
                <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                        <Message {...message} />
                        {!message.error && !message.done && (
                            <p className="label font-normal!">
                                {pending
                                    ? "Guardando…"
                                    : changed
                                      ? "Hay cambios sin guardar."
                                      : saved.id === null
                                        ? "Escribí un título o un texto para empezar."
                                        : "Todo guardado."}
                            </p>
                        )}
                    </div>
                    <div className="flex shrink-0 gap-3">
                        <button
                            type="button"
                            onClick={save}
                            disabled={pending || pendingCopy || !changed}
                            className={`${toPublish ? secondary : primary} flex-1 md:flex-none`}
                        >
                            {onSite ? "Guardar y actualizar el sitio" : "Guardar borrador"}
                        </button>
                        {toPublish && (
                            <button
                                type="button"
                                onClick={publish}
                                disabled={pending || pendingCopy}
                                className={`${primary} flex-1 md:flex-none`}
                            >
                                Publicar
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <ConfirmDialog question={question} onClose={() => setQuestion(null)} />
        </div>
    );
};

export default NoteEditor;
