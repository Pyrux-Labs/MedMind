import Image from "next/image";
import { useTranslations } from "next-intl";
import { CONTACT } from "@/lib/site";

const Footer = () => {
    const t = useTranslations("contact.info");
    const items = [
        {
            icon: "contact",
            title: t("contact"),
            text: <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>,
        },
        { icon: "location", title: t("location"), text: t("country") },
    ];
    return (
        <div className="my-16 lg:my-30 flex flex-col md:flex-row justify-center gap-10 md:gap-20 lg:gap-84">
            {items.map(({ icon, title, text }) => (
                <div
                    key={icon}
                    className="gap-5 flex flex-col text-center items-center"
                >
                    <Image
                        src={`/contact/footer/${icon}.svg`}
                        alt=""
                        height={114}
                        width={114}
                        className="w-20 h-20 md:w-28 md:h-28"
                    />
                    <h2 className="subtitle">{title}</h2>
                    <p className="label text-footer-labels!">{text}</p>
                </div>
            ))}
        </div>
    );
};

export default Footer;
