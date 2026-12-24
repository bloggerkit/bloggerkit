# blogger-layout

Ready-made styles for the Layout editor of Blogger themes, the page of the dashboard where the blog owner arranges widgets.

Each style is one CSS file. Its rules start with `body#layout`, which only exists in the Layout editor, so the blog itself is never affected.

## Styles

| Style               | Look                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| [`modern`](#modern) | Rounded section boxes and compact widget boxes, labeled with their type |

## Installation

```bash
npm install blogger-layout
```

```bash
yarn add blogger-layout
```

```bash
pnpm add blogger-layout
```

## Usage

Pick one style and put its CSS in the `<b:template-skin>` of the theme. The Layout editor ignores `<b:skin>` and `<style>`. The examples use `modern`.

### With blogger-hbs

Import the style as raw CSS:

```hbs
<b:template-skin><![CDATA[{{import "blogger-layout/modern.css" style:raw=true}}]]></b:template-skin>
```

### In a theme edited by hand

Copy the content of the minified file, such as [`modern.min.css`](https://cdn.jsdelivr.net/npm/blogger-layout/dist/modern.min.css), into the theme, after `<b:skin>`:

```xml
<b:template-skin><![CDATA[
/* the content of the file */
]]></b:template-skin>
```

If your theme already has a `<b:template-skin>`, put the CSS at its start, so your own rules come after it.

## `modern`

### Section classes

Add these to the `class` of a `<b:section>`:

| Class               | In the Layout editor                                     |
| ------------------- | -------------------------------------------------------- |
| `bl-grid`           | Shows the widgets in two columns                         |
| `bl-grid bl-cols-3` | Shows the widgets in three columns                       |
| `bl-no-title`       | Hides the title of the section                           |
| `bl-no-desc`        | Hides the type before the widget titles, such as `HTML:` |
| `bl-no-edit`        | Hides the edit button of the widgets                     |
| `bl-no-elem`        | Hides the element, works on any element of the theme     |

Use `bl-grid` only when all the widgets of the section are locked, since widgets are harder to drag in a grid:

```xml
<b:section class='bl-grid' id='settings' name='Theme settings' showaddelement='false'>
  <b:widget id='LinkList1' locked='true' title='Social links' type='LinkList' version='2' visible='true'/>
  <b:widget id='HTML1' locked='true' title='Copyright text' type='HTML' version='2' visible='true'/>
</b:section>
```

These classes only change how the editor looks. A widget without its edit button is not protected.

### Customization

Write your own rules after the style. To change the text of the banners above and below the sections:

```css
body#layout::before {
  content: "My Theme 1.0";
}
body#layout::after {
  content: "Read the guide before editing";
}
```

Use `display: none` to remove one. Properties set with `!important`, such as the page width, need it in your rule too:

```css
body#layout {
  max-width: 1280px !important;
}
```

## License

[MIT](./LICENSE.md)
