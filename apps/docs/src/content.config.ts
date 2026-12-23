import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { contentDir, fileToSlug } from './lib/routes';
import { levelNames } from './lib/ui/levels';
import { type IconName, isIconName } from './lib/ui/lucide';

const githubUsername = z
	.string()
	.regex(/^[A-Za-z\d](?:[A-Za-z\d-]{0,37}[A-Za-z\d])?$/, {
		message: 'not a GitHub username',
	});

/**
 * A GitHub username, or an object with a name, a username or both. The username gives the photo, and stands in for a
 * missing name and URL.
 *
 * @example
 * - `octocat`
 * - `{ name: 'Mona', github: 'octocat', url: 'https://example.com' }`
 */
const pageAuthor = z.union(
	[
		githubUsername.transform((github) => ({ github })),
		z
			.object({
				name: z.string().trim().min(1).optional(),
				github: githubUsername.optional(),
				url: z.url().optional(),
			})
			.refine((who) => who.name !== undefined || who.github !== undefined, {
				message: 'an author needs a `name`, a `github` username, or both',
			}),
	],
	{
		error:
			'an author is a GitHub username, `kumardeo`, or `{ name, github, url }` with a name, a username or both: `{ name: Jane Doe, github: janedoe }`',
	},
);

/**
 * A date that fails the build when it is invalid or in the future.
 *
 * @param field The frontmatter field, named in the error.
 */
const pageDate = (field: string) =>
	z.coerce
		.date({ error: `\`${field}\` must be a date: \`${field}: 2026-10-26\`` })
		.refine((date) => date <= new Date(), {
			message: `\`${field}\` is in the future`,
		});

export const collections = {
	docs: defineCollection({
		loader: glob({
			pattern: '**/[^_]*.{md,mdx}',
			base: contentDir,
			// `theme-xml/tags/loops.mdx` → `docs/theme-xml/tags/loops`, served at `/docs/...`
			generateId: ({ entry }) => `docs/${fileToSlug(entry)}`.replace(/\/$/, ''),
		}),
		schema: z
			.object({
				title: z.string(),
				description: z
					.string()
					.max(160, {
						message:
							'`description` is longer than 160 characters, search engines cut it',
					})
					.optional(),
				/** A Lucide icon name, e.g. `Info`. */
				icon: z
					.custom<IconName>(
						(name) => typeof name === 'string' && isIconName(name),
						{ message: 'Unknown Lucide icon, see https://lucide.dev/icons' },
					)
					.optional(),
				level: z.enum(levelNames).optional(),
				/** Slugs of pages to read first, e.g. `theme-xml/tags/loops`. */
				prerequisites: z.array(z.string()).optional(),
				/** The day the page goes live. */
				published: pageDate('published'),
				/** The day the facts or examples last changed. Not set for typo fixes. */
				updated: pageDate('updated').optional(),
				/** Defaults to the site author. */
				authors: z.array(pageAuthor).min(1).optional(),
			})
			.refine(
				(page) => page.updated === undefined || page.updated > page.published,
				{
					message: '`updated` must be later than `published`',
					path: ['updated'],
				},
			),
	}),
};
