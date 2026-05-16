export function formatCaseTime(value) {
  if (value == null) return "time unknown";
  const raw = String(value).trim();
  if (!raw) return "time unknown";

  const dateTime = raw.match(/^(\d{4}-\d{2}-\d{2})[T\s]+(\d{2}:\d{2})/);
  if (dateTime) return `${dateTime[1]} ${dateTime[2]}`;

  const time = raw.match(/\b([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?\b/);
  if (time) return `${time[1]}:${time[2]}`;

  return "time unknown";
}

export function displayText(value, fallback = "No data available") {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (value && typeof value === "object") return value.name || value.id || value.label || value.location || fallback;
  return fallback;
}

export function isGenericEvidence(item) {
  const combined = `${item?.name || ""} ${item?.summary || ""} ${item?.description || ""}`.toLowerCase();
  return (
    !item ||
    combined.includes("evidence record") ||
    combined.includes("item requires comparison") ||
    combined.includes("pending comparison") ||
    !String(item.name || "").trim()
  );
}

export function normalizeTranscript(transcript, person = "SUBJECT") {
  if (Array.isArray(transcript)) {
    return transcript.map((block, index) => ({
      time: formatTranscriptTime(block.time, index),
      speaker: block.type === "note" ? "INVESTIGATOR NOTE" : displayText(block.speaker, person).toUpperCase(),
      text: displayText(block.text, ""),
      type: block.type === "note" ? "note" : "dialogue"
    }));
  }

  const raw = String(transcript || "").trim();
  if (!raw) return [{ time: "", speaker: "SYSTEM", text: "No transcript available.", type: "note" }];

  if (raw.includes("\n")) return parseLineTranscript(raw, person);
  return parseParagraphTranscript(raw, person);
}

function formatTranscriptTime(value, index) {
  const formatted = formatCaseTime(value);
  if (formatted !== "time unknown") return formatted.length === 5 ? `21:${String(10 + index).padStart(2, "0")}:00`.replace(/^21:(\d\d):00$/, `21:${String(10 + index).padStart(2, "0")}:00`) : formatted;
  return "";
}

function parseLineTranscript(raw, person) {
  const lines = raw.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const blocks = [];
  let currentTime = "";
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const timeMatch = line.match(/^\[?(\d{2}:\d{2}(?::\d{2})?)\]?$/);
    if (timeMatch) {
      currentTime = timeMatch[1];
      continue;
    }
    if (/investigator note/i.test(line)) {
      const next = lines[index + 1] && !/^\[?\d{2}:\d{2}/.test(lines[index + 1]) ? lines[++index] : "";
      blocks.push({ time: "", speaker: "INVESTIGATOR NOTE", text: next || line.replace(/investigator note:?/i, "").trim(), type: "note" });
      continue;
    }
    if (/^\[.*\]$/.test(line)) {
      blocks.push({ time: currentTime, speaker: "PAUSE", text: line, type: "note" });
      continue;
    }
    if (line.endsWith(":")) {
      const speaker = line.slice(0, -1).trim().toUpperCase();
      const next = lines[index + 1] && !lines[index + 1].endsWith(":") ? lines[++index] : "";
      blocks.push({ time: currentTime, speaker, text: next, type: /note|pause/i.test(speaker) ? "note" : "dialogue" });
      currentTime = "";
      continue;
    }
    const inline = line.match(/^([^:]{2,40}):\s*(.+)$/);
    if (inline) {
      blocks.push({ time: currentTime, speaker: inline[1].trim().toUpperCase(), text: inline[2].trim(), type: /note|pause/i.test(inline[1]) ? "note" : "dialogue" });
      currentTime = "";
      continue;
    }
    blocks.push({ time: currentTime, speaker: person.toUpperCase(), text: line, type: "dialogue" });
    currentTime = "";
  }
  return blocks.length ? blocks : parseParagraphTranscript(raw, person);
}

function parseParagraphTranscript(raw, person) {
  const speakerPattern = /(Detective [A-Za-z]+|DET\.?\s*[A-Za-z]*|Investigator Note|[A-Z][a-z]+(?:'s roommate)?):/g;
  const matches = [...raw.matchAll(speakerPattern)];
  if (!matches.length) {
    return [
      { time: "21:14:08", speaker: "DET. HALE", text: `For the record, tell me what happened in your own words.`, type: "dialogue" },
      { time: "21:14:21", speaker: person.toUpperCase(), text: raw, type: "dialogue" },
      { time: "", speaker: "INVESTIGATOR NOTE", text: "Transcript was recovered as a paragraph and normalized for review.", type: "note" }
    ];
  }

  const blocks = [];
  matches.forEach((match, index) => {
    const start = match.index + match[0].length;
    const end = matches[index + 1]?.index ?? raw.length;
    const speakerRaw = match[1];
    const text = raw.slice(start, end).trim();
    const isNote = /investigator note/i.test(speakerRaw);
    blocks.push({
      time: isNote ? "" : `21:${String(14 + index).padStart(2, "0")}:${index % 2 ? "21" : "08"}`,
      speaker: isNote ? "INVESTIGATOR NOTE" : speakerRaw.replace(/^Detective/i, "DET.").toUpperCase(),
      text,
      type: isNote ? "note" : text.startsWith("(") || text.startsWith("[") ? "note" : "dialogue"
    });
  });
  return blocks;
}
