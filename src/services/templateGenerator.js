import { displayText, formatCaseTime, isGenericEvidence } from "../utils/formatters.js";

const fallbackAreas = ["primary scene", "approach corridor", "service entrance", "camera blind spot", "admin office"];

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function text(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function slug(value) {
  return text(value, "record").toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 28);
}

function firstTime(anchor, index) {
  const formatted = formatCaseTime(anchor?.time);
  return formatted === "time unknown" ? `${String(18 + index).padStart(2, "0")}:0${index}` : formatted;
}

function suspectName(suspect, index) {
  return text(suspect?.name, `Person of Interest ${index + 1}`);
}

function primarySuspect(brain) {
  const named = text(brain.hiddenTruth?.responsiblePerson);
  return asArray(brain.suspects).find((suspect) => suspect.name === named) || asArray(brain.suspects)[0] || {};
}

export function validateCaseBrain(brain) {
  const errors = [];
  if (!brain || typeof brain !== "object") errors.push("case brain is missing");
  if (!text(brain?.caseId)) errors.push("caseId is missing");
  if (!text(brain?.title)) errors.push("title is missing");
  if (!brain?.hiddenTruth?.requiredClueChain?.length || brain.hiddenTruth.requiredClueChain.length < 5) errors.push("clue chain is too shallow");
  if (!asArray(brain?.suspects).length) errors.push("suspects are missing");
  if (!asArray(brain?.timelineAnchors).length) errors.push("timeline anchors are missing");
  if (!brain?.sceneLogic || !asArray(brain.sceneLogic.areas).length) errors.push("scene logic is missing");
  if (errors.length) throw new Error(`Invalid case brain: ${errors.join("; ")}`);
}

export function scoreCaseBrain(brain) {
  const suspects = asArray(brain.suspects);
  const contradictionCount = suspects.reduce((sum, suspect) => sum + asArray(suspect.contradictions).length, 0);
  const clueChainDepth = asArray(brain.hiddenTruth?.requiredClueChain).length;
  const redHerringStrength = asArray(brain.redHerrings).length;
  const timelineComplexity = asArray(brain.timelineAnchors).length;
  const suspectBalance = Math.min(10, suspects.length * 2 + contradictionCount);
  const solvabilityScore = Math.min(100, clueChainDepth * 12 + contradictionCount * 5 + timelineComplexity * 4 + redHerringStrength * 3);
  return { clueChainDepth, contradictionCount, redHerringStrength, timelineComplexity, suspectBalance, solvabilityScore };
}

export function generateIntakeReport(brain) {
  return {
    id: "CF-001",
    title: "Intake Report",
    type: "intake report",
    body: `${brain.title} was opened as a ${brain.caseType || "major incident"} review. ${brain.publicBriefing} The file was escalated because the preliminary timeline, scene notes, and witness accounts do not fully align.`
  };
}

export function generateFirstResponderNotes(brain) {
  const area = text(brain.sceneLogic?.areas?.[0], fallbackAreas[0]);
  const evidence = text(brain.sceneLogic?.evidenceLocations?.[0], "trace evidence near the main approach route");
  return {
    id: "CF-002",
    title: "First Responder Notes",
    type: "first responder notes",
    body: `Initial responders secured ${area}. Lighting, access, and bystander movement were documented as possible contamination factors. ${evidence} was photographed before collection. No single scene observation was treated as conclusive.`
  };
}

export function generateChainOfCustody(brain) {
  const seeds = asArray(brain.evidenceSeeds).slice(0, 6);
  const items = seeds.length ? seeds : brain.hiddenTruth.requiredClueChain.map((clue) => ({ label: clue.split(":")[0], relevance: clue }));
  return {
    id: "CF-003",
    title: "Chain of Custody",
    type: "chain-of-custody form",
    body: items.map((item, index) => `EV-${String(index + 1).padStart(3, "0")} ${text(item.label || item.name || item.type, "Evidence item")} sealed, logged, and transferred for review. Relevance note: ${text(item.relevance || item.note, "pending comparison")}.`).join("\n")
  };
}

