import { FlaskConical } from "lucide-react";
import React from "react";

export default function LabReports({ caseFile }) {
  const reports = caseFile?.labReports || [];
  return (
    <div className="panel">
      <div className="section-title"><FlaskConical size={17} /><h2>Lab Reports</h2></div>
      <div className="document-list official">
        {reports.map((report) => (
          <article className="report" key={report.id}>
            <span>FORENSIC SERVICES · {report.id || "LAB"}</span>
            <h3>{report.title || "Untitled Report"}</h3>
            <p>{report.findings || "No lab findings available."}</p>
          </article>
        ))}
        {reports.length === 0 && <p className="briefing">No lab reports available.</p>}
      </div>
    </div>
  );
}
