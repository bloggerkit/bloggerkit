/**
 * A count with its noun, which gets an `s` unless the count is 1.
 *
 * @example
 * - `3, 'page'` → `3 pages`
 * - `1, 'page'` → `1 page`
 */
export function plural(count: number, noun: string): string {
	return `${count} ${count === 1 ? noun : `${noun}s`}`;
}
