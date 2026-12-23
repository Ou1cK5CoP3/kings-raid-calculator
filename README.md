# King's Raid damage calculator

Unofficial fan tool: pick a hero, set level, gear, runes, perks and enemy debuffs, and see normal, crit and average damage.

Live site: https://ou1ck5cop3.github.io/kings-raid-calculator/

The hero screen holds level, gear, skills and transcend perks. It follows the layouts in the game files, so it only holds what the game shows: click a skill for its Skill Info window, where the text shows the damage against the current enemy in green, a perk to learn it, the rune ring for the Runehenge. Hold the mouse on a perk for one second to read it. **Compare** puts two heroes side by side and can put the current setup on any hero of the same class and attack type. The cross on a hero card removes that hero. **Battle** shows every hit of a skill, and its Battle Stats window holds the hit table, the enemy and the buffs.

Plain static files, no build step. Raise the number in `stats.js?v=` in `index.html` with every change to a script or JSON file, so browsers never mix old and new ones. Serve the folder with any web server to run it locally.

The damage steps, skill flags, class and guild buffs and perk values follow the game's own code and tables. Base HP, ATK, P.DEF and M.DEF match one in-game screen (Dimael, Lv 94, Transcend 3). With the same gear and runes, the full HP, ATK, P.DEF, M.DEF, Crit, Crit DMG and Penetration match it too. Damage has not been compared with the running game. Hit counts come from the skill timeline in the skill table. Attributes II to IV and the numbers inside skill text come from the game's skill table; a `?` in the text is a number that could not be matched with certainty. Not covered: passive buffs, enemy dodge, pets, unique gear effects, and perks that stack, trigger or run on a timer.

In `heroes.json`, each damage amount has `n` (hits or ticks) and `k`: `dot`, `mon` (added against non-heroes), `rep` (replaces the first amount against non-heroes), `boss`, `other` (other enemies only), `stack` (per stack) or `if` (conditional). No `k` is a plain hit. `q` marks a count the game text leaves out, so one is counted and the total shows a +. `other`, `stack` and `if` amounts are listed but not added to the total. Ticks come from the effect's length and interval in the game data, for one stack.

Items and runes are the game's own: `items.json` holds each item's code, slot, tier, grade, set, class, name, level limit and icon cell, and `art/_i*.webp` hold the icons. Click a gear slot or the rune ring to open its window. Normal gear stops at T6, the highest tier players can obtain; `items.json` still holds T7 and T8, which the page skips. About 780 items have no icon file and use the icon of the same-named item of another tier; Manticore gear uses the Beast of Chaos icons, which is a guess. Seven Ancient orbs have no known icon, and items with no name or no art are left out. Any of a hero's four unique treasures fits the Main Treasure slot or a Secondary one, each only once; Secondary slots give Additional Options only. Maya's four have no name or finished art in the game files, so they are numbered. Not counted: Manticore, Beast of Chaos, Dark Legion, Ancient and Hero set effects, and additional rune skills. Technomagic gear is left out of the site; its rows stay unused in `items.json`. Saves from before items had names get the first real item with the same slot, tier and grade.

The Artifact slot lists all 99 artifacts with their effect at each star. Only effects that are always on are counted in the damage (for example a flat ATK or Crit DMG bonus, or a bonus against a single boss). Timed, stacking and triggered effects are shown but not counted, and the item window says so.

Hero art, models, icons and skill text belong to King's Raid and its owners.
