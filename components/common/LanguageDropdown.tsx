"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { useArticlePaths } from "./ArticleLocaleContext";

const LanguageDropdown = () => {
	const t = useTranslations("languageSwitcher");
	const locale = useLocale();
	const pathname = usePathname();
	const articlePaths = useArticlePaths();
	const [open, setOpen] = useState(false);
	const menuId = useId();
	const wrapperRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (e: PointerEvent) => {
			if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
		};
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	// A note has another address in each language; the ones that aren't translated go to the list.
	const pathIn = (language: string) =>
		articlePaths[language] ??
		(pathname.startsWith("/news/") ? "/news" : pathname);

	return (
		<div ref={wrapperRef} className="relative flex w-fit px-2 select-none z-1">
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				aria-expanded={open}
				aria-controls={menuId}
				aria-label={`${t("label")}: ${t(locale)}`}
				className={`w-23 h-7 px-3 flex items-center justify-between cursor-pointer leading-none border border-main-color bg-main-bg transition-all duration-150
                ${open ? "rounded-t-xl border-b-transparent" : "rounded-xl"}`}>
				<Image src="/icons/language.svg" alt="" width={16} height={18} />
				<span className="label leading-none translate-y-px">{t(locale)}</span>
			</button>

			<div
				id={menuId}
				className={`absolute top-full left-2 right-2 rounded-b-xl border border-t-0 border-main-color bg-main-bg
                origin-top transition-all duration-200 ease-out
                ${open ? "visible opacity-100 scale-y-100" : "invisible opacity-0 scale-y-75"}`}>
				{routing.locales
					.filter((language) => language !== locale)
					.map((language) => (
						<Link
							key={language}
							href={pathIn(language)}
							locale={language}
							lang={language}
							replace
							onClick={() => setOpen(false)}
							className="h-6.5 px-3 flex items-center justify-end border-t border-main-color hover:bg-main-color/10 transition-colors duration-100">
							<span className="label leading-none translate-y-px">
								{t(language)}
							</span>
						</Link>
					))}
			</div>
		</div>
	);
};

export default LanguageDropdown;
