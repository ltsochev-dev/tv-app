# Video App

A TV-first app for browsing and playing movies and TV shows, with one React
codebase and the same look and feel on every platform. Only the app shells are
platform-specific.

**Targets:** desktop (currently a browser app; may be wrapped in Electron/Tauri)
and LG webOS 5+ (2020 models, Chromium 68). Samsung Tizen and Hisense VIDAA are
planned but deliberately not scaffolded yet.

**Data:** TMDB supplies metadata and images only, never video. Every title plays
one public test stream, set in `packages/core/src/api/streams.ts`, until there is
a real video backend.

## Commands

Requires Node 22.22+. pnpm's version is pinned in `package.json`.

- `cp .env.example .env`, then set `VITE_TMDB_TOKEN`
- `pnpm dev`: desktop app on http://localhost:5173
- `pnpm dev:webos`: webOS shell in a browser on port 5174
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`
- `pnpm package:webos`: builds `apps/webos/build/*.ipk`
- `pnpm --filter @video/webos tv:install` / `tv:launch` / `tv:inspect`: run on a TV
  in Developer Mode, after registering it once with
  `pnpm --filter @video/webos exec ares-setup-device`

## Structure

```
apps/desktop, apps/webos    thin shells: entry point, build config, app manifest
packages/core/src/
  App.tsx      providers, router, spatial navigation setup
  screens/     one component per route; the only place that wires things together
  ui/          presentational, focusable components and styles.css
  api/         TMDB client, models, mappers and TanStack Query definitions
  player/      Player interface and the Shaka implementation
  input/       useAction (remote actions) and useTyping (text entry) hooks
  platform/    Platform interface and one adapter per platform
```

Dependencies point one way: `apps` → `screens` → everything else. `ui/` takes
data through props only. `pnpm lint` enforces this within `core`.

## Rules

- **No platform checks in screens or ui.** Put differences behind `Platform` or
  `Player`. Adding a platform means one adapter plus one shell in `apps/`.
- **Never read key codes outside `platform/`.** Arrows and Enter belong to Norigin
  Spatial Navigation; Back and media keys go through `useAction`; text from a
  physical keyboard goes through `useTyping`.
- **Never use a native text input.** It opens the TV's own keyboard and traps focus.
  Use `ui/OnScreenKeyboard`.
- **Everything interactive must be focusable.** Build on `ui/Focusable`, which
  handles remote, keyboard, mouse and LG's Magic Remote pointer. Each screen must
  set focus when its content is ready, and Back must restore the previous focus.
- **Movies and TV shows are a tagged union.** `Media = Movie | TvShow` in
  `api/models.ts`; check `media.type` or use `isMovie` / `isTvShow`. TMDB ids are
  only unique within a type, so never identify something by id alone. Raw TMDB
  shapes stay in `api/mappers.ts`.
- **Top-level sections** (Movies, TV shows, Search) live under `MainLayout`, which
  owns the header and Back. Sections replace each other in history.
- **All server data goes through TanStack Query.** Define queries in `api/` with
  `queryOptions` and pass the `signal` to `tmdbGet`.
- **Size in `rem`.** 1rem is 16px at 1920px wide and scales with the viewport.
- **CSS must work in Chromium 68.** No flexbox `gap`, `inset`, `aspect-ratio`,
  `:has()`, `:is()` or container queries. The build does not catch this.
- **JavaScript is transpiled and polyfilled for webOS; Web APIs are not.** Check
  Chromium 68 support before using a newer browser API.
- **TVs are slow.** Animate only `transform` and `opacity`, request the smallest
  suitable image, lazy-load heavy code, and virtualize long lists. Judge
  performance on a real, old TV, not in the simulator.

## Gotchas

- `useFocusable` must be called in a component that renders its `ref` on first mount.
  If the element appears later, extract it, or focus gets lost.
- Packaged webOS apps load from `file://`: routing is hash-based, asset paths are
  relative, and the build ships classic scripts because module scripts won't load.
- `VITE_*` variables are embedded in the bundle, so they are public. Move TMDB
  calls behind a backend proxy before any store release.
- TMDB requires its attribution notice and logo. The notice is in the footer of the Movies and TV sections;
  the logo still has to be added.
- The app ID `com.videoapp.tv` and the icons are placeholders. The ID can't change
  after store submission, and the version in `appinfo.json` also appears in the
  `tv:install` script.
- Linting uses oxlint because typescript-eslint doesn't support TypeScript 7 yet.
