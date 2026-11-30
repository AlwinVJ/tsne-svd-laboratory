# Structure & Similarity — t-SNE and SVD

An educational mathematical publication and interactive laboratory exploring how **t-SNE** (t-Distributed Stochastic Neighbor Embedding) preserves neighbourhood relationships and how **SVD** (Singular Value Decomposition) reveals the underlying structure of matrices.

---

## Overview

High-dimensional data representation requires different mathematical lenses depending on the analytical objective:

- **t-SNE** uses probabilistic, heavy-tailed Student's t-distributions and Kullback–Leibler divergence minimization to preserve local neighbourhood clusters in nonlinear manifolds.
- **SVD** uses linear algebra and spectral matrix factorisation ($A = U\Sigma V^\top$) to identify orthogonal principal axes of maximum variance and construct optimal low-rank approximations via the Eckart–Young–Mirsky theorem.

This learning resource presents these two distinct paradigms side-by-side with mathematical rigor, intuitive explanations, algorithmic workflows, and visual laboratory benches.

---

## Key Learning Objectives

1. **Foundations**: Understand vector spaces, pairwise distances, Gaussian/Student-t kernels, eigenvalues, and orthogonality.
2. **t-SNE Mechanics**: Master conditional probability formulation, perplexity tuning, symmetrisation, the crowding problem, and gradient descent optimisation.
3. **SVD Mechanics**: Decompose arbitrary $m \times n$ matrices into left singular vectors ($U$), singular values ($\Sigma$), and right singular vectors ($V^\top$), with rank-$k$ low-rank reconstructions.
4. **Visual Laboratory**: Experiment with hyperparameter configurations (perplexity, learning rate, rank $k$) and observe matrix reconstruction and spectrum decay.
5. **Direct Comparison**: Discern when to apply probabilistic nonlinear neighbourhood embeddings versus deterministic algebraic factorisations.

---

## Technologies Used

- **Framework**: [TanStack Start](https://tanstack.com/start) / [TanStack Router](https://tanstack.com/router)
- **UI Library**: [React 19](https://react.dev)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) with bespoke Antique Gold (`#B9A38B`) and Deep Violet (`#2C1F33`) palette
- **Mathematics Rendering**: [KaTeX](https://katex.org) (SSR-safe HTML rendering)
- **Icons**: [Lucide React](https://lucide.dev)
- **Build System**: [Vite 8](https://vite.dev) with native static pre-rendering
- **Testing**: [Vitest](https://vitest.dev) & [Testing Library](https://testing-library.com)
- **Code Quality**: ESLint (Flat Config) & Prettier

---

## Project Structure

```text
├── .github/
│   └── workflows/
│       └── deploy.yml        # CI validation & GitHub Pages deployment
├── public/
│   ├── favicon.ico           # Application icon
│   └── robots.txt            # Search engine crawler policies
├── src/
│   ├── components/
│   │   ├── site/             # Publication layout, navigation, glyphs & math
│   │   │   ├── Flow.tsx      # Step workflows and formula panels
│   │   │   ├── Glyphs.tsx    # SVG algorithmic motifs
│   │   │   ├── HeroArt.tsx   # Mathematical hero illustration
│   │   │   ├── Layout.tsx    # Header, navigation, and footer
│   │   │   ├── Math.tsx      # KaTeX expression rendering & code blocks
│   │   │   └── Primitives.tsx# Containers, typography & topic cards
│   │   └── ui/               # Modular accessible UI components
│   ├── routes/               # File-based routes
│   │   ├── __root.tsx        # HTML document shell, head metadata & layout
│   │   ├── index.tsx         # Publication overview & syllabus
│   │   ├── foundations.tsx   # Mathematical prerequisites
│   │   ├── tsne.tsx          # t-SNE principles & workflow
│   │   ├── svd.tsx           # SVD algebra & factorisation
│   │   ├── lab.tsx           # Interactive visual laboratories
│   │   └── comparison.tsx    # Side-by-side methodological comparison
│   ├── lib/                  # Utilities and SEO helpers
│   ├── test/                 # Test suites & test setup
│   ├── router.tsx            # TanStack Router instance
│   ├── server.ts             # SSR server entry
│   ├── start.ts              # TanStack Start instance configuration
│   └── styles.css            # Tailwind v4 theme, fonts & color tokens
├── package.json              # Dependencies & npm scripts
├── tsconfig.json             # TypeScript strict compiler configuration
├── vite.config.ts            # Vite build & pre-rendering configuration
└── vitest.config.ts          # Unit test runner configuration
```

---

## Local Installation

Ensure [Node.js](https://nodejs.org) LTS (v22 or later) and `npm` are installed.

```bash
# Clone the repository
git clone <repository-url>
cd <repository-directory>

# Install dependencies using the lockfile
npm ci
```

---

## Development Commands

```bash
# Start local development server with hot module replacement
npm run dev

# Run type checking
npm run typecheck # or: npx tsc --noEmit

# Run code linter
npm run lint

# Format code with Prettier
npm run format

# Run test suite
npm run test
```

---

## Production Build

```bash
# Build production client bundle with full static pre-rendering
npm run build

# Preview production build locally
npm run preview
```

Pre-rendered static files and assets are generated into `dist/client/`.

---

## Deployment Instructions (GitHub Actions)

This project is configured for continuous integration and automated deployment to **GitHub Pages** via GitHub Actions.

1. **Repository Settings**:
   - Go to your repository on GitHub: `Settings` → `Pages`.
   - Under **Build and deployment** > **Source**, select **GitHub Actions**.
2. **Push Code**:
   - Pushing commits to the `main` branch will automatically trigger the CI/CD workflow:
     1. Type checking (`tsc --noEmit`)
     2. Linting (`eslint .`)
     3. Unit tests (`vitest run`)
     4. Pre-rendered production build (`npm run build`)
     5. Automatic artifact deployment to GitHub Pages
3. **Pull Requests**:
   - Pull requests targeting `main` will automatically execute verification checks without deploying.

---

## Environment Variables

| Variable    | Description                                                                                     | Default |
| ----------- | ----------------------------------------------------------------------------------------------- | ------- |
| `BASE_PATH` | Base URL path for assets and routing. Set automatically by GitHub Actions for repository pages. | `/`     |
