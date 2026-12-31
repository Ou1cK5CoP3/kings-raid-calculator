# Handoff: King's Raid calculator

As of 2026-12-31, `v=71`. This covers how to run the project, change it safely, and what is still open. [README.md](../README.md) holds the game rules and data format notes; read it before changing any numbers. [DIRECTION.md](DIRECTION.md) says what the project is for and where it is going.

- Repo: https://github.com/Ou1cK5CoP3/kings-raid-calculator
- Live: https://kings-raid-builder.pages.dev/ (Cloudflare Pages project `kings-raid-builder`, no build command, output folder `/`)
- Older address, still published: https://ou1ck5cop3.github.io/kings-raid-calculator/

## State

All requested work is published. The automated tests pass and the live files match the repo. There is no half-finished change.

**No damage number has been compared with the running game.** The values come from the game files, version 1.7.8. The hero stat sheet matched one in-game screen (Dimael, Lv 94). Do not describe other results as confirmed.

## Before handing over

1. **Save the game tables if you need them.** They sit in a temporary folder on the owner's PC, and a cleanup can delete them. Everything else is in the repo. See "Tools".
2. **Give the new owner access** to the GitHub repo, or transfer it.
3. **Know what a new address does.** Saved heroes and gear templates live in each visitor's browser under the site's address. If the address changes, visitors start empty. Export Heroes and Import Heroes (All Heroes page) move heroes and templates by hand, but not teams.

## Run it

Serve the repo folder with any static web server, then open the address:

```powershell
python -m http.server 8791 --bind 127.0.0.1
```

There is no build step and nothing to install. The 3D heroes load three.js 0.170.0 from jsDelivr, so they need internet access.

Heroes saved on `127.0.0.1` and on `localhost` are separate. Use an address that holds no heroes you care about when testing.

## Files

| File | Holds |
|---|---|
| `index.html` | All pages, styles and most of the code |
| `stats.js` | Hero stat sheet: level, stars, gear, runes |
| `fx.js` | Skill effects on the 3D heroes |
| `viewer.js` | 3D hero and hall |
| `heroes.json` | 103 heroes: skills, texts, amounts, hit timing |
| `stats.json` | Base stats, gear stats, options, perks, Soul Weapons |
| `items.json` | Items, runes, artifacts, item effect texts |
| `battle.json` | The game's skill records (`r`), ranking tables `q` and `a`, bosses `foe` |
| `mechanics.json` | Status Effects > Hero Skills, control effects on skills (`control`), All Heroes search (`inText`) |
| `art/`, `m/` | Icons and pictures, 3D models |
| `tools/` | Tests and ranking builder; the site does not use them |

## Main functions in `index.html`

| Function | Does |
|---|---|
| `live`, `calc`, `avg` | One hit: stats in, damage out |
| `fight` | Timed battle in 10 ms ticks |
| `bestGear` | Best Gear search |
| `OPEN`, `noOwn` | Heroes the game gives out, and the tag on all others. Update on each hero release |
| `foeOf` | DEF, Toughness and own passives of the picked boss for a damage type. `lock` means DEF debuffs do nothing (`defCh`); `rampX` in `fight` handles reduction that changes over time |
| `rankHero`, `toughness` | Ranking of damage and Toughness |
| `support`, `TK`, `HEAL`, `MANA` | Support and Defensive rankings |
| `CUT`, `cuts`, `inUse` | Cooldown cuts and resets during a fight, shown under skills in Ranking. `CUT` is a hand-made table checked against the records; its format is in the line above it. Permanent cuts are not in it, `tune` puts them in the Cooldown. Notes only: uptime ignores them, `fight` works them out itself |
| `tabs`, `supRows` (inside `rkRows`) | Section buttons of Defensive skills, Support skills and Control and utility; `RK().part` is the chosen section. `supRows` also draws Enemy ATK down in Control and utility. |
| `rowNow`, `utility`, `CTL`, `stuns` | `rowNow` works out one `mechanics.json` row (time, amount, chance, condition) for a hero's setup; the Control and utility ranking, the stuns in the damage views and the Control line of the skill window all use it, so they agree. An operation with 7 in its column 30 is switched off until a `ModSkillEnabled` turns it on; column 25 is its own chance. A modifier aimed at a whole skill (operation 0) does not change its control effects. Unique Weapons and Unique Treasures often overwrite a value that the skill record holds, so read a row's number after that change, not from the skill record. `rows` hold effects at their base strength; `more` (same shape, shown only in Status Effects) holds the same effect again when a treasure, perk, Unique Weapon or Soul Weapon phase makes it stronger or longer, because `rowNow` already works that out in Ranking. Mana over time (`GetMot`, `ModMpOnTime`), `ModAttackSpeed` and `ModPhysicalPowerR` count as Mana, ATK Spd and ATK. DMG reduction, DEF up, Penetration, Dodge, Block, CC Resist and flat ATK have no category. Most CC and damage immunity is not an `ImmuneCc` operation: it is a flag (`CanBePhysicalCc`, `CanBePhysicalDamaged`) on the state the operation applies, in the game's `StateTable`, so check both |
| `tune` | Adds perks, enhancements, treasures and weapons to a skill in those two rankings |
| `idle` (in `fight`) | Counts the steps in which only cooldowns, mana and the current swing move, so `fight` can skip the rest of the work. Anything new that `fight` checks every step must be added here too, or it will be missed |
| `hire`, `serve` | Ranking's background threads (half the CPU cores, 8 at most). Each runs the page's own script on a stand-in page, so code that runs on load must not need a real page. The page hands them the files it already loaded (`RAW`), so they use no network. If one fails, `ranking` works on the page itself, with the same numbers |
| `tables` | Puts the loaded JSON in place, for the page and the threads |
| `TF`, `tmRule`, `tmFoes`, `tmFit` | Team page formats. `TF` holds each format's team size, seconds and note; `tmRule` merges it with `TB`. An enemy without attacks in `TB` shows damage against its HP and no survival. `tmFit` carries a team into another format's places. |
| `tmDb` | Lists a World Boss's debuffs on heroes from `db` in `TB`. Its ATK and DMG cuts are not taken off Team damage yet. |
| `TB`, `tmMake`, `tmGive`, `tmGuard`, `tmFight`, `tmRun`, `tmEdit`, `tmOwn`, `team`, `tmShow` | Team page. `TB` holds each World Boss's time, ATK rise and attacks with Tips (format in the line above it); add a boss there. `tmGive` turns a logged `fight` into buffs for allies, `tmGuard` lists healing and damage cuts, `tmEdit` moves Hero Info's level, stars and tab panel into the Team window (`tmHome` puts them back) and makes that hero the current one; a Ranking hero is a copy until `touch` calls `tmOwn`. `sw` in a slot or in `S.tm` is a Soul Weapon choice from older saves and is still read, `tmFight` runs the boss's attacks. `fight` takes allies' buffs in `h.ext` and fills `log` with average effects |
| `rkRows`, `peek` | Ranking rows and the pop-up behind their icons |
| `norm` | Repairs older saved heroes when they load |
| `route` | Pages: `#battle`, `#heroes-list`, `#effects`, `#misconceptions`, `#ranking`, `#team` |

