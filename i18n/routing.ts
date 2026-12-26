import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
    locales: ["es", "en"],
    defaultLocale: "es",
    localePrefix: "always",
    // Each page declares its languages; the automatic header doesn't know a note's other address.
    alternateLinks: false,
});
