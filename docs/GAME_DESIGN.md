# Stillwater Farm: Game Design

## High concept
A cozy browser-based 3D idle farm where fishing, farming, and cooking form one connected business. Players tap the boat to collect fish, tap garden plots to harvest produce, tap the restaurant to cook, and tap waiting customers to serve meals.

## Design pillars
- **Relax:** soft colors, gentle animations, short friendly interactions, and no energy gates.
- **Gather:** fish, fruit, and vegetables become shared ingredients for the restaurant.
- **Serve:** cooking transforms gathered ingredients into dishes, and customers turn dishes into coins and XP.
- **Progress:** every level grants coins and can unlock content or a production perk.
- **Return:** timers continue while the game is open and capped offline progress rewards returning players.

## Visual direction
A smooth, stylized 3D diorama with a cozy social-farming tone. Use high-segment sphere and capsule geometry, rounded buildings, curved roof forms, warm directional sunlight, hemisphere lighting, soft shadows, animated water, and rounded chibi characters with glossy eyes, highlights, and rosy cheeks. Avoid sharp block silhouettes and flat-shaded primitives.

## Core loop
1. Tap the boat to start a fishing trip.
2. Collect the fish when the boat returns.
3. Tap ready farm plots to harvest fruit and vegetables.
4. Use fish and produce to cook recipes at the restaurant.
5. Tap customers in the queue to serve finished dishes.
6. Earn coins and XP, complete daily tasks, level up, and unlock new crops, fish, dishes, and customer types.

## Idle systems
- Garden plots regrow after harvest.
- Fishing trips finish on a timer and can be collected when ready.
- Cooking orders finish on a timer and remain ready until served.
- Offline progress is capped at eight hours.
- Local saves record inventory, plots, timers, level, XP, customer queue, tasks, and business progress.

## Daily tasks
The daily task board contains at most 30 tasks. Tasks track harvesting, fishing, cooking, serving, collecting ingredients, and earning coins. Completion grants coins and XP. The board refreshes using the player's local calendar date.

## Level progression
Each level-up grants a coin reward and checks for content unlocks:
- Crops: carrot, tomato, sweet corn, strawberry, pumpkin, blueberry, peach
- Fish: bluegill, goldfish, golden koi, pufferfish, moonfish, rainbow trout
- Recipes: garden salad, fish stew, cornbread, berry pie, golden koi roll, peach cloud cake
- Customers: Mia, Theo, Luna, Kai, Duchess Rose

Every third level also grants a bonus coin reward and production perk.

## Save compatibility
The new farmstead-idle-save-v1 format imports coins, level, XP, fish discoveries, and catch totals from the previous stillwater-save-v1 fishing save. The original save is retained.

## Platform and technical scope
A static web page built with HTML, CSS, JavaScript ES modules, locally bundled Three.js r180, and WebGL. The game is designed for desktop and mobile browsers, deployed through GitHub Pages, with local browser saves and no runtime CDN dependency.
