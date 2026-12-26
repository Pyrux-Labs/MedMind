import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "../common/Reveal";

const VALUES = ["empathy", "clarity"] as const;
const icon =
    "object-contain transition-opacity duration-300 ease-in-out will-change-opacity";

const Values = () => {
    const t = useTranslations("values");
    return (
        // On a phone: title, images, text. On a computer the images go beside everything else.
        <Reveal className="my-16 lg:my-30 flex flex-col lg:flex-row lg:h-120 gap-6 lg:gap-12 justify-between">
            <div className="contents lg:flex lg:w-1/2 lg:flex-col lg:justify-center lg:gap-6 lg:slide-in-left">
                <h2 className="main-title max-lg:slide-in-left">{t("title")}</h2>
                <p className="text my-2 lg:my-3.5 order-2 lg:order-none max-lg:slide-in-left">
                    {t("subtitle")}
                    <br />
                    {t("description")}
                </p>
                {VALUES.map((value, index) => (
                    <div
                        key={value}
                        className="group order-2 lg:order-none w-full h-auto min-h-20 lg:h-29.5 bg-values-card-bg hover:bg-values-card-bg-hoover border border-secondary-bg hover:border-secondary-color rounded-2xl p-4 pb-5 flex gap-4 lg:gap-5 transition-colors duration-200"
                    >
                        <div className="relative w-8 h-8 lg:w-10 lg:h-10 shrink-0">
                            <Image
                                src={`/landing/values/icon-${index + 1}.svg`}
                                alt=""
                                fill
                                className={`${icon} group-hover:opacity-0`}
                            />
                            <Image
                                src={`/landing/values/icon-${index + 1}-hover.svg`}
                                alt=""
                                fill
                                loading="eager"
                                className={`${icon} opacity-0 group-hover:opacity-100`}
                            />
                        </div>
                        <div>
                            <h3 className="subtitle">{t(`${value}.title`)}</h3>
                            <p className="text">{t(`${value}.description`)}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className="order-1 lg:order-none w-full lg:w-1/2 flex h-64 sm:h-80 lg:h-full gap-4 slide-in-right">
                {["items-start", "items-end"].map((align, index) => (
                    <div
                        key={align}
                        className={`w-1/2 h-full flex py-2 lg:py-5 ${align}`}
                    >
                        <Image
                            src={`/landing/values/image-${index + 1}.jpg`}
                            alt={index === 0 ? t("imageAlt") : ""}
                            height={368}
                            width={276}
                            className="rounded-2xl shadow-custom object-cover h-full max-h-48 sm:max-h-64 lg:max-h-92"
                            sizes="(max-width: 768px) 45vw, (max-width: 1024px) 40vw, 276px"
                        />
                    </div>
                ))}
            </div>
        </Reveal>
    );
};

export default Values;
