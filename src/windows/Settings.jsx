import { RefreshCcw, Save, Settings as SettingsIcon, Trash2 } from "lucide-react";
import React from "react";
import { generationModes, models } from "../services/ollama.js";

export default function Settings({ settings, onSettings, onGenerate, onReset, generating, generationStatus, now, validation, generationLog, caseFile }) {
  function update(field, value) {
    onSettings({ ...settings, [field]: value });
  }

  return (
    <div className="panel settings-panel">
      <div className="section-title"><SettingsIcon size={17} /><h2>Settings</h2></div>
      <div className="settings-grid">
        <label>Ollama model<select value={settings.model} onChange={(event) => update("model", event.target.value)}>{models.map((model) => <option key={model}>{model}</option>)}</select></label>
        <label>Generation mode<select value={settings.generationMode} onChange={(event) => update("generationMode", event.target.value)}>{generationModes.map((mode) => <option key={mode}>{mode}</option>)}</select></label>
        <label>Difficulty<select value={settings.difficulty} onChange={(event) => update("difficulty", event.target.value)}><option>easy</option><option>moderate</option><option>hard</option><option>expert</option></select></label>
        <label>Case type preference<input value={settings.caseTypePreference} onChange={(event) => update("caseTypePreference", event.target.value)} /></label>
        <label>Realism level<select value={settings.realismLevel} onChange={(event) => update("realismLevel", event.target.value)}><option>grounded</option><option>high</option><option>procedural</option></select></label>
        <label>Theme<select value={settings.theme} onChange={(event) => update("theme", event.target.value)}><option>dark</option><option>terminal</option><option>slate</option></select></label>
        <label className="toggle"><input type="checkbox" checked={settings.sound} onChange={(event) => update("sound", event.target.checked)} /> Sound on/off</label>
        <label className="toggle"><input type="checkbox" checked={settings.showDiagnostics} onChange={(event) => update("showDiagnostics", event.target.checked)} /> Developer diagnostics</label>
      </div>
      {settings.model === "qwen3:32b" && <p className="briefing">qwen3:32b is very slow on consumer hardware.</p>}
      {generationStatus && (
        <div className="generation-status">
          <strong>{generationStatus.stage}</strong>
          <span>{generationStatus.model} · {generationStatus.mode} · elapsed {Math.round(((now || Date.now()) - generationStatus.startedAt) / 1000)}s</span>
        </div>
      )}
      {settings.showDiagnostics && (
        <section className="diagnostics-panel">
          <h3>Diagnostics</h3>
          <dl className="facts">
            <div><dt>Validation</dt><dd>{validation?.valid ? "valid" : "warnings/errors"}</dd></div>
            <div><dt>Object size</dt><dd>{validation?.objectSize || 0} bytes</dd></div>
            <div><dt>Evidence</dt><dd>{validation?.counts?.evidence || 0}</dd></div>
            <div><dt>Timeline</dt><dd>{validation?.counts?.timeline || 0}</dd></div>
            <div><dt>Interviews</dt><dd>{validation?.counts?.interrogations || 0}</dd></div>
            <div><dt>Labs</dt><dd>{validation?.counts?.labs || 0}</dd></div>
            <div><dt>Metadata</dt><dd>{validation?.counts?.metadata || 0}</dd></div>
            <div><dt>Quality</dt><dd>{caseFile?.diagnostics?.solvabilityScore || "n/a"}</dd></div>
          </dl>
          {validation?.errors?.length > 0 && <p className="diagnostic-error">Errors: {validation.errors.join("; ")}</p>}
          {validation?.warnings?.length > 0 && <p className="briefing">Warnings: {validation.warnings.join("; ")}</p>}
          <div className="log-list-box">
            {(generationLog || []).map((entry, index) => (
              <div key={`${entry.at}-${index}`}><time>{entry.at}</time><span>{entry.stage}{entry.elapsedMs ? ` (${Math.round(entry.elapsedMs / 1000)}s)` : ""}{entry.error ? `: ${entry.error}` : ""}</span></div>
            ))}
          </div>
        </section>
      )}
      <div className="button-row">
        <button className="primary" onClick={() => onSettings(settings)}><Save size={16} /> Save Settings</button>
        <button onClick={onGenerate} disabled={generating}><RefreshCcw size={16} /> {generating ? "Generating..." : "Generate New Case"}</button>
        <button className="danger" onClick={onReset}><Trash2 size={16} /> Reset All Data</button>
      </div>
    </div>
  );
}
