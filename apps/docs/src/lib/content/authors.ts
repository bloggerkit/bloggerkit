import { author } from '../site';
import type { Author, PageAuthor } from '../types';

/**
 * Fills in the missing fields of a page's authors.
 *
 * Names are not compared with the site author's, since someone else can have the same name.
 *
 * @param authors The authors in the frontmatter. Defaults to the site author.
 * @returns The authors. One with the site author's GitHub username or URL is the {@link author} object itself, so it can
 * be compared by reference.
 */
export function getPageAuthors(authors: PageAuthor[] | undefined): Author[] {
	return (authors ?? [author]).map((who): Author => {
		if (
			who.github?.toLowerCase() === author.github.toLowerCase() ||
			(who.url !== undefined && who.url === author.url)
		) {
			return author;
		}
		const { github } = who;
		const url =
			who.url ?? (github ? `https://github.com/${github}` : undefined);
		return {
			// The schema requires a name or a username
			name: who.name ?? (github as string),
			...(url && { url }),
			...(github && { github }),
		};
	});
}
