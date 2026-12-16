---
"blogger-hbs": patch
---

Import blocks take a block parameter, and data can have a block:

- `{{#import "./list.hbs" as |post|}}` names the value the imported template gives to `{{> @partial-block value}}`, which is also the context of the block
- `{{#import "./data.json" as |data|}}` renders the block with the data as its context and its block parameter
- More than one block parameter fails the build, as `{{else}}` does
