# ✨ Gemini Companion (`agy-gemini-companion`)

[中文文档](./README.zh-CN.md)

A zero-dependency, standalone Antigravity plugin that brings a **Gemini Pixel Cat** companion, **free-drag & return-home physics** for both Gemini Cat and Claude Studio's Clawd, a **6-act Clawd startup transition**, and a **5-act Gemini Cat teardown animation + bottom-right hover style slider** — with **4 independent toggles**!

This plugin requires **Claude Studio** as a prerequisite — special thanks to the creator for developing it and granting permission: @RayOffical/bilibili.

Support for other theme/beautification packs may also be possible — either way, feel free to go make a wish to Gemini (Hajimi) for custom tailoring (?)

May the spirit of open source live on forever.

---

## Features

### 1. Four Independent Switches
Every feature can be toggled independently at runtime (persisted to `config.json` and synced across all Antigravity windows):

| Key | Default | Description |
| --- | :---: | --- |
| `showCat` | `true` | Show/hide the **Gemini Pixel Cat** companion (and whether Act 6 cat entrance plays) |
| `enableDrag` | `true` | Enable/disable free viewport drag, gravity drop & run-back physics for **Gemini Cat** (bouncy hops) and native **Clawd** (low aerodynamic dash) |
| `enableIntro` | `true` | Enable/disable the **6-act mask-erasure startup transition** |
| `enableStyleSwitch` | `true` | Enable/disable the **bottom-right hover style toggle slider** & **5-act Gemini Cat teardown animation** (switches page style only while keeping all features and both mascots) |

**Quick Settings in UI**:
- **Right-click** Gemini Cat or Clawd, or press **`Alt + Shift + G`** anywhere in Antigravity to open the floating Quick Settings popover.
- Toggle any of the 4 switches live, replay the intro, switch styles with Cat teardown / Clawd intro, or preview the cat's wake-up animations.
- Hover the **bottom-right corner** to reveal the hidden slider: **Right = Orange + Crab** (beautified style via Clawd intro) ↔ **Left = Purple + Cat** (native AGY style via Cat teardown).

### 2. Gemini Pixel Cat Companion
- Matched 1:1 to Clawd's `32×32px` pixel body (with purple-to-pink-purple gradient, pointy cat ears, ahoge, swishing tail, heterochromia eyes, and a 4-pointed Gemini star hairpin).
- Works both **side-by-side with Claude Studio's Clawd** (`right: 64px`) and **standalone** (`right: 4px` when Claude Studio isn't installed).
- **Interactions**:
  - **Single-click**: cute in-place wave.
  - **Triple-click**: happy bounce + heterochromia `^ ^` eyes + sparkles.
  - **Idle / Working**: drifts into a cozy nap (`sleeping`) or works on a minimalist Clawd-matched slate-gray laptop (`laptop`) facing Clawd.
  - **Wake-up effects** (when poked or when the AI starts working):
    - From nap (`sleeping`) → **cozy cat bow-stretch** (`wake-stretch`).
    - From laptop (`laptop`) → **startled fur poof** (`wake-poof`, `!` pop + spiky fur + shake-off).
  - **Long-press / Drag** (when `enableDrag` is on): calm expression with gently hanging paws → drop anywhere → gravity fall → **bouncy hops** back to perch.

### 3. Non-Destructive Free-Drag Enhancement for Native Clawd
- Preserves 100% of Claude Studio's native `.ag-cs-crab` sprite art, single-click wave, 4-click tickle, and native lifted sprite.
- When `enableDrag` is enabled, lets you pick up Clawd and drop it anywhere across the window — Clawd lands with dust puffs and performs a **low aerodynamic dash** back to its perch.

### 4. 6-Act Pixel-Code Startup Transition
1. **Act 1**: Pixel Clawd peeks from the right edge and knocks twice (`咚!` `咚!!`) with ripples and subtle window shake.
2. **Act 2**: Ultra-fast GPU-blitted 3-layer dense white code avalanche freezes the screen into pure white frost (silently switching the UI underneath at peak frost).
3. **Act 3**: Clawd wipes open only the bottom composer box.
4. **Act 4**: Clawd hops onto its perch, pauses briefly, then hops twice in place.
5. **Act 5**: A two-ring blue code ripple expands smoothly across the screen to reveal the workspace.
6. **Act 6** *(when `showCat` is on)*: Gemini Cat shyly peeks from below the progress rail, glances at Clawd, then leaps out in a nimble mini-hop accompanied by a wide-spreading 12-star Gemini pixel burst before waving on her perch.

Includes a discreet hover-reveal **Skip** pill in the top-right corner and `Esc` shortcut.

### 5. 5-Act Gemini Cat Teardown & Bottom-Right Hidden Style Slider
- Hover the bottom-right corner to reveal the pill slider (when `enableStyleSwitch` is enabled and Claude Studio is present):
  - **Slide Left (Purple + Cat)** → plays the 5-act **Gemini Cat Teardown** (3D top-down code mug drop & tip → Gemini-palette liquid code ocean → hero-scale Cat 3+3 crossed claw rips → X-slash paper tear → in-place Gemini starlight blink-hop) and switches **page style only** back to native Antigravity while preserving all features and both mascots.
  - **Slide Right (Orange + Crab)** → plays the full 6-act **Clawd Startup Intro** to restore Claude Studio styling.

---

## Installation

### Option A: Install from GitHub URL (via AGY Market or Plugin Manager)
1. Push this folder to your GitHub repository.
2. In Antigravity, open **AGY Market** (or Plugins Manager) and install directly from the repository URL.
3. Enable **Gemini Companion** in Plugins Manager — it starts automatically via a zero-tool MCP host (`0` context tokens!).

### Option B: Manual / ZIP Share Install
1. Copy the `agy-gemini-companion` folder (or unzip `agy-gemini-companion.zip`) into:
   - **Windows**: `%USERPROFILE%\.gemini\config\plugins\agy-gemini-companion\`
   - **macOS / Linux**: `~/.gemini/config/plugins/agy-gemini-companion/`
2. Restart Antigravity (or enable **Gemini Companion** in Plugins Manager).

### Requirements
- Antigravity with DevTools debugging port enabled (same `DevToolsActivePort` mechanism used by Antigravity UI plugins).
- Node.js >= 22 (zero external npm packages required).

---

## Configuration (`config.json`)

Copy `config.example.json` to `config.json` (or edit via the UI popover / natural-language skill):

```json
{
  "showCat": true,
  "enableDrag": true,
  "enableIntro": true,
  "enableStyleSwitch": true
}
```

## CLI & Development

```bash
# Run automated tests
npm test

# Inject once into all open Antigravity windows
npm run inject

# Run live watcher with hot-reload on src/*.js and config.json
npm run watch

# Cleanly remove injected DOM and stop watcher
npm run remove
```

## License

[MIT](./LICENSE)
