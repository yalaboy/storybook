# Interactive Storybook

A touch-first, multi-story interactive storybook for young children (ages 4-6) built with Phaser 3 and TypeScript. Stories are **data-driven** — add a new story by dropping in a JSON file plus a markdown doc.

## Stories

| Title | Status | Pages |
|-------|--------|-------|
| Sleeping Beauty | Complete | 10 interactive pages |

## Features

- Multi-story architecture: stories are JSON data discovered automatically (`import.meta.glob`)
- 10 unique interactions: tap, drag, swipe, cumulative-objectives, and multi-step battles
- English narration via speech synthesis (tap the caption bar to replay)
- Procedural code graphics — no image assets required
- Progress saved per story (localStorage)
- BGM + SFX (procedurally synthesized)
- Installable PWA, works offline, 1024×768 landscape

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Adding a New Story

1. Write the story doc in `stories/<story-id>.md`
2. Create `src/data/stories/<story-id>.json` (see `sleeping-beauty.json` for the schema)
3. If a new interaction is needed, add a page class in `src/pages/` and register it in `src/pages/PageFactory.ts`

The title screen picks up the new story automatically.

## Deploy

Push to `main` triggers automatic GitHub Pages deployment via GitHub Actions.

**Live site:** https://yalaboy.github.io/storybook/

## Android Deployment

This is a PWA — Android users can install it directly from the browser:

1. Open the live site in Chrome
2. Tap "Add to Home Screen" or Chrome menu → "Install app"

### Native APK Options

| Approach | Effort | Notes |
|----------|--------|-------|
| **PWA (current)** | Done | Installable from browser, no Play Store |
| **Bubblewrap/TWA** | Low | Wraps PWA in Android shell, produces APK |
| **Capacitor** | Medium | Adds native Android project, Play Store ready |
| **Kotlin/Flutter rewrite** | High | Full native, best performance |

**Recommendation:** Bubblewrap is the fastest path — it wraps your existing PWA into an APK with minimal changes.

## iPad Deployment

Add it to the home screen directly from Safari (Share → "Add to Home Screen") — it launches as a standalone landscape app.

| Approach | Effort | Notes |
|----------|--------|-------|
| **PWA (current)** | Done | Add to Home Screen from Safari, no App Store |
| **Capacitor** | Medium | Adds native iOS project, App Store ready |
| **Swift/SwiftUI rewrite** | High | Full native, best performance |
