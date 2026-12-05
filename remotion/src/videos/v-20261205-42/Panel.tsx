// Panel (flat, the instrument-panel recipe: dark scanlined screen, green lines, amber accent, red only for the failure).
//   level  the rig cut open from the side: the deck on its legs over a long pontoon with four ballast tanks; the hulls
//          light; a pump spins and seawater runs along the pipe from one tank to another, one emptying, one filling,
//          and the tilted deck swings back level (a spirit level on it centres);
//   room   inside the forward column: the ballast control room high in the leg, the panel of lights and switches with
//          its tank diagram, the operator's chair, three portholes with the sea rolling past outside;
//   smash  the same room: a dark wave outside, the middle porthole's glass cracks and bursts inward, a jet of seawater
//          across the room onto the panel, sparks, the panel's lights flicker and turn red one after another.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { DisasterLookProvider, HonestyTag, LookBackground, Texture } from "../../disaster/index";
import { AMBER, ANTON, GREEN, H, INK, moments, MONO, RECIPE, RED, sm, typed, W } from "./world";

type Params = { mode?: string };
const LINE = "#9fe8c0", SEA = "#1f5f8a", HULL = "#d6a21e", DARK = "#0c1410";

const Txt: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end" }> = ({ x, y, t, at, text, size = 48, color = INK, anchor = "start" }) => {
  const s = typed(text, t, at, 1.9);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke="rgba(2,6,4,0.95)" strokeWidth={8} paintOrder="stroke">{s}</text>;
};

