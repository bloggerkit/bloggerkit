import {
	type CompilePlugin,
	type Location,
	type PartialRequest,
	PluginError,
} from 'blogger-hbs';
import { closest } from './suggest';

/** The options every icon plugin has. */
export interface IconPluginOptions<Name extends string = string> {
	/** Id of the includable rendering the icons. */
	id?: string;
	/**
	 * Icon rendered for a name the includable does not know, which can only
	 * happen when the name comes from data. `false` renders an empty icon.
	 */
	fallback?: Name | false;
	/**
	 * Icons the includable renders even when no template uses them, for names
	 * that come from data: `['house', 'menu']`.
	 */
	include?: readonly Name[];
}

/** What makes an icon plugin: its icons and how it renders them. */
export interface IconSet {
	/** Name of the plugin, its icons are its partials: `{{> lucide.house}}`. */
	name: string;
	/** Every icon name. */
	icons: readonly string[];
	/** Where the icons can be browsed, for the message of an unknown name. */
	iconsUrl: string;
	/** Props of an icon partial passed on to the includable, `class` included. */
	props: readonly string[];
	/** Attributes of the `<svg>` of the includable, as written in XML. */
	svgAttributes: string;
	/** The elements of an icon, on a single line. */
	renderIcon(name: string): Promise<string>;
}

const INCLUDABLE = 'includable';
/** `{{> name}}`, not provided: an icon is `{{> name.icon}}`. */
const MAIN = '.';

/** Whether a partial of the plugin is an icon, `{{> lucide.house}}`. */
const isIconPartial = (name: string) => name !== INCLUDABLE && name !== MAIN;

/**
 * Icons as partials, `{{> name.icon}}`, rendered by a single includable that
 * has to be in the theme once, `{{> name.includable}}`. Only the icons used
 * and included are in it.
 *
 * @throws If `id` is not a valid includable id, or `fallback` or an icon of
 * `include` is not an icon.
 */
export function createIconPlugin(
	set: IconSet,
	options: Required<IconPluginOptions>,
): CompilePlugin {
	const { name: plugin, props } = set;
	const { id, fallback, include } = options;
	const names = new Set(set.icons);
	const isIcon = (name: string) => names.has(name);
	const fail = (message: string) =>
		new PluginError(`Plugin '${plugin}': ${message}`, { plugin });
	const unknownIcons = (icons: readonly PartialRequest[], label: string) =>
		describeUnknownIcons(icons, label, set);

	if (typeof id !== 'string' || !/^[\w@.-]+$/.test(id)) {
		throw fail(`Invalid includable id '${String(id)}'`);
	}
	if (fallback !== false && !isIcon(fallback)) {
		throw fail(unknownIcons([{ name: fallback, usages: [] }], 'fallback icon'));
	}
	if (
		!Array.isArray(include) ||
		include.some((name) => typeof name !== 'string')
	) {
		throw fail(`Expected 'include' to be an array of icon names`);
	}
	const unknownIncluded = include.filter((name) => !isIcon(name));
	if (unknownIncluded.length > 0) {
		throw fail(
			unknownIcons(
				unknownIncluded.map((name) => ({ name, usages: [] })),
				'included icon',
			),
		);
	}
	const included = [...new Set(include)];

	return {
		name: plugin,

		provide({ requests }, context) {
			const icons = requests.filter(({ name }) => isIconPartial(name));
			const unknown = icons.filter(({ name }) => !isIcon(name));
			if (unknown.length > 0) {
				context.error(unknownIcons(unknown, 'icon'));
			}

			for (const { name, usages } of icons) {
				for (const usage of usages) {
					for (const prop of Object.keys(usage.hash)) {
						if (!props.includes(prop)) {
							const match = closest(prop, props);
							context.error(
								`Unknown prop '${prop}' of icon '${name}'${match ? `, did you mean '${match}'?` : ''} The props are ${props.join(', ')}`,
								usage,
							);
						}
					}
				}
			}

			return Object.fromEntries(
				icons.map(({ name }) => [name, iconPartial(id, name, props)]),
			);
		},

		// the includable needs every icon used, which is only known now
		async finalize({ provided, missing, requests }, context) {
			const used = provided.filter(isIconPartial).sort();
			const icons = [...new Set([...used, ...included])].sort();

			if (!missing.includes(INCLUDABLE)) {
				const renders = `but not '{{> ${plugin}.${INCLUDABLE}}}', which renders them. Add it once to the theme`;
				if (used.length > 0) {
					const first = requests.find(({ name }) => isIconPartial(name));
					context.error(
						`Icons are used (${used.join(', ')}) ${renders}`,
						first?.usages[0],
					);
				} else if (included.length > 0) {
					context.error(
						`Icons are included (${[...included].sort().join(', ')}) ${renders}`,
					);
				}
				return;
			}

			const cases = await Promise.all(
				icons.map(
					async (name) =>
						`      <b:case value='${name}'/>\n      ${await set.renderIcon(name)}\n\n`,
				),
			);
			const fallbackBody =
				fallback === false ? '' : `      ${await set.renderIcon(fallback)}\n`;

			return {
				[INCLUDABLE]: `<b:includable id='${id}' var='props'>
  <svg ${set.svgAttributes}>
    <b:class cond='data:props.class' expr:name='data:props.class'/>
    <b:switch var='data:props.name'>
${cases.join('')}      <b:default/>
${fallbackBody}    </b:switch>
  </svg>
</b:includable>
`,
			};
		},
	};
}

/** `{{> lucide.house size=16}}` includes the includable with the props given. */
function iconPartial(
	id: string,
	name: string,
	props: readonly string[],
): string {
	const data = props
		.map((prop) => `{{#if ${prop}}}, ${prop}: "{{${prop}}}"{{/if}}`)
		.join('');
	return `<b:include data='{ name: "${name}"${data} }' name='${id}'/>\n`;
}

/** Lists the unknown icons with where they are first used and the closest names. */
function describeUnknownIcons(
	icons: readonly PartialRequest[],
	label: string,
	set: IconSet,
): string {
	const lines = icons.map(({ name, usages }) => {
		const [first] = usages;
		const match = closest(name, set.icons);
		return `  '${name}'${first ? ` (${describe(first)})` : ''}${match ? `, did you mean '${match}'?` : ''}`;
	});

	return `Unknown ${label}${icons.length > 1 ? 's' : ''}:\n${lines.join('\n')}\nSee the icons at ${set.iconsUrl}`;
}

function describe({ path, line, column }: Location): string {
	return line > 0 ? `${path}:${line}:${column}` : path;
}
