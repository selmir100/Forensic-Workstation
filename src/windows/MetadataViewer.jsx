import { DatabaseZap } from "lucide-react";
import React from "react";

export default function MetadataViewer({ caseFile }) {
  const rows = caseFile?.metadataFindings || [];
  return (
    <div className="panel">
      <div className="section-title"><DatabaseZap size={17} /><h2>Metadata Viewer</h2></div>
      <table className="data-table">
        <thead><tr><th>ID</th><th>File</th><th>Created</th><th>Modified</th><th>Device</th><th>Finding</th></tr></thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}><td>{row.id}</td><td>{row.file}</td><td>{row.created}</td><td>{row.modified}</td><td>{row.device}</td><td>{row.finding}</td></tr>
          ))}
          {rows.length === 0 && <tr><td colSpan="6">No metadata findings available.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
