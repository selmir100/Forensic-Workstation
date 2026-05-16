import { MessagesSquare } from "lucide-react";
import React from "react";
import { useState } from "react";
import { normalizeTranscript } from "../utils/formatters.js";

export default function InterrogationArchive({ caseFile }) {
  const list = caseFile?.interrogations || [];
  const [selected, setSelected] = useState(list[0]?.id);
  const active = list.find((item) => item.id === selected) || list[0];
  const blocks = normalizeTranscript(active?.transcript, active?.person);

  return (
    <div className="pane-grid sidebar">
      <aside className="panel nav-list">
        <div className="section-title"><MessagesSquare size={17} /><h2>Archive</h2></div>
        {list.length === 0 && <p className="briefing">No transcripts available.</p>}
        {list.map((item) => (
          <button key={item.id} className={active?.id === item.id ? "selected" : ""} onClick={() => setSelected(item.id)}>
            <strong>{item.person || "Unknown subject"}</strong><span>{item.id}</span>
          </button>
        ))}
      </aside>
      <section className="panel transcript">
        <h2>{active?.person || "No transcript selected"}</h2>
        <div className="transcript-blocks">
          {blocks.map((block, index) => (
            <article className={`transcript-line ${block.type === "note" ? "note" : ""}`} key={`${block.speaker}-${index}`}>
              <time>{block.time || "--"}</time>
              <strong>{block.speaker}</strong>
              <p>{block.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
