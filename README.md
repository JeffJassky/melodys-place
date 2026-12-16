# Melody’s Place

Double-click **Melodys-Place.html** in a desktop browser. Everything needed to play is inside that file. The source folder’s **index.html** is also playable with its adjacent files. Use one copy consistently for automatic saves. On a phone, open in a full browser that runs local HTML and JavaScript. Some file viewers only preview documents.

## A first visit

- The first time you play, a six-step tour introduces Biscuit, Jeff’s note, the bathroom, outings, trinkets and the journal. You can skip it or choose **Settings → Replay the welcome tour** at any time. Earlier saves go straight to your room.

- **You play as Biscuit**, a cinnamon Highland calf. Tap the floor to walk or double-tap to run. The left and right arrow keys walk, Shift with an arrow runs, Space jumps, T turns around and S sits. Tap Biscuit on the rug to see the tricks and closet. Jeff’s messages are for Melody. His cues appear as text while Biscuit performs the moves. The first tap or keypress starts the soundtrack. Settings has separate music and effects sliders.
- For a guided introduction to the cue games, choose **Jeff → On my word**. For free play, choose **Outings → Jeff’s place**. You can return to the next stop from Jeff’s menu. **Jeff → Three-stop date → See all dates** has all 20 routes.
- Collect 23 fridge magnets across seven destinations, one for each game won there. They go on the kitchen fridge. Completing a location for the first time adds its souvenir if missing, plus 30 Good Girl Points. Completing Jeff’s place or the café unlocks a collar charm. Both trail walks count toward the walking club charm at 20 miles. Tap Jeff’s sweatshirt in Little space to unlock its matching charm for Biscuit.

- Tap Biscuit to feed her, cuddle her or play together. Tap the handwritten note to start a task. Fold it to reach the laptop. The flowerpots open the garden. Turn on **Show clues** in Settings to find other objects.
- Choose **Jeff → Three-stop date** for a guided session. Choose **Play style** to change the scripted dialogue. Pet and Dumb girl are opt-in adult, session-only choices. Dumb girl adds consensual degradation and an optional **Report to Sir** word game. Use **On leash → Report to Sir** or play from the end of a game. Pause, unclip or enter Little space to return to sweet play. Open **Bathroom** in your room. Sweet lets Biscuit use the potty freely. In Pet, tell Jeff. In Dumb girl, ask him. A reply may be yes, no or a wait of one to three real minutes. After a no you can ask again. During a wait, play something else and return to the bathroom when Biscuit is ready. These are fictional replies. The game sends no messages and stores no bathroom history. Switching styles, pausing roleplay or reloading clears the timer.
- **Potty** is Biscuit’s fourth care meter. A full bar means she’s comfortable. Feeding her uses 12 points, filling the Stanley uses 18 and each mini-game win uses 5. A new day takes off 20. At 25 or below, a little dot appears on Bathroom. Open Biscuit’s care panel or visit the toilet for a potty break to refill it. Only her current comfort level is saved. There’s no penalty for an empty bar.
- On a small screen, swipe horizontally, use the arrows, or tap the center caption to recenter. Outings also has destination shortcuts on small screens.
- Play **Trinket rush** at Pip’s shop for a longer puzzle. The claw machine is there too. Groups of six or more leave the move count unchanged. A board saves after every move. Tap trinkets in the backpack to decorate, then tap them in the room to rearrange them.
- Try **Kitchen → Bake together**. Find the actual cookie jar, pot, oven, mixer and freezer. In **Little space**, tap the cuff of Jeff’s sweatshirt, the lamb, the dinosaur, the chain, the blanket, the laptop or the coloring book.

## Three things that track progress

| Thing | Where | What fills it |
| --- | --- | --- |
| Jeff’s note | Card in her room, top bar | Today’s three things. Resets each day. |
| Daily journal | On her desk, the Journal button, the logo | One entry per day that all three things on Jeff’s note are done. |
| Fridge magnets | The kitchen fridge, top bar | One magnet per game won at a place. All of a place’s magnets earn its big magnet, 30 points and its souvenir. |

**Fridge magnets** opens a full kitchen close-up. The 23 game magnets and seven place keepsakes are all on one door. Tap a faded picture to see its game and the progress for that place. Checked magnets are yours. Drag one onto another spot, or tap **Move** and choose a spot. The kitchen shows the same arrangement on the lower fridge door. The arrangement saves with your progress and works with existing saves.

**Daily journal** opens the book on the desk. Tap a sticker to see the date and game behind it. Choose **Chapters** to jump to another memory or **Records** to see scores and replay games. The desk shows a spread on wide screens and a single page in portrait.

See the [fridge preview](fridge-preview.jpg), [journal preview](journal-preview.jpg) and [artwork and prompts](ART.md). Preview screenshots use sample progress.

## Goodbyes

