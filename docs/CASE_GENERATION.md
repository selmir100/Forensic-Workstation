# Case Generation

Forensic Workstation uses a two-stage generation approach designed to reduce slow, brittle AI output.

## Stage 1: Case Brain

Ollama generates a compact case brain:

- Case ID, title, type, difficulty, and public briefing
- Hidden truth
- Suspects
- Motives
- Contradictions
- Scene logic
- Timeline anchors
- Evidence seeds
- Metadata seeds
- Interrogation seeds
- Red herrings

The model does not generate every formatted file from scratch.

## Stage 2: Deterministic Templates

The app transforms the case brain into structured investigation material:

- Intake report
- First responder notes
- Chain of custody
- Evidence cards
- Metadata findings
- CCTV logs
- Phone dump records
- Browser history
- Access logs
- Timeline events
- Lab report wrappers
- Scene map sections

This keeps the AI focused on reasoning and human inconsistency while code handles repetitive formatting.

## Generation Modes

- `FAST`: minimal AI work and template transcripts.
- `BALANCED`: recommended default with focused transcript generation.
- `FULL AI`: richer transcript/detail generation, slower and experimental.

## Validation

Before saving, the app checks for:

- Missing required sections
- Broken JSON
- Generic evidence
- Broken timestamps
- Vague phone fragments
- Empty public files
- Missing clue chain
- Duplicate IDs
- Incomplete scene logic

Invalid output is rejected or repaired through deterministic templates. If the case still fails validation, the fallback generator is used.
