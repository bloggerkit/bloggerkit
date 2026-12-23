import { access } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
	MdastPluginDefinition,
	MdastTarget,
	MdastVisitorContext,
} from 'satteri';
import { fileToSlug, getPageUrl } from '../lib/routes';
import { contentRoot } from './content-root';

const RELATIVE_PAGE = /^(\.{1,2}\/[^#?]*?\.mdx?)(#.*)?$/;

/**
 * Resolves a relative link to a page file into the URL of the page.
 *
 * @example
 * In the folder `theme-xml/tags`: `./loops.mdx#ranges` → `/docs/theme-xml/tags/loops#ranges`
 *
 * @param url The link as written.
 * @param file The absolute path of the file that holds the link.
 * @returns The site URL, or `undefined` for any other link.
 * @throws If the linked file doesn't exist.
 */
async function resolveUrl(
	url: string,
	file: string,
): Promise<string | undefined> {
	const match = RELATIVE_PAGE.exec(url);
	if (!match) {
		return undefined;
	}
	const target = resolve(dirname(file), match[1]);
	const path = relative(contentRoot, target);
	if (path.startsWith('..')) {
		return undefined;
	}
	try {
		await access(target);
	} catch {
		throw new Error(
			`${relative(contentRoot, file)}: no page for the link ${url}`,
		);
	}
	return getPageUrl(fileToSlug(path.split(sep).join('/'))) + (match[2] ?? '');
}

/** A link `[text](url)` or a definition `[label]: url`. */
type UrlNode = Extract<MdastTarget, { type: 'link' | 'definition' }>;

async function rewrite(node: Readonly<UrlNode>, ctx: MdastVisitorContext) {
	const url = ctx.fileURL
		? await resolveUrl(node.url, fileURLToPath(ctx.fileURL))
		: undefined;
	if (url !== undefined) {
		ctx.setProperty(node, 'url', url);
	}
}

/**
 * Turns links to page files into site URLs.
 *
 * @example
 * In the folder `theme-xml/data`: `[b:loop](../tags/loops.mdx)` → `[b:loop](/docs/theme-xml/tags/loops)`
 */
export const relativeLinks: MdastPluginDefinition = {
	name: 'relative-links',
	link: rewrite,
	definition: rewrite,
};
