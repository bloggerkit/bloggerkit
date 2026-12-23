/** @file Sets the theme before first paint. Runs only once, so a swap listener themes later pages. */

import { applyTheme, readChoice, resolveTheme } from './state';

applyTheme(document, resolveTheme(readChoice()));
// Theme the incoming document before it is shown, to avoid a flash
document.addEventListener('astro:before-swap', (event) =>
	applyTheme(event.newDocument, resolveTheme(readChoice())),
);
