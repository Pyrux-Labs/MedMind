"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

const CopyEmail = ({ email }: { email: string }) => {
    const t = useTranslations("common");
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
        } catch {
            // Without permission to copy, the mail program
            window.location.href = `mailto:${email}`;
            return;
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 3200);
    };

    return (
        <>
            <button
                type="button"
                onClick={copy}
                aria-label={t("copyEmail", { email })}
                className="cursor-pointer hover:opacity-70 transition-opacity duration-200"
            >
                <Image src="/social/email.svg" alt="" height={28} width={28} />
            </button>
            <div role="status" className="fixed bottom-8 inset-x-5 z-50 pointer-events-none">
                {copied && (
                    <p className="subtitle text-center w-fit mx-auto bg-main-bg px-6 py-3 rounded-xl animate-toast border border-secondary-color shadow-custom">
                        {t("emailCopied")}
                    </p>
                )}
            </div>
        </>
    );
};

export default CopyEmail;
