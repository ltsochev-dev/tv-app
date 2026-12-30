# Video App

A TV-first app for browsing and playing movies and TV shows. One React codebase
runs in the browser and on LG TVs, with the same look and feel on each.

| Platform | Status |
|---|---|
| Desktop browser | Supported |
| LG webOS 5+ (2020 models and newer) | Supported |
| Samsung Tizen, Hisense VIDAA | Planned |

## Features

- Browse movies and TV shows, with details, seasons and episodes
- Search with an on-screen keyboard or a physical one
- Player with seeking, playback controls and subtitle selection
- Full navigation by TV remote, keyboard, mouse or LG Magic Remote

## Getting started

You need Node 22.22 or newer, [pnpm](https://pnpm.io) and a free
[TMDB API credential](https://www.themoviedb.org/settings/api).

```bash
pnpm install
cp .env.example .env   # then set VITE_TMDB_TOKEN
pnpm dev               # http://localhost:5173
```

`VITE_TMDB_TOKEN` accepts either the long "API Read Access Token" or the short "API
Key". `VITE_*` values are embedded in the built app, so they are **not secret**.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Desktop app on port 5173 |
| `pnpm dev:webos` | webOS app in a browser, on port 5174 |
| `pnpm build` | Build all apps |
| `pnpm package:webos` | Build the webOS package, `apps/webos/build/*.ipk` |
| `pnpm typecheck` | Check types |
| `pnpm lint` | Run oxlint |
| `pnpm test` | Run the unit tests |

## Controls

| Action | Keyboard | LG remote |
|---|---|---|
| Move | Arrow keys | Arrows or pointer |
| Select | Enter | OK |
| Back | Escape or Backspace | Back |
| Play / pause | Space | Play, Pause |
| Seek 10 seconds | Left / Right on the seek bar | Left / Right on the seek bar, Rewind, Fast forward |

## Running on an LG TV

1. Turn on Developer Mode on the TV, using LG's Developer Mode app.
2. Register the TV once:
   ```bash
   pnpm --filter @video/webos exec ares-setup-device
   ```
3. Build, install and launch:
   ```bash
   pnpm package:webos
   pnpm --filter @video/webos tv:install
   pnpm --filter @video/webos tv:launch
   ```

`tv:install` and `tv:launch` use the default device. `tv:inspect` opens the web
inspector for the device named `emulator`; to debug a TV, change that name in
`apps/webos/package.json`.

## Project structure

```
apps/
  desktop/        browser shell
  webos/          LG webOS shell and app manifest
packages/core/src/
  screens/        one component per route
  ui/             presentational, focusable components
  api/            data fetching, models and queries
  player/         Player interface and the Shaka implementation
  input/          remote and keyboard hooks
  platform/       one adapter per platform
```

The apps are thin shells around `packages/core`. To support another platform, add an
adapter in `platform/` and a shell in `apps/`.

Built with React, TypeScript, Vite, TanStack Query, React Router, Shaka Player and
Norigin Spatial Navigation. See [CLAUDE.md](CLAUDE.md) for the architecture rules and
known gotchas, including the limits of older TV browsers.

## Video sources

TMDB provides metadata and images only, never video. The player currently uses an
unofficial third-party source that this project is not affiliated with, and which may
stop working at any time. Replace it with a source you have the rights to use before
distributing the app.

## Before a public release

- Replace the video source (see above)
- Move TMDB calls behind a backend, so the credential isn't in the app
- Add the TMDB logo next to the attribution notice
- Replace the placeholder icons and the app ID `com.videoapp.tv`, which can't be
  changed after store submission

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
