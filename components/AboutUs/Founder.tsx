import Image from "next/image";
import { CONTACT } from "@/lib/site";
import CopyEmail from "../common/CopyEmail";
import SocialLink from "../common/SocialLink";
import Title from "../common/Title";

interface FounderProps {
    name: string;
    bio: string;
    imageSrc: string;
    linkedIn: string;
    className: string;
}

const Founder = ({ name, bio, imageSrc, linkedIn, className }: FounderProps) => (
    <div className={`w-full lg:w-130 flex flex-col gap-6 lg:gap-10 ${className}`}>
        <Title as="h3" text={name} className="order-1 lg:order-2 w-full mb-7" />
        <Image
            src={imageSrc}
            alt={name}
            width={529}
            height={529}
            sizes="(max-width: 1024px) 80vw, 529px"
            className="object-cover rounded-2xl shadow-custom w-full max-w-md lg:max-w-none order-2 lg:order-1"
        />
        {/* the texts come with paragraphs */}
        <p className="text order-3 whitespace-pre-line">{bio}</p>
        <div className="flex gap-4 order-4">
            <SocialLink network="LinkedIn" href={linkedIn} name={name} />
            <CopyEmail email={CONTACT.email} />
        </div>
    </div>
);

export default Founder;
