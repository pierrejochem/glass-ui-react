# Media kit

| File | Size | Use |
| --- | --- | --- |
| `hero-dark.png`, `hero-light.png` | 1600×900 | README, articles |
| `social-preview.png` | 1280×640 | GitHub: Settings → General → Social preview |
| `banner.png` | 1500×500 | X or LinkedIn header |
| `square.png` | 1080×1080 | social posts |
| `logo-512.png`, `logo-1024.png` | 512, 1024 | logo, transparent corners |

The images are rendered from the built components and `src/styles/liquid.css`.
Regenerate them with `npm run media` after changing the stylesheet, a component
shown here, `docs/icon.svg`, or the text in `scripts/build-media.mjs`. It needs
Google Chrome; set `CHROME` if the binary is not called `google-chrome`.

The fonts come from the machine that renders, so text can differ slightly
between systems.

The link preview for the docs site is a separate file, `docs/og.png`.
