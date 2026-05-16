import { Archive } from "lucide-react";
import React from "react";

export default function EvidenceLocker({ caseFile }) {
  const evidence = caseFile?.evidenceItems || [];
  return (
    <div className="panel">
      <div className="section-title"><Archive size={17} /><h2>Evidence Locker</h2></div>
      <div className="evidence-grid">
        {evidence.map((item) => (
          <article className="evidence-card" key={item.id}>
            <span className="badge">{item.category || "evidence"}</span>
            <h3>{item.id || "EV"} · {item.name || "Unnamed item"}</h3>
            <p>{item.description || item.summary || "No evidence summary available."}</p>
            <dl className="mini-facts">
              <div><dt>Source</dt><dd>{item.location || "source not logged"}</dd></div>
              <div><dt>Clue</dt><dd>{item.relatedClue || item.summary || "related clue not logged"}</dd></div>
            </dl>
          </article>
        ))}
        {evidence.length === 0 && <p className="briefing">No evidence items available.</p>}
      </div>
    </div>
  );
}
