# Engineer Aura

> **Engineer Aura** is a static, browser-based application designed to visualize, organize, and evolve engineering knowledge as an interconnected graph. Rather than treating learning as a linear checklist, Engineer Aura represents skills, technologies, concepts, and experience as a living ecosystem.

---

# Vision

Traditional portfolios and resumes capture **what someone has done**.

Engineer Aura aims to capture **how an engineer thinks**, **what they know**, **how knowledge connects**, and **where they are growing**.

The project is intended to become a long-term personal knowledge system capable of evolving throughout an engineer's career.

---

# Core Philosophy

Knowledge is not a list.

Knowledge is a graph.

Every technology, concept, language, framework or experience exists because it relates to others.

Engineer Aura models those relationships visually to make learning, navigation and self-evaluation intuitive.

---

# Project Goals

* Visualize technical knowledge.
* Build a navigable engineering graph.
* Track personal progression.
* Reveal relationships between technologies.
* Encourage continuous learning.
* Remain lightweight and entirely browser-based.

---

# Architecture Principles

The application follows a modular architecture where each component has a single responsibility.

```
Engine
├── Storage
├── Renderer
├── Layout
├── Navigation
└── UI
```

## Engine

The Engine is the single source of truth.

It owns the application state and coordinates every module.

No other component should become a secondary source of state.

Responsibilities include:

* loading data
* updating state
* dispatching events
* coordinating rendering
* handling selections

---

## Storage

Responsible for persistence.

Responsibilities include:

* loading JSON files
* exporting data
* importing data
* serialization

Storage never contains business logic.

---

## Renderer

Responsible only for displaying data.

It receives state from the Engine and updates the DOM and SVG accordingly.

Rendering should remain deterministic.

---

## Layout

Computes node positions.

Possible layouts include:

* free positioning
* force-directed graph
* radial
* tree
* future custom layouts

---

## Navigation

Handles user interaction.

Examples:

* zoom
* pan
* focus
* selection
* keyboard shortcuts

---

# Data Model

Knowledge is represented as nodes connected by relationships.

Each node describes a skill or concept.

Example:

```json
{
  "id": "javascript",
  "title": "JavaScript",
  "category": "Language",
  "level": 5,
  "connections": [
    "typescript",
    "nodejs",
    "html"
  ]
}
```

---

# Technologies

Current philosophy:

* HTML5
* CSS3
* Vanilla JavaScript (ES Modules)
* SVG rendering
* JSON storage

No framework is required.

No backend is required.

The application is designed to be deployable as static files.

---

# Design Philosophy

Engineer Aura prioritizes:

* readability
* modularity
* simplicity
* maintainability
* extensibility

The project intentionally avoids unnecessary abstraction.

Every module should remain understandable in isolation.

---

# Repository Structure

```
/
├── css/
├── js/
│   ├── Engine/
│   ├── Storage/
│   ├── Renderer/
│   ├── Layout/
│   ├── Navigation/
│   └── UI/
├── data/
├── assets/
├── docs/
├── index.html
└── README.md
```

---

# Future Features

* Skill progression visualization
* Graph analytics
* Search engine
* Filters
* Multiple layouts
* Theme system
* Import / Export
* Timeline view
* Public portfolio mode
* Performance optimizations for large graphs

---

# Development Philosophy

The project values clean architecture over premature optimization.

Features should be added incrementally while preserving the separation of responsibilities between modules.

Whenever possible:

* prefer composition over coupling
* keep modules independent
* document architectural decisions
* maintain the Engine as the only source of truth

---

# License

This project is intended as a long-term personal engineering platform and learning environment.
