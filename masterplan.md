# Mutant Kittens (working title) — Master Plan v4

A multiplayer, browser-based idle breeding and hex-map RPG built on the same core loop as *Dino Mutant: T-Rex* (MondayOFF): **breed a large population of stat-rolled creatures, send squads across a hex map to gather, hunt, raid egg nests and beat bosses, and use the loot to breed stronger ones**, with tribes and wars on top. Kittens are the default theme. The engine is theme-agnostic.

> **v4 changes (this revision, from the mockup v6 feedback):** kittens come from **litters, not eggs** (§4.2b); the house is **editable** (§2); the world is **~4× larger** with **rotation**, **home teleport rules** and **Settlers-style connected tribe territory** (§2, §4.6); **pings, stickers and bookmarks** (§4.10); expanded **Tribe tab** with roles, invites, history and bookmarks (§4.6); **chat** (§4.11); **inventory and the Workshop** (§4.12); **treaties, alliances and war** with no friendly fire, joint defense/attacks and treasury gifts (§4.6b). New questions are tracked in §8 (decided in §8.1, open in §8.2). **Latest (stat splitting QoL):** breeding groups and auto breeding with parent cooldown (§4.2c), an Arena for culling, and revive-once (§4.3). **New-player start and tutorial** with progressive room unlocks (§4.13). **Home attacks, defense, 12 h shield, trophies and tribe helpers** (§4.14).

> **Status:** v3 baseline. This replaces v2, which invented most of its flow (caring for 3 pets, base-building tower defense, "worlds" as server shards). v1 and v2 are kept as `masterplan.v1.md` and `masterplan.v2.md`. This version is built from the real game's loop, as far as I could verify it.

---

## 0. Reference Analysis: What Dino Mutant Actually Does

**Confidence key:** ✅ confirmed by at least two sources (store listing, a detailed community memo from a high-level player, or your teammate), 🟡 stated by one source or a Gemini summary and plausible, ❓ unverified or contradicted. Treat everything except ✅ as "to check in Phase 0 by playing."

### 0.1 The loop
✅ **Mate → egg → hatch → grow → mate again**, with a hex world map for hunting, raiding nests and bosses; loot eggs and resources feed back into breeding; boss victories unlock the next world; tribes and tribe wars add multiplayer.

### 0.2 Creatures and stats
| Fact | Confidence |
|---|---|
| Three stats: **HP, Attack, Speed**, written like `10-173-98`. Base creature is `10/1/1`. | ✅ |
| **Level = ⌊HP/10⌋ + Attack + Speed** (so `10/1/1` = Level 3) | 🟡 (consistent with the memo, whose "HP" is shown in tens in places) |
| **Speed is capped at 150**; HP and Attack are not capped | ✅ |
| Population is large (dozens to hundreds). Boss attempts use 60–230 creatures. A **population cap** and **nest count** are raised by an Incubator upgrade (up to ~24 nests) | ✅ / 🟡 |
| Higher Level means longer **mating, hatching, and growth** times | ✅ |
| Babies need **meat to grow into adults**. Adults only eat to **recover HP**. Fainted creatures are revived with meat | ✅ |
| Each stat is inherited independently from one parent. A birth **mutation roll** adds a small bonus (the memo says at most **+3, with HP +30**) | ✅ / 🟡 |
| **Stat splitting:** breeding a strong creature with a `10/1/1` creature isolates one stat. The player keeps separate lines (`700/1/1` HP, `10/95/1` Attack, `10/1/80` Speed) and cross-breeds them later. This keeps Level, and so breeding time, low | ✅ in the memo (2024) / ❓ **a teammate says it was removed later** |
| **Cosmetic traits:** Skin, Pattern, Body Color, Belly Color (200 in total, 50 each, per one source). They are inherited separately from stats, and "stat-light" `10/1/1` carriers are used to spread them | ✅ (slots) / 🟡 (counts) |
| Cosmetic mutations may give small passive bonuses. **Pheromones** are consumables that influence cosmetic/mutation odds | 🟡 |
| **Codex** (collection log) and an icebox for storage | ✅ |

### 0.3 The hex world map
| Fact | Confidence |
|---|---|
| A top-down **hex map**, split into sequential **worlds/biomes** (grass, snow, volcanic…). Each world has a **raid boss**. Defeating it advances you to the next | ✅ (worlds and bosses) / 🟡 (hex) |
| Squads **march** to a target and **travel time depends on distance and Speed**: each Speed point cuts travel by **0.5%, capped at 150 = −75%** | ✅ |
| **Hunting:** enemy groups marked **EASY / HARD**. The game warns **"You will lose"** | ✅ |
| **Resource nodes** (meat, wood, bones, crystals) where squads park and gather | 🟡 |
| **Egg nests / raids:** guarded nests (1–6 defenders). **Multi-wave attrition**: damage persists between waves until the **reset timer** (1–3 h, or 22 h respawn) expires. Success rewards a **Plundered Egg** with high stats or a rare cosmetic. The preview shows defenders' levels, remaining HP, and **cosmetic inheritance odds** (e.g. 1 of 6 defenders has a skin ⇒ ~17%) | ✅ (raid, waves, eggs, timers) / 🟡 (odds detail) |
| **World bosses:** HP and damage persist across sorties. One sortie ≈ 1 min of combat plus travel. In a fight the squad attacks, then the boss attacks once (so a squad of *n* deals *n(n+1)/2* attacks before it is wiped) | ✅ |
| Mutation bosses next to the nest give bones and raise mutation caps | ✅ / 🟡 |
| **Multiple march slots**, each with a **squad of several creatures**. Squad size grows with Incubator upgrades. The memo cites 6–10 in one squad, a Gemini summary says 3–5 | ✅ (slots) / ❓ (size) |
| Squad roles: **blitz** (high Speed + Attack, for hunting), **attrition** (HP + Attack, Speed 1, for bosses), **gatherer** (HP/carry) | ✅ (community meta) |

### 0.4 Tribes and wars
| Fact | Confidence |
|---|---|
| Tribes with chat, **shared buffs**, **Runes**, and **Tribe Wars** | ✅ |
| A separate **Tribe Field Map** with an HQ, claimed hex territory, member-built walls, catapults, buff towers and portals, HQ looting, and scheduled siege events with towers | ❓ **Gemini-only. Do not treat as fact.** Your teammate confirms "build a tribe base" and a "war map" exist |
| Unlock at roughly Level 50 and 14 days of play | ❓ |

### 0.5 Economy, retention, monetization (what players love and hate)
- ✅ **Offline progress** continues until the **population cap** is reached. **Dailies take 15–20 min**, and events extend play to 1–2 h. Your teammate loves both.
- ✅ Daily loop: clear quests, 3 raid locations (respawn 22 h), vote in the contest, check the shop.
- ✅ **Ads** are the main monetization: 2× march speed, half hatch time, extra meat, and more. "Gold tickets" shorten timers. A teammate says high-level players **spent thousands of dollars** and that progression without paying is hard. **They hate forced ads and pay-to-win.**
- ✅ Contest ("universe contest"): players vote on creature looks.

