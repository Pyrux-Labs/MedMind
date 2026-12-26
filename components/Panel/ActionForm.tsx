"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/panel/result";
import Message from "./Message";
import { primary } from "./styles";

interface ActionFormProps {
    action: (state: FormState, form: FormData) => Promise<FormState>;
    submit: string;
    children: React.ReactNode;
}

/** Form of one action: what was typed stays if something fails. */
const ActionForm = ({ action, submit, children }: ActionFormProps) => {
    const [state, run, pending] = useActionState(action, {});

    return (
        <form
            action={run}
            onSubmit={(e) => {
                // React empties a form after its action; this way it doesn't.
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                startTransition(() => run(form));
            }}
            className="flex flex-col gap-5"
        >
            {children}
            <button type="submit" disabled={pending} className={primary}>
                {pending ? "Un momento…" : submit}
            </button>
            <Message {...(pending ? {} : state)} />
        </form>
    );
};

export default ActionForm;