When she leaves a place that has a neighbor, that neighbor says goodbye in a bubble with their portrait. Each has a library of lines in `goodbyes` in `town.js`: everyday goodbyes, comments on a game she just won there, and for Pip and Moss a wish for an item she does not own yet. The wishes are flavor only; nothing tracks them.

## Opening the map

Home, the bathroom, the kitchen, Little space, Jeff’s place and the window garden are open from the start. Six places open one at a time and stay open:

| Place | Opens when you |
| --- | --- |
| Pip’s shop | Earn 30 Good Girl Points in total |
| Bean Bug | Finish everything on Jeff’s note once |
| Dog park | Win 5 games |
| Miso Moon | Cook one dinner in the kitchen |
| Treasure trail | Own a Peach sneaker, Mary Janes or Rain boots |
| Cloverbell Farm | Collect 6 fridge magnets and harvest from the window garden |

Some places also keep hours on the game clock. This is separate from unlocking: an unlocked place can be closed for the night.

| Place | Hours |
| --- | --- |
| Pip’s shop | 9 am to 9 pm |
| Bean Bug | 5 am to 6 pm |
| Miso Moon | Noon to midnight |
| Cloverbell Farm | 4 am to 1 am |
| Dog park | Sunrise to sunset (6 am to 9 pm) |
| Treasure trail, window garden, Jeff’s place, bathroom, home | Always |

A place closed for the night gets a dusk tint and a clock, and its host says when it reopens. A round already under way can finish, and you can keep playing there until you leave. The fast 30-minute day cycles the hours too.

A locked place is greyed out on the map and every button to it carries a padlock. Tapping one shows its host’s note with your progress. Jeff’s note, dates and requests only ask for games in open places. Saves from before this change keep any place a game was already won in.

## The clock and the garden

The clock defaults to device time. Tap it to preview the opposite lighting for eight seconds, see Jeff’s request, or try a repeating 30-minute day. Each place has a separate nighttime painting. Dawn and dusk use color changes and a crossfade between the two paintings. At Jeff’s place the curtains close at night. Fast time starts at 7 am and keeps going while the file is closed. Morning starts at 6 am, afternoon at noon, sunset at 5 pm and night at 9 pm. Each phase has an optional request worth 15 extra points once per real calendar day. The period when you finish the activity determines the bonus.

Water seeds to start growth. Strawberries take one game or 30 minutes, flowers take two games or an hour, cookie trees take three games or 90 minutes, Petal cactus takes four games or two hours and Sunbeam aloe takes five games or two and a half hours. Each succulent yields its matching trinket. The first pipe puzzle you solve each day waters dry seeds and takes 30 minutes off plants that are already growing. The small flower by the clock tells you when something is ready. Changing the game clock leaves the growth timers and daily note on real time.

## Play guide

There are 33 games in the journal’s records, plus smaller activities. Sixteen games use the full-screen arcade controls. Fourteen of these have a countdown and an untimed option. Untimed wins also count toward the book and mastery. Use the pause button or Escape during a round. The new games pause when the window loses focus.

| Stop | What to try |
| --- | --- |
| Bedroom | Tap the rolled mat to play Morning stretchies on the rug. Watch Biscuit, then repeat each sequence for three rounds. Choose Show me again to replay it. |
| Bathroom | Tap the sink for Tooth brushies, the mirror to brush Biscuit’s hair, the shower for shampoo, the tub to scrub dirty shoes or the toilet for a potty break. Rub the bubbles and rinse the drops. Brush by swiping from each arrow to its star, or tap the two ends in order. |
| Jeff’s place | In Wait for it, ignore the false cues and press Space or tap the heart on “Now”. In His sequence, watch Biscuit demonstrate the pattern, then repeat it with the buttons or A S D F. Fast taps play back in order. Play a duet with A S D F, or write a loop across four beats and three pitches to hear it in the living room. |
| Dog park | Drag a throw ahead of the moving pup or aim with the arrows and press Space. In Tunnel dash, jump fences and duck under striped gates. The bench has a deduction puzzle. |
| Bean Bug | Hold each ingredient and release inside the band. Hold Tip out to correct an overpour. Trace three foam designs, or assemble drive-through orders. |
| Treasure trail | Use the arrows or hold along a path to walk the maze. Sweep the compass and release in the gold zone to dig. A separate side quest combines clues, route planning and trinket trading. |
| Miso Moon | Steer the steamer under the requested dish, drag pearls to untangle noodles, or match plates. |
| Cloverbell Farm | Tap a lane to collect stars or swipe to steer between bales. Light the barn by toggling adjacent bulbs, or open Biscuit’s sketchbook. |
| Kitchen | Tap the tumbler on the counter or beside the bedroom laptop. Stop the water when it reaches the green band. Choose Dinner for two. For spaghetti, draw large circles or use Twirl, then tap as the meatball moves over each basil leaf. For the frittata, put a topping into every moving slice, then hold and release Heat for six seconds in the green zone. |
| Window garden | Catch flowers and berries in your basket. Avoid the muddy shoes. Rotate pipes to water the greenhouse, then grow and harvest plants. An existing Stanley win still counts toward this stop. |

