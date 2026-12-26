/** Plain text of a markdown text, for previews and descriptions. */
export function stripMarkdown(markdown: string): string {
    return markdown
        .replace(/```[\s\S]*?```/g, "") // code blocks
        .replace(/`([^`]*)`/g, "$1") // inline code
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images → alt text
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links → text
        .replace(/^\s*(?:[-*_]\s*){3,}$/gm, "") // rules
        .replace(/^\s*>\s?/gm, "") // quotes
        .replace(/^\s*#{1,6}\s+/gm, "") // headings
        .replace(/^\s*[-*+]\s+/gm, "") // bullets
        .replace(/^\s*\d+[.)]\s+/gm, "") // numbered lists
        .replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "$2") // bold
        .replace(/(?<![\w*])\*(?=\S)([^*]*?\S)\*(?![\w*])/g, "$1") // italics
        .replace(/(?<!\w)_(?=\S)([^_]*?\S)_(?!\w)/g, "$1")
        .replace(/\\([\\`*_{}[\]()#+\-.!>~])/g, "$1") // escaped characters
        .replace(/\s+/g, " ")
        .trim();
}

/** Beginning of a markdown text, cut between words. */
export function excerpt(markdown: string, max = 155): string {
    const text = stripMarkdown(markdown);
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    const space = cut.lastIndexOf(" ");
    return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s.,;:–—-]+$/, "")}…`;
}
