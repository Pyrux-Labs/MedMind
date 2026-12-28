import Image from "next/image";
import { useTranslations } from "next-intl";
import Reveal from "../common/Reveal";

interface ContentProps {
    namespace: "health" | "education";
    imageSrc: string;
    imageLeft?: boolean;
}

const Content = ({ namespace, imageSrc, imageLeft = false }: ContentProps) => {
    const t = useTranslations(namespace);
    return (
        // On a phone: title, image, text. On a computer the image goes beside everything else.
        <Reveal className="my-16 lg:my-30 flex flex-col lg:flex-row lg:h-136 gap-8 lg:gap-12 justify-between">
            <div
                className={`contents lg:flex lg:flex-col lg:justify-center ${
                    imageLeft ? "lg:slide-in-right" : "lg:slide-in-left"
                }`}
            >
                <h2 className="main-title max-lg:slide-in-left">{t("title")}</h2>
                <div className="order-2 lg:order-none max-lg:slide-in-left">
                    <p className="text pb-6 lg:py-11">{t("description")}</p>
                    <ul className="bg-white rounded-xl p-4 lg:p-6 shadow-custom w-full lg:w-fit lg:min-w-120">
                        {(t.raw("items") as string[]).map((item) => (
                            <li
                                key={item}
                                className="flex border-b gap-3 lg:gap-4.5 h-10 lg:h-12 items-center border-secondary-color last:border-b-0"
                            >
                                <Image
                                    src="/landing/content/check.svg"
                                    alt=""
                                    height={19.5}
                                    width={19.5}
                                    className="shrink-0"
                                />
                                <span className="text">{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <div
                className={`relative order-1 w-full h-64 md:h-80 lg:w-136 lg:h-auto shrink-0 ${
                    imageLeft
                        ? "lg:-order-1 slide-in-right lg:slide-in-left"
                        : "slide-in-right"
                }`}
            >
                <Image
                    src={imageSrc}
                    alt={t("imageAlt")}
                    fill
                    sizes="(max-width: 1024px) 100vw, 544px"
                    className="object-cover rounded-2xl shadow-custom"
                />
            </div>
        </Reveal>
    );
};

export default Content;
