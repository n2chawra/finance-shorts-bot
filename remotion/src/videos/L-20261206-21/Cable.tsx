// Cable: the keyboard's chip, its cable running across the desk to a computer whose screen shows a layout table. Actions
// (params.moments `do`): desk, jfade (a J over the keyboard fades), slot (a key's outline lights on a small map of the
// keyboard), pressmap, code (a card of lit dots forms at the chip), card, poll, polls (pulses run up the cable from the
// computer), report (the card rides down the cable), arrive, open, table (the layout table lights on the screen), scan
// (the card slides along it), match, jout (a J lifts out of its cell), swap (the table flips to a French layout), qkey,
// atype (an A comes out of the Q key's cell), same, jfly (the J flies into the text), app, caret, drawn. Figures only
// from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, canvasTexture, glow, mat, type V3 } from "../../three/index";
import { FloorGrid, lerpV, NIGHT, PulseRing, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { CARET, CHIP, CodeCard, CYAN, Glyph, J, Keyboard, keyX, keyZ, Monitor, firstHit, Hit, Wall } from "./kb";

const KBS = 0.6;
const KB_AT: V3 = [-3.2, 0, 0.6];
const CHIP_W: V3 = [KB_AT[0] + CHIP[0] * KBS, 0.12, KB_AT[2] + CHIP[2] * KBS];
const PC_AT: V3 = [2.4, 0, -1.6];
const CABLE_A: V3 = [CHIP_W[0], 0.08, CHIP_W[2] - 0.9];
const CABLE_B: V3 = [PC_AT[0] - 1.2, 0.08, PC_AT[2] + 0.3];
const ROWS_US = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const ROWS_FR = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN"];
/** a cell's centre on the screen, from where tableTex draws it (the table plane is 1.9 × 0.95 at [0.85, 0.05]) */
const cell = (r: number, c: number): V3 => [0.85 + ((31 + c * 48 + r * 16) / 512 - 0.5) * 1.9, 0.05 + (0.5 - (42 + r * 80) / 256) * 0.95, 0.04];

function tableTex(rows: string[], key: string) {
  return canvasTexture(`L0621-table-${key}`, 512, 256, (g) => {
    g.fillStyle = "#0b1626"; g.fillRect(0, 0, 512, 256);
    g.font = "700 40px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    rows.forEach((row, r) => row.split("").forEach((ch, c) => {
      const x = 30 + c * 48 + r * 16, y = 40 + r * 80;
      g.strokeStyle = "#2d4a6e"; g.lineWidth = 3; g.strokeRect(x - 20, y - 30, 42, 60);
      g.fillStyle = "#cfe2ff"; g.fillText(ch, x + 1, y + 2);
    }));
  });
}

