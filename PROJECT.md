# PROJECT.md — Architecture

Developer guide for the interactive storybook engine.

## Big Picture

A multi-story interactive storybook. The **engine** (scenes, page base class, UI, systems) is generic. Each **story** is a JSON document describing pages, backgrounds, characters, and items. The title screen discovers all stories via `import.meta.glob` and shows a card per story. Tapping a card launches `StoryScene`, which drives the pages through `PageSequencer`.

```
TitleScene ──(storyId)──▶ StoryScene ──▶ PageSequencer ──▶ BasePage subclasses (per PageType)
                              ▲                                     │
                              └────── onPageComplete ◀──────────────┘
                              (shows Next button, loads next page)
```

## Directory Layout

```
src/
  main.ts                  Phaser.Game bootstrap + landscape lock
  GameConfig.ts            shared Phaser config (1024×768, FIT, touch)
  types/story.d.ts         StoryConfig / PageConfig / CharacterConfig / ItemConfig
  scenes/
    BootScene.ts           generates procedural textures (white, sparkle, confetti, star, heart)
    TitleScene.ts          story cards + mute toggle
    StoryScene.ts          BGM, caption bar, progress, Next button, completion flow
  pages/
    BasePage.ts            shared lifecycle (enter/setup/complete/exit) + spawn helpers
    PageFactory.ts         PageType string → page class (single switch)
    <PageType>Page.ts      one class per interaction type
  objects/Character.ts     container + 8 emotion faces, wave/bounce/jump/shake/squash
  ui/                      Button, NextButton, ProgressBar
  systems/
    PageSequencer.ts       page lifecycle: load → start → next → complete
    AnimationSystem.ts     popIn/bounce/float/shake/pulse/moveTo/particles
    FeedbackSystem.ts      floating praise text, star popups
  managers/                AudioManager (BGM/SFX), SaveManager (localStorage)
  utils/                   Speech (TTS), MathUtils
  assets/
    visual/                CharacterGraphics, ItemGraphics, BackgroundGraphics (procedural)
    audio/SynthSounds.ts   procedurally synthesized SFX + BGM
  data/stories/*.json      story data (discovered by glob)
```

## Story JSON Schema

```ts
interface StoryConfig {
  id: string;
  title: string;
  subtitle: string;
  coverColor: number;      // decimal (JSON has no 0x literals)
  background: BackgroundKey;
  bgm?: BgmKey;
  pages: PageConfig[];
}

interface PageConfig {
  id: string;
  type: PageType;          // see below
  background: BackgroundKey;
  caption: string;         // on-screen subtitle (English)
  narration: string;       // TTS text (English)
  characters?: CharacterConfig[];
  items?: ItemConfig[];
  taps?: string[];         // ids of tappable items (investigate page)
  scene?: string;          // cutscene key for tap-cutscene
}
```

## PageTypes (interactions)

| PageType | Interaction | Status |
|----------|-------------|--------|
| `tap-aurora` | Tap Aurora's face 3× to wake her; then gift options | done |
| `party` | Cumulative taps (cake/presents/balloons/fairies) → group forms | done |
| `tap-cutscene` | Scripted tap chain; `scene` key selects `maleficent-curse` or `true-loves-kiss` | done |
| `counter-curse` | 3 fairies in sequence → softens curse | done |
| `find-wheel` | Find & tap 5 spinning wheels (wrong tap shakes the nearest one) | done |
| `investigate` | Drag curtain, tap door/chest → wheel revealed, spins, tap it | done |
| `sleep` | Swipe to put each character to sleep, then the kingdom | done |
| `dragon-battle` | Phillip: drag to move, tap to strike, swipe-up to jump; 5 hits | done |
| `celebration` | Tap/swipe for confetti until everyone gathers | done |
| `tap` | Generic tap page (not yet implemented) | planned |

**Adding a new interaction type:** subclass `BasePage`, then register the mapping in `PageFactory.ts`. No engine changes needed.

## Character System

- `CharacterGraphics.createCharacter()` draws each named character; `CharacterGraphics.createDragon()` for dragon form.
- `Character` wraps body/face/arms in a container. `setEmotion()` redraws the face (neutral/happy/excited/surprised/sleepy/sad/angry/wink).
- Anchor: head at `y = -125`, head radius 30. Characters stand near `y ≈ 690-700` (GROUND_Y = 680).
- `CharacterOptions.sword` adds a sword for Phillip.

## Item System

- `ItemGraphics.createItem()` by key; items are `Phaser.GameObjects.Container`s.
- JSON item ids must be unique (`flower-1`, `flower-2`, …) — used as map keys.

## Completion Flow

1. A page calls `this.complete()` once its objective is met.
2. `StoryScene.onPageComplete` shows the `NextButton` (bottom-right).
3. Tap → `PageSequencer.next()` → destroys current page, enters next.
4. Last page → `onStoryComplete` → THE END screen with Read Again / Home.

Pages must always destroy their own objects and input listeners in `exit()`.

## Conventions

- Landscape 1024×768, `Scale.FIT`, touch-first (`touch-action: none`).
- All text/audio in English. Narration auto-plays on page enter; tapping the caption bar replays.
- JSON is data — no `0x` literals, no trailing commas, no comments. Use a JS file if logic is needed.
- Procedural graphics by default; swap to PNG sprites later without engine changes (graphics live behind the `createCharacter`/`createItem`/`drawBackground` functions).

## Verification

```bash
npm run lint
npm run build   # tsc + vite build
npm run preview # serve dist/
```
