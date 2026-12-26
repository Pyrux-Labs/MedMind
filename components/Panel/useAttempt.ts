"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/lib/panel/result";

/** Runs an action of the panel and keeps what to tell the editor, also when there's no connection. */
export function useAttempt() {
    const [message, setMessage] = useState<{ error?: string; done?: string }>({});
    const [pending, startTransition] = useTransition();

    const attempt = <T>(
        action: () => Promise<Result<T>>,
        onOk: (result: { ok: true } & T) => void,
    ) => {
        setMessage({});
        startTransition(async () => {
            try {
                const result = await action();
                if (result.ok) onOk(result);
                else setMessage({ error: result.error });
            } catch {
                setMessage({
                    error: "No se pudo: fijate si hay conexión y probá de nuevo. Lo que escribiste sigue acá.",
                });
            }
        });
    };

    return { message, setMessage, pending, attempt };
}
