"use client";

import { useId, useRef, useState } from "react";
import MarkdownContent from "@/components/common/MarkdownContent";
import { input } from "./styles";

type Tool = { name: string; face: string } & (
    | { around: [before: string, after: string]; sample: string }
    | { line: (i: number) => string; is: RegExp }
);

const TOOLS: Tool[] = [
    { name: "Título", face: "T", line: () => "## ", is: /^#{1,6} / },
    { name: "Negrita", face: "N", around: ["**", "**"], sample: "negrita" },
    { name: "Cursiva", face: "C", around: ["*", "*"], sample: "cursiva" },
    { name: "Lista", face: "•", line: () => "- ", is: /^[-*] / },
    { name: "Lista numerada", face: "1.", line: (i) => `${i + 1}. `, is: /^\d+\. / },
    { name: "Cita", face: "“", line: () => "> ", is: /^> / },
    { name: "Enlace", face: "↗", around: ["[", "](https://)"], sample: "texto del enlace" },
];
const ANY_LINE = /^(#{1,6} |[-*] |\d+\. |> )/;

interface MarkdownFieldProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    maxLength: number;
    lang: string;
}

/** Text of a note: buttons that write the marks, and a preview that looks like the site. */
const MarkdownField = ({
    label,
    value,
    onChange,
    maxLength,
    lang,
}: MarkdownFieldProps) => {
    const id = useId();
    const area = useRef<HTMLTextAreaElement>(null);
    const [preview, setPreview] = useState(false);

    /** Replaces a piece as if it had been typed, so Ctrl+Z works. */
    const write = (from: number, to: number, text: string, select: [number, number]) => {
        const el = area.current;
        if (!el) return;
        el.focus();
        el.setSelectionRange(from, to);
        if (!document.execCommand("insertText", false, text)) {
            el.setRangeText(text, from, to);
            onChange(el.value);
        }
        el.setSelectionRange(...select);
    };

    const use = (tool: Tool) => {
        const el = area.current;
        if (!el) return;
        const { selectionStart: a, selectionEnd: b, value: all } = el;
        if ("around" in tool) {
            const [before, after] = tool.around;
            const text = all.slice(a, b) || tool.sample;
            const start = a + before.length;
            write(a, b, before + text + after, [start, start + text.length]);
            return;
        }
        // whole lines: puts the mark, or takes it off when they all have it
        const from = all.lastIndexOf("\n", a - 1) + 1;
        const end = all.indexOf("\n", b);
        const to = end === -1 ? all.length : end;
        const lines = all.slice(from, to).split("\n");
        const off = lines.every((l) => tool.is.test(l));
        const text = lines
            .map((l, i) => (off ? "" : tool.line(i)) + l.replace(ANY_LINE, ""))
            .join("\n");
        write(from, to, text, [from + text.length, from + text.length]);
    };

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-end justify-between gap-3">
                <label htmlFor={id} className="label">
                    {label}
                </label>
                <button
                    type="button"
                    aria-pressed={preview}
                    onClick={() => setPreview((v) => !v)}
                    className="label underline underline-offset-4 cursor-pointer py-2"
                >
                    {preview ? "Seguir escribiendo" : "Ver cómo queda"}
                </button>
            </div>
            {preview && (
                <div
                    lang={lang}
                    className="min-h-60 rounded-lg border border-secondary-color p-4 wrap-break-word"
                >
                    <MarkdownContent content={value} />
                </div>
            )}
            <div className={preview ? "hidden" : "flex flex-col gap-1.5"}>
                <div role="toolbar" aria-label="Formato" className="flex flex-wrap gap-1">
                    {TOOLS.map((tool) => (
                        <button
                            key={tool.name}
                            type="button"
                            title={tool.name}
                            aria-label={tool.name}
                            onClick={() => use(tool)}
                            className="label h-11 min-w-9 flex-1 md:size-9 md:flex-none rounded-lg bg-white hover:bg-secondary-color/40 transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed"
                        >
                            {tool.face}
                        </button>
                    ))}
                </div>
                <textarea
                    id={id}
                    ref={area}
                    value={value}
                    lang={lang}
                    maxLength={maxLength}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${input} min-h-96 field-sizing-content resize-y`}
                />
                <p className="label font-normal!">
                    Dejá una línea vacía entre un párrafo y otro.
                </p>
            </div>
        </div>
    );
};

export default MarkdownField;
