"use client";

import { useEffect, useRef } from "react";
import { primary, secondary } from "./styles";

export interface Question {
    title: string;
    text: string;
    /** What can be done, the main one first. */
    answers: { label: string; run: () => void }[];
}

const ConfirmDialog = ({
    question,
    onClose,
}: {
    question: Question | null;
    onClose: () => void;
}) => {
    const dialog = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (question) dialog.current?.showModal();
        else dialog.current?.close();
    }, [question]);

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            aria-labelledby="confirm-title"
            className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-sm bg-main-bg p-6 shadow-custom backdrop:bg-black/50"
        >
            {question && (
                <div className="flex flex-col gap-4">
                    <h2 id="confirm-title" className="subtitle">
                        {question.title}
                    </h2>
                    <p className="text">{question.text}</p>
                    <div className="flex flex-col gap-3 sm:flex-row-reverse sm:flex-wrap">
                        {question.answers.map(({ label, run }, i) => (
                            <button
                                key={label}
                                type="button"
                                onClick={() => {
                                    onClose();
                                    run();
                                }}
                                className={i === 0 ? primary : secondary}
                            >
                                {label}
                            </button>
                        ))}
                        <button type="button" onClick={onClose} className={secondary}>
                            Cancelar
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    );
};

export default ConfirmDialog;
