# @blogger-hbs/plugin-simple-icons

[Simple Icons](https://simpleicons.org) brand icons for [blogger-hbs](../core) themes.

> [!WARNING]
> `@blogger-hbs/plugin-simple-icons` is experimental, like `blogger-hbs`. Its API, options and output can change in any release.

- Icons are partials, `{{> simple-icons.github}}`, rendered by a single `<b:includable>` that only contains the icons used.
- Unknown icon names and props fail the build with where they are used and the closest name.

The icons are brand logos and trademarks of their owners. See the [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) before using them.

## Usage

```sh
pnpm add -D blogger-hbs @blogger-hbs/plugin-simple-icons
```

```ts
// blogger-hbs.config.ts
import { pluginSimpleIcons } from '@blogger-hbs/plugin-simple-icons';
import { defineConfig } from 'blogger-hbs';

export default defineConfig({
	entry: 'src/index.hbs',
	plugins: [pluginSimpleIcons()],
});
```

Add the includable once to the theme, in the `Common` default markup so that it can be included from anywhere, then use the icons by their slug, as listed on [simpleicons.org](https://simpleicons.org):

```hbs
<b:defaultmarkups>
  <b:defaultmarkup type='Common'>
    {{> simple-icons.includable}}
  </b:defaultmarkup>
</b:defaultmarkups>

{{> simple-icons.github}}
{{> simple-icons.blogger size=16 color="#FF5722" class="icon"}}
```

Blogger only accepts a `<b:includable>` in a widget or a default markup, a widget's own includables can only be used in that widget.

Each icon becomes `<b:include data='{ name: "blogger", size: "16", color: "#FF5722", class: "icon" }' name='@simple-icons'/>`. The props are `size`, `color` and `class`.

## Brand colors

Icons are filled with `currentColor`. With `brandColor`, each icon is filled with the color of its brand instead, unless it is given a `color`:

```ts
pluginSimpleIcons({ brandColor: true });
```

## License notes

Some icons have a license of their own or brand guidelines. The includable notes them next to the icon, in a `<b:comment>` that is in the theme but not in the page:

```xml
<b:case value='ada'/>
<b:comment><!--[ Ada | License: CC0-1.0, https://spdx.org/licenses/CC0-1.0 | Guidelines: https://… ]--></b:comment><path d='…'/>
```

A note only says where the terms are. It does not grant a license, and it is not an attribution. `licenseNotes: false` leaves the notes out.

## Icons from data

The includable only renders the icons the templates use, to keep the theme small. An icon whose name comes from data, such as a link of a widget, renders an empty icon unless it is listed in `include`:

```ts
pluginSimpleIcons({ include: ['facebook', 'github', 'x'] });
```

```xml
<b:loop values='data:links' var='link'>
  <b:include data='{ name: data:link.icon, size: 16 }' name='@simple-icons'/>
</b:loop>
```

## Options

| Option         | Default           | Description                                                                       |
| -------------- | ----------------- | --------------------------------------------------------------------------------- |
| `id`           | `'@simple-icons'` | Id of the includable rendering the icons.                                         |
| `fallback`     | `false`           | Icon rendered for a name the includable does not know, `false` for an empty icon. |
| `include`      | `[]`              | Icons rendered even when no template uses them, for names that come from data.    |
| `size`         | `24`              | Default width and height.                                                         |
| `color`        | `'currentColor'`  | Default fill color.                                                               |
| `brandColor`   | `false`           | Fill each icon with the color of its brand, unless it is given a `color`.         |
| `licenseNotes` | `true`            | Note the license and the brand guidelines of each icon that has them.             |