### 0.6 Sources
1. Store listings (Google Play / App Store text) and short descriptions of the game's features.
2. A long strategy memo by a high-level player (note.com, Aug 2024, machine-translated). **Most detailed and most trusted.**
3. Two user-supplied "specs" that look AI-generated (Gemini). Used only for ideas, flagged 🟡/❓ above.
4. One teammate's answers to the 10 design questions (see §9).

**Phase 0 must replace 🟡 and ❓ with direct observation** by playing the game for several days and recording screenshots and numbers.

---

## 1. Design Pillars

1. **Stat-rolling is the heart.** The thrill is the roll: a plundered egg or a mutation lifts a stat. Everything else supports it.
2. **A big population, not a few pets.** Management at scale needs good tools (sort, filter, groups, bulk actions).
3. **Time is the currency.** Timers, offline progress up to a population cap, and march travel create the idle rhythm. **No pay-to-win and no forced ads.**
4. **Server-authoritative, async multiplayer.** Marches and wars take real time, so no real-time sync is needed.
5. **Theme-agnostic rules.** A theme swap must never change the rules (see §3).
6. **Prove fun before polish.** Headless engine and balance simulator first.

## 2. Game Structure

Two main screens (confirmed by your description of the reference). Both are **large explorable maps** rendered in **2.5D (isometric)** with PixiJS, not menus.

