# Lumath logo

- `svg/` master vectors. The wordmark is outlined, so no font is needed.
- `png/` transparent PNGs, plus the 1024 px app icon.
- `web/` favicon and install icons. Copy the contents to your site root.

`on-dark` uses the brand gradient. `on-light` uses deeper versions of the same hues so it stays visible on #eef2fb.

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
```

| | On dark | On light |
|---|---|---|
| Background | #05070f | #eef2fb |
| Gradient | #22d3ee, #a5b4fc, #c084fc | #0891b2, #6366f1, #9333ea |
| Spark | #fbbf24 | #f59e0b |

Clear space: a quarter of the mark's height on every side.
Below 24 px, use `web/favicon.svg`, which is redrawn to sit on whole pixels at 16 px.
