# Retirement Life 🌴

A browser-based tropical farming, animal care, cooking, and restaurant simulation.

**Play:** https://rubylynborromeobdph-dev.github.io/Retirement-Life/

**Repository:** https://github.com/rubylynborromeobdph-dev/Retirement-Life

## Current development build

The game is a Three.js browser experience. It includes:

- A five-scene animated story introduction, skip control, and replay
- A 3D tropical island with beaches, palms, cottages, farm plots, animal paddock, and a restaurant that unlocks at Level 5
- Keyboard movement, mobile touch movement controls, and an orbiting camera
- Farming with 14 crop types, crop-specific growth times, three visible growth stages, watering, harvesting, crop inventory, coins, and XP
- Seven animal types with timed product generation, collection, feeding, and happiness
- A recipe book with ingredient-consuming timed cooking
- Restaurant customers who walk in, sit, eat, and pay after service
- Level-gated crops, animals, and recipes, plus a sequence of island tasks
- Furniture purchases, local save/load, autosave, and a confirmed reset option

## Controls

| Action | Control |
|---|---|
| Move | WASD or arrow keys |
| Rotate camera | Drag |
| Zoom | Mouse wheel / trackpad |
| Plant | Select a seed, enable Plant, then click an empty plot |
| Water | Enable Water, then click a planted crop |
| Harvest | Enable Harvest, then click a ripe crop |
| Other systems | Use the toolbar and right-side buttons |

Hovering over a plot only highlights it. It does not plant, water, or harvest.

## Local development

The project is a static browser game. Serve the repository root with any static HTTP server, for example:

    python3 -m http.server 4173

Then open http://localhost:4173/.

Three.js and OrbitControls are currently imported from jsDelivr through an import map, so the game requires an internet connection to load those libraries. The game does not require a private backend or paid API.

## Automated QA

A Playwright smoke-test workflow lives at .github/workflows/game-qa.yml. It checks the browser boot, story skip, planting, watering, harvesting, animal product collection, cooking, customer payment, movement, shop purchase, save/load, mobile toolbar bounds, and save reset.

For isolated automated tests, the game exposes test helpers only when loaded with ?qa=1. They are not exposed during normal play.

## Known limitations in this development build

This is not being represented as a finished commercial-quality simulation yet.

- World characters, animals, crops, and buildings are procedural Three.js models, not finished rigged GLB character/animal assets.
- Character and animal animation is lightweight procedural motion rather than a full skeletal animation system.
- Restaurant service currently handles one active customer/order at a time.
- The task sequence is a progression track, not a real-time calendar with daily resets.
- Mobile layout is responsive, but touch movement controls and a full mobile interaction pass still need implementation and testing.
- Three.js is currently loaded from a CDN rather than bundled locally.
- Full end-to-end browser QA must pass in GitHub Actions before a release can be called verified.

The goal is to keep the game browser-only and hosted on GitHub Pages.
