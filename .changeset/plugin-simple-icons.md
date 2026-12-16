---
"@blogger-hbs/plugin-simple-icons": patch
---

A new plugin with the Simple Icons brand icons as partials, `{{> simple-icons.github}}`:

- Only the icons used and included are in the theme, in a single includable
- Icons are filled with `currentColor`, or with their brand color with `brandColor`
- The license and the brand guidelines of an icon that has them are noted in a `<b:comment>`, in the theme but not in the page
- Unknown icon names and props fail the build with the closest name
