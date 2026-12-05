# Stillwater 🌿

**Stillwater** is a cozy, browser-based semi-realistic 3D fishing game hosted on GitHub Pages. It is designed for desktop and mobile browsers, with no app installation and no runtime CDN dependency.

**Play:** https://rubylynborromeobdph-dev.github.io/Retirement-Life/

## The experience

Take a quiet seat by the water, cast a line, and see what swims by. The game focuses on gentle progression rather than timers or pressure.

- A semi-realistic 3D lagoon with a third-person follow camera, animated water, sandy shorelines, grassy islands, trees, rocks, reeds, and soft natural lighting.
- A wooden player boat with a seated angler, nearby NPC fishing boats, underwater fish schools, unlockable sea-creature visitors, and a fishing line, float, surface bite, and reel-in animation.
- Fully automatic fishing: the fisher casts, waits for a bite, reels in, and casts again without any tapping.
- One simple pause/resume control for the automatic fishing loop. A fish already on the line is always reeled in automatically.
- A fish book that records every species discovered and the largest specimen caught.
- Fish rarity levels: common, rare, epic, and legendary, with a colorful catch reveal and collection discovery celebration.
- Rod and lure upgrades that improve bite times and discovery odds.
- Three fishing places with their own fish: Willowbend Pond, Seaglass Cove, and Moonpetal Lake.
- Automatic fishing from the first visit, with capped offline catch rewards.
- Original ambient music generated in the browser with Web Audio. It starts only when the player turns it on.
- Local save/load in the current browser, including upgrades, location, and discoveries.
- Third-person camera follows the boat. Drag to look around and scroll to zoom.\n- Keyboard and on-screen controls steer the boat around the lagoon.\n- Responsive layout and touch-friendly controls for phones and tablets.

## Controls

| Action | Control |
|---|---|
| Fishing | Starts automatically when the game opens |
| Pause / resume | **Pause fishing** or **Resume fishing** |
| Reeling | Automatic whenever a fish bites |
| View discoveries | **Fish book** |\n| Steer boat | **WASD / arrow keys** or on-screen arrows |\n| Look around | **Drag** on the 3D scene |\n| Zoom | **Scroll** |
| Change location | **Places** |
| Improve gear | **Improve gear** |
| Music | Toggle **Music on/off** |

The fisher sits in a gently bobbing boat and handles casting and reeling for you. There are no energy bars, forced ads, or real-money purchases.

## Browser technology

The game is a static website made with HTML, CSS, JavaScript, a locally bundled Three.js module, a Canvas 2D gameplay simulation/fallback, and the Web Audio API. It does not require a remote font or runtime asset CDN.

To run locally from the repository root:

    python3 -m http.server 4173

Then open http://localhost:4173/.

## Saving and social-world scope

Progress is saved locally in the browser. A save does not automatically sync between devices or browsers.

The anglers visible in the first build are ambient NPC characters. Real-time multiplayer, online accounts, chat, and cloud saves require a backend service and are not represented as live multiplayer in this version.

## Automated QA

The Playwright smoke suite checks:

- Three.js startup and third-person camera initialization\n- 2D simulation canvas fallback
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

Stillwater has evolved from its original 2D fishing prototype into a semi-realistic third-person 3D lagoon while keeping the existing collection, progression, tasks, upgrades, audio, and local-save systems.
