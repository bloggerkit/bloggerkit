# @blogger-hbs/plugin-simple-icons

## 0.0.1

### Patch Changes

- [#64](https://github.com/bloggerkit/bloggerkit/pull/64) [`9d15ccb`](https://github.com/bloggerkit/bloggerkit/commit/9d15ccb44f7fafa5559545f855ebb5fb4ba580dd) Thanks [@kumardeo](https://github.com/kumardeo)! - Write the `stroke` option of `@blogger-hbs/plugin-lucide` and the `color` option of `@blogger-hbs/plugin-simple-icons` as Blogger expression strings:
  
  - A `"` in the value no longer writes an invalid theme
  - A value with a line break or ending with a backslash, which a Blogger string can not hold, throws a `RangeError`
  - `@blogger-hbs/internals` adds `expressionString`

- [#63](https://github.com/bloggerkit/bloggerkit/pull/63) [`d7161b4`](https://github.com/bloggerkit/bloggerkit/commit/d7161b421b631d525bfe9689f586bab5b737c3eb) Thanks [@kumardeo](https://github.com/kumardeo)! - A new plugin with the Simple Icons brand icons as partials, `{{> simple-icons.github}}`:
  
  - Only the icons used and included are in the theme, in a single includable
  - Icons are filled with `currentColor`, or with their brand color with `brandColor`
  - The license and the brand guidelines of an icon that has them are noted in a `<b:comment>`, in the theme but not in the page
  - Unknown icon names and props fail the build with the closest name
- Updated dependencies [[`b237b13`](https://github.com/bloggerkit/bloggerkit/commit/b237b132d45cd78e0ece08d10b4d52aff40eb990), [`9d15ccb`](https://github.com/bloggerkit/bloggerkit/commit/9d15ccb44f7fafa5559545f855ebb5fb4ba580dd), [`4ce71c8`](https://github.com/bloggerkit/bloggerkit/commit/4ce71c83feecb25e2852111535356bc909a0672b), [`4ce71c8`](https://github.com/bloggerkit/bloggerkit/commit/4ce71c83feecb25e2852111535356bc909a0672b), [`4ef3778`](https://github.com/bloggerkit/bloggerkit/commit/4ef37782e9422af5665f36a0407d723720ffec17), [`977fb1c`](https://github.com/bloggerkit/bloggerkit/commit/977fb1c0a22f67870aeb623223497a1f41d09b7b)]:
  - blogger-hbs@0.0.12
  - @blogger-hbs/internals@0.0.1
