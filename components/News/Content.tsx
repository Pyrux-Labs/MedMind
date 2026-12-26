import MarkdownContent from "@/components/common/MarkdownContent";

const Content = ({ content }: { content: string }) => (
    <div className="my-10 md:my-20 lg:my-30 overflow-hidden wrap-break-word">
        <MarkdownContent content={content} />
    </div>
);

export default Content;
