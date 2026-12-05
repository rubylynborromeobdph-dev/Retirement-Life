# Retirement Life 🌴

A browser-based tropical farming, animal-care, cooking, and restaurant simulation.

The latest visual pass adds organic island scenery, a friendly farmer avatar, expressive animal faces, and gentle animal idle animations.

**Play:** https://rubylynborromeobdph-dev.github.io/Retirement-Life/

**Repository:** https://github.com/rubylynborromeobdph-dev/Retirement-Life

## Current playable systems

- A five-scene animated story introduction with skip and replay controls.
- A tropical 3D island with beaches, palm trees, cottages, stepping stones, meadow details, a farm, an animal paddock, and a restaurant that unlocks at Level 5.
- A cute farmer avatar, expressive island residents, and role-specific staff characters.
- Island residents who stroll around their home areas with gentle walking and idle animations.
- Keyboard movement, mobile touch movement controls, a draggable orbit camera, and zoom.
- Twelve garden plots that unlock progressively as the player levels up.
- Fourteen crops with individual growth times, three visible growth stages, watering, harvesting, seed stock, seed purchases, inventory, coins, and XP.
- Seven animal types: chickens, cows, pigs, sheep, goats, ducks, and bees. Animals unlock by level, can be fed, gain or lose happiness, and produce eggs, milk, wool, truffles, or honey over time.
- A pet-and-staff management system. The Island Corgi unlocks at Level 4; farmhands, cooks, servers, and cleaners unlock at higher levels and automate parts of the farm or restaurant.
- A recipe book with ingredient-consuming timed cooking.
- Restaurant guests who walk in, take a seat, eat, and pay after service.
- Progression tasks, furniture purchases, local save/load, autosave, and a confirmed reset option.

## Controls

| Action | Control |
|---|---|
| Move | WASD or arrow keys |
| Move on touch screens | On-screen direction pad |
| Rotate camera | Drag |
| Zoom | Mouse wheel or trackpad |
| Plant | Select a seed, enable Plant, then click an empty plot |
| Water | Enable Water, then click a planted crop |
| Harvest | Enable Harvest, then click a ripe crop |
| Other systems | Use the toolbar and right-side buttons |

Hovering over a plot only highlights it. It does not plant, water, or harvest.

## Animal care and progression

Animals need feed to produce goods. The animal-yard panel shows ownership, feed status, happiness, and products ready to collect. One carrot feeds the current herd for a limited period. New animal types unlock at different player levels.

The farmer's garden expands through twelve plots. Additional crops, animals, recipes, the restaurant, the pet companion, and staff are gated by level progression.

## Local development

The project is a static browser game. Serve the repository root with any static HTTP server, for example:

    python3 -m http.server 4173

Then open http://localhost:4173/.

Three.js r161, OrbitControls, and RoundedBoxGeometry are bundled under vendor/ and loaded through a relative import map. The game has no runtime CDN dependency and does not require a private backend or paid API.

## Automated QA

A Playwright smoke-test workflow lives at .github/workflows/game-qa.yml. It checks browser startup, story skip, planting, watering, harvesting, animal product collection, cooking, customer payment, movement, shop purchases, save/load, mobile viewport layout, and save reset.

For isolated automated tests, the game exposes test helpers only when loaded with ?qa=1. They are not exposed during normal play.

## Known limitations

This is a playable development build, not a finished commercial release.

- Characters, animals, crops, and buildings are procedural Three.js models rather than custom rigged GLB assets.
- Character and animal movement uses lightweight procedural animation rather than a full skeletal animation system.
- Restaurant service currently handles one active customer/order at a time.
- The task sequence is a progression track, not a real-time calendar with daily resets.
- Mobile touch movement is implemented and the viewport has an automated layout check, but comprehensive real-device and touch-camera testing remains.
- Automated browser checks are smoke tests, not exhaustive testing of every unlock, device, and long play session.

The goal is to keep the game browser-only and hosted on GitHub Pages.
