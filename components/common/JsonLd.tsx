/** Structured data for search engines. `<` goes escaped so that no text can close the script. */
const JsonLd = ({ data }: { data: Record<string, unknown> }) => (
    <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
            __html: JSON.stringify(data).replace(/</g, "\\u003c"),
        }}
    />
);

export default JsonLd;
