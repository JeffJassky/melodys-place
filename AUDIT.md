# Game / location audit

Audit of where each game lives, where it is offered, how it is shown, and who speaks at the end. Line references are to the source at commit `aa8e430`.

## 1. How games are shown today

There are two presentation types, and they behave very differently.

**Arcade games (16).** Full-screen. `arcade()` at `arcade.js:9` first *travels* to the game's home location, plays there, and returns you there afterwards.

**Table games (about 20).** A modal that opens over whatever scene you are in. `modal()` at `game.js:249` paints a *backdrop of another place* behind it, picked from a CSS class. You never actually move, but it looks like you did.

That backdrop is the cause of the two things you saw from Pip's menu:

- Claw machine uses the `.machine` class, which is hard-wired to the **farm** backdrop (`game.js:254`).
- Trinket rush uses `.board`, which falls through to the **bedroom** backdrop.

## 2. Every game

| Game | Key | Type | Home | In-scene button there? | Also offered from |
| --- | --- | --- | --- | --- | --- |
| Tunnel dash | `run` | Arcade | Dog park | Pin | Skip |
| Bench stories | `dog` | Table (dog park backdrop) | Dog park | Pin | Skip; Plate pairs win screen |
| Fetch | `fetch` | Arcade | Dog park | Pin | Skip |
| Milk & honey | `pour` | Arcade | Bean Bug | Pin | Maple |
| Drive-through | `coffee` | Table (café backdrop) | Bean Bug | Pin | Maple |
| Foam art | `foam` | Arcade | Bean Bug | Pin | Maple |
| Secret side quest | `park` | Table (trail backdrop) | Treasure trail | Pin | Moss |
| Firefly trail | `trek` | Arcade | Treasure trail | Pin | Moss |
| Cache compass | `radar` | Arcade | Treasure trail | Pin | Moss |
| Play a duet | `duet` | Arcade | Jeff's place | Pin | — |
| Loop lab | `loop` | Arcade | Jeff's place | Pin | — |
| Jeff says | `says` | Table (Jeff's place backdrop) | Jeff's place | Pin | Jeff menu |
| Wait for it | `stay` | Arcade | Jeff's place | Pin | — |
| His sequence | `echo` | Arcade | Jeff's place | Pin | — |
| Dumpling rush | `serve` | Arcade | Miso Moon | Pin | Bao |
| Noodle knots | `noodle` | Arcade | Miso Moon | Pin | Bao |
| Plate pairs | `plates` | Table (Miso Moon backdrop) | Miso Moon | Pin | Bao; **Kitchen** "Dinner for two"; **Drive-through** win screen |
| Hayride rally | `ride` | Arcade | Farm | Pin | Clover |
| Light the barn | `lights` | Table | Farm | Pin | Clover |
| Sketchbook | `color` | Table (farm backdrop) | Farm | Pin | Clover; **Bedroom** hotspot; **Little space** hotspot; Light the barn win screen |
| Copycat colors | `match` | Table (farm backdrop) | none | **No** | Inside the sketchbook only |
| Water the garden | `fountain` | Table | Window garden | Pin | Honey; Check in button |
| Grow & harvest | `farm` | Table | Window garden | Pin | Honey; Care menu; HUD flower |
| Flower rain | `bloom` | Arcade | Window garden | Pin | Honey |
| Spaghetti | `pasta` | Arcade | Kitchen | Hotspot | Crumb |
| Frittata | `eggs` | Arcade | Kitchen | Hotspot | Crumb |
| Cutie Crack | `bake` | Table (kitchen backdrop) | Kitchen | Hotspot | Crumb |
| Cookie butter latte | `brew` | Table (**café** backdrop) | Kitchen | Hotspot | — |
| Fill the Stanley | `water` | Table (kitchen backdrop) | Kitchen (per code) | **Bedroom** hotspot only | — |
| **Trinket rush** | `rush` | Table (bedroom backdrop) | **none** | **No** | Trinket box menu; Pip |
| **Claw machine** | `claw` | Table (**farm** backdrop) | **none** | Bedroom "Stuffies" hotspot | Trinket box menu; Pip |
| **Trinket trade** | `swap` | Table | Treasure trail | "Trade" button | Trinket box menu; **Pip**; Moss; trail win screen |
| Stretchies | `stretch` | Table | Bedroom | Hotspot | Care menu |
| Scrub the shoes | `shoes` | Table | Bedroom | Hotspot | — |
| Tidy together | `tidy` | Table | Bedroom | Hotspot | — |
| Daily clickies | `click` | Table | Bedroom | Hotspot | Little space hotspot |
| Tooth brushies | `brush` | Table | none | **No** | Jeff menu "Wind down" |
| Tuck in | `tuck` | Table | Little space | Hotspot | — |

On top of this, three menus launch **any** game from **anywhere**:

- **Today's note / All tasks** (`game.js:603`), framed as Jeff's note.
- **Three-stop dates** (`routes.js:154`), framed as Jeff leading.
- **Around town → Meet anyone** (`town.js:103`). You can open any neighbor from any scene and launch their three games directly.

## 3. Problems found

1. **Pip has no games of his own.** His favor list is Trinket trade, Trinket rush and Claw machine (`town.js:8`). None lives in the shop. The shop is not a location in the atlas, so it has no pins.
2. **Trinket rush has no home** and no in-scene button anywhere.
3. **Claw machine is split three ways.** Hotspot in the bedroom, backdrop of the farm, offered by Pip in the shop.
4. **Trinket trade is Moss's**, at the trail, but Pip offers it too. Moss's menu also shows "Sell to Pip".
5. **Fake travel.** Table games paint another place's backdrop without moving you.
6. **"Meet" menus launch games directly** from other locations, with no "go there" framing.
7. **Cross-location win buttons.** Plate pairs ends with "Go to the dog park", which launches Bench stories directly. Drive-through offers Miso Moon. The kitchen's "Dinner for two" offers Plate pairs "at Miso Moon".
8. **Cookie butter latte** is a kitchen game with a café backdrop.
9. **Fill the Stanley** counts as a kitchen game in code, but its only button is in the bedroom. The README says there is one on the kitchen counter; I did not find it in the kitchen hotspot list.
10. **Tooth brushies and Copycat colors** have no in-scene button.
11. **"Trinket box" and "Backpack"** are the same screen (`bag()` at `activities.js:128`). The bedroom hotspot and the shop button say Backpack; the modal title says Trinket box.

## 4. Who speaks at the end

Every win goes through `finish()` (`game.js:379`), which always renders the line as a message from Jeff. Arcade wins route through it too (`arcade.js:215`).

| Location | Host | Win lines today | Needs |
| --- | --- | --- | --- |
| Dog park | Skip | "He's coming to sit on our blanket now" (Fetch); "Look who just beat the puppy" (Tunnel dash); Bench stories result | Speaker swap; Fetch line rewritten |
| Bean Bug | Maple | "Here, take the one with the extra drizzle" (Milk & honey); latte art score (Foam art); Drive-through result | Speaker swap; lines already fit Maple |
| Treasure trail | Moss | "We left a tiny heart in the last logbook" (Cache compass); "Another mile for the walking club" (Firefly trail); "You found the box" (Side quest) | Speaker swap; Cache compass line rewritten |
| Miso Moon | Bao | "Pull up a chair, I saved you a seat" (Dumpling rush); "You made untangling dinner look easy" (Noodle knots); "I've got your hand for the walk back" (Plate pairs) | Speaker swap; Plate pairs line rewritten |
| Farm | Clover | "Scoot over, I'm coming too" (Hayride); "I saved you the warm side of the hay bale" (Light the barn); "Signed Melody" (Sketchbook) | Speaker swap; first two rewritten |
| Window garden | Honey | "A whole basket of flowers for our windowsill"; "Honey is doing a happy little dance"; harvest line | Speaker swap; lines rewritten to first person |
| Kitchen | Crumb | "Slide over, I want the crispy edge" (Frittata); "One with my name on it" (Cutie Crack); "I'll do the dishes" (latte); Spaghetti | **Decision:** these read as Jeff cooking with her |
| Shop | Pip | "Shelf N packed"; "A clean catch"; trade line | Speaker swap; lines fit Pip |
| Jeff's place | Jeff | All five | Keep |
| Bedroom, Little space | Jeff | Stretchies, Stanley, shoes, tidy, clickies, tuck in, brushies | Keep. These are Jeff's care lines |

The **Pet** and **Dumb girl** play styles append a Jeff line to every win (`game.js:405`). Under a neighbor speaker, that add-on should become a separate, second message from Jeff, and only in those styles.

In-round hints (`g.say`, for example "A little farther right next throw") are unattributed captions and can stay as they are.

## 5. Proposed rules

**Rule 1. Every game has exactly one home, and an in-scene button there.**

**Rule 2. A menu in a place only launches games in that place.** Anything else must be a clearly labelled trip: "Go to the dog park → Bench stories". Picking it travels first, visibly, then opens the game.

**Rule 3. Only Jeff sends you elsewhere to play.** That covers Today's note, "You choose for me", and dates. Neighbors opened from "Around town" show their favor as a pointer ("Find me at Bean Bug"), with a "Go there" button, not launch buttons.

**Rule 4. The host of the scene speaks.** Jeff speaks at his place, at home, and as a second voice in Pet / Dumb girl styles and on dates.

**Rule 5. No fake backdrops.** A table game opens over the scene you are actually in.

### Two kinds of games

Yes, the code already has two kinds, and I would make that the official split:

- **Place games.** Tied to one location. All arcade games, plus table games hosted by a neighbor.
- **Home rituals.** Stretchies, Stanley, shoes, tidy, clickies, brushies, tuck in, care. Bedroom and Little space only.

I would **not** add a third "plays anywhere" kind. Nothing needs it once Trinket rush and the claw machine have homes, and it is what caused the confusion.

### Proposed homes for the orphans

| Game | Proposed home | Why |
| --- | --- | --- |
| Trinket rush | **Pip's shop** | It is about packing a shop shelf. Give it a shop backdrop and a hotspot. |
| Claw machine | **Pip's shop** | A claw machine fits a whimsy shop. Remove the bedroom "Stuffies" launch, or make that hotspot something else. |
| Trinket trade | **Treasure trail only** (Moss) | Already has its button there. Remove from Pip. |
| Sell to Pip | **Shop only** | Remove from Moss. |
| Copycat colors | **Farm**, next to the sketchbook | Add a pin or a sketchbook entry point. |
| Tooth brushies | **Bedroom** | Add a hotspot. |
| Fill the Stanley | **Bedroom** | Matches its only button. Fix the code's kitchen mapping. |
| Cookie butter latte | **Kitchen** | Fix the backdrop. |
| Sketchbook | Farm, and stays in Bedroom / Little space | It is her own sketchbook, so carrying it makes sense. The one sanctioned exception. |

This makes the shop a real location with Pip as host and two games, plus buying and selling. Pip needs a third favor to replace Trinket trade; "sell or buy something today" would work.

## 6. Work plan

1. **Location model.** Add the shop, bedroom and Little space to the same structure the atlas uses, so every game has a home in data. Fix the Stanley and latte mappings.
2. **Backdrops.** Remove the class-based backdrop guess. Table games open over the current scene.
3. **Menus.** Rebuild Meet, Trinket box, and the cross-location win buttons to follow rules 2 and 3. Add the "Go there" trip pattern.
4. **Missing buttons.** Shop hotspots for Trinket rush and Claw machine; bedroom hotspot for brushies; Copycat colors entry.
5. **Speakers.** `finish()` picks the host from the game's home. Rewrite the lines marked above. Second Jeff message in Pet / Dumb girl styles.
6. **Tests.** The Playwright suite launches games by action name, so most should survive. Add a check that every game key has a home and an in-scene button, and that no menu launches a game outside its location without the trip label. Rebuild with `build.py` before running.

## 7. Decisions needed

1. **Claw machine home:** Pip's shop (proposed), or keep it in the bedroom as a home ritual?
2. **Kitchen voice:** Crumb, or Jeff? The lines read as Jeff cooking with her. I would keep Jeff in the kitchen and let Crumb only ask favors.
3. **Neighbor menus from "Around town":** pointers with a "Go there" button (proposed), or remove game buttons entirely?
4. **Today's note:** keep launching games from anywhere as Jeff's instructions (proposed), or add a visible travel step there too?
