import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Title from "@/components/common/Title";
import Footer from "@/components/ContactUs/Footer";
import Form from "@/components/ContactUs/Form";
import { countryNames } from "@/lib/countries";
import { pageMetadata } from "@/lib/site";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
	params,
}: {
	params: Params;
}): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "meta.contact" });
	return pageMetadata({
		locale,
		path: "/contact",
		title: t("title"),
		description: t("description"),
	});
}

export default async function ContactPage({ params }: { params: Params }) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations("contact");

	return (
		<div>
			<Title text={t("title")} subtitle={t("subtitle")} />
			<Form countries={countryNames(locale)} />
			<Footer />
		</div>
	);
}
