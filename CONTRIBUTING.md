# Contributing to FileForge

Thanks for your interest in improving FileForge! Contributions of all sizes are welcome.

## Ground rules

- **Privacy first.** Every feature must work entirely in the browser. Pull requests that upload files, add a backend,
  or load third-party scripts, fonts or trackers will not be accepted.
- **Keep it accessible.** Interactive elements need keyboard support and meaningful labels.
- **Test what you change.** Pure logic lives in `src/lib` and should come with unit tests.

## Development setup

```bash
npm install
npm run dev        # start the dev server on http://localhost:5173
```

Before opening a pull request, make sure all checks pass:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

These are the same checks that run in GitHub Actions.

## Adding a new tool

1. Put the processing logic in `src/lib/` as small, testable functions.
2. Add the tool to the registry in `src/tools.ts`.
3. Create a page in `src/pages/` (image tools can reuse `ImageBatchTool`).
4. Register the route in `src/App.tsx`.
5. Add tests and update the README.

## Commit messages

Use short, descriptive messages in the imperative mood, for example `feat: add PDF rotation` or
`fix: keep aspect ratio when cropping batches`.