export function generateEvidenceCards(brain) {
  const seeds = asArray(brain.evidenceSeeds);
  const source = seeds.length ? seeds : asArray(brain.hiddenTruth?.requiredClueChain).map((clue) => ({ label: clue.split(":")[0], category: clue.split(":")[0], relevance: clue }));
  return source.slice(0, 8).map((seed, index) => repairEvidenceItem({
    id: `EV-${String(index + 1).padStart(3, "0")}`,
    name: text(seed.name || seed.label, ""),
    category: text(seed.category || seed.type, "mixed"),
    summary: text(seed.summary || seed.description || seed.relevance || seed.note, ""),
    description: text(seed.description || seed.summary, ""),
    location: text(seed.location || seed.source, ""),
    relatedClue: text(seed.relatedClue || seed.relevance || seed.note, ""),
    relatedFiles: asArray(seed.relatedFiles)
  }, brain, index));
}

function repairEvidenceItem(item, brain, index) {
  if (!isGenericEvidence(item)) {
    return {
      ...item,
      description: text(item.description, item.summary),
      location: text(item.location, displayText(brain.sceneLogic?.evidenceLocations?.[index], "source file")),
      relatedClue: text(item.relatedClue, item.summary),
      relatedFiles: item.relatedFiles?.length ? item.relatedFiles : [`CF-${String(Math.min(index + 1, 6)).padStart(3, "0")}`]
    };
  }

  const clue = asArray(brain.hiddenTruth?.requiredClueChain)[index] || asArray(brain.hiddenTruth?.requiredClueChain)[0] || "timeline inconsistency";
  const location = displayText(brain.sceneLogic?.evidenceLocations?.[index], displayText(brain.sceneLogic?.areas?.[index], "documented scene location"));
  const category = text(item.category, clue.split(":")[0] || "physical");
  const names = [
    "Torn access log printout",
    "Recovered message fragment",
    "Partial camera export note",
    "Scene transfer swab",
    "Edited metadata record",
    "Witness timing annotation",
    "Door latch photograph",
    "Chain-of-custody discrepancy"
  ];
  return {
    id: item.id,
    name: names[index] || `${category} anomaly record`,
    category,
    summary: `Recovered from ${location}. It is relevant because ${clue.replace(/^[^:]+:\s*/, "")}`,
    description: `Specific case artifact recovered from ${location}; requires comparison with timeline anchors and witness statements.`,
    location,
    relatedClue: clue,
    relatedFiles: [`CF-${String(Math.min(index + 1, 6)).padStart(3, "0")}`]
  };
}

export function generateMetadataTable(brain) {
  const seeds = asArray(brain.metadataSeeds);
  const source = seeds.length ? seeds : [
    { file: "scene_export.zip", finding: "Export timestamp does not exactly match the reported collection window." },
    { file: "access_log.csv", finding: "A relevant entry appears after a gap in routine logging." },
    { file: "phone_backup.ab", finding: "Recovered activity contains partial location and message fragments." }
  ];
  return source.slice(0, 6).map((seed, index) => ({
    id: `MD-${String(index + 1).padStart(3, "0")}`,
    file: text(seed.file || seed.name, `${slug(seed.type || "artifact")}.dat`),
    created: formatCaseTime(text(seed.created, firstTime(brain.timelineAnchors?.[index], index))),
    modified: formatCaseTime(text(seed.modified, firstTime(brain.timelineAnchors?.[index + 1], index + 1))),
    device: text(seed.device, "forensic workstation export"),
    finding: text(seed.finding || seed.relevance || seed.note, "Metadata suggests a timing issue that should be compared with witness statements.")
  }));
}

