# SecureVault Explorer

A dark-mode file explorer for enterprise security and legal teams. Built with Vanilla JavaScript, HTML5, and CSS — no frameworks or component libraries.

**Built by [Alan Ofori](https://github.com/oforias)**

---

## Live Preview

[https://oforias.github.io/securevault-dashboard/](https://oforias.github.io/securevault-dashboard/)



---

## Design File

[VaultFS Design System — Figma](https://www.figma.com/design/PcDDxXA3ZUhbv803HNU169/Untitled?node-id=1-3&t=SBaq2OyBXawyFlpU-1)

The design file includes:
- Color palette (8 semantic tokens)
- Typography scale (5 type styles across Inter and JetBrains Mono)
- Spacing grid (8px base unit)
- Component states — tree row (default, hover, focused, selected), search bar (rest, focused, filled)
- Brand guidelines and visual direction

---

## Setup

The app fetches `data.json` at runtime, so it must be served over HTTP — opening `index.html` directly as a file will fail.

**Live version (no setup needed):**
[https://oforias.github.io/securevault-dashboard/](https://oforias.github.io/securevault-dashboard/)

**Run locally:**

Python:
```bash
python -m http.server 8000
```

Node.js:
```bash
npx serve .
```

Then open `http://localhost:8000`.

---

## Features

| Feature | Description |
|---|---|
| Recursive tree | Renders arbitrary folder depth from JSON — no hard-coded limits |
| Expand / Collapse | Click a folder row or use keyboard arrows to open and close branches |
| File selection | Clicking a file highlights it and populates the properties panel |
| Properties panel | Displays file name, type, size, ID, and full path |
| Keyboard navigation | `↑` `↓` move focus, `→` expands, `←` collapses or jumps to parent, `Enter` selects |
| Live search | Filters the tree in real time; matching ancestor folders auto-expand |
| Copy path | One-click clipboard copy of the selected file's full path (wildcard feature) |
| Responsive layout | Single-column stack on screens below 900px |

---

## Recursive Strategy

`renderTree(items, depth, effectiveExpanded)` is the core of the explorer. It maps over a list of items, renders each row at the correct indentation (`16 + depth × 18px`), and when a folder is open it calls itself on `item.children` with `depth + 1`. There is no maximum depth — the same function handles 2 levels or 20.

State is held in three module-level variables:

- `expandedIds` — a `Set` of folder IDs that are currently open
- `selectedId` — the ID of the selected file
- `focusedId` — the ID of the keyboard-focused row

On any user interaction, the relevant state variable updates and `render()` runs again, rebuilding the DOM from the latest state. This keeps the tree always in sync without virtual DOM diffing or a framework.

Search works by computing an `effectiveExpanded` set before rendering — it merges the user's manually expanded folders with any ancestors of items that match the filter query, so matching results are always visible.

---

## Wildcard Feature — Copy Path

The properties panel includes a **Copy** button that writes the selected file's full folder path to the clipboard.

**Why this matters for the business:**
Law firms and security teams frequently reference exact file locations in audit reports, legal filings, and internal handoffs. Deeply nested paths like `01_Legal_Department / Active_Cases / Doe_vs_MegaCorp_Inc / Discovery_Phase / Email_Thread_Jan2024.pdf` are error-prone to type manually. A one-click copy eliminates transcription errors and speeds up document workflows — directly reducing risk for the client's end users.

---

## Project Structure

```
index.html          Root markup and script entry point
data.json           Folder and file dataset
src/
  main.js           All application logic — state, rendering, events
  styles.css        Design tokens, layout, and component states
```

---

## Tech Stack

- Vanilla JavaScript (ES2020)
- HTML5
- CSS custom properties, Grid, Flexbox
- Google Fonts — Inter, JetBrains Mono
- No UI frameworks, no component libraries
