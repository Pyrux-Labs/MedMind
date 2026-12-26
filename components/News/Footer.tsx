import Image from "next/image";
import { useTranslations } from "next-intl";
import type { Article } from "@/lib/news";

const Footer = ({ author }: { author: NonNullable<Article["author"]> }) => {
    const t = useTranslations("news");

    return (
        <footer className="flex items-center justify-end gap-2.5">
            {author.avatarUrl && (
                <Image
                    src={author.avatarUrl}
                    alt=""
                    width={62}
                    height={62}
                    className="size-15.5 rounded-full object-cover"
                />
            )}
            <div>
                <p className="label text-footer-labels!">{t("author")}</p>
                <p className="label">{author.name}</p>
            </div>
        </footer>
    );
};

export default Footer;
