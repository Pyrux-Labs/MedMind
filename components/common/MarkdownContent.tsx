import ReactMarkdown, { type Components } from "react-markdown";

const markdownComponents: Components = {
    h1: ({ children }) => (
        <h2 className="subtitle mt-6 mb-3">{children}</h2>
    ),
    h2: ({ children }) => (
        <h2 className="subtitle mt-6 mb-3">{children}</h2>
    ),
    h3: ({ children }) => (
        <h3 className="subtitle mt-5 mb-2">{children}</h3>
    ),
    h4: ({ children }) => (
        <h4 className="subtitle mt-4 mb-2">{children}</h4>
    ),
    h5: ({ children }) => (
        <h5 className="subtitle mt-4 mb-2">{children}</h5>
    ),
    h6: ({ children }) => (
        <h6 className="subtitle mt-4 mb-2">{children}</h6>
    ),
    p: ({ children }) => (
        <p className="text text-black! mb-4">{children}</p>
    ),
    ul: ({ children }) => (
        <ul className="list-disc pl-6 mb-4 text text-black!">{children}</ul>
    ),
    ol: ({ children }) => (
        <ol className="list-decimal pl-6 mb-4 text text-black!">{children}</ol>
    ),
    li: ({ children }) => (
        <li className="mb-1">{children}</li>
    ),
    strong: ({ children }) => (
        <strong className="font-medium text-black!">{children}</strong>
    ),
    em: ({ children }) => (
        <em>{children}</em>
    ),
    blockquote: ({ children }) => (
        <blockquote className="border-l-4 border-secondary-color pl-4 my-4 text text-black! italic">
            {children}
        </blockquote>
    ),
    a: ({ href, children }) => (
        <a
            href={href}
            className="underline underline-offset-2 decoration-secondary-color hover:opacity-70 transition-opacity duration-200"
            {...(/^https?:/.test(href ?? "") && {
                target: "_blank",
                rel: "noopener noreferrer",
            })}
        >
            {children}
        </a>
    ),
    hr: () => <hr className="my-8 border-secondary-color" />,
};

interface MarkdownContentProps {
    content: string;
}

const MarkdownContent = ({ content }: MarkdownContentProps) => (
    <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
);

export default MarkdownContent;
