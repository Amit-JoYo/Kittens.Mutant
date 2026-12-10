# Mutant Kittens (working title) — Master Plan v2

A multiplayer, browser-based breeding / idle-RPG inspired by the *Dino Mutant* loop (hatch → breed → mutate → send on expeditions). Kittens are the default theme; the engine is theme-agnostic.

> **Status:** draft v2. Changes from v1: multiplayer + scalability is now a first-class requirement, the stack is revised, and the scope is cut into verifiable milestones. v1 is kept in `masterplan.v1.md`.
> **Open item:** the description of *Dino Mutant* is still unverified. Phase 0 includes playing the reference game and writing down its real loop before locking scope.

---

## 1. Design Pillars

1. **Simple to start, deep to master.** The first 5 minutes must hatch a kitten, trigger a first mutation, and win a first fight.
2. **Server-authoritative.** The server owns every resource, timer, and RNG roll. The client is a view. This is what makes multiplayer, trading, and leaderboards safe.
3. **Cheap to scale.** No per-player server loops. Everything is timestamp-based and evaluated lazily when the player acts or when a shared event fires.
4. **Theme-agnostic rules.** Swapping the theme never changes game logic (see §3).
5. **Prove fun before polishing.** A headless engine + balance simulator comes before the UI and art.

## 1.5 Game Structure: Two Screens

