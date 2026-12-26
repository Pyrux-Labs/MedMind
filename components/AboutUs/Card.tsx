"use client";

import Image from "next/image";
import { useState } from "react";

interface CardProps {
    title: string;
    description: string;
    imageSrc: string;
}

const face =
    "absolute inset-0 flex items-center justify-center backface-hidden border-2 border-main-color shadow-custom rounded-3xl";

const Card = ({ title, description, imageSrc }: CardProps) => {
    const [flipped, setFlipped] = useState(false);
    return (
        <div className="group relative w-full md:w-72 lg:w-91 h-52 md:h-60 lg:h-67 perspective-[1000px]">
            <div
                className={`w-full h-full duration-700 transform-3d ${flipped ? "transform-[rotateY(180deg)]" : ""} md:group-hover:transform-[rotateY(180deg)]`}
            >
                <div className={`${face} transform-[rotateY(0deg)] flex-col gap-3.5`}>
                    <Image src={imageSrc} alt="" height={60} width={60} />
                    <h3 className="contact_us">{title}</h3>
                </div>
                <div className={`${face} transform-[rotateY(180deg)] p-5`}>
                    <p className="text border-l-2 pl-5">{description}</p>
                </div>
            </div>
            {/* over the card: turns it with a tap or from the keyboard */}
            <button
                type="button"
                aria-label={title}
                aria-pressed={flipped}
                onClick={() => setFlipped((v) => !v)}
                className="absolute inset-0 rounded-3xl"
            />
        </div>
    );
};

export default Card;
