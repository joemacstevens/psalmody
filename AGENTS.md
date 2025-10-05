# Repository Guidelines

## Project Structure & Module Organization
- `app/`: Expo Router screens and layouts (e.g., `app/_layout.tsx`, `app/(tabs)/index.tsx`).
- `components/`: Reusable UI (kebab-case files; export PascalCase components).
- `hooks/`: React hooks (`use-*` naming, kebab-case files).
- `constants/`: Theme, tokens, shared config (e.g., `constants/theme.ts`).
- `assets/`: Static images and app icons.
- `scripts/`: Maintenance scripts (e.g., `scripts/reset-project.js`).
- Path alias: import from `@/...` per `tsconfig.json`.

## Build, Test, and Development Commands
- `npm install` — install dependencies.
- `npm run start` — start Expo dev server (choose iOS/Android/Web).
- `npm run ios` | `npm run android` | `npm run web` — start on a platform directly.
- `npm run lint` — run ESLint using Expo config.
- `npm run reset-project` — scaffold a fresh `app/` (moves current to `app-example/`).

## Coding Style & Naming Conventions
- Language: TypeScript (strict). Prefer explicit props/state types.
- Indentation: 2 spaces; single quotes; semicolons optional (follow existing).
- Files: kebab-case (`external-link.tsx`, `use-color-scheme.ts`).
- Components: export PascalCase; one component per file when practical.
- Imports: prefer `@/...` alias over relative depth (`../../..`).
- Linting: ESLint via `eslint.config.js` (Expo flat config). Fix issues or justify.

## Testing Guidelines
- No test runner is configured yet. If adding tests, prefer Jest + React Native Testing Library.
- Name tests `*.test.ts(x)` near sources or under `__tests__/`.
- Aim to cover screen logic, hooks, and pure utilities; avoid brittle snapshot-only tests.

## Commit & Pull Request Guidelines
- Commits: imperative mood, concise subject, optional scope (e.g., `tabs:`). Group related changes.
- PRs: include purpose, screenshots for UI changes, affected routes (expo-router), and steps to validate.
- Keep PRs focused; update docs (README/this file) when structure or commands change.
- Link issues and note breaking changes clearly.

## Security & Configuration Tips
- Do not commit secrets; prefer runtime config. Edit `app.json` for app metadata.
- Use `EXPO_PUBLIC_*` env vars for client-safe config.
