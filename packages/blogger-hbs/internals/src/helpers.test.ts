import { assert, describe, test } from 'vitest';
import { closest } from './suggest';
import { escapeXml } from './xml';

describe('closest', () => {
	test.each([
		['mneu', 'menu'],
		['hous', 'house'],
		['menus', 'menu'],
		['xyz', undefined],
	])('%s is %o', (name, match) => {
		assert.strictEqual(closest(name, ['house', 'menu', 'mail']), match);
	});
});

describe('escapeXml', () => {
	test('escapes the five characters of XML', () => {
		assert.strictEqual(
			escapeXml(`<a href="x">'&'</a>`),
			'&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;',
		);
	});
});