export function generateCCTVLogs(brain) {
  const cameras = asArray(brain.sceneLogic?.cameras).length ? brain.sceneLogic.cameras : ["CAM_01_ENTRY", "CAM_02_CORRIDOR", "CAM_03_SERVICE"];
  const anchors = asArray(brain.timelineAnchors);
  return cameras.slice(0, 4).map((camera, index) => ({
    id: `CCTV-${String(index + 1).padStart(2, "0")}`,
    camera: text(camera.id || camera.name || camera, `CAM_${index + 1}`),
    location: text(camera.location || camera.area, asArray(brain.sceneLogic?.areas)[index] || fallbackAreas[index]),
    events: [
      { time: firstTime(anchors[index], index), text: "Motion detected near monitored zone" },
      { time: firstTime(anchors[index + 1], index + 1), text: "Partial visibility; subject or object cannot be fully identified" },
      { time: firstTime(anchors[index + 2], index + 2), text: "Skipped frames or low-confidence segment logged" }
    ],
    stillNotes: text(camera.visibilityNote || camera.note, "Still-frame review supports timeline comparison but does not independently identify responsibility.")
  }));
}

export function generatePhoneDump(brain) {
  const victim = text(brain.victimName, "Victim device");
  const suspect = primarySuspect(brain);
  const anchors = asArray(brain.timelineAnchors);
  return {
    owner: victim,
    messages: [
      { time: firstTime(anchors[0], 0), from: victim, to: suspectName(suspect, 0), body: `Need to resolve the discrepancy before this becomes formal.` },
      { time: firstTime(anchors[1], 1), from: suspectName(suspect, 0), to: victim, body: `Do not make assumptions from one export.` },
      { time: firstTime(anchors[2], 2), from: victim, to: "Draft", body: `Subject: incident timeline and records requiring review...` }
    ],
    calls: [
      { time: firstTime(anchors[0], 0), direction: "outgoing", contact: "case contact", duration: "00:42" },
      { time: firstTime(anchors[3], 3), direction: "missed", contact: suspectName(suspect, 0), duration: "00:00" }
    ],
    deleted: [{ time: firstTime(anchors[1], 1), fragment: concreteRecoveredFragment(brain) }],
    browserHistory: generateBrowserHistory(brain),
    appActivity: [{ time: firstTime(anchors[2], 2), app: "Location Services", note: "Approximate movement cluster should be compared with scene sightlines." }]
  };
}

function concreteRecoveredFragment(brain) {
  const suspect = suspectName(primarySuspect(brain), 0);
  const clue = asArray(brain.hiddenTruth?.requiredClueChain).find((item) => /log|access|metadata|camera|phone/i.test(item)) || asArray(brain.hiddenTruth?.requiredClueChain)[0] || "before anyone checked the records";
  return `"...you said ${suspect.split(" ")[0]} would handle it before anyone checked the ${clue.match(/log|access|metadata|camera|phone/i)?.[0] || "records"}..."`;
}

export function generateBrowserHistory(brain) {
  return [
    { time: "17:21", url: `${slug(brain.caseType || "case").toLowerCase()} procedure reference` },
    { time: "17:34", url: "local policy archive evidence preservation threshold" },
    { time: "17:49", url: "map route estimate low visibility access point" }
  ];
}

export function generateAccessLogs(brain) {
  return asArray(brain.timelineAnchors).slice(0, 6).map((anchor, index) => ({
    id: `AL-${String(index + 1).padStart(3, "0")}`,
    time: firstTime(anchor, index),
    source: text(anchor.source, "access log"),
    text: text(anchor.event || anchor.text || anchor.description, `Access event near ${displayText(asArray(brain.sceneLogic?.areas)[index], fallbackAreas[index])}`)
  }));
}

export function generateTimelineEvents(brain) {
  const anchors = generateAccessLogs(brain);
  return anchors.length ? anchors.map((item, index) => ({ id: `TL-${String(index + 1).padStart(2, "0")}`, time: item.time, source: item.source, text: item.text })) : [];
}

export function generateLabReportTemplates(brain) {
  const evidence = generateEvidenceCards(brain);
  return [
    {
      id: "LAB-001",
      title: "Pattern and Trace Review",
      findings: `Findings are consistent with ${text(evidence[0]?.summary, "a staged or misread scene condition")}. The observations cannot exclude an alternative sequence, and the sample quality requires comparison with timeline and access records.`
    },
    {
      id: "LAB-002",
      title: "Material Transfer Notes",
      findings: `Recovered traces are probable environmental or contact transfers linked to ${text(evidence[1]?.name, "a relevant item")}. Contamination risk is limited but not zero because scene control began after initial discovery.`
    },
    {
      id: "LAB-003",
      title: "Digital Evidence Handling",
      findings: `Device and export records show partial consistency with the submitted timeline. Insufficient data prevents a single-source conclusion without corroborating metadata and witness comparison.`
    }
  ];
}

