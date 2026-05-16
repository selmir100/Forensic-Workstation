export const STORAGE_KEYS = {
  activeCase: "fw_active_case",
  savedCases: "fw_saved_cases",
  notes: "fw_notes",
  progress: "fw_progress",
  settings: "fw_settings"
};

const defaults = {
  model: "mistral-nemo",
  difficulty: "moderate",
  caseTypePreference: "any",
  realismLevel: "high",
  generationMode: "BALANCED",
  theme: "dark",
  sound: false,
  showDiagnostics: false
};

const defaultNotes = { text: "", pinnedEvidence: [], contradictions: [], theoryDraft: "" };
const defaultProgress = { tags: {}, userTimeline: [], submittedTheory: null, result: null };

function objectOrFallback(value, fallback) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : fallback;
}

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    localStorage.removeItem(key);
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or browser privacy settings should not crash the workstation.
  }
}

export function getActiveCase() {
  return readJson(STORAGE_KEYS.activeCase, null);
}

export function saveActiveCase(caseFile) {
  writeJson(STORAGE_KEYS.activeCase, caseFile);
  const saved = getSavedCases();
  const withoutDuplicate = saved.filter((item) => item.caseId !== caseFile.caseId);
  writeJson(STORAGE_KEYS.savedCases, [
    { caseId: caseFile.caseId, title: caseFile.title, createdAt: new Date().toISOString(), caseFile },
    ...withoutDuplicate
  ]);
}

export function getSavedCases() {
  const saved = readJson(STORAGE_KEYS.savedCases, []);
  return Array.isArray(saved) ? saved : [];
}

export function getNotes() {
  return { ...defaultNotes, ...objectOrFallback(readJson(STORAGE_KEYS.notes, defaultNotes), defaultNotes) };
}

export function saveNotes(notes) {
  writeJson(STORAGE_KEYS.notes, notes);
}

export function getProgress() {
  const progress = objectOrFallback(readJson(STORAGE_KEYS.progress, defaultProgress), defaultProgress);
  return {
    ...defaultProgress,
    ...progress,
    tags: objectOrFallback(progress.tags, {}),
    userTimeline: Array.isArray(progress.userTimeline) ? progress.userTimeline : []
  };
}

export function saveProgress(progress) {
  writeJson(STORAGE_KEYS.progress, progress);
}

export function getSettings() {
  return { ...defaults, ...objectOrFallback(readJson(STORAGE_KEYS.settings, {}), {}) };
}

export function saveSettings(settings) {
  writeJson(STORAGE_KEYS.settings, { ...defaults, ...settings });
}

export function resetAllData() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}
