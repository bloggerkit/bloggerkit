---
"@blogger-hbs/internals": patch
"@blogger-hbs/plugin-lucide": patch
"@blogger-hbs/plugin-simple-icons": patch
---

Write the `stroke` option of `@blogger-hbs/plugin-lucide` and the `color` option of `@blogger-hbs/plugin-simple-icons` as Blogger expression strings:

- A `"` in the value no longer writes an invalid theme
- A value with a line break or ending with a backslash, which a Blogger string can not hold, throws a `RangeError`
- `@blogger-hbs/internals` adds `expressionString`
