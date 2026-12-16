# Blogger Kit

Modern web app tooling for Blogger blogs.

## Packages

This monorepo contains the following packages:

### [blogger-expr](./packages/blogger-expr)

Parser and evaluator for Blogger theme XML expressions. **Experimental.**

### [blogger-feed](./packages/blogger-feed)

A lightweight, type-safe Blogger feed API client for fetching Blogger blog metadata, posts, pages, comments, and pagination data.

### [blogger-hbs](./packages/blogger-hbs/core)

Build Blogger themes from Handlebars templates, with bundled scripts and styles. **Experimental.**

### [@blogger-hbs/plugin-lucide](./packages/blogger-hbs/plugin-lucide)

Lucide icons for blogger-hbs themes. **Experimental.**

### [@blogger-hbs/plugin-simple-icons](./packages/blogger-hbs/plugin-simple-icons)

Simple Icons brand icons for blogger-hbs themes. **Experimental.**

### [blogger-images](./packages/blogger-images)

Utilities for detecting and transforming Blogger-hosted image URLs.

### [blogger-layout](./packages/blogger-layout)

Reusable layout styles for Blogger themes.

### [blogger-plugin](./packages/blogger-plugin)

A plugin that allows you to use modern frontend frameworks inside a Blogger template.

## Disclaimer

Blogger Kit is an independent, community-developed project providing tools and utilities for working with Blogger and developing Blogger themes. It is **not affiliated with, endorsed by, sponsored by, or otherwise associated with Google LLC or Blogger**.

"Blogger" and related names are trademarks of Google LLC.

## License

There is no license for the repository as a whole. Each package, and the docs in [apps/docs](./apps/docs), has its own license: read the `LICENSE.md` in its folder.
