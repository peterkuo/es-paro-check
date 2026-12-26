# ES Paro Unemployment Calc (`es-paro-check`)

**Live App**: https://peterkuo.github.io/es-paro-check/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for Spain's contributory unemployment benefit (**SEPE Prestación contributiva por desempleo / El Paro**, `ES` region only). Computes benefit duration from contributed days (360–2,160+ days → 4–24 months), applies the 70% (days 1–180) and 60% (day 181+) rates, enforces 2025–2026 IPREM minimum/maximum caps by dependent children (`0`, `1`, `2+`) and part-time contract hours (`jornada`), and plots the 24-month timeline.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Calculations use 2025–2026 Spanish SEPE constants (IPREM €600/month, €700/month with 1/6 extra-pay factor; 4.85% worker Social Security deduction = 4.70% CC + 0.15% MEI on Base Reguladora). Personal IRPF withholding is not deducted.

## Features

- **Duration & Two-Phase Benefit Calculation**: Enter monthly *Base Reguladora* (last 180 days average contribution base, incl. prorated extra pay), contributed days over the last 6 years (`360–2,160+` days → `120–720` days / `4–24` months), and dependent children (`0`, `1`, `2+`).
- **2025–2026 IPREM Caps & Part-Time Support**: Enforces monthly minimums (`€560` / `€749`) and maximums (`€1,225` / `€1,400` / `€1,575`), with contract-hours scaling (`100% / 75% / 50% / 25%`) inside Help (`?`).
- **24-Month SVG Timeline**: Pure inline SVG chart comparing Phase 1 (70%, Months 1–6), Phase 2 (60%, Months 7–24), and the active IPREM ceiling.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI per `(A)`-class region-specific rules (`ES`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-paro-check/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
