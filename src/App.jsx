import { useState, useEffect, useRef } from "react";
import { collection, doc, setDoc, updateDoc, onSnapshot, getDoc, getDocs } from "firebase/firestore";
import { db } from "./firebase";

const PM_PASSWORD = import.meta.env.VITE_PM_PASSWORD || "thetataupledge";

const PNM_NAMES = [
  "Adryel Rosales Juarez",
  "Alvin An",
  "Alyssa Riddell",
  "Anusha Adhya",
  "Austin Rutherford",
  "Bailey Alexander",
  "Ben Corson",
  "Bennett Pearson",
  "Eduardo Botello",
  "Julia Lee",
  "Kate Leakey",
  "Kavya Ganguly",
  "Kaylin Kramer",
  "Kevin Ngyuen",
  "Lucas de Almedia",
  "Mahira Momin",
  "Pranaav Nair",
  "Rohan Cortes",
  "Ryan Gonzalez",
  "Sal Pellegrino",
  "Travis Schultz",
  "Violet Pyles",
];

// 5-digit PIN per PNM — swap any of these for your own before you share the link
const PNM_PASSWORDS = {
  "Adryel Rosales Juarez": "48213",
  "Alvin An":               "75092",
  "Alyssa Riddell":         "30587",
  "Anusha Adhya":           "61940",
  "Austin Rutherford":      "82715",
  "Bailey Alexander":       "19364",
  "Ben Corson":             "57028",
  "Bennett Pearson":        "40691",
  "Eduardo Botello":        "83257",
  "Julia Lee":              "92184",
  "Kate Leakey":            "36750",
  "Kavya Ganguly":          "71493",
  "Kaylin Kramer":          "58326",
  "Kevin Ngyuen":           "20947",
  "Lucas de Almedia":       "64829",
  "Mahira Momin":           "13578",
  "Pranaav Nair":           "90362",
  "Rohan Cortes":           "47185",
  "Ryan Gonzalez":          "25630",
  "Sal Pellegrino":         "81946",
  "Travis Schultz":         "39072",
  "Violet Pyles":           "60184",
};

const ACTIVITY_TYPES = [
  { id: "event",            label: "Event Attendance",       icon: "📅", detail: "event"  },
  { id: "interview_active", label: "Interview with Active", icon: "🤝", detail: "active" },
  { id: "sig_active",       label: "Sig with Active",       icon: "✍️", detail: "active" },
  { id: "pnm_interview",    label: "1-on-1 PNM Interview",  icon: "💬", detail: "pnm"    },
];

const DEFAULT_POINTS = { event: 1, interview_active: 2, sig_active: 1.5, pnm_interview: 1 };
const STATUS_COLORS  = { pending: "#C9A84C", approved: "#2E8B57", rejected: "#B83232" };
const STATUS_BG      = { pending: "#FDF8EC", approved: "#EDF7F1", rejected: "#FBEAEA" };

// ── Scavenger hunt config ──
// Numbers 1-53 (tasks) and 1-13 (locations) are exactly as given — don't renumber these,
// in case they're already printed/posted anywhere. New suggestions are appended after.
const SCAV_TASKS = [
  { num: 1,  label: "Picture of the UT tower and balls" },
  { num: 2,  label: "Timelapse video of team member eating a burger" },
  { num: 3,  label: "Bury a team member in toilet paper" },
  { num: 4,  label: "Chug a cup of milk" },
  { num: 5,  label: "Fist bump a cop" },
  { num: 6,  label: "3 people wearing 1 shirt" },
  { num: 7,  label: "Team shares a drink (1 straw per team member)" },
  { num: 8,  label: "Find a magic 8 ball" },
  { num: 9,  label: "Take a polaroid picture" },
  { num: 10, label: "Find money from a country that isn't the US" },
  { num: 11, label: "Run a race at caven clark field against a stranger (must win)" },
  { num: 12, label: "Score a basket with a basketball" },
  { num: 13, label: "Paint someone's nails" },
  { num: 14, label: "Find a lost pet sign" },
  { num: 15, label: "Team shares ice cream (1 spoon per team member)" },
  { num: 16, label: "Smell a flower" },
  { num: 17, label: "Do a handstand" },
  { num: 18, label: "Propose to a stranger (must have a prop to substitute for ring, must get on one knee)" },
  { num: 19, label: "All team members sitting in one chair" },
  { num: 20, label: "Find a cucumber" },
  { num: 21, label: "All team members in a single bathroom stall" },
  { num: 22, label: "Jump rope" },
  { num: 23, label: "Land a bottle flip" },
  { num: 24, label: "Find a knight (can be PNM created knight)" },
  { num: 25, label: "Find a cardboard cutout of a person" },
  { num: 26, label: "Punch a stuffed animal" },
  { num: 27, label: "Take a bite of a stick of butter" },
  { num: 28, label: "Picture of your team with bodies assembled in the shape of 'OT'" },
  { num: 29, label: "Cuddle the clockknot" },
  { num: 30, label: "Find a squirrel" },
  { num: 31, label: "Do a cartwheel" },
  { num: 32, label: "Pet a dog" },
  { num: 33, label: "Pet a turtle" },
  { num: 34, label: "Pet Arty" },
  { num: 35, label: "Pump gas for a stranger" },
  { num: 36, label: "Find a wheelbarrow" },
  { num: 37, label: "Eat a dino nugget" },
  { num: 38, label: "Find a reel liked by Arty or Kristin" },
  { num: 39, label: "Sing the national anthem" },
  { num: 40, label: "Find a venus fly trap" },
  { num: 41, label: "Bite a lemon" },
  { num: 42, label: "Lady and the Tramp something with your team" },
  { num: 43, label: "Find an old regent of OT" },
  { num: 44, label: "Find an alumni of OT" },
  { num: 45, label: "Find dinosaur bones on campus" },
  { num: 46, label: "Do a pull up at greg gym" },
  { num: 47, label: "Jump in the fountain" },
  { num: 48, label: "Pretend a random person is a celebrity" },
  { num: 49, label: "Ride a bus" },
  { num: 50, label: "Jersey swap with a stranger" },
  { num: 51, label: "Bark at someone" },
  { num: 52, label: "Hold up a sign asking for a high five and get one without talking" },
  { num: 53, label: "Talk to the Arrows of Christ people" },
  // Suggested additions — delete any you don't want, these numbers aren't printed anywhere
  { num: 54, label: "Get a stranger to teach your team a dance move, on video" },
  { num: 55, label: "Order the weirdest item on a food truck menu and eat it" },
  { num: 56, label: "Get 5 strangers to throw up Hook 'em Horns in one photo" },
  { num: 57, label: "Find someone wearing the exact same color shirt as a teammate, photo together" },
  { num: 58, label: "Trade an item of clothing with a stranger for a photo (then trade back)" },
  { num: 59, label: "Find a bike with a flat tire" },
];

const SCAV_LOCATIONS = [
  { num: 1,  label: "UT Tower" },
  { num: 2,  label: "Posse East" },
  { num: 3,  label: "Union on 24th rooftop. Austin skyline must be in background" },
  { num: 4,  label: "Cabo Bobs" },
  { num: 5,  label: "LBJ lawn" },
  { num: 6,  label: "DKR Stadium" },
  { num: 7,  label: "Blanton Art Museum" },
  { num: 8,  label: "Union Underground" },
  { num: 9,  label: "Church of scientology" },
  { num: 10, label: "Food trucks on 26th" },
  { num: 11, label: "Littlefield attic" },
  { num: 12, label: "Hi how are you mural" },
  { num: 13, label: "The dungeon" },
  // Suggested additions
  { num: 14, label: "Littlefield Fountain" },
  { num: 15, label: "Moody Center" },
  { num: 16, label: "Jester Circle" },
  { num: 17, label: "Travis's Apartment (Outside)" },
];

const DEFAULT_SCAV_POINTS = { task: 1, location: 2, gear: 3 };
// Swap this label if you go with a different bonus item than the 3D-printed gears
const SCAV_BONUS_ITEM_LABEL = "dark red 3D-printed gears";

async function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale  = Math.min(1, 800 / img.width);
        canvas.width  = img.width  * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(null);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

// Videos are far too big for a Firestore doc (~1 MiB limit), so for video
// proof we just grab one still frame as a thumbnail. Resolves null on failure.
function videoStillFrame(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    v.muted = true;
    v.playsInline = true;
    v.preload = "auto";
    let done = false;
    let timer;
    const finish = (val) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(val);
    };
    timer = setTimeout(() => finish(null), 6000);
    v.onerror = () => finish(null);
    v.onloadeddata = () => {
      try { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); }
      catch (_) { finish(null); }
    };
    v.onseeked = () => {
      try {
        if (!v.videoWidth || !v.videoHeight) { finish(null); return; }
        const scale  = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight));
        const canvas = document.createElement("canvas");
        canvas.width  = Math.round(v.videoWidth  * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL("image/jpeg", 0.72));
      } catch (_) { finish(null); }
    };
    v.src = url;
  });
}

// ── Photo export helpers: minimal store-only ZIP writer (JPEGs are already compressed). No dependencies. ──
let CRC_TABLE = null;
function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

function buildZip(files) {
  const enc = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const crc  = crc32(f.data);
    const size = f.data.length;

    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, name.length, true);
    lv.setUint16(28, 0, true);
    local.set(name, 30);
    parts.push(local, f.data);

    const cd = new Uint8Array(46 + name.length);
    const cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, name.length, true);
    cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);

    offset += local.length + size;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}

