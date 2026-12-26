import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { CONTACT, SECTIONS } from "@/lib/site";
import CopyEmail from "./CopyEmail";
import SocialLink from "./SocialLink";

const Footer = () => {
    const t = useTranslations("footer");
    const nav = useTranslations("nav");
    return (
        <footer className="mt-16 md:mt-30 px-5 md:px-8 lg:px-[10%] pt-4 border-secondary-color border-t">
            <div className="flex flex-col md:flex-row gap-8 md:gap-16 lg:gap-24">
                <div className="flex flex-col gap-4 items-center md:items-start">
                    <Image
                        src="/icons/logo.svg"
                        alt="MedMind"
                        width={235}
                        height={81}
                        className="h-auto md:-ml-3"
                    />
                    <p className="text text-footer-labels! text-center md:text-left">
                        {t("tagline")}
                    </p>
                    <div className="flex gap-4">
                        <SocialLink network="LinkedIn" href={CONTACT.linkedin} />
                        <SocialLink network="Instagram" href={CONTACT.instagram} />
                        <CopyEmail email={CONTACT.email} />
                    </div>
                </div>
                <nav
                    aria-label={t("sections")}
                    className="hidden md:flex flex-col gap-4.5 items-start"
                >
                    <h2 className="subtitle">{t("sections")}</h2>
                    {SECTIONS.map(([href, name]) => (
                        <Link
                            key={name}
                            href={href}
                            className="label text-footer-labels! whitespace-nowrap hover:opacity-80 transition-opacity"
                        >
                            {nav(name)}
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="py-4 mt-4 border-t flex flex-col md:flex-row justify-between items-center gap-2 border-secondary-bg">
                <p className="label text-footer-labels!">{t("rights")}</p>
                <p className="label text-footer-labels! flex items-center">
                    {t("sponsor")}
                    <a
                        href="https://www.pyrux.com.ar/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pyrux-gradient ml-1 underline decoration-[hsl(20.597,81%,52%)] underline-offset-2"
                    >
                        Pyrux
                    </a>
                </p>
            </div>
        </footer>
    );
};

export default Footer;
