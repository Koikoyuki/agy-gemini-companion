# ✨ Gemini Companion

[中文文档](./README.zh-CN.md)

A **zero-dependency, standalone** Antigravity pixel pet & multi-mode theme transition plugin. It now runs happily all on its own without any prerequisites — bringing both a **Gemini Pixel Cat** and a **DeepSeek Pixel Whale** to hang out along the top of your composer box, paired with a **hidden bottom-right mode switcher** that flips smoothly between Antigravity's native Dark and Light themes. And if **Claude Studio** is installed, it automatically unlocks all three pets side by side, a 3-stop mode switcher, and the full Clawd startup animation. Every transition can be skipped anytime via the top-right hover button or `Esc`, and every feature has its own **independent toggle**.

This plugin works **completely standalone**, while seamlessly adapting to **Claude Studio** when present — still sending a huge **thank you to @RayOffical/bilibili for creating `agy-claude-studio` and granting permission**.

Support for more theme/beautification packs might happen down the road too — either way, feel free to go make a wish to Gemini (Hajimi) for custom tailoring (?)

May the spirit of open source live on forever.

---

## Features

### 1. Five Independent Switches
Every feature can be toggled live at runtime with zero restarts (persisted to `config.json` and synced across all open Antigravity windows):

| Key | Default | Description |
| --- | :---: | --- |
| `showWhale` | `true` | Show/hide the swimming **DeepSeek Pixel Whale** along the composer water line |
| `showCat` | `true` | Show/hide the **Purple Gemini Pixel Cat** |
| `enableDrag` | `true` | Enable/disable free viewport drag & custom return physics for **Whale, Cat, and Clawd** |
| `enableIntro` | `true` | Enable/disable startup transitions (Clawd 6-act when Claude Studio is installed; standalone follows current theme: Light → Whale, Dark → Cat) |
| `enableThemeSwitch` | `true` | Show/hide the **bottom-right hidden mode switcher** (2-stop `🐱｜🐳` standalone; auto-expands to 3-stop `🐱｜🦀｜🐳` with Claude Studio) |

**Quick Controls in UI**:
- **Right-click any pet** (Whale / Cat / Clawd) or press **`Alt + Shift + W`** (`Alt + Shift + G` also works when no legacy plugin is active) to open the floating Quick Settings popover.
- Hover the **bottom-right corner** to reveal the hidden pill switcher — click a stop or slide across:
  - **Standalone (2 stops)**: `🐱 AGY Native Dark` ↔ `🐳 AGY Native Light`
  - **With Claude Studio (3 stops)**: `🐱 AGY Native Dark` ｜ `🦀 Claude Studio` ｜ `🐳 AGY Native Light`
- Includes a built-in natural-language Skill so you can also just ask in chat to toggle any pet, drag physics, intro animation, or replay transitions.

### 2. DeepSeek Pixel Whale 🐳
- Flat official DeepSeek Blue (`#4D6BFE`) `32×24px` square pixel whale that treats the top edge of the composer box as a calm horizontal water surface, gently patrolling side to side with occasional pixel water spouts.
- **Interactions**:
  - **Single-click**: playful tail-slap splash.
  - **Triple-click**: happy jump + `^ ^` smile + water spout.
  - **Working & Napping**: swims briskly with bubbles while the AI works; when idle, sinks halfway beneath the water to nap while pixel bubbles wrapping `z` / `Z` float up and pop in mid-air.
  - **Free Drag & Water Return**: drop the whale anywhere — it plunges smoothly straight into the water with a pixel-code splash, sinks underwater with rising bubbles, then pops back out and swims home flush along the water surface.

