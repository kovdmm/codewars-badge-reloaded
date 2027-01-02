# codewars-badge-reloaded

SVG badges and cards with Codewars ranks, XP and honor points. The project runs as Vercel functions.

## Examples

Replace `kovdmm` with your Codewars username, or build a link in the [editor](https://codewars-badge-reloaded.vercel.app/editor).

### Language card

![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&limit=6)

```md
![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&limit=6)
```

### Compact bar card

![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&layout=compact-bar&limit=6)

```md
![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&layout=compact-bar&limit=6)
```

### Compact card

![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&compact=true)

```md
![Codewars](https://codewars-badge-reloaded.vercel.app/api/card?user=kovdmm&compact=true)
```

### Single badge

![Rust](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&lang=rust)

```md
![Rust](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&lang=rust)
```

### Flat badge

![Codewars](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&height=20)

```md
![Codewars](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&height=20)
```

### Language bar

![Rust](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&lang=rust&style=bar&width=846)

```md
![Rust](https://codewars-badge-reloaded.vercel.app/api/badge?user=kovdmm&lang=rust&style=bar&width=846)
```

### Activity graph (example: kovdmm activity)

![Activity](public/activity-demo.svg)

```md
![Activity](https://codewars-badge-reloaded.vercel.app/api/activity?user=kovdmm)
```

## Parameters

| Parameter         | Endpoint            | Meaning                                                                                                                                                                                                                            |
| ----------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user`            | all                 | Codewars username (required). The profile must be public                                                                                                                                                                           |
| `lang`            | all                 | one language, by key such as `rust` or `csharp`. Badge: its rank (overall if omitted). Card: only its row (ignores `limit`, not shown with `compact`). Activity: only kata solved in it                                            |
| `width`           | all                 | image width in pixels, 50-2000. A wider card, bar or activity graph is stretched with the same text size; a narrower one is scaled down. `846` fills a GitHub profile README. Default: card 495, activity 621, badge fits its text |
| `height`          | badge               | 16-60, default 28. `20` matches the usual flat badges. For this badge `width` widens the blocks and cannot be narrower than the text                                                                                               |
| `style`           | badge               | `bar` draws a strip: language, progress to the next rank, current rank and XP                                                                                                                                                      |
| `theme`           | card, activity, bar | `dark` (default), `light`, or `auto` to follow the viewer's dark/light setting                                                                                                                                                     |
| `borderless`      | card, activity, bar | `true` hides the border                                                                                                                                                                                                            |
| `limit`           | card                | languages shown, 1-30, default 12                                                                                                                                                                                                  |
| `layout`          | card                | `rows` (default), `grid` for two-column tiles, or `compact-bar` for one bar split by language XP with two columns of percentages (`limit` defaults to 6 and is capped at 10; shares are counted from the shown languages)          |
| `compact`         | card                | `true` shows the header only                                                                                                                                                                                                       |
| `showProgressBar` | card                | `false` hides the bars                                                                                                                                                                                                             |
| `color`           | activity            | `blue` (default), `green`, `purple`, `orange` or `red`: the color of the squares. Any other value gives blue                                                                                                                       |
| `weekStart`       | activity            | `monday` puts Sunday in the bottom row; weeks start on Sunday by default                                                                                                                                                           |

## Local Development

```sh
pnpm install
pnpm dev # http://localhost:7999, set PORT to change it
pnpm run ci # format, lint, typecheck and tests
pnpm format # fix formatting
pnpm lint:fix # fix automatically fixable lint issues
```

## Layout

- `api/` - one Vercel function per image
- `lib/` - Codewars API client and SVG rendering
- `public/` - the site: landing page and editor

## Shared code

Drawing of the images, the page styles and the editor/landing scripts live in [badges-core](https://github.com/kovdmm/badges-core) and are installed from a Git tag (see `package.json`). Colors of this site are in `web/theme.css`; `pnpm build` writes `public/style.css`, `public/editor.js`, `public/landing.js` and `public/footer.js` (`pnpm dev` does it for you). The addresses are data attributes on `<body>` of the pages: `data-site-url`, `data-profile-url` (with `{user}`) and `data-source-url`; the editor's "Link to" list wraps the copied image in a link to this page (the editor with the settings of this image), a profile, the data source or nothing. The links in the footer are in `public/index.html`; `footer.js` adds "Made by" to them. To work on both at once see the README of badges-core.
