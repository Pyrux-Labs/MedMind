/** What a panel action answers; the message is what the editor reads. */
export type Result<T = object> =
    | ({ ok: true } & T)
    | { ok: false; error: string };

/** State of the simple forms (login, password). */
export interface FormState {
    error?: string;
    done?: string;
}

export const SESSION_EXPIRED =
    "Tu sesión venció. Entrá de nuevo en otra pestaña y volvé a guardar: lo que escribiste sigue acá.";
export const NOT_A_PHOTO = "Ese archivo no es una foto JPG, PNG o WebP.";

/** The message for a database error; the ones nobody expects go to the log. */
export function explain(error: { code?: string; message: string }): string {
    if (error.message.includes("stale_note"))
        return "Alguien guardó esta nota mientras la editabas. Copiá tus cambios, recargá la página y volvé a ponerlos.";
    switch (error.code) {
        case "23505":
            return "Otra nota tomó esa misma dirección recién. Guardá de nuevo.";
        case "23503":
            return "La firma elegida ya no existe. Elegí otra.";
        case "42501":
            return "Esta cuenta no tiene permiso para editar.";
    }
    console.error("Panel:", error);
    return "No se pudo guardar. Probá de nuevo en un momento.";
}
