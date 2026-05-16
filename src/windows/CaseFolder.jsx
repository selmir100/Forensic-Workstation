import { FileText, RefreshCw, Search } from "lucide-react";
import React from "react";
import { useState } from "react";
import { searchCase } from "../utils/search.js";

export default function CaseFolder({ caseFile, onGenerate, generating, generationStatus, now }) {
  const [query, setQuery] = useState("");
  const results = caseFile ? searchCase(caseFile, query) : [];

  if (!caseFile) {
    return (
      <div className="empty-state">
        <FileText size={42} />
        <h2>No active case</h2>
        <p>Generate a complete case package to begin the investigation.</p>
        <button className="primary" onClick={onGenerate} disabled={generating}>
          <RefreshCw size={16} /> {generating ? "Generating Case..." : "Generate New Case"}
        </button>
      </div>
    );
  }

  return (
    <div className="pane-grid two">
      <section className="panel">
        <div className="section-title">
          <FileText size={17} />
          <h2>{caseFile.title}</h2>
        </div>
        <p className="briefing">{caseFile.publicBriefing}</p>
        <dl className="facts">
          <div><dt>Case ID</dt><dd>{caseFile.caseId}</dd></div>
          <div><dt>Type</dt><dd>{caseFile.caseType}</dd></div>
          <div><dt>Difficulty</dt><dd>{caseFile.difficulty}</dd></div>
        </dl>
        <button className="danger" onClick={onGenerate} disabled={generating}>
          <RefreshCw size={16} /> {generating ? "Generating..." : "Generate New Case"}
        </button>
        {generationStatus && (
          <div className="generation-status">
            <strong>{generationStatus.stage}</strong>
            <span>{generationStatus.model} · {generationStatus.mode} · elapsed {Math.round(((now || Date.now()) - generationStatus.startedAt) / 1000)}s</span>
          </div>
        )}
      </section>
      <section className="panel">
        <label className="search-field">
          <Search size={16} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search case package" />
        </label>
        <div className="document-list">
          {(query ? results : caseFile.publicCaseFiles || []).map((item) => (
            <article key={`${item.type || item.id}-${item.id || item.title}`} className="document">
              <span>{item.type || "Case File"}</span>
              <h3>{item.title || item.id || "Generated Case File"}</h3>
              <p>{item.preview || item.body || item.summary || "This generated file has no readable body. Regenerate the case to rebuild template files."}</p>
            </article>
          ))}
          {(query ? results : caseFile.publicCaseFiles || []).length === 0 && <p className="briefing">No case files available.</p>}
        </div>
      </section>
    </div>
  );
}
