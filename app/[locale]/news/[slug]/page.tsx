import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Content from "@/components/News/Content";
import Footer from "@/components/News/Footer";
import Top from "@/components/News/Top";
import { SyncArticlePaths } from "@/components/common/ArticleLocaleContext";
import FullBleed from "@/components/common/FullBleed";
import JsonLd from "@/components/common/JsonLd";
import { excerpt } from "@/lib/markdown";
import { articlePaths, fetchArticleBySlug, fetchNewsIndex } from "@/lib/news";
import { BASE_URL, pageMetadata } from "@/lib/site";

interface Props {
    params: Promise<{ locale: string; slug: string }>;
}

/** The published notes are built with the site; one published later, on its first visit. */
export async function generateStaticParams({
    params,
}: {
    params: { locale: string };
}) {
    const index = await fetchNewsIndex(params.locale).catch(() => []);
    return index.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params;
    const article = await fetchArticleBySlug(slug, locale);
    if (!article) return {};
    return pageMetadata({
        locale,
        path: articlePaths(locale, slug, article.otherSlug),
        title: article.title,
        description: excerpt(article.content),
        article,
    });
}

export default async function ArticlePage({ params }: Props) {
    const { locale, slug } = await params;
    setRequestLocale(locale);

    const article = await fetchArticleBySlug(slug, locale);
    if (!article) notFound();

    return (
        <article>
            <SyncArticlePaths
                paths={articlePaths(locale, slug, article.otherSlug)}
            />
            <JsonLd
                data={{
                    "@context": "https://schema.org",
                    "@type": "Article",
                    headline: article.title,
                    datePublished: article.publishedAt,
                    inLanguage: locale,
                    ...(article.author && {
                        author: { "@type": "Person", name: article.author.name },
                    }),
                    ...(article.cover && { image: article.cover.url }),
                    url: `${BASE_URL}/${locale}/news/${slug}`,
                    publisher: {
                        "@type": "Organization",
                        name: "MedMind",
                        url: BASE_URL,
                    },
                }}
            />
            <FullBleed>
                <Top article={article} locale={locale} />
            </FullBleed>
            <Content content={article.content} />
            {article.author && <Footer author={article.author} />}
        </article>
    );
}
