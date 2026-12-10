# Mutant Kittens (working title)

A multiplayer, browser-based idle breeding and exploration game inspired by the loop of *Dino Mutant: T-Rex*: breed a large population of stat-rolled kittens, send them out into a shared 2.5D neighbourhood to gather, hunt, raid egg nests and beat bosses, and join a tribe to build and defend a base.

## Play the mockup

**[Open the interactive mockup](https://amit-joyo.github.io/Kittens.Mutant/)** (works on phone and desktop, no install).

It is a **design mockup**, not the game: placeholder art, fake data and demo numbers. Try:
- **Nest** (the house): the ~20-condo cat tree for breeding, hatchery baskets, kitchen bowls where babies grow up, the Icebox (roster), the Wardrobe and the Incubator.
- **World** (2.5D neighbourhood): tap the ground to send the nearest or all free kittens, see the route preview, tap enemies, resources, blockers and eggs, toggle auto-hunt, relocate your home (up to 5×/day).
- **Tribe**: search and join, or manage your tribe (donations, ranks, buildings, treaties).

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

Design phase. The next step is verifying the open questions in section 8 of the master plan against the reference game.
