import Image from "next/image";
import { useTranslations } from "next-intl";

interface SocialLinkProps {
    network: "LinkedIn" | "Instagram";
    href: string;
    /** Whose profile it is. */
    name?: string;
}

const SocialLink = ({ network, href, name = "MedMind" }: SocialLinkProps) => {
    const t = useTranslations("common");
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("profile", { name, network })}
            className="hover:opacity-70 transition-opacity duration-200"
        >
            <Image
                src={`/social/${network.toLowerCase()}.svg`}
                alt=""
                height={28}
                width={28}
            />
        </a>
    );
};

export default SocialLink;
