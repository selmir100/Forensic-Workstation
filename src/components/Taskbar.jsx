import { ShieldCheck } from "lucide-react";
import React from "react";
import { useEffect, useState } from "react";

export default function Taskbar({ windows, activeId, onFocus, onRestore }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="taskbar">
      <div className="start-block">
        <ShieldCheck size={18} />
        <strong>FW OS</strong>
      </div>
      <div className="task-list">
        {windows.map((window) => (
          <button
            key={window.id}
            className={`task-button ${activeId === window.id ? "active" : ""}`}
            onClick={() => {
              onRestore(window.id);
              onFocus(window.id);
            }}
          >
            {window.title}
          </button>
        ))}
      </div>
      <div className="system-tray">
        <span>LOCAL</span>
        <time>{now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
      </div>
    </footer>
  );
}
