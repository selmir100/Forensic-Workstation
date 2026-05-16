import { parseCaseBrainJson, parseJsonObject } from "../utils/jsonRepair.js";
import { hydrateCaseBrain } from "./templateGenerator.js";

const endpoint = "http://localhost:11434/api/generate";
const brainTimeoutMs = 180000;
const transcriptTimeoutMs = 90000;

export const models = ["mistral-nemo", "llama3.1", "qwen3:14b", "qwen3:32b"];
export const generationModes = ["FAST", "BALANCED", "FULL AI"];

export function describeOllamaError(error) {
  const message = String(error?.message || error || "");
  if (message.includes("Failed to fetch") || message.includes("NetworkError")) return "Ollama is not running or is not reachable at localhost:11434.";
  if (message.includes("timed out")) return message;
  if (message.includes("model") && message.includes("not found")) return "Model not found. Pull it with Ollama or select another model.";
  if (message.includes("JSON") || message.includes("No JSON")) return "Model returned invalid JSON.";
  if (message.includes("Generation failed validation")) return message;
  if (message.includes("Ollama responded 500")) return "Ollama model runner failed. Try FAST mode, a smaller model, or restart Ollama.";
  return message.slice(0, 220) || "Ollama generation failed.";
}

function modelHint(model) {
  if (model?.startsWith("qwen3")) return "/no_think\n";
  return "";
}

function modeLimits(mode) {
  if (mode === "FAST") return { suspects: 3, anchors: 6, evidence: 5, metadata: 4, redHerrings: 2, transcriptWords: 180 };
  if (mode === "FULL AI") return { suspects: 4, anchors: 9, evidence: 8, metadata: 6, redHerrings: 4, transcriptWords: 420 };
  return { suspects: 4, anchors: 7, evidence: 6, metadata: 5, redHerrings: 3, transcriptWords: 280 };
}

function buildBrainPrompt(settings) {
  const limits = modeLimits(settings.generationMode);
  return `${modelHint(settings.model)}Return valid JSON only. Generate a compact forensic CASE BRAIN, not complete formatted reports.

Schema:
{
  "caseId": "",
  "title": "",
  "caseType": "",
  "difficulty": "",
  "publicBriefing": "",
  "hiddenTruth": {
    "whatReallyHappened": "",
    "responsiblePerson": "",
    "motive": "",
    "trueTimeline": [],
    "requiredClueChain": []
  },
  "suspects": [],
  "sceneLogic": {
    "areas": [],
    "doors": [{ "id": "", "opensToward": "", "visibilityNote": "", "noiseNote": "" }],
    "cameras": [],
    "blindSpots": [],
    "movementRoutes": [],
    "evidenceLocations": []
  },
  "timelineAnchors": [],
  "evidenceSeeds": [],
  "metadataSeeds": [],
  "interrogationSeeds": [],
  "redHerrings": []
}

Settings:
- difficulty: ${settings.difficulty}
- case type preference: ${settings.caseTypePreference}
- realism level: ${settings.realismLevel}
- generation mode: ${settings.generationMode}

Limits:
- suspects: ${limits.suspects}
- timeline anchors: ${limits.anchors}
- evidence seeds: ${limits.evidence}
- metadata seeds: ${limits.metadata}
- red herrings: ${limits.redHerrings}

Rules:
- Do not write formatted reports, phone dumps, CCTV wrappers, metadata tables, or evidence cards.
- The code will generate those from your seeds.
- Include enough scene logic for sightlines, blind spots, door direction, visibility, movement timing, noise zones, and lighting conditions.
- The solution must require at least 5 clues across lab/forensic, timeline, digital evidence, interrogation contradiction, and motive/background.
- No confession, no magical DNA answer, no single clue solution.
- Keep it grounded, messy, internally consistent, and solvable.`;
}

function buildTranscriptPrompt(settings, brain, suspect, index) {
  const limits = modeLimits(settings.generationMode);
  return `${modelHint(settings.model)}Return valid JSON only:
{ "transcript": "" }

Write one existing interrogation transcript, about ${limits.transcriptWords} words.
Case: ${brain.title}
Public briefing: ${brain.publicBriefing}
True event summary for consistency only: ${brain.hiddenTruth.whatReallyHappened}
Suspect: ${suspect.name}
Relation/background: ${suspect.relation || ""} ${suspect.background || ""}
Alibi: ${suspect.alibi || ""}
Contradictions to surface subtly: ${(suspect.contradictions || []).join("; ")}
Relevant timeline anchors: ${(brain.timelineAnchors || []).map((item) => `${item.time || ""} ${item.event || item.text || item.description || ""}`).join(" | ")}

Transcript requirements:
- timestamps
- detective questions
- suspect answers
- pauses or emotional reactions
- evasive answers
- one contradiction
- investigator note
- no confession
- no direct reveal
- transcript string only inside JSON.`;
}

async function postOllama({ model, prompt, timeoutMs, useStructuredJson, numPredict }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        ...(useStructuredJson ? { format: "json" } : {}),
        options: {
          temperature: 0.55,
          num_ctx: 8192,
          num_predict: numPredict
        }
      })
    });
  } catch (error) {
    if (error.name === "AbortError") throw new Error(`Ollama generation timed out after ${Math.round(timeoutMs / 1000)} seconds`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Ollama responded ${response.status}${body ? `: ${body}` : ""}`);
  }
  const data = await response.json();
  return data.response;
}

async function generateBrain(settings, onStage) {
  onStage?.("Stage 1/3: generating compact case brain");
  try {
    const response = await postOllama({
      model: settings.model,
      prompt: buildBrainPrompt(settings),
      timeoutMs: brainTimeoutMs,
      useStructuredJson: true,
      numPredict: settings.generationMode === "FULL AI" ? 3200 : 2400
    });
    return parseCaseBrainJson(response);
  } catch (structuredError) {
    if (structuredError.message.includes("timed out")) throw structuredError;
    const response = await postOllama({
      model: settings.model,
      prompt: buildBrainPrompt(settings),
      timeoutMs: brainTimeoutMs,
      useStructuredJson: false,
      numPredict: settings.generationMode === "FULL AI" ? 3200 : 2400
    });
    return parseCaseBrainJson(response);
  }
}

async function generateTranscripts(settings, brain, onStage) {
  if (settings.generationMode === "FAST") {
    onStage?.("Stage 2/3: using fast template transcripts");
    return [];
  }
  onStage?.("Stage 2/3: generating focused interrogation transcripts");
  const suspects = (brain.suspects || []).slice(0, settings.generationMode === "FULL AI" ? 4 : 3);
  const jobs = suspects.map(async (suspect, index) => {
    try {
      const response = await postOllama({
        model: settings.model,
        prompt: buildTranscriptPrompt(settings, brain, suspect, index),
        timeoutMs: transcriptTimeoutMs,
        useStructuredJson: true,
        numPredict: settings.generationMode === "FULL AI" ? 900 : 650
      });
      return parseJsonObject(response);
    } catch {
      return null;
    }
  });
  return Promise.all(jobs);
}

export async function generateCaseWithOllama(settings, onStage) {
  const brain = await generateBrain(settings, onStage);
  const transcripts = await generateTranscripts(settings, brain, onStage);
  onStage?.("Stage 3/3: building reports, logs, metadata, and evidence files");
  return hydrateCaseBrain(brain, transcripts);
}
