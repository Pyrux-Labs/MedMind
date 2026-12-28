import { useTranslations } from "next-intl";
import MainButton from "../common/MainButton";
import Reveal from "../common/Reveal";

const Contact = () => {
    const t = useTranslations("callToAction");
    return (
        <Reveal className="my-16 lg:my-30">
            <div className="fade-up">
                <div className="group hover-gradient-bg relative h-auto py-6 lg:py-0 lg:h-33 shadow-custom border-2 border-main-color rounded-xl flex flex-col md:flex-row items-center px-6 md:px-10 lg:px-16 justify-between gap-10 md:gap-0 hover:border-transparent transition-colors duration-200">
                    <h2 className="contact_us text-center md:text-left">
                        {t("question")}
                    </h2>
                    <MainButton label={t("cta")} />
                </div>
            </div>
        </Reveal>
    );
};

export default Contact;
