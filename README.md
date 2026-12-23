# King's Raid damage calculator

Unofficial fan tool: pick a hero, set level, gear, runes, perks and enemy debuffs, and see normal, crit and average damage.

Live site: https://ou1ck5cop3.github.io/kings-raid-calculator/

The hero screen holds level, gear, skills and transcend perks. Click a skill for its Skill Info window, where attributes II, III and IV are acquired. **Battle** opens the fight against a stone golem: use a skill to see its damage, and set the enemy on the right. The golem is only a target, its stats are the ones you enter.

Plain static files, no build step. Serve the folder with any web server to run it locally.

The damage steps, skill flags, class and guild buffs and perk values follow the game's own code and tables. Results have not been compared with the running game. Attributes II to IV and the numbers inside skill text come from the game's skill table; a `?` in the text is a number that could not be matched with certainty. Not covered: passive buffs, enemy dodge, pets, unique gear effects, and perks that stack, trigger or run on a timer.

Hero art, models, icons and skill text belong to King's Raid and its owners.
