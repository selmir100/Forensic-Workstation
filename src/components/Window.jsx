import { Maximize2, Minus, Square, X } from "lucide-react";
import React from "react";
import { useEffect, useRef, useState } from "react";

export default function WindowFrame({ id, title, children, windowState, active, onFocus, onClose, onMinimize, onMaximize, onMove, onResize }) {
  const dragRef = useRef(null);
  const resizeRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const maximized = windowState.maximized;

  useEffect(() => {
    function handleMove(event) {
      if (!dragging) return;
      const dx = event.clientX - dragging.x;
      const dy = event.clientY - dragging.y;
      if (dragging.type === "move") {
        onMove(id, { x: Math.max(0, dragging.startX + dx), y: Math.max(0, dragging.startY + dy) });
      } else {
        onResize(id, {
          width: Math.max(420, dragging.startWidth + dx),
          height: Math.max(300, dragging.startHeight + dy)
        });
      }
    }
    function handleUp() {
      setDragging(null);
    }
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
  }, [dragging, id, onMove, onResize]);

  if (windowState.minimized) return null;

  const style = maximized
    ? { left: 8, top: 8, width: "calc(100vw - 16px)", height: "calc(100vh - 60px)", zIndex: windowState.z }
    : { left: windowState.x, top: windowState.y, width: windowState.width, height: windowState.height, zIndex: windowState.z };

  return (
    <section className={`window-frame ${active ? "active" : ""}`} style={style} onMouseDown={() => onFocus(id)}>
      <header
        className="window-titlebar"
        ref={dragRef}
        onMouseDown={(event) => {
          if (event.button !== 0 || maximized) return;
          setDragging({ type: "move", x: event.clientX, y: event.clientY, startX: windowState.x, startY: windowState.y });
        }}
      >
        <span>{title}</span>
        <div className="window-controls">
          <button title="Minimize" onClick={() => onMinimize(id)}>
            <Minus size={14} />
          </button>
          <button title="Maximize" onClick={() => onMaximize(id)}>
            {maximized ? <Square size={13} /> : <Maximize2 size={13} />}
          </button>
          <button title="Close" onClick={() => onClose(id)}>
            <X size={14} />
          </button>
        </div>
      </header>
      <div className="window-body">{children}</div>
      {!maximized && (
        <span
          className="resize-handle"
          ref={resizeRef}
          onMouseDown={(event) => {
            event.preventDefault();
            setDragging({
              type: "resize",
              x: event.clientX,
              y: event.clientY,
              startWidth: windowState.width,
              startHeight: windowState.height
            });
          }}
        />
      )}
    </section>
  );
}