The whole game is two screens (matching the reference game's structure), and **both are large maps you scroll, drag, and explore** (not menus or static images). Everything you can do is a *place or object on the map*, not a button. See the interactive prototype in [mockup.html](./mockup.html).

### Screen 1 — The Nest (your private, safe home base)
A large scrollable map (several screens wide and tall) with a quick-jump bar. Your kittens live on it as autonomous characters, and each activity is a **place with a visible state**:

| Place on the map | What happens there |
|---|---|
| **Hatchery** | Egg pedestals with live timers. Tap a ready egg to hatch it into a **baby** kitten (mutations are revealed here). Empty pedestals let you buy an egg |
| **Breeding Nests** | Two adults stand in the nest while the timer runs; the result becomes an egg in the Hatchery. Nursery upgrades raise mutation chance |
| **Feeding Meadow** | Food bowls that **you keep filled** (tuna sink). Babies and hungry adults walk to the bowls on their own and eat. Eating makes babies **grow into adults** (size and stats visibly grow); hunger affects power |
| **Training Yard** | Send an adult to a training post; it levels up over time but gets hungry and stops if starving |
| **Healer Hut** | Kittens that fainted in the world are carried here and rest in beds until you revive them with catnip |
| **Genetic Codex** | Collection of discovered rare genes, with permanent bonuses |
| **Gate** | Leads to the World screen |

**Life stages:** a kitten is a **baby** (cannot breed, train, or be summoned) until it has eaten enough to become an **adult**. This is the core pacing mechanic: hatching is instant gratification, growing up is the idle timer, and keeping the bowls stocked is the active chore.

The Nest is single-player and server-validated. Nothing can be stolen from it, and kittens simulated while you're offline use analytic catch-up, not a live walk simulation.

### Screen 2 — The World (shared, multiplayer)
A **huge shared map** (a world = one server shard, thousands of players) that you scroll and seek across, with a minimap, quick-jump chips, and different terrain regions (snow, forest, desert, lakes).

- **Tribe bases:** each tribe owns a walled territory. Your tribe's base has **build plots** where members contribute resources to build watchtowers, walls, barracks, and storehouses. Members can also **station a kitten** as a defender, which removes it from their Nest but adds its power to the base defense.
- **Defense and raids:** enemy tribes raid your base (shown as raiders marching across the map). The server compares raid power to base defense, including while you are offline. A successful raid damages the base and steals some resources, and a repelled raid earns war points. Bases can be repaired.
- **Tribe wars:** time-limited events between two tribes. Points come from raiding the enemy base with your squad (against its saved defense) and from repelling their raids. Allies, neutral tribes, and enemies are visible on the map.
- **Other players** are visible moving across the map (squads gathering, marching), which makes the world feel alive.
- **Summon squad:** only **3 adult kittens (upgradeable)** can be summoned at a time. The rest stay safe at home. Summoned kittens are your attackers and gatherers, and stationed ones are defenders. This is the core risk/reward limiter.
- **Resource nodes:** scattered across the map. The squad **marches** there (travel time depends on distance) and returns with yield based on its power, with far nodes richer but more exposed to rival players.
- **NPC camps:** unlockable chains (Mailman → Vacuum → Dog → Alley Boss → Rat King) that get harder with distance. Losing makes the squad **faint** (carried to the Healer).
- **World portal:** move between worlds. Blocked while the squad is away.

```
        NEST (private, big map)                    WORLD (shared, huge map)
  Hatchery ─ Nests ─ Codex                  My tribe base (build plots, defenders)
  Meadow: bowls, babies grow up      ◄──►   Resource nodes ◄── squad marches (distance = time)
  Training ─ Healer ─ Gate                  NPC camp chains    Rival tribes ── raids / wars
        ▲                                   Other players moving around, portal to other worlds
        └──── fainted kittens / rewards / stationed defenders ────┘
```

**The loop:** breed → hatch a baby → keep the bowls full so it grows up → level it and pick a few strong adults → summon them to gather, fight, and defend the tribe base → earn resources → refill, revive, and upgrade at home → repeat. Summoned kittens can faint and hunger drains, so the two screens constantly feed each other.

**Technical notes for the two-map design:**
- **Rendering:** both maps are scrollable tile/sprite scenes. Only objects near the viewport are drawn (culling), and the World uses chunked data (e.g. 512×512 px chunks) that the server streams by viewport, so a world with thousands of players stays cheap. A minimap and jump shortcuts are mandatory for navigation.
- **World data model:** bases, nodes, and camps are static or slow-changing rows in Postgres keyed by `world_id` + chunk. Moving squads, raids, and marches are **time-parametrized paths** (`from, to, startedAt, speed`) so no per-tick position updates are stored. Positions are interpolated on the client from timestamps.
- **Presence:** other players' visible squads come from a Redis geo/chunk index, sent as deltas over WebSocket only for chunks in view.
- **Raids and defense** are resolved by the server job queue at the scheduled time, using the deterministic battle engine, whether or not the defenders are online.
- **Nest simulation:** kitten wandering/eating is a client-side visual layer driven by authoritative timers (growth, hunger, bowls). The server only validates outcomes, so the autonomous behavior costs nothing server-side.

## 2. What "Multiplayer" Means Here (assumptions to confirm)

This is an **asynchronous, persistent-world** game, not real-time action. Planned social features, in priority order:

| Priority | Feature | Notes |
|---|---|---|
| Must | Accounts, cloud saves, multiple **worlds (shards)** | Players join one world; a world holds a few thousand players |
| Must | Leaderboards per world (power, collection, prestige) | Cheap with Redis sorted sets |
| Should | Global/world chat + friends list | WebSocket; rate-limited, with a profanity filter and reporting |
| Should | **Async PvP:** attack another player's saved defense squad | Server runs the deterministic sim; the attacker watches the replay |
| Should | **Trading / gifting** kittens | Needs escrow-style transactions and anti-dupe checks |
| Could | Guilds ("Clowders") with shared goals and world-boss events | Needs a scheduler and shared-state counters |
| Later | Co-op live expeditions | Only if the community demands it |

**Questions to answer in Phase 0:** Is the economy shared across players (a marketplace) or only gifting? Are worlds permanent or seasonal (reset every N weeks)? Seasonal worlds are good for retention and for balance.

## 3. Layered, Data-Driven Theming

Three layers, so a theme swap never touches rules:

- **`rules`** — balance, formulas, genetics algorithm. Same in every theme.
- **`content`** — species, traits, gene tables, stages, enemies (JSON, schema-validated with Zod).
- **`skin`** — sprites/atlases, names and flavor text (i18n), audio, UI palette.

Entity mapping for the Kitten theme: `Egg → Yarn Basket`, `Dino → Kitten`, `Meat → Tuna/Catnip`, `Bosses → Vacuum Cleaner / Mailman / Rival Alley Cat`.

**Art pipeline (staged to control cost):**
1. MVP: one base kitten silhouette per body type, **palette-swapped** in the shader (color/pattern genes), plus 3–4 overlay layers (ears, tail, eyes, aura).
2. Later: a full paper-doll layer system once the game proves fun.
3. Art source: hand-drawn base sprites + AI-generated variations, cleaned up manually. Keep one style guide and one palette so the result is consistent. Record the provenance of each asset.
4. Add **i18n** from day one (cheap now, painful later).

## 4. Core Gameplay Systems

### 4.1 Economy and timers
- All timers are stored as `{ startedAt, durationMs }` server timestamps and evaluated lazily.
- Offline progress is computed **analytically** (closed form), capped by a configurable limit (e.g. 8 h, upgradeable). It is never simulated tick by tick.
- Active interaction (petting, laser pointer) gives small boosts. The server validates it with rate limits, not trust.
- **Design targets** (placeholders, tune with the simulator): first mutation in ≤5 min, first prestige around day 2–3, visible progress every session. Costs grow roughly exponentially against polynomial income. Every currency needs at least one sink.

### 4.2 Genetics (hybrid model)
- Each kitten has a genome of **gene slots** (e.g. `Color`, `Pattern`, `Ears`, `Tail`, `Element`), and each slot has **two alleles** (dominant/recessive).
- Offspring take one allele from each parent per slot, with a **mutation roll** (base 5%, raised by nursery upgrades) that can produce a higher-tier allele.
- **Recipes:** a small set of special gene combinations produces named rare kittens (e.g. `Fire + Wings`). This gives gene-hunting goals on top of the base RNG.
- **Anti-grind rules:** breeding cooldowns, a per-day free-breed budget, and a **pity counter** that guarantees a mutation after N failed rolls.
- Implemented as a **pure function**: `breed(parentA, parentB, seed, modifiers) → child`. It is fully unit-testable and reproducible.

### 4.3 Stats
`HP, Attack, Speed, Crit` are derived from the genome plus level, so a genome is the single source of truth.

### 4.4 Expeditions and auto-battler
- A summoned squad (cap 3 at first, upgradeable) attacks NPC camps. Camps form an unlock chain with a boss at the end. Losing makes the whole squad faint.
- The same squad can instead be sent on timed **resource trips** (one trip at a time per squad). While away, those kittens are unavailable at home.
- Tribe wars reuse the same battle system against other players' saved defense squads.
- Battle = a **deterministic simulation** on a fixed tick with a seeded PRNG. The result is computed by the server. The client only receives the log/seed and **replays** it as animation.
- MVP: stat-based combat, 1 attack type, no elements. Elements and abilities come in Phase 2.
- Heavy simulation (large guild boss fights) runs in a worker, not in the API process.

### 4.5 Prestige ("Rebirth")
Resets progress in exchange for permanent multipliers. It is the main retention loop, so it moves up to the start of Phase 2.

## 5. Technical Architecture

### 5.1 Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript everywhere** | One language, and the game engine can be shared by client and server |
| Monorepo | **pnpm + Turborepo** | Shared packages, fast builds |
| Shared engine | `packages/engine`: pure TS, no DOM, no I/O | Genetics, economy, and battle logic run identically on server and client; unit-tested; used by the balance simulator CLI |
| Client UI | **React + Vite + Tailwind** | Menus, breeding trees, inventories, responsive layout |
| Client rendering | **PixiJS (WebGL/WebGPU)** | Kitten sprites, battle replays, particles at 60 fps on mobile; used only for the animated views |
| Client state | **Zustand** | Small, serializable |
| API | **Fastify (Node.js)** + **tRPC** or REST with **Zod** schemas | Typed contracts shared with the client |
| Realtime | **WebSocket** (via `ws` or Socket.IO) for chat, notifications, world events | Not for core game state |
| Database | **PostgreSQL** (JSONB for genomes; partitioned by `world_id`) | Transactions for trading, easy analytics |
| Cache / realtime state | **Redis** | Leaderboards (sorted sets), rate limits, sessions, pub/sub between server instances |
| Jobs | **BullMQ** (Redis) | PvP resolution, scheduled world events, season rollovers |
| Auth | Email/OAuth (Discord, Google) via a managed provider or Lucia/Auth.js | Discord login fits the community |
| Hosting | **Containers** (Docker) on a managed platform (e.g. Azure Container Apps or Fly.io), managed Postgres + Redis, CDN for static assets | Horizontal scaling without managing servers |
| Delivery | **PWA** (installable, caches static assets) | Optional Capacitor wrapper for the app stores later |

**Why not a Phaser/Unity/Godot game?** The game is menu-heavy and needs fast load, a responsive UI, and a web-native feel. React for UI plus Pixi for animation gives better text/layout handling and smaller bundles than a pure game engine. **Why not Firebase?** A relational DB with real transactions is safer for trading, and cost is more predictable at scale.

### 5.2 Scalability design

```
Client (PWA) ──HTTPS──► Load balancer ──► Stateless API instances (N) ──► PostgreSQL (partition by world_id)
     │                                          │                          └─► Redis (leaderboards, cache, rate limits, pub/sub)
     └──WebSocket──► Realtime gateway (N) ◄─────┘                          
                                         Worker pool (BullMQ): PvP, events, seasons
```

- **Stateless API.** Any instance can serve any player. Scale by adding instances.
- **No per-player tick loops.** Timers are lazy timestamps. Server work happens only on player actions or scheduled jobs.
- **Worlds = shards.** Every row carries `world_id`. A world can later be moved to its own database or cluster. New worlds open when existing ones reach a population threshold (e.g. 5,000 active players).
- **Idempotent actions.** Every mutating request carries a client-generated action ID, so retries and double-clicks can't duplicate rewards.
- **Optimistic UI.** The client runs the shared engine to predict results immediately and reconciles with the server response.
- **Capacity planning:** start with a single small instance + one Postgres + one Redis. Add a load test (k6) at Phase 2 and again before any public launch. Scale thresholds are written down (DB CPU, WebSocket connections per instance, queue latency).

### 5.3 Data and saves
- Source of truth is the **server database**. The player document is versioned (`schemaVersion`) with **migration functions** from day one.
- Append-only **audit log** of economy-changing actions (for debugging, anti-cheat, and rolling back dupes).
- Local cache in IndexedDB for fast starts and offline viewing. Offline *play* is read-only or queued actions, since the server is authoritative.
- Base64 export/import is only for the early single-player prototype, and is removed once accounts exist.

### 5.4 Security and anti-cheat
- Never trust client-reported values. Validate every action against server state.
- Server-side RNG with seeds stored in the audit log.
- Rate limiting per account and IP, input validation with Zod, and strict session handling.
- Trading: transactional swaps with row locks, trade cooldowns for new accounts, and caps.
- Moderation: chat rate limits, report/mute tools, and an admin dashboard (minimal first).
- Privacy: collect minimal data, and add a short privacy notice and a data deletion path before opening to the public.

### 5.5 Observability and quality
- Structured logging, error tracking (Sentry), and metrics (Prometheus/Grafana or the host's equivalents).
- Privacy-friendly product analytics: first-session funnel, retention (D1/D7), and breeding/battle stats for balancing.
- Tests: unit tests for the engine (genetics distribution, battle determinism), integration tests for the API, and a few Playwright end-to-end flows. CI via GitHub Actions.
- **Performance budget:** first load < 3 MB, interactive < 3 s on a mid-range phone, 60 fps for battle replays.

## 6. Roadmap

### Phase 0 — Research & Design (1–2 weeks)
- Play the reference game; document its real loop, pacing, and what you want to do differently.
- Write a one-page design doc: genetics rules, economy targets, what multiplayer means, and monetization stance (currently none).
- Build the **balance spreadsheet/simulator** skeleton.
- Decide on the working title and check name/trademark conflicts.

### Phase 1 — Headless Engine + Single-Player Vertical Slice (3–5 weeks)
- `packages/engine`: genetics, incubation, economy, deterministic battle, seeded RNG, with tests.
- CLI simulator that runs thousands of breeding/battle runs and outputs balance stats.
- Thin React UI for both maps: a scrollable **Nest** (hatchery, nests, feeding meadow with baby growth, training, healer) and a small single-player **World** map (3 NPC camps, 2 resource nodes with march time, squad summon cap of 3). Placeholder/palette-swap art.
- Local save with schema versioning; a Base64 export for Discord testers.
- **Exit criteria:** playtesters say the first 15 minutes are fun, and the simulator confirms the pacing targets.

### Phase 2 — Server, Accounts, First Multiplayer (4–6 weeks)
- Fastify API + Postgres + Redis; accounts (Discord login), cloud save, server-authoritative actions.
- Worlds/shards with the huge shared World map (chunked, viewport-streamed), minimap, world portal, per-world leaderboards, and basic chat.
- Tribes (create/join, chat, bonuses), **tribe bases with build plots and stationed defenders**, server-resolved raids, and the first **tribe war** season.
- Prestige loop, offline progress, Genetic Codex (collection with permanent buffs).
- Closed alpha on Discord; load test with simulated bots.

### Phase 3 — Competitive and Social Depth (4–8 weeks)
- Larger tribe features (shared objectives, world-boss events), trading, and open-world PvP extras.
- Async PvP defense-squad setup and replay polish.
- Elements and abilities in combat; the first full art pass (paper-doll layers).
- Moderation tools, anti-cheat dashboards, and season/world rollover.

### Phase 4 — Theme Engine & Launch Prep
- Theme manifest loader and **Theme #2** (Dinos or Robots) to prove the decoupling.
- Open beta, a performance and cost review, and a decision on app-store wrapping (Capacitor).
- Community-submitted themes only if moderation and the security review allow.

## 7. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Scope creep from "multiplayer + everything" | Strict phase exit criteria; ship the single-player slice first |
| Economy exploits / duped kittens | Server authority, idempotent actions, audit log, transactional trades |
| Boring or broken balance | Simulator-driven tuning, playtests, config-driven numbers |
| Art cost and inconsistency | Palette-swap MVP, one style guide, AI assets only with manual cleanup |
| Hosting costs with unknown player count | Lazy evaluation (no idle load), autoscaling limits, a cost alert, and seasonal world shutdown |
| Legal exposure from a "clone" | Original names, art, and systems; use the reference only for the general loop |
| Solo-dev burnout | Small milestones, public changelog, and community playtests as motivation |

## 8. Discord Community Prompts

> **🐾 "Mutant Kittens" (working title) — help shape the game!**
> I'm building a multiplayer web breeding/idle RPG inspired by *Dino Mutant*, starting with kittens and a swappable theme engine.
> 1. **Vibe:** cozy watercolor, chaotic meme mutants, or sci-fi? What second theme would you want?
> 2. **Breeding depth:** pure RNG, gene hunting, or a mix (my current plan)?
> 3. **Multiplayer:** what do you most want: leaderboards, trading, PvP, guilds, or co-op events?
> 4. **Active vs. idle:** how much tapping/minigames while you wait?
> 5. **Worlds:** permanent worlds, or seasonal resets with fresh starts?
> 6. **Deal-breakers:** what makes an idle game feel unfair or grindy to you?

## 9. Immediate Next Steps

1. Confirm the multiplayer scope in §2 (which features, whether the economy is shared, and whether worlds are seasonal).
2. Play the reference game and fill in the real loop notes in Phase 0.
3. Create the monorepo with `packages/engine` and write `breed()` and its tests first.
4. Post the §8 prompts on Discord.