### 3. Purple Gemini Pixel Cat 🐱
- `32×32px` purple-to-pink-purple pixel cat with 3-tier pixel ears, ahoge, heterochromia eyes, and a sparkling 4-point Gemini star hairpin.
- **Interactions**:
  - **Single-click**: friendly wave; **Triple-click**: happy hop with sparkles.
  - **3 Random Curled-Up Sleep Poses**: curls up with its tail tucked in front, randomly cycling without repeats across 3 square-pixel nap poses (A / B / C).
  - **Laptop & Wake-Up Reactions**: occasionally pulls out a minimalist laptop to work; waking from a nap triggers a cozy **bow-stretch**, while interrupting laptop time triggers a **startled fur-poof** (`!` pop + fluffy tail shake).
  - **Free Drag & Hop-Back**: calm hanging paws while lifted, then gravity drop and **bouncy hops** back to its perch.

### 4. Non-Destructive Claude Studio Adaptation 🦀
- **Zero edits to Claude Studio**: automatically detects `agy-claude-studio` to line up **`🐳 Whale — 🐱 Cat — 🦀 Clawd`** in balanced spacing, cleanly layered in front of Antigravity's seasonal snow/frost overlays.
- Non-destructively adds viewport free-drag + **low aerodynamic dash-back** to native Clawd while preserving 100% of its native sprite art and click reactions.
- Switching back to native Dark/Light cleanly hides Claude Studio visual skin & leaked overlays (like duplicate carets or spinners) while keeping helper utilities intact.

### 5. Three Full-Screen Signature Transitions
- **🐳 Whale 5-Act Ocean-Code Transition (→ AGY Native Light)**:
  1. Side-view whale dives into the composer water line, sending pixel-code waves that wash Cat & Clawd underwater.
  2. A translucent blocky deep-water whale shadow glides **1.5 laps strictly underneath UI windows, cards, and text**, slowly surfacing.
  3. Happy (`^ ^`) top-right → bottom-left breach & re-entry bursts crisp white code splashes into a full-screen ocean-code curtain (silently switching AGY to Light Mode underneath).
  4. Reverse blue-and-white code rain with randomized droplet trails drips downward to unveil the light UI.
  5. Whale splashes cleanly back onto its perch while Cat & Clawd pop back up.
- **🐱 Cat 5-Act Teardown (→ AGY Native Dark)**:
  - 3D code mug drops & gets shoved over into a Gemini purple code ocean (silently switching to Dark Mode while Whale dives under) → crossed 3+3 claw rips → X-slash paper tear → starlight blink-hop return, followed by Whale emerging from the water.
- **🦀 Clawd 6-Act Knock-Intro (→ Claude Studio)**:
  - Right-edge double knock (`咚!` `咚!!`, startling Whale into the water) → 3-layer white code frost mask → composer wipe → 2-ring blue code ripple reveal → Cat peek with a 12-star Gemini burst + Whale water emerge.

Hover the top-right corner for a discreet **Skip** button, or press `Esc` anytime.

---

## Installation

### Option A: Install via GitHub URL (Recommended)
1. Open **AGY Market** (or Plugins Manager) in Antigravity and install directly from this repository's GitHub URL.
2. Enable the plugin — it runs automatically via a zero-tool MCP host (`0` context tokens).

### Option B: Manual Install
1. Place the plugin folder into your Antigravity plugins directory:
   - **Windows**: `%USERPROFILE%\.gemini\config\plugins\agy-whale-cat-companion\`
   - **macOS / Linux**: `~/.gemini/config/plugins/agy-whale-cat-companion/`
2. Restart Antigravity or enable the plugin in Plugins Manager (if you had an older `agy-gemini-companion` installed, simply disable/remove the old one).

### Requirements
- Antigravity with standard DevTools debugging port (`DevToolsActivePort`).
- Node.js >= 22 (**no `npm install` needed**, zero external dependencies).

---

## Configuration (`config.json`)

Copy `config.example.json` to `config.json`, or adjust anytime via the UI popover / chat commands:

```json
{
  "showCat": true,
  "showWhale": true,
  "enableDrag": true,
  "enableIntro": true,
  "enableThemeSwitch": true
}
```

## Scripts

```bash
# Run unit tests
npm test

# Inject once into all open Antigravity windows
npm run inject

# Run background watcher with hot-reload on src/*.js and config.json
npm run watch

# Cleanly remove injected DOM and stop watcher
npm run remove
```

## License

[MIT](./LICENSE)
