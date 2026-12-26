"use client";

import { useState } from "react";
import { deleteAuthor, saveAuthor } from "@/app/panel/(editor)/firmas/actions";
import ConfirmDialog, { type Question } from "./ConfirmDialog";
import Message from "./Message";
import PhotoField from "./PhotoField";
import { input, primary, secondary } from "./styles";
import { useAttempt } from "./useAttempt";

interface AuthorFormProps {
    author?: { id: number; name: string; avatarUrl: string | null; notes: number };
}

/** An author; without one, the form to add them. */
const AuthorForm = ({ author }: AuthorFormProps) => {
    const [saved, setSaved] = useState({
        name: author?.name ?? "",
        avatarUrl: author?.avatarUrl ?? null,
    });
    const [name, setName] = useState(saved.name);
    const [photo, setPhoto] = useState<File | null | undefined>();
    const [question, setQuestion] = useState<Question | null>(null);
    const { message, setMessage, pending, attempt } = useAttempt();
    const changed = name !== saved.name || photo !== undefined;

    const save = () => {
        const form = new FormData();
        if (author) form.set("id", String(author.id));
        form.set("name", name);
        if (photo) form.set("photo", photo);
        if (photo === null) form.set("removePhoto", "1");
        attempt(
            () => saveAuthor(form),
            ({ avatarUrl }) => {
                setPhoto(undefined);
                if (author) setSaved({ name, avatarUrl });
                else setName("");
                setMessage({
                    done: author ? "Guardado." : "Listo: ya se puede elegir en las notas.",
                });
            },
        );
    };

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                save();
            }}
        >
            <fieldset disabled={pending} className="flex flex-col gap-5">
                <PhotoField
                    label="Foto"
                    url={saved.avatarUrl}
                    value={photo}
                    maxSide={800}
                    round
                    onChange={(value) => {
                        setMessage({});
                        setPhoto(value);
                    }}
                />
                <label className="flex flex-col gap-1.5">
                    <span className="label">Nombre</span>
                    <input
                        value={name}
                        required
                        maxLength={120}
                        onChange={(e) => {
                            setMessage({});
                            setName(e.target.value);
                        }}
                        className={input}
                    />
                </label>
                <div className="flex flex-wrap items-center gap-3">
                    <button type="submit" disabled={!changed} className={primary}>
                        {pending ? "Un momento…" : author ? "Guardar" : "Agregar"}
                    </button>
                    {author && author.notes === 0 && (
                        <button
                            type="button"
                            className={secondary}
                            onClick={() =>
                                setQuestion({
                                    title: `¿Borrar a ${author.name}?`,
                                    text: "Se borra con su foto. No se puede deshacer.",
                                    answers: [
                                        {
                                            label: "Borrar",
                                            run: () => attempt(() => deleteAuthor(author.id), () => {}),
                                        },
                                    ],
                                })
                            }
                        >
                            Borrar
                        </button>
                    )}
                    {author && author.notes > 0 && (
                        <span className="label font-normal!">
                            Firma {author.notes === 1 ? "1 nota" : `${author.notes} notas`}
                        </span>
                    )}
                </div>
                <Message {...message} />
            </fieldset>
            <ConfirmDialog question={question} onClose={() => setQuestion(null)} />
        </form>
    );
};

export default AuthorForm;
