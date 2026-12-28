import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SECTIONS } from "@/lib/site";
import LanguageDropdown from "./LanguageDropdown";
import MobileMenu from "./MobileMenu";

const NavBar = () => {
    const t = useTranslations("nav");
    return (
        <header className="w-full h-15 flex items-center justify-between px-4 md:px-8 lg:px-13 border border-secondary-bg shadow-custom">
            <Link href="/" aria-label={t("logo")}>
                <Image
                    src="/icons/logo.svg"
                    alt=""
                    width={177}
                    height={62}
                    className="w-32 md:w-44 h-auto"
                />
            </Link>
            <nav
                aria-label={t("label")}
                className="hidden lg:flex h-full gap-8 xl:gap-17 items-center"
            >
                {SECTIONS.map(([href, name]) => (
                    <Link
                        key={name}
                        href={href}
                        className="label uppercase whitespace-nowrap hover:opacity-70 transition-opacity duration-200"
                    >
                        {t(name)}
                    </Link>
                ))}
                <LanguageDropdown />
            </nav>
            <MobileMenu />
        </header>
    );
};

export default NavBar;
