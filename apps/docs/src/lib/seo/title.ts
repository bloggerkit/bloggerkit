import { appName } from '@/lib/site';

interface PageTitleParts {
	title: string;
	/** Inserted between title and section when several pages share a title. */
	titleFolder?: string;
	/** Appended to the title, unless it is the title. */
	section?: string;
}

/**
 * A page's title with its section, and its folder when several pages share the title.
 *
 * @example
 * - `b:loop – Blogger Theme XML`
 * - `Comments – Guides – Blogger Theme XML`
 */
export function getPageHeading({
	title,
	titleFolder,
	section,
}: PageTitleParts): string {
	return [
		title,
		titleFolder,
		section && section !== title ? section : undefined,
	]
		.filter(Boolean)
		.join(' – ');
}

/**
 * The `<title>` of a page other than the home page.
 *
 * @example
 * `b:loop – Blogger Theme XML | Blogger Kit`
 */
export function getPageTitle(parts: PageTitleParts): string {
	return `${getPageHeading(parts)} | ${appName}`;
}
