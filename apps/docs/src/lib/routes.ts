/** @file The routes of the site. Safe to import in the browser. */

/** The folder of the pages, relative to the project root. */
export const contentDir = 'src/content/docs';
export const docsRoute = '/docs';
export const imageRoute = '/og';
export const resources = {
	llms: '/llms.txt',
	llmsFull: '/llms-full.txt',
	sitemap: '/sitemap-index.xml',
};
/** The Open Graph image of the site, for pages without their own. */
export const siteImageUrl = `${imageRoute}/site/image.png`;

/**
 * The slug of a page file: its path in {@link contentDir} without the extension or a final `index`.
 *
 * @example
 * - `theme-xml/tags/loops.mdx` → `theme-xml/tags/loops`
 * - `theme-xml/index.mdx` → `theme-xml`
 */
export function fileToSlug(file: string): string {
	return file.replace(/\.mdx?$/, '').replace(/(?:^|\/)index$/, '');
}

/**
 * The slug of a page.
 *
 * @example
 * `docs/theme-xml/tags/loops` → `theme-xml/tags/loops`
 *
 * @param id The page's id in the content collection.
 */
export function getPageSlug(id: string): string {
	return id.replace(/^docs\/?/, '');
}

const join = (route: string, slug: string) =>
	slug ? `${route}/${slug}` : route;

/**
 * The URL path of a page.
 *
 * @example
 * - `theme-xml/tags/loops` → `/docs/theme-xml/tags/loops`
 * - an empty slug → `/docs`
 */
export function getPageUrl(slug: string): string {
	return join(docsRoute, slug);
}

/**
 * The URL path of a page's Markdown: the page's own with `.md` added, as llms.txt suggests.
 *
 * @example
 * `theme-xml/tags/loops` → `/docs/theme-xml/tags/loops.md`
 *
 * @see https://llmstxt.org
 */
export function getPageMarkdownUrl(slug: string): string {
	return `${getPageUrl(slug)}.md`;
}

/**
 * The URL path of a page's Open Graph image.
 *
 * @example
 * `theme-xml/tags/loops` → `/og/docs/theme-xml/tags/loops/image.png`
 */
export function getPageImageUrl(slug: string): string {
	return `${join(`${imageRoute}/docs`, slug)}/image.png`;
}

/**
 * The URL path a built file is served at.
 *
 * @example
 * - `/docs/theme-xml/tags/loops.html` → `/docs/theme-xml/tags/loops`
 * - `/index.html` → `/`
 */
export function normalizePath(pathname: string): string {
	return pathname.replace(/(\/index)?\.html$/, '') || '/';
}
