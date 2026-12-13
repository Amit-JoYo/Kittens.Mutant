# Mutant Kittens (working title)

A multiplayer, browser-based idle breeding and exploration game inspired by the loop of *Dino Mutant: T-Rex*: breed a large population of stat-rolled kittens, send them out into a shared 2.5D neighbourhood to gather, hunt, raid dens and beat bosses, and join a tribe to build and defend a base.

## Play the mockup

**[Open the interactive mockup](https://amit-joyo.github.io/Kittens.Mutant/)** (works on phone and desktop, no install).

It is a **design mockup**, not the game: placeholder art, fake data and demo numbers. Try:
- **Nest** (the house): tap **🛠 Edit house** to change room types, swap rooms, paint floors and walls and place decor. Cat-tree condos for breeding, with **🏷 Groups** (colored breeding lines, auto breeding, parent cooldown) and the **🐭 Arena** (cull unwanted kittens for bones), then a **nursery litter** (newborns with closed eyes, revealed later), kitchen bowls where babies grow up, the Icebox (roster), the Wardrobe, the **Workshop** (crafting) and the Incubator.
- **World** (a large 2.5D neighbourhood): **⟲ ⟳ rotate** and a tree mode (normal / low / ghost) so trees don't hide things. Tap the ground to send the nearest or all free kittens, see the route preview, tap enemies, resources, blockers and carriers, toggle auto-hunt. **Teleport your home** (5×/day, 1 min cooldown) with clear rules about where it can land. **🗺 Neighbourhoods**: independent maps you can teleport between. **📣 Signal** for pings and stickers, **📌 Marks** for bookmarks, and jump chips along the top.
- **Tribe**: search, request or accept invites, or manage your tribe: overview (the HQ is also the **storage** that enemies can loot), members (with Leader inactivity), **roles with permissions**, **land** (towers extend territory and must stay connected; cut-off buildings turn neutral after 5 min; **cannonball forge and depot** feed the catapults; repairs after an attack), shared places, **alerts with history and jump**, **diplomacy** (pacts, up to 5 alliances, **trade** between allies, **co-leader votes**, **wars that start 12 h after they are declared**) and settings.
- **Chat**: server, tribe, allies (with an alliance), **war** (during a war), private, groups and friends.
- **🛡 Defense**: set home defenders (3 to 10 slots), open slots to tribe-mates, a 12 h shield (also from a shield token) after a lost home, and trophies (only within ±3). Tap another player's home to send a defender (tribe) or attack it (others).
- **🎒 Inventory** (materials, consumables) feeding the Workshop.

Drag to pan, pinch or scroll to zoom.

## Documents

- [`masterplan.md`](masterplan.md): the master plan (reference analysis, design, architecture, roadmap, open questions, team feedback).
- [`archive/`](archive): earlier versions of the plan and mockups.

## Working on the mockup

`index.html` / `mockup.html` are generated. Edit the parts in [`mockup-src/`](mockup-src) and rebuild:

```
node build-mockup.js
```

## Status

The design and the mockup are done (this is the last mockup, v7). Most questions in section 8 of the master plan are answered. The next step is **the real game**.
