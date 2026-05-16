# Architecture

Forensic Workstation is a local-first React/Vite app. It runs entirely in the browser and talks directly to a local Ollama server at `http://localhost:11434/api/generate`.

## Core Pieces

- `src/components/` contains the fake desktop shell, taskbar, desktop icons, and draggable windows.
- `src/windows/` contains the investigation apps.
- `src/services/ollama.js` handles Ollama requests, model selection, generation modes, timeouts, and user-facing error messages.
- `src/services/templateGenerator.js` turns compact AI case data into structured reports, logs, evidence cards, and scene records.
- `src/services/caseStorage.js` persists active cases, notes, progress, and settings in `localStorage`.
- `src/utils/` contains validation, grading, JSON repair, search, and formatting helpers.

## Local-First Design

No cloud API is required. Case generation uses Ollama locally. Generated cases, notes, settings, and progress stay in browser `localStorage`.

## Desktop Model

The UI presents a simulated forensic workstation:

- Desktop icons launch investigation apps.
- Windows are draggable, resizable, minimizable, maximizable, and closable.
- The taskbar tracks open windows.
- Investigation apps read from the frozen active case object.

## Data Safety

The app validates generated cases before saving. If Ollama returns invalid JSON, incomplete data, generic evidence, broken timestamps, or other unusable output, the app falls back to a deterministic local case generator.
