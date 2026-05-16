import { hydrateCaseBrain } from "./templateGenerator.js";

export function generateFallbackCase(settings = {}) {
  const brain = {
    caseId: `FW-${Date.now().toString(36).toUpperCase()}`,
    title: "The Mercer Fabrication Incident",
    difficulty: settings.difficulty || "moderate",
    caseType: settings.caseTypePreference === "any" ? "staged workplace accident" : settings.caseTypePreference,
    publicBriefing:
      "Night supervisor Elena Voss was found dead beside Press Line 4 at Mercer Fabrication. The initial report treated the death as an industrial accident, but inconsistencies in logs, witness accounts, and recovered device records triggered a full review.",
    hiddenTruth: {
      whatReallyHappened:
        "Elena discovered that maintenance chief Jonas Reed had been falsifying safety compliance records after an unauthorized retrofit. Reed confronted her after hours, disabled a safety interlock to make the press area appear hazardous, and staged her fall near Press Line 4 after she was struck in the loading corridor.",
      responsiblePerson: "Jonas Reed",
      motive: "Reed faced termination and possible criminal liability if Elena filed her audit packet.",
      trueTimeline: [
        "18:14 Elena leaves a voicemail about missing lockout records.",
        "18:39 Reed enters through the east service door using a maintenance override.",
        "18:47 Reed's van is captured near the loading bay despite his alibi.",
        "19:06 Elena's phone stops moving near the loading corridor.",
        "19:18 Safety interlock P4-B is disabled from a maintenance terminal.",
        "19:42 Reed exits through camera blind spot near waste compactors.",
        "20:11 First responder call is placed by a contractor who finds Elena near Press Line 4."
      ],
      requiredClueChain: [
        "Lab: head injury pattern is more consistent with a corridor edge impact than the press platform.",
        "Timeline: access override occurs before the emergency call and after Reed claimed he left.",
        "Digital: Elena's recovered draft email references Reed's retrofit invoices.",
        "Interrogation: Reed denies entering the east service door until shown partial access data.",
        "Metadata: safety spreadsheet was edited after Elena's last known activity from Reed's workstation.",
        "CCTV: Reed's van appears near the loading bay during a corrupted camera segment."
      ]
    },
    suspects: [
      {
        name: "Jonas Reed",
        relation: "Maintenance chief",
        background: "Managed Press Line 4 retrofit and compliance exports.",
        possibleMotive: "Exposure of falsified safety records and unauthorized part substitutions.",
        alibi: "Claims he left at 18:10 to visit his brother.",
        contradictions: ["Access override under his credential at 18:39", "Van captured near loading bay at 18:47"],
        personality: "defensive, technically fluent, quick to blame unreliable systems"
      },
      {
        name: "Maya Chen",
        relation: "Safety coordinator",
        background: "Disagreed with Elena over reporting deadlines.",
        possibleMotive: "Professional conflict and fear of audit blame.",
        alibi: "Remote login from home and video call with sister between 18:50 and 19:30.",
        contradictions: ["Misremembered when Elena texted her", "Deleted one frustrated message"],
        personality: "controlled, embarrassed, protective of procedure"
      },
      {
        name: "Oskar Lind",
        relation: "Contract cleaner",
        background: "Found the body and placed emergency call.",
        possibleMotive: "Prior wage dispute with Mercer, no known conflict with Elena.",
        alibi: "On site for contracted cleaning.",
        contradictions: ["Initially omitted hearing a metallic impact around 19:05"],
        personality: "nervous, cooperative once reassured"
      }
    ],
    sceneLogic: {
      areas: ["Press Line 4", "loading corridor", "north loading bay", "waste compactor corridor", "maintenance office"],
      doors: [
        { id: "D-EAST", opensToward: "loading corridor", visibilityNote: "partly visible from CAM_03 when unobstructed", noiseNote: "door latch audible near compactor corridor" },
        { id: "D-MAINT", opensToward: "maintenance office", visibilityNote: "not visible from press cameras", noiseNote: "masked by hydraulic pump noise" }
      ],
      cameras: [
        { id: "CAM_03_LOADING_BAY", location: "north loading bay", visibilityNote: "captures vehicle approach but loses door during truck obstruction" },
        { id: "CAM_05_COMPACTOR", location: "waste compactor corridor", visibilityNote: "blind spot begins at service-lane turn" }
      ],
      blindSpots: ["east service lane turn", "compactor alcove", "maintenance office rear threshold"],
      movementRoutes: ["east service door to loading corridor", "loading corridor to Press Line 4", "compactor blind spot to service lane"],
      evidenceLocations: ["corridor edging", "tool cabinet", "maintenance terminal M-2", "north loading bay camera frame"]
    },
    timelineAnchors: [
      { time: "18:14", source: "voicemail", event: "Elena leaves a message about missing lockout records." },
      { time: "18:39", source: "access log", event: "Maintenance override opens the east service door." },
      { time: "18:47", source: "CCTV", event: "White maintenance van enters loading bay perimeter." },
      { time: "19:06", source: "phone GPS", event: "Elena's phone last records movement near loading corridor." },
      { time: "19:18", source: "terminal log", event: "P4-B safety interlock disabled by maintenance profile." },
      { time: "20:11", source: "emergency report", event: "Oskar Lind calls emergency services." }
    ],
    evidenceSeeds: [
      { name: "Helmet", category: "physical", summary: "Crack pattern on rear rim; transfer marks not aligned with press platform edge." },
      { name: "Lockout tag fragments", category: "scene", summary: "Two fragments recovered under tool cabinet, one with recent tearing." },
      { name: "USB stick", category: "digital", summary: "Contains exported safety spreadsheet and deleted vendor invoice draft." },
      { name: "Access export", category: "access log", summary: "Maintenance override tied to Reed's profile; export generated after incident." },
      { name: "Corridor swab", category: "lab", summary: "Trace blood consistent with victim found on low metal edging near loading corridor." }
    ],
    metadataSeeds: [
      { file: "P4_safety_hold_draft.docx", created: "18:32", modified: "18:36", device: "Elena phone", finding: "Draft was never sent." },
      { file: "P4_interlock_export.xlsx", created: "20:26", modified: "20:31", device: "Maintenance terminal M-2", finding: "Spreadsheet export software user maps to Reed profile." },
      { file: "cam03_export.mp4", created: "21:08", modified: "21:14", device: "Security office workstation", finding: "Raw log references missing frames before export begins." }
    ],
    interrogationSeeds: [
      { contradiction: "access override after Reed claims he left", evasiveAnswer: "Those logs drift. Everyone knows the old controller is unreliable." },
      { contradiction: "deleted message", evasiveAnswer: "I deleted it because it looked awful after she died, not because I hurt her." },
      { contradiction: "omitted van sighting", evasiveAnswer: "I did not want trouble. I saw a van, not a face." }
    ],
    redHerrings: ["Maya Chen deleted an angry message", "Oskar Lind initially hid a van sighting", "camera corruption looks intentional but may be routine system decay"]
  };

  return hydrateCaseBrain(brain);
}
