# Fonts

The exact woff2 files the website and staff portal load (`apps/*/src/app/fonts/`), so anything built from the kit matches the site.

| Family | Files | Role |
|---|---|---|
| Nunito | `nunito-latin-wght-normal.woff2`, `nunito-latin-wght-italic.woff2` (variable) | Everything |
| Momo Trust Display | `momo-trust-display-latin-400-normal.woff2` | The accent word and the logo wordmark |
| Signika | `signika-latin-wght-normal.woff2` (variable) | Data only |
| Tajawal | `tajawal-arabic-{400,500,700,800}-normal.woff2` | Arabic text |
| Aref Ruqaa | `aref-ruqaa-arabic-700-normal.woff2` | Arabic accent word |

`../tokens/vizamore-tokens.css` declares the `@font-face` rules. All five are under the SIL Open Font License 1.1, from Fontsource; licence texts for Momo Trust Display, Aref Ruqaa and Tajawal are in this folder. These are Latin-only (or Arabic-only) subsets; for design tools, install the full desktop fonts from Google Fonts or Fontsource. Charm, the earlier accent font, is retired.
