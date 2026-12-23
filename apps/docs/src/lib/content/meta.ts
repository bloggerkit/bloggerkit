import type { IconName } from '../ui/lucide';

/** The settings of a docs folder. */
export interface Meta {
	/** Defaults to the folder name. */
	title?: string;
	/** One sentence, shown on the folder's cards. */
	description?: string;
	icon?: IconName;
	/** Makes a top-level folder a section, with its own sidebar and home page card. */
	section?: boolean;
	/** Keep it expanded in the sidebar on every page. */
	defaultOpen?: boolean;
	/**
	 * The sidebar order. Unknown names fail the build. An item is one of:
	 * - a page or folder name
	 * - `---Title---`, which starts a group
	 * - `...`, everything not listed
	 * - `[Text](url)`, a link
	 *
	 * @example
	 * `['index', 'getting-started', '---Guides---', '...']`
	 */
	pages?: string[];
}

/**
 * Type-checks the settings in a folder's `meta.ts`.
 *
 * @example
 * ```ts
 * import { defineMeta } from '@/lib/content/meta';
 *
 * export default defineMeta({ title: 'Tags', icon: 'Tags', pages: ['conditionals', 'loops', '...'] });
 * ```
 */
export function defineMeta(meta: Meta): Meta {
	return meta;
}
