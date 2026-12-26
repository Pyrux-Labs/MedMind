import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import CardsContainer from "@/components/AboutUs/CardsContainer";
import Content from "@/components/AboutUs/Content";
import Top from "@/components/AboutUs/Top";
import Title from "@/components/common/Title";
import FullBleed from "@/components/common/FullBleed";
import { pageMetadata } from "@/lib/site";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({
	params,
}: {
	params: Params;
}): Promise<Metadata> {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "meta.about" });
	return pageMetadata({
		locale,
		path: "/about",
		title: t("title"),
		description: t("description"),
	});
}

export default async function AboutPage({ params }: { params: Params }) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("about.founders");

	return (
		<div>
			<FullBleed>
				<Top />
			</FullBleed>
			<CardsContainer />
			<Title as="h2" text={t("title")} className="my-16 md:my-30 text-center" />
			<Content />
		</div>
	);
}
