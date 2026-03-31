# Moody — Teleprompter App Spec

## Overview
A floating teleprompter web app inspired by Moody (moody.mjarosz.com). The user pastes a script, and it scrolls automatically at a configurable pace so they can maintain eye contact with the camera while speaking.

---

## Visual Design
- **Theme**: Dark/near-black background (`#0a0a0a`) with a subtle blue-purple radial glow behind the teleprompter window
- **Teleprompter window**: Rounded dark card (`#111111`), centered on screen, semi-transparent with a slight blur backdrop
- **Font**: Monospace (e.g. `DM Mono` or `Courier New`) for the script text — large, readable, white
- **UI controls**: Minimal, tucked below or outside the teleprompter window. Clean sans-serif labels.
- **Active line highlight**: The current line being read should be subtly highlighted (e.g. slightly brighter white or a soft glow underline)

---

## Core Features

### 1. Script Input
- A full-screen textarea (editor mode) where the user pastes or types their script
- "Start" button transitions to teleprompter mode

### 2. Teleprompter Mode
- Script scrolls upward automatically
- **Active line** is visually highlighted near the center/upper-third of the window
- Text above the active line fades out (lower opacity)
- Text below is full opacity

### 3. Speed Control
- Default speed: moderate (adjustable)
- **Keyboard controls**:
  - `↑` / `↓` arrows: increase / decrease scroll speed
  - `Space`: pause / resume
  - `R`: restart from beginning
- On-screen speed indicator (e.g. "1.0x", "1.5x")

### 4. Font Size Control
- `+` / `-` buttons (or keyboard shortcuts `[` and `]`) to resize text
- Range: 16px – 64px, default 32px

### 5. Window/Panel Resize
- The teleprompter window should be resizable (drag edges or explicit width/height controls)
- Should support a narrow vertical layout (to sit beside a webcam feed)

### 6. Mirror Mode (optional stretch)
- Toggle to horizontally flip the text (for use with a physical teleprompter mirror rig)

---

## States

| State | Description |
|-------|-------------|
| **Edit** | User sees textarea + settings. "Start" button visible. |
| **Playing** | Teleprompter scrolling. Controls visible on hover or always shown. |
| **Paused** | Scroll stopped. Visual indicator shown (e.g. "PAUSED" badge). |
| **Done** | Script ends. "Restart" button shown. |

---

## Controls UI (always visible or on hover)
- ⏸ / ▶ Play/Pause button
- 🔁 Restart button
- Speed: `− 1.0x +`
- Font size: `A− A+`
- ✏️ Edit Script button (returns to edit mode)

---

## Tech Stack Suggestions
- Plain HTML/CSS/JS (single file) — easiest to deploy anywhere
- OR React + Tailwind if Ralph prefers component-based
- No backend needed — fully client-side
- Optional: `localStorage` to persist the last script

---

## Stretch Goals
- Auto-scroll speed synced to speech (via Web Speech API or mic input volume)
- Invisible to screen share (not possible in browser — native macOS only)
- Export script as `.txt`
- Multiple saved scripts