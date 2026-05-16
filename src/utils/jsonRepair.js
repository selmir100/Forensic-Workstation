export function extractJson(text) {
  if (!text) throw new Error("Empty Ollama response");
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first === -1 || last === -1 || last <= first) throw new Error("No JSON object found");
  return trimmed.slice(first, last + 1);
}

export function parseJsonObject(text) {
  return JSON.parse(extractJson(text));
}

export function parseCaseJson(text) {
  const parsed = JSON.parse(extractJson(text));
  const required = [
    "caseId",
    "title",
    "hiddenTruth",
    "publicCaseFiles",
    "suspects",
    "timelineEvents",
    "evidenceItems",
    "interrogations",
    "phoneDump",
    "cctvLogs",
    "labReports",
    "metadataFindings",
    "gradingRubric",
    "solutionSummary"
  ];
  const missing = required.filter((key) => !(key in parsed));
  if (missing.length) throw new Error(`Case JSON missing: ${missing.join(", ")}`);
  return parsed;
}

export function parseCaseBrainJson(text) {
  const parsed = JSON.parse(extractJson(text));
  const required = [
    "caseId",
    "title",
    "caseType",
    "difficulty",
    "publicBriefing",
    "hiddenTruth",
    "suspects",
    "sceneLogic",
    "timelineAnchors",
    "evidenceSeeds",
    "metadataSeeds",
    "interrogationSeeds",
    "redHerrings"
  ];
  const missing = required.filter((key) => !(key in parsed));
  if (missing.length) throw new Error(`Case brain JSON missing: ${missing.join(", ")}`);
  return parsed;
}
