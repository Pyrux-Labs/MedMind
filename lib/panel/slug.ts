const MAX = 80;

/** Address made from a title: "¿Qué es la COVID-19?" → "que-es-la-covid-19". */
export function slugify(title: string): string {
    const words = title
        .normalize("NFC")
        .toLowerCase()
        .replace(/año/g, "anio") // without this it would read "ano"
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
    let slug = (words.shift() ?? "nota").slice(0, MAX);
    for (const word of words) {
        if (slug.length + 1 + word.length > MAX) break;
        slug += `-${word}`;
    }
    return slug;
}

/** The address, or the first free one of address-2, address-3… */
export function freeSlug(slug: string, taken: Iterable<string>): string {
    const used = new Set(taken);
    let free = slug;
    for (let n = 2; used.has(free); n++) free = `${slug}-${n}`;
    return free;
}
