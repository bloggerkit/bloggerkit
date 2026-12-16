import { assert, describe, test } from 'vitest';
import { expressionString } from './expression';

describe('expressionString', () => {
	test.each([
		['red', '"red"'],
		['a"b', '"a\\&quot;b"'],
		["a'b&c", '"a&apos;b&amp;c"'],
		['a\\b', '"a\\b"'],
		['a\\"b', '"a\\\\&quot;b"'],
		['', '""'],
	])('%s is %s', (value, string) => {
		assert.strictEqual(expressionString(value), string);
	});

	test.each(['a\\', 'a\nb', 'a\rb'])(
		'rejects %j, which a string can not hold',
		(value) => {
			assert.throws(
				() => expressionString(value),
				`A Blogger string can not hold a line break or end with a backslash, got: ${JSON.stringify(value)}`,
			);
		},
	);
});
