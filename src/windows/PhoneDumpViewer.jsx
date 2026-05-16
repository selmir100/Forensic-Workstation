import { Smartphone } from "lucide-react";
import React from "react";
import { formatCaseTime } from "../utils/formatters.js";

export default function PhoneDumpViewer({ caseFile }) {
  const dump = caseFile?.phoneDump || {};
  const sections = [
    ["Messages", dump.messages],
    ["Calls", dump.calls],
    ["Deleted / Recovered", dump.deleted],
    ["Browser History", dump.browserHistory],
    ["App Activity", dump.appActivity]
  ];

  return (
    <div className="panel">
      <div className="section-title"><Smartphone size={17} /><h2>Phone Dump Viewer · {dump.owner || "Unknown device"}</h2></div>
      <div className="phone-grid">
        {sections.map(([title, items]) => (
          <section className="subpanel" key={title}>
            <h3>{title}</h3>
            {(items || []).map((item, index) => (
              <div className="phone-row" key={`${title}-${index}`}>
                <time>{formatCaseTime(item.time)}</time>
                <p>{item.body || item.fragment || item.url || item.note || `${item.direction || ""} ${item.contact || ""} ${item.duration || ""}`}</p>
              </div>
            ))}
            {(!items || items.length === 0) && <p className="briefing">No data available.</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
