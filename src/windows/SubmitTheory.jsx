import { Send, ShieldAlert } from "lucide-react";
import React from "react";
import { useState } from "react";
import { gradeTheory } from "../utils/grading.js";

const initial = {
  whatHappened: "",
  responsiblePerson: "",
  motive: "",
  timeline: "",
  keyEvidence: "",
  redHerrings: "",
  confidence: "medium"
};

function displayValue(value) {
  if (typeof value === "string") return value;
  if (value == null) return "No data available.";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export default function SubmitTheory({ caseFile, progress, onProgress }) {
  const safeProgress = progress && typeof progress === "object" ? progress : {};
  const [form, setForm] = useState(safeProgress.submittedTheory || initial);
  const result = safeProgress.result;
  const correct = Array.isArray(result?.correct) ? result.correct : [];
  const missed = Array.isArray(result?.missed) ? result.missed : [];
  const keyClueChain = Array.isArray(result?.keyClueChain) ? result.keyClueChain : [];

  function update(field, value) {
    setForm({ ...form, [field]: value });
  }

  function submit() {
    const graded = gradeTheory(caseFile, form);
    onProgress({ ...safeProgress, submittedTheory: form, result: graded });
  }

  if (!caseFile) {
    return <div className="empty-state"><ShieldAlert size={40} /><h2>No active case</h2></div>;
  }

  return (
    <div className="pane-grid two">
      <section className="panel submit-form">
        <h2>Submit Theory</h2>
        <label>What really happened?<textarea value={form.whatHappened} onChange={(event) => update("whatHappened", event.target.value)} /></label>
        <label>Who was responsible, if anyone?<input value={form.responsiblePerson} onChange={(event) => update("responsiblePerson", event.target.value)} /></label>
        <label>Motive<textarea value={form.motive} onChange={(event) => update("motive", event.target.value)} /></label>
        <label>Timeline<textarea value={form.timeline} onChange={(event) => update("timeline", event.target.value)} /></label>
        <label>Key evidence used<textarea value={form.keyEvidence} onChange={(event) => update("keyEvidence", event.target.value)} /></label>
        <label>Misleading evidence / red herrings<textarea value={form.redHerrings} onChange={(event) => update("redHerrings", event.target.value)} /></label>
        <label>Confidence level<select value={form.confidence} onChange={(event) => update("confidence", event.target.value)}><option>low</option><option>medium</option><option>high</option></select></label>
        <button className="primary" onClick={submit}><Send size={16} /> Submit for Review</button>
      </section>
      <section className="panel result-panel">
        <h2>Official Review</h2>
        {!result ? (
          <p className="briefing">Hidden solution material remains sealed until a theory is submitted.</p>
        ) : (
          <>
            <div className="score">{Number.isFinite(result.score) ? result.score : 0}<span>/100</span></div>
            <h3>{result.outcome || "review complete"}</h3>
            <h4>Correct</h4>
            <ul>{correct.length ? correct.map((item, index) => <li key={`${displayValue(item)}-${index}`}>{displayValue(item)}</li>) : <li>No correct elements identified.</li>}</ul>
            <h4>Missed</h4>
            <ul>{missed.length ? missed.map((item, index) => <li key={`${displayValue(item)}-${index}`}>{displayValue(item)}</li>) : <li>No missed elements recorded.</li>}</ul>
            <h4>Official Summary</h4>
            <p>{result.solutionSummary || "No official summary available."}</p>
            <h4>Key Clue Chain</h4>
            <ul>{keyClueChain.length ? keyClueChain.map((item, index) => <li key={`${displayValue(item)}-${index}`}>{displayValue(item)}</li>) : <li>No clue chain available.</li>}</ul>
            <h4>Red Herrings</h4>
            <p>{result.redHerringsExplained || "No red-herring explanation available."}</p>
          </>
        )}
      </section>
    </div>
  );
}
