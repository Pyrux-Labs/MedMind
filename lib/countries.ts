import "server-only";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import es from "i18n-iso-countries/langs/es.json";

countries.registerLocale(en);
countries.registerLocale(es);

/** Every country's name in a language, in order. */
export const countryNames = (locale: string): string[] =>
    Object.values(countries.getNames(locale, { select: "official" })).sort(
        (a, b) => a.localeCompare(b, locale),
    );
