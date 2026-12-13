# hung.rocks

Personal portfolio and blog of **Hung Tran** (`/home/hungtran · Brewed in Terminal`), built around an interactive 3D voxel coffee shop diorama.

Live site: **[https://hung.rocks](https://hung.rocks)**

## Preview

| Dark mode (default)                         | Light mode                                    |
| ------------------------------------------- | --------------------------------------------- |
| ![Dark mode preview](docs/preview-dark.png) | ![Light mode preview](docs/preview-light.png) |

## Highlights

- **Interactive 3D voxel diorama** — built directly in code with Three.js and React Three Fiber (`src/scene/`), supporting pointer sway, drag-to-orbit, wheel/pinch zoom, and dynamic day/night lighting.
- **Bilingual (EN / VI)** — static routes under `/en` and `/vi` with automatic language detection and instant pre-paint redirect from `/`.
- **Dark & light theme** — dark by default, persisted in `localStorage` with no flash on reload.
- **Static site generation** — pre-rendered with [Waku](https://waku.gg) and deployed automatically to GitHub Pages via GitHub Actions.
- **Markdown content** — blog posts (`src/content/posts/`) and project write-ups (`src/content/works/`) rendered with `marked`.

## Tech Stack

- **Framework:** [Waku](https://waku.gg) (React 19, static site generation)
- **3D Scene:** [Three.js](https://threejs.org) + [@react-three/fiber](https://r3f.docs.pmnd.rs)
- **Tooling:** TypeScript, [Vite+](https://viteplus.dev) (`vp check` for formatting & linting)
- **Deployment:** GitHub Pages (`.github/workflows/deploy.yml`)

## Getting Started

Requires **Node.js 24+**.

```sh
# Install dependencies
npm ci

# Start the development server
npm run dev
```

### Other Commands

```sh
# Type-check
npx tsc -p .

# Format and lint check
npm run check

# Build static site to dist/public
npm run build

# Serve the built app locally
npm run start
```

## Project Structure

```text
src/
├── components/   # Layout, navigation, pixel loader, metadata, UI pieces
├── content/      # About, uses, works & Markdown blog posts
├── pages/        # Static Waku routes (/, /[lang], about, works, blog, uses)
├── scene/        # 3D diorama, voxel mesher, camera framing & models
├── i18n.ts       # English and Vietnamese copy
└── styles.css    # Theme variables and responsive layout
public/           # Static assets (CNAME, avatar, favicons, OG image)
docs/             # Performance notes and README screenshots
```
