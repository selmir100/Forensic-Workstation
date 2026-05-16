import React from "react";

export default function DesktopIcon({ label, icon: Icon, onOpen }) {
  return (
    <button className="desktop-icon" onDoubleClick={onOpen} onClick={onOpen} title={label}>
      <Icon size={30} strokeWidth={1.7} />
      <span>{label}</span>
    </button>
  );
}