function safeName(s) { return String(s || "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40); }
function stampOf(iso) { return String(iso || "").replace(/[-:T]/g, "").slice(0, 14); }

export default function PledgeBook() {
  const [view,        setView]        = useState("pnm");
  const [submissions, setSubmissions] = useState([]);
  const [points,      setPoints]      = useState(DEFAULT_POINTS);
  const [loading,     setLoading]     = useState(true);

  // Secret PM unlock: Kaylin selected → 5 corner taps → logo tap
  const [cornerCount, setCornerCount] = useState(0);
  const [cornerDone,  setCornerDone]  = useState(false);
  const cornerTimer                   = useRef(null);

  // PNM state machine
  const [pnmScreen,    setPnmScreen]    = useState("name_entry");
  const [pnmName,      setPnmName]      = useState("");
  const [nameInput,    setNameInput]    = useState("");
  const [pinInput,     setPinInput]     = useState("");
  const [pinError,     setPinError]     = useState(false);
  const [form,         setForm]         = useState({ type: "", contactName: "", eventName: "", date: "", notes: "", photo: null });
  const [photoPreview, setPhotoPreview] = useState(null);
  const [formError,    setFormError]    = useState("");
  const [submitting,   setSubmitting]   = useState(false);
  const fileRef = useRef();

  // PM state
  const [pmAuthed,      setPmAuthed]      = useState(false);
  const [pwInput,       setPwInput]       = useState("");
  const [pwError,       setPwError]       = useState(false);
  const [filter,        setFilter]        = useState("pending");
  const [typeFilter,    setTypeFilter]    = useState("all");
  const [pnmFilter,     setPnmFilter]     = useState("");
  const [expandedId,    setExpandedId]    = useState(null);
  const [expandedPhoto, setExpandedPhoto] = useState(null);
  const [showQR,        setShowQR]        = useState(false);
  const [copied,        setCopied]        = useState(false);

  // PM: point value editor
  const [pointsDraft, setPointsDraft] = useState(DEFAULT_POINTS);
  const [pointsSaved, setPointsSaved] = useState(false);
  // Past point-value periods: [{ until: ISO, values: {...} }], oldest first.
  // A submission is worth whatever was in effect when it was submitted.
  const [pointsHistory, setPointsHistory] = useState([]);

  // PM: manual point award
  const [awardPnm,     setAwardPnm]     = useState("");
  const [awardType,    setAwardType]    = useState("");
  const [awardPoints,  setAwardPoints]  = useState("");
  const [awardNote,    setAwardNote]    = useState("");
  const [awardError,   setAwardError]   = useState("");
  const [awardSuccess, setAwardSuccess] = useState(false);
  const [photoZipStatus, setPhotoZipStatus] = useState("");
  // Leaderboard sort: by points (default) or alphabetical
  const [sortAlpha, setSortAlpha] = useState(false);
  // PM kill-switch for PNM activity logging (missing doc = open)
  const [loggingOpen, setLoggingOpen] = useState(true);

  // Scavenger hunt — shared/live config
  const [scavActive, setScavActive] = useState(false);
  const [scavGroups, setScavGroups] = useState([]);
  const [scavPoints, setScavPoints] = useState(DEFAULT_SCAV_POINTS);
  const [scavSubs,   setScavSubs]   = useState([]);
  const [gearCounts, setGearCounts] = useState({});

  // Scavenger hunt — PNM flow
  const [scavGroup,          setScavGroup]          = useState("");
  const [scavTab,            setScavTab]            = useState("tasks");
  const [scavOpenItem,       setScavOpenItem]       = useState(null);
  const [scavPhotoPreview,   setScavPhotoPreview]   = useState(null);
  const [scavPhotoFile,      setScavPhotoFile]      = useState(null);
  const [scavNote,           setScavNote]           = useState("");
  const [scavSubmitError,    setScavSubmitError]    = useState("");
  const [scavSubmittingBusy, setScavSubmittingBusy] = useState(false);
  const [scavVideoSent,      setScavVideoSent]      = useState(false);
  const [scavMediaBusy,      setScavMediaBusy]      = useState(false);
  const scavFileRef = useRef();

  // Scavenger hunt — PM admin
  const [scavPanelOpen,   setScavPanelOpen]   = useState(true);
  const [scavNewGroup,    setScavNewGroup]    = useState("");
  const [scavPointsDraft, setScavPointsDraft] = useState(DEFAULT_SCAV_POINTS);
  const [scavPointsSaved, setScavPointsSaved] = useState(false);
  const [scavFilter,      setScavFilter]      = useState("pending");
  const [scavExpandedId,  setScavExpandedId]  = useState(null);
  const [scavExpandedPhoto, setScavExpandedPhoto] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "submissions"),
      (snap) => {
        setSubmissions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => { console.error("Firestore error:", err); setLoading(false); }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "points"),
      (snap) => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_POINTS, ...snap.data() };
          setPoints(merged);
          setPointsDraft(merged);
        }
      },
      (err) => console.error("Points settings error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "pointsHistory"),
      (snap) => {
        if (snap.exists()) setPointsHistory(snap.data().periods || []);
      },
      (err) => console.error("Points history error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "logging"),
      (snap) => setLoggingOpen(snap.exists() ? snap.data().open !== false : true),
      (err) => console.error("Logging setting error:", err)
    );
    return () => unsub();
  }, []);

  // Scavenger hunt: live settings + data
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "scavengerHunt"),
      (snap) => setScavActive(snap.exists() ? !!snap.data().active : false),
      (err) => console.error("Scav hunt setting error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "scavGroups"),
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().names)) setScavGroups(snap.data().names);
      },
      (err) => console.error("Scav groups error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "scavPoints"),
      (snap) => {
        if (snap.exists()) {
          const merged = { ...DEFAULT_SCAV_POINTS, ...snap.data() };
          setScavPoints(merged);
          setScavPointsDraft(merged);
        }
      },
      (err) => console.error("Scav points error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "scavGears"),
      (snap) => setGearCounts(snap.exists() ? snap.data() : {}),
      (err) => console.error("Scav gears error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "scavSubmissions"),
      (snap) => setScavSubs(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
      (err) => console.error("Scav submissions error:", err)
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("scavGroup");
      if (saved) setScavGroup(saved);
    } catch (_) {}
  }, []);

  // Step 1: corner tap (only when Kaylin is selected in dropdown)
  function handleCornerTap() {
    if (nameInput !== "Kaylin Kramer") return;
    if (cornerDone) return;
    if (cornerTimer.current) clearTimeout(cornerTimer.current);
    const next = cornerCount + 1;
    if (next >= 5) {
      setCornerCount(0);
      setCornerDone(true);
      cornerTimer.current = setTimeout(() => { setCornerDone(false); }, 8000);
    } else {
      setCornerCount(next);
      cornerTimer.current = setTimeout(() => setCornerCount(0), 2000);
    }
  }

  // Step 2: logo tap
  function handleLogoTap() {
    if (cornerDone) {
      if (cornerTimer.current) clearTimeout(cornerTimer.current);
      setCornerDone(false);
      setCornerCount(0);
      setView("pm");
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setPhotoPreview(compressed);
    setForm(f => ({ ...f, photo: compressed }));
  }

  function validateForm() {
    if (!form.type) return "Select an activity type.";
    if (!form.date) return "Select a date.";
    const t = ACTIVITY_TYPES.find(a => a.id === form.type);
    if (t?.detail === "active" && !form.contactName.trim()) return "Enter the active's name.";
    if (t?.detail === "pnm"    && !form.contactName.trim()) return "Enter the other PNM's name.";
    if (t?.detail === "event"  && !form.eventName.trim())   return "Enter the event name.";
    return null;
  }

  function continuePnm() {
    if (!nameInput || pinInput.length !== 5) return;
    if (pinInput !== PNM_PASSWORDS[nameInput]) {
      setPinError(true);
      return;
    }
    setPinError(false);
    setPnmName(nameInput);
    setPnmScreen("home");
  }

  async function toggleLogging() {
    try {
      await setDoc(doc(db, "settings", "logging"), { open: !loggingOpen });
    } catch (e) { console.error("Failed to toggle logging:", e); }
  }

  async function handleSubmit() {
    if (!loggingOpen) { setFormError("Activity logging is closed."); return; }
    const err = validateForm();
    if (err) { setFormError(err); return; }
    setFormError("");
    setSubmitting(true);
    const id  = crypto.randomUUID();
    const sub = {
      pnmName,
      type: form.type, contactName: form.contactName, eventName: form.eventName,
      date: form.date, notes: form.notes,
      hasPhoto: !!form.photo,
      status: "pending",
      submittedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "submissions", id), sub);
      if (form.photo) await setDoc(doc(db, "photos", id), { data: form.photo });
    } catch (e) {
      setFormError("Failed to submit — check your connection and try again.");
      setSubmitting(false);
      return;
    }
    setForm({ type: "", contactName: "", eventName: "", date: "", notes: "", photo: null });
    setPhotoPreview(null);
    setSubmitting(false);
    setPnmScreen("submitted");
  }

  async function decide(id, status) {
    try {
      await updateDoc(doc(db, "submissions", id), { status, decidedAt: new Date().toISOString() });
    } catch (e) { console.error("Update failed:", e); }
  }

  async function toggleExpand(id) {
    if (expandedId === id) { setExpandedId(null); setExpandedPhoto(null); return; }
    setExpandedId(id);
    setExpandedPhoto(null);
    const sub = submissions.find(s => s.id === id);
    if (sub?.hasPhoto) {
      try {
        const snap = await getDoc(doc(db, "photos", id));
        if (snap.exists()) setExpandedPhoto(snap.data().data);
      } catch (_) {}
    }
  }

  function login() {
    if (pwInput === PM_PASSWORD) { setPmAuthed(true); setPwError(false); }
    else setPwError(true);
  }

  // Points a submission is worth, using the values in effect when it was submitted.
  function ptsFor(s) {
    if (s.type === "bonus") return s.bonusPoints || 0;
    const t = new Date(s.submittedAt).getTime();
    const period = pointsHistory.find(p => t < new Date(p.until).getTime());
    return ((period ? period.values : points)[s.type]) || 0;
  }

  // Per-PNM activity breakdown (approved only). Bonus is stored as accumulated points, not a count.
  function pnmBreakdown() {
    const breakdown = {};
    PNM_NAMES.forEach(name => {
      breakdown[name] = { sig_active: 0, interview_active: 0, pnm_interview: 0, event: 0, bonus: 0 };
    });
    submissions.filter(s => s.status === "approved").forEach(s => {
      if (breakdown[s.pnmName] === undefined) return;
      if (s.type === "bonus") {
        breakdown[s.pnmName].bonus += (s.bonusPoints || 0);
      } else {
        breakdown[s.pnmName][s.type] = (breakdown[s.pnmName][s.type] || 0) + 1;
      }
    });
    return breakdown;
  }

  // All PNMs included (0 pts if none approved) — PM eyes only, never rendered for PNMs
  function fullLeaderboard() {
    const tally = {};
    PNM_NAMES.forEach(name => { tally[name] = 0; });
    submissions.filter(s => s.status === "approved").forEach(s => {
      if (tally[s.pnmName] === undefined) return;
      tally[s.pnmName] += ptsFor(s);
    });
    return Object.entries(tally).sort((a, b) => b[1] - a[1]);
  }

  // Class averages across all PNMs (approved only)
  function calcAverages() {
    const bd = pnmBreakdown();
    const n  = PNM_NAMES.length;
    const totals = { sig_active: 0, interview_active: 0, pnm_interview: 0, event: 0, bonus: 0 };
    PNM_NAMES.forEach(name => {
      totals.sig_active       += bd[name].sig_active;
      totals.interview_active += bd[name].interview_active;
      totals.pnm_interview    += bd[name].pnm_interview;
      totals.event            += bd[name].event;
      totals.bonus            += bd[name].bonus;
    });
    return {
      sig_active:       (totals.sig_active       / n).toFixed(1),
      interview_active: (totals.interview_active / n).toFixed(1),
      pnm_interview:    (totals.pnm_interview    / n).toFixed(1),
      event:            (totals.event            / n).toFixed(1),
      total:            (submissions.filter(s => s.status === "approved" && PNM_NAMES.includes(s.pnmName)).reduce((sum, s) => sum + ptsFor(s), 0) / n).toFixed(1),
    };
  }

  function calcMedians() {
    const bd   = pnmBreakdown();
    const lb   = Object.fromEntries(fullLeaderboard());
    const vals = { sig_active: [], interview_active: [], pnm_interview: [], event: [], total: [] };
    PNM_NAMES.forEach(name => {
      const r = bd[name];
      vals.sig_active.push(r.sig_active);
      vals.interview_active.push(r.interview_active);
      vals.pnm_interview.push(r.pnm_interview);
      vals.event.push(r.event);
      vals.total.push(lb[name] || 0);
    });
    function med(arr) {
      const s = [...arr].sort((a, b) => a - b);
      const m = Math.floor(s.length / 2);
      return (s.length % 2 !== 0 ? s[m] : (s[m - 1] + s[m]) / 2).toFixed(1);
    }
    return {
      sig_active:       med(vals.sig_active),
      interview_active: med(vals.interview_active),
      pnm_interview:    med(vals.pnm_interview),
      event:            med(vals.event),
      total:            med(vals.total),
    };
  }

  function copyLink() {
    navigator.clipboard?.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  function exportCSV() {
    const headers = ["Name", "Type", "Contact/Event", "Date", "Notes", "Status", "Points", "Submitted At"];
    const rows = submissions.map(s => [
      s.pnmName,
      s.type === "bonus" ? "Bonus / PM Discretion" : (ACTIVITY_TYPES.find(a => a.id === s.type)?.label || s.type),
      s.contactName || s.eventName || "",
      s.date,
      s.notes || "",
      s.status,
      s.status === "approved" ? ptsFor(s) : "",
      new Date(s.submittedAt).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `theta-tau-submissions-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Download every submitted photo (activities + scav hunt) as one ZIP, oldest first. Skips rejected ones.
  async function downloadAllPhotos() {
    setPhotoZipStatus("Fetching photos…");
    try {
      const [actSnap, scavSnap] = await Promise.all([
        getDocs(collection(db, "photos")),
        getDocs(collection(db, "scavPhotos")),
      ]);
      const files = [];
      const add = (folder, base, id, dataUrl) => {
        const comma = typeof dataUrl === "string" ? dataUrl.indexOf(",") : -1;
        if (comma < 0) return;
        const bin   = atob(dataUrl.slice(comma + 1));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        files.push({ name: `${folder}/${base}_${id.slice(0, 6)}.jpg`, data: bytes });
      };
      actSnap.forEach(d => {
        const s = submissions.find(x => x.id === d.id);
        if (!s || s.status === "rejected") return;
        const label = ACTIVITY_TYPES.find(a => a.id === s.type)?.label || s.type;
        add("activities", `${stampOf(s.submittedAt)}_${safeName(s.pnmName)}_${safeName(label)}`, d.id, d.data().data);
      });
      scavSnap.forEach(d => {
        const s = scavSubs.find(x => x.id === d.id);
        if (!s || s.status === "rejected") return;
        add("scavenger_hunt", `${stampOf(s.submittedAt)}_${safeName(s.group)}_${s.category}${s.number}`, d.id, d.data().data);
      });
      if (files.length === 0) {
        setPhotoZipStatus("No photos found");
        setTimeout(() => setPhotoZipStatus(""), 3000);
        return;
      }
      files.sort((a, b) => a.name.localeCompare(b.name));
      setPhotoZipStatus(`Zipping ${files.length} photos…`);
      const blob = buildZip(files);
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url;
      a.download = `theta-tau-photos-${new Date().toISOString().slice(0,10)}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setPhotoZipStatus(`Downloaded ${files.length} photos ✓`);
      setTimeout(() => setPhotoZipStatus(""), 4000);
    } catch (e) {
      console.error("Photo download failed:", e);
      setPhotoZipStatus("Failed — try again");
    }
  }

  async function savePoints() {
    try {
      const next = {
        interview_active: Number(pointsDraft.interview_active) || 0,
        sig_active:       Number(pointsDraft.sig_active)       || 0,
        pnm_interview:    Number(pointsDraft.pnm_interview)    || 0,
        event:            Number(pointsDraft.event)            || 0,
      };
      const changed = Object.keys(next).some(k => next[k] !== points[k]);
      if (changed) {
        // Freeze the old values for everything submitted up to now.
        await setDoc(doc(db, "settings", "pointsHistory"), {
          periods: [...pointsHistory, { until: new Date().toISOString(), values: { ...points } }],
        });
      }
      await setDoc(doc(db, "settings", "points"), next);
      setPointsSaved(true);
      setTimeout(() => setPointsSaved(false), 2000);
    } catch (e) {
      console.error("Failed to save point values:", e);
    }
  }

  async function submitAward() {
    setAwardError("");
    if (!awardPnm)  { setAwardError("Select a PNM."); return; }
    if (!awardType) { setAwardError("Select an activity type."); return; }
    if (awardType === "bonus" && (awardPoints === "" || isNaN(Number(awardPoints)))) {
      setAwardError("Enter a point value for the bonus.");
      return;
    }
    const id  = crypto.randomUUID();
    const sub = {
      pnmName: awardPnm,
      type: awardType,
      contactName: "", eventName: "",
      date: new Date().toISOString().slice(0, 10),
      notes: awardNote,
      hasPhoto: false,
      status: "approved",
      submittedAt: new Date().toISOString(),
      decidedAt: new Date().toISOString(),
      manualAward: true,
      ...(awardType === "bonus" ? { bonusPoints: Number(awardPoints) } : {}),
    };
    try {
      await setDoc(doc(db, "submissions", id), sub);
      setAwardPnm(""); setAwardType(""); setAwardPoints(""); setAwardNote("");
      setAwardSuccess(true);
      setTimeout(() => setAwardSuccess(false), 2000);
    } catch (e) {
      setAwardError("Failed to award — check your connection and try again.");
    }
  }

  // ── Scavenger hunt: PNM-side helpers ──
  function pickScavGroup(name) {
    setScavGroup(name);
    try { localStorage.setItem("scavGroup", name); } catch (_) {}
  }

  function leaveScavGroup() {
    setScavGroup("");
    try { localStorage.removeItem("scavGroup"); } catch (_) {}
  }

  function scavItemStatus(category, number) {
    const match = scavSubs.find(s => s.group === scavGroup && s.category === category && s.number === number);
    return match ? match.status : null;
  }

  async function handleScavPhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setScavMediaBusy(true);
    try {
      if (file.type.startsWith("video/")) {
        // Can't store video here — save a still frame and flag it for GroupMe.
        const still = await videoStillFrame(file);
        setScavVideoSent(true);
        setScavPhotoPreview(still);
        setScavPhotoFile(still);
      } else {
        const compressed = await compressImage(file);
        setScavPhotoPreview(compressed);
        setScavPhotoFile(compressed);
      }
    } catch (err) {
      console.error("Failed to process media:", err);
    }
    setScavMediaBusy(false);
  }

  function openScavItem(key) {
    setScavOpenItem(key);
    setScavPhotoPreview(null);
    setScavPhotoFile(null);
    setScavVideoSent(false);
    setScavNote("");
    setScavSubmitError("");
  }

  async function submitScavItem(category, number, label) {
    setScavSubmitError("");
    setScavSubmittingBusy(true);
    const id  = crypto.randomUUID();
    const sub = {
      group: scavGroup,
      category, number, label,
      hasPhoto: !!scavPhotoFile,
      videoInGroupMe: scavVideoSent,
      notes: scavNote,
      status: "pending",
      submittedAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, "scavSubmissions", id), sub);
      if (scavPhotoFile) await setDoc(doc(db, "scavPhotos", id), { data: scavPhotoFile });
    } catch (e) {
      console.error("Scav submit failed:", e);
      setScavSubmitError("Failed to submit — check your connection and try again.");
      setScavSubmittingBusy(false);
      return;
    }
    setScavPhotoPreview(null);
    setScavPhotoFile(null);
    setScavVideoSent(false);
    setScavNote("");
    setScavSubmittingBusy(false);
    setScavOpenItem(null);
  }

  // ── Scavenger hunt: PM-side helpers ──
  async function toggleScavHunt() {
    try {
      await setDoc(doc(db, "settings", "scavengerHunt"), { active: !scavActive });
    } catch (e) { console.error("Failed to toggle scavenger hunt:", e); }
  }

  async function addScavGroup() {
    const name = scavNewGroup.trim();
    if (!name || scavGroups.includes(name)) { setScavNewGroup(""); return; }
    try {
      await setDoc(doc(db, "settings", "scavGroups"), { names: [...scavGroups, name] });
      setScavNewGroup("");
    } catch (e) { console.error("Failed to add group:", e); }
  }

  async function removeScavGroup(name) {
    try {
      await setDoc(doc(db, "settings", "scavGroups"), { names: scavGroups.filter(g => g !== name) });
    } catch (e) { console.error("Failed to remove group:", e); }
  }

  async function saveScavPoints() {
    try {
      await setDoc(doc(db, "settings", "scavPoints"), {
        task:     Number(scavPointsDraft.task)     || 0,
        location: Number(scavPointsDraft.location) || 0,
        gear:     Number(scavPointsDraft.gear)      || 0,
      });
      setScavPointsSaved(true);
      setTimeout(() => setScavPointsSaved(false), 2000);
    } catch (e) { console.error("Failed to save scav points:", e); }
  }

  async function setGearCount(group, count) {
    try {
      await setDoc(doc(db, "settings", "scavGears"), { ...gearCounts, [group]: Math.max(0, count) });
    } catch (e) { console.error("Failed to update gear count:", e); }
  }

  async function decideScav(id, status) {
    try {
      await updateDoc(doc(db, "scavSubmissions", id), { status, decidedAt: new Date().toISOString() });
    } catch (e) { console.error("Scav update failed:", e); }
  }

  async function toggleScavExpand(id) {
    if (scavExpandedId === id) { setScavExpandedId(null); setScavExpandedPhoto(null); return; }
    setScavExpandedId(id);
    setScavExpandedPhoto(null);
    const sub = scavSubs.find(s => s.id === id);
    if (sub?.hasPhoto) {
      try {
        const snap = await getDoc(doc(db, "scavPhotos", id));
        if (snap.exists()) setScavExpandedPhoto(snap.data().data);
      } catch (_) {}
    }
  }

  // Standings: union of configured groups + any group name that appears in data,
  // so a removed/renamed group's history never silently disappears.
  function scavStandings() {
    const names = new Set(scavGroups);
    scavSubs.forEach(s => names.add(s.group));
    Object.keys(gearCounts).forEach(g => names.add(g));
    const tally = {};
    names.forEach(g => { tally[g] = { tasks: 0, locations: 0, gears: gearCounts[g] || 0, points: 0 }; });
    scavSubs.filter(s => s.status === "approved").forEach(s => {
      if (!tally[s.group]) return;
      if (s.category === "task")     tally[s.group].tasks += 1;
      if (s.category === "location") tally[s.group].locations += 1;
    });
    Object.keys(tally).forEach(g => {
      const t = tally[g];
      t.points = t.tasks * scavPoints.task + t.locations * scavPoints.location + t.gears * scavPoints.gear;
    });
    return Object.entries(tally).sort((a, b) => b[1].points - a[1].points);
  }

  const pendingCount = submissions.filter(s => s.status === "pending").length;

  // Submissions list: chronological sort (newest first) + status/type/PNM filters
  const visibleSubs = submissions
    .filter(s => filter === "all" || s.status === filter)
    .filter(s => typeFilter === "all" || s.type === typeFilter)
    .filter(s => !pnmFilter || s.pnmName === pnmFilter)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  const selectedType = ACTIVITY_TYPES.find(a => a.id === form.type);
  const shareUrl     = typeof window !== "undefined" ? window.location.href : "";

  const btn = (extra = {}) => ({
    border: "none", cursor: "pointer", fontFamily: "inherit",
    fontWeight: 800, letterSpacing: "0.4px", borderRadius: 4, ...extra,
  });

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh", background:"#F2F0EB", color:"#888", fontFamily:"system-ui" }}>
      Loading…
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#F2F0EB", fontFamily:"'Inter', system-ui, sans-serif" }}>

      {/* HEADER */}
      <div style={{ position:"relative", background:"#1A2035", padding:"0 20px", display:"flex", alignItems:"center", justifyContent:"space-between", height:54 }}>
        <div
          onClick={handleLogoTap}
          style={{ display:"flex", alignItems:"baseline", gap:10, cursor:"default", userSelect:"none" }}
        >
          <span style={{ color: cornerDone ? "#ffffff" : "#C9A84C", fontWeight:800, fontSize:20, transition:"color 0.2s" }}>Θ Τ</span>
          <span style={{ color:"rgba(255,255,255,0.45)", fontSize:12, letterSpacing:"0.6px" }}>Pledge Book</span>
        </div>

        {view === "pm" && (
          <button onClick={() => { setView("pnm"); setPmAuthed(false); setPwInput(""); }}
            style={btn({ fontSize:11, padding:"5px 14px", background:"rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.6)" })}>
            ← PNM View
          </button>
        )}

        {view === "pnm" && (
          <div
            onClick={handleCornerTap}
            style={{ position:"absolute", top:0, right:0, width:64, height:54, cursor:"default", WebkitTapHighlightColor:"transparent" }}
          />
        )}
      </div>

      {/* ── PNM VIEW ── */}
      {view === "pnm" && (
        <div style={{ maxWidth:460, margin:"0 auto", padding:"28px 16px" }}>

          {/* NAME ENTRY */}
          {pnmScreen === "name_entry" && (
            <div style={{ background:"white", borderRadius:8, padding:"44px 28px", textAlign:"center" }}>
              <div style={{ color:"#C9A84C", fontWeight:800, fontSize:34, marginBottom:8 }}>Θ Τ</div>
              <div style={{ fontWeight:800, fontSize:20, color:"#1A2035", marginBottom:4 }}>Welcome, PNM</div>
              <div style={{ color:"#aaa", fontSize:13, marginBottom:28 }}>Select your name and enter your PIN</div>
              <select
                value={nameInput}
                onChange={e => { setNameInput(e.target.value); setPinInput(""); setPinError(false); }}
                style={{ width:"100%", padding:"10px 14px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:15, fontFamily:"inherit", marginBottom:12, background:"white", color: nameInput ? "#1A2035" : "#aaa" }}
              >
                <option value="">Select your name…</option>
                {PNM_NAMES.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                value={pinInput}
                onChange={e => { setPinInput(e.target.value.replace(/\D/g, "").slice(0, 5)); setPinError(false); }}
                onKeyDown={e => e.key === "Enter" && continuePnm()}
                placeholder="5-digit PIN"
                style={{ width:"100%", padding:"10px 14px", border:`1px solid ${pinError ? "#B83232" : "#E0DDD5"}`, borderRadius:4, fontSize:16, fontFamily:"inherit", marginBottom:8, letterSpacing:"5px", textAlign:"center" }}
              />
              {pinError && <div style={{ color:"#B83232", fontSize:12, marginBottom:8 }}>Wrong PIN — try again</div>}
              <button
                disabled={!nameInput || pinInput.length !== 5}
                onClick={continuePnm}
                style={btn({ width:"100%", padding:12, fontSize:13, marginTop:4, background: (nameInput && pinInput.length===5) ? "#1A2035" : "#ddd", color: (nameInput && pinInput.length===5) ? "#C9A84C" : "#aaa", cursor: (nameInput && pinInput.length===5) ? "pointer" : "not-allowed" })}
              >CONTINUE</button>
            </div>
          )}

          {/* HOME SCREEN */}
          {pnmScreen === "home" && (
            <div>
              <div style={{ marginBottom:22 }}>
                <div style={{ fontWeight:800, fontSize:22, color:"#1A2035" }}>Hey, {pnmName.split(" ")[0]} 👋</div>
                <div style={{ color:"#aaa", fontSize:13, marginTop:2 }}>Log your pledge activities below</div>
              </div>

              {loggingOpen ? (
                <button onClick={() => setPnmScreen("form")} style={btn({ width:"100%", padding:14, fontSize:14, background:"#1A2035", color:"#C9A84C", marginBottom:10 })}>
                  + LOG ACTIVITY
                </button>
              ) : (
                <div style={{ background:"#EDEBE3", borderRadius:6, padding:"14px 16px", marginBottom:10, textAlign:"center" }}>
                  <div style={{ fontWeight:800, fontSize:14, color:"#888" }}>🔒 Logging is closed</div>
                  <div style={{ fontSize:12, color:"#aaa", marginTop:3 }}>Pledging is wrapping up — no new activities can be logged.</div>
                </div>
              )}
              <button onClick={() => setPnmScreen("scav")} style={btn({ width:"100%", padding:14, fontSize:14, background: scavActive ? "#C9A84C" : "#EDEBE3", color: scavActive ? "#1A2035" : "#aaa", marginBottom:10 })}>
                🗺️ {scavActive ? "SCAVENGER HUNT — LIVE" : "Scavenger Hunt"}
              </button>
              {/* Own activity list — no points; PM manual awards stay hidden */}
              {(() => {
                const mine = submissions
                  .filter(s => s.pnmName === pnmName && !s.manualAward && s.type !== "bonus")
                  .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
                const waiting = mine.filter(s => s.status === "pending").length;
                return (
                  <div style={{ marginTop:20 }}>
                    <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px", marginBottom:2 }}>MY ACTIVITIES</div>
                    <div style={{ color:"#bbb", fontSize:12, marginBottom:10 }}>
                      {mine.length} logged{waiting > 0 ? ` · ${waiting} waiting on PM review` : ""}
                    </div>
                    {mine.length === 0 ? (
                      <div style={{ background:"white", borderRadius:8, padding:"28px 20px", textAlign:"center", color:"#ccc", fontSize:13 }}>
                        Nothing logged yet
                      </div>
                    ) : (
                      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                        {mine.map(sub => {
                          const t = ACTIVITY_TYPES.find(a => a.id === sub.type);
                          const who = sub.contactName || sub.eventName || "";
                          return (
                            <div key={sub.id} style={{ background:"white", borderRadius:6, borderLeft:`4px solid ${STATUS_COLORS[sub.status] || "#ccc"}`, padding:"10px 12px" }}>
                              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:10 }}>
                                <div style={{ fontWeight:700, fontSize:14, color:"#1A2035" }}>{t ? `${t.icon} ${t.label}` : sub.type}</div>
                                <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:STATUS_BG[sub.status], color:STATUS_COLORS[sub.status], fontWeight:700, flexShrink:0, textTransform:"capitalize" }}>
                                  {sub.status}
                                </span>
                              </div>
                              {who && <div style={{ fontSize:13, color:"#555", marginTop:3 }}>{who}</div>}
                              <div style={{ fontSize:11, color:"#bbb", marginTop:3 }}>
                                {sub.date}{sub.notes ? ` · ${sub.notes}` : ""}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
              <button onClick={() => { setPnmName(""); setNameInput(""); setPinInput(""); setPnmScreen("name_entry"); setCornerCount(0); setCornerDone(false); }}
                style={btn({ width:"100%", padding:9, fontSize:12, background:"none", color:"#bbb", fontWeight:400, marginTop:4 })}>
                Not {pnmName.split(" ")[0]}? Switch name
              </button>
            </div>
          )}

          {/* SCAVENGER HUNT */}
          {pnmScreen === "scav" && (
            <div>
              <button onClick={() => { setPnmScreen("home"); setScavOpenItem(null); setScavPhotoPreview(null); setScavPhotoFile(null); setScavNote(""); setScavSubmitError(""); }}
                style={btn({ background:"none", color:"#888", fontSize:13, marginBottom:14, fontWeight:600, padding:0 })}>
                ← Back
              </button>

              {!scavActive ? (
                <div style={{ background:"white", borderRadius:8, padding:"40px 24px", textAlign:"center" }}>
                  <div style={{ fontSize:40, marginBottom:10 }}>🗺️</div>
                  <div style={{ fontWeight:800, fontSize:18, color:"#1A2035", marginBottom:6 }}>Scavenger hunt isn't live</div>
                  <div style={{ color:"#aaa", fontSize:13 }}>Check back once your PM starts the hunt.</div>
                </div>
              ) : !scavGroup ? (
                <div>
                  <div style={{ fontWeight:800, fontSize:20, color:"#1A2035", marginBottom:4 }}>Pick your group</div>
                  <div style={{ color:"#aaa", fontSize:12, marginBottom:16 }}>You can only submit for one group</div>
                  {scavGroups.length === 0 ? (
                    <div style={{ background:"white", borderRadius:8, padding:24, textAlign:"center", color:"#ccc", fontSize:14 }}>
                      No groups set up yet — ask your PM.
                    </div>
                  ) : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {scavGroups.map(g => (
                        <button key={g} onClick={() => pickScavGroup(g)} style={btn({ padding:14, background:"white", color:"#1A2035", border:"1px solid #E0DDD5", fontSize:14, textAlign:"left" })}>
                          {g}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:2 }}>
                    <div style={{ fontWeight:800, fontSize:20, color:"#1A2035" }}>{scavGroup}</div>
                    <button onClick={leaveScavGroup} style={btn({ background:"none", color:"#bbb", fontSize:11, fontWeight:600, padding:0 })}>
                      switch group
                    </button>
                  </div>
                  {(() => {
                    const mine = scavSubs.filter(s => s.group === scavGroup);
                    const approvedPts = mine.filter(s => s.status === "approved")
                      .reduce((sum, s) => sum + (s.category === "task" ? scavPoints.task : scavPoints.location), 0);
                    const pendingCt = mine.filter(s => s.status === "pending").length;
                    return (
                      <div style={{ color:"#aaa", fontSize:12, marginBottom:14 }}>
                        {approvedPts} pts approved{pendingCt > 0 ? ` · ${pendingCt} pending` : ""}
                      </div>
                    );
                  })()}

                  <div style={{ background:"#FDF8EC", border:"1px solid #F0E6C8", borderRadius:6, padding:"10px 14px", marginBottom:14, fontSize:12, color:"#8a6d1f" }}>
                    🔩 <strong>Bonus:</strong> hidden {SCAV_BONUS_ITEM_LABEL} around campus. Bring any you find back to the tower by 6:30 for bonus tallies — no need to submit these here.
                  </div>

                  <div style={{ display:"flex", gap:8, marginBottom:14 }}>
                    <button onClick={() => setScavTab("tasks")} style={btn({ flex:1, padding:10, borderRadius:20, fontSize:13, background: scavTab==="tasks" ? "#1A2035" : "white", color: scavTab==="tasks" ? "#C9A84C" : "#888", border: scavTab==="tasks" ? "none" : "1px solid #E0DDD5" })}>
                      Tasks ({scavPoints.task}pt)
                    </button>
                    <button onClick={() => setScavTab("locations")} style={btn({ flex:1, padding:10, borderRadius:20, fontSize:13, background: scavTab==="locations" ? "#1A2035" : "white", color: scavTab==="locations" ? "#C9A84C" : "#888", border: scavTab==="locations" ? "none" : "1px solid #E0DDD5" })}>
                      Locations ({scavPoints.location}pt)
                    </button>
                  </div>

                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    {(scavTab === "tasks" ? SCAV_TASKS : SCAV_LOCATIONS).map(item => {
                      const category = scavTab === "tasks" ? "task" : "location";
                      const status   = scavItemStatus(category, item.num);
                      const key      = `${category}-${item.num}`;
                      const isOpen   = scavOpenItem === key;
                      const locked   = status === "pending" || status === "approved";
                      return (
                        <div key={key} style={{ background:"white", borderRadius:6, overflow:"hidden" }}>
                          <div
                            onClick={() => { if (locked) return; isOpen ? setScavOpenItem(null) : openScavItem(key); }}
                            style={{ padding:"12px 14px", display:"flex", alignItems:"center", gap:10, cursor: locked ? "default" : "pointer" }}
                          >
                            <div style={{ width:22, textAlign:"center", fontSize:11, color:"#ccc", fontWeight:700, flexShrink:0 }}>{item.num}</div>
                            <div style={{ flex:1, fontSize:13, color:"#1A2035", fontWeight: status ? 400 : 600 }}>{item.label}</div>
                            {status ? (
                              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:STATUS_BG[status], color:STATUS_COLORS[status], fontWeight:700, flexShrink:0 }}>
                                {status}
                              </span>
                            ) : (
                              <span style={{ fontSize:16, color:"#C9A84C", flexShrink:0 }}>{isOpen ? "▲" : "+"}</span>
                            )}
                          </div>
                          {isOpen && !locked && (
                            <div style={{ padding:"0 14px 14px" }}>
                              <div
                                onClick={() => scavFileRef.current?.click()}
                                style={{ border:"2px dashed #E0DDD5", borderRadius:6, padding:"14px", textAlign:"center", cursor:"pointer", background:scavPhotoPreview ? "#111" : "#FAFAF8", minHeight:60, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", overflow:"hidden", marginBottom:8 }}
                              >
                                {scavPhotoPreview ? (
                                  <img src={scavPhotoPreview} alt="Preview" style={{ maxWidth:"100%", maxHeight:120, borderRadius:4, objectFit:"contain" }} />
                                ) : (
                                  <div style={{ fontSize:12, color:"#aaa" }}>
                                    {scavMediaBusy ? "Processing…" : "📷 Attach photo or video"}
                                  </div>
                                )}
                                <input ref={scavFileRef} type="file" accept="image/*,video/*" onChange={handleScavPhoto} style={{ display:"none" }} />
                              </div>
                              <label style={{ display:"flex", alignItems:"flex-start", gap:8, fontSize:12, color:"#8a6d1f", background:"#FDF8EC", border:"1px solid #F0E6C8", borderRadius:6, padding:"8px 10px", marginBottom:8, cursor:"pointer" }}>
                                <input type="checkbox" checked={scavVideoSent} onChange={e => setScavVideoSent(e.target.checked)} style={{ marginTop:2 }} />
                                <span>
                                  🎥 <strong>Video proof:</strong> videos can't upload here (we keep a still frame). Send the full video in your team GroupMe and check this box.
                                </span>
                              </label>
                              <textarea value={scavNote} onChange={e => setScavNote(e.target.value)} rows={2}
                                placeholder="Note (optional)"
                                style={{ width:"100%", padding:"8px 10px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:13, resize:"vertical", fontFamily:"inherit", color:"#1A2035", marginBottom:8 }} />
                              {scavSubmitError && <div style={{ color:"#B83232", fontSize:12, fontWeight:600, marginBottom:8 }}>{scavSubmitError}</div>}
                              <button
                                onClick={() => submitScavItem(category, item.num, item.label)}
                                disabled={scavSubmittingBusy}
                                style={btn({ width:"100%", padding:10, fontSize:12, background: scavSubmittingBusy ? "#aaa" : "#1A2035", color:"#C9A84C" })}
                              >
                                {scavSubmittingBusy ? "SUBMITTING…" : "MARK DONE"}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FORM */}
          {pnmScreen === "form" && !loggingOpen && (
            <div style={{ background:"white", borderRadius:8, padding:"44px 28px", textAlign:"center" }}>
              <div style={{ fontSize:40, marginBottom:10 }}>🔒</div>
              <div style={{ fontWeight:800, fontSize:18, color:"#1A2035", marginBottom:6 }}>Logging is closed</div>
              <div style={{ color:"#aaa", fontSize:13, marginBottom:22 }}>Pledging is wrapping up — no new activities can be logged.</div>
              <button onClick={() => setPnmScreen("home")} style={btn({ padding:"10px 28px", background:"#1A2035", color:"#C9A84C", fontSize:13 })}>
                BACK TO HOME
              </button>
            </div>
          )}
          {pnmScreen === "form" && loggingOpen && (
            <div>
              <button onClick={() => setPnmScreen("home")} style={btn({ background:"none", color:"#888", fontSize:13, marginBottom:14, fontWeight:600, padding:0 })}>
                ← Back
              </button>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:14 }}>
                {ACTIVITY_TYPES.map(a => (
                  <div key={a.id} onClick={() => setForm(f => ({ ...f, type:a.id }))} style={{
                    background: form.type===a.id ? "#1A2035" : "white",
                    borderRadius:6, padding:"12px 14px", cursor:"pointer",
                    border:`2px solid ${form.type===a.id ? "#C9A84C" : "transparent"}`,
                  }}>
                    <div style={{ fontSize:20, marginBottom:6 }}>{a.icon}</div>
                    <div style={{ fontSize:12, fontWeight:700, color:form.type===a.id ? "white" : "#1A2035", lineHeight:1.3 }}>{a.label}</div>
                  </div>
                ))}
              </div>
              <div style={{ background:"white", borderRadius:8, padding:22, display:"flex", flexDirection:"column", gap:14 }}>
                {selectedType?.detail === "active" && (
                  <Field label="Active's name" required>
                    <Input value={form.contactName} onChange={v => setForm(f => ({ ...f, contactName:v }))} placeholder="Which active?" />
                  </Field>
                )}
                {selectedType?.detail === "pnm" && (
                  <Field label="Other PNM's name" required>
                    <Input value={form.contactName} onChange={v => setForm(f => ({ ...f, contactName:v }))} placeholder="Who'd you interview with?" />
                  </Field>
                )}
                {selectedType?.detail === "event" && (
                  <Field label="Event name" required>
                    <Input value={form.eventName} onChange={v => setForm(f => ({ ...f, eventName:v }))} placeholder="e.g. Brotherhood Night" />
                  </Field>
                )}
                <Field label="Date" required>
                  <Input type="date" value={form.date} onChange={v => setForm(f => ({ ...f, date:v }))} />
                </Field>
                <Field label="Photo">
                  <div
                    onClick={() => fileRef.current?.click()}
                    style={{ border:"2px dashed #E0DDD5", borderRadius:6, padding:"20px", textAlign:"center", cursor:"pointer", background:photoPreview ? "#111" : "#FAFAF8", minHeight:90, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", overflow:"hidden" }}
                  >
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" style={{ maxWidth:"100%", maxHeight:180, borderRadius:4, objectFit:"contain" }} />
                    ) : (
                      <>
                        <div style={{ fontSize:26, marginBottom:6 }}>📷</div>
                        <div style={{ fontSize:13, color:"#aaa" }}>Tap to upload a photo</div>
                      </>
                    )}
                    <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display:"none" }} />
                  </div>
                  {photoPreview && (
                    <button onClick={() => { setPhotoPreview(null); setForm(f => ({ ...f, photo:null })); }}
                      style={btn({ fontSize:11, color:"#B83232", background:"none", fontWeight:600, padding:"4px 0", marginTop:4 })}>
                      Remove photo
                    </button>
                  )}
                </Field>
                <Field label="Notes for PM">
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes:e.target.value }))}
                    placeholder="Anything to add about this activity…" rows={3}
                    style={{ width:"100%", padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, resize:"vertical", fontFamily:"inherit", color:"#1A2035" }} />
                </Field>
                {formError && <div style={{ color:"#B83232", fontSize:13, fontWeight:600 }}>{formError}</div>}
                <button onClick={handleSubmit} disabled={submitting} style={btn({ padding:12, fontSize:13, background:submitting ? "#aaa" : "#1A2035", color:"#C9A84C", cursor:submitting ? "not-allowed" : "pointer" })}>
                  {submitting ? "SUBMITTING…" : "SUBMIT FOR VERIFICATION"}
                </button>
              </div>
            </div>
          )}

          {/* SUBMITTED */}
          {pnmScreen === "submitted" && (
            <div style={{ background:"white", borderRadius:8, padding:"48px 28px", textAlign:"center" }}>
              <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
              <div style={{ fontWeight:800, fontSize:20, color:"#1A2035", marginBottom:8 }}>Logged</div>
              <div style={{ color:"#aaa", fontSize:14, marginBottom:28 }}>In the queue — your PM will verify it soon.</div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                <button onClick={() => setPnmScreen("home")} style={btn({ padding:"10px 28px", background:"#1A2035", color:"#C9A84C", fontSize:13 })}>
                  BACK TO HOME
                </button>
                {loggingOpen && (
                  <button onClick={() => setPnmScreen("form")} style={btn({ padding:"10px 28px", background:"none", color:"#888", border:"1px solid #E0DDD5", fontWeight:600, fontSize:13 })}>
                    Log Another
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PM VIEW ── */}
      {view === "pm" && (
        <div style={{ maxWidth:720, margin:"0 auto", padding:"28px 16px" }}>
          {!pmAuthed ? (
            <div style={{ maxWidth:320, margin:"0 auto", background:"white", borderRadius:8, padding:"40px 28px" }}>
              <div style={{ fontWeight:800, fontSize:18, color:"#1A2035", marginBottom:4 }}>PM Access</div>
              <div style={{ color:"#aaa", fontSize:13, marginBottom:22 }}>Pledge Master only</div>
              <input type="password" value={pwInput} onChange={e => setPwInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && login()} placeholder="Password"
                style={{ width:"100%", padding:"10px 12px", border:`1px solid ${pwError ? "#B83232" : "#E0DDD5"}`, borderRadius:4, fontSize:14, fontFamily:"inherit", marginBottom:8 }} />
              {pwError && <div style={{ color:"#B83232", fontSize:12, marginBottom:8 }}>Wrong password</div>}
              <button onClick={login} style={btn({ width:"100%", padding:10, background:"#1A2035", color:"#C9A84C", fontSize:13 })}>
                LOGIN
              </button>
            </div>
          ) : (
            <div>
              {/* Activity logging kill-switch */}
              <div style={{ background:"white", borderRadius:8, padding:"14px 18px", marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px", marginBottom:4 }}>📝 PNM ACTIVITY LOGGING</div>
                <div style={{ fontSize:12, color:"#aaa", marginBottom:10 }}>
                  {loggingOpen ? "Open — PNMs can log activities." : "Closed — PNMs can't log new activities."}
                </div>
                <button onClick={toggleLogging} style={btn({ width:"100%", padding:13, fontSize:13, background: loggingOpen ? "#B83232" : "#2E8B57", color:"white" })}>
                  {loggingOpen ? "🔒 CLOSE LOGGING" : "🔓 REOPEN LOGGING"}
                </button>
              </div>

              {/* Scavenger Hunt admin panel */}
              <div style={{ background:"white", borderRadius:8, padding:"14px 18px", marginBottom:14 }}>
                <div onClick={() => setScavPanelOpen(o => !o)} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer" }}>
                  <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px" }}>🗺️ SCAVENGER HUNT</div>
                  <span style={{ fontSize:11, color:"#bbb" }}>{scavPanelOpen ? "▲" : "▼"}</span>
                </div>

                {scavPanelOpen && (
                  <div style={{ marginTop:14 }}>
                    <button onClick={toggleScavHunt} style={btn({ width:"100%", padding:13, fontSize:13, marginBottom:14, background: scavActive ? "#B83232" : "#2E8B57", color:"white" })}>
                      {scavActive ? "⏹ STOP SCAVENGER HUNT" : "▶ START SCAVENGER HUNT"}
                    </button>

                    {/* Groups */}
                    <div style={{ marginBottom:16 }}>
                      <div style={{ fontSize:11, fontWeight:700, color:"#888", marginBottom:8 }}>GROUPS</div>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:8 }}>
                        {scavGroups.map(g => (
                          <span key={g} style={{ display:"flex", alignItems:"center", gap:6, padding:"5px 10px", background:"#F5F4F0", borderRadius:20, fontSize:12, color:"#1A2035", fontWeight:600 }}>
                            {g}
                            <span onClick={() => removeScavGroup(g)} style={{ cursor:"pointer", color:"#B83232", fontWeight:800 }}>✕</span>
                          </span>
                        ))}
                        {scavGroups.length === 0 && <span style={{ fontSize:12, color:"#ccc" }}>No groups yet</span>}
                      </div>
                      <div style={{ display:"flex", gap:6 }}>
                        <input value={scavNewGroup} onChange={e => setScavNewGroup(e.target.value)}
                          onKeyDown={e => e.key === "Enter" && addScavGroup()}
                          placeholder="New group name"
                          style={{ flex:1, padding:"8px 10px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:13, fontFamily:"inherit" }} />
                        <button onClick={addScavGroup} style={btn({ padding:"8px 16px", background:"#1A2035", color:"#C9A84C", fontSize:12 })}>Add</button>
                      </div>
                    </div>

                    {/* Point values */}
                    <div style={{ marginBottom:16 }}>
                      <div style={{ fontSize:11, fontWeight:700, color:"#888", marginBottom:8 }}>POINT VALUES</div>
                      <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10, marginBottom:10 }}>
                        {[
                          { key:"task",     label:"Task" },
                          { key:"location", label:"Location" },
                          { key:"gear",     label:"Gear" },
                        ].map(({ key, label }) => (
                          <div key={key}>
                            <div style={{ fontSize:11, color:"#aaa", fontWeight:600, marginBottom:4 }}>{label}</div>
                            <input type="number" step="0.5" value={scavPointsDraft[key]}
                              onChange={e => setScavPointsDraft(p => ({ ...p, [key]: e.target.value }))}
                              style={{ width:"100%", padding:"7px 10px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", color:"#1A2035" }} />
                          </div>
                        ))}
                      </div>
                      <button onClick={saveScavPoints} style={btn({ padding:"7px 18px", background:"#1A2035", color:"#C9A84C", fontSize:11 })}>
                        {scavPointsSaved ? "Saved ✓" : "Save"}
                      </button>
                    </div>

                    {/* Standings */}
                    <div style={{ marginBottom:16, overflowX:"auto" }}>
                      <div style={{ fontSize:11, fontWeight:700, color:"#888", marginBottom:8 }}>STANDINGS</div>
                      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                        <thead>
                          <tr style={{ borderBottom:"2px solid #E0DDD5" }}>
                            <th style={{ textAlign:"left", padding:"4px 8px 6px 0", color:"#1A2035", fontWeight:800 }}>Group</th>
                            <th style={{ textAlign:"center", padding:"4px 6px 6px", color:"#555", fontWeight:700 }}>Tasks</th>
                            <th style={{ textAlign:"center", padding:"4px 6px 6px", color:"#555", fontWeight:700 }}>Locations</th>
                            <th style={{ textAlign:"center", padding:"4px 6px 6px", color:"#555", fontWeight:700 }}>🔩 Gears</th>
                            <th style={{ textAlign:"center", padding:"4px 0 6px 6px", color:"#C9A84C", fontWeight:700 }}>Pts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {scavStandings().map(([group, s], i) => (
                            <tr key={group} style={{ borderBottom:"1px solid #F5F4F0", background: i % 2 === 0 ? "transparent" : "#FAFAF8" }}>
                              <td style={{ padding:"6px 8px 6px 0", color:"#1A2035", fontWeight:600, whiteSpace:"nowrap" }}>{group}</td>
                              <td style={{ textAlign:"center", padding:"6px" }}>{s.tasks || "—"}</td>
                              <td style={{ textAlign:"center", padding:"6px" }}>{s.locations || "—"}</td>
                              <td style={{ textAlign:"center", padding:"6px" }}>
                                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:4 }}>
                                  <button onClick={() => setGearCount(group, (gearCounts[group]||0) - 1)} style={btn({ padding:"1px 7px", background:"#F5F4F0", color:"#888", fontSize:11 })}>−</button>
                                  <span style={{ minWidth:14, display:"inline-block", textAlign:"center" }}>{gearCounts[group] || 0}</span>
                                  <button onClick={() => setGearCount(group, (gearCounts[group]||0) + 1)} style={btn({ padding:"1px 7px", background:"#F5F4F0", color:"#888", fontSize:11 })}>+</button>
                                </div>
                              </td>
                              <td style={{ textAlign:"center", padding:"6px 0 6px 6px", color:"#C9A84C", fontWeight:800 }}>{s.points || "—"}</td>
                            </tr>
                          ))}
                          {scavStandings().length === 0 && (
                            <tr><td colSpan={5} style={{ padding:12, textAlign:"center", color:"#ccc" }}>No groups yet</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Submission review */}
                    <div>
                      <div style={{ fontSize:11, fontWeight:700, color:"#888", marginBottom:8 }}>SUBMISSIONS</div>
                      <div style={{ display:"flex", gap:6, marginBottom:10, flexWrap:"wrap" }}>
                        {["pending","approved","rejected","all"].map(f => (
                          <button key={f} onClick={() => setScavFilter(f)} style={btn({
                            padding:"5px 14px", borderRadius:20, fontSize:12,
                            background: scavFilter===f ? "#1A2035" : "white",
                            color: scavFilter===f ? "#C9A84C" : "#888",
                            border: scavFilter===f ? "none" : "1px solid #E0DDD5",
                            textTransform:"capitalize",
                          })}>{f}</button>
                        ))}
                      </div>
                      {(() => {
                        const list = scavSubs
                          .filter(s => scavFilter === "all" || s.status === scavFilter)
                          .sort((a,b) => new Date(b.submittedAt) - new Date(a.submittedAt));
                        if (list.length === 0) {
                          return <div style={{ padding:24, textAlign:"center", color:"#ccc", fontSize:13 }}>No submissions here</div>;
                        }
                        return (
                          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                            {list.map(sub => {
                              const expanded = scavExpandedId === sub.id;
                              const hasDetail = sub.notes || sub.hasPhoto;
                              return (
                                <div key={sub.id} style={{ borderRadius:6, borderLeft:`4px solid ${STATUS_COLORS[sub.status]}`, background:"#FAFAF8" }}>
                                  <div style={{ padding:"10px 12px", display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:10 }}>
                                    <div style={{ flex:1, minWidth:0 }}>
                                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                                        <span style={{ fontWeight:800, fontSize:14, color:"#1A2035" }}>{sub.group}</span>
                                        <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:STATUS_BG[sub.status], color:STATUS_COLORS[sub.status], fontWeight:700 }}>{sub.status}</span>
                                        {sub.hasPhoto && <span style={{ fontSize:12 }}>📷</span>}
                                        {sub.videoInGroupMe && <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:"#FDF8EC", color:"#8a6d1f", fontWeight:700 }}>🎥 video in GroupMe</span>}
                                      </div>
                                      <div style={{ fontSize:12, color:"#555", marginTop:3 }}>
                                        {sub.category === "task" ? "🎯 Task" : "📍 Location"} #{sub.number} — {sub.label}
                                      </div>
                                      <div style={{ fontSize:10, color:"#ccc", marginTop:3 }}>{new Date(sub.submittedAt).toLocaleString()}</div>
                                    </div>
                                    <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5, flexShrink:0 }}>
                                      {sub.status === "pending" ? (
                                        <div style={{ display:"flex", gap:5 }}>
                                          <button onClick={() => decideScav(sub.id,"approved")} style={btn({ padding:"5px 10px", background:"#2E8B57", color:"white", fontSize:11 })}>✓</button>
                                          <button onClick={() => decideScav(sub.id,"rejected")} style={btn({ padding:"5px 10px", background:"#B83232", color:"white", fontSize:11 })}>✗</button>
                                        </div>
                                      ) : (
                                        <button onClick={() => decideScav(sub.id,"pending")} style={btn({ padding:"3px 8px", background:"none", color:"#ccc", border:"1px solid #E0DDD5", fontSize:10, fontWeight:600 })}>undo</button>
                                      )}
                                      {hasDetail && (
                                        <button onClick={() => toggleScavExpand(sub.id)} style={btn({ background:"none", color:"#bbb", fontSize:11, fontWeight:600, padding:0 })}>
                                          {expanded ? "▲ less" : "▼ more"}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                  {expanded && (
                                    <div style={{ padding:"0 12px 10px", borderTop:"1px solid #F0EFE9" }}>
                                      {sub.notes && <div style={{ fontSize:12, color:"#666", fontStyle:"italic", margin:"8px 0 0", borderLeft:"2px solid #E0DDD5", paddingLeft:8 }}>"{sub.notes}"</div>}
                                      {sub.hasPhoto && !scavExpandedPhoto && <div style={{ fontSize:12, color:"#bbb", marginTop:8 }}>Loading photo…</div>}
                                      {sub.hasPhoto && scavExpandedPhoto && <img src={scavExpandedPhoto} alt="Proof" style={{ maxWidth:"100%", borderRadius:6, marginTop:8 }} />}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>

              {/* Status stat cards */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:10 }}>
                {["pending","approved","rejected"].map(key => (
                  <div key={key} onClick={() => setFilter(key)} style={{ background:filter===key ? "#1A2035" : "white", borderRadius:6, padding:"14px 16px", cursor:"pointer", borderBottom:`3px solid ${STATUS_COLORS[key]}` }}>
                    <div style={{ fontSize:26, fontWeight:800, color:filter===key ? STATUS_COLORS[key] : "#1A2035" }}>
                      {submissions.filter(s => s.status===key).length}
                    </div>
                    <div style={{ fontSize:12, color:filter===key ? "rgba(255,255,255,0.45)" : "#aaa", fontWeight:600, marginTop:2, textTransform:"capitalize" }}>{key}</div>
                  </div>
                ))}
              </div>

              {/* Point value editor */}
              <div style={{ background:"white", borderRadius:8, padding:"14px 18px", marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px", marginBottom:12 }}>ACTIVITY POINT VALUES</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(130px, 1fr))", gap:10, marginBottom:12 }}>
                  {ACTIVITY_TYPES.map(a => (
                    <div key={a.id}>
                      <div style={{ fontSize:11, color:"#888", fontWeight:600, marginBottom:4 }}>{a.icon} {a.label}</div>
                      <input
                        type="number"
                        step="0.5"
                        value={pointsDraft[a.id]}
                        onChange={e => setPointsDraft(p => ({ ...p, [a.id]: e.target.value }))}
                        style={{ width:"100%", padding:"7px 10px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", color:"#1A2035" }}
                      />
                    </div>
                  ))}
                </div>
                <button onClick={savePoints} style={btn({ padding:"8px 20px", background:"#1A2035", color:"#C9A84C", fontSize:12 })}>
                  {pointsSaved ? "Saved ✓" : "Save Point Values"}
                </button>
              </div>

              {/* Manual point award */}
              <div style={{ background:"white", borderRadius:8, padding:"14px 18px", marginBottom:14 }}>
                <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px", marginBottom:4 }}>AWARD POINTS MANUALLY</div>
                <div style={{ fontSize:11, color:"#bbb", marginBottom:12 }}>Log an already-approved activity for a PNM directly — e.g. helping clean up, going above and beyond, etc.</div>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <select value={awardPnm} onChange={e => setAwardPnm(e.target.value)}
                    style={{ padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", background:"white", color: awardPnm ? "#1A2035" : "#aaa" }}>
                    <option value="">Select PNM…</option>
                    {PNM_NAMES.map(name => <option key={name} value={name}>{name}</option>)}
                  </select>
                  <select value={awardType} onChange={e => setAwardType(e.target.value)}
                    style={{ padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", background:"white", color: awardType ? "#1A2035" : "#aaa" }}>
                    <option value="">Select activity type…</option>
                    {ACTIVITY_TYPES.map(a => <option key={a.id} value={a.id}>{a.icon} {a.label} (+{points[a.id]})</option>)}
                    <option value="bonus">🌟 Bonus — custom point value</option>
                  </select>
                  {awardType === "bonus" && (
                    <input type="number" step="0.5" value={awardPoints} onChange={e => setAwardPoints(e.target.value)}
                      placeholder="Points to award"
                      style={{ padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", color:"#1A2035" }} />
                  )}
                  <textarea value={awardNote} onChange={e => setAwardNote(e.target.value)} rows={2}
                    placeholder="Reason / note (kept in your PM records)"
                    style={{ padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, resize:"vertical", fontFamily:"inherit", color:"#1A2035" }} />
                  {awardError && <div style={{ color:"#B83232", fontSize:12, fontWeight:600 }}>{awardError}</div>}
                  <button onClick={submitAward} style={btn({ padding:11, background:"#2E8B57", color:"white", fontSize:13 })}>
                    {awardSuccess ? "Awarded ✓" : "Award Points"}
                  </button>
                </div>
              </div>

              {/* Class stats row (mean + median) */}
              {(() => {
                const avg = calcAverages();
                const med = calcMedians();
                const metrics = [
                  { label:"Pts",          avg: avg.total,            med: med.total,            color:"#C9A84C" },
                  { label:"Events",       avg: avg.event,             med: med.event,            color:"#D9822B" },
                  { label:"Interviews",   avg: avg.interview_active, med: med.interview_active, color:"#4A90D9" },
                  { label:"Sigs",         avg: avg.sig_active,       med: med.sig_active,       color:"#7B5EA7" },
                  { label:"PNM 1-on-1s",  avg: avg.pnm_interview,    med: med.pnm_interview,    color:"#2E8B57" },
                ];
                return (
                  <div style={{ background:"white", borderRadius:8, padding:"12px 18px", marginBottom:14 }}>
                    <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px", marginBottom:10 }}>CLASS STATS (PER PNM, APPROVED)</div>
                    <div style={{ display:"flex", gap:0, flexWrap:"wrap" }}>
                      {metrics.map(({ label, avg: a, med: m, color }) => (
                        <div key={label} style={{ flex:"1 1 80px", textAlign:"center", padding:"4px 8px" }}>
                          <div style={{ fontSize:20, fontWeight:800, color }}>{a}</div>
                          <div style={{ fontSize:9, color:"#ccc", fontWeight:600, marginTop:1 }}>mean</div>
                          <div style={{ fontSize:14, fontWeight:800, color, opacity:0.6, marginTop:5 }}>{m}</div>
                          <div style={{ fontSize:9, color:"#ccc", fontWeight:600, marginTop:1 }}>median</div>
                          <div style={{ fontSize:10, color:"#aaa", fontWeight:700, marginTop:5 }}>{label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* PNM Activity Breakdown */}
              <div style={{ background:"white", borderRadius:8, padding:"14px 18px", marginBottom:14, overflowX:"auto" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                  <div style={{ fontSize:11, fontWeight:800, color:"#aaa", letterSpacing:"0.5px" }}>PNM ACTIVITY BREAKDOWN (APPROVED)</div>
                  <div style={{ display:"flex", gap:4 }}>
                    {[{ alpha:false, label:"By points" }, { alpha:true, label:"A–Z" }].map(o => (
                      <button key={o.label} onClick={() => setSortAlpha(o.alpha)} style={btn({
                        padding:"4px 12px", borderRadius:20, fontSize:11,
                        background: sortAlpha===o.alpha ? "#1A2035" : "white",
                        color:      sortAlpha===o.alpha ? "#C9A84C" : "#888",
                        border:     sortAlpha===o.alpha ? "none" : "1px solid #E0DDD5",
                      })}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                  <thead>
                    <tr style={{ borderBottom:"2px solid #E0DDD5" }}>
                      <th style={{ textAlign:"left",   padding:"6px 8px 8px 0",  color:"#1A2035", fontWeight:800, fontSize:12 }}>PNM</th>
                      <th style={{ textAlign:"center", padding:"6px 6px 8px",    color:"#555",    fontWeight:700, fontSize:11 }}>📅 Events</th>
                      <th style={{ textAlign:"center", padding:"6px 6px 8px",    color:"#555",    fontWeight:700, fontSize:11 }}>🤝 Interviews</th>
                      <th style={{ textAlign:"center", padding:"6px 6px 8px",    color:"#555",    fontWeight:700, fontSize:11 }}>✍️ Sigs</th>
                      <th style={{ textAlign:"center", padding:"6px 6px 8px",    color:"#555",    fontWeight:700, fontSize:11 }}>💬 PNM 1-on-1s</th>
                      <th style={{ textAlign:"center", padding:"6px 6px 8px",    color:"#555",    fontWeight:700, fontSize:11 }}>🌟 Bonus</th>
                      <th style={{ textAlign:"center", padding:"6px 0 8px 6px",  color:"#C9A84C", fontWeight:700, fontSize:11 }}>Pts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const bd  = pnmBreakdown();
                      const lb  = Object.fromEntries(fullLeaderboard());
                      // Sort by total points desc, or alphabetical by name
                      const sorted = sortAlpha
                        ? [...PNM_NAMES].sort((a, b) => a.localeCompare(b))
                        : [...PNM_NAMES].sort((a, b) => (lb[b] || 0) - (lb[a] || 0));
                      return sorted.map((name, i) => {
                        const r     = bd[name];
                        const pts   = lb[name] || 0;
                        const total = r.sig_active + r.interview_active + r.pnm_interview + r.event;
                        return (
                          <tr key={name} style={{ borderBottom:"1px solid #F5F4F0", background: i % 2 === 0 ? "transparent" : "#FAFAF8" }}>
                            <td style={{ padding:"7px 8px 7px 0", color:"#1A2035", fontWeight: total > 0 ? 600 : 400, whiteSpace:"nowrap" }}>
                              {name.split(" ")[0]} {name.split(" ").slice(-1)[0]}
                            </td>
                            <td style={{ textAlign:"center", padding:"7px 6px", color: r.event            > 0 ? "#D9822B" : "#ccc", fontWeight:700 }}>{r.event            || "—"}</td>
                            <td style={{ textAlign:"center", padding:"7px 6px", color: r.interview_active > 0 ? "#4A90D9" : "#ccc", fontWeight:700 }}>{r.interview_active || "—"}</td>
                            <td style={{ textAlign:"center", padding:"7px 6px", color: r.sig_active       > 0 ? "#7B5EA7" : "#ccc", fontWeight:700 }}>{r.sig_active       || "—"}</td>
                            <td style={{ textAlign:"center", padding:"7px 6px", color: r.pnm_interview    > 0 ? "#2E8B57" : "#ccc", fontWeight:700 }}>{r.pnm_interview    || "—"}</td>
                            <td style={{ textAlign:"center", padding:"7px 6px", color: r.bonus            > 0 ? "#C9A84C" : "#ccc", fontWeight:700 }}>{r.bonus > 0 ? `+${r.bonus}` : "—"}</td>
                            <td style={{ textAlign:"center", padding:"7px 0 7px 6px", color: pts > 0 ? "#C9A84C" : "#ccc", fontWeight:800 }}>{pts || "—"}</td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>

              {/* Share / Export */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                <div style={{ background:"white", borderRadius:8, padding:"14px 18px" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#1A2035", marginBottom:4 }}>Share with PNMs</div>
                  <div style={{ fontSize:11, color:"#aaa", marginBottom:10 }}>QR code + link</div>
                  <button onClick={() => setShowQR(q => !q)} style={btn({ width:"100%", padding:"7px", background:"#1A2035", color:"#C9A84C", fontSize:12 })}>
                    {showQR ? "Hide QR" : "Show QR"}
                  </button>
                  {showQR && (
                    <div style={{ marginTop:12, textAlign:"center" }}>
                      <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(shareUrl)}`} alt="QR" style={{ borderRadius:6, border:"1px solid #E0DDD5" }} />
                      <button onClick={copyLink} style={btn({ marginTop:8, width:"100%", padding:"6px", background:"none", color:"#1A2035", border:"1px solid #E0DDD5", fontSize:11 })}>
                        {copied ? "Copied ✓" : "Copy Link"}
                      </button>
                    </div>
                  )}
                </div>
                <div style={{ background:"white", borderRadius:8, padding:"14px 18px" }}>
                  <div style={{ fontSize:13, fontWeight:700, color:"#1A2035", marginBottom:4 }}>Backup Data</div>
                  <div style={{ fontSize:11, color:"#aaa", marginBottom:10 }}>Download all submissions as CSV</div>
                  <button onClick={exportCSV} style={btn({ width:"100%", padding:"7px", background:"#2E8B57", color:"white", fontSize:12 })}>
                    ↓ Export CSV
                  </button>
                  <button onClick={downloadAllPhotos} disabled={photoZipStatus.endsWith("…")}
                    style={btn({ width:"100%", padding:"7px", marginTop:6, background: photoZipStatus.endsWith("…") ? "#aaa" : "#1A2035", color:"#C9A84C", fontSize:12 })}>
                    {photoZipStatus || "↓ Download All Photos (ZIP)"}
                  </button>
                  <div style={{ fontSize:10, color:"#ccc", marginTop:8 }}>
                    {submissions.length} total submissions
                  </div>
                </div>
              </div>

              {/* ── Submission filters ── */}
              {/* Row 1: status */}
              <div style={{ display:"flex", gap:6, marginBottom:8, flexWrap:"wrap" }}>
                {["pending","approved","rejected","all"].map(f => (
                  <button key={f} onClick={() => setFilter(f)} style={btn({
                    padding:"5px 14px", borderRadius:20, fontSize:12,
                    background: filter===f ? "#1A2035" : "white",
                    color:      filter===f ? "#C9A84C" : "#888",
                    textTransform:"capitalize",
                  })}>{f}</button>
                ))}
              </div>

              {/* Row 2: activity type */}
              <div style={{ display:"flex", gap:6, marginBottom:8, flexWrap:"wrap" }}>
                {[
                  { id:"all",              label:"All types" },
                  { id:"event",            label:"📅 Events" },
                  { id:"interview_active", label:"🤝 Interviews" },
                  { id:"sig_active",       label:"✍️ Sigs" },
                  { id:"pnm_interview",    label:"💬 PNM 1-on-1" },
                  { id:"bonus",            label:"🌟 Bonus" },
                ].map(f => (
                  <button key={f.id} onClick={() => setTypeFilter(f.id)} style={btn({
                    padding:"5px 12px", borderRadius:20, fontSize:11,
                    background: typeFilter===f.id ? "#E8EBF2" : "white",
                    color:      typeFilter===f.id ? "#1A2035" : "#aaa",
                    fontWeight: typeFilter===f.id ? 800 : 600,
                    border: typeFilter===f.id ? "1.5px solid #1A2035" : "1.5px solid transparent",
                  })}>{f.label}</button>
                ))}
              </div>

              {/* Row 3: PNM filter */}
              <div style={{ marginBottom:12 }}>
                <select
                  value={pnmFilter}
                  onChange={e => setPnmFilter(e.target.value)}
                  style={{ padding:"6px 12px", border:"1px solid #E0DDD5", borderRadius:20, fontSize:12, fontFamily:"inherit", background:"white", color: pnmFilter ? "#1A2035" : "#aaa", cursor:"pointer" }}
                >
                  <option value="">All PNMs</option>
                  {PNM_NAMES.map(name => (
                    <option key={name} value={name}>{name.split(" ")[0]} {name.split(" ").slice(-1)[0]}</option>
                  ))}
                </select>
                {pnmFilter && (
                  <button onClick={() => setPnmFilter("")} style={btn({ marginLeft:8, padding:"5px 10px", borderRadius:20, fontSize:11, background:"none", color:"#B83232", fontWeight:700 })}>
                    ✕ clear
                  </button>
                )}
                <span style={{ marginLeft:12, fontSize:11, color:"#aaa" }}>{visibleSubs.length} result{visibleSubs.length !== 1 ? "s" : ""}</span>
              </div>

              {/* Submissions list */}
              {visibleSubs.length === 0 ? (
                <div style={{ background:"white", borderRadius:8, padding:40, textAlign:"center", color:"#ccc", fontSize:14 }}>
                  No submissions match these filters
                </div>
              ) : (
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {visibleSubs.map(sub => {
                    const at = sub.type === "bonus"
                      ? { icon: "🌟", label: "Bonus / PM Discretion" }
                      : ACTIVITY_TYPES.find(a => a.id === sub.type);
                    const expanded = expandedId === sub.id;
                    const hasDetail = sub.notes || sub.hasPhoto;
                    return (
                      <div key={sub.id} style={{ background:"white", borderRadius:6, borderLeft:`4px solid ${STATUS_COLORS[sub.status]}` }}>
                        <div style={{ padding:"12px 14px", display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                              <span style={{ fontWeight:800, fontSize:15, color:"#1A2035" }}>{sub.pnmName}</span>
                              <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:STATUS_BG[sub.status], color:STATUS_COLORS[sub.status], fontWeight:700 }}>
                                {sub.status}
                              </span>
                              {sub.manualAward && <span title="Manually awarded by PM" style={{ fontSize:13 }}>🛠️</span>}
                              {sub.hasPhoto && <span title="Has photo" style={{ fontSize:13 }}>📷</span>}
                            </div>
                            <div style={{ fontSize:13, color:"#555", marginTop:4 }}>
                              {at?.icon} {at?.label}
                              {sub.contactName && <span style={{ color:"#aaa" }}> · {sub.contactName}</span>}
                              {sub.eventName   && <span style={{ color:"#aaa" }}> · {sub.eventName}</span>}
                              {sub.type === "bonus" && <span style={{ color:"#C9A84C", fontWeight:700 }}> · +{sub.bonusPoints} pts</span>}
                            </div>
                            <div style={{ fontSize:11, color:"#ccc", marginTop:4 }}>
                              {sub.date} · submitted {new Date(sub.submittedAt).toLocaleString()}
                            </div>
                          </div>
                          <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6, flexShrink:0 }}>
                            {sub.status === "pending" ? (
                              <div style={{ display:"flex", gap:5 }}>
                                <button onClick={() => decide(sub.id,"approved")} style={btn({ padding:"5px 10px", background:"#2E8B57", color:"white", fontSize:11 })}>✓</button>
                                <button onClick={() => decide(sub.id,"rejected")} style={btn({ padding:"5px 10px", background:"#B83232", color:"white", fontSize:11 })}>✗</button>
                              </div>
                            ) : (
                              <button onClick={() => decide(sub.id,"pending")} style={btn({ padding:"3px 8px", background:"none", color:"#ccc", border:"1px solid #E0DDD5", fontSize:10, fontWeight:600 })}>undo</button>
                            )}
                            {hasDetail && (
                              <button onClick={() => toggleExpand(sub.id)} style={btn({ background:"none", color:"#bbb", fontSize:11, fontWeight:600, padding:0 })}>
                                {expanded ? "▲ less" : "▼ more"}
                              </button>
                            )}
                          </div>
                        </div>
                        {expanded && (
                          <div style={{ padding:"0 14px 12px", borderTop:"1px solid #F5F4F0" }}>
                            {sub.notes && (
                              <div style={{ fontSize:12, color:"#666", fontStyle:"italic", margin:"10px 0 0", borderLeft:"2px solid #E0DDD5", paddingLeft:8 }}>
                                "{sub.notes}"
                              </div>
                            )}
                            {sub.hasPhoto && !expandedPhoto && <div style={{ fontSize:12, color:"#bbb", marginTop:8 }}>Loading photo…</div>}
                            {sub.hasPhoto && expandedPhoto && <img src={expandedPhoto} alt="Proof" style={{ maxWidth:"100%", borderRadius:6, marginTop:10 }} />}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <div style={{ fontSize:12, fontWeight:700, color:"#1A2035", marginBottom:6 }}>
        {label}{required && <span style={{ color:"#C9A84C" }}> *</span>}
      </div>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width:"100%", padding:"9px 12px", border:"1px solid #E0DDD5", borderRadius:4, fontSize:14, fontFamily:"inherit", color:"#1A2035" }} />
  );
}
