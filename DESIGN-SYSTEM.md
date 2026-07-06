# SecureVault Explorer — Design System

## Brand Direction
SecureVault Explorer is a dark-mode enterprise dashboard built for legal and security teams. The interface should feel "cyber-secure, precise, and fast" by using a restrained color palette, crisp typography, and purposeful spacing.

### Design Goals
- High clarity for nested folder structures
- Distinct focus and selection states for accessibility
- A polished, modern dark aesthetic that feels secure and premium
- Clean component system with reusable spacing and typography tokens

---

## Typography Scale
| Token | Size | Line Height | Use |
|---|---|---|---|
| `xs` | 0.8rem / 12px | 1.5 | micro labels, metadata, captions |
| `sm` | 0.9rem / 14px | 1.6 | secondary text, helper labels |
| `base` | 1rem / 16px | 1.6 | body text, item labels |
| `lg` | 1.125rem / 18px | 1.6 | panel titles, primary labels |
| `xl` | 1.25rem / 20px | 1.5 | page headings, section headings |
| `2xl` | 1.5rem / 24px | 1.4 | hero title, high-visibility headers |

Font stack:
- `Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

---

## Color Palette
| Name | Use | Value |
|---|---|---|
| `surface` | Primary panel background | `#090B10` |
| `surface-elevated` | Cards, explorer background | `#0F1321` |
| `border` | Divider, subtle outlines | `rgba(255, 255, 255, 0.08)` |
| `text-primary` | Main text | `#E5E9F0` |
| `text-secondary` | Secondary labels | `#9BACD6` |
| `text-muted` | Subtle metadata | `#7F90AE` |
| `accent` | Interactive highlights | `#4F7BFF` |
| `accent-strong` | Active states, selected rows | `#7CA3FF` |
| `success` | Positive badges / good state | `#2FCB87` |
| `danger` | Errors / alerts | `#FF6A96` |
| `glow` | Soft ambient highlight | `rgba(79, 123, 255, 0.14)` |

### Semantic Usage
- Use `accent` for focus rings, active toggles, and hover surfaces.
- Use `surface-elevated` for cards and tree row backgrounds.
- Use `text-secondary` for labels and helper text.
- Use `text-muted` for file size and metadata.

---

## Spacing Grid
A consistent 8px-based system provides rhythm and spatial balance.

| Token | Value | Use |
|---|---|---|
| `xs` | 8px | tiny gaps, icon padding |
| `sm` | 12px | inner form spacing, compact controls |
| `md` | 16px | panel padding, list item horizontal gap |
| `lg` | 24px | section gap, outer layout spacing |
| `xl` | 32px | large panel margins, top-level spacing |

### Layout Principles
- Use `24px` padding inside main panels
- Use `16px` vertical gap between components
- Use `18px` nested indentation for tree depth increments

---

## Component States

### 1. Panel
- Default: `surface-elevated` background, soft border.
- Hover: subtle brightness increase for hoverable panels.
- Focus: strong accent outline on keyboard focus.

### 2. Tree Row
- Default: transparent / dark surface
- Hover: `glow` overlay with mild highlight
- Focus: thin accent outline or `box-shadow` ring
- Selected: stronger accent background, border accent, elevated text
- Disabled / empty: muted text and lower contrast

### 3. Folder Toggle
- Default: round button with low-contrast fill
- Hover: accent fill or border highlight
- Active/expanded: accent color for arrow or symbol

### 4. Search Input
- Default: dark translucent fill with `border`
- Focus: blue border/outline and clearer fill
- Placeholder: `text-muted`

### 5. Property Card
- Default: grouped property rows with two-column alignment
- Label: `text-secondary`
- Value: `text-primary`, bold for emphasis
- Empty state: muted instructions with supportive tone

---

## Component Anatomy

### File Explorer Panel
- Header text with label and optional status hint
- Search control at top
- Scrollable tree region with nested rows
- Each row includes: toggle / icon / label / metadata

### Properties Panel
- Panel title and descriptive text
- Metadata card with Name, Type, Size, ID
- Keyboard guidance line when no file selected

---

## Accessibility Notes
- Maintain at least 4.5:1 contrast for text on dark background.
- Keep interactive hit areas at least 44x44px.
- Use clear focus states on keyboard navigation.
- Represent nested structure using indentation and iconography.

---

## Visual Concept
The explorer should feel like a secure operations console:
- sharp edges with rounded corners
- layered panels and transparent glass-like surfaces
- high contrast labels with cool blue accents
- subtle radial lighting to reinforce depth

## Example Interaction Flow
1. The user opens the app and sees the tree panel and properties panel side by side.
2. Clicking a folder expands it and reveals nested content.
3. Clicking a file selects it and updates the right-hand properties panel.
4. Keyboard navigation moves focus through visible tree rows; arrows expand/collapse folders.
5. Search filters the tree and auto-opens matching folder paths.

---

## Next Step
The next phase is to convert this design system into clickable UI frames, then implement the explorer using Vanilla JS and CSS. If you want, I can also create a lightweight HTML prototype that reflects this design system visually.