/**
 * @file The user's theme choice, stored in `localStorage`, and the theme it resolves to, set as `data-theme` on `<html>`.
 */

export const themeChoices = ['light', 'dark', 'auto'] as const;
export type ThemeChoice = (typeof themeChoices)[number];
export type Theme = Exclude<ThemeChoice, 'auto'>;

/** The browser `theme-color` per theme. Must match the `--background` color of the theme. */
export const themeColors: Record<Theme, string> = {
	dark: '#121212',
	light: '#f5f5f5',
};

const storageKey = 'theme';
/** Fired on `document` when the choice changes in this tab. */
export const themeChangeEvent = 'theme-change';

export const isThemeChoice = (value: unknown): value is ThemeChoice =>
	themeChoices.includes(value as ThemeChoice);

/**
 * Reads the stored choice.
 *
 * @returns The choice, or `auto` if nothing is stored or storage is blocked.
 */
export function readChoice(): ThemeChoice {
	try {
		const stored = localStorage.getItem(storageKey);
		return isThemeChoice(stored) ? stored : 'auto';
	} catch {
		return 'auto';
	}
}

/** The theme of a choice. `auto` follows the system preference. */
export function resolveTheme(choice: ThemeChoice): Theme {
	if (choice !== 'auto') {
		return choice;
	}
	return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

/**
 * Sets the theme of a document.
 *
 * @param doc The current document, or one about to be swapped in.
 */
export function applyTheme(doc: Document, theme: Theme): void {
	doc.documentElement.setAttribute('data-theme', theme);
	doc
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', themeColors[theme]);
}

/** Stores the choice and fires {@link themeChangeEvent}. */
export function chooseTheme(choice: ThemeChoice): void {
	try {
		localStorage.setItem(storageKey, choice);
	} catch {}
	document.dispatchEvent(new CustomEvent(themeChangeEvent));
}

/**
 * Listens for theme changes from outside this page.
 *
 * @param listener Called when the choice changes in another tab or the system theme changes.
 */
export function onExternalThemeChange(listener: () => void): void {
	matchMedia('(prefers-color-scheme: light)').addEventListener(
		'change',
		listener,
	);
	addEventListener('storage', (event) => {
		if (event.key === storageKey) {
			listener();
		}
	});
}