## Make and publish a change

1. Edit the files.
2. Raise the number in `stats.js?v=71` in `index.html`. Every script and JSON file uses it, so skipping this leaves visitors with a mix of old and new files.
3. Run `node tools/test.cjs`. Expect `PASS sample 401261` first, 21 `PASS` lines in all and no `FAIL`. The other lines are information only.
4. Open every page the change touches, on desktop and at phone width, and check the browser console.
5. Check that an old saved hero still loads.
6. Commit with the GitHub noreply address and push to `main`. Cloudflare Pages and GitHub Pages both publish it within a few minutes.
7. Compare the live files at both addresses with the repo before calling it published. Cloudflare rejects files over 25 MB.

## Tools

Both need Node.js and run from any folder.

**Tests:** `node tools/test.cjs` checks that the page script parses, then the damage math, stat curves and old saves.

**Ranking builder:** `node tools/mkx.cjs` rebuilds `q` and `a` in `battle.json` from these files in `tools/`:

| File | Lists |
|---|---|
| `exs.txt` | Team effects of perks, treasures, weapons and Soul Weapons |
| `exd.txt` | Defensive effects |
| `ext.txt` | Effects that count in Toughness |
| `q0.json` | Buffs and debuffs from the skills themselves |

`BAD 0` means it wrote `battle.json`. Otherwise it lists each problem and writes nothing.

**Game tables and code listings** are not in the repo: about 3.3 GB, needed only to check a rule against the game or add heroes. They belong to the game, so keep them out of the public repo.

There is no single script that rebuilds the other JSON files. They came from many one-time scripts, so edit the JSON directly and do not rerun those.

## Rules the owner set

- The interface matches the game. No invented features or duplicate buttons, and little text. Reuse the build's own windows and icons.
- Where the game's text and its records disagree, count the record and say so.
- Gear stops at Tier 6. Stage 6-21 is the highest. Techno slots stay out. Enchants stay out (not usable in game).
- Work out stats from level, gear and points instead of asking for them.
- Old saves must still load.
- The game and emulator are read-only: no changes to game files or memory, and no login tokens.
- Keep private details out of the repo.
- Small changes, one-line comments, and ask before deleting or restructuring files.

## Known gaps

- Rankings treat each hero alone, without allies' buffs. The owner chose this. The Team page counts them.
- Team page: only World Boss has the enemies' attacks, so other formats show no survival. A suggestion for the best swap is not built. World Boss's base ATK was 250,200 until `v=70`, which used the DEF tier by mistake; the records give 625,500. Teams are saved per format in the browser (`teams/all`: `b` is World Boss's list, `f` the other formats', `at` the last enemy per format, a team’s `v` its total per boss; `tmOld` merges older saves that kept a list per boss) but Export Heroes does not include them. Results are not checked against a real fight. README lists what is not counted.
- Battle has no enemy attacks, so effects that need a block, dodge, kill or hit taken do nothing there.
- The boss list leaves out closed content, event bosses, towers and ordinary Story stages. A boss's Dodge and partial Block Chance are not counted. See README.
- Not counted: pets, enemy dodge, timed artifact and class weapon effects, and damage from the enemy's Max HP.
- Kaulah S3's third enhancement says Crit Chance +250, but its record raises the ATK boost by 25%. The record counts.
- Perks that switch off part of their own skill (Kain, Valance, Yuria, Evan, Zafir) are not counted against it in the Support and Defensive rankings.
- Soul Weapon effects have their own rows in those rankings.
- 55 numbers in skill texts still show `?` because no record proves them.
- Velkazar runes are tagged Not obtainable on a player's word. The game files do list packages with them.
- `SkillDescription.bvo` is encrypted and was left alone.

## Good next step

Compare a few skill hits with the running game, starting with a plain hit without buffs. This is the largest unknown.

## Rights

Hero art, models, icons and skill text belong to King's Raid and its owners. The site is an unofficial fan tool.
