import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { compileTemplate, renderTemplate } from 'blogger-hbs';
import { siActiveloop, siAda, siBlogger } from 'simple-icons';
import { assert, describe, onTestFinished, test } from 'vitest';
import { pluginSimpleIcons, type SimpleIconsOptions } from './plugin';

async function render(
	source: string,
	options?: SimpleIconsOptions,
): Promise<string> {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), 'plugin-simple-icons-'));
	onTestFinished(() => fs.rm(root, { recursive: true, force: true }));
	await fs.writeFile(path.join(root, 'index.hbs'), source);
	const compiled = await compileTemplate({
		root,
		plugins: [pluginSimpleIcons(options)],
	});
	return renderTemplate({ ...compiled, context: {} });
}

/** The `<b:case>` values of the includable, in order. */
function cases(output: string): string[] {
	return [...output.matchAll(/<b:case value='([^']+)'\/>/g)].map(
		(match) => match[1],
	);
}

describe('icons', () => {
	test('includes the includable with the slug and the props given', async () => {
		const output = await render(
			'<a>{{> simple-icons.github size=16 color="red" class="icon"}}{{> simple-icons.includable}}</a>',
		);
		assert.include(
			output,
			`<b:include data='{ name: "github", size: "16", color: "red", class: "icon" }' name='@simple-icons'/>`,
		);
	});

	test('accepts slugs that start with a digit or have an underscore', async () => {
		const output = await render(
			'<a>{{> simple-icons.1password}}{{> simple-icons.hive_blockchain}}{{> simple-icons.includable}}</a>',
		);
		assert.deepEqual(cases(output), ['1password', 'hive_blockchain']);
	});

	test('reports an unknown slug with the closest one', async () => {
		try {
			await render(
				'<a>{{> simple-icons.githb}}{{> simple-icons.includable}}</a>',
			);
		} catch (error) {
			assert.match(
				(error as Error).message,
				/^Plugin 'simple-icons': Unknown icon:\n {2}'githb' \(\.\/index\.hbs:1:4\), did you mean 'github'\?\nSee the icons at https:\/\/simpleicons\.org/,
			);
			return;
		}
		assert.fail('expected an unknown icon to fail');
	});
});

describe('includable', () => {
	test('renders the path of each icon, filled with the current color', async () => {
		const output = await render(
			'<a>{{> simple-icons.blogger}}{{> simple-icons.includable}}</a>',
		);
		assert.include(
			output,
			`<svg aria-hidden='true' expr:fill='data:props.color ?: "currentColor"' expr:height='data:props.size ?: 24' expr:width='data:props.size ?: 24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'>`,
		);
		assert.include(
			output,
			`<b:case value='blogger'/>\n      <path d='${siBlogger.path}'/>\n`,
		);
	});

	test('renders an empty icon for an unknown name by default', async () => {
		const output = await render('<a>{{> simple-icons.includable}}</a>');
		assert.match(output, /<b:default\/>\n\s*<\/b:switch>/);
	});
});

describe('options', () => {
	test('size and color', async () => {
		const output = await render('<a>{{> simple-icons.includable}}</a>', {
			size: 20,
			color: '#333',
		});
		assert.include(
			output,
			`expr:fill='data:props.color ?: "#333"' expr:height='data:props.size ?: 20'`,
		);
	});

	test('writes a quote in the color as one of the expression string', async () => {
		const output = await render('<a>{{> simple-icons.includable}}</a>', {
			color: 'a"b',
		});
		assert.include(output, `expr:fill='data:props.color ?: "a\\&quot;b"'`);
	});

	test('rejects a color that a string can not hold', () => {
		assert.throws(
			() => pluginSimpleIcons({ color: 'a\nb' }),
			/^A Blogger string can not hold a line break or end with a backslash/,
		);
	});

	test('brand colors, unless an icon is given a color', async () => {
		const output = await render(
			'<a>{{> simple-icons.blogger}}{{> simple-icons.includable}}</a>',
			{ brandColor: true },
		);
		assert.include(
			output,
			`<path d='${siBlogger.path}' expr:fill='data:props.color ?: "#${siBlogger.hex}"'/>`,
		);
	});

	test('icons to include and a fallback icon', async () => {
		const output = await render('<a>{{> simple-icons.includable}}</a>', {
			include: ['github', 'blogger'],
			fallback: 'blogger',
		});
		assert.deepEqual(cases(output), ['blogger', 'github']);
		assert.include(
			output,
			`<b:default/>\n      <path d='${siBlogger.path}'/>\n`,
		);
	});

	test('rejects unknown icons to include', () => {
		assert.throws(
			() => pluginSimpleIcons({ include: ['githb'] }),
			/^Plugin 'simple-icons': Unknown included icon:\n {2}'githb', did you mean 'github'\?/,
		);
	});

	test('license notes, unless turned off', async () => {
		const source =
			'<a>{{> simple-icons.ada}}{{> simple-icons.blogger}}{{> simple-icons.includable}}</a>';
		const note = `<b:comment><!--[ Ada | License: ${siAda.license?.type}, ${siAda.license?.url} | Guidelines: ${siAda.guidelines} ]--></b:comment><path d='${siAda.path}'/>`;
		assert.include(await render(source), note);
		assert.include(
			await render(source),
			`<b:case value='blogger'/>\n      <path d='${siBlogger.path}'/>`,
		);
		assert.notInclude(
			await render(source, { licenseNotes: false }),
			'<b:comment>',
		);
	});

	test('writes the -- a comment cannot hold as -%2D', async () => {
		const output = await render(
			'<a>{{> simple-icons.activeloop}}{{> simple-icons.includable}}</a>',
		);
		assert.include(siActiveloop.guidelines, '--');
		assert.include(
			output,
			`Guidelines: ${siActiveloop.guidelines?.replaceAll('--', '-%2D')} ]-->`,
		);
	});
});
