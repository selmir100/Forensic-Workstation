# Forensic Workstation

A local-first AI forensic investigation simulator powered by Ollama.

![Forensic Workstation desktop overview](./screenshots/desktop-overview.png)

Forensic Workstation is an experimental local investigation simulator that turns your browser into a forensic desktop environment. Generate a case with a local Ollama model, review evidence across specialized workstation apps, build a theory, and submit it for grading.

This is a beta/MVP release: serious enough to try, still early enough that model output and case consistency will continue to improve.

## Features

- AI-generated investigations
- Forensic workstation desktop UI
- Interrogation archives
- Evidence locker
- Scene maps
- Timeline builder
- Phone dump analysis
- Metadata analysis
- Theory submission and grading
- Local Ollama support
- Multiple model support

## Screenshots

### Scene Map

![Scene map window](./screenshots/scene-map.png)

Spatial case review with areas, cameras, doors, access notes, blind spots, and related timeline events.

### Interrogation Archive

![Interrogation archive window](./screenshots/interrogation-archive.png)

Structured transcript review with speaker labels, timestamps, pauses, and investigator notes.

### Phone Dump Viewer

![Phone dump viewer window](./screenshots/phone-dump-viewer.png)

Messages, calls, recovered fragments, browser activity, and app activity from a simulated device dump.

### Evidence Locker

![Evidence locker window](./screenshots/evidence-locker.png)

Case-specific evidence records linked to locations, source files, and clue chains.

## Quick Start

1. Install [Node.js](https://nodejs.org/).
2. Install dependencies:

```bash
npm install
```

3. Install [Ollama](https://ollama.com/).
4. Pull the recommended model:

```bash
ollama pull mistral-nemo
```

5. Start Ollama:

```bash
ollama serve
```

6. Run the app:

```bash
npm run dev
```

7. Open the local Vite URL, usually:

```text
http://localhost:5173
```

Then open **Settings**, choose a model and generation mode, and click **Generate New Case**.

## Supported Models

- `mistral-nemo` — recommended default
- `llama3.1` — balanced alternative
- `qwen3:14b` — advanced, slower on consumer hardware
- `qwen3:32b` — experimental, very slow on consumer hardware

## How Case Generation Works

The app uses a local-first generation pipeline:

1. Ollama generates a compact “case brain” containing the hidden truth, suspects, motives, contradictions, scene logic, clue chains, red herrings, and key timeline anchors.
2. The app deterministically generates structured case files, evidence cards, CCTV logs, phone dump records, metadata, lab report wrappers, and scene-map sections from that case brain.
3. The final case is saved in `localStorage` and remains frozen during the investigation.

If Ollama is unavailable or returns invalid output, the app falls back to a local template case generator.

## Beta Disclaimer

This is a beta release.

- Generation may occasionally fail.
- Local AI quality varies by model and hardware.
- Cases may still contain inconsistencies.
- Larger models can be slow or fail if your machine does not have enough RAM/VRAM.
- The grading system is heuristic and will continue to improve.

## Roadmap

- Better scene logic
- Smarter transcripts
- Improved evidence linking
- Advanced spatial reasoning
- Generated blueprints
- Multiplayer investigator mode
- Save/export cases

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Case Generation](./docs/CASE_GENERATION.md)
- [Changelog](./CHANGELOG.md)

## License

MIT. See [LICENSE](./LICENSE).