### Screen 1 — The Nest (home) = a house
The Nest is the **cat's house**, a big scrollable cutaway with rooms, so every activity is a recognizable place. **The player designs it:** the house is a **grid of room slots (4×4 in the mockup)**. In **Edit house** mode the player can **change a room's type** (building costs materials, demolishing refunds half), **swap or move rooms**, and **customize each room** (floor, wall paint, and up to 8 **cosmetic-only** decor items placed freely (decor gives no bonuses, a teammate's pick). Rules: a room can't be changed while breeding pairs or litters depend on it, and the **Hall** (entrance) is unique. Room types: Living room, Kitchen, Nursery, **Cat-tree**, Bedroom, Vet, Play room, Wardrobe, **Workshop**, Storage, Hall.
- **Cat-tree tower (breeding):** a tall climbing tree with **condos**. Each **Cat-tree room holds 5 condos** (the start layout has 4 = 20, up to ~24 at max). Each condo is a **breeding nest** (pick two adults, see the expected stat ranges, wait out the pregnancy). The Incubator unlocks condos in steps. Nests can be assigned to **groups** so their babies are auto-sorted (e.g. "Champion line" vs "Fodder line").
- **Nursery (replaces the Hatchery):** cats don't come from eggs, so the "surprise" phase is a **litter**. After a pregnancy in a condo, the litter moves to a **nursery basket** as **newborns with closed eyes**: stats, looks and traits are **hidden** until a timer ends and the player taps to **reveal** them. Each Nursery room holds 2 baskets. Raids reward a **rescue carrier** (a pet carrier with a stray litter inside) that is opened the same way.
- **Living room and sofa:** where idle adults lounge, sleep and play. Cats pick spots on their own.
- **Dining room and kitchen (feeding):** babies walk to the bowls and eat to grow. Food comes from your stock, and a baby stops growing when food runs out. Adults eat only to heal.
- **Vet corner (hospital):** revive fainted kittens with food.
- **Training:** a scratching post, cat wheel or treadmill. Optional.
- **Wardrobe (skin storage):** keep **cosmetic variants** (colors, skins, accessories) in storage and **apply them at will** to any kitten without breeding on a loop. Applying is cosmetic only. It never changes stats and doesn't transfer genes.
- **Workshop (the "factory"):** it lives **in the house**, as a room type, because crafting is a home activity that runs while the player is away. It makes the **player's own items** (consumables, cozy decor, capsules) through a queue (see §4.12). **Tribe items such as catapult ammo ("cannonballs") are not made here: they are produced in the world**, on tribe land (a teammate's feedback, see §4.12).
- **Incubator (upgrades):** population cap, number of condos, summon cap, hatch speed (paid for with raid and hunt materials).
- **Roster / Icebox:** a sortable, filterable list of every kitten (Level, HP, Attack, Speed, cosmetics, favorites, groups), plus release (for bones) and the Codex. **At 350 cats this is the most important screen.**
- **Population target: up to ~350 kittens** at max Incubator. At most ~60–80 are drawn walking at once (level-of-detail rule). The rest sleep in rooms or on the cat tree.
- **AFK-friendly:** you can be away for a day without fretting about your kittens. Nothing is lost while you are offline. Progress simply stops at the population cap or when food runs out.
- **Crazy Cat Lady (helper NPC):** a character you "adopt" who keeps the house fed and safe. She feeds idle kittens automatically up to a limit and can show up at the world map to defend against the Animal Control boss (see §4.5).

### Screen 2 — The World (2.5D residential map)
A pan/zoom/**rotatable** 2.5D map of a **residential neighbourhood** that fills the cat version of the prehistoric world. **Scale:** houses are small and the map is large (the mockup is 6400×4400 world units, ~4× v5; the real target is far bigger and sharded for many players, see §5.2).
- **Rotation and visibility (like Don't Starve):** **⟲ ⟳ rotate the world in 90° steps** (smooth), sprites stay upright. Trees can hide what is behind them, so there is also a **tree mode** toggle: **normal**, **low** (shorter canopies) and **ghost** (see-through near units and targets). Units, enemies and objects behind a tree always get an outline marker.
- **Terrain and props:** streets and sidewalks, gardens, **parks, trees, ponds and lakes with bridges**, fences and hedges.
- **Blockers (the cat version of ruins):** fallen fences, parked cars, construction sites, collapsed garden walls, and bridges that are out. They **block paths** and force routes. Clearing one (defeating its guard or paying a cost) opens a **shortcut**.
- **Resource nodes:** fish ponds, bird feeders, catnip gardens, trash-can raids, crystal-like "shiny" finds. Squads park and gather until full.
- **Outcasts:** single roaming rivals (stray dogs, raccoons, crows) for hunting, with EASY/HARD tags and a "You will lose" warning.
- **Raid nests:** targets (cardboard forts, shed lairs) with multi-wave attrition, a reset timer, a **rescue carrier** reward, and cosmetic odds.
- **Zones and bosses:** each zone (neighbourhood block, park, riverside, downtown) ends with a boss. **Animal Control** is the signature boss. Defeating one unlocks the next zone and raises the mutation cap.
- **Squads and units** walk the **actual path** around blockers (see §4.4).
- **Your home is a small house you can teleport almost anywhere.** Every player's home stands somewhere on the shared map, and other players' homes are visible. You can **relocate it by teleport**, only when **all your kittens are recalled**, and **at most 5 times per day**, with a **cooldown between moves** (starting value: **1 minute**, to be tuned). **Placement rules** (the game shows the exact reason when a spot is rejected): not at the map edge, **not on objects, water, roads or blockers**, **not inside enemy tribe territory**, **not near an enemy player's home or an enemy HQ**, not too close to another home, and **not close to an NPC's aggro range** (live enemies, forts, bosses).
- **Tribe territory** is separate from individual homes (see §4.6): a tribe is a base the leader builds on claimed land, not a place where all members live.

## 3. Layered, Data-Driven Theming
- **`rules`**: formulas (level, inheritance, mutation, travel, combat). The same in every theme.
- **`content`**: species, cosmetic traits, enemy and nest tables, biomes (JSON, validated with Zod).
- **`skin`**: art, names, flavor text (i18n), audio, UI palette.

Mapping for the Kitten theme: `Dino → Kitten`, `Meat → Tuna`, `Nest/Egg → Cat-tree condo / Egg`, `Outcasts → Stray dogs, raccoons, crows`, `Egg nests → Cardboard forts`, `Ruins → Fallen fences, parked cars, construction`, `Bosses → Vacuum Cleaner / Mailman / Animal Control`, `Bones → Fish bones`. **Art direction:** a **chaotic-mutant** look (a teammate's pick) in **pixel or isometric art** (a teammate suggested pixel, and you have artists), with i18n from day one.

**Species and breeds (a teammate request):** the engine should support more than one **creature type** from day one (`content` layer): for example house cats, big cats, and later water or flying variants (the teammate's "mosasaurus that pops out of the water"). A species has base stat shapes and ability tags. Cross-species breeding stays out of the MVP. **Launch with 2 species** (decision: "it doesn't matter much"), with more added over time.

**"Make a kitten that looks like my own cat":** a cosmetic-only **custom look** tool (colors, patterns, markings, accessories), saved to the Wardrobe. It never affects stats. User-uploaded images are **not** allowed in the MVP because of moderation cost, so it is a parameter-based editor.

## 4. Core Gameplay Systems

### 4.1 Stats and level
Kitten stats are `{hp, atk, spd}` integers. **Level = ⌊hp/10⌋ + atk + spd**. Speed is capped (default 150). The `rules` layer defines these as data so a theme can't change them.

### 4.2 Breeding, mutation, and stat splitting
- **Inheritance:** each stat is taken independently from one parent. At low levels the bias favors the higher stat, and at higher levels it is closer to 50/50 (tunable).
- **Mutation roll** at birth: with probability *p* (raised by Incubator, Runes, and Pheromones) one stat gains a small bonus (+1 to +3, or +30 HP). A separate roll may add a cosmetic trait.
- **Time scaling (confirmed):** **breeding time depends on the parents' levels**, and **growth time depends on the new kitten's level**. So low-Level carriers (`10/1/1`) are fast to breed, and a high-Level child takes long to grow up. After a pregnancy, **each parent rests for a cooldown** (longer for higher levels) before it can breed again.
- **Stat splitting — DESIGN DECISION:** it is the favorite depth of experienced players, and removing it upset your teammate. **Our default: keep it**, because it makes the breeding game strategic. Optional safeguards: a daily cap on splitting-breeds, a population cap, and fatigue after repeated mating, so it can't be abused.
- **Cosmetics: hybrid model.** Four cosmetic slots (Fur, Pattern, Ears/Tail shape, Eyes, plus an Aura/Element). Each has **two alleles (dominant/recessive)**, so players can plan lines, and a **rare random roll** on top gives lucky surprises. Skins can also be **won from events and exploration**. Two teammates asked for control over looks, so cosmetics are also **collectible and storable**: once a cosmetic variant is unlocked it goes into the **Wardrobe**, and the player can apply it to any kitten without breeding for it. Applied looks are **cosmetic only**: they don't change stats or the genes passed to offspring.
- A pure function: `breed(parentA, parentB, seed, modifiers) → child`, with a **pity counter** so a mutation is guaranteed after N failures.

### 4.2b The litter (the "unknown" phase)
Cats are not born from eggs, but the loop needs a moment where you **don't know what you got**. Flow: **breed → pregnancy (in the condo) → litter in a nursery basket, eyes closed (stats and looks hidden) → reveal → baby walks to the kitchen and grows**. The hidden part is the same as an egg: the child's `{hp, atk, spd}`, mutation and cosmetics are rolled at breeding time and **revealed only when the eyes open** (an unveil animation and rarity). Rescue carriers from raids use the same reveal. If nursery baskets are full, finished pregnancies wait in the condo (and the pair stays busy). Wording in the UI: pregnancy, litter, newborns, nursery; never egg.

### 4.2c Breeding groups and auto breeding
At 350 cats, manual pairing is a chore, so the nest automates it, without taking the surprise away.
- **Groups:** named, colored tags (up to 6). A **condo is assigned to a group**, and every kitten born from it is **marked with that group's color and name** (a dot in the house, a chip in lists, an Icebox filter). Existing kittens can be added to a group by hand, so a line can be seeded.
- **Auto breeding:** a **global switch** plus an **on/off per group**. For each free condo of an enabled group, it **pairs the two highest-level rested adults of that group** (parent pool = cats with the group tag), pays the cost, and starts the pregnancy. Pairing stops with a clear status when a group has fewer than two rested adults, the nursery is full, the population is full, or tuna runs out.
- **Online vs offline (decision):** **while you are online, auto breeding only pairs** and you open the litters yourself (the reveal stays your moment). **While you are away, it also collects them**, and **a summary** is shown when you return (how many kittens, per group, and the best one).
- **Parent cooldown:** parents rest after each pregnancy, so the same two cats can't be re-bred immediately. The rest time grows with their level (a balance lever for stat splitting).
- **Manual breeding still works** and a condo with a group has a **"pick the best pair from the group"** shortcut.
- **Open:** pairing rules per group (best of one stat + a carrier, for split lines) are a likely next step. For now the rule is the two highest levels.

### 4.3 Population, food, and growth
- **Population cap** (Incubator), from a small starter cap up to **~350** at max. Offline progress runs until the cap or until food runs out, so a player can go AFK for a day safely.
- Babies need food to grow. Adults eat only to recover HP. A fainted kitten can be **revived for food, but only once** (decision). A second faint is final, and the kitten can only be released for bones.
- **Release** a kitten for **bones** (spent in a bone gacha or on upgrades).
- **The Arena (frees room for new babies; the reference's nest monster fight):** unwanted kittens are sent to fight a **Giant Mouse** (a big cat later). **They don't come back**, and each fallen kitten pays **bones** (by level) plus bonus bones for the damage dealt. The monster has **HP that carries over between fights**. When it dies you get a **bonus** (crystals, bones, tuna and crafting materials, all scaling with its level), and **a new, stronger monster spawns**. Favorites and busy kittens are protected, and quick-select buttons (Lv ≤ 6 / 12 / 25) make it a one-tap cull at 350 cats. Bones are a resource for upgrades and the Incubator, so culling is useful, not just a delete.
- **Jobs:** teammates like having "jobs to do" while idle. Jobs are optional chores with a short timer (feed the strays, groom, clear a blocker, daily raids) that give small rewards and never block progress.

### 4.4 Summoned squad, movement, and combat
**Confirmed by a player of the reference (replaces the earlier "send a march to a hex" model):**
- The player **summons up to X kittens** (X is raised by the Incubator) from the house into the world. **X starts at 5** and can later grow to **8** through earned means (challenges, events, upgrades), **never by paying**. Summoned kittens are **units on the map**.
- **Tap a spot to move:** the **closest free kitten** goes there, or **every free kitten** (not gathering or fighting) goes there. A tap on an object gives that object's action (gather, attack, clear, pick up).
- Units **interact with what is on their path**: aggressive enemies engage them, resources are gathered on arrival, and loot or eggs are picked up by walking onto them. Fighting and gathering are **automatic, driven by the numbers** (HP/Attack/Speed). Kittens just bite each other on screen.
- **Route preview before confirming**, **waypoints/queue**, **one-click auto-hunt**, **recall** (to save breeders), and a "you will lose" warning.
- **Travel time** = path length / group speed. The group moves at the **average Speed** of its members, with each Speed point cutting travel time by 0.5% (cap 150 = −75%). Obstacles make the path longer.
- **Blockers:** if the target is unreachable the game names the blocker and offers **"Clear it, then continue"**.
- **Combat** is deterministic and server-computed with a seeded PRNG. The client replays it. Per round the squad attacks, then each enemy attacks once. Enemy HP **persists** between sorties for nests and bosses until the reset timer ends.
- **Losses:** a kitten that reaches 0 HP faints and is carried to the vet in the house. Permadeath is an open question (§8).

### 4.5 Worlds and progression
Worlds are **PvE progression zones** (World 1, 2, 3…), not servers. Each has hunting targets, three raid nests (respawning daily), blockers, and a boss. Beating the boss unlocks the next zone and raises the mutation cap. **Boss ideas:** Animal Control (signature), the Vacuum Cleaner, the Mailman. **Crazy Cat Lady** is an adoptable ally who shows up in the boss fight and "attacks Animal Control with her purse". She is a tongue-in-cheek helper NPC with a small buff, not a pay-to-win unit. Beyond that the endgame is breeding the strongest and the best-looking kittens and completing the Codex.

**World stability (a teammate request):** a neighbourhood's layout is **never regenerated** once it exists. Players dislike constantly changing layouts and rebuilding. Seasons only reset *scores and events* (see §4.6).

**Multiple neighbourhoods (decision):** the world is made of **many independent neighbourhoods**, not one huge map. Each neighbourhood is **standalone** (its own map, enemies, resources, tribes, homes and events) and is **not affected by the others**. Its **layout is random when it is created**, then stays fixed. Players can **teleport between neighbourhoods** (rules open) and each neighbourhood is also the unit the server scales by (see §5.2), which keeps it organized and keeps the player count per map under control.

### 4.6 Tribes
**Confirmed by a player of the reference:** a tribe is **not** a hex where everyone lives. Every member keeps their own Nest (see §2). The tribe is a **base the tribe head builds** on the shared world map.
- **Land and HQ:** the leader **claims land** and builds the **Tribe HQ** on it. The claimed area grows with HQ level.
- **Tribe buildings** (built by the leader/officers with **donated materials**): **walls**, **catapults** (use crafted ammo), **mines** (produce resources automatically for the tribe), **buff buildings** (+Attack/+HP and similar to members), and a **tribe portal**. Tribe buffs apply to members who are in the tribe.
- **Defense:** other tribes can attack the base, so members must **protect it**. Defenders are summoned kittens stationed or sent there, plus walls and catapults. Raids are resolved by the server even while members are offline.
- **Tribe storage and loot (decision):** the **main building (HQ) is also the tribe's storage**. Every member **donates** resources into it, and the **mines** keep producing into it constantly. If an enemy tribe **destroys the HQ, it takes the stored resources**, and the defending tribe must **rebuild the HQ and repair the remaining buildings**. The mockup's "treasury" is this storage.
- **Allied-tribe treaties:** leaders can officially list allies, who can share space without accidental attacks (see below).
- **Wars and sieges are different things (decision):** a **war** is between two tribes. A **siege** is a scheduled **event** (as in the reference), not a war between two tribes. Its rules are still to be designed.

**Territory works like *The Settlers* (decision):** land is **captured by building towers**, and **everything must stay connected**.
- The **HQ** owns a circle of land. Each **tower** adds its own circle. A tower only counts if its circle **overlaps the connected territory** that leads back to the HQ. A tower built outside that area is rejected.
- **Placement rules:** towers must be inside your own connected land, **not inside another tribe's land**, **a minimum distance from other towers and the HQ**, not on objects or water, and within a maximum distance of the HQ (which grows with HQ level). Walls, catapults, mines and buffs can only be built **inside** your connected territory.
- **Cut-off rule (decision):** if a tower is destroyed (or demolished), every tower and building that is no longer connected to the HQ becomes **cut off** and is **disabled** (it stops providing land and defense, shown faded). **After 5 minutes a cut-off structure turns neutral**, and **if another tribe takes it after that, it changes ownership**. Enemies therefore **attack the chain**, not only the HQ. A failed defense can destroy a tower (in the mockup: the one farthest from the HQ).
- **Home teleport** can't target enemy territory, so land also acts as protection for the members who live near it.
- **Open question:** land contested by two tribes (see §8.2).

**The Tribe tab (not a map, a management screen) is required:**
- **Not in a tribe:** **search and filter tribes** (name, tag, size, language, level requirement, join mode), see their description and buffs, **join** (open, request, or invite only), accept **invitations**, or **create your own**.
- **In a tribe**, with tabs:
  - **Overview:** name, tag, **description**, join mode, HQ progress, active **buffs**, and **donate** (with contribution ranking).
  - **Members:** list with **roles**, power and online state. Promote, demote, kick.
  - **Roles:** **custom roles with a permission matrix** (invite, kick, edit roles, build, ping, share bookmarks, diplomacy, edit description). Default ladder: Leader, Officer, Elder, Member, Recruit. Leaders can add and delete roles.
  - **Land:** the tower/wall/catapult/mine/buff/portal build list, costs, who may build, a list of structures with a **cut-off** state, and demolish.
  - **Places:** tribe **bookmarks** (shared from players or created by the tribe) with a **jump** button, and who shared them.
  - **Alerts:** a **notification feed with history** (raids, pings, joins, donations, shared places). Every entry that has a location has a **Jump** button. Unread counters show on the Tribe tab.
  - **Diplomacy:** allies, pending treaties, propose a treaty.
  - **Settings:** edit description, join mode (open / request / invite), language, minimum level, **invite by name**, **invite code / link**, pending requests (accept or decline), leave tribe.
- **Invite mechanism:** (a) invite a player by name, (b) a shareable **invite code/link**, (c) players **request** to join and officers with the Invite permission accept or decline, (d) "open" tribes accept instantly.
- **Unlock** after some progression (to keep brand-new accounts out of wars).
- **Allied-tribe "treaties" (a teammate request):** the leaders of two tribes can **officially list each other as allies**. Allied members can share space on the map and stand near each other **without accidental attacks or friendly fire**, and without having to join one tribe. This is a first-class feature with an explicit alliance list, not an afterthought. Teammates want to fight, but also dislike "politics", so PvP is competitive (leaderboards, events, war scores) and never forces anyone to play it.
- **Seasons** reset **only scores, quests and events**, never the collection, the layout, or the progress players have built. **No rebuilding from scratch.**

### 4.6b Treaties, alliances and war (requested after v6 feedback)
Tribes sign **treaties** without joining each other, so players who dislike "politics" still get safe shared space. Two levels:
- **Non-aggression pact:** no attacks between the tribes, **no friendly fire** (catapults, raids, units and area effects ignore the partner's units and buildings), and each side can cross the other's land.
- **Alliance** (includes the pact): **joint defense** (allied defenders join your raids, +30 defense each in the mockup), **joint attacks** (shared "Attack here" pings, allies can join the same raid or siege, loot shared by contribution), an **Allied chat channel**, shared pings, and **treasury gifts**.
- **Resource sharing = treasury donations only** (decision): members donate materials to the allied tribe's treasury, never to individual players. There is a **daily cap per member** (value-weighted, 1000 in the mockup) and a **log**. This prevents carrying or farming through alliances.
- **Proposals:** a tribe proposes a level, the other leadership accepts or declines. A pact can be upgraded to an alliance by a new proposal. Declined proposals say why.
- **Ending a treaty:** **24 h notice** (shown as a countdown), and the protection holds until the end, so nobody is betrayed instantly. Either side can cancel the ending before it finishes. (A war declaration has its own 12 h delay, below.)
- **War (decision):** a tribe can declare war, and **a war declaration takes effect only 12 h later**, so the target has time to prepare. This also applies when a treaty partner declares war on a tribe it has a treaty with (the treaty ends and the war starts after 12 h). Propose a **ceasefire** to end a war. Raids on your base come only from tribes you are at war with. Allies never have friendly fire.
- **Permissions and co-leader votes (decision from teammate feedback):** two permissions, **Propose & end treaties** and **Declare war & ceasefire**. By default the **role right below the Leader (Officer)** has both, and the Leader can change that. **Why a vote:** a single co-leader must not be able to make a treaty or declare war alone while the Leader is away. A co-leader once wiped a whole tribe from the inside in another game, so the rules protect the tribe as a whole. The rules:
  - **The Leader acts immediately** on anything diplomatic.
  - **One co-leader only:** they act immediately (a "double-lead").
  - **Two or more co-leaders:** any treaty, alliance upgrade, treaty ending, war declaration, ceasefire, or acceptance of an incoming proposal made by a co-leader starts a **vote** that lasts **12–24 h** (the Leader picks the window). The proposer's vote counts as yes, and a **majority of all co-leaders** must agree (2 of 2, 2 of 3, 3 of 4…). A vote passes or fails as soon as the result is certain, and **fails if time runs out** without a majority.
  - **The Leader can end any vote at any time** by approving or declining it, even when they come online late.
  - One open vote per action and target (no spamming), and every vote, result and reason is logged in Alerts and the tribe chat.
  - **Leader inactivity (decision):** a Leader who has **not been online for 30 days is demoted**, and a **co-leader takes over** (or the **highest available rank**, and if there is none, a **random member**).
  - **Likely extension (open, "we'll cross that bridge later"):** the same protection for other actions that could harm the tribe from the inside (mass kicks, demolishing the HQ or towers, changing the Leader's role, deleting the tribe).
- Server-side: a symmetric `treaty(tribeA, tribeB, level, endsAt)` table, and the **combat and targeting code checks `relation(a, b)` before any damage**, so friendly fire is impossible by construction, not by UI.

### 4.7 Trading

Players want trading (teammates: "like Pokémon", "tradeable but limited"). Rules to protect progression:
- **Level similarity (decision):** the two kittens (or players) in a trade must be within **±3** of each other (the exact unit, kitten level or player level, is to be confirmed). A traded kitten is also **clamped to the receiver's current top level** if it is stronger. This prevents carrying low-level players with gifted champions.
- **Trade limit:** **one kitten per week** (starting value), a minimum account age, and transactional escrow with an audit log.

### 4.8 Monetization stance
**No forced ads and no pay-to-win**, per both teammates ("forced ads and I'm out"). Allowed: **affordable** cosmetic skins (a $50 skin is explicitly disliked, so keep prices low across the board), optional rewarded ads that save time but never block progress, and a free daily loop of 15–20 min with optional long events of 1–2 h. **Progress must not require spending.** Earning things shouldn't take "a buttload of money" or an unreasonable amount of time.

### 4.9 Prestige
Not in the reference. Dropped from the MVP, and reconsidered only if the endgame needs it.

### 4.10 Map communication: pings, stickers and bookmarks
- **Pings:** short-lived markers (**Warning/Danger, Need help, Attack here, Gather here, Notice**) placed on the map and **sent to the tribe feed** with a Jump button. Lifetime ~90 s, rate-limited, **visible to the tribe and its allies** (decision). Permission-controlled by role.
- **Stickers:** emoji stickers placed on the map for a few seconds (greetings, thanks, "GG"), visible to nearby players or the tribe. Rate-limited and filtered to a fixed set (no user text, so there is little moderation cost).
- **Bookmarks:** save a place with a name. Personal by default, and **shareable with the tribe** (permission-controlled). **Quick jump** chips sit on the map (Home, HQ, your places, tribe places), and the same list is in the Tribe tab → Places and in alerts.

### 4.11 Chat
Channels: **Server (global)**, **Tribe**, **Allies** (appears only with an Alliance treaty, see §4.6b), **Private (DMs)**, **Friends** (a friend list with online state and DM shortcut), and **Groups** (player-made rooms with invites). A **War channel** is requested by a teammate (a channel for an active war: raid alerts, coordination, only for the tribe and its allies) and is planned, but not built yet. Basics: stickers/emotes, system messages (pings, joins) with **Jump** actions, unread counters, mute/block/report, profanity filter, and slow-mode on the server channel. Server-side: WebSocket rooms per channel, history retention per channel, rate limiting.

### 4.12 Inventory and the Workshop
- **Inventory:** **unlimited storage** (decision; the mockup's capacity of 120 goes away) for the things we collect: **materials** (yarn, scrap, feathers, catnip, cardboard, shiny, leather), **consumables** (Pheromone: +mutation chance for the next breeding; Speed tonic: +50% speed for summoned kittens for a few minutes; healing treats), **cosmetic capsules** (unlock a Wardrobe look), **cozy decor tokens**, and **tribe ammo**. Item sources: gathering, hunting, raids, boss drops, crafting. Tabs: Items, Materials, Tribe. A stack has a use button and a description.
- **Workshop (factory):** a house room with a **crafting queue** (slots grow with upgrades) for the **player's own items**: consumables, capsules and decor. Crafting continues offline. **Tribe production is separate and lives in the world** (decision from teammate feedback): catapult ammo and other tribe items are made at the tribe's own production buildings on tribe land, from **donated tribe materials**, so the tribe, not one player's house, supplies its defense. It is still open whether that needs a new tribe building or can be done by the existing catapults and mines. The Workshop remains the main sink for personal materials and keeps rewards from being "just numbers".
- **Anti-pay-to-win:** nothing here is sold for premium currency beyond **time savers** and affordable cosmetics (see §4.8).

### 4.13 New-player start and tutorial
**Starting state (decision):** the player starts with **10 kittens at Level 3 (`10/1/1`)**, a **small house**, and a short guided first session. The starting count is a tunable value, because we couldn't verify the real game's number. Ten carriers make stat splitting easy to teach: they are the fast-breeding "low-level" cats, and the first specialist grows out of them.

**Guided first session (quick, about 5 minutes, skippable, no ads, no spending):**
1. **Breed:** pair two cats, wait a short pregnancy, then the first litter reveal.
2. **Feed:** a baby eats in the kitchen and grows up.
3. **Summon:** send a kitten to the world, gather a resource, and win one easy fight.
4. **Raid:** the first den, which gives a rescue carrier and a second reveal.
5. **Stat splitting:** one sentence ("keep two stats low so the level stays low") with a highlighted example pair.
6. **Checklist:** a progress list so nobody is stuck. Each step dims everything except the one thing to tap, and every step can be skipped.
- **Later, contextual hints** (shown once, when the feature first becomes useful): groups and auto breeding, the Arena, the Workshop, tribes, treaties.

**How rooms unlock (proposal; the "too many rooms at once" fix):** two gates, so a new player sees only what they can use.
- **Start layout:** Hall (always), Living room, Kitchen, Nursery and **one Cat-tree room** on a **small grid (about 6 slots)**.
- **House size** grows with the **Incubator level**: about 6 slots at Level 1, 9 at Level 2, 12 at Level 3, and the full 16 at Level 4. A bigger grid also allows more rooms and more condos.
- **Room types unlock the first time they matter** (a one-time reveal with a short explanation), then they are built with materials:
  - **Vet:** after the first faint.
  - **Workshop:** after the first crafting material is collected.
  - **Wardrobe:** after the first cosmetic unlock.
  - **Storage:** when the inventory is about 80% full.
  - **Bedroom and Play room:** at Incubator Level 2 (comfort and decor).
  - **Arena** (a button, or a room later): when the population passes about 40% of the cap, which is when culling starts to matter.
- **Tribes** unlock at a progression level (see §4.6), and **groups and auto breeding** after the first 10 litters.
- Rooms are never hard-locked behind money: unlocking is progress-based, and building costs only materials.

### 4.14 Home attacks, defense, shield and trophies
Homes are attackable by other players, with protection built in. This is the PvP layer for players who don't want tribe wars.
- **Who can attack whom:** anyone **except tribe-mates, allies and treaty partners** (§4.6b). A **shielded** home can't be attacked.
- **Home defense:** the owner sets **defenders** at home. Start with **3 slots**, up to **10**, each extra slot unlocked with **💎** (3, 4, 6, 8, 10, 12, 15 in the mockup). Defenders stay home, can't breed or be summoned, and add their power (`⚔ = Attack×2 + HP/20 + Speed`) to the **home defense**. 💎 are **also earned from challenges, events, bosses and the Arena** (teammate rule: nobody should have to pay to be safe, see §4.8).
- **Tribe help:** the owner can **open some of the defense slots to tribe-mates** (a "reserve" setting). Each **tribe member can have up to 3 defenders out in total, at most 1 per home** (confirmed reading). Helpers can recall them at any time. Allied-tribe players can be helped the same way.
- **When an attack starts:** the owner gets an alert with a Jump button and a short fight (a few seconds). If the defense is **≥ the attacker's power**, the home holds and the defenders get tired. If not, the **home falls**:
  - the owner's **summoned kittens are recalled**, and **whatever they carried goes back to the owner's storage** (not lost). The resource spots they occupied are **free again, and the attacker starts mining at the same spot**;
  - the attacker wins a **trophy**, and **trophies are gained or lost only when fighting someone within ±3 trophies** of you (both sides, see below);
  - the **home respawns somewhere else** on the map (the same placement rules as teleporting, §2) and gets a **12 h shield**;
  - **stored resources are not stolen**, and the owner can use them straight away.
- **Shield rules:** the shield lasts **12 h**, or can be **activated manually with a shield item**. One shield at a time, no chaining, and it **ends early if the owner attacks another player**. A shield shows as a bubble on the map and as a timer on the Defense button.
- **Attacking a home:** tap another player's home to see its tribe, relation, trophies, shield state, estimated defense and open helper slots. Your **summoned kittens' power** is compared with its defense. A win moves their home and shields it. A loss hurts your kittens. **You gain or lose trophies only when you battle someone within ±3 trophies of you** (decision: both the winner and the loser move), otherwise the fight is free of trophy changes (this blocks farming weak players and being farmed by strong ones). The unit of "±3" (trophies or trophy tiers) is to be confirmed.
- **Field ambushes (separate from home attacks):** kittens **gathering a resource** carry what they gathered until it is **collected**. An enemy player who attacks a gathering kitten **steals the uncollected resources**. **There are no safe areas** (decision). Keeping the load small, collecting often, or escorting solves this.
- **Server side:** all of it is resolved by the server with seeded combat, and offline attacks run against the saved defense. The home position, shield, trophies and defenders are server state. Teleport and respawn use the same validated placement (spatial index).

## 5. Technical Architecture

### 5.1 Stack
| Layer | Choice | Why |
|---|---|---|
| Language | **TypeScript everywhere** | One language; engine shared by client and server |
| Monorepo | **pnpm + Turborepo** | Shared packages |
| Shared engine | `packages/engine`, pure TS | Level, breeding, mutation, travel, combat, offline progress. Tested, and used by the balance simulator CLI |
| Client UI | **React + Vite + Tailwind** | Roster tables, nests, sheets |
| Map & scenes | **PixiJS** (WebGL), **2.5D like Don't Starve Together** (flat ground layer, upright depth-sorted sprites) | The house and the world are large scenes with hundreds of sprites. Culling and level-of-detail keep ~350 cats and a full map at 60 fps. Game logic runs on a walkability grid with A* pathfinding and blockers, and only the drawing is 2.5D |
| State | **Zustand** | Small and serializable |
| API | **Fastify** + **tRPC/REST** + **Zod** | Typed contracts |
| Realtime | **WebSocket** | Chat and notifications, not core state |
| DB | **PostgreSQL** (JSONB for cosmetics) | Transactions for trades and wars |
| Cache/jobs | **Redis + BullMQ** | Leaderboards, timers, war scheduling |
| Auth | Discord / Google OAuth | Fits the community |
| Hosting | Containers + managed Postgres/Redis + CDN | Horizontal scaling |
| Delivery | **PWA** (Capacitor later) | Installable |

### 5.2 Scalability design
```
Client ──HTTPS──► LB ──► Stateless API (N) ──► Postgres (partition by realm_id)
   └─WebSocket─► Realtime (N) ◄───────────────► Redis (leaderboards, presence, pub/sub)
                       Worker pool (BullMQ): march resolution, nest resets, wars, seasons
```
- **Lazy timers.** Marches, hatching, growth, and nest resets are timestamps. Nothing ticks per player. A job resolves an event when it is due.
- **Marches as time-parametrized paths:** `{from, to, startedAt, speed}`. Positions are interpolated on the client, and nothing is stored per tick.
- **Offline progress is analytic:** at login, compute elapsed time up to the population/food cap in closed form.
- **Neighbourhoods (shards), decision:** each **neighbourhood is an independent instance** with its **own seed-generated layout** (random at creation, then fixed), its own players, tribes, enemies, resources and events, and **no effect on the other neighbourhoods**. The database is partitioned by `neighbourhood_id`, so load spreads across servers and the player count per map stays bounded. Teleporting between neighbourhoods moves a home from one instance to another (rules open). The earlier "Realms" idea is replaced by this.
- **Static layout from a seed:** only dynamic state (node depletion, enemy HP, tribe structures, homes) is stored per neighbourhood.
- **Idempotent actions** and **optimistic UI** via the shared engine.
- **Load testing** (k6) before any public launch.

### 5.3 Data, security, quality
- Source of truth is the server DB, with a `schemaVersion` and migrations from day one, and an append-only **audit log** for economy actions.
- Never trust the client. Server-side RNG, rate limits, Zod validation, trade escrow, and a basic moderation toolkit.
- Observability (logs, Sentry, metrics) and privacy-friendly analytics. Tests: engine unit tests (inheritance distribution, combat determinism, travel formula), API integration tests, Playwright flows. CI on GitHub Actions.
- **Performance budget:** first load < 3 MB, 60 fps map panning on a mid-range phone, and a roster of 500 kittens that stays responsive (virtualized lists).

## 6. Roadmap

### Phase 0 — Verify and design (1–2 weeks)
- **Play Dino Mutant for several days** and replace every 🟡/❓ in §0 (squad size, march slots, resource nodes, hex map layout, tribe field map, war flow, stat splitting status). Capture screenshots and numbers.
- Write the design doc: stat formulas, time scaling curves, mutation odds, economy targets, and the stat-splitting decision.
- Build the **balance simulator** skeleton (a spreadsheet or script).
- Choose the final title and check name conflicts.

### Phase 1 — Headless engine + single-player vertical slice (4–6 weeks)
- `packages/engine`: stats and level, `breed()` with stat splitting, mutation, time scaling, the travel formula, deterministic combat with persistent HP, offline progress to the cap.
- CLI simulator for balance runs.
- React/Pixi UI: **Nest** (nests, hatchery, yard with growth, roster) and a **single-player hex World** (resource nodes, outcasts, one egg nest, one boss, 2 march slots, travel time).
- Local save with versioning. **Exit criteria:** playtesters enjoy the first 20 minutes of breeding and hunting, and the simulator confirms pacing targets.

### Phase 2 — Server, accounts, first multiplayer (4–6 weeks)
- Fastify + Postgres + Redis, Discord login, cloud saves, server-authoritative actions.
- Shared world with **player homes on the map (relocation up to 5×/day)**, leaderboards, chat.
- **Tribes:** the Tribe tab (search/join, ranks, donations, buffs), tribe land, HQ and first buildings, and a first raid-and-defend prototype.
- Closed alpha on Discord with simulated-bot load tests.

### Phase 3 — Wars, trading, depth (6–8 weeks)
- Scheduled tribe wars and sieges, async PvP, trading with the stat-scaling rule, seasons that reset only war and quest state.
- Runes and Pheromone-like items, the Codex bonuses, and the cosmetic contest.
- Moderation tools and anti-cheat dashboards.

### Phase 4 — Theme engine and launch prep
- Theme manifest loader and **Theme #2** to prove decoupling.
- Open beta, performance and cost review, optional app-store wrapping.

## 7. Risks and Mitigations
| Risk | Mitigation |
|---|---|
| **Being a clone** | Own theme, art, names and systems. Keep the general loop, which isn't protected, but not Dino Mutant's art, text or exact numbers |
| Unverified mechanics shape the design | Phase 0 observation gate before building |
| Stat splitting trivializes or breaks the economy | Simulator, caps, fatigue, and a design decision before Phase 1 |
| Dupes and trading exploits | Escrow, stat-scaling rule, limits, audit log |
| Pay-to-win drift | Written monetization rules (§4.8), cosmetics only |
| Mass-population UI is unmanageable | Roster with filters, groups, bulk actions and virtualized lists from the start. At most ~60–80 cats are drawn walking at once |
| 2.5D art and map cost | Isometric tileset and props from your artists, procedural placeholders first, a fixed handcrafted world, and a small first zone for the MVP |
| Scope growth (species, custom looks, treaties, wardrobe) | Phase them: one species and the Wardrobe in MVP, treaties with tribes, extra species after launch |
| Wars need an active community | Start with async wars and scheduled events, and ship only after a tribe system exists |
| Art cost | Pixel art, palette swaps, and your artists |
| Solo burnout | Small milestones and public playtests |

## 8. Questions: Decided and Still Open
Numbers keep the numbering of earlier versions, so old references still work. §8.1 lists what the team has decided, §8.2 lists what is still open.

### 8.1 Decided (answers so far)
Rule from the owner: **start with these values and optimize as we go.**
| # | Topic | Answer | Source |
|---|---|---|---|
| 1 | Summon cap | **Starts at 5**, can grow to **8** by earned means, **never by paying**. | owner |
| 2 | Stat splitting | **Keep it.** It is the core of fast, smart leveling: max one stat and keep the others at the minimum. | owner, teammates |
| 3, 25 | Fainted kittens | **Revived with food, once.** A second faint is final, and the kitten can only be released for bones. | owner |
| 4, 17 | World structure | **Many independent neighbourhoods**, each standalone, not affected by the others, with a **random layout when created**. Players **teleport between them**. The mockup's single-map size is fine. | owner, teammate |
| 5 | Siege | A siege is a scheduled **event**, **not** a war between two tribes. | owner |
| 6 | Offline progress | Progress runs while away **until the population cap or food runs out**, so a player can be AFK for a day. Auto breeding **pairs and collects** while offline, and only **pairs** while online. | teammates A and B, owner |
| 7 | Trading | **1 kitten per week**, within **±3** levels (unit to confirm). | teammates, owner |
| 8, 9 | Movement, camera | Free movement of summoned kittens; 2.5D like *Don't Starve Together*. | owner |
| 10 | Tribe base loss | The **HQ is also the storage**: members donate into it and mines keep producing into it. If an enemy tribe **destroys it, they take the resources** and the tribe must rebuild the HQ and repair the rest. | owner |
| 11 | Home teleport | 5 per day, only with all kittens recalled, and **not** next to an enemy or enemy land, on objects, or near an NPC. **Cooldown between moves: start at 1 minute.** | owner, teammate |
| 12 | Wardrobe | **No hard limit:** keep adding more and more options over time. | owner |
| 13 | Species | **2 at launch**, more later. | owner |
| 14 | Eggs | Replaced by the **litter** (closed-eyes reveal). "Yes" from a teammate. | owner, teammate |
| 15 | House | Decor is **cosmetic only**. Grid, costs and refunds: **optimize as we go**. | teammate, owner |
| 16 | Tribe land | Settlers-style: **towers must connect to the HQ**, and **enemies can cut the chain**, also while offline. A **cut-off structure is disabled, turns neutral after 5 min, and another tribe that takes it then owns it**. | owner, teammate |
| 18 | Pings and stickers | Visible to the **tribe and its allies**. | owner |
| 19 | Chat channels | Server, Tribe, **Allies**, Private, Friends, Groups, plus a **War channel** (not built yet). Moderation tools and cross-tribe groups: **yes** (tentative). | owner, teammate |
| 20 | Production, storage | The house **Workshop** makes personal items. **Tribe items (cannonballs, ammo) are made in the world.** **Storage is unlimited.** Recipes and prices: **optimize as we go.** | teammate, owner |
| 21 | Treaties and war | No friendly fire between allies. Resources are shared by **treasury donations only**. **Co-leader votes** for treaties and wars. A **war declaration takes effect after 12 h**. | owner, teammate |
| 23 | Auto breeding | Pairs the **two highest-level** cats of a group; parents get a **cooldown that grows with level** (formula: start simple, tune later). | owner |
| 24 | Arena | A **giant mouse** (or big cat) with HP; a **bonus on defeat** and a **stronger one spawns**; culled kittens pay bones (numbers: start simple, tune later). | owner |
| 26 | Start | **10 Level-3 kittens**, a small house, and a **quick** tutorial. Rooms unlock progressively. | owner |
| 28 | Home attacks | **Gain or lose trophies only when fighting someone within ±3 trophies** (unit to confirm). **Anyone except allies and treaty partners** can attack. **12 h shield** after a fall, or **activated manually with an item**. It **ends if you attack**. The owner respawns elsewhere. | owner |
| 29 | Defense slots | **3 to 10 slots, unlocked with 💎**, and 💎 are **earned from challenges and events**. Helpers: **3 defenders in total per member, 1 per home**. Prices: **optimize as we go.** | owner |
| 30 | A fallen home | The owner's kittens are **recalled**, **what they carried goes back to storage**, and **the attacker starts mining at the same spot**. Stored resources are not stolen. | owner |
| 31 | Field ambush | The attacker **steals the uncollected resources** a gathering kitten carries. **No safe areas.** | owner |
| 32 | Votes and leaders | Vote window **12–24 h**, and the Leader can **end the vote**. A Leader **offline for 30 days is demoted** and a co-leader (or the highest available rank, or a random member) takes over. More protections: **later.** | teammate, owner |

### 8.2 Still open
**Needs the real game or a product owner**
- **5b Siege event:** how the event works (schedule, who takes part, rewards).
- **4b Neighbourhoods:** how many players per neighbourhood, how teleporting between them works (cost, cooldown, rules), where new players land, whether a tribe can live in more than one, and how neighbourhoods relate to boss and progression zones. **Sharding means** splitting players across several copies of the map so one map never has to hold everyone. The neighbourhood idea is that split.

**Needs a short answer**
- **7 and 28 units:** is the trade band ±3 **kitten levels**, and is the trophy range ±3 **trophies** or ±3 **trophy tiers** (a trophy count in the hundreds would make ±3 almost impossible)?
- **14b Litter:** 1 baby or 1–3, the reveal timer, gender, and what a finished pregnancy does when the nursery is full.
- **20b Tribe production:** a **new tribe building** for cannonballs, or the existing catapults and mines?
- **21b Alliances:** an ally limit and how joint-attack rewards are split. (Declared wars now start after 12 h, and the earlier 24 h treaty-ending notice may be redundant.)
- **22 Alliance gifts:** the daily cap per member, and what the receiving tribe can spend gifts on (the owner is not sure yet).
- **28b Trophy amounts:** how many trophies a win or loss moves, attacks per day, and protection right after a shield.
- **10b Looting:** does the attacker take **all** stored resources or a share, and how is the HQ repaired?

**Tuning, start with defaults**
- Teleport cooldown (1 min), auto-breeding cooldown formula, arena bone formula and monster list, house costs and room-unlock triggers, defense slot prices and which challenges and events give 💎, quick-tutorial skip button, recipe list and speed-up pricing, litter details.

**Later ("cross that bridge when we get there")**
- Extra protection against harmful actions from inside a tribe (mass kicks, demolishing the HQ, role changes, tribe deletion), the vote pass rule, and tribe-land overlaps (16b).

### 8.3 Decided but not built in the mockup yet
- **Summon cap 5**, and ±3 trophy range, shield item, and the loss/carry rules (carried items return to storage, the attacker takes the spot).
- **Neighbourhoods and teleporting between them.**
- **Teleport cooldown (1 min), the War chat channel, tribe items made in the world, unlimited storage.**
- **War declarations delayed by 12 h**, the **cut-off structure timer (5 min, then neutral)**, **HQ loot on destruction**, and **Leader demotion after 30 days offline**.
- Clearer room labels and a quick first-time tour (§4.13).

## 9. Team Feedback So Far (two teammates)
**Teammate A**
- Loves: rare mutations, beating friends, building a tribe base, many ways to raise stats (constellations, runes, mutations), the war map, events, and offline progress until a population cap. Daily play of 15–20 min with optional events of 1–2 h.
- Dislikes: needing to spend money to progress, **stat splitting being removed**, forced ads, and pay-to-win. Won't pay "$50 for a skin".
- Wants: a mix of lucky random traits, breedable skins, and skins won from exploration; guilds, co-op events, chat, leaderboards, async PvP; **trading with a limit and level clamping**; **seasons that only reset part of the game**; competition around leaderboards and tribe wars; **pixel art**.

**Teammate B**
- Loves: breeding and battling, a cozy herd, jobs to do while idle, and checking in several times a day. Wants to be **AFK for a day** without worry.
- Dislikes: **politics**, the **time and money it takes to earn things**, **forced ads** ("I'm out"), and pay-to-win. Wants prices kept **affordable across the board**.
- Wants:
  - **Different breeds/species** (e.g. a water creature).
  - A **Wardrobe**: store color variants and skins and **apply them at will** without breeding on a loop.
  - Leaderboards, chat, guilds, co-op, trading, async PvP.
  - **Trading limited to one kitten per week and between similar levels.**
  - **Seasons without a changing world layout** and without resetting and rebuilding everything.
  - **Animal Control as the boss** and an adoptable **Crazy Cat Lady** who fights with her purse.
  - **Allied tribes** that can officially list each other so they can share space without accidental attacks or having to join one tribe.
  - A **chaotic mutant** look, and a way to **create a kitten that looks like their own cat**.

**Overlap between teammates:** both hate forced ads and pay-to-win, both want limited trading, both want seasons that don't wipe progress, both want control over how their cats look.

## 10. Immediate Next Steps
1. Play the reference and answer §8.
2. Decide stat splitting and permadeath.
3. ✅ **Mockup v6** built: [mockup.html](./mockup.html) (generated by `node build-mockup.js` from the parts in `mockup-src/`). It adds litters, an editable house, a ~4× larger rotatable world with home teleport rules, Settlers-style connected tribe land, pings, stickers and bookmarks, an 8-tab Tribe screen, chat, inventory and the Workshop. Review it against the real game and list what is still wrong.
4. Scaffold the monorepo with `packages/engine`, starting with `breed()`, `level()`, and `travelTime()` tests.
