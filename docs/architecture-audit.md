# Project Architecture & Baseline Audit

## 1. System Architecture

- **Framework**: TanStack Start (v1.168.61) with React 19 (v19.2.0)
- **Routing**: TanStack Router (v1.170.42), file-based routing (`src/routes/__root.tsx`, `index.tsx`, `foundations.tsx`, `tsne.tsx`, `svd.tsx`, `lab.tsx`, `comparison.tsx`)
- **Build System**: Vite 8.1.7 with `@tanstack/react-start/plugin/vite` static pre-rendering crawler
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite` v4.3.5) with bespoke palette (Antique Gold `#B9A38B`, Deep Violet `#2C1F33`, Cream `#FAF7F2`)
- **Mathematics**: KaTeX v0.19.1 (SSR-safe HTML equation rendering via `Tex` component)
- **Icons**: Lucide React v0.575.0
- **Testing**: Vitest v4.1.12 with JSDOM and Testing Library React 16.0.0
- **Deployment**: GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

## 2. Baseline Status

- **TypeScript**: 0 errors (`npm run typecheck` passed clean)
- **Test Suite**: 8 tests passed across 2 test files (`npm test` passed clean)
- **Linting**: 0 errors, 6 standard fast-refresh component warnings (`npm run lint` passed clean)
- **Build & Prerendering**: 6/6 routes pre-rendered successfully into `dist/client/` (`/`, `/foundations`, `/tsne`, `/svd`, `/lab`, `/comparison`)
- **Security Audit**: 0 vulnerabilities in `package-lock.json`
