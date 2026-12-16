import { escapeXml } from './xml';

/**
 * The text as a string of a Blogger expression, in an attribute between
 * single quotes: `a"b` → `"a\&quot;b"`, read `"a\"b"`, and `a'b` → `"a&apos;b"`.
 *
 * @throws {RangeError} If the text has a line break or ends with a backslash,
 * which a Blogger string can not hold.
 */
export function expressionString(text: string): string {
	if (/[\r\n]|\\$/.test(text)) {
		throw new RangeError(
			`A Blogger string can not hold a line break or end with a backslash, got: ${JSON.stringify(text)}`,
		);
	}
	return `"${escapeXml(text).replaceAll('&quot;', '\\&quot;')}"`;
}
