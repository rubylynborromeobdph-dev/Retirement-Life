# Stillwater Farm 🌿

Stillwater Farm is a cozy, browser-based 3D idle game combining a fishing dock, a growing garden, and a tiny restaurant. Tap the boat to collect fish, tap ready plots to harvest produce, cook recipes, and tap waiting customers to serve meals.

**Play:** https://rubylynborromeobdph-dev.github.io/Retirement-Life/

## Main loop
1. Tap the boat to start a fishing trip, then collect its catch when it returns.
2. Tap ready garden plots to harvest fruit and vegetables. Plots regrow automatically.
3. Tap the restaurant to choose a recipe and start a cooking timer.
4. Tap a waiting customer to serve a finished dish and earn coins and XP.
5. Level up to unlock new crops, fish, dishes, customers, and production perks.

## Idle progression
- Fishing trips and cooking orders finish on timers.
- Ready dishes remain ready until served; garden plots regrow after harvest.
- Offline progress is capped at eight hours.
- Every level-up grants coins and checks for new content unlocks. Every third level grants an additional coin bonus.
- The daily board contains up to **30 tasks per day**. Tasks reward coins and XP and refresh on the next local calendar day.
- Progress is saved locally in the browser.

## Content
- **Garden:** carrot, tomato, sweet corn, strawberry, pumpkin, blueberry, peach.
- **Fish:** bluegill, goldfish, golden koi, pufferfish, moonfish, rainbow trout.
- **Recipes:** garden salad, fish stew, cornbread, berry pie, golden koi roll, peach cloud cake.
- **Customers:** Mia, Theo, Luna, Kai, Duchess Rose.

## Controls
| Action | How |
|---|---|
| Fish | Tap the boat or Fishing dock action |
| Harvest | Tap any ready garden plot |
| Cook | Tap the restaurant, choose a recipe, then tap Cook |
| Serve | Tap a waiting customer when a dish is ready |
| Daily goals | Tap Daily tasks |
| Pantry | Tap Pantry |
| Level rewards | Tap Perks |

## Browser technology
- HTML, CSS, JavaScript ES modules
- Locally bundled Three.js r180 in vendor/three.module.js and vendor/three.core.js
- Smooth, high-segment sphere and capsule geometry, rounded buildings, warm directional sunlight, hemisphere lighting, and PCF soft shadows
- No runtime CDN dependency
- Local browser saves; no account or cloud sync

Run locally with: `python3 -m http.server 4173`, then open http://localhost:4173/.

## Save migration
On first launch, the new farm checks the previous stillwater-save-v1 save and carries over coins, level, XP, fish discoveries, and total catches into farmstead-idle-save-v1. The original save is retained.

## Automated QA
The Playwright smoke suite checks the Three.js scene, harvesting, fishing, cooking, serving, the 30-task daily limit, level progression, save/load, mobile layout, and the absence of external runtime requests or browser errors.
