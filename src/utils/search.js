export function searchCase(caseFile, query) {
  if (!query.trim()) return [];
  const needle = query.toLowerCase();
  const buckets = [
    ["Case File", caseFile.publicCaseFiles],
    ["Suspect", caseFile.suspects],
    ["Evidence", caseFile.evidenceItems],
    ["Interrogation", caseFile.interrogations],
    ["CCTV", caseFile.cctvLogs],
    ["Lab", caseFile.labReports],
    ["Metadata", caseFile.metadataFindings],
    ["Timeline", caseFile.timelineEvents]
  ];

  return buckets.flatMap(([type, items]) =>
    (items || [])
      .map((item) => ({ type, item, haystack: JSON.stringify(item).toLowerCase() }))
      .filter((entry) => entry.haystack.includes(needle))
      .map(({ type, item }) => ({
        type,
        id: item.id || item.name || item.title,
        title: item.title || item.name || item.person || item.camera || item.file || item.time,
        preview: item.body || item.summary || item.findings || item.transcript || item.text || item.finding || ""
      }))
  );
}
