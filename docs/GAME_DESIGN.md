# Stillwater: Game Design

## High concept
A quiet, browser-based semi-realistic 3D fishing getaway viewed from a third-person camera. The player visits gentle lakes and coves, catches small and mysterious fish, improves their gear, and slowly fills a personal fish book.

## Design pillars
- **Relax:** soft colours, gentle movement, bright major-key plucked melodies, no pressured timers or energy gates.
- **Discover:** every waterway holds a distinct set of fish, sizes, and rarity levels.
- **Progress:** rods and lures become more capable; fish species gain individual mastery levels; tasks reward bonus XP and coins; new fishing places open every five player levels.
- **Collect:** the fish book tracks fish mastery, discoveries, catch counts, rarity, personal size records, and unlockable sea creatures.
- **Belong:** small background anglers and environmental life make each place feel inhabited without demanding social interaction.

## Visual direction
A semi-realistic, gently stylized 3D world viewed from behind the player boat. Use a local Three.js build, physically based water and wood materials, soft sunlight, shoreline sand and grass, trees, rocks, reeds, underwater fish schools, NPC anglers, and a softly following camera. Drag to orbit the view and scroll to zoom. The interface remains warm paper and soft glass, with generous spacing and clear touch targets.

## Audio direction
Original, upbeat and playful major-key melodies with bouncy plucked notes generated locally with Web Audio. Music and water/catch effects have separate volume sliders, effects can be muted independently, and preferences persist locally. Music is opt-in. No third-party music or copyrighted soundtrack is bundled.

## Main loop
1. Watch the angler swing and cast the line out into the water.
2. See the landing splash and watch the float until a bite.
3. Watch the hooked fish wriggle and splash at the surface.
4. See the fish squirm as it is reeled toward the boat, then reveal its name and rarity.
5. Add the fish to the collection, train that species, complete tasks, and earn coins and experience.
5. Improve the rod and lure to improve bite time and odds of rare catches.
6. Unlock other waterways and discover their local fish.
7. Unlock optional hands-free fishing for a calmer idle play style.

## Progression
- Willowbend Pond is the starter location.
- Seaglass Cove unlocks at Level 5.
- Moonpetal Lake unlocks at Level 10.
- Rod upgrades improve waiting time and rarity weighting.
- Lure upgrades improve rare-fish weighting.
- Auto fishing unlocks after the rod reaches Level 3 and a coin purchase is made.
- Offline rewards are capped and only apply after auto fishing is unlocked and enabled.

## Fish and rarity
Fish have a species, location, rarity, coin value, and size range. The fish book stores the number caught and the largest recorded size. First-time discoveries give a small bonus.

Rarity levels: Common, Rare, Epic, and Legendary.

Each species gains 30 mastery XP per catch and levels independently. Tasks include species-specific catches, catch totals, new discoveries, and rare catches. Completing a task grants bonus coins and player XP. Individual sea creatures unlock at level and catch-count milestones between island unlocks.

## Platform and technical scope
The game is a static web page built with HTML, CSS, JavaScript, locally bundled Three.js, a Canvas 2D gameplay simulation/fallback, and Web Audio. It is intended to run on desktop and mobile browsers and deploy through GitHub Pages. No native app installation is required.

The first build stores progress in browser local storage. Visible background anglers are NPCs, not live players. Actual multiplayer presence, chat, player accounts, and cross-device cloud saves require a future backend and must not be implied by the offline prototype.

## First playable feature set
- Responsive semi-realistic 3D scene with a third-person follow camera, local Three.js runtime, shoreline environment, water animation, underwater fish, NPC boats, and touch-friendly camera orbit
- Free boat steering across the water with keyboard and touch controls; animated wake follows the moving boat and boat position is saved
- Animated casting, landing splash, bobbing float, visible fish struggle at the surface, squirming reel-in, and only then the fish reveal
- Fishing cast/bite/reel loop
- Fish rarity, sizes, species mastery, and collection book
- Task board with bonus coin and XP rewards
- Unlockable sea creature collection with level and catch milestones
- Rod and lure upgrades
- Three unlockable fishing locations
- Optional auto fishing and capped offline earnings
- Upbeat generated soundtrack, independent music/effects volume controls, and persistent sound preferences
- Local save/load and reset
- Mobile-friendly controls
- Automated browser smoke tests
