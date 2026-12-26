import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface PaginationProps {
    page: number;
    pageCount: number;
}

const pageHref = (page: number) => (page > 1 ? `/news?page=${page}` : "/news");

const Pagination = ({ page, pageCount }: PaginationProps) => {
    const t = useTranslations("news.pagination");

    if (pageCount <= 1) return null;

    const step = (to: number, text: string) =>
        to >= 1 && to <= pageCount ? (
            <Link
                href={pageHref(to)}
                className="label uppercase transition-colors duration-150"
            >
                {text}
            </Link>
        ) : (
            <span className="label uppercase opacity-70">{text}</span>
        );

    return (
        <nav
            aria-label={t("label")}
            className="flex flex-wrap items-center gap-2 md:gap-3 justify-center my-16 md:my-30"
        >
            {step(page - 1, t("prev"))}
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                <Link
                    key={p}
                    href={pageHref(p)}
                    aria-current={p === page ? "page" : undefined}
                    className={`label w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-150 ${
                        p === page
                            ? "bg-secondary-bg"
                            : "hover:bg-secondary-bg/50"
                    }`}
                >
                    {p}
                </Link>
            ))}
            {step(page + 1, t("next"))}
        </nav>
    );
};

export default Pagination;
