import Image from "next/image";
import { card } from "./styles";

/** Frame of the pages outside the session: login and password. */
const Entrance = ({
    title,
    text,
    children,
}: {
    title: string;
    text?: string;
    children: React.ReactNode;
}) => (
    <main className="flex min-h-dvh items-center justify-center px-5 py-10">
        <div className={`${card} flex w-full max-w-md flex-col gap-6`}>
            <Image
                src="/icons/logo.svg"
                alt="MedMind"
                width={177}
                height={62}
                className="h-auto w-40"
            />
            <h1 className="subtitle">{title}</h1>
            {text && <p className="text">{text}</p>}
            {children}
        </div>
    </main>
);

export default Entrance;
