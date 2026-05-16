import { formatCaseTime, isGenericEvidence } from "./formatters.js";

function arr(value) {
  return Array.isArray(value) ? value : [];
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function duplicateIds(items) {
  const seen = new Set();
  const duplicates = new Set();
  arr(items).forEach((item) => {
    if (!item?.id) return;
    if (seen.has(item.id)) duplicates.add(item.id);
    seen.add(item.id);
  });
  return [...duplicates];
}

function orderedTimeline(timelineEvents) {
  const minutes = arr(timelineEvents)
    .map((event) => event?.time)
    .filter((time) => /^\d{2}:\d{2}$/.test(time))
    .map((time) => {
      const [hours, mins] = time.split(":").map(Number);
      return hours * 60 + mins;
    });
  return minutes.every((value, index) => index === 0 || value >= minutes[index - 1]);
}

export function validateFullCase(caseFile) {
  const warnings = [];
  const errors = [];

  const requiredText = ["caseId", "title", "difficulty", "caseType", "publicBriefing", "solutionSummary"];
  requiredText.forEach((field) => {
    if (!hasText(caseFile?.[field])) errors.push(`${field} is missing`);
  });

  if (!caseFile?.hiddenTruth || typeof caseFile.hiddenTruth !== "object") errors.push("hiddenTruth is missing");
  if (!hasText(caseFile?.hiddenTruth?.whatReallyHappened)) errors.push("hiddenTruth.whatReallyHappened is missing");
  if (!hasText(caseFile?.hiddenTruth?.responsiblePerson)) errors.push("hiddenTruth.responsiblePerson is missing");
  if (!hasText(caseFile?.hiddenTruth?.motive)) errors.push("hiddenTruth.motive is missing");
  if (arr(caseFile?.hiddenTruth?.requiredClueChain).length < 5) errors.push("required clue chain has fewer than 5 clues");
  const suspectNames = arr(caseFile?.suspects).map((suspect) => String(suspect?.name || "").toLowerCase()).filter(Boolean);
  const responsibleName = String(caseFile?.hiddenTruth?.responsiblePerson || "").toLowerCase();
  if (responsibleName && suspectNames.length && !suspectNames.some((name) => name === responsibleName || responsibleName.includes(name) || name.includes(responsibleName))) {
    warnings.push("responsible person is not clearly present in suspect list");
  }

  const requiredArrays = [
    ["suspects", caseFile?.suspects],
    ["timelineEvents", caseFile?.timelineEvents],
    ["evidenceItems", caseFile?.evidenceItems],
    ["publicCaseFiles", caseFile?.publicCaseFiles],
    ["interrogations", caseFile?.interrogations],
    ["cctvLogs", caseFile?.cctvLogs],
    ["labReports", caseFile?.labReports],
    ["metadataFindings", caseFile?.metadataFindings]
  ];
  requiredArrays.forEach(([name, value]) => {
    if (!arr(value).length) errors.push(`${name} is empty`);
  });

  arr(caseFile?.evidenceItems).forEach((item) => {
    if (isGenericEvidence(item)) errors.push(`generic evidence item ${item?.id || "unknown"}`);
    if (!hasText(item?.location)) warnings.push(`evidence ${item?.id || "unknown"} is missing location/source`);
    if (!hasText(item?.relatedClue)) warnings.push(`evidence ${item?.id || "unknown"} is missing relatedClue`);
  });

  arr(caseFile?.timelineEvents).forEach((event) => {
    if (formatCaseTime(event?.time) === "time unknown") errors.push(`timeline event ${event?.id || "unknown"} has invalid timestamp`);
  });

  arr(caseFile?.phoneDump?.deleted).forEach((item) => {
    if (/fragment references an argument/i.test(item?.fragment || "")) errors.push("phone dump contains vague recovered fragment filler");
  });

  arr(caseFile?.interrogations).forEach((item) => {
    const transcript = String(item?.transcript || "");
    if (transcript.length > 180 && !transcript.includes("\n") && !transcript.includes("[") && /Detective|DET\.|Investigator/i.test(transcript)) {
      warnings.push(`interrogation ${item?.id || "unknown"} appears to be a paragraph blob`);
    }
  });

  if (!caseFile?.sceneLogic && !caseFile?.sceneMap) errors.push("sceneLogic or sceneMap is missing");
  if (!caseFile?.phoneDump || typeof caseFile.phoneDump !== "object") errors.push("phoneDump is missing");
  if (!caseFile?.gradingRubric || typeof caseFile.gradingRubric !== "object") errors.push("gradingRubric is missing");

  arr(caseFile?.publicCaseFiles).forEach((file) => {
    if (!hasText(file?.title) || !hasText(file?.body)) errors.push(`public case file ${file?.id || "unknown"} is blank`);
  });

  const evidenceIds = new Set(arr(caseFile?.evidenceItems).map((item) => item.id).filter(Boolean));
  arr(caseFile?.suspects).forEach((suspect) => {
    arr(suspect?.linkedEvidence).forEach((id) => {
      if (!evidenceIds.has(id)) warnings.push(`${suspect?.name || "suspect"} references undefined evidence ${id}`);
    });
  });

  [
    ["evidence", caseFile?.evidenceItems],
    ["timeline", caseFile?.timelineEvents],
    ["case file", caseFile?.publicCaseFiles],
    ["interrogation", caseFile?.interrogations],
    ["metadata", caseFile?.metadataFindings],
    ["lab report", caseFile?.labReports]
  ].forEach(([label, items]) => {
    const duplicates = duplicateIds(items);
    duplicates.forEach((id) => errors.push(`duplicate ${label} id ${id}`));
  });

  if (!orderedTimeline(caseFile?.timelineEvents)) warnings.push("timeline events are not in chronological order");

  const quality = caseFile?.diagnostics || {};
  if (quality.solvabilityScore && quality.solvabilityScore < 55) warnings.push("case solvability score is low");

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    counts: {
      evidence: arr(caseFile?.evidenceItems).length,
      timeline: arr(caseFile?.timelineEvents).length,
      interrogations: arr(caseFile?.interrogations).length,
      labs: arr(caseFile?.labReports).length,
      metadata: arr(caseFile?.metadataFindings).length,
      publicFiles: arr(caseFile?.publicCaseFiles).length
    },
    objectSize: JSON.stringify(caseFile || {}).length
  };
}
