"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import {
    cleanMessage,
    EMAIL_PATTERN,
    FIELD_MAX,
    FILE_TYPES,
    fileProblem,
    MAX_MESSAGE,
} from "@/lib/contact";
import { CONTACT } from "@/lib/site";

const input =
    "w-full rounded-lg px-3 py-2.5 bg-white text placeholder:text-footer-labels focus:outline-none focus:ring-2 focus:ring-secondary-color transition-shadow duration-200";
const row = "flex flex-col md:flex-row gap-4 md:gap-6 w-full";
const column = "flex flex-col gap-2 w-full";

/** `countries`: names in the page's language, sent by the server so the browser doesn't load them all. */
const Form = ({ countries }: { countries: string[] }) => {
    const t = useTranslations("contact.form");
    const fileInput = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState("");
    const [sending, setSending] = useState(false);
    const [answer, setAnswer] = useState<{ ok: boolean; text: string } | null>(
        null,
    );

    const reason = (problem?: string) => {
        switch (problem) {
            case "tooBig":
            case "badType":
                return t(`file.${problem}`, { email: CONTACT.email });
            case "empty":
                return t("file.empty");
            case "tooLong":
                return t("message.tooLong", { max: MAX_MESSAGE });
            case "email":
                return t("email.invalid");
            default:
                return t("error");
        }
    };
    const fail = (problem?: string) =>
        setAnswer({ ok: false, text: reason(problem) });

    const send = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        const message = cleanMessage(String(data.get("message")));
        if (message.length > MAX_MESSAGE) return fail("tooLong");
        const file = fileInput.current?.files?.[0];
        const problem = file && fileProblem(file);
        if (problem) return fail(problem);

        setAnswer(null);
        setSending(true);
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                body: data,
            });
            if (res.ok) {
                setAnswer({ ok: true, text: t("success") });
                form.reset();
                setFileName("");
            } else {
                const { error } = await res.json().catch(() => ({}));
                fail(error);
            }
        } catch {
            fail();
        }
        setSending(false);
    };

    const field = (name: "name" | "phone" | "email", type: string) => (
        <label className={column}>
            <span className="label">{t(`${name}.label`)}</span>
            <input
                name={name}
                type={type}
                required={name !== "phone"}
                maxLength={FIELD_MAX[name]}
                pattern={name === "email" ? EMAIL_PATTERN : undefined}
                title={name === "email" ? t("email.invalid") : undefined}
                autoComplete={name === "phone" ? "tel" : name}
                placeholder={t(`${name}.placeholder`)}
                className={input}
            />
        </label>
    );

    return (
        <form
            onSubmit={send}
            className="flex flex-col gap-5 md:gap-7.5 items-center rounded-lg shadow-custom p-5 py-8 md:p-9.5 md:py-15 mx-0 md:mx-[5%] lg:mx-[10%]"
        >
            {/* only bots see it and fill it */}
            <input
                name="honeypot"
                type="text"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
            />
            <div className={row}>
                {field("name", "text")}
                {field("phone", "tel")}
            </div>
            <div className={row}>
                {field("email", "email")}
                <label className={column}>
                    <span className="label">{t("country.label")}</span>
                    <select
                        name="country"
                        defaultValue=""
                        autoComplete="country-name"
                        className={input}
                    >
                        <option value="" disabled>
                            {t("country.placeholder")}
                        </option>
                        {countries.map((country) => (
                            <option key={country}>{country}</option>
                        ))}
                    </select>
                </label>
            </div>
            <label className={column}>
                <span className="label">{t("message.label")}</span>
                <textarea
                    name="message"
                    required
                    rows={5}
                    placeholder={t("message.placeholder")}
                    className={input}
                />
            </label>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full items-start sm:items-end">
                <div className={`${column} min-w-0`}>
                    <span className="label" id="file-label">
                        {t("file.label")}{" "}
                        <span className="opacity-80">({t("file.hint")})</span>
                    </span>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            aria-describedby="file-label file-name"
                            onClick={() => fileInput.current?.click()}
                            className="border-2 border-secondary-color label rounded-xl px-4 py-2 hover:bg-secondary-color transition-colors duration-200 cursor-pointer shrink-0"
                        >
                            {t("file.button")}
                        </button>
                        <span id="file-name" className="label truncate">
                            {fileName || t("file.noFile")}
                        </span>
                        <input
                            ref={fileInput}
                            name="file"
                            type="file"
                            accept={FILE_TYPES.map((type) => `.${type}`).join()}
                            aria-labelledby="file-label"
                            className="hidden"
                            onChange={(e) =>
                                setFileName(e.target.files?.[0]?.name ?? "")
                            }
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={sending}
                    aria-label={t("submit")}
                    className="button uppercase w-full sm:w-40 h-12 rounded-4xl bg-main-color flex items-center justify-center hover:border hover:border-main-color hover:bg-main-bg hover:text-main-color transition-all duration-300 ease-out disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                    {sending ? (
                        <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                        t("submit")
                    )}
                </button>
            </div>

            <div role="status" className="w-full empty:hidden">
                {answer && (
                    <p
                        className={`text text-main-color! border-l-4 pl-3 ${answer.ok ? "border-secondary-color" : "border-red"}`}
                    >
                        {answer.text}
                    </p>
                )}
            </div>
        </form>
    );
};

export default Form;
