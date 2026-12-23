/** @file Browser client for the Pagefind index, which only exists after a build, not in `astro dev`. */

/** The names of the search filters. */
export const pagefindFilters = { section: 'section', topic: 'topic' } as const;

export interface PagefindResult {
	url: string;
	excerpt: string;
	meta: { title?: string; section?: string; folder?: string };
	filters: Record<string, string[]>;
	sub_results: { title: string; url: string; excerpt: string }[];
}

/**
 * Page counts per filter value.
 *
 * @example
 * `{ section: { 'Blogger Theme XML': 81 } }`
 */
type PagefindFilters = Record<string, Record<string, number>>;

interface SearchOptions {
	filters?: Record<string, string>;
}

interface Search {
	results: { data(): Promise<PagefindResult> }[];
}

interface Pagefind {
	options(options: Record<string, unknown>): Promise<void>;
	init(): Promise<void>;
	filters(): Promise<PagefindFilters>;
	search(term: string | null, options?: SearchOptions): Promise<Search>;
	/** @returns The search, or `null` when superseded by a later call. */
	debouncedSearch(
		term: string | null,
		options?: SearchOptions,
		timeout?: number,
	): Promise<Search | null>;
}

/** The base path of the site without a trailing slash, `''` at the domain root. */
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

let pagefind: Promise<Pagefind> | undefined;

/** Loads the index on first use. A failed load isn't cached, so the next call retries. */
export function loadPagefind(): Promise<Pagefind> {
	pagefind ??= (async () => {
		const module: Pagefind = await import(
			/* @vite-ignore */ `${base}/pagefind/pagefind.js`
		);
		await module.options({ baseUrl: `${base}/` });
		await module.init();
		return module;
	})().catch((error: unknown) => {
		pagefind = undefined;
		throw error;
	});
	return pagefind;
}

/**
 * The URL a page is served at.
 *
 * @example
 * `/docs/x/loops.html#ranges` → `/docs/x/loops#ranges`
 */
export function cleanUrl(url: string): string {
	return url.replace(/\.html(?=#|$)/, '').replace(/(.)\/$/, '$1');
}
