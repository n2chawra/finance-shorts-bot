// Tank (flat, the instrument-panel look): a cut through the Falcon 9 upper stage's liquid-oxygen tank, after NASA's
// Independent Review Team summary (helium bottles, COPVs, standing in the liquid oxygen, each tied down by struts).
// Illustration, not to scale. The liquid stops short of the dome (the gas space on top), its surface rocking.
// Modes (params.mode):
//   inside  the stage's white skin stands whole; a red cut line runs down it on "broke" and its two halves swing open
//           like doors; the liquid oxygen floods in from the floor on "oxygen", the helium bottles rise into place and
//           bob on "helium", LIQUID OXYGEN types on "bottles", the struts draw down to the floor on "tied", close on
//           one strut's cast end on "struts";
//   snap    the rocket's push climbs and the bottle pulls up against its strut on "NASA's" (arrows), the strut turns
//           amber under the strain on "likely", close on its cast end on "cast" as a crack runs across it, the end
//           breaks in two with sparks on "snapped", pulling back on "load" as the freed bottle lifts and tips;
//   cork    the freed bottle wobbles on "Freed", shoots up through the liquid trailing bubbles and bursts out of the
//           surface on "shoot", an inset glass shows a cork popping up through water on "cork", the bottle hits the
//           dome on "slam" (dent, impact ring, sparks, shake), cracks spread and gas jets out on "roof".
import React from "react";
import { random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, ClockCtx, Ring } from "../../flat/life";
import { AMBER, ArrowSvg, Chip, Grid, ICE, INK, k01, moments, punch, ramp, RED, sm, TypeText } from "./ui";

type Params = { mode?: string };
type Cam = { f: number; z: number; cx: number; cy: number };
function camAt(t: number, keys: Cam[]): Cam {
  let a = keys[0]!;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t < b.f) {
      const u = sm((t - a.f) / Math.max(1, b.f - a.f));
      return { f: t, z: a.z + (b.z - a.z) * u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u };
    }
    a = b;
  }
  return a;
}

// the tank: walls x 200..880, the dome's base at y 430 (apex about 345), the floor at 1290; the liquid's level at 520
const L = 200, R = 880, TOP = 430, DOME = 300, BOT = 1290, LEVEL = 520;
const BOTTLES = [330, 540, 750];
const BY = 760, BH = 300, BW = 118; // bottle top y, height, width
const LOX = "#3f8fd0", STEEL = "#9aa3ab", WALL = "#d9dde0";
const tankPath = (dent: number) => `M ${L} ${BOT} L ${L} ${TOP} Q ${540} ${DOME - 40 + dent} ${R} ${TOP} L ${R} ${BOT} Z`;
const backOut = (x: number) => { const c = k01(x), s = 1.7; return 1 + (s + 1) * Math.pow(c - 1, 3) + s * Math.pow(c - 1, 2); };

/** one helium bottle (a COPV: a carbon-wrapped capsule with a valve on top) */
const Bottle: React.FC<{ x: number; y: number; hot?: number; tilt?: number }> = ({ x, y, hot = 0, tilt = 0 }) => (
  <g transform={`rotate(${tilt} ${x} ${y + BH / 2})`}>
    <rect x={x - BW / 2} y={y} width={BW} height={BH} rx={BW / 2} fill="#2b2f36" stroke={hot > 0 ? RED : "#c8ced6"} strokeWidth={5} />
    {Array.from({ length: 9 }, (_, i) => (
      <line key={i} x1={x - BW / 2 + 8} y1={y + 40 + i * 26} x2={x + BW / 2 - 8} y2={y + 52 + i * 26} stroke="#4a515b" strokeWidth={4} />
    ))}
    <rect x={x - BW / 2 + 14} y={y + 30} width={14} height={BH - 60} rx={7} fill="rgba(255,255,255,0.10)" />
    <rect x={x - 12} y={y - 26} width={24} height={30} rx={4} fill={STEEL} />
  </g>
);

