import { useState } from "react";

/*
 * SAFETY SPECIFICATION BUILDER — Training Module
 * Page 1: Cell overview with interactive overlays + instructions
 * Page 2: Password-protected answer key showing the complete safety section
 */

// ─── MWES Brand Color Palette ───
const C = {
  bg: "#E9E9E9", surface: "#FFFFFF", surfaceAlt: "#F4F5F7",
  border: "#D0D3DB", borderHi: "#283549", accent: "#3BB149",
  accentDim: "rgba(59,177,73,0.10)", accentGlow: "rgba(59,177,73,0.20)",
  text: "#283549", textMid: "#4A5568", textDim: "#7A8194",
  success: "#3BB149", successBg: "rgba(59,177,73,0.08)",
  error: "#DC2626", errorBg: "rgba(220,38,38,0.08)",
  warn: "#D07A08", warnBg: "rgba(208,122,8,0.08)",
  orange: "#D07A08", navy: "#283549", green: "#3BB149",
  gray: "#E9E9E9", navyLight: "#3A4D6B",
};

const IMG_SRC = import.meta.env.BASE_URL + "overview.png";

// Overlay markers — coordinates confirmed via calibration tool
const BUTTON_LOCATIONS = [
  { id: "ocs1", label: "OCS1 – Main Operator Panel", desc: "E-Stop, Cycle Start, Cycle Stop, Fault Reset, OK To Inspect, E-Stop Reset", x: 43.3, y: 15.2, color: C.accent },
  { id: "scc1", label: "SCC1 – LHR Window Infeed", desc: "E-Stop, Request Drawer, Place Drawer In Service", x: 53.3, y: 89, color: C.accent },
  { id: "gb1", label: "GB1 – Rear Man Door", desc: "E-Stop, RTE, Start/Resume, Door Switch (OSSD), Door Lock", x: 61.6, y: 76, color: C.orange },
  { id: "gb2", label: "GB2 – Side Window Infeed", desc: "E-Stop, Start/Resume, RTE, LC Reset", x: 24.1, y: 84, color: C.orange },
  { id: "gb3", label: "GB3 – Windshield Infeed", desc: "E-Stop, Start/Resume, RTE, LC Reset", x: 15.7, y: 50.8, color: C.orange },
  { id: "gb4", label: "GB4 – Reject Removal Door", desc: "E-Stop, Start/Resume, RTE, Cell Clear, Door Switch (OSSD), Door Lock", x: 52.3, y: 42.3, color: C.orange },
  { id: "gs1", label: "GS1 – LHR Drawer Safety Gate Switch", desc: "Drawer lock position switch (OSSD)", x: 55.7, y: 82.7, color: C.warn },
  { id: "lc1", label: "LC1 – Windshield Docking Operator Side LC", desc: "Keyence light curtain pair", x: 16.6, y: 61, color: C.success },
  { id: "lc2", label: "LC2 – Windshield Docking Robot Side LC", desc: "Keyence light curtain pair", x: 30.9, y: 57.2, color: C.success },
  { id: "lc3", label: "LC3 – Side Window Docking Operator Side LC", desc: "Keyence light curtain pair", x: 29.2, y: 89.3, color: C.success },
  { id: "lc4", label: "LC4 – Side Window Docking Robot Side LC", desc: "Keyence light curtain pair", x: 38.5, y: 73, color: C.success },
  { id: "lc5", label: "LC5 – Robot Cell Entry LC", desc: "Keyence light curtain - main cell entry", x: 45.9, y: 45.3, color: C.success },
  { id: "ls1", label: "LS1 – Laser Scanner (Near MCC)", desc: "Keyence SZ-V04 floor scanner", x: 30.9, y: 44.8, color: C.navyLight },
  { id: "ls2", label: "LS2 – Laser Scanner (Near OCS1)", desc: "Keyence SZ-V04 floor scanner", x: 43.2, y: 17.9, color: C.navyLight },
];

