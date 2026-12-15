// Bench: a long workbench in a dark studio: a television, an oven, a balance scale with a phone on its left pan (and a
// second phone that lands on the right), a desk lamp's bulb, the energy meter, and Google's report sheet with a lens.
// Actions: tv, show, timer, tvoff, oven, ovtimer, ovenoff, bulb, bulbglow, bulbtimer, scale, phone, pan, left, right,
// rpan, rphone, tilt, level, band, heavy, ghostfade, paper, glowsheet, lens, scroll, nostamp, footnote, textchip,
// picture, film, cross, meter, spin, figr. Figures from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { canvasTexture, glow, Label3D, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, FloorGrid, q, Shot, SignBoard, STEEL, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { Meter } from "./meter";

const TV: V3 = [-5.2, 0, 0], OVEN: V3 = [-2.3, 0, 0], SCALE: V3 = [0.9, 0, 0], BULB: V3 = [3.7, 0, -0.2], SHEET: V3 = [2.6, 0.02, 1.5];
const ARM = 1.3;

function tvTexture(t: number, on: boolean) {
  const s = on ? Math.floor(t / 2) % 30 : -1;
  return canvasTexture(`L1521-tv-${s}`, 320, 200, (g) => {
    g.fillStyle = "#05070b"; g.fillRect(0, 0, 320, 200);
    if (s < 0) return;
    const hues = ["#2d6cdf", "#e8a33a", "#3fb68b", "#d9534f", "#8a5cd8"];
    for (let i = 0; i < 6; i++) { g.fillStyle = hues[(i + s) % hues.length]!; g.fillRect(0, i * 34, 320, 34); }
    g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(60 + (s * 8) % 220, 100, 26, 0, Math.PI * 2); g.fill();
  });
}
function sheetTexture() {
  return canvasTexture("L1521-sheet", 400, 520, (g) => {
    g.fillStyle = "#f4f6fa"; g.fillRect(0, 0, 400, 520);
    g.fillStyle = "#2d6cdf"; g.fillRect(30, 30, 220, 26);
    g.fillStyle = "#9aa3b2";
    for (let i = 0; i < 16; i++) g.fillRect(30, 90 + i * 22, 300 + 40 * rnd("sh", i), 8);
    g.strokeStyle = "#c2c8d2"; g.lineWidth = 3; g.strokeRect(270, 30, 100, 60);
    g.fillStyle = "#6a7384"; g.fillRect(30, 480, 280, 8);
  });
}

