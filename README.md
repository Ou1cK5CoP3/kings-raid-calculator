# King's Raid damage calculator

Unofficial fan tool: pick a hero, set level, gear, runes, perks and enemy debuffs, and see normal, crit and average damage.

Live site: https://ou1ck5cop3.github.io/kings-raid-calculator/

The hero screen holds level, gear, skills and transcend perks. It follows the layouts in the game files, so it only holds what the game shows: click a skill for its Skill Info window, a perk to learn it, the rune ring for the Runehenge. **Battle** also holds everything that is calculator only: hits, buffs and the enemy. **Battle** opens the fight against a stone golem: use a skill to see its damage, and set the enemy on the right. The golem is only a target, its stats are the ones you enter.

Plain static files, no build step. Raise the number in `stats.js?v=` in `index.html` with every change to a script or JSON file, so browsers never mix old and new ones. Serve the folder with any web server to run it locally.

The damage steps, skill flags, class and guild buffs and perk values follow the game's own code and tables. Base HP, ATK, P.DEF and M.DEF match one in-game screen (Dimael, Lv 94, Transcend 3). With the same gear and runes, the full HP, ATK, P.DEF, M.DEF, Crit, Crit DMG and Penetration match it too. Damage has not been compared with the running game. Hit counts come from the skill timeline in the skill table. Attributes II to IV and the numbers inside skill text come from the game's skill table; a `?` in the text is a number that could not be matched with certainty. Not covered: passive buffs, enemy dodge, pets, unique gear effects, and perks that stack, trigger or run on a timer.

Items and runes are the game's own: `items.json` holds each item's code, slot, tier, grade, set, class, name, level limit and icon cell, and `art/_i*.webp` hold the icons. Click a gear slot or the rune ring to open its window. About 780 items have no icon file and use the icon of the same-named item of another tier; Manticore gear uses the Beast of Chaos icons, which is a guess. Seven Ancient orbs have no known icon, and items with no name or no art are left out. Any of a hero's four unique treasures fits the Main Treasure slot or a Secondary one, each only once; Secondary slots give Additional Options only. Maya's four have no name or finished art in the game files, so they are numbered. Not counted: Manticore, Beast of Chaos, Dark Legion, Ancient and Hero set effects, and additional rune skills. Technomagic gear is left out of the site; its rows stay unused in `items.json`. Saves from before items had names get the first real item with the same slot, tier and grade.

Hero art, models, icons and skill text belong to King's Raid and its owners.
