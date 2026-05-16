import {
  Archive,
  CalendarClock,
  Camera,
  DatabaseZap,
  FileText,
  FlaskConical,
  FolderOpen,
  Map as MapIcon,
  MessagesSquare,
  NotebookPen,
  Send,
  Settings as SettingsIcon,
  Smartphone,
  UserRoundSearch
} from "lucide-react";
import React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { generateFallbackCase } from "../services/fallbackGenerator.js";
import { describeOllamaError, generateCaseWithOllama } from "../services/ollama.js";
import { normalizeCaseFile } from "../services/templateGenerator.js";
import { getActiveCase, getNotes, getProgress, getSettings, resetAllData, saveActiveCase, saveNotes, saveProgress, saveSettings } from "../services/caseStorage.js";
import { validateFullCase } from "../utils/caseValidation.js";
import CaseFolder from "../windows/CaseFolder.jsx";
import EvidenceLocker from "../windows/EvidenceLocker.jsx";
import InterrogationArchive from "../windows/InterrogationArchive.jsx";
import CCTVAnalyzer from "../windows/CCTVAnalyzer.jsx";
import PhoneDumpViewer from "../windows/PhoneDumpViewer.jsx";
import LabReports from "../windows/LabReports.jsx";
import SceneMap from "../windows/SceneMap.jsx";
import SuspectBoard from "../windows/SuspectBoard.jsx";
import TimelineBuilder from "../windows/TimelineBuilder.jsx";
import MetadataViewer from "../windows/MetadataViewer.jsx";
import NotesApp from "../windows/NotesApp.jsx";
import SubmitTheory from "../windows/SubmitTheory.jsx";
import Settings from "../windows/Settings.jsx";
import DesktopIcon from "./DesktopIcon.jsx";
import Taskbar from "./Taskbar.jsx";
import WindowFrame from "./Window.jsx";

const appDefinitions = [
  ["case", "Case Folder", FolderOpen, CaseFolder],
  ["evidence", "Evidence Locker", Archive, EvidenceLocker],
  ["interrogations", "Interrogation Archive", MessagesSquare, InterrogationArchive],
  ["cctv", "CCTV Analyzer", Camera, CCTVAnalyzer],
  ["phone", "Phone Dump Viewer", Smartphone, PhoneDumpViewer],
  ["labs", "Lab Reports", FlaskConical, LabReports],
  ["map", "Scene Map", MapIcon, SceneMap],
  ["suspects", "Suspect Board", UserRoundSearch, SuspectBoard],
  ["timeline", "Timeline Builder", CalendarClock, TimelineBuilder],
  ["metadata", "Metadata Viewer", DatabaseZap, MetadataViewer],
  ["notes", "Notes", NotebookPen, NotesApp],
  ["submit", "Submit Theory", Send, SubmitTheory],
  ["settings", "Settings", SettingsIcon, Settings]
];

