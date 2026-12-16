import {
	createIconPlugin,
	escapeXml,
	expressionString,
	type IconPluginOptions,
} from '@blogger-hbs/internals';
import type { LucideIconData } from '@lucide/icons';
import { lucideDynamicIconImports } from '@lucide/icons/dynamic';
import type { CompilePlugin } from 'blogger-hbs';

type IconName = keyof typeof lucideDynamicIconImports;
type IconNode = LucideIconData['node'][number];

export interface LucideOptions extends IconPluginOptions<IconName> {
	/** Default width and height, `24` by default. */
	size?: number;
	/** Default stroke color, `currentColor` by default. */
	stroke?: string;
	/** Default stroke width, `2` by default. */
	strokeWidth?: number;
}

const ICON_NAMES = Object.keys(lucideDynamicIconImports);

/** Icon data by name, kept between compilations, for example when watching. */
const cache = new Map<string, Promise<LucideIconData>>();

/**
 * Lucide icons as partials, `{{> lucide.house}}`, rendered by a single
 * includable that has to be in the theme once, `{{> lucide.includable}}`.
 * The includable is `@lucide` and the fallback icon `circle-slash` by default.
 */
export function pluginLucide(options: LucideOptions = {}): CompilePlugin {
	const {
		id = '@lucide',
		fallback = 'circle-slash',
		include = [],
		size = 24,
		stroke = 'currentColor',
		strokeWidth = 2,
	} = options;

	return createIconPlugin(
		{
			name: 'lucide',
			icons: ICON_NAMES,
			iconsUrl: 'https://lucide.dev/icons',
			props: ['size', 'stroke', 'strokeWidth', 'class'],
			svgAttributes: `aria-hidden='true' expr:height='data:props.size ?: ${size}' expr:stroke='data:props.stroke ?: ${expressionString(stroke)}' expr:stroke-width='data:props.strokeWidth ?: ${strokeWidth}' expr:width='data:props.size ?: ${size}' fill='none' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'`,
			renderIcon: async (name) =>
				(await loadIcon(name as IconName)).node.map(nodeToXml).join(''),
		},
		{ id, fallback, include },
	);
}

function loadIcon(name: IconName): Promise<LucideIconData> {
	let icon = cache.get(name);
	if (icon === undefined) {
		icon = lucideDynamicIconImports[name]().then((module) => module.default);
		cache.set(name, icon);
	}
	return icon;
}

function nodeToXml([name, props = {}, children = []]: IconNode): string {
	const attributes = Object.entries(props)
		.filter(([prop, value]) => prop !== 'key' && value != null)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([prop, value]) => ` ${prop}='${escapeXml(String(value))}'`)
		.join('');
	const content = (children as IconNode[]).map(nodeToXml).join('');

	return content
		? `<${name}${attributes}>${content}</${name}>`
		: `<${name}${attributes}/>`;
}
