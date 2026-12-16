import {
	createIconPlugin,
	escapeXml,
	expressionString,
	type IconPluginOptions,
} from '@blogger-hbs/internals';
import type { CompilePlugin } from 'blogger-hbs';
import type { SimpleIcon } from 'simple-icons';
import * as icons from 'simple-icons';

export interface SimpleIconsOptions extends IconPluginOptions {
	/** Default width and height, `24` by default. */
	size?: number;
	/** Default fill color, `currentColor` by default. */
	color?: string;
	/**
	 * Fill each icon with the color of its brand, `#FF5722` for `blogger`,
	 * unless the icon is given a `color`. `false` by default.
	 */
	brandColor?: boolean;
	/**
	 * Note the license and the brand guidelines of each icon that has them,
	 * in a `<b:comment>` that is in the theme but not in the page. `true` by
	 * default.
	 */
	licenseNotes?: boolean;
}

/** Icons by slug, `blogger`, as Simple Icons names them. */
const ICONS = new Map(Object.values(icons).map((icon) => [icon.slug, icon]));

/**
 * Simple Icons brand icons as partials, `{{> simple-icons.github}}`, rendered
 * by a single includable that has to be in the theme once,
 * `{{> simple-icons.includable}}`. The includable is `@simple-icons` and an
 * unknown name renders an empty icon by default.
 */
export function pluginSimpleIcons(
	options: SimpleIconsOptions = {},
): CompilePlugin {
	const {
		id = '@simple-icons',
		fallback = false,
		include = [],
		size = 24,
		color = 'currentColor',
		brandColor = false,
		licenseNotes = true,
	} = options;

	return createIconPlugin(
		{
			name: 'simple-icons',
			icons: [...ICONS.keys()],
			iconsUrl: 'https://simpleicons.org',
			props: ['size', 'color', 'class'],
			svgAttributes: `aria-hidden='true' expr:fill='data:props.color ?: ${expressionString(color)}' expr:height='data:props.size ?: ${size}' expr:width='data:props.size ?: ${size}' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'`,
			renderIcon: async (slug) => {
				const icon = ICONS.get(slug);
				if (icon === undefined) {
					throw new Error(`Unknown icon '${slug}'`);
				}
				const fill = brandColor
					? ` expr:fill='data:props.color ?: "#${icon.hex}"'`
					: '';
				const note = licenseNotes ? licenseNote(icon) : '';
				return `${note}<path d='${escapeXml(icon.path)}'${fill}/>`;
			},
		},
		{ id, fallback, include },
	);
}

/**
 * The license and the brand guidelines of an icon, when it has any:
 * `<b:comment><!--[ Example | License: CC-BY-4.0, https://spdx.org/licenses/CC-BY-4.0 ]--></b:comment>`.
 */
function licenseNote({ title, license, guidelines }: SimpleIcon): string {
	const parts = [
		license && `License: ${license.type}, ${license.url}`,
		guidelines && `Guidelines: ${guidelines}`,
	].filter(Boolean);
	if (parts.length === 0) {
		return '';
	}
	return `<b:comment><!--[ ${inComment([title, ...parts].join(' | '))} ]--></b:comment>`;
}

/** The text with `--`, which a comment cannot hold, written `-%2D`: URLs keep their meaning. */
function inComment(text: string): string {
	return text.replace(/(?<=-)-/g, '%2D');
}
