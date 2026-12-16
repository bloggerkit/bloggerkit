import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { compileTemplate, renderTemplate } from 'blogger-hbs';
import { assert, describe, onTestFinished, test } from 'vitest';
import {
	createIconPlugin,
	type IconPluginOptions,
	type IconSet,
} from './icon-plugin';

const set: IconSet = {
	name: 'shapes',
	icons: ['circle', 'square'],
	iconsUrl: 'https://example.com/icons',
	props: ['size', 'class'],
	svgAttributes: "viewBox='0 0 24 24'",
	renderIcon: async (name) => `<path d='${name}'/>`,
};

const defaults: Required<IconPluginOptions> = {
	id: '@shapes',
	fallback: 'circle',
	include: [],
};

async function render(
	source: string,
	options: Partial<IconPluginOptions> = {},
): Promise<string> {
	const root = await fs.mkdtemp(path.join(os.tmpdir(), 'internals-'));
	onTestFinished(() => fs.rm(root, { recursive: true, force: true }));
	await fs.writeFile(path.join(root, 'index.hbs'), source);
	const compiled = await compileTemplate({
		root,
		plugins: [createIconPlugin(set, { ...defaults, ...options })],
	});
	return renderTemplate({ ...compiled, context: {} });
}

async function renderError(
	source: string,
	options: Partial<IconPluginOptions> = {},
): Promise<string> {
	try {
		await render(source, options);
	} catch (error) {
		return (error as Error).message;
	}
	assert.fail(`expected an error for ${source}`);
}

describe('createIconPlugin', () => {
	test('renders the icons used and included, once each, sorted', async () => {
		const output = await render(
			'<a>{{> shapes.square size=16}}{{> shapes.includable}}</a>',
			{ include: ['square', 'circle'] },
		);
		assert.strictEqual(
			output,
			`<a><b:include data='{ name: "square", size: "16" }' name='@shapes'/>
<b:includable id='@shapes' var='props'>
  <svg viewBox='0 0 24 24'>
    <b:class cond='data:props.class' expr:name='data:props.class'/>
    <b:switch var='data:props.name'>
      <b:case value='circle'/>
      <path d='circle'/>

      <b:case value='square'/>
      <path d='square'/>

      <b:default/>
      <path d='circle'/>
    </b:switch>
  </svg>
</b:includable>
</a>`,
		);
	});

	test('names the plugin, the props and the icons in its errors', async () => {
		assert.strictEqual(
			await renderError('<a>{{> shapes.sqare color="red"}}</a>'),
			"Plugin 'shapes': Unknown icon:\n  'sqare' (./index.hbs:1:4), did you mean 'square'?\nSee the icons at https://example.com/icons",
		);
		assert.match(
			await renderError(
				'<a>{{> shapes.square colour="red"}}{{> shapes.includable}}</a>',
			),
			/^Plugin 'shapes': Unknown prop 'colour' of icon 'square' The props are size, class/,
		);
	});

	test('checks its options when it is created', () => {
		assert.throws(
			() => createIconPlugin(set, { ...defaults, fallback: 'triangle' }),
			/^Plugin 'shapes': Unknown fallback icon:\n {2}'triangle'/,
		);
		assert.throws(
			() => createIconPlugin(set, { ...defaults, include: ['sqare'] }),
			/^Plugin 'shapes': Unknown included icon:\n {2}'sqare', did you mean 'square'\?/,
		);
		assert.throws(
			() => createIconPlugin(set, { ...defaults, id: 'a b' }),
			"Plugin 'shapes': Invalid includable id 'a b'",
		);
	});
});
