"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { Link } from "@/i18n/navigation";
import { CONTACT, SECTIONS } from "@/lib/site";
import LanguageDropdown from "./LanguageDropdown";
import SocialLink from "./SocialLink";

const MobileMenu = () => {
    const t = useTranslations("nav");
    const menu = useRef<HTMLDialogElement>(null);
    const close = () => menu.current?.close();

    return (
        <>
            <button
                type="button"
                className="lg:hidden flex flex-col gap-1.5 cursor-pointer p-3 -mr-1"
                onClick={() => menu.current?.showModal()}
                aria-label={t("open")}
            >
                <span className="block w-6 h-0.5 bg-main-color" />
                <span className="block w-6 h-0.5 bg-main-color" />
                <span className="block w-6 h-0.5 bg-main-color" />
            </button>

            <dialog
                ref={menu}
                aria-label={t("label")}
                // a click outside lands on the dialog itself
                onClick={(e) => e.target === e.currentTarget && close()}
                className="fixed inset-y-0 left-auto right-0 h-dvh max-h-none w-80 max-w-[90vw] bg-main-bg shadow-2xl translate-x-full open:translate-x-0 starting:open:translate-x-full transition-[translate,display,overlay] transition-discrete duration-300 ease-out backdrop:bg-black/50 backdrop:backdrop-blur-sm backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-300"
            >
                <div className="flex h-full flex-col">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-main-color/10">
                        <Link href="/" onClick={close} aria-label={t("logo")}>
                            <Image
                                src="/icons/logo.svg"
                                alt=""
                                width={130}
                                height={46}
                                className="h-auto"
                            />
                        </Link>
                        <button
                            type="button"
                            onClick={close}
                            className="size-11 -mr-1 flex items-center justify-center cursor-pointer rounded-full hover:bg-main-color/8 transition-colors duration-200"
                            aria-label={t("close")}
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                className="text-main-color"
                                aria-hidden="true"
                            >
                                <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <nav className="flex flex-col flex-1 px-6 pt-8">
                        {SECTIONS.map(([href, name]) => (
                            <Link
                                key={name}
                                href={href}
                                onClick={close}
                                className="group flex items-center gap-4 py-5 border-b border-main-color/10 last:border-b-0"
                            >
                                <span className="w-0.5 h-5 rounded-full bg-secondary-color opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0" />
                                <span className="label tracking-[0.12em] uppercase opacity-75 group-hover:opacity-100 transition-opacity duration-200">
                                    {t(name)}
                                </span>
                            </Link>
                        ))}
                    </nav>

                    <div className="px-6 py-7 border-t border-main-color/10 flex flex-col gap-5">
                        <LanguageDropdown />
                        <div className="flex items-center gap-4">
                            <SocialLink network="LinkedIn" href={CONTACT.linkedin} />
                            <SocialLink network="Instagram" href={CONTACT.instagram} />
                        </div>
                        <a href={`mailto:${CONTACT.email}`} className="label">
                            {CONTACT.email}
                        </a>
                    </div>
                </div>
            </dialog>
        </>
    );
};

export default MobileMenu;
