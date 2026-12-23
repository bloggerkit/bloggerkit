import type { icons } from '@lucide/astro';

/**
 * The name of a Lucide icon, e.g. `FileCode`.
 *
 * @see https://lucide.dev/icons
 */
export type IconName = keyof typeof icons;

/** An icon as stored in its `@lucide/astro` module. */
interface LucideIconData {
	/** Kebab-case, e.g. `file-code`, used in the `lucide-*` classes. */
	name: string;
	/** Former names, also added as `lucide-*` classes. */
	aliases?: string[];
	/** View box size. */
	size?: number;
	/** SVG children as `[tag, attributes]`. */
	node: [string, Record<string, string>][];
}

/**
 * The icon files as text, each loaded only when needed. Importing anything from `@lucide/astro` instead loads all
 * ~1,900 icon modules, which added seconds to every build.
 */
const iconSources = import.meta.glob<string>(
	'/node_modules/@lucide/astro/src/icons/*.ts',
	{ query: '?raw', import: 'default' },
);
const iconSource = (file: string) =>
	iconSources[`/node_modules/@lucide/astro/src/icons/${file}.ts`]?.();
const ICON_DATA = /^const iconData: LucideIconData = (\{.*\});$/m;

/**
 * The package's list of icons and their files. Read at module load (top-level `await`), so checking a name stays
 * synchronous.
 */
const iconIndex = await iconSource('index');
if (iconIndex === undefined) {
	throw new Error('Could not find the Lucide icon index in @lucide/astro');
}
/**
 * The file name of each icon.
 *
 * @example
 * `FileCode` → `file-code`
 */
const iconFiles = new Map(
	[
		...iconIndex.matchAll(
			/export \{ default as (\w+) \} from '\.\/([\w-]+)';/g,
		),
	].map(([, name, file]) => [name, file]),
);
const loaded = new Map<string, Promise<LucideIconData>>();

export function isIconName(name: string): name is IconName {
	return iconFiles.has(name);
}

async function readIcon(name: string, file: string): Promise<LucideIconData> {
	const source = await iconSource(file);
	const json = source && ICON_DATA.exec(source)?.[1];
	if (json === undefined) {
		throw new Error(`Could not read the Lucide icon ${name} from ${file}.ts`);
	}
	return JSON.parse(json) as LucideIconData;
}

/**
 * Reads an icon. Each file is read once.
 *
 * @returns The icon, or `undefined` for an unknown name.
 */
export function findLucideIcon(
	name: string,
): Promise<LucideIconData | undefined> {
	const file = iconFiles.get(name);
	if (file === undefined) {
		return Promise.resolve(undefined);
	}
	let icon = loaded.get(file);
	if (icon === undefined) {
		icon = readIcon(name, file);
		loaded.set(file, icon);
	}
	return icon;
}
