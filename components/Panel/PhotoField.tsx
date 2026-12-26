"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import { secondary } from "./styles";

/** The photo at the size the site needs, without the phone's data (place, device). */
async function shrink(file: File, maxSide: number): Promise<File> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // Safari can't write WebP and answers with another type
    for (const type of ["image/webp", "image/jpeg"]) {
        const blob = await new Promise<Blob | null>((done) =>
            canvas.toBlob(done, type, 0.85),
        );
        if (blob?.type === type) return new File([blob], "foto", { type });
    }
    throw new Error("photo not converted");
}

interface PhotoFieldProps {
    label: string;
    /** Saved photo. */
    url: string | null;
    /** A new one, `null` = remove it, `undefined` = leave the saved one. */
    value: File | null | undefined;
    onChange: (value: File | null | undefined) => void;
    maxSide: number;
    round?: boolean;
}

const PhotoField = ({
    label,
    url,
    value,
    onChange,
    maxSide,
    round = false,
}: PhotoFieldProps) => {
    const id = useId();
    const [preview, setPreview] = useState<{ of: File; url: string } | null>(
        null,
    );
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    useEffect(
        () => () => {
            if (preview) URL.revokeObjectURL(preview.url);
        },
        [preview],
    );

    const pick = async (file: File | undefined) => {
        if (!file) return;
        setBusy(true);
        setError("");
        try {
            const photo = await shrink(file, maxSide);
            setPreview({ of: photo, url: URL.createObjectURL(photo) });
            onChange(photo);
        } catch {
            setError("No se pudo abrir esa foto. Probá con un JPG o un PNG.");
        }
        setBusy(false);
    };

    const chosen = value && preview?.of === value ? preview.url : null;
    const shown = chosen ?? (value === undefined ? url : null);
    const frame = round
        ? "size-24 rounded-full"
        : "w-full max-w-sm aspect-video rounded-sm";

    return (
        <div className="flex flex-col gap-2">
            <span className="label">{label}</span>
            <div className={`relative overflow-hidden bg-secondary-bg ${frame}`}>
                {shown && (
                    <Image
                        src={shown}
                        alt=""
                        fill
                        sizes="384px"
                        unoptimized={shown === chosen}
                        className="object-cover"
                    />
                )}
            </div>
            <div className="flex flex-wrap gap-2">
                <label
                    htmlFor={id}
                    className={`${secondary} focus-within:ring-2 focus-within:ring-main-color has-disabled:opacity-60 has-disabled:cursor-not-allowed`}
                >
                    {busy ? "Preparando…" : shown ? "Cambiar foto" : "Elegir foto"}
                    <input
                        id={id}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={busy}
                        className="sr-only"
                        onChange={(e) => {
                            void pick(e.target.files?.[0]);
                            e.target.value = "";
                        }}
                    />
                </label>
                {shown && (
                    <button
                        type="button"
                        className={secondary}
                        onClick={() => onChange(url ? null : undefined)}
                    >
                        Quitar foto
                    </button>
                )}
            </div>
            {error && (
                <p role="alert" className="label">
                    {error}
                </p>
            )}
        </div>
    );
};

export default PhotoField;
