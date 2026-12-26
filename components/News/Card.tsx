import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { excerpt } from "@/lib/markdown";
import { formatNewsDate, type Article } from "@/lib/news";

interface CardProps {
    article: Article;
    locale: string;
}

const Card = ({ article, locale }: CardProps) => (
    <Link
        href={`/news/${article.slug}`}
        className="w-full h-auto md:h-143 shadow-custom rounded-sm flex flex-col gap-4 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ease-out overflow-hidden"
    >
        <div className="relative h-48 md:h-1/2 shrink-0 bg-secondary-bg">
            {article.cover && (
                <Image
                    src={article.cover.url}
                    alt={article.cover.alt}
                    fill
                    sizes="(min-width: 1280px) 400px, (min-width: 1024px) 30vw, 50vw"
                    className="object-cover"
                />
            )}
        </div>
        <h2 className="md:h-19 mx-3 md:mx-5 subtitle line-clamp-2">
            {article.title}
        </h2>
        {/* More than what fits in the four lines */}
        <p className="md:h-30 mx-3 md:mx-5 text line-clamp-4">
            {excerpt(article.content, 300)}
        </p>
        <time
            dateTime={article.publishedAt}
            className="mx-3 md:mx-5 mb-4 label"
        >
            {formatNewsDate(article.publishedAt, locale)}
        </time>
    </Link>
);

export default Card;
