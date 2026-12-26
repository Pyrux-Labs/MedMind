import Reveal from "./Reveal";

interface TitleProps {
    text: string;
    subtitle?: string;
    /** `h1` only for the title of the page. */
    as?: "h1" | "h2" | "h3";
    className?: string;
}

const Title = ({
    text,
    subtitle,
    as: Heading = "h1",
    className = "my-16 md:my-30",
}: TitleProps) => (
    <Reveal className={className}>
        <div className="fade-up">
            <Heading className="main-title underline underline-offset-8 md:underline-offset-15 decoration-secondary-color decoration-1">
                {text}
            </Heading>
            {subtitle && <p className="subtitle mt-6 md:mt-11">{subtitle}</p>}
        </div>
    </Reveal>
);

export default Title;
