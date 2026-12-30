# Direction: King's Raid calculator

As of 2026-12-29. This is the why and the where-to. [HANDOFF.md](HANDOFF.md) covers running and changing the site; [README.md](../README.md) holds the game rules and data formats.

## Purpose

Let a King's Raid player see what a hero or a team really does, using the game's own rules, in screens that feel like the game.

It began as a damage calculator for one hero. It now answers three questions, each built on the one before:

1. **What does my hero do?** Hero Info, Best Gear and Battle.
2. **Which heroes are good at what?** Ranking.
3. **Which team should I take, and will it survive?** Team. This is where the project is heading.

## Where it stands

| Part | State |
|---|---|
| Hero Info, gear, runes, perks, Soul Weapons | Complete for the content players can reach |
| Battle and Ranking | Complete, each hero on its own |
| Status Effects, Misconceptions | Complete as far as the game records go |
| Team | Damage and buffs work for 10 formats. Boss attacks and survival only for the 3 World Bosses |

The largest unknown: the damage dealt in a fight has never been compared with the running game. Hero stats matched one in-game screen, and one skill's text matched to the digit.

## Where it is going

**Decided by the owner**

- Teams for every team format in the game, one format at a time. The World Boss version is the template.
- For each team, show the totals that matter: damage, buffs, durability, and how likely it is to beat the boss.
- Count everything a team brings, including Soul Weapons and buffs from allies.
- Where a boss's attacks are known, give a Tip for each one.

Every format has damage and buffs. Boss attacks outside World Boss are not read yet. The owner says when, and which comes first.

**Suggested, not decided**

- Compare a few hits with the running game, starting with a plain hit without buffs. Every total rests on this.
- Suggest the best hero swap for a team.
- Include teams in Export Heroes.

**Recurring**

- The numbers come from game version 1.7.8. After a game patch, compare the new records with the old ones and update what changed.
- When a hero is released, add it to `OPEN` so its Not obtainable tag goes away.

## Principles

1. **Follow the game.** Same layouts, names, icons and limits. If the game does not have it, do not invent it.
2. **Records over text.** When a description and the game's record disagree, count the record and say so.
3. **Only what players can use.** Tier 6 gear, stage 6-21, no Techno slots, no enchants. Heroes and items that cannot be obtained stay visible with a tag.
4. **Realistic by default.** New gear starts at average rolls, not perfect ones.
5. **Honest numbers.** Say what is not counted. Say "from the game files", never "confirmed", until it is checked in play.
6. **Reuse, do not duplicate.** One editor, opened wherever it is needed. The Team window uses Hero Info's own controls.
7. **Keep people where they are.** Open a window instead of sending them to another page.
8. **Never lose a player's work.** Old saves must load, and changing a setting must not hide or clear what they built.
9. **Few words.** State the rule first. Add a short example only if it is needed.

## Lessons from feedback

| What went wrong | What to do |
|---|---|
| One Soul Weapon menu set the whole team | Set things per hero, where the hero is shown |
| Changing the boss showed an empty team | Keep the team and recalculate |
| Gear icons looked clickable but only the text worked | Make the icon and its row open the slot |
| A button moved people from Hero Info to the Battle page | Open a window in place |
| Long lists had no search or filter | Add both to any long list from the start |

## Adding a team format

1. List the format's rules: team size, time limit, bosses, and what ends the fight.
2. Read each boss's attacks from the game records: first use, Cooldown, cast time, power, and what stops it.
3. Add the format to `TF` and the bosses to `TB`, and extend `tmFight` only for rules World Bosses do not have.
4. Write a Tip for each attack. If the record does not prove something, say it is unknown.
5. Check that one hero alone gives the same damage as in Battle, then try several full teams.
6. List what is not counted in the README.

## Limits that do not change

- The game and emulator are read-only: no changes to game files or memory, and no login tokens.
- Game tables and code listings stay out of the public repo, and so do private details.
- It is an unofficial fan tool. Art, models and text belong to King's Raid and its owners.