export default function Desktop() {
  const [caseFile, setCaseFile] = useState(() => {
    const loaded = getActiveCase();
    try {
      return loaded ? normalizeCaseFile(loaded) : null;
    } catch {
      return null;
    }
  });
  const [settings, setSettings] = useState(() => getSettings());
  const [notes, setNotes] = useState(() => getNotes());
  const [progress, setProgress] = useState(() => getProgress());
  const [windows, setWindows] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [z, setZ] = useState(10);
  const [generating, setGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState(null);
  const [generationLog, setGenerationLog] = useState([]);
  const [tick, setTick] = useState(Date.now());
  const [notifications, setNotifications] = useState([]);

  const apps = useMemo(() => new Map(appDefinitions.map(([id, title, icon, Component]) => [id, { id, title, icon, Component }])), []);

  const notify = useCallback((message) => {
    const id = crypto.randomUUID();
    setNotifications((items) => [...items, { id, message }]);
    setTimeout(() => setNotifications((items) => items.filter((item) => item.id !== id)), 4200);
  }, []);

  const persistSettings = useCallback((next) => {
    setSettings(next);
    saveSettings(next);
    notify("Settings saved.");
  }, [notify]);

  const appendGenerationLog = useCallback((entry) => {
    setGenerationLog((items) => [
      ...items.slice(-9),
      { at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }), ...entry }
    ]);
  }, []);

  const persistNotes = useCallback((next) => {
    setNotes(next);
    saveNotes(next);
  }, []);

  const persistProgress = useCallback((next) => {
    setProgress(next);
    saveProgress(next);
  }, []);

  const focusWindow = useCallback((id) => {
    setZ((current) => current + 1);
    setActiveId(id);
    setWindows((items) => items.map((item) => (item.id === id ? { ...item, z: z + 1 } : item)));
  }, [z]);

  const openWindow = useCallback((id) => {
    const app = apps.get(id);
    if (!app) return;
    setWindows((items) => {
      const existing = items.find((item) => item.id === id);
      if (existing) return items.map((item) => (item.id === id ? { ...item, minimized: false, z: z + 1 } : item));
      const offset = items.length * 28;
      return [
        ...items,
        {
          id,
          title: app.title,
          x: 72 + offset,
          y: 48 + offset,
          width: id === "submit" ? 980 : 840,
          height: id === "submit" ? 620 : 560,
          minimized: false,
          maximized: false,
          z: z + 1
        }
      ];
    });
    setZ((current) => current + 1);
    setActiveId(id);
  }, [apps, z]);

  async function generateCase() {
    setGenerating(true);
    const startedAt = Date.now();
    setGenerationStatus({ stage: "Starting generation", startedAt, model: settings.model, mode: settings.generationMode });
    appendGenerationLog({ stage: "start", model: settings.model, mode: settings.generationMode });
    notify("Generating compact case brain...");
    try {
      let nextCase;
      try {
        nextCase = await generateCaseWithOllama(settings, (stage) => {
          appendGenerationLog({ stage, elapsedMs: Date.now() - startedAt });
          setGenerationStatus({ stage, startedAt, model: settings.model, mode: settings.generationMode });
        });
        notify("Case brain generated and template files populated.");
      } catch (error) {
        const readableError = describeOllamaError(error);
        appendGenerationLog({ stage: "fallback", error: readableError, elapsedMs: Date.now() - startedAt });
        nextCase = generateFallbackCase(settings);
        notify(`Using fallback case generator. ${readableError}`);
      }
      const normalized = normalizeCaseFile(nextCase);
      const validation = validateFullCase(normalized);
      appendGenerationLog({ stage: validation.valid ? "validation passed" : "validation failed", elapsedMs: Date.now() - startedAt, errors: validation.errors.length });
      if (!validation.valid) throw new Error(`Generation failed validation: ${validation.errors.join("; ")}`);
      saveActiveCase({ ...normalized, validation });
      saveProgress({ tags: {}, userTimeline: [], submittedTheory: null, result: null });
      setCaseFile({ ...normalized, validation });
      setProgress(getProgress());
      openWindow("case");
    } catch (error) {
      const fallback = generateFallbackCase(settings);
      const validation = validateFullCase(fallback);
      saveActiveCase({ ...fallback, validation });
      saveProgress({ tags: {}, userTimeline: [], submittedTheory: null, result: null });
      setCaseFile({ ...fallback, validation });
      setProgress(getProgress());
      notify(`Generation failed validation. Using fallback case generator. ${describeOllamaError(error)}`);
    } finally {
      setGenerating(false);
      setGenerationStatus(null);
    }
  }

  function resetData() {
    resetAllData();
    setCaseFile(null);
    setSettings(getSettings());
    setNotes(getNotes());
    setProgress(getProgress());
    notify("Local investigation data reset.");
  }

  useEffect(() => {
    if (!caseFile) openWindow("case");
  }, []);

  useEffect(() => {
    if (!generating) return undefined;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [generating]);

  return (
    <main className={`desktop theme-${settings.theme}`}>
      <div className="wallpaper-grid" />
      <div className="desktop-icons">
        {appDefinitions.map(([id, title, Icon]) => (
          <DesktopIcon key={id} label={title} icon={Icon} onOpen={() => openWindow(id)} />
        ))}
      </div>
      <div className="status-panel">
        <FileText size={18} />
        <div><strong>{caseFile?.title || "No Active Case"}</strong><span>{caseFile?.caseId || "Case package not generated"}</span></div>
      </div>
      {windows.map((windowState) => {
        const app = apps.get(windowState.id);
        const Component = app.Component;
        return (
          <WindowFrame
            key={windowState.id}
            id={windowState.id}
            title={windowState.title}
            windowState={windowState}
            active={activeId === windowState.id}
            onFocus={focusWindow}
            onClose={(id) => setWindows((items) => items.filter((item) => item.id !== id))}
            onMinimize={(id) => setWindows((items) => items.map((item) => (item.id === id ? { ...item, minimized: true } : item)))}
            onMaximize={(id) => setWindows((items) => items.map((item) => (item.id === id ? { ...item, maximized: !item.maximized } : item)))}
            onMove={(id, position) => setWindows((items) => items.map((item) => (item.id === id ? { ...item, ...position } : item)))}
            onResize={(id, size) => setWindows((items) => items.map((item) => (item.id === id ? { ...item, ...size } : item)))}
          >
            <Component
              caseFile={caseFile}
              settings={settings}
              onSettings={persistSettings}
              notes={notes}
              onNotes={persistNotes}
              progress={progress}
              onProgress={persistProgress}
              onGenerate={generateCase}
              onReset={resetData}
              generating={generating}
              generationStatus={generationStatus}
              now={tick}
              validation={caseFile ? validateFullCase(caseFile) : null}
              generationLog={generationLog}
            />
          </WindowFrame>
        );
      })}
      <div className="notifications">
        {notifications.map((item) => <div key={item.id} className="toast">{item.message}</div>)}
      </div>
      <Taskbar
        windows={windows}
        activeId={activeId}
        onFocus={focusWindow}
        onRestore={(id) => setWindows((items) => items.map((item) => (item.id === id ? { ...item, minimized: false } : item)))}
      />
    </main>
  );
}
