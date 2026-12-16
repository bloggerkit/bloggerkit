---
"blogger-hbs": patch
---

Template imports take the context they render with as `ctx`:

- `{{import "./card.hbs" ctx=post}}` renders `card.hbs` with `post`, and `ctx=(object title="Hi")` with the values given
- An import block given `ctx` keeps its own context, the one the imported template gives to `{{> @partial-block}}`
- `ctx` on a script, style or data import fails the build