/** a strut: a rod from the bottle's foot down to the tank floor, its cast end (the block) at the bottle */
const Strut: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; tone?: string; crack?: number; broken?: number; t?: number; top?: boolean }> = ({ x1, y1, x2, y2, k, tone = STEEL, crack = 0, broken = 0, t = 0, top = true }) => {
  if (k <= 0) return null;
  const ex = x1 + (x2 - x1) * k01(k), ey = y1 + (y2 - y1) * k01(k);
  // once broken, the rod springs away from the bottle about its floor pin, swinging and settling
  const swing = broken > 0 ? -22 * broken + 6 * Math.sin((t * 0.5)) * Math.exp(-Math.max(0, broken - 0.6) * 4) * broken : 0;
  const bw = 64, bh = 54;
  return (
    <g>
      <g transform={broken > 0 ? `rotate(${swing} ${x2} ${y2})` : undefined}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={tone} strokeWidth={16} strokeLinecap="round" />
        <circle cx={x2} cy={y2} r={k >= 1 ? 12 : 0} fill="#4a5058" stroke="#1a1d21" strokeWidth={3} />
        {/* the lower half of the cast end stays on the rod */}
        {k >= 1 ? <rect x={x1 - bw / 2} y={y1} width={bw} height={bh / 2} rx={5} fill={broken > 0 ? "#6b2a24" : tone} stroke="#1a1d21" strokeWidth={3} /> : null}
      </g>
      {/* the upper half stays on the bottle's foot */}
      {k >= 1 && top ? <rect x={x1 - bw / 2} y={y1 - bh / 2} width={bw} height={bh / 2 + (broken > 0 ? 0 : 1)} rx={5} fill={broken > 0 ? "#6b2a24" : tone} stroke="#1a1d21" strokeWidth={3} transform={broken > 0 ? `translate(0 ${-18 * broken})` : undefined} /> : null}
      {/* the cast end straining: a red glow pulsing as the crack grows */}
      {crack > 0 && broken < 0.05 ? <rect x={x1 - bw / 2 - 6} y={y1 - bh / 2 - 6} width={bw + 12} height={bh + 12} rx={9} fill="none" stroke={RED} strokeWidth={5} opacity={crack * (0.45 + 0.4 * Math.sin(t / 2.5))} /> : null}
      {/* the crack running across the cast end */}
      {crack > 0 && broken < 0.05 ? (
        <g>
          <path d={`M ${x1 - bw / 2} ${y1 - 2} l 11 -7 l 10 9 l 11 -8 l 10 8 l 10 -6 l 12 5`} stroke="#ff8a7a" strokeWidth={12} opacity={0.35} fill="none" strokeDasharray={80} strokeDashoffset={80 * (1 - crack)} strokeLinecap="round" />
          <path d={`M ${x1 - bw / 2} ${y1 - 2} l 11 -7 l 10 9 l 11 -8 l 10 8 l 10 -6 l 12 5`} stroke={RED} strokeWidth={6} fill="none" strokeDasharray={80} strokeDashoffset={80 * (1 - crack)} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

const Tank: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "inside";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);

  // the strut the story is about: the middle bottle's left foot
  const hx = BOTTLES[1]!;
  const sx = hx - 40, sy = BY + BH - 6, fx = hx - 95, fy = BOT - 20;

  let cam: Cam;
  let skin = 0, cut = 0, doors = 1, fill = 1, rise = 1, struts = 1, strutTone = STEEL, crack = 0, broken = 0, tilt = 0, lift = 0, up = 0, dent = 0, cracks = 0;
  let arrows = 0, accel = 0, ghost = 0, splash = 0;
  if (mode === "inside") {
    const b = e("broke"), i = e("oxygen"), h = e("helium"), hl = e("tied"), s = e("struts");
    skin = 1;
    cut = ramp(t, b - 4, 10);
    doors = ramp(t, b + 6, 18);
    fill = ramp(t, i, 26);
    rise = backOut((t - h) / 18) * (t >= h ? 1 : 0);
    struts = ramp(t, hl, 20);
    cam = camAt(t, [{ f: 0, z: 1, cx: 540, cy: 860 }, { f: h - 2, z: 1, cx: 540, cy: 860 }, { f: h + 18, z: 1.12, cx: 540, cy: 900 }, { f: s - 10, z: 1.12, cx: 540, cy: 900 }, { f: s + 22, z: 1.6, cx: sx - 20, cy: sy + 80 }, { f: end + 10, z: 1.64, cx: sx - 20, cy: sy + 80 }]);
  } else if (mode === "snap") {
    const n = e("NASA's"), l = e("likely"), c = e("cast"), sn = e("snapped"), ld = e("load");
    arrows = ramp(t, Math.min(n, 2), 14);
    accel = 0.25 + 0.55 * ramp(t, n, 30) + 0.2 * ramp(t, l, 24);
    const amb = ramp(t, l, 16);
    strutTone = amb > 0.5 ? AMBER : STEEL;
    crack = ramp(t, c + 6, Math.max(10, sn - c - 10));
    broken = ramp(t, sn, 6);
    lift = 16 * ramp(t, ld - 4, 16);
    tilt = 9 * ramp(t, ld, 16);
    cam = camAt(t, [{ f: 0, z: 1.1, cx: 540, cy: 900 }, { f: c - 8, z: 1.12, cx: 540, cy: 900 }, { f: c + 18, z: 2.0, cx: sx, cy: sy - 10 }, { f: ld - 8, z: 2.06, cx: sx, cy: sy - 10 }, { f: ld + 20, z: 1.1, cx: 540, cy: 900 }, { f: end + 10, z: 1.1, cx: 540, cy: 900 }]);
  } else {
    const fr = e("Freed"), sh = e("shoot"), ck = e("cork"), sl = e("slam"), rf = e("roof");
    broken = 1;
    lift = 16;
    // wobble on "Freed", then straighten as it shoots up, rising fast and slamming the dome
    tilt = 9 + 8 * Math.sin((t - fr) / 3) * ramp(t, fr, 6) * (1 - ramp(t, sh, 8)) - 9 * ramp(t, sh, 8);
    up = Math.pow(k01((t - sh) / Math.max(8, sl - sh)), 1.6);
    splash = t > sh ? ramp(t, sh + (sl - sh) * 0.62, 6) * (1 - ramp(t, sl + 10, 30)) : 0;
    ghost = ramp(t, ck, 10) * (1 - ramp(t, sl + 2, 10));
    dent = ramp(t, sl, 4);
    cracks = ramp(t, sl + 2, 12) * 0.5 + 0.5 * ramp(t, rf, 18);
    cam = camAt(t, [{ f: 0, z: 1.1, cx: 540, cy: 900 }, { f: sh - 2, z: 1.1, cx: 540, cy: 900 }, { f: sh + 16, z: 1, cx: 540, cy: 860 }, { f: sl - 8, z: 1, cx: 540, cy: 860 }, { f: sl + 10, z: 1.5, cx: 540, cy: 560 }, { f: end + 10, z: 1.52, cx: 540, cy: 560 }]);
  }
  const heroHit = mode === "inside" ? e("helium") : mode === "snap" ? e("snapped") : e("slam");
  const shake = mode === "cork" ? 14 * punch(t, e("slam")) * Math.sin(t * 2.3) : mode === "snap" ? 6 * punch(t, e("snapped")) * Math.sin(t * 2.7) : 0;
  const by = BY + 220 * (1 - rise);
  const heroStart = BY - lift;
  const heroY = heroStart - (heroStart - 380) * up; // the freed bottle rising to the dome
  const domeD = 34 * dent;
  const level = BOT - (BOT - LEVEL) * fill + 6 * Math.sin(t / 9);
  const wave = (x: number) => level + 7 * Math.sin(x / 55 + t / 6) + 4 * Math.sin(x / 23 - t / 4);
  const surf = Array.from({ length: 18 }, (_, i) => { const x = L + ((R - L) * i) / 17; return `${i ? "L" : "M"} ${x} ${wave(x)}`; }).join(" ");

  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx + shake} cy={cam.cy} tag="principle"
      html={
        <>
          <Chip t={t} at={-60} text="UPPER STAGE · OXYGEN TANK" top={300} size={44} />
          {mode === "inside" && <Chip t={t} at={e("helium")} text="HELIUM BOTTLES" top={385} size={48} color={AMBER} border={AMBER} />}
          {mode === "snap" && <Chip t={t} at={e("load")} text="ONE LIKELY START · NASA" top={385} size={44} color={RED} border={RED} />}
          {mode === "cork" && <Chip t={t} at={e("slam")} text="TANK ROOF HIT" top={385} size={48} color={RED} border={RED} />}
        </>
      }>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
      <defs>
        <clipPath id="crs-tank"><path d={tankPath(domeD)} /></clipPath>
        <linearGradient id="crs-skin0" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.45} /><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={0.1} /></linearGradient>
        <linearGradient id="crs-skin1" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0.1} /><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient>
      </defs>
      {/* the tank wall in section, the dome on top */}
      <path d={tankPath(domeD)} fill="rgba(20,30,40,0.6)" />
      {/* the liquid oxygen, its surface rocking, clipped to the tank */}
      <g clipPath="url(#crs-tank)">
        <path d={`${surf} L ${R} ${BOT + 10} L ${L} ${BOT + 10} Z`} fill={LOX} opacity={0.55 * (fill > 0 ? 1 : 0)} />
        <path d={surf} fill="none" stroke="#bfe6ff" strokeWidth={4} opacity={0.7 * (fill > 0.02 ? 1 : 0)} />
        {/* bubbles rising in the liquid */}
        {fill > 0.05 && Array.from({ length: 26 }, (_, i) => {
          const x = L + 30 + random(`bx${i}`) * (R - L - 60);
          const y = BOT - 20 - ((t * (1.5 + random(`bs${i}`) * 2) + random(`by${i}`) * 800) % (BOT - LEVEL - 30));
          return y > level + 10 ? <circle key={i} cx={x + 4 * Math.sin(t / 8 + i)} cy={y} r={4 + random(`br${i}`) * 6} fill="none" stroke="#bfe6ff" strokeWidth={3} opacity={0.6} /> : null;
        })}
      </g>
      {fill > 0.3 && (
        <g clipPath="url(#crs-tank)">
          {Array.from({ length: 9 }, (_, i) => {
            const age = ((t * 0.9 + random(`wa${i}`) * 90) % 90) / 90;
            const x = L + 40 + random(`wx${i}`) * (R - L - 80) + 30 * Math.sin(t / 30 + i);
            return <ellipse key={i} cx={x} cy={level - 14 - age * 70} rx={40 + 40 * age} ry={12 + 8 * age} fill="#e8f4ff" opacity={0.22 * Math.sin(age * Math.PI) * fill} />;
          })}
        </g>
      )}
      {mode === "inside" && t > e("helium") && t < e("helium") + 40 && BOTTLES.map((x, i) => (
        <g key={`rb${i}`}>
          {Array.from({ length: 6 }, (_, j) => {
            const g = k01((t - e("helium") - j * 3) / 30);
            return g > 0 && g < 1 ? <circle cx={x + (random(`rb${i}${j}`) - 0.5) * 80} cy={by + BH + 10 - g * 120} r={5 + 4 * random(`rr${i}${j}`)} fill="none" stroke="#e6f6ff" strokeWidth={3} opacity={1 - g} /> : null;
          })}
        </g>
      ))}
      <path d={tankPath(domeD)} fill="none" stroke={dent > 0.3 ? RED : WALL} strokeWidth={10} />
      <rect x={L - 30} y={BOT} width={R - L + 60} height={40} fill="#3a4048" />
      {/* the bottles: the middle one is the story's */}
      {BOTTLES.map((x, i) => {
        const hero = i === 1;
        const freed = hero && (mode === "cork" || (mode === "snap" && broken > 0));
        const yy = hero && mode === "cork" ? heroY : hero && mode === "snap" ? by - lift : by;
        const show = mode === "inside" ? ramp(t, e("helium") - 4, 8) : 1;
        if (show <= 0) return null;
        return (
          <g key={i} opacity={show}>
            {hero ? (
              <>
                <Strut x1={x - 40} y1={by + BH - 6} x2={x - 95} y2={BOT - 20} k={struts} tone={strutTone} crack={crack} broken={broken} t={t} top={mode !== "cork"} />
                <Strut x1={x + 40} y1={by + BH - 6 - (mode === "snap" ? lift * 0.7 : 0)} x2={x + 95} y2={BOT - 20} k={struts} tone={mode === "snap" ? strutTone : STEEL} broken={mode === "cork" ? broken : 0} t={t + 7} top={mode !== "cork"} />
              </>
            ) : (
              <>
                <Strut x1={x - 40} y1={by + BH - 6} x2={x - 95} y2={BOT - 20} k={struts} />
                <Strut x1={x + 40} y1={by + BH - 6} x2={x + 95} y2={BOT - 20} k={struts} />
              </>
            )}
            {/* the freed bottle carries its broken strut ends with it */}
            {hero && mode === "cork" ? (
              <g transform={`rotate(${tilt} ${x} ${yy + BH / 2})`}>
                <line x1={x - 40} y1={yy + BH - 6} x2={x - 62} y2={yy + BH + 50} stroke={AMBER} strokeWidth={14} strokeLinecap="round" />
                <rect x={x - 40 - 27} y={yy + BH - 29} width={54} height={23} rx={5} fill="#6b2a24" stroke="#1a1d21" strokeWidth={3} />
              </g>
            ) : null}
            <Alive x={x} y={yy + BH / 2} hit={hero ? heroHit : undefined} idle={freed ? 0.2 : 0.5} seed={`b${i}`}>
              <Bottle x={x} y={yy + (freed ? 0 : 4 * Math.sin(t / 14 + i * 2))} tilt={hero ? tilt : 0} hot={hero && (broken > 0.5 || dent > 0.3) ? 1 : 0} />
            </Alive>
            {hero && mode === "cork" && up > 0.02 && Array.from({ length: 14 }, (_, j) => {
              const by2 = yy + BH + 20 + j * 46 * up;
              return by2 > level + 6 ? <circle key={j} cx={x + (random(`tb${j}`) - 0.5) * 70 + 6 * Math.sin(t / 3 + j)} cy={by2} r={6 + random(`tr${j}`) * 9} fill="none" stroke="#e6f6ff" strokeWidth={3} opacity={0.85 * (1 - j / 14)} /> : null;
            })}
          </g>
        );
      })}
      {/* the splash where the bottle breaks the surface */}
      {splash > 0 && Array.from({ length: 12 }, (_, i) => {
        const a = Math.PI * (0.1 + 0.8 * (i / 11));
        const d = 30 + 110 * splash * (0.6 + 0.4 * random(`sp${i}`));
        return <circle key={i} cx={hx + Math.cos(a) * d * 1.3} cy={LEVEL - Math.sin(a) * d * 0.9 + 60 * splash * splash} r={7 + 5 * random(`spr${i}`)} fill="#bfe6ff" opacity={0.9 * (1 - splash * 0.5)} />;
      })}
      {/* snap: the load. The rocket's push drives the light bottle up through the dense liquid; the strut holds it down */}
      {mode === "snap" && arrows > 0 && broken < 0.5 && t < e("cast") + 4 ? (
        <>
          <ArrowSvg x1={hx} y1={by - 40} x2={hx} y2={by - 40 - 150 * accel} k={arrows} color={AMBER} w={12} />
          <TypeText x={hx + 40} y={by - 40 - 120 * accel} t={t} at={e("NASA's") + 6} text="PULL" size={46} color={AMBER} />
          <ArrowSvg x1={fx + 30} y1={fy - 40} x2={sx - 18} y2={sy + 40} k={arrows} color={AMBER} w={9} />
        </>
      ) : null}
      {/* snap: sparks and a ring where the cast end breaks */}
      {mode === "snap" && broken > 0 && broken < 1 + 1e-6 && t < e("snapped") + 20 ? (
        <g>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + random(`sk${i}`);
            const g = k01((t - e("snapped")) / 14);
            const d0 = 20 + 90 * g, d1 = d0 + 26 * (1 - g);
            return <line key={i} x1={sx + Math.cos(a) * d0} y1={sy + Math.sin(a) * d0 + 30 * g * g} x2={sx + Math.cos(a) * d1} y2={sy + Math.sin(a) * d1 + 30 * g * g} stroke={i % 2 ? AMBER : "#fff3c4"} strokeWidth={5} strokeLinecap="round" opacity={1 - g} />;
          })}
        </g>
      ) : null}
      {mode === "snap" && broken > 0 ? <Ring x={sx} y={sy} r={70} k={broken} color={RED} width={6} hit={e("snapped")} /> : null}
      {/* the acceleration bar on the tank wall (no figure: how hard the rocket pushes) */}
      {mode === "snap" && (
        <g>
          <rect x={R - 120} y={TOP + 60} width={70} height={360} rx={8} fill="#11161b" stroke={INK} strokeWidth={4} />
          <rect x={R - 112} y={TOP + 412 - 344 * accel} width={54} height={344 * accel} rx={4} fill={accel > 0.8 ? RED : AMBER} />
          <TypeText x={R - 160} y={TOP + 40} t={t} at={-60} text="PUSH" size={46} anchor="middle" color={AMBER} />
        </g>
      )}
      {/* cork: the dome's cracks spreading from the hit, gas jetting out of them */}
      {cracks > 0 && (
        <g>
          {[-1, -0.45, 0.2, 0.7, 1].map((dx, i) => {
            const len = (60 + 70 * random(`cl${i}`)) * cracks;
            return <path key={i} d={`M ${540} ${352 + domeD * 0.6} l ${dx * len * 0.6} ${18 * cracks} l ${dx * len * 0.5} ${-10 * cracks + 14 * random(`cy${i}`) * cracks}`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" />;
          })}
          {Array.from({ length: 12 }, (_, i) => {
            const age = ((t * 1.6 + random(`gj${i}`) * 40) % 40) / 40;
            const ox = 540 + (random(`gx${i}`) - 0.5) * 240 * cracks;
            return <circle key={i} cx={ox + (ox - 540) * age * 0.8} cy={330 - age * 170} r={10 + 34 * age} fill="#f4f7fa" opacity={0.7 * cracks * (1 - age)} />;
          })}
        </g>
      )}
      {mode === "cork" && t >= e("slam") ? <Ring x={540} y={360} r={150} ry={60} k={ramp(t, e("slam"), 8)} color={RED} width={8} hit={e("slam")} out={e("slam") + 26} /> : null}
      {mode === "cork" && t >= e("slam") && t < e("slam") + 18 && Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI * (1.05 + 0.9 * (i / 9));
        const g = k01((t - e("slam")) / 16);
        const d0 = 30 + 120 * g;
        return <line key={i} x1={540 + Math.cos(a) * d0} y1={380 + Math.sin(a) * d0 * 0.6} x2={540 + Math.cos(a) * (d0 + 30)} y2={380 + Math.sin(a) * (d0 + 30) * 0.6} stroke={i % 2 ? AMBER : "#fff3c4"} strokeWidth={5} strokeLinecap="round" opacity={1 - g} />;
      })}
      {/* cork: an inset glass of water, a cork popping up through it (what a light thing does in a heavier liquid) */}
      {ghost > 0 && (() => {
        const ck = e("cork");
        const pop = t < ck ? 0 : backOut((t - ck - 4) / 16);
        const gy = 700;
        return (
          <g opacity={ghost} transform={`translate(0 ${(1 - ghost) * 40})`}>
            <rect x={690} y={gy - 70} width={270} height={430} rx={18} fill="rgba(6,10,14,0.92)" stroke={AMBER} strokeWidth={4} />
            <rect x={730} y={gy} width={190} height={320} rx={14} fill="rgba(120,190,240,0.18)" stroke={ICE} strokeWidth={5} />
            <path d={`M 736 ${gy + 70 + 4 * Math.sin(t / 5)} Q 825 ${gy + 58} 914 ${gy + 70 - 4 * Math.sin(t / 5)} L 914 ${gy + 312} L 736 ${gy + 312} Z`} fill="rgba(80,160,230,0.55)" />
            <rect x={803} y={gy + 270 - 222 * pop} width={44} height={50} rx={10} fill="#b98a52" stroke="#5a3d20" strokeWidth={3} transform={`rotate(${8 * Math.sin(t / 4) * pop} 825 ${gy + 295 - 222 * pop})`} />
            <TypeText x={825} y={gy - 20} t={t} at={ck} text="CORK" size={48} anchor="middle" color={AMBER} />
          </g>
        );
      })()}
      {/* inside: the stage's white skin over the tank, a cut line down it, its halves swinging open like doors */}
      {skin > 0 && doors < 1 && (
        <g>
          {[0, 1].map((side) => {
            const x0 = side ? 540 : L - 14, w = 540 - (L - 14);
            const pivot = side ? R + 14 : L - 14;
            const sc = 1 - doors;
            return (
              <g key={side} transform={`translate(${pivot} 0) scale(${sc} 1) translate(${-pivot} 0)`}>
                <rect x={x0} y={DOME - 60} width={w} height={BOT - DOME + 74} fill="#e9ebe7" />
                {[TOP + 40, 760, 1040].map((y) => <rect key={y} x={x0} y={y} width={w} height={5} fill="#c5c9c4" />)}
                <rect x={x0} y={TOP - 34} width={w} height={46} fill={side ? "#e2600c" : "#e2600c"} opacity={0.55} />
                <rect x={x0} y={BOT - 10} width={w} height={34} fill="#1a1b1e" />
                <rect x={x0} y={DOME - 60} width={w} height={BOT - DOME + 74} fill={`url(#crs-skin${side})`} />
                <rect x={x0} y={DOME - 60} width={w} height={BOT - DOME + 74} fill={`rgba(0,0,0,${0.25 * doors})`} />
              </g>
            );
          })}
          {cut > 0 ? <line x1={540} y1={DOME - 60} x2={540} y2={DOME - 60 + (BOT - DOME + 74) * cut} stroke={RED} strokeWidth={8} strokeDasharray="22 12" /> : null}
          <TypeText x={540} y={640} t={t} at={-60} text="FALCON 9 · UPPER STAGE" size={44} anchor="middle" color="#2a2f36" />
        </g>
      )}
      {/* labels in the place */}
      {mode === "inside" && t < e("struts") ? <TypeText x={540} y={650} t={t} at={e("bottles")} text="LIQUID OXYGEN" size={50} anchor="middle" color={ICE} /> : null}
      {mode === "inside" && struts >= 1 && <TypeText x={sx - 40} y={sy + 150} t={t} at={e("struts")} text="STRUT" size={48} anchor="end" color={AMBER} />}
      {mode === "snap" && <TypeText x={sx} y={sy + 74} t={t} at={e("cast")} text="CAST END" size={44} anchor="middle" color={RED} />}
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Tank;
