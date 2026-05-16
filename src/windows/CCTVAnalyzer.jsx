import { Camera } from "lucide-react";
import React from "react";
import { useState } from "react";
import { formatCaseTime } from "../utils/formatters.js";

function eventText(event) {
  if (typeof event === "string") {
    const match = event.match(/^(.+?)\s+(.+)$/);
    return { time: formatCaseTime(match?.[1]), text: match?.[2] || event };
  }
  return { time: formatCaseTime(event?.time), text: event?.text || event?.event || "Camera event logged" };
}

export default function CCTVAnalyzer({ caseFile }) {
  const logs = caseFile?.cctvLogs || [];
  const [selected, setSelected] = useState(logs[0]?.id);
  const active = logs.find((log) => log.id === selected) || logs[0];

  return (
    <div className="pane-grid sidebar">
      <aside className="panel nav-list">
        <div className="section-title"><Camera size={17} /><h2>Cameras</h2></div>
        {logs.length === 0 && <p className="briefing">No CCTV logs available.</p>}
        {logs.map((log) => (
          <button key={log.id} className={active?.id === log.id ? "selected" : ""} onClick={() => setSelected(log.id)}>
            <strong>{log.camera}</strong><span>{log.location}</span>
          </button>
        ))}
      </aside>
      <section className="panel">
        <div className="cctv-screen">
          <div className="scanlines" />
          <strong>{active?.camera}</strong>
          <span>{active?.location}</span>
        </div>
        <ul className="log-list">
          {(active?.events || []).map((event, index) => {
            const parsed = eventText(event);
            return <li key={`${parsed.time}-${index}`}><time>{parsed.time}</time><span>{parsed.text}</span></li>;
          })}
        </ul>
        <p className="briefing">{active?.stillNotes || "No still-frame notes available."}</p>
      </section>
    </div>
  );
}
