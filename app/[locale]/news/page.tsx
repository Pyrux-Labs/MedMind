import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Card from "@/components/News/Card";
import Pagination from "@/components/News/Pagination";
import Title from "@/components/common/Title";
import { fetchArticles } from "@/lib/news";
import { pageMetadata } from "@/lib/site";

interface Props {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
    params,
    searchParams,
}: Props): Promise<Metadata> {
    const { locale } = await params;
    const { page } = await fetchArticles(
        locale,
        Number((await searchParams).page),
    );
    const t = await getTranslations({ locale, namespace: "meta.news" });
    return pageMetadata({
        locale,
        path: page > 1 ? `/news?page=${page}` : "/news",
        title: t("title"),
        description: t("description"),
    });
}

export default async function NewsPage({ params, searchParams }: Props) {
    const { locale } = await params;
    setRequestLocale(locale);

    const { articles, page, pageCount } = await fetchArticles(
        locale,
        Number((await searchParams).page),
    );
    const t = await getTranslations("news");

    return (
        <div>
            <Title text={t("title")} align="left" noMargin={false} />
            {articles.length > 0 ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 justify-items-center gap-4 sm:gap-6 lg:gap-10">
                    {articles.map((article) => (
                        <Card
                            key={article.slug}
                            article={article}
                            locale={locale}
                        />
                    ))}
                </div>
            ) : (
                <p className="text">{t("empty")}</p>
            )}
            <Pagination page={page} pageCount={pageCount} />
        </div>
    );
}