## Friends and finds

**Outings → Neighbors** introduces all eight locals. Each has a daily favor and a favorite trinket. Finish the named activity, then tap their star to claim the gift and eight points. If you already own it, the gift converts to its selling price. Pip runs the shop, Moss keeps the trading cache, and Crumb handles the kitchen.

Every game lives in one place and opens there. Starting one from somewhere else, such as Jeff’s note or a date, travels there first. A neighbor you meet away from their place points you to it instead of starting a game. The host of each place gives the win message. Jeff speaks at his place, at home and in the kitchen.

Each ordinary game win has a 20% chance of a trinket while any are missing. This includes first wins and records. Records improve the odds of a rare item within a successful roll. The game checks your backpack and room, preferring items you’ve never found. When you have the whole set, you keep earning points. A missing destination souvenir takes the place of a random roll. Finishing a date adds 15 bonus points. Deliberate trades, specific purchases and gardening can still give you extra copies.

New items save immediately. Choose **Keep in backpack** to close the celebration. At Pip’s shop, choose **Sell to Pip** to open your backpack. Pick an item to hear his offer, then accept or decline. Common, uncommon, rare, epic and legendary trinkets sell for 3, 12, 38, 120 and 340 Good Girl Points. The collection book remembers everything you have found. Displayed items and chapter pins stay off the counter.

## How the daily journal works

The note has a morning ritual, one featured activity and four clickies. Twenty-nine featured games rotate in shuffled blocks, plus stretchies. Finishing all three things on Jeff’s note adds that day to the journal as an entry, with 25 bonus points. Every seven entries finish a chapter and unlock a keepsake pin if it’s missing. Twelve chapters fill a volume after 84 completed days, then the chapter sequence repeats. There is no missed-day penalty. New puzzles, shop stock, trades, crops, mastery levels and date choices use a mix of day-based and per-round variation.

**Settings → Save a copy** exports progress to JSON. Use **Load a save** to move it to a new browser or device. Local HTML storage varies by browser and file location. Make a backup before moving or renaming the file. A save contains game progress including game history, no raw messages or media. Most individual rounds and active guided dates restart when you close the game. Trinket Rush and the coloring page resume.

## Design and sources

Biscuit, reward prices, game dialogue, story prompts and puzzle rules are original inventions. The room and maps are illustrated interpretations. Jeff’s place uses the layout, colors and furniture visible in the living-room video. The illustration simplifies distances, props and lighting. The walking route combines the flooded preserve and the later cache into one play area. The clothing and toys draw on the local media review. No private photography, clips, message database, account access, server or analytics are required. The game contains personal references and adult text, so keep the playable file private.

The dinner cards draw on the small plates at [Hawkers St. Petersburg](https://eathawkers.com/wp-content/uploads/2020/06/StP-QR-Menu.pdf). The coffee game borrows the [Pineapple Espresso drive-through setting](https://pineappleespressostpete.com/). The orders are made up for play. The [Cozy Cow festival](https://bcairboats.com/cozy-cow-christmas-festival/) informed the farm and hayride. No past orders or menu availability are implied.

## Development

- Edit **game.js** for the shared state, daily note, interface and navigation. **activities.js** covers pet care, trinkets, the garden and stretchies. **rituals.js** handles the welcome tour, bathroom, grooming and full-screen lessons. **places.js** contains the kitchen, puzzles and room interactions. **routes.js** contains Trinket Rush, dates and the cue game. **game.css**, **journey.css** and **valley.css** handle layout and animation.
- **world.js** holds the clock, maps, requests, stamps and wardrobe. **keepsakes.js** and **keepsakes.css** handle the two close-ups. **actors.js** draws the cast. **score.js** synthesizes the soundtrack and effects. **arcade.js** manages round state, scoring, timers, input and destination games. **studio.js** adds the music and cue games. **town.js** contains the residents, rewards, greenhouse pipe puzzle, light preview and reply game. **dinner.js** contains the pan and spaghetti games.
- For a new game add its ID, name, icon, action and result handling. Call `finish` once on victory. Map objects use percent positions within the artwork. The item and Biscuit sheets use four columns and four rows. The neighbor sheet has eight active positions and one unused slot to keep existing saves compatible. See [art prompts](ART.md) and the font licenses in [art](art/).
- Run `python3 build.py` from this folder to rebuild the standalone file in its parent directory. The builder reads the listed game files and art only.
- Tests require Node, Playwright and Chromium. With Playwright installed, run `node tests/melodyall.cjs`. Optionally set CHROMIUM_PATH or SNAPSHOTS. The suite loads the standalone build offline in isolated browser contexts. It exercises controls, saves, and simulated progression. It uses direct actions and simulated frames for some game state checks. The audio test measures both output channels. Layout checks cover portrait and landscape browser sizes. It does not measure real long-term engagement.
