function includesAny(text, terms) {
  const normalized = String(text || "").toLowerCase();
  return terms.filter(Boolean).some((term) => normalized.includes(String(term).toLowerCase()));
}

export function gradeTheory(caseFile, submission) {
  const combined = [
    submission.whatHappened,
    submission.responsiblePerson,
    submission.motive,
    submission.timeline,
    submission.keyEvidence,
    submission.redHerrings
  ].join(" ");

  const truth = caseFile?.hiddenTruth || {};
  const clueChain = Array.isArray(truth.requiredClueChain) ? truth.requiredClueChain : [];
  let score = 0;
  const correct = [];
  const missed = [];

  if (!combined.trim()) {
    return {
      score: 0,
      outcome: "inconclusive",
      correct: [],
      missed: ["No theory text was submitted."],
      solutionSummary: caseFile?.solutionSummary || "No official solution is available.",
      keyClueChain: clueChain,
      redHerringsExplained: "No red-herring analysis was submitted."
    };
  }

  const caseTerms = [
    ...String(truth.whatReallyHappened || "").split(/[\s:,.]+/).filter((word) => word.length > 6).slice(0, 8),
    "staged",
    "cover",
    "falsified",
    "safety",
    "accident"
  ];

  if (includesAny(submission.whatHappened, caseTerms)) {
    score += 22;
    correct.push("Core theory recognizes a staged workplace incident or safety-record coverup.");
  } else {
    missed.push("The core theory should explain why the accident scene was staged.");
  }

  const responsibleParts = String(truth.responsiblePerson || "").split(/\s+/).filter((word) => word.length > 2);
  if (includesAny(submission.responsiblePerson, [truth.responsiblePerson, ...responsibleParts])) {
    score += 20;
    correct.push("Responsible person identified.");
  } else {
    missed.push(`Responsible person: ${truth.responsiblePerson || "not identified in the case file"}.`);
  }

  const motiveTerms = String(truth.motive || "").split(/[\s:,.]+/).filter((word) => word.length > 5);
  if (includesAny(submission.motive, [...motiveTerms, "motive", "pressure", "money", "liability", "records"])) {
    score += 14;
    correct.push("Motive is tied to exposure of safety or retrofit records.");
  } else {
    missed.push("Motive should connect to audit pressure and falsified safety records.");
  }

  const timelineTerms = (caseFile?.timelineEvents || []).flatMap((event) => [event.time, event.source]).filter(Boolean);
  if (includesAny(submission.timeline, timelineTerms)) {
    score += 14;
    correct.push("Timeline uses several key event anchors.");
  } else {
    missed.push("Timeline should anchor the access override, van sighting, phone movement, interlock disable, and emergency call.");
  }

  const clueHits = clueChain.filter((clue) => includesAny(combined, clue.split(/[\s:,.]+/).filter((word) => word.length > 5)));
  score += Math.min(20, clueHits.length * 4);
  if (clueHits.length >= 5) {
    correct.push("Evidence chain connects at least five cross-category clues.");
  } else {
    missed.push("Use more cross-category evidence from lab, timeline, digital, interrogation, and motive/background.");
  }

  if (includesAny(submission.redHerrings, ["maya", "chen", "oskar", "lind", "helmet", "deleted"])) {
    score += 10;
    correct.push("Red herrings or misleading evidence were addressed.");
  } else {
    missed.push("Discuss why weaker suspect leads or misleading artifacts should not drive the conclusion.");
  }

  const capped = Math.min(100, score);
  let outcome = "failed investigation";
  if (capped >= 85) outcome = "fully solved";
  else if (capped >= 70) outcome = "mostly solved";
  else if (capped >= 55) outcome = "correct theory but incomplete support";
  else if (capped >= 35) outcome = "wrong suspect but useful reasoning";
  else if (capped >= 20) outcome = "inconclusive";

  return {
    score: capped,
    outcome,
    correct,
    missed,
    solutionSummary: caseFile?.solutionSummary || "No official solution is available.",
    keyClueChain: clueChain,
    redHerringsExplained:
      "Maya Chen's deleted message reflects panic over tone and procedure. Oskar Lind concealed a van sighting because he feared involvement. Helmet and camera corruption are relevant but insufficient without the access, metadata, and injury-pattern chain."
  };
}