const Cable: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const anchors: Record<string, Anchor> = {
    all: { look: [-0.4, 0.8, -0.6], dir: [0.05, 0.55, 1], d: 6.8 },
    keyboard: { look: [KB_AT[0] + 0.4, 0.4, KB_AT[2] - 0.2], dir: [0.15, 0.85, 0.85], d: 3.6 },
    cable: { look: [-0.4, 0.3, -0.8], dir: [0.1, 0.8, 0.9], d: 4.4 },
    pc: { look: [PC_AT[0], 1.5, PC_AT[2]], dir: [0.05, 0.12, 1], d: 4.8 },
    table: { look: [PC_AT[0] + 0.85, 1.55, PC_AT[2]], dir: [0.02, 0.06, 1], d: 2.8 },
  };
  const pos = (on: string): V3 => on === "keyboard" ? [KB_AT[0] - 0.6, 1.3, KB_AT[2]] : [0, 1.5, 0];
  const signAt = (): V3 => [-3.2, 2.2, -1.4];
  const fr = has("swap") ? k("swap", 20) : 0;
  const us = React.useMemo(() => tableTex(ROWS_US, "us"), []);
  const fra = React.useMemo(() => tableTex(ROWS_FR, "fr"), []);
  const tableOn = has("table") ? k("table", 14) : has("jout") || has("match") || has("swap") || has("arrive") || has("jfly") ? 1 : 0;
  // the card: at the chip, riding down the cable, arriving, sliding along the table
  const cardK = Math.max(k("code", 12), has("card") || has("report") || has("arrive") || has("open") ? 1 : 0);
  const ride = Math.max(k("report", 40), has("arrive") && !has("report") ? 1 : 0);
  const atPc = has("arrive") && f >= at("arrive") || (has("report") && ride >= 1);
  const cardPos: V3 = atPc ? [PC_AT[0] - 0.9, 0.6, PC_AT[2] + 0.6] : lerpV([CHIP_W[0], 0.55, CHIP_W[2] - 0.2], [CABLE_B[0], 0.4, CABLE_B[2]], ride);
  const polls = has("poll") && f >= at("poll") ? ((f - at("poll")) % (has("polls") && f >= at("polls") ? 14 : 30)) / (has("polls") && f >= at("polls") ? 14 : 30) : -1;
  const jout = k("jout", 14), jfly = k("jfly", 22);
  const jCell = cell(1, 6);
  const typedJ = has("drawn") || (has("jfly") && jfly >= 1);
  const blink = has("caret") && f >= at("caret") ? (Math.floor((f - at("caret")) / 8) % 2 === 0 ? 1 : 0.15) : 0.7;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="cable" backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.85}
      dust={{ c: [0, 1.5, -0.5], r0: 3, r1: 10, size: 0.06, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 14, far: 34 }}>
      <Wall z={-5} tint="#3a5a8a" />
      <Block size={[12, 0.2, 6.5]} radius={0.04} material={mat("clay", "#2a1e16", { roughness: 0.7 })} position={[0, -0.11, -0.6]} />
      <FloorGrid x0={-5.8} x1={5.8} z0={-3.8} z1={2.6} y={0.0} step={0.45} color="#3a2a1e" o={0.4} />
      <Hit f={f} hit={firstHit(b)} amp={0.04}>
      <group position={KB_AT} scale={KBS} rotation-y={0.15}>
        <Keyboard see={0.6} grid={0.4} chip={Math.max(k("code", 10), 0.3)} pressed={(r, c) => (r === J.r && c === J.c ? k("pressmap", 8) : 0)} lit={[{ r: J.r, c: J.c, color: CYAN, k: q(Math.max(k("slot", 10), k("pressmap", 8)), 10) }]} />
      </group>
      </Hit>
      {/* the J the chip does not know, over the keyboard */}
      {has("jfade") && <Glyph ch="J" s={0.8} color="#e8edf7" o={1 - k("jfade", 16)} position={[KB_AT[0], 1.6, KB_AT[2]]} />}
      {/* a small map of the keyboard: the key's position outlined */}
      {has("slot") && f >= at("slot") && (
        <group position={[KB_AT[0] + 0.2, 1.4, KB_AT[2] - 0.6]} scale={0.32 * k("slot", 12)}>
          {Array.from({ length: 5 }, (_, r) => Array.from({ length: 15 }, (_, c) => (
            <mesh key={`${r}-${c}`} position={[keyX(c), -keyZ(r), 0]} material={r === J.r && c === J.c ? glow(CYAN, 1) : glow("#3a4a66", 0.6)}><boxGeometry args={[0.3, 0.3 - 0.12 * (r === J.r && c === J.c ? k("pressmap", 8) : 0), 0.02]} /></mesh>
          )))}
        </group>
      )}
      {/* the cable across the desk, and the computer */}
      <mesh position={lerpV(CABLE_A, CABLE_B, 0.5)} rotation-y={-Math.atan2(CABLE_B[2] - CABLE_A[2], CABLE_B[0] - CABLE_A[0])} rotation-z={Math.PI / 2} material={mat("rubber", "#202228")}><cylinderGeometry args={[0.05, 0.05, Math.hypot(CABLE_B[0] - CABLE_A[0], CABLE_B[2] - CABLE_A[2]), 12]} /></mesh>
      <Block size={[0.9, 1.6, 1.6]} radius={0.06} material={mat("glossy", "#14161c")} position={[PC_AT[0] - 1.4, 0.8, PC_AT[2] + 0.2]} />
      <mesh position={[PC_AT[0] - 1.4, 1.3, PC_AT[2] + 1.01]} material={glow(CYAN, 0.8)}><boxGeometry args={[0.3, 0.03, 0.01]} /></mesh>
      {polls >= 0 && <mesh position={lerpV(CABLE_B, CABLE_A, polls)} material={glow("#9fe0ff", 1)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>}
      {cardK > 0.02 && !(has("scan") || has("match")) && (
        <group position={cardPos} rotation-y={-0.2}>
          <CodeCard k={cardK * 0.7} />
          {has("open") && <mesh position={[0, 0, 0.08]} material={glow(CYAN, q(k("open", 10), 10))}><boxGeometry args={[0.24, 0.24, 0.01]} /></mesh>}
        </group>
      )}
      {has("same") && f >= at("same") && <PulseRing f={f} start={at("same")} at={[cardPos[0], cardPos[1], cardPos[2] + 0.1]} r={0.6} color="#ffd36b" flat={false} />}
      <Monitor position={PC_AT} glowK={has("app") ? 0.6 + 0.4 * k("app", 14) : 0.85}>
        {/* the layout table on the right of the screen, flipping to French */}
        {tableOn > 0.02 && (
          <group position={[0.85, 0.05, 0.01]} scale={[1, tableOn, 1]}>
            <mesh scale={[1, Math.max(0.04, Math.abs(Math.cos(Math.PI * fr))), 1]}><planeGeometry args={[1.9, 0.95]} /><meshBasicMaterial map={fr < 0.5 ? us : fra} toneMapped={false} /></mesh>
          </group>
        )}
        {/* the card sliding along the table to its key's cell */}
        {(has("scan") || has("match")) && (
          <group position={lerpV([cell(1, 0)[0], cell(1, 0)[1], 0.05], [jCell[0], jCell[1], 0.05], Math.max(k("scan", 30), k("match", 6)))} scale={0.18}>
            <CodeCard />
          </group>
        )}
        {has("match") && f >= at("match") && <PulseRing f={f} start={at("match")} at={[jCell[0], jCell[1], 0.04]} r={0.12} color="#ffffff" flat={false} />}
        {has("qkey") && <mesh position={[cell(0, 0)[0], cell(0, 0)[1], 0.03]} material={glow("#ffd36b", q(0.5 * k("qkey", 10), 10))}><boxGeometry args={[0.13, 0.24, 0.01]} /></mesh>}
        {has("atype") && f >= at("atype") && <Glyph ch="A" s={0.32} color="#ffd36b" o={k("atype", 8)} position={[cell(0, 0)[0], cell(0, 0)[1] + 0.3 * k("atype", 16), 0.06]} />}
        {/* the J lifting out of its cell and flying into the text */}
        {(has("jout") || has("jfly")) && !typedJ && (
          <Glyph ch="J" s={0.36} color="#ffffff" o={Math.max(jout, has("jfly") ? 1 : 0)} position={lerpV([jCell[0], jCell[1] + 0.25 * Math.max(jout, has("jfly") ? 1 : 0), 0.08], CARET, jfly)} />
        )}
        {typedJ && <Glyph ch="J" s={0.36} color="#e8f4ff" position={CARET} />}
        <mesh position={[CARET[0] + (typedJ ? 0.24 : 0) + 0.04, CARET[1], 0.01]} material={glow("#cfe6ff", q(blink, 10))}><boxGeometry args={[0.025, 0.3, 0.01]} /></mesh>
      </Monitor>
      <Words b={b} pos={pos} signAt={signAt} px={46} />
    </Shot>
  );
};
export default Cable;