const Panel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "level";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const cue = (a: number, len = 14) => sm((t - a) / len);

  // the camera: zoom ≤ 1.3 about (cx, cy)
  let zoom = 1, cx = W / 2, cy = 860;
  if (mode === "level") {
    const med = cue(e("pumps") - 2, 14), close = cue(e("tanks") - 2, 12), back = cue(e("level") - 2, 14);
    zoom = 1.0 + 0.12 * med + 0.14 * close - 0.16 * back + 0.012 * Math.sin(t / 30);
    cy = 860 + 160 * med + 60 * close - 160 * back;
  } else if (mode === "room") {
    const close = cue(e("panel") - 2, 14), back = cue(e("leg") - 2, 16), port = cue(e("portholes") - 2, 14);
    zoom = 1.0 + 0.3 * close - 0.3 * back + 0.26 * port + 0.01 * Math.sin(t / 30);
    cx = 540 - 88 * close + 88 * back + 110 * port; cy = 860 - 190 * close + 190 * back - 300 * port;
  } else {
    const back = cue(e("panel") - 2, 14);
    zoom = 1.12 - 0.08 * back + 0.012 * Math.sin(t / 30);
    cx = 520; cy = 820;
  }
  const inRoom = mode === "smash" && t >= e("soaked") - 4;
  const shake = mode === "smash" && t > e("smashed") && t < e("smashed") + 12 ? 8 * Math.sin(t * 3) : 0;

  // ------------------------------------------------ level: the rig in side cutaway
  const tiltDeg = mode === "level" ? 5 * (1 - cue(e("level") - 6, 24)) : 0;
  const pump = mode === "level" ? cue(e("pumps") - 2, 8) : 0;
  const flow = mode === "level" ? cue(e("seawater") - 2, 30) : 0;
  const shift = mode === "level" ? cue(e("tanks") - 6, 30) : 0;
  const hullsK = mode === "level" ? cue(e("hulls") - 2, 10) : 0;
  const waterY = 1000;
  const tanks = [140, 340, 560, 760];
  const levelOf = (i: number) => i === 0 ? 0.75 - 0.45 * shift : i === 3 ? 0.3 + 0.45 * shift : 0.5;
  const rigSide = (
    <g>
      <rect x={-300} y={-400} width={1700} height={waterY + 400} fill="#0e1714" />
      {/* the sea, with ripples */}
      <path d={`M -300 ${waterY} ${Array.from({ length: 18 }, (_, i) => `Q ${-250 + i * 100} ${waterY - 16 + 8 * Math.sin(t / 7 + i)} ${-200 + i * 100} ${waterY}`).join(" ")} L 1500 2300 L -300 2300 Z`} fill={SEA} opacity={0.9} />
      <rect x={-300} y={waterY + 10} width={1800} height={1400} fill="url(#or-ripple)" transform={`translate(${(t * 1.2) % 64} 0)`} />
      <g transform={`rotate(${-tiltDeg} 540 900)`}>
        {/* the deck and its derrick */}
        <rect x={110} y={520} width={860} height={90} fill="#3d4a44" stroke={LINE} strokeWidth={5} />
        <rect x={110} y={520} width={860} height={90} fill="url(#or-plate)" />
        <path d="M 520 520 L 560 250 L 600 250 L 640 520" fill="none" stroke={AMBER} strokeWidth={6} />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={528 + i * 6} y1={480 - i * 42} x2={632 - i * 6} y2={480 - i * 42} stroke={AMBER} strokeWidth={4} />)}
        <rect x={160} y={440} width={220} height={80} fill="#e9e2d6" stroke={LINE} strokeWidth={4} />
        {Array.from({ length: 6 }, (_, i) => <rect key={`w${i}`} x={172 + i * 34} y={460} width={22} height={20} fill="#ffd59a" />)}
        {/* the spirit level on the deck */}
        <g transform="translate(740 495)">
          <rect x={-90} y={-22} width={180} height={44} rx={22} fill={DARK} stroke={LINE} strokeWidth={4} />
          <line x1={-14} y1={-20} x2={-14} y2={20} stroke={LINE} strokeWidth={3} />
          <line x1={14} y1={-20} x2={14} y2={20} stroke={LINE} strokeWidth={3} />
          <Alive x={0} y={0} hit={e("level")} ring={GREEN}>
            <circle cx={-tiltDeg * 14} cy={0} r={14} fill={tiltDeg < 1 ? GREEN : AMBER} />
          </Alive>
        </g>
        {/* four columns down to the pontoon */}
        {[200, 400, 680, 880].map((x) => <rect key={x} x={x - 34} y={610} width={68} height={570} fill={HULL} stroke={LINE} strokeWidth={4} />)}
        {/* the pontoon with its four tanks */}
        <Alive x={540} y={1260} hit={e("hulls")} ring={GREEN}>
          <rect x={90} y={1180} width={900} height={150} rx={70} fill={HULL} stroke={hullsK > 0.5 ? GREEN : LINE} strokeWidth={hullsK > 0.5 ? 9 : 5} />
        </Alive>
        {tanks.map((x, i) => {
          const lv = levelOf(i);
          return (
            <g key={x}>
              <rect x={x} y={1200} width={180} height={110} fill={DARK} stroke={LINE} strokeWidth={3} />
              <rect x={x + 4} y={1306 - 102 * lv} width={172} height={102 * lv} fill="#3aa0e0" />
            </g>
          );
        })}
        {/* the pipe and the pump between the tanks */}
        <line x1={230} y1={1325} x2={850} y2={1325} stroke={LINE} strokeWidth={10} />
        {flow > 0 ? Array.from({ length: 10 }, (_, i) => { const ph = ((t * 2.2 + i * 62) % 620) / 620; return <circle key={i} cx={230 + 620 * ph} cy={1325} r={9} fill="#7fd0ff" opacity={flow} />; }) : null}
        <Alive x={540} y={1325} hit={e("pumps")} ring={GREEN}>
          <circle cx={540} cy={1325} r={34} fill={DARK} stroke={GREEN} strokeWidth={6} />
          <g transform={`rotate(${t * 18 * pump} 540 1325)`}>{[0, 1, 2].map((i) => <line key={i} x1={540} y1={1325} x2={540 + 26 * Math.cos(i * 2.09)} y2={1325 + 26 * Math.sin(i * 2.09)} stroke={GREEN} strokeWidth={6} />)}</g>
        </Alive>
      </g>
    </g>
  );

  // ------------------------------------------------ room and smash: inside the column
  const wave = mode === "smash" ? cue(e("wave") - 6, 20) : 0;
  const crack = mode === "smash" ? cue(e("smashed") - 4, 4) : 0;
  const burst = mode === "smash" ? cue(e("smashed"), 8) : 0;
  const jet = mode === "smash" ? cue(e("Seawater") - 4, 12) : 0;
  const soak = mode === "smash" ? cue(e("soaked") - 2, 14) : 0;
  const redOf = (i: number) => (mode === "smash" ? cue(e("malfunction") - 10 + i * 3, 4) : 0);
  const flick = mode === "smash" && t > e("panel") - 4 ? (Math.floor(t / 3) % 3 === 0 ? 0.3 : 1) : 1;
  const panelHit = mode === "room" ? e("panel") : e("soaked");
  const ports = [760, 880, 1000];
  const room = (
    <g transform={`translate(${shake} 0)`}>
      {/* the column's steel wall in section, the sea outside below the room */}
      <rect x={-300} y={-400} width={1700} height={2700} fill="#0e1714" />
      <rect x={60} y={200} width={1100} height={1300} fill="#1d2622" stroke={HULL} strokeWidth={14} />
      <rect x={60} y={200} width={1100} height={1300} fill="url(#or-plate)" opacity={0.8} />
      {/* the room's floor and ceiling */}
      <rect x={60} y={1130} width={1100} height={30} fill="#3d4a44" />
      <rect x={60} y={330} width={1100} height={24} fill="#3d4a44" />
      {/* the control panel: a desk console with lights, switches and the tank diagram */}
      <Alive x={420} y={1130} hit={panelHit} ring={mode === "smash" ? RED : GREEN}>
        <rect x={150} y={560} width={540} height={570} rx={14} fill="#26302b" stroke={LINE} strokeWidth={5} />
        <rect x={190} y={600} width={460} height={170} fill={DARK} stroke={LINE} strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={210 + i * 108} y={640} width={90} height={90} fill="none" stroke={GREEN} strokeWidth={4} />)}
        {[0, 1, 2, 3].map((i) => <rect key={`l${i}`} x={214 + i * 108} y={726 - 60 * (0.4 + 0.15 * Math.sin(t / 30 + i))} width={82} height={60 * (0.4 + 0.15 * Math.sin(t / 30 + i))} fill="#3aa0e0" opacity={0.8 * flick} />)}
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => {
          const i = r * 6 + c, red = redOf(i % 12);
          const on = (Math.floor(t / 10 + i * 0.7) % 4) !== 0;
          return <circle key={i} cx={210 + c * 78} cy={820 + r * 56} r={16} fill={red > 0.5 ? RED : on ? GREEN : "#1a3a28"} opacity={flick} />;
        }))}
        {Array.from({ length: 6 }, (_, c) => <rect key={`s${c}`} x={196 + c * 78} y={1040} width={28} height={50} rx={6} fill="#c9ced4" transform={`rotate(${(c % 2 ? 18 : -18) + (mode === "smash" ? 30 * redOf(c) : 0)} ${210 + c * 78} 1080)`} />)}
      </Alive>
      {/* the operator's chair */}
      <path d="M 560 1130 L 560 1010 L 650 1010 L 650 1060 L 720 1060 L 720 1130" fill="none" stroke="#c9ced4" strokeWidth={10} />
      {/* the portholes on the sea side of the wall, the sea rolling past outside */}
      {ports.map((x, i) => {
        const broken = mode === "smash" && i === 1;
        const by = 520;
        return (
          <g key={x}>
            <circle cx={x} cy={by} r={62} fill="#0a2333" />
            <clipPath id={`or-p${i}`}><circle cx={x} cy={by} r={56} /></clipPath>
            <g clipPath={`url(#or-p${i})`}>
              <path d={`M ${x - 80} ${by + 20 + 18 * Math.sin(t / 9 + i) - 90 * wave} q 40 -30 80 0 q 40 30 80 0 L ${x + 80} ${by + 100} L ${x - 80} ${by + 100} Z`} fill={SEA} />
            </g>
            <circle cx={x} cy={by} r={62} fill="none" stroke="#c9ced4" strokeWidth={14} />
            {broken && crack > 0 && burst < 0.5 ? [0, 1, 2, 3, 4].map((j) => <line key={j} x1={x} y1={by} x2={x + 56 * Math.cos(j * 1.3)} y2={by + 56 * Math.sin(j * 1.3)} stroke="#ffffff" strokeWidth={4} />) : null}
            {broken && burst > 0 ? Array.from({ length: 10 }, (_, j) => {
              const a = 2.2 + j * 0.25, d = 40 + 380 * burst * (0.5 + 0.5 * ((j * 37) % 10) / 10);
              return <polygon key={`g${j}`} points={`0,-12 10,8 -9,6`} fill="#cfe8ff" transform={`translate(${x + Math.cos(a) * d} ${by + Math.sin(a) * d * 0.6 + 200 * burst * burst}) rotate(${j * 40 + t * 6})`} opacity={1 - burst * 0.6} />;
            }) : null}
          </g>
        );
      })}
      {/* the jet of seawater from the broken porthole onto the panel */}
      {jet > 0 ? (
        <g>
          <path d={`M 880 520 Q 720 ${520 - 40 * jet} ${880 - 380 * jet} ${560 + 160 * jet}`} fill="none" stroke="#3aa0e0" strokeWidth={60 * jet} strokeLinecap="round" opacity={0.85} />
          {Array.from({ length: 14 }, (_, j) => { const ph = ((t * 3 + j * 23) % 60) / 60; return <circle key={j} cx={880 - 380 * jet * ph} cy={520 + (220 * jet) * ph * ph + 20 * Math.sin(j)} r={10} fill="#7fd0ff" opacity={jet} />; })}
          <rect x={60} y={1130 - 60 * soak} width={1100} height={60 * soak} fill="#3aa0e0" opacity={0.6} />
        </g>
      ) : null}
      {/* sparks on the wet panel */}
      {soak > 0 ? Array.from({ length: 12 }, (_, j) => {
        const on = (Math.floor(t / 2) + j) % 4 === 0;
        return on ? <path key={j} d={`M ${230 + (j * 37) % 400} ${830 + (j * 53) % 220} l 18 -22 l -6 16 l 20 -10`} fill="none" stroke="#fff3a0" strokeWidth={5} /> : null;
      }) : null}
    </g>
  );

  // ------------------------------------------------ room: the leg cut open, the room inside it
  const column = (
    <g>
      <rect x={-300} y={-400} width={1700} height={2700} fill="#0e1714" />
      {Array.from({ length: 30 }, (_, i) => { const y = ((t * 22 + i * 97) % 1400) - 300; return <line key={`r${i}`} x1={(i * 61) % 1200 - 60} y1={y} x2={(i * 61) % 1200 - 80} y2={y + 40} stroke="rgba(220,232,242,0.22)" strokeWidth={3} />; })}
      {/* the deck above and the sea below */}
      <rect x={-300} y={60} width={1700} height={90} fill="#3d4a44" stroke={LINE} strokeWidth={4} />
      <rect x={-300} y={60} width={1700} height={90} fill="url(#or-plate)" />
      <path d={`M -300 1150 ${Array.from({ length: 18 }, (_, i) => `Q ${-250 + i * 100} ${1130 + 10 * Math.sin(t / 8 + i)} ${-200 + i * 100} 1150`).join(" ")} L 1500 2300 L -300 2300 Z`} fill={SEA} />
      <rect x={-300} y={1160} width={1800} height={1400} fill="url(#or-ripple)" transform={`translate(${(t * 1.2) % 64} 0)`} />
      {/* the column, cut open where the room is */}
      <rect x={250} y={150} width={580} height={1600} rx={30} fill={HULL} stroke={LINE} strokeWidth={6} />
      <rect x={250} y={150} width={580} height={1600} rx={30} fill="url(#or-plate)" opacity={0.6} />
      <rect x={284} y={372} width={512} height={600} fill="#0b100e" stroke={AMBER} strokeWidth={5} strokeDasharray="18 10" />
      <clipPath id="or-cut"><rect x={284} y={372} width={512} height={600} /></clipPath>
      <g clipPath="url(#or-cut)"><g transform="translate(263 290) scale(0.45)">{room}</g></g>
      <rect x={284} y={372} width={512} height={600} fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="18 10" />
    </g>
  );

  // ------------------------------------------------ smash: the middle porthole filling the frame
  const PX = 540, PY = 780, PR = 330;
  const bigPort = (
    <g transform={`translate(${shake} 0)`}>
      <rect x={-300} y={-400} width={1700} height={2700} fill="#1d2622" />
      <rect x={-300} y={-400} width={1700} height={2700} fill="url(#or-plate)" opacity={0.8} />
      <clipPath id="or-big"><circle cx={PX} cy={PY} r={PR} /></clipPath>
      <g clipPath="url(#or-big)">
        <rect x={PX - PR} y={PY - PR} width={PR * 2} height={PR * 2} fill="#0a1824" />
        {/* the sea outside, a dark wave climbing the glass */}
        <path d={`M ${PX - PR - 60} ${PY + 120 - 520 * wave + 30 * Math.sin(t / 7)} q 120 -90 240 0 q 120 90 240 0 q 120 -90 240 0 L ${PX + PR + 60} ${PY + PR + 40} L ${PX - PR - 60} ${PY + PR + 40} Z`} fill={SEA} />
        <path d={`M ${PX - PR - 60} ${PY + 120 - 520 * wave + 30 * Math.sin(t / 7)} q 120 -90 240 0 q 120 90 240 0 q 120 -90 240 0`} fill="none" stroke="#eef4f6" strokeWidth={10} opacity={0.8} />
        {/* the glass: a sheen, then cracks, then gone */}
        {burst < 0.2 ? <path d={`M ${PX - 200} ${PY - 180} L ${PX - 60} ${PY - 250}`} stroke="rgba(255,255,255,0.35)" strokeWidth={18} strokeLinecap="round" /> : null}
        {crack > 0 && burst < 0.2 ? Array.from({ length: 9 }, (_, j) => <path key={j} d={`M ${PX + 30} ${PY - 20} l ${PR * Math.cos(j * 0.7) * crack} ${PR * Math.sin(j * 0.7) * crack} l ${30 * Math.sin(j)} ${30 * Math.cos(j)}`} fill="none" stroke="#ffffff" strokeWidth={5} />) : null}
      </g>
      {/* the rim and its bolts */}
      <circle cx={PX} cy={PY} r={PR} fill="none" stroke="#9aa3ad" strokeWidth={46} />
      <circle cx={PX} cy={PY} r={PR + 23} fill="none" stroke="#14171a" strokeWidth={6} />
      {Array.from({ length: 12 }, (_, j) => <circle key={j} cx={PX + (PR + 2) * Math.cos(j * 0.5236)} cy={PY + (PR + 2) * Math.sin(j * 0.5236)} r={9} fill="#5a636c" />)}
      {/* shards flying in toward the viewer and the sea bursting through */}
      {burst > 0 ? Array.from({ length: 18 }, (_, j) => {
        const a = j * 0.349 + 0.2, d = (40 + 520 * burst) * (0.5 + 0.5 * ((j * 37) % 10) / 10), s = 1 + 1.8 * burst;
        return <polygon key={j} points="0,-22 18,14 -16,10" fill="#d8ecff" stroke="#ffffff" strokeWidth={2} transform={`translate(${PX + Math.cos(a) * d} ${PY + Math.sin(a) * d}) rotate(${j * 40 + t * 8}) scale(${s})`} opacity={1 - burst * 0.7} />;
      }) : null}
      {burst > 0 ? (
        <g opacity={0.9}>
          <circle cx={PX} cy={PY} r={PR * (0.6 + 0.6 * jet)} fill="#3aa0e0" opacity={0.55} />
          {Array.from({ length: 16 }, (_, j) => { const a = j * 0.39, ph = ((t * 2 + j * 11) % 40) / 40; return <circle key={j} cx={PX + Math.cos(a) * (PR * 0.4 + 420 * ph)} cy={PY + Math.sin(a) * (PR * 0.4 + 420 * ph)} r={16 * (1 - ph) + 6} fill="#9fd8ff" opacity={1 - ph} />; })}
        </g>
      ) : null}
    </g>
  );

  const tag = mode === "level" ? "principle" : "reconstruction";
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="or-plate" width={80} height={48} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={80} height={48} fill="none" stroke="rgba(159,232,192,0.2)" strokeWidth={3} />{[8, 40, 72].map((x) => <circle key={x} cx={x} cy={6} r={3} fill="rgba(159,232,192,0.35)" />)}<rect x={0} y={24} width={80} height={24} fill="rgba(0,0,0,0.15)" /></pattern>
            <pattern id="or-ripple" width={64} height={40} patternUnits="userSpaceOnUse"><path d="M 0 20 q 16 -10 32 0 q 16 10 32 0" fill="none" stroke="rgba(220,236,250,0.28)" strokeWidth={3} /><path d="M 10 36 q 12 -6 24 0" fill="none" stroke="rgba(10,30,50,0.4)" strokeWidth={3} /></pattern>
          </defs>
          <g transform={`translate(${W / 2} ${H / 2 - 160}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
            {mode === "level" ? rigSide : mode === "room" ? column : inRoom ? room : bigPort}
            {mode === "level" && <Txt x={540} y={1410} t={t} at={e("hulls")} text="TWO HULLS" size={50} color={GREEN} anchor="middle" />}
            {mode === "level" && <Txt x={540} y={1170} t={t} at={e("pumps")} text="PUMP" size={46} color={INK} anchor="middle" />}
            {mode === "level" && <Txt x={740} y={420} t={t} at={e("level")} text="LEVEL" size={56} color={GREEN} anchor="middle" />}
            {mode === "room" && t < e("portholes") - 4 && <Txt x={540} y={340} t={t} at={e("room")} text="BALLAST CONTROL ROOM" size={46} color={INK} anchor="middle" />}
            {mode === "room" && <Txt x={600} y={470} t={t} at={e("portholes")} text="PORTHOLES" size={44} color={AMBER} anchor="middle" />}
            {mode === "smash" && !inRoom && <Txt x={540} y={340} t={t} at={e("porthole")} text="BROKEN PORTHOLE" size={50} color={RED} anchor="middle" />}
          </g>
        </svg>
        {mode === "smash" && t >= e("malfunction") ? (
          <div style={{ position: "absolute", left: 120, top: 1130, transform: `rotate(-6deg) scale(${1.8 - 0.8 * sm((t - e("malfunction")) / 6)})`, opacity: sm((t - e("malfunction")) / 6),
            border: `7px solid ${RED}`, color: RED, fontFamily: ANTON, fontSize: 86, padding: "0 24px", letterSpacing: 4, background: "rgba(4,8,6,0.9)", whiteSpace: "nowrap" }}>MALFUNCTION</div>
        ) : null}
        <Texture t={t} />
        <HonestyTag t={t} tag={tag} at={0} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

export default Panel;