const Bench: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const flash = (n: string, d = 20) => (has(n) && on(n) ? Math.max(0, 1 - (f - at(n)) / d) : 0);
  const tvOn = k("tv", 8) * (1 - k("tvoff", 6));
  const oven = k("oven", 10) * (1 - k("ovenoff", 8));
  const bulb = Math.max(k("bulb", 10), k("bulbglow", 10));
  // the balance: positive tilt = right side down
  let tilt = 0;
  if (has("pan")) tilt -= 0.12 * k("pan", 14);
  if (has("rpan")) tilt += 0.2 * k("rpan", 16);
  if (has("tilt") && on("tilt")) tilt += 0.18 * Math.sin((f - at("tilt")) * 0.16) * Math.max(0, 1 - (f - at("tilt")) / 60);
  if (has("heavy")) tilt -= 0.38 * k("heavy", 10) * (1 - k("ghostfade", 18));
  if (has("level")) tilt *= 1 - 0.85 * k("level", 20);
  if (has("right") && !has("rpan")) tilt += 0.05 * k("right", 14);
  const scaleOn = Math.max(k("scale", 12), 0.5);
  const right = Math.max(k("right", 14), k("rphone", 14), has("rpan") || has("figr") ? 1 : 0);
  const panL: V3 = [SCALE[0] - ARM * Math.cos(tilt), 2.35 + ARM * Math.sin(tilt), SCALE[2]];
  const panR: V3 = [SCALE[0] + ARM * Math.cos(tilt), 2.35 - ARM * Math.sin(tilt), SCALE[2]];
  const sheet = Math.max(k("paper", 16), has("lens") || has("footnote") ? 1 : 0);
  const lensY = has("scroll") ? k("scroll", 30) : 0;
  const timer = (n: string, dur: number, stop = 1) => (has(n) && on(n) ? Math.min(stop, (f - at(n)) / dur) : 0);
  const anchors: Record<string, Anchor> = {
    all: { look: [-0.6, 1.5, 0], dir: [0.05, 0.32, 1], d: 15 },
    tv: { look: [TV[0], 2.0, TV[2]], dir: [0.25, 0.1, 1], d: 5.2 },
    oven: { look: [OVEN[0], 1.3, OVEN[2]], dir: [0.15, 0.2, 1], d: 4.8 },
    bulb: { look: [BULB[0], 2.2, BULB[2]], dir: [-0.2, 0.15, 1], d: 4.6 },
    phone: { look: [panL[0], 2.6, panL[2]], dir: [-0.15, 0.2, 1], d: 3.6 },
    scale: { look: [SCALE[0], 2.2, SCALE[2]], dir: [0.1, 0.18, 1], d: 6 },
    sheet: { look: [SHEET[0], 0.2, SHEET[2]], dir: [0.05, 1.4, 0.7], d: 3.6 },
  };
  const pos = (on2: string): V3 => on2 === "tv" ? [TV[0], 3.75, TV[2] + 0.2] : on2 === "right" ? [panR[0] + 0.2, 0.9, panR[2] + 0.9] : [SCALE[0], 4.2, 0.3];
  const Phone3: React.FC<{ at: V3; lit: number }> = ({ at: a, lit }) => (
    <group position={[a[0], a[1] + 0.48, a[2]]} rotation-x={-0.15}>
      <mesh material={mat("glossy", "#15171c")}><boxGeometry args={[0.45, 0.9, 0.05]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={glow("#2f6fdc", q(0.25 + 0.7 * lit))}><planeGeometry args={[0.38, 0.8]} /></mesh>
    </group>
  );
  return (
    <Shot p={p} b={b} anchors={anchors} seed="bench" backdrop={STEEL} floor="reflect" bloom={1.15} light={1.0}
      dust={{ c: [0, 2, 0], r0: 5, r1: 18, size: 0.08, color: "#cfe0ff" }} fog={{ color: "#05070a", near: 14, far: 40 }}>
      <Hit f={f} hit={hitFrames(b)}>
        {/* the bench */}
        <mesh position={[-0.6, 0.45, 0.2]} material={mat("clay", "#2b2119", { roughness: 0.65 })}><boxGeometry args={[14, 0.12, 3.6]} /></mesh>
        <FloorGrid x0={-7.4} x1={6.2} z0={-1.5} z1={1.9} y={0.52} step={0.5} color="#3a2e24" o={0.4} />
        {/* the television */}
        <group position={[TV[0], 0.5, TV[2]]}>
          <mesh position={[0, 0.1, 0]} material={mat("brushed", "#30343c")}><boxGeometry args={[0.9, 0.1, 0.5]} /></mesh>
          <mesh position={[0, 0.55, 0]} material={mat("brushed", "#30343c")}><boxGeometry args={[0.12, 0.9, 0.12]} /></mesh>
          <mesh position={[0, 1.6, 0]} material={mat("glossy", "#111318")}><boxGeometry args={[2.6, 1.6, 0.1]} /></mesh>
          <mesh position={[0, 1.6, 0.06]}><planeGeometry args={[2.45, 1.45]} /><meshBasicMaterial map={tvTexture(f, tvOn > 0.5)} toneMapped={false} /></mesh>
          {has("timer") && on("timer") && <mesh position={[0, 1.6, 0.12]} material={glow(TECH.amber, 0.95)}><torusGeometry args={[0.95, 0.04, 6, 64, Math.max(0.02, Math.PI * 2 * timer("timer", 40, 0.8))]} /></mesh>}
        </group>
        {/* the oven */}
        <group position={[OVEN[0], 0.5, OVEN[2]]}>
          <mesh position={[0, 0.8, 0]} material={mat("brushed", "#3a3f48")}><boxGeometry args={[1.9, 1.5, 1.4]} /></mesh>
          <mesh position={[0, 0.75, 0.71]} material={mat("glass", "#0d0f14")}><planeGeometry args={[1.4, 0.9]} /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.45 + i * 0.3, 0.6]} material={glow("#ff7a2a", q(0.08 + 0.9 * oven, 10))}><boxGeometry args={[1.3, 0.03, 0.03]} /></mesh>)}
          {has("ovtimer") && on("ovtimer") && <mesh position={[0, 0.8, 0.8]} material={glow(TECH.amber, q(0.9 * (1 - k("ovenoff", 10) * 0.6)))}><torusGeometry args={[0.6, 0.03, 6, 48, Math.max(0.02, Math.PI * 2 * timer("ovtimer", 12, 0.25))]} /></mesh>}
          <pointLight position={[0, 0.8, 1.3]} intensity={q(oven, 10) * 3} distance={4} color="#ff8a3a" />
        </group>
        {/* the balance scale */}
        <group position={[SCALE[0], 0.5, SCALE[2]]}>
          <mesh position={[0, 0.05, 0]} material={mat("brushed", "#4a505a")}><cylinderGeometry args={[0.6, 0.7, 0.1, 24]} /></mesh>
          <mesh position={[0, 0.95, 0]} material={mat("brushed", "#9aa2ae")}><cylinderGeometry args={[0.06, 0.08, 1.8, 12]} /></mesh>
        </group>
        <group position={[SCALE[0], 2.35, SCALE[2]]} rotation-z={-tilt}>
          <mesh material={mat("brushed", "#c9ced8")}><boxGeometry args={[ARM * 2 + 0.2, 0.06, 0.08]} /></mesh>
          <mesh material={glow(TECH.cyan, q(0.2 + 0.5 * scaleOn, 10))} position={[0, 0.05, 0]}><boxGeometry args={[ARM * 2, 0.01, 0.1]} /></mesh>
        </group>
        {[panL, panR].map((pp, i) => (
          <group key={i}>
            <Beam a={[pp[0], pp[1], pp[2]]} b={[pp[0], pp[1] - 0.85, pp[2]]} r={0.012} color="#9aa2ae" o={1} />
            <mesh position={[pp[0], pp[1] - 0.9, pp[2]]} material={glow(i ? TECH.amber : TECH.cyan, q(0.2 + 0.6 * (i ? Math.max(k("right", 12), flash("figr")) : k("left", 12)), 10))}><cylinderGeometry args={[0.55, 0.45, 0.06, 24]} /></mesh>
          </group>
        ))}
        <Phone3 at={[panL[0], panL[1] - 0.9, panL[2]]} lit={Math.max(k("phone", 10), 0.3)} />
        {right > 0.02 && <Phone3 at={[panR[0], panR[1] - 0.9 + (1 - right) * 1.5, panR[2]]} lit={k("rphone", 10)} />}
        {has("heavy") && <mesh position={[panL[0], panL[1] - 0.45 + (1 - k("heavy", 10)) * 1.5, panL[2] - 0.3]} material={glow("#ff8a6a", q(0.5 * k("heavy", 10) * (1 - k("ghostfade", 18))))}><boxGeometry args={[0.7, 0.5, 0.5]} /></mesh>}
        {has("band") && <mesh position={[SCALE[0], 1.45, SCALE[2] + 0.3]} material={glow(TECH.cyan, q(0.6 * k("band", 14)))}><boxGeometry args={[ARM * 2 + 1.2, 0.12, 0.02]} /></mesh>}
        {/* the bulb on its lamp */}
        <group position={[BULB[0], 0.5, BULB[2]]}>
          <mesh position={[0, 0.06, 0]} material={mat("brushed", "#30343c")}><cylinderGeometry args={[0.4, 0.45, 0.1, 20]} /></mesh>
          <Beam a={[0, 0.1, 0]} b={[0, 1.6, 0]} r={0.04} color="#3a3f48" o={1} />
          <mesh position={[0, 1.85, 0]} material={glow("#fff2c8", q(0.15 + 0.85 * bulb, 10))}><sphereGeometry args={[0.28, 16, 12]} /></mesh>
          {has("bulbtimer") && on("bulbtimer") && <mesh position={[0, 1.85, 0.1]} material={glow(TECH.amber, 0.9)}><torusGeometry args={[0.6, 0.03, 6, 48, Math.max(0.02, Math.PI * 2 * timer("bulbtimer", 120, 1))]} /></mesh>}
          <pointLight position={[0, 1.9, 0.5]} intensity={q(bulb, 10) * (2 + 3 * k("bulbglow", 12))} distance={5 + 4 * k("bulbglow", 12)} color="#fff0c0" />
        </group>
        {/* Google's report sheet, the lens, the empty stamp box, the footnote */}
        {sheet > 0.02 && <group position={[SHEET[0] + (1 - sheet) * 4, SHEET[1] + 0.52, SHEET[2]]} rotation-x={-Math.PI / 2}>
          <mesh><planeGeometry args={[1.6, 2.08]} /><meshBasicMaterial map={sheetTexture()} toneMapped={false} color={k("glowsheet", 10) > 0.5 ? "#ffffff" : "#c8ccd4"} /></mesh>
          {has("glowsheet") && <mesh position={[-0.24, 0.9, 0.01]} material={glow("#2d6cdf", q(0.6 * k("glowsheet", 10)))}><planeGeometry args={[0.9, 0.12]} /></mesh>}
          {has("nostamp") && <mesh position={[0.52, 0.8, 0.01]} material={glow("#ff6a4a", q(0.3 + 0.4 * Math.abs(Math.sin(f * 0.15)) * k("nostamp", 8)))}><ringGeometry args={[0.18, 0.22, 4, 1, Math.PI / 4]} /></mesh>}
          {has("footnote") && <mesh position={[-0.1, -0.85, 0.01]} material={glow(TECH.amber, q(0.85 * k("footnote", 10)))}><planeGeometry args={[1.2, 0.07]} /></mesh>}
          {has("lens") && <group position={[0.1, 0.6 - 1.4 * lensY, 0.25 * k("lens", 12)]}>
            <mesh material={mat("brushed", "#c9ced8")}><torusGeometry args={[0.32, 0.04, 8, 32]} /></mesh>
            <mesh material={mat("glass", "#dfefff", { transparent: true, opacity: 0.25 })}><circleGeometry args={[0.3, 32]} /></mesh>
            <Beam a={[0.22, -0.22, 0]} b={[0.6, -0.6, 0]} r={0.04} color="#5a606a" o={1} />
          </group>}
        </group>}
        {/* the text tag and the greyed picture and video icons over the phone */}
        {has("textchip") && <Label3D at={[panL[0] - 0.9, panL[1] + 0.2, panL[2] + 0.3]} offset={[0, 0, 0]} text="TEXT" start={b.fr(b.prm.moments?.find((m) => m.do === "textchip")?.at)} end={9999} px={48} color={TECH.cyan} align="left" />}
        {has("picture") && <group position={[panL[0] - 0.4, panL[1] + 1.2 - 0.3 * (1 - k("picture", 10)), panL[2]]}>
          <mesh material={mat("brushed", "#6a7080")}><boxGeometry args={[0.7, 0.55, 0.04]} /></mesh>
          <mesh position={[0, -0.05, 0.03]} rotation-z={Math.PI / 4} material={glow("#8a92a2", q(0.4 * k("picture", 10)))}><planeGeometry args={[0.3, 0.3]} /></mesh>
        </group>}
        {has("film") && <group position={[panL[0] + 0.5, panL[1] + 1.2 - 0.3 * (1 - k("film", 10)), panL[2]]}>
          <mesh material={mat("brushed", "#6a7080")}><boxGeometry args={[0.7, 0.55, 0.04]} /></mesh>
          {[-0.2, 0, 0.2].map((x, i) => <mesh key={i} position={[x, 0.2, 0.03]} material={glow("#8a92a2", q(0.4 * k("film", 10)))}><planeGeometry args={[0.1, 0.07]} /></mesh>)}
        </group>}
        {has("cross") && on("cross") && <Beam a={[panL[0] - 0.85, panL[1] + 1.55, panL[2] + 0.1]} b={[panL[0] - 0.85 + 1.8 * k("cross", 12), panL[1] + 1.55 - 0.7 * k("cross", 12), panL[2] + 0.1]} r={0.04} color="#ff5a4a" o={0.95} />}
      </Hit>
      <Meter b={b} position={[5.6, 1.6, 0.2]} r={0.7} />
      <SignBoard b={b} at={[-0.6, 4.3, -1.2]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-0.6, 4.3, -1.14]} />
    </Shot>
  );
};
export default Bench;