function generateTranscriptFromSeed(seed, suspect, brain, index) {
  const contradiction = text(asArray(suspect.contradictions)[0] || seed?.contradiction, "the timeline discrepancy");
  const anchor = text(brain.timelineAnchors?.[index]?.event || brain.timelineAnchors?.[index]?.text, "a relevant event");
  const name = suspectName(suspect, index).toUpperCase();
  return `[21:${String(12 + index * 7).padStart(2, "0")}:08]\nDET. HALE:\nWalk me through your movements around ${firstTime(brain.timelineAnchors?.[index], index)}.\n\n[21:${String(12 + index * 7).padStart(2, "0")}:21]\n${name}:\n${text(seed?.openingAnswer, "I already gave the officer my best recollection. The timing is hard to pin down.")}\n\n[21:${String(13 + index * 7).padStart(2, "0")}:02]\nDET. HALE:\nThe file notes ${anchor}. That does not fit your first account.\n\n[21:${String(13 + index * 7).padStart(2, "0")}:16]\n[Subject pauses]\n\n[21:${String(13 + index * 7).padStart(2, "0")}:25]\n${name}:\n${text(seed?.evasiveAnswer, `I may have been wrong about the exact minute, but that does not mean I caused anything.`)}\n\nINVESTIGATOR NOTE:\nSubject showed tension when confronted with ${contradiction}. This is a contradiction, not a confession.`;
}

export function applyTranscriptSeeds(brain, generatedTranscripts = []) {
  const seeds = asArray(brain.interrogationSeeds);
  return asArray(brain.suspects).slice(0, 4).map((suspect, index) => {
    const generated = generatedTranscripts[index];
    return {
      id: `INT-${slug(suspectName(suspect, index)).slice(0, 10)}`,
      person: suspectName(suspect, index),
      transcript: text(generated?.transcript || generated, generateTranscriptFromSeed(seeds[index], suspect, brain, index))
    };
  });
}

