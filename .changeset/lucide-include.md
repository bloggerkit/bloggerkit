---
"@blogger-hbs/plugin-lucide": patch
---

`include` lists icons the includable renders even when no template uses them, for names that come from data, such as the links of a widget:

- `pluginLucide({ include: ['house', 'mail'] })` adds them to the includable, once each, with the icons the templates use
- An unknown name fails the build with the closest one: `Unknown included icon: 'mneu', did you mean 'menu'?`
- Included icons without `{{> lucide.includable}}` in the theme fail the build, as used icons do
