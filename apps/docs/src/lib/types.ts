import type { IconName } from './ui/lucide';

export interface PageLink {
	title: string;
	url: string;
	/** Set only when it differs from the current page's topic. */
	topic?: string;
}

/** An author as written in the frontmatter. */
export interface PageAuthor {
	name?: string;
	url?: string;
	github?: string;
}

/** A {@link PageAuthor} with its missing fields filled in: the name from the GitHub username, the URL from the profile. */
export interface Author {
	name: string;
	url?: string;
	/** The GitHub username. */
	github?: string;
}

export interface NavLink {
	name: string;
	url: string;
	icon?: IconName;
}
