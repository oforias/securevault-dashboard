# SecureVault Dashboard
SecureVault Dashboard is a Vanilla JavaScript file explorer UI built to navigate nested folders, inspect file metadata, and support fast keyboard-driven workflows.

## Live Preview
- GitHub Pages: https://oforias.github.io/securevault-dashboard/

## Design File
- Figma: [Dark mode design system](https://www.figma.com/make/tGkJkZ1oQODTQ159cOycOm/Dark-mode-design-system?t=tczSXAmQ7FW5FDNi-1)

## Overview
SecureVault Dashboard turns JSON folder data into a modern, dark-mode explorer interface. The design emphasizes clarity, compact hierarchy, and secure enterprise styling while keeping the experience accessible for keyboard users.

## Features
- Recursive folder tree rendering for arbitrary nesting
- Expand/collapse folder navigation
- File selection with metadata panel
- Keyboard navigation: Up/Down, Left/Right, Enter
- Copy file path to clipboard from the properties panel (innovation feature)
- Search and filter with auto-expanding matching folders
- Responsive layout for desktop and smaller screens

## Technical Requirements
- Data: uses the provided `data.json` file without changing its structure.
- Tech Stack: built with Vanilla JavaScript, HTML5, and CSS only.
- Documentation: the README includes setup instructions, a design file link, a recursive strategy explanation, and a wildcard feature explanation.
- No external UI component libraries are used; all components are built from scratch.

## Tech Stack
- Vanilla JavaScript
- HTML5
- CSS custom properties and modern layout
- No UI framework used

## Setup
1. Open `index.html` in a browser, or serve the folder with a simple local server.

Example using Python:
```bash
python -m http.server 8000
```
Then visit:
```bash
http://localhost:8000
```

## Recursive Strategy
The explorer uses a recursive render function to walk `data.json` and build nested DOM rows.

Key ideas:
- `renderTree(items, depth)` renders each item and recurses into `children` when a folder is open.
- A `Map` of expanded folder IDs tracks which branches are visible.
- Selection state is stored separately so file metadata updates instantly.
- Keyboard navigation reads visible rows and moves focus within the current list of open items.

This keeps the tree robust for deep nesting while avoiding hard-coded depth limits.

## Wildcard Feature
The wildcard innovation feature is the file path copy action in the properties panel.

Why it adds value:
- It helps lawyers and security teams share exact file locations without error.
- It reduces the risk of opening the wrong file when referencing nested paths.
- It supports audit workflows by making the selected file’s path easy to capture.

## Bonus Feature
The search/filter bar is implemented as the bonus feature.

Why it adds value:
- It helps users find deeply nested files without manually opening many folders.
- It makes the explorer useful for large vaults and improves efficiency for power users.
- Matching folder branches auto-expand so the search results are instantly visible.

## Project Structure
- `index.html` — root markup and app container
- `data.json` — folder/file dataset
- `src/main.js` — interactive explorer behavior
- `src/styles.css` — design tokens, layout, and component states

## Commit History Notes
This repository is maintained with incremental progress commits so the development path is visible. Each major step has a separate commit for design, implementation, and documentation.

