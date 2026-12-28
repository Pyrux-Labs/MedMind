import { useTranslations } from "next-intl";
import Reveal from "../common/Reveal";
import Card from "./Card";

const CARDS = [
    ["purpose", "delay-150"],
    ["mission", "delay-300"],
    ["vision", "delay-450"],
] as const;

const CardsContainer = () => {
    const t = useTranslations("about");
    return (
        <Reveal className="my-16 lg:my-30 flex flex-col gap-8 lg:gap-11">
            <h2 className="main-title text-center">{t("personality.title")}</h2>
            <p className="text text-center">{t("personality.description")}</p>
            <div className="flex flex-col md:flex-row justify-center gap-6 lg:gap-12">
                {CARDS.map(([card, delay]) => (
                    <div key={card} className={`scale-in ${delay}`}>
                        <Card
                            title={t(`${card}.title`)}
                            description={t(`${card}.description`)}
                            imageSrc={`/about/cards/${card}.svg`}
                        />
                    </div>
                ))}
            </div>
        </Reveal>
    );
};

export default CardsContainer;