const DEVICE_OVERLAYS = [
  { id: "festo", label: "Festo IPA Gantry (Z & Y Servo)", x: 54.8, y: 58, color: C.error },
  { id: "robot_loc", label: "Robot (Fanuc R2000iC)", x: 42, y: 55, color: C.error },
  { id: "air_prep_loc", label: "Air Prep / Pneumatic Supply", x: 41.2, y: 94.1, color: C.error },
];

// ─── Answer Key Data ───
const ANSWER_KEY = {
  inputDevices: [
    { tag: "OCS1", type: "E-Stop PB", location: "Main Operator Panel", reset: "manual reset via E-Stop Reset PB" },
    { tag: "SCC1", type: "E-Stop PB", location: "LHR Window Infeed Station", reset: "manual reset via E-Stop Reset PB" },
    { tag: "GB1", type: "E-Stop PB", location: "Rear Man Door", reset: "manual reset via E-Stop Reset PB" },
    { tag: "GB2", type: "E-Stop PB", location: "Side Window Infeed", reset: "manual reset via E-Stop Reset PB" },
    { tag: "GB3", type: "E-Stop PB", location: "Windshield Infeed", reset: "manual reset via E-Stop Reset PB" },
    { tag: "GB4", type: "E-Stop PB", location: "Reject Removal Door", reset: "manual reset via E-Stop Reset PB" },
    { tag: "GS1", type: "Safety Gate Switch", location: "LHR Window Drawer", reset: "manual reset via Safety Reset PB" },
    { tag: "Robot E-Stop PB", type: "CIP Safety", location: "Robot Teach Pendant", reset: "no reset required" },
    { tag: "Robot TP Enable Switch", type: "CIP Safety", location: "Robot Teach Pendant", reset: "no reset required" },
    { tag: "Robot Clear of Windshield Cart", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "Robot Clear of Side Window Cart", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "Robot Clear of LHR Drawer", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "Robot Clear of Cab Assembly Area", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "Robot Clear of Reject Stand", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "Robot Clear of IPA", type: "CIP Safety Zone", location: "Robot Controller DCS", reset: "no reset required" },
    { tag: "LC1", type: "Light Curtain", location: "Windshield Docking - Operator Side", reset: "manual reset via PIS PB" },
    { tag: "LC2", type: "Light Curtain", location: "Windshield Docking - Robot Side", reset: "manual reset via LC Reset PB" },
    { tag: "LC3", type: "Light Curtain", location: "Side Window Docking - Operator Side", reset: "manual reset via PIS PB" },
    { tag: "LC4", type: "Light Curtain", location: "Side Window Docking - Robot Side", reset: "manual reset via LC Reset PB" },
    { tag: "LC5", type: "Light Curtain", location: "Robot Cell Entry", reset: "manual reset via Cell Prereset PB & (LS1 clear & LS2 clear & Area Reset PB pressed within X sec)" },
    { tag: "LS1", type: "Laser Scanner", location: "Cab Assembly Area (Near MCC)", reset: "manual reset via Area Reset PB" },
    { tag: "LS2", type: "Laser Scanner", location: "Cab Assembly Area (Near OCS1)", reset: "manual reset via Area Reset PB" },
  ],
  zones: [
    {
      name: "Machine Safety (Hardwired Safety Relays)",
      stops: "Festo Gantry (IPA Applicator Z & Y Servo Axis)",
      devices: [
        "GB1 Gate Closed & Locked",
        "GB4 Gate Closed & Locked",
        "GS1 Drawer Locked",
        "  OR Robot Clear of LHR Drawer",
        "LC1 - Windshield docking station operator side Light Curtain",
        "  OR Robot Clear of Windshield Cart",
        "LC2 - Windshield docking station robot side Light Curtain",
        "  OR LC1 Windshield docking station Operator Side LC is OK",
        "LC3 - Side window docking station operator side Light Curtain",
        "  OR Robot Clear of Side Window Cart",
        "LC4 - Side window docking station robot side Light Curtain",
        "  OR LC3 Side window docking station Operator Side LC is OK",
        "LC5 - Robot entry area Light Curtain",
        "  OR LS1 AND LS2 clear",
      ],
    },
    {
      name: "Spare Safety Relays (Hardwired Safety Relays)",
      stops: "NOT USED",
      devices: [],
    },
    {
      name: "Cab Assembly Area Safety Zone (Virtual)",
      stops: "(Virtual zone — feeds into Robot Fence as OR condition)",
      devices: ["LS1 – Laser Scanner", "LS2 – Laser Scanner"],
    },
    {
      name: "Air Prep (Hardwired)",
      stops: "Air supply to machine (pneumatic dump valve)",
      devices: [
        "OCS1 Panel E-Stop PB",
        "SCC1 – LHR infeed drawer E-Stop PB",
        "GB1 – Man door E-Stop PB",
        "GB2 – Side window infeed E-Stop PB",
        "GB3 – Windshield infeed E-Stop PB",
        "GB4 – Sliding door E-Stop PB",
      ],
    },
    {
      name: "Robot E-Stop (CIP Safety)",
      stops: "Robot (Fanuc R2000iC)",
      devices: [
        "OCS1 - Panel E-Stop PB",
        "SCC1 – LHR infeed drawer E-Stop PB",
        "GB1 – Man door E-Stop PB",
        "GB2 – Side window infeed E-Stop PB",
        "GB3 – Windshield infeed E-Stop PB",
        "GB4 – Sliding door E-Stop PB",
        "Robot E-Stop PB",
      ],
    },
    {
      name: "Robot Fence (CIP Safety)",
      stops: "Robot (Fanuc R2000iC)",
      devices: [
        "GB1 Gate Closed & Locked",
        "GB4 Gate Closed & Locked",
        "GS1 Drawer Locked",
        "  OR Robot Clear of LHR Drawer",
        "LC1 - Windshield docking station operator side Light Curtain",
        "  OR Robot Clear of Windshield Cart",
        "LC2 - Windshield docking station robot side Light Curtain",
        "  OR LC1 Windshield docking station Operator Side LC is OK",
        "LC3 - Side window docking station operator side Light Curtain",
        "  OR Robot Clear of Side Window Cart",
        "LC4 - Side window docking station robot side Light Curtain",
        "  OR LC3 Side window docking station Operator Side LC is OK",
        "LC5 - Robot entry area Light Curtain",
        "  OR LS1 AND LS2 clear",
        "  OR Cab Assembly Area Safety OK",
      ],
    },
  ],
};

