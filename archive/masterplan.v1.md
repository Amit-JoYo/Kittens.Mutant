To build a cross-platform, web-based idle/breeding RPG inspired by *Dino Mutant*, the architecture must decouple **core simulation mechanics** from **theme assets**. This separation ensures that switching between Kittens, Dinos, or future community-requested themes requires zero changes to the game logic.

Below is the structured master plan designed both as a technical foundation and a clear roadmap to share with your Discord community for feedback.

---

### 1. Core Concept & Data-Driven Theming

**Absolute Fact:** *Dino Mutant* (by Tapps Games) operates on a core loop of resource gathering, timed egg hatching, selective trait breeding (mutations), and automated combat/exploration stages.

To support **Kittens as the default theme** while keeping the engine **theme-agnostic**, all game entities will be driven by JSON theme manifests:

* **Entity Mapping:** `Egg/Nest` $\rightarrow$ `Yarn Basket / Cozy Bed`; `Dino` $\rightarrow$ `Kitten`; `Meat/Bones` $\rightarrow$ `Tuna / Catnip`; `Bosses` $\rightarrow$ `Vacuum Cleaners / Mailmen / Rival Alley Cats`.
* **Visual Layering (Paper-Doll System):** Rather than pre-rendering thousands of static sprites, each creature is rendered using modular SVG or Canvas layers (`Body Base`, `Fur Pattern`, `Ears`, `Tail`, `Eyes`, `Aura/Mutation`). A theme swap simply points the renderer to a different sprite atlas directory while preserving the underlying genetic IDs.

---

### 2. Core Gameplay Loop & Mechanics

1. **Gathering & Idle Economy:**
* **Offline Progress Calculation:** Upon login, calculate elapsed time ($\Delta t = t_{\text{now}} - t_{\text{last\_save}}$) capped at a configurable limit (e.g., 8 hours) to grant passive currency and complete active incubation timers.
* **Active Tapping / Mini-Actions:** Optional active interaction (e.g., petting or laser-pointer chasing) to accelerate incubation or boost resource drop rates.


2. **Genetics & Mutation Engine:**
* **Stat Vector:** Every kitten possesses base stats (`HP`, `Attack`, `Speed`, `Crit`) plus a **Genetic Array** (e.g., `[Color_Gene, Ear_Gene, Tail_Gene, Element_Gene]`).
* **Breeding Logic:** Combining two parent kittens evaluates dominant/recessive gene probabilities plus a **Mutation Roll** (e.g., 5% base chance, upgradeable via lab/nursery upgrades) that unlocks higher-tier visual traits and stat multipliers.


3. **Expeditions & Auto-Battler:**
* Players assemble a squad of 3–5 kittens to push through linear stages.
* Combat runs deterministically at a fixed tick rate (e.g., 10 ticks/sec) so outcomes are predictable, lightweight on mobile browsers, and easy to balance.



---

### 3. Technical Architecture (Cross-Platform Web)

**Prevailing Engineering Consensus:** For a 2D menu-and-sprite-heavy idle RPG targeting desktop and mobile browsers, a reactive web stack paired with a lightweight 2D renderer outperforms heavy 3D engines in load time and battery efficiency.

* **Frontend & UI:** **React + TypeScript + Tailwind CSS** (ideal for complex breeding trees, inventory grids, and responsive mobile/desktop layouts).
* **Rendering Engine:** **PixiJS** or **HTML5 Canvas** (renders animated layered kittens, particle effects, and auto-battle stages at 60 FPS without DOM overhead).
* **State & Persistence:**
* **Client State:** **Zustand** (lightweight, serializable state store).
* **Local Save:** `IndexedDB` / `localStorage` with Base64 export/import strings (essential for early Discord playtesting).
* **Cloud Sync & Leaderboards (Phase 2):** **Supabase** or **Firebase** (Authentication + PostgreSQL/Firestore for cloud saves and community events).


* **Deployment & Mobile Wrapper:** **Progressive Web App (PWA)** with Service Workers for offline caching and home-screen installation on iOS/Android, plus optional **Capacitor** wrapping if native app store builds are desired later.

---

### 4. Phased Development Roadmap

* **Phase 1: Core Loop Prototype (Playable MVP)**
* Basic Kitten theme, 1 resource type, incubation timer, 2-parent breeding with 10 visual/stat mutations, and 10 auto-battle stages.
* Local save + Base64 save-code sharing for Discord testers.


* **Phase 2: Theme Engine & Depth**
* Hot-swappable Theme Manifest loader (introducing Theme #2, e.g., Dinos or Robots, to prove decoupling).
* Genetic Codex (collection log with permanent passive buffs for discovering mutations).
* Offline progress engine and prestige/rebirth mechanic.


* **Phase 3: Social & LiveOps**
* Cloud accounts, weekly mutation challenges, and community-submitted theme packs.



---

### 5. Discord Community Discussion Prompts

Copy and paste this block into your Discord channel to gather targeted requirements from your testers:

> **🐾 New Web Game Project: "Mutant Kittens" (working title) — Need Your Input!**
> I'm building a cross-platform web idle/breeding RPG inspired by *Dino Mutant*, starting with **Kittens** and built with a **swappable theme engine**. Before locking down the v1 scope, tell me what matters most to you:
> 1. **Theme & Vibe:** Cozy/cute watercolor kittens, chaotic meme/sci-fi mutant cats, or something else? What secondary themes would you want to unlock?
> 2. **Breeding Depth:** Do you prefer simple RNG mutations (combine two high-level cats $\rightarrow$ chance at a rare tier) or specific recipe/gene hunting (e.g., Fire + Winged genes = Dragon Cat)?
> 3. **Active vs. Idle Balance:** How much active clicking/minigames do you want while waiting for timers, vs. pure idle management?
> 4. **Must-Have QoL Features:** Auto-breed, batch-hatching, save-code sharing, dark mode—what makes or breaks an idle web game for you?
> 
> 

---

**Confidence Score:** High

**Verification Needed:** Because *Dino Mutant* has received live-service updates and specific sub-mechanics (such as exact boss progression curves or event structures) were not queried live, exact parity with every late-game *Dino Mutant* system would require auditing the latest version's patch notes or gameplay logs, alongside gathering your Discord community's scoping preferences.