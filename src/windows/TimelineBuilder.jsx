import { CalendarClock, Plus, Trash2 } from "lucide-react";
import React from "react";
import { useState } from "react";

export default function TimelineBuilder({ caseFile, progress, onProgress }) {
  const [draft, setDraft] = useState({ time: "", text: "", source: "user" });
  const userTimeline = progress.userTimeline || [];

  function addEvent() {
    if (!draft.time.trim() || !draft.text.trim()) return;
    onProgress({ ...progress, userTimeline: [...userTimeline, { ...draft, id: crypto.randomUUID() }] });
    setDraft({ time: "", text: "", source: "user" });
  }

  return (
    <div className="pane-grid two">
      <section className="panel">
        <div className="section-title"><CalendarClock size={17} /><h2>Source Events</h2></div>
        <div className="timeline-list">
          {(caseFile?.timelineEvents || []).map((event) => (
            <article key={event.id}>
              <time>{event.time}</time><strong>{event.source}</strong><p>{event.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Working Timeline</h2>
        <div className="timeline-form">
          <input value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} placeholder="Time" />
          <input value={draft.text} onChange={(event) => setDraft({ ...draft, text: event.target.value })} placeholder="Event or contradiction" />
          <button className="primary icon-only" onClick={addEvent} title="Add event"><Plus size={17} /></button>
        </div>
        <div className="timeline-list">
          {userTimeline.map((event) => (
            <article key={event.id}>
              <time>{event.time}</time><p>{event.text}</p>
              <button className="ghost icon-only" title="Remove" onClick={() => onProgress({ ...progress, userTimeline: userTimeline.filter((item) => item.id !== event.id) })}>
                <Trash2 size={15} />
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
