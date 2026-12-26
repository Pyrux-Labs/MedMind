import Image from "next/image";
import { formatNewsDate, type Article } from "@/lib/news";

interface TopProps {
    article: Article;
    locale: string;
}

const Top = ({ article, locale }: TopProps) => (
    <header className="relative -mx-5 md:-mx-8 lg:-mx-[8%] xl:-mx-6 h-48 md:h-70 flex flex-col items-center justify-center gap-4 px-5 bg-secondary-bg">
        {article.cover && (
            <>
                <Image
                    src={article.cover.url}
                    alt={article.cover.alt}
                    fill
                    preload
                    sizes="100vw"
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-(image:--image-blur-about-us)" />
            </>
        )}
        <h1 className="relative main-title mx-4 md:mx-20 lg:mx-44 text-center">
            {article.title}
        </h1>
        <time dateTime={article.publishedAt} className="relative subtitle">
            {formatNewsDate(article.publishedAt, locale)}
        </time>
    </header>
);

export default Top;
