---
"@blogger-hbs/internals": patch
---

A new package with the code shared by the blogger-hbs plugins. It is internal and has no stable API:

- `createIconPlugin` makes an icon plugin, with its includable, its partials and the checks of its names, props and options
- `closest` suggests the name a typo was meant to be
- `escapeXml` escapes text for XML
