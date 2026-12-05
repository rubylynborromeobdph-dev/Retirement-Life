# Stillwater 🌿

**Stillwater** is a cozy, browser-based 2D fishing game hosted on GitHub Pages. It is designed for desktop and mobile browsers, with no app installation and no runtime CDN dependency.

**Play:** https://rubylynborromeobdph-dev.github.io/Retirement-Life/

## The experience

Take a quiet seat by the water, cast a line, and see what swims by. The game focuses on gentle progression rather than timers or pressure.

- A colorful, top-down 2D fishing lagoon drawn with the browser's Canvas API, with a playful low-poly look, curved sandy islands, rocks, greenery, glowing fishing spots, and visible fish schools.
- Moving water, clouds, drifting fish, bubbles, shoreline plants, a wooden fishing boat with a seated angler, and nearby NPC anglers drifting in their own boats, each with a name label.
- Fully automatic fishing: the fisher casts, waits for a bite, reels in, and casts again without any tapping.
- One simple pause/resume control for the automatic fishing loop. A fish already on the line is always reeled in automatically.
- A fish book that records every species discovered and the largest specimen caught.
- Fish rarity levels: common, rare, epic, and legendary, with a colorful catch reveal and collection discovery celebration.
- Rod and lure upgrades that improve bite times and discovery odds.
- Three fishing places with their own fish: Willowbend Pond, Seaglass Cove, and Moonpetal Lake.
- Automatic fishing from the first visit, with capped offline catch rewards.
- Original ambient music generated in the browser with Web Audio. It starts only when the player turns it on.
- Local save/load in the current browser, including upgrades, location, and discoveries.
- Responsive layout and touch-friendly controls for phones and tablets.

## Controls

| Action | Control |
|---|---|
| Fishing | Starts automatically when the game opens |
| Pause / resume | **Pause fishing** or **Resume fishing** |
| Reeling | Automatic whenever a fish bites |
| View discoveries | **Fish book** |
| Change location | **Places** |
| Improve gear | **Improve gear** |
| Music | Toggle **Music on/off** |

The fisher sits in a gently bobbing boat and handles casting and reeling for you. There are no energy bars, forced ads, or real-money purchases.

## Browser technology

The game is a static website made with HTML, CSS, JavaScript, Canvas 2D, and the Web Audio API. It does not require Three.js, a game engine download, a remote font, or a runtime asset CDN.

To run locally from the repository root:

    python3 -m http.server 4173

Then open http://localhost:4173/.

## Saving and social-world scope

Progress is saved locally in the browser. A save does not automatically sync between devices or browsers.

The anglers visible in the first build are ambient NPC characters. Real-time multiplayer, online accounts, chat, and cloud saves require a backend service and are not represented as live multiplayer in this version.

## Automated QA

The Playwright smoke suite checks:

- 2D canvas startup
- Automatic casting, bite timing, and reeling without manual input
- Fish book discoveries
- Rod upgrades and automatic fishing pause/resume
- Fishing location unlock and travel
- Save/load persistence
- Music toggle
- Mobile control layout
- Reset and absence of runtime CDN requests or browser console errors

The game exposes QA helpers only when loaded with `?qa=1`. These helpers are not present during ordinary play.

## Project direction

This build replaces the former 3D farm/restaurant prototype with a distinct 2D cozy fishing experience. The older procedural 3D prototype remains in Git history, but it is no longer the active game direction.
