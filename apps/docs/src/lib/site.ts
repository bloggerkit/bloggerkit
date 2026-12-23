import { contentDir } from './routes';

/** @file The settings of the site. Build-time only, not for browser code. */

export const appName = 'Blogger Kit';
export const appDescription =
	'Guides and references for building on Blogger: the theme language, Blogger tools and the Blogger Kit packages.';
/** What the site is, in a few words. */
export const appTagline = 'Docs for building on Blogger';
/** The site author, credited on pages without their own authors. */
export const author = {
	name: 'Deo Kumar',
	url: 'https://github.com/kumardeo',
	github: 'kumardeo',
};

/** The first year of the copyright. */
export const copyrightSince = 2026;

/** The address of the site. */
export const site = new URL(import.meta.env.SITE);

export const publisher = {
	name: 'Fineshop Design',
	url: 'https://fineshopdesign.com/',
	/** 512×512. Absolute, since search engines read it outside the site. */
	logo: new URL('/fineshopdesign-logo.png', site).href,
};

const gitConfig = {
	user: 'bloggerkit',
	repo: 'bloggerkit',
	branch: 'main',
	/** Path of this project in the monorepo. */
	projectDir: 'apps/docs',
};
export const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
/** The copyright line of the license. */
export const copyrightNotice = `Copyright (c) ${copyrightSince}-present ${author.name} (${publisher.name}) and ${appName} contributors`;

/** The licenses of the docs: `text` for their text, `code` for the code examples and the site source. */
export const license = {
	text: {
		name: 'CC BY 4.0',
		url: 'https://creativecommons.org/licenses/by/4.0/',
	},
	code: {
		name: 'MIT',
		url: `${githubUrl}/blob/${gitConfig.branch}/${gitConfig.projectDir}/LICENSE.md`,
	},
};

/**
 * The GitHub URL of a page's source.
 *
 * @param file The path in {@link contentDir}, e.g. `theme-xml/tags/loops.mdx`.
 */
export function getSourceUrl(file: string): string {
	return `${githubUrl}/blob/${gitConfig.branch}/${gitConfig.projectDir}/${contentDir}/${file}`;
}

/**
 * Chrome origin trial tokens. Chrome enables WebMCP only on origins with a token. Tokens are public, not secrets.
 *
 * @see https://developer.chrome.com/origintrials/
 */
export const originTrialTokens: string[] = [
	// WebMCP, for https://fineshop.app and its subdomains, until 2027-03-30
	'Ahxhwc7GZQVcXKmjx1efsXa61tiuX5gkzKIkzPngbUIDOL5saVQCSvDJcNkSCsda78l//Qd/S44jqKtV4+iRNAoAAABfeyJvcmlnaW4iOiJodHRwczovL2ZpbmVzaG9wLmFwcDo0NDMiLCJmZWF0dXJlIjoiV2ViTUNQIiwiZXhwaXJ5IjoxODA2MzY0ODAwLCJpc1N1YmRvbWFpbiI6dHJ1ZX0=',
];
