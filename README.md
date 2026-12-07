<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="FileForge logo" />

# FileForge

**Private, browser-based tools for images and PDFs.**

Convert, compress, resize and crop images. Merge, split and reorder PDFs. Turn images into PDFs.
Everything happens on your device, and your files are never uploaded.

**[🌐 Live site: fileforge-gules.vercel.app](https://fileforge-gules.vercel.app)**

[![CI](https://github.com/Alchin1/FileForge/actions/workflows/ci.yml/badge.svg)](https://github.com/Alchin1/FileForge/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-287d57.svg)](LICENSE)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

</div>

---

## Features

### Image tools
| Tool | What it does |
| --- | --- |
| **Convert Image** | Convert between JPG, PNG and WebP in bulk, with a quality setting and a background colour for transparent areas. |
| **Compress Image** | Shrink images with a quality slider and an optional longest-side limit. Shows before/after sizes and never makes a file larger. |
| **Resize Image** | Resize by exact pixels (with aspect-ratio lock) or by percentage, with optional upscaling and output format choice. |
| **Crop Image** | Crop with a draggable selection and presets (Free, 1:1, 4:3, 3:2, 16:9, 9:16). The same crop applies to the whole batch. |

### PDF tools
| Tool | What it does |
| --- | --- |
| **Merge PDF** | Combine any number of PDFs in an order you set by dragging or with arrow buttons. |
| **Split PDF** | Split into single pages, custom ranges (`1-3, 5, 8-`), equal chunks, or extract chosen pages into one file. |
| **Reorder PDF** | Reorder, rotate and delete pages with drag and drop, then save a new copy. |
| **Image to PDF** | Turn JPG, PNG and WebP images into a PDF. Page size can be Fit, A4 or Letter, with auto orientation and margins. |

### Across the app
- **100% local processing.** No backend, no database, no accounts, no analytics.
- **Batch processing.** Handle many files at once, with progress feedback.
- **ZIP download.** Download all results in one archive.
- **Drag and drop, file picker or paste.** Use Ctrl/⌘ + V to add files from the clipboard.
- **Previews and before/after size comparison** for every result.
- **Light and dark modes.** Follows your system setting by default and remembers your choice.
- **Responsive and accessible.** Works on phones and desktops, with keyboard-friendly controls.
- **Strict security headers.** The Content Security Policy blocks every third-party connection.

## Design

FileForge uses a calm, utility-focused look with no gradients or decorative effects:

| Token | Light | Dark |
| --- | --- | --- |
| Forest (brand, footer) | `#142D26` | `#0D1210` |
| Emerald (actions, accents) | `#287D57` | `#5AA883` |
| Canvas (background) | `#F5F3EE` warm cream | `#121614` charcoal |
| Stone (borders) | `#E4E7E1` / `#DCDFD8` | `#2B3530` |
| Ink (text) | `#19221E` | `#E6EAE3` |

Colours are defined once as CSS variables in `src/index.css` and exposed as Tailwind utilities (`bg-canvas`,
`text-ink`, `border-line`, `bg-accent`…), so light and dark mode share the same markup. Headings use a system serif
stack, and body text uses the system sans-serif stack. No web fonts are downloaded.

## Tech stack

- [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org) and [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com) for styling
- The **Canvas API** for image decoding, encoding, resizing and cropping
- [pdf-lib](https://pdf-lib.js.org) for reading and writing PDFs
- [JSZip](https://stuk.github.io/jszip/) for ZIP archives
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com) for tests
- **GitHub Actions** for CI and **Vercel** for hosting

## Getting started

Requires Node.js 20.19+ (Node 24 recommended).

```bash
git clone https://github.com/Alchin1/FileForge.git
cd FileForge
npm install
npm run dev
```

Open http://localhost:5173.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler |
| `npm test` | Run the unit and component tests once |
| `npm run test:watch` | Run tests in watch mode |

## Project structure

```
src/
├── components/   Shared UI: Dropzone, ResultsPanel, CropEditor, SortableList, layout…
├── hooks/        Theme provider, object URLs, document titles, PDF loading
├── lib/          Pure processing logic: image, pdf, crop, zip, file names, formatting
├── pages/        One page per tool, plus Home, About, Privacy, FAQ and 404
├── tools.ts      The tool registry that drives navigation and the homepage
└── App.tsx       Routes (each page is lazy-loaded)
tests/            Deployment configuration tests
```

Processing logic lives in `src/lib` as small, side-effect-free functions with their own unit tests. The UI only connects
those functions to user input.

## Privacy

FileForge never sends your files anywhere:

- Images are decoded and re-encoded with the browser's Canvas API.
- PDFs are processed in memory with pdf-lib.
- Results are offered as local `blob:` downloads.
- The production Content Security Policy sets `connect-src 'self'`, so the page cannot send data to any other origin.

Re-encoding also strips EXIF metadata such as GPS location from images. See the in-app
[Privacy Policy](src/pages/Privacy.tsx) for details.

## Testing

The test suite covers:
- Image geometry (resize, longest-side limit, crop maths with aspect locking)
- PDF operations (merge, split, reorder with rotation, image-to-PDF), run against real documents generated with pdf-lib
- Page-range parsing, file-name handling, ZIP creation and size formatting
- Components (dropzone, theme toggle, sortable list, size comparison, footer, homepage) and every route
- Deployment config: the CSP hash for the inline theme script and the SPA rewrite rules

```bash
npm test
```

## Deployment

The app is a static single-page application. `vercel.json` sets up the build, SPA rewrites, long-term caching for
hashed assets, and the security headers.

**Production:** https://fileforge-gules.vercel.app

The Vercel project is connected to this repository through the Vercel GitHub integration:

- every push to `main` is built and deployed to production automatically
- pull requests get their own preview deployments
- GitHub Actions runs lint, type checks, tests and a production build on Node 22 and 24 for every push and pull request

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

[MIT](LICENSE) © 2026 Alchin Daryabarijavad

---

<p align="center">© 2026 FileForge. Created by Alchin Daryabarijavad.</p>
