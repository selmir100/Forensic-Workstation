import { NotebookPen, Pin } from "lucide-react";
import React from "react";

export default function NotesApp({ notes, onNotes }) {
  return (
    <div className="pane-grid two">
      <section className="panel">
        <div className="section-title"><NotebookPen size={17} /><h2>Investigator Notes</h2></div>
        <textarea
          className="notes-area"
          value={notes.text}
          onChange={(event) => onNotes({ ...notes, text: event.target.value })}
          placeholder="Write observations, copied quotes, contradictions, and working assumptions."
        />
      </section>
      <section className="panel">
        <div className="section-title"><Pin size={17} /><h2>Theory Draft</h2></div>
        <textarea
          className="notes-area"
          value={notes.theoryDraft}
          onChange={(event) => onNotes({ ...notes, theoryDraft: event.target.value })}
          placeholder="Draft the case theory before submitting."
        />
      </section>
    </div>
  );
}
