import { UserRoundSearch } from "lucide-react";
import React from "react";

const tags = ["low priority", "suspicious", "inconsistent", "possible motive", "likely red herring"];

export default function SuspectBoard({ caseFile, progress, onProgress }) {
  const suspects = caseFile?.suspects || [];
  function toggleTag(suspectId, tag) {
    const current = progress.tags?.[suspectId] || [];
    const next = current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag];
    onProgress({ ...progress, tags: { ...progress.tags, [suspectId]: next } });
  }

  return (
    <div className="panel">
      <div className="section-title"><UserRoundSearch size={17} /><h2>Suspect Board</h2></div>
      <div className="suspect-grid">
        {suspects.map((suspect) => (
          <article className="suspect-card" key={suspect.id}>
            <h3>{suspect.name || "Unnamed suspect"}</h3>
            <p><strong>Relation:</strong> {suspect.relation || "No data available"}</p>
            <p><strong>Background:</strong> {suspect.background || "No data available"}</p>
            <p><strong>Motive:</strong> {suspect.possibleMotive || "No data available"}</p>
            <p><strong>Alibi:</strong> {suspect.alibi || "No data available"}</p>
            <p><strong>Contradictions:</strong> {(suspect.contradictions || []).join("; ") || "No contradictions logged"}</p>
            <div className="tag-row">
              {tags.map((tag) => (
                <button key={tag} className={(progress.tags?.[suspect.id] || []).includes(tag) ? "tag active" : "tag"} onClick={() => toggleTag(suspect.id, tag)}>
                  {tag}
                </button>
              ))}
            </div>
          </article>
        ))}
        {suspects.length === 0 && <p className="briefing">No suspects available.</p>}
      </div>
    </div>
  );
}
