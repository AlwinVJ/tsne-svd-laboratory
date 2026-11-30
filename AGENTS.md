## Project rules

- Each top-level topic (foundations, tsne, svd, lab, comparison) is its own route; shared header/footer live in __root.tsx. Why: crawlable pages.
- Maths renders through `Tex` (src/components/site/Math.tsx, katex.renderToString). Why: SSR-safe, overflow contained.
- Light sections use the `surface-gold` utility which re-scopes border/muted tokens. Why: one palette, two surfaces.
