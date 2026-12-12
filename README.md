# codewars-badge

SVG badges and a language card with Codewars ranks and XP. No dependencies; runs as Vercel functions.

## Deploy
Import this repository at https://vercel.com/new and press Deploy. No settings or keys are needed.

## Use
```md
![Codewars](https://YOUR-APP.vercel.app/api/card?user=kovdmm&limit=12&borderless=true)
![Rust](https://YOUR-APP.vercel.app/api/badge?user=kovdmm&lang=rust)
```

| Parameter | Endpoint | Meaning |
|---|---|---|
| `user` | both | Codewars username (required) |
| `limit` | card | languages shown, 1-30, default 12 |
| `theme` | card | `dark` (default) or `light` |
| `borderless` | card | `true` hides the border |
| `lang` | badge | language key such as `rust` or `csharp`; overall rank if omitted |