export function hydrateCaseBrain(brain, generatedTranscripts = []) {
  validateCaseBrain(brain);
  const diagnostics = scoreCaseBrain(brain);
  if (diagnostics.solvabilityScore < 55) throw new Error(`Rejected low-quality case brain: solvability ${diagnostics.solvabilityScore}`);
  const evidenceItems = generateEvidenceCards(brain);
  const metadataFindings = generateMetadataTable(brain);
  const timelineEvents = generateTimelineEvents(brain);
  const labReports = generateLabReportTemplates(brain);
  const publicCaseFiles = [
    generateIntakeReport(brain),
    generateFirstResponderNotes(brain),
    generateChainOfCustody(brain),
    {
      id: "CF-004",
      title: "Access Log Summary",
      type: "access log formatting",
      body: generateAccessLogs(brain).map((row) => `${row.time} ${row.source}: ${row.text}`).join("\n")
    },
    {
      id: "CF-005",
      title: "Scene Logic Notes",
      type: "scene logic report",
      body: [
        `Areas: ${asArray(brain.sceneLogic?.areas).map((area) => displayText(area, "area")).join(", ")}`,
        `Blind spots: ${asArray(brain.sceneLogic?.blindSpots).map((spot) => displayText(spot, "blind spot")).join(", ")}`,
        `Routes: ${asArray(brain.sceneLogic?.movementRoutes).map((route) => displayText(route, "movement route")).join(", ")}`
      ].join("\n")
    },
    {
      id: "CF-006",
      title: "Investigator Working Notes",
      type: "investigator notes",
      body: `The case should be solved by comparing lab uncertainty, timeline anchors, digital metadata, witness contradictions, and motive. Red herrings logged: ${asArray(brain.redHerrings).join("; ")}`
    }
  ];

  return {
    caseId: brain.caseId,
    title: brain.title,
    difficulty: brain.difficulty,
    caseType: brain.caseType,
    publicBriefing: brain.publicBriefing,
    hiddenTruth: brain.hiddenTruth,
    suspects: asArray(brain.suspects).map((suspect, index) => ({
      id: text(suspect.id, `S-${String(index + 1).padStart(2, "0")}`),
      name: suspectName(suspect, index),
      relation: text(suspect.relation, "case associate"),
      background: text(suspect.background, "Background pending."),
      possibleMotive: text(suspect.possibleMotive || suspect.motive, "Possible motive requires comparison with case records."),
      alibi: text(suspect.alibi, "Alibi incomplete."),
      contradictions: asArray(suspect.contradictions),
      linkedEvidence: asArray(suspect.linkedEvidence).length ? suspect.linkedEvidence : evidenceItems.slice(0, 3).map((item) => item.id),
      investigatorNotes: text(suspect.investigatorNotes || suspect.personality, "Interview behavior should be weighed against physical and digital evidence.")
    })),
    sceneLogic: brain.sceneLogic,
    timelineEvents,
    evidenceItems,
    interrogations: applyTranscriptSeeds(brain, generatedTranscripts),
    phoneDump: generatePhoneDump(brain),
    cctvLogs: generateCCTVLogs(brain),
    labReports,
    metadataFindings,
    publicCaseFiles,
    gradingRubric: { coreTheory: 25, responsiblePerson: 20, motive: 15, timeline: 15, evidenceQuality: 15, contradictions: 5, redHerrings: 5 },
    solutionSummary: `${brain.hiddenTruth.whatReallyHappened} Motive: ${brain.hiddenTruth.motive}`,
    diagnostics,
    generationArchitecture: "case-brain-plus-templates"
  };
}

export function needsTemplateHydration(caseFile) {
  const files = asArray(caseFile?.publicCaseFiles);
  return Boolean(caseFile?.hiddenTruth && caseFile?.suspects && (!files.length || files.some((file) => !text(file.title) || !text(file.body))));
}

export function normalizeCaseFile(caseFile) {
  const hasGenericEvidence = asArray(caseFile?.evidenceItems).some(isGenericEvidence);
  const hasBrokenTimes = asArray(caseFile?.timelineEvents).some((event) => String(event.time || "").trim().endsWith("-"));
  const hasVaguePhone = asArray(caseFile?.phoneDump?.deleted).some((item) => /fragment references an argument/i.test(item.fragment || ""));
  const hasParagraphTranscript = asArray(caseFile?.interrogations).some((item) => String(item.transcript || "").length > 180 && !String(item.transcript || "").includes("\n"));
  if (!needsTemplateHydration(caseFile) && !hasGenericEvidence && !hasBrokenTimes && !hasVaguePhone && !hasParagraphTranscript) return caseFile;
  const brain = {
    ...caseFile,
    sceneLogic: caseFile.sceneLogic || {
      areas: fallbackAreas,
      doors: [{ id: "D-01", opensToward: "corridor", visibilityNote: "partially visible from camera angle", noiseNote: "audible from adjacent work zone" }],
      cameras: asArray(caseFile.cctvLogs).map((log) => ({ id: log.camera, location: log.location })),
      blindSpots: ["service corridor turn"],
      movementRoutes: ["main approach", "service exit"],
      evidenceLocations: asArray(caseFile.evidenceItems).map((item) => item.name)
    },
    timelineAnchors: asArray(caseFile.timelineEvents).map((event) => ({ time: event.time, source: event.source, event: event.text })),
    evidenceSeeds: asArray(caseFile.evidenceItems).map((item) => ({ name: item.name, category: item.category, summary: item.summary })),
    metadataSeeds: asArray(caseFile.metadataFindings),
    redHerrings: asArray(caseFile.redHerrings)
  };
  return hydrateCaseBrain(brain, asArray(caseFile.interrogations).map((item) => item.transcript));
}