// ─── Utility Components ───
const Btn = ({ children, onClick, disabled, variant = "primary", style: s }) => {
  const base = {
    padding: "8px 20px", borderRadius: 6, border: "none", fontWeight: 600,
    fontSize: 13, cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "'Montserrat', sans-serif", transition: "all 0.15s", ...s,
  };
  const variants = {
    primary: { background: disabled ? C.border : C.green, color: "#fff" },
    ghost: { background: "transparent", color: C.navy, border: `1px solid ${C.border}` },
  };
  return <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}>{children}</button>;
};

const Card = ({ children, style: s }) => (
  <div style={{
    background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
    padding: 24, marginBottom: 16, boxShadow: "0 1px 4px rgba(40,53,73,0.06)", ...s,
  }}>{children}</div>
);

// ─── Main App ───
export default function SafetyBuilder() {
  const [page, setPage] = useState("overview"); // overview | password | answers
  const [overlayMode, setOverlayMode] = useState("both");
  const [hoveredMarker, setHoveredMarker] = useState(null);
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState(false);

  const checkPassword = () => {
    if (password === "108776") {
      setPage("answers");
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  return (
    <div style={{ fontFamily: "'Montserrat', 'Segoe UI', sans-serif", background: C.bg, color: C.text, minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ background: C.navy, borderBottom: `3px solid ${C.green}`, padding: "12px 20px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", fontFamily: "'Oswald', 'Arial Narrow', sans-serif", textTransform: "uppercase", letterSpacing: "0.02em" }}>Safety Specification Builder</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>Training Module — Functional Specification Safety Program Section</div>
        </div>
        {page === "answers" && (
          <button onClick={() => setPage("overview")} style={{
            padding: "6px 16px", borderRadius: 6, fontSize: 12, cursor: "pointer", fontWeight: 600,
            background: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.2)",
            fontFamily: "'Montserrat', sans-serif",
          }}>← Back to Assignment</button>
        )}
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "20px 24px" }}>

        {/* ═══ PAGE: OVERVIEW ═══ */}
        {page === "overview" && (
          <div>
            <Card>
              <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.8 }}>
                <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 18, fontWeight: 700, color: C.navy, textTransform: "uppercase", marginBottom: 10 }}>Your Assignment</div>
                <p style={{ margin: "0 0 12px" }}>
                  You are a controls engineer writing the <strong style={{ color: C.navy }}>Safety Program section (Section 5)</strong> of a functional specification for the robotic cell shown below.
                </p>
                <p style={{ margin: "0 0 12px" }}>
                  Using the cell layout, the button/device locations marked on the overview, and your knowledge of safety standards, fill out the Safety Program section in the <strong style={{ color: C.navy }}>Functional Specification Template (V2.14a)</strong>. Follow the template structure and complete every subsection.
                </p>
                <p style={{ margin: "0 0 12px" }}>
                  Think about what safety input devices exist on this cell, how each one resets, what safety zones are needed, what each zone controls, and what devices feed into each zone. Consider which devices need OR-logic bypass conditions to allow productive operation while the robot is running.
                </p>
                <p style={{ margin: 0, color: C.textDim, fontSize: 12, fontStyle: "italic" }}>
                  Hover over any marker on the layout below to see details about that station or device.
                </p>
              </div>
            </Card>

            <Card>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 15, fontWeight: 700, color: C.navy, textTransform: "uppercase", marginBottom: 6 }}>Cell Description</div>
              <div style={{ fontSize: 13, color: C.textMid, lineHeight: 1.8 }}>
                This is an automated robotic glass installation cell. A Fanuc R2000iC robot picks glass parts (windshields, side windows, and LHR windows) from three infeed stations, applies isopropyl alcohol via a 2-axis Festo servo gantry, applies urethane adhesive via a Nordson dispense system, then installs the glass into vehicle cabs on a conveyor line. The cell includes Cognex and Fanuc vision systems for part verification and cab location.
              </div>
            </Card>

            {/* Overview Image with toggleable overlays */}
            <Card style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 14, fontWeight: 700, color: C.navy, textTransform: "uppercase", flex: 1 }}>Cell Layout</div>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.textMid, cursor: "pointer", userSelect: "none" }}>
                  <input type="checkbox" checked={overlayMode !== "none"} onChange={() => setOverlayMode(overlayMode === "none" ? "both" : "none")}
                    style={{ accentColor: C.green, width: 14, height: 14 }} />
                  Show device markers
                </label>
              </div>
              <div style={{ position: "relative", background: C.navy, borderRadius: 8, overflow: "hidden" }}>
                <img src={IMG_SRC} alt="Cell Layout Overview" style={{ width: "100%", display: "block", opacity: 0.85 }} />
                {overlayMode !== "none" && BUTTON_LOCATIONS.map(m => (
                  <div key={m.id} onMouseEnter={() => setHoveredMarker(m.id)} onMouseLeave={() => setHoveredMarker(null)}
                    style={{ position: "absolute", left: `${m.x}%`, top: `${m.y}%`, transform: "translate(-50%, -50%)", cursor: "pointer", zIndex: hoveredMarker === m.id ? 20 : 10 }}>
                    <div style={{ width: 14, height: 14, borderRadius: "50%", background: m.color, border: "2px solid #fff", boxShadow: `0 0 8px ${m.color}88` }} />
                    {hoveredMarker === m.id && (
                      <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", minWidth: 220, zIndex: 30, boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: m.color, marginBottom: 4 }}>{m.label}</div>
                        <div style={{ fontSize: 10, color: C.textMid, lineHeight: 1.5 }}>Buttons: {m.desc}</div>
                      </div>
                    )}
                  </div>
                ))}
                {overlayMode !== "none" && DEVICE_OVERLAYS.map(m => (
                  <div key={m.id} onMouseEnter={() => setHoveredMarker(m.id)} onMouseLeave={() => setHoveredMarker(null)}
                    style={{ position: "absolute", left: `${m.x}%`, top: `${m.y}%`, transform: "translate(-50%, -50%)", cursor: "pointer", zIndex: hoveredMarker === m.id ? 20 : 10 }}>
                    <div style={{ width: 14, height: 14, borderRadius: 2, transform: "rotate(45deg)", background: m.color, border: "2px solid #fff", boxShadow: `0 0 8px ${m.color}88` }} />
                    {hoveredMarker === m.id && (
                      <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "#fff", border: `1px solid ${C.border}`, borderRadius: 6, padding: "8px 12px", minWidth: 180, zIndex: 30, boxShadow: "0 4px 20px rgba(0,0,0,0.4)" }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: m.color }}>{m.label}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 8, fontSize: 10, color: C.textDim, flexWrap: "wrap" }}>
                <span>🟢 = Control Station</span> <span>🟠 = Gate Box</span> <span>🟡 = Gate Switch</span>
                <span style={{ color: C.success }}>● = Light Curtain</span> <span style={{ color: C.navyLight }}>● = Laser Scanner</span> <span>🔴◆ = Stoppable Device</span>
              </div>
            </Card>

            {/* Button/Device reference table */}
            <Card>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 15, fontWeight: 700, color: C.navy, textTransform: "uppercase", marginBottom: 10 }}>Operator Stations & Buttons</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {BUTTON_LOCATIONS.map(b => (
                  <div key={b.id} style={{ padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.border}`, fontSize: 11, background: C.surfaceAlt }}>
                    <div style={{ fontWeight: 700, color: b.color, marginBottom: 2 }}>{b.label}</div>
                    <div style={{ color: C.textDim, fontSize: 10 }}>{b.desc}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 15, fontWeight: 700, color: C.navy, textTransform: "uppercase", marginBottom: 10 }}>Stoppable Devices in Cell</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                {DEVICE_OVERLAYS.map(d => (
                  <div key={d.id} style={{ padding: "8px 10px", borderRadius: 6, border: `1px solid ${C.border}`, fontSize: 11, background: C.surfaceAlt }}>
                    <div style={{ fontWeight: 700, color: d.color }}>{d.label}</div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Instructor answer key link */}
            <div style={{ textAlign: "center", marginTop: 24, paddingTop: 20, borderTop: `1px solid ${C.border}` }}>
              <button onClick={() => setPage("password")} style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: 12, color: C.textDim, fontFamily: "'Montserrat', sans-serif",
                textDecoration: "underline", padding: "8px 16px",
              }}>
                🔒 Instructor: View Answer Key
              </button>
            </div>
          </div>
        )}

        {/* ═══ PAGE: PASSWORD ═══ */}
        {page === "password" && (
          <div style={{ maxWidth: 400, margin: "80px auto", textAlign: "center" }}>
            <Card>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔒</div>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 20, fontWeight: 700, color: C.navy, textTransform: "uppercase", marginBottom: 8 }}>Answer Key</div>
              <div style={{ fontSize: 13, color: C.textMid, marginBottom: 20, lineHeight: 1.6 }}>
                Enter the instructor password to view the complete safety section answer key.
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setPwError(false); }}
                onKeyDown={(e) => e.key === "Enter" && checkPassword()}
                placeholder="Enter password"
                style={{
                  width: "100%", padding: "10px 14px", borderRadius: 6, fontSize: 14,
                  border: `2px solid ${pwError ? C.error : C.border}`, background: C.surfaceAlt,
                  color: C.navy, fontFamily: "inherit", textAlign: "center", letterSpacing: "0.15em",
                  boxSizing: "border-box", outline: "none",
                }}
              />
              {pwError && <div style={{ fontSize: 12, color: C.error, marginTop: 8, fontWeight: 600 }}>Incorrect password</div>}
              <div style={{ marginTop: 16, display: "flex", gap: 10, justifyContent: "center" }}>
                <button onClick={() => setPage("overview")} style={{
                  padding: "10px 24px", borderRadius: 6, fontSize: 13, fontWeight: 600, cursor: "pointer",
                  background: "transparent", color: C.textMid, border: `1px solid ${C.border}`,
                  fontFamily: "'Montserrat', sans-serif",
                }}>Cancel</button>
                <button onClick={checkPassword} style={{
                  padding: "10px 28px", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer",
                  background: C.green, color: "#fff", border: "none",
                  fontFamily: "'Montserrat', sans-serif", boxShadow: `0 2px 8px rgba(59,177,73,0.3)`,
                }}>Unlock</button>
              </div>
            </Card>
          </div>
        )}

        {/* ═══ PAGE: ANSWER KEY ═══ */}
        {page === "answers" && (
          <div>
            <Card style={{ background: C.accentDim, border: `1px solid ${C.green}33` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 20 }}>✅</span>
                <div>
                  <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 16, fontWeight: 700, color: C.navy, textTransform: "uppercase" }}>Answer Key — Complete Safety Section</div>
                  <div style={{ fontSize: 11, color: C.textMid, marginTop: 2 }}>This is how the safety section should look when correctly completed.</div>
                </div>
              </div>
            </Card>

            {/* 5.1 Safety Input Devices */}
            <Card>
              <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 16, fontWeight: 700, color: C.green, textTransform: "uppercase", marginBottom: 4 }}>5.1 Safety Input Devices</div>
              <div style={{ fontSize: 11, color: C.textDim, marginBottom: 12 }}>Complete inventory — {ANSWER_KEY.inputDevices.length} devices</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ background: C.navy, color: "#fff" }}>
                    <th style={{ padding: "8px 10px", textAlign: "left", fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>Device Tag</th>
                    <th style={{ padding: "8px 10px", textAlign: "left", fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>Type</th>
                    <th style={{ padding: "8px 10px", textAlign: "left", fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>Location</th>
                    <th style={{ padding: "8px 10px", textAlign: "left", fontFamily: "'Oswald', sans-serif", fontWeight: 600, fontSize: 11, textTransform: "uppercase" }}>Reset Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {ANSWER_KEY.inputDevices.map((d, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? C.surfaceAlt : C.surface, borderBottom: `1px solid ${C.border}` }}>
                      <td style={{ padding: "7px 10px", fontWeight: 700, color: C.navy }}>{d.tag}</td>
                      <td style={{ padding: "7px 10px", color: C.textMid }}>{d.type}</td>
                      <td style={{ padding: "7px 10px", color: C.textMid }}>{d.location}</td>
                      <td style={{ padding: "7px 10px", color: C.textMid, fontSize: 11 }}>{d.reset}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            {/* Safety Zones */}
            {ANSWER_KEY.zones.map((zone, zi) => (
              <Card key={zi}>
                <div style={{ fontFamily: "'Oswald', sans-serif", fontSize: 16, fontWeight: 700, color: C.green, textTransform: "uppercase", marginBottom: 4 }}>
                  5.{zi + 2} {zone.name}
                </div>
                <div style={{ fontSize: 13, color: C.navy, marginBottom: 10, lineHeight: 1.6 }}>
                  <strong>{zone.name}</strong> will immediately stop: <strong style={{ color: C.orange }}>{zone.stops}</strong>
                </div>
                {zone.devices.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, color: C.textDim, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                      The following safety devices must be satisfied for the safety to be enabled:
                    </div>
                    {zone.devices.map((dev, di) => {
                      const isOr = dev.trimStart().startsWith("OR");
                      return (
                        <div key={di} style={{
                          padding: "5px 10px", fontSize: 12, lineHeight: 1.5,
                          paddingLeft: isOr ? 32 : 10,
                          color: isOr ? C.orange : C.navy,
                          fontWeight: isOr ? 600 : 400,
                          fontStyle: isOr ? "italic" : "normal",
                        }}>
                          {isOr ? dev.trim() : `• ${dev}`}
                        </div>
                      );
                    })}
                  </div>
                )}
                {zone.devices.length === 0 && zone.stops === "NOT USED" && (
                  <div style={{ fontSize: 13, color: C.textDim, fontStyle: "italic" }}>NOT USED</div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
