# Engineer Aura — Data Model V1

Reference for persistent data and Engine responsibilities. JSON files hold **raw knowledge only**; everything derivable is computed in **Engine**.

## Engineer

Unique object representing the owner of the Aura.

```ts
Engineer {
    id: string
    name: string
    sprite: string
    description: string
    version: number
}
```

File: `data/engineer.json`

---

## Concept

A node in the knowledge graph. Rendering + **learning history** only (no separate current state field).

```ts
Concept {
    id: number
    icon: string
    x: number
    y: number
    difficulty: number        // 1–10, affects XP only
    affinities: number[]      // index → global Aura Element
    states: StateEntry[]
}
```

Example:

```json
{
    "id": 12,
    "label": "PostgreSQL",
    "difficulty": 8,
    "affinities": [3, 0, 2, 0, 0],
    "states": [{ "value": "MASTERED", "date": "2025-07-24" }]
}
```

Each `affinities[i]` corresponds to `elements[i]` in `data/elements.json`. The Engine sums affinity vectors from **mastered** concepts only. Difficulty never modifies aura values.

File: `data/concept.json` → `{ "concepts": Concept[] }`

### StateEntry

```ts
StateEntry {
    value: StateType
    date: string   // ISO date in JSON, e.g. "2025-03-06"
}
```

Example `states`:

```json
[
    { "value": "UNKNOWN", "date": "2025-03-01" },
    { "value": "UNDERSTOOD", "date": "2025-03-06" },
    { "value": "MASTERED", "date": "2025-07-24" }
]
```

### StateType

```ts
enum StateType {
    UNKNOWN,
    TOREVIEW,
    UNDERSTOOD,
    MASTERED
}
```

Stored as strings in JSON: `"UNKNOWN"`, `"TOREVIEW"`, `"UNDERSTOOD"`, `"MASTERED"`.

Current state is **always** derived:

```js
const currentState = concept.states.at(-1);
```

Never store `currentState` (or `state`) on the concept in JSON.

---

## Title

Achievement unlocked by mastering a **predefined set of concepts**. No business logic in JSON — only required concept IDs.

```ts
Title {
    id: number
    name: string
    description: string
    concepts: number[]   // concept ids required for unlock
}
```

Example:

```json
{
    "id": 2,
    "name": "Backend Developer",
    "description": "Master the core concepts of backend development.",
    "concepts": [4, 7, 12, 18, 21]
}
```

File: `data/titles.json` → `{ "titles": Title[] }`

### Runtime (Engine)

Unlock is computed, not stored:

```js
Engine.isTitleUnlocked(title)
```

The Engine checks that **every** id in `title.concepts` exists as a loaded concept and satisfies the mastery rule (V1: `currentState === MASTERED`). Missing concepts or non-mastered → locked.

Rules may evolve in Engine only; the JSON schema stays the same.

Renderer displays locked vs unlocked titles; it does not compute unlock logic.

---

## Relation

Edge between two **concepts** (by concept `id`). Untyped in V1.

```ts
Relation {
    id: number
    source: number
    target: number
}
```

File: `data/relations.json` → `{ "relations": Relation[] }`

---

## Aura Element

Global definition of an elemental aura. Count is **not fixed** — the Engine reads whatever is loaded.

```ts
AuraElement {
    id: string
    name: string
    colors: string[]
    glowInner: string
    glowOuter: string
    motion: string   // renderer hint: fall | spark | flow | rise | drift
}
```

File: `data/elements.json` → `{ "elements": AuraElement[] }`

---

## XP and Elemental Aura (Engine)

Two **independent** systems:

| System | Source | V1 effect |
|--------|--------|-----------|
| **XP** | Σ `difficulty` (mastered concepts) | Aura opacity / intensity |
| **Elemental Aura** | Σ `affinities` per element (mastered) | Visual identity (colors, particles, glow) |

```js
Engine.getXP()
Engine.getElementalAuras()
Engine.getAuraProfile()   // { xp, intensity, elementalAuras, layers, … }
```

The Renderer receives elemental totals + XP. Same XP with different affinity profiles → different appearance.

---

## Engine (in memory)

Single source of truth after load:

```ts
Engine {
    engineer: Engineer
    concepts: Concept[]
    titles: Title[]
    relations: Relation[]
    elements: AuraElement[]
}
```

### Computed by Engine (not in JSON)

- Current state (`states.at(-1)`)
- Title unlock (`isTitleUnlocked`, mastery rule)
- XP, elemental aura totals, render profile
- Unlocked title lists
- Concept counts, mastery percentages
- Any colors / stats for UI

### Component roles

| Component | Role |
|-----------|------|
| **Engine** | Business logic, derived data |
| **Storage** | Load/save JSON only |
| **Renderer** | Display only |
| **Layout** | Node positions (when not manual `x`/`y`) |

---

## Object relationships

```
Engineer
    │
    ▼
Engine ──┬── concepts[]   (affinities[] → elements[])
         ├── elements[]
         ├── titles[]  (title.concepts[] → concept ids)
         └── relations[] (source/target → concept.id)
```

Titles reference concepts by id. Unlock logic lives only in Engine.
