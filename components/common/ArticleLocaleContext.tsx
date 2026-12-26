"use client";

import { createContext, useContext, useEffect, useState } from "react";

/** Path of the open note in each language; null where it isn't published. Empty outside a note. */
type ArticlePaths = Record<string, string | null>;

const ArticlePathsContext = createContext<{
	paths: ArticlePaths;
	setPaths: (paths: ArticlePaths) => void;
}>({ paths: {}, setPaths: () => {} });

/** Goes in the layout, around the nav bar and the page: the language switcher reads what the note's page writes. */
export function ArticleLocaleProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [paths, setPaths] = useState<ArticlePaths>({});
	return (
		<ArticlePathsContext.Provider value={{ paths, setPaths }}>
			{children}
		</ArticlePathsContext.Provider>
	);
}

/** Goes in the note's page; clears itself on leaving. */
export function SyncArticlePaths({ paths }: { paths: ArticlePaths }) {
	const { setPaths } = useContext(ArticlePathsContext);
	useEffect(() => {
		setPaths(paths);
		return () => setPaths({});
	}, [paths, setPaths]);
	return null;
}

export function useArticlePaths(): ArticlePaths {
	return useContext(ArticlePathsContext).paths;
}
