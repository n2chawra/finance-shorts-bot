// Tail (3D, inside the top of the fin, cut away): the trim jackscrew big, from its gearbox and two motors up through the
// bronze nut in its gimbal to the stabiliser's front spar. Modes (params.mode):
//   screw  the fin's frame, the screw and nut; the motors spin the screw, it climbs through the nut and tilts the
//          stabiliser, then reverses;
//   turn   the nut close, its thread worn to slivers glowing amber; the worn-away readout; WORN AWAY;
//   fail   silence, the nut red; the last slivers tremble, shear off in curls (sub-boom) and the screw jumps up; on
//          "tail" it cuts to the jet over the sea pitching into its dive (Sky's dive mode).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, Jackscrew, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED, StampHtml } from "./ui";
import { SkyScene } from "./Sky";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [2.6, 0.9, 5.0], look: [0.3, 0.2, 0], fov: 50 };
const MED: Pose = { pos: [2.0, 0.7, 4.0], look: [0.25, 0.3, 0], fov: 48 };
const CLOSE: Pose = { pos: [1.0, 0.45, 1.8], look: [0, 0.15, 0], fov: 44 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Tail: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "screw";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  if (mode === "fail" && t >= e("tail")) return <SkyScene p={p} mode="dive" from={e("tail")} />;

  let keys: CamKey[];
  let turn = 0, travel = 0, grease = 0.15, wear = 0.3, hot = 0, strip = 0, pull = 0, flash = 0, dark = 0, skin = 0;
  if (mode === "screw") {
    const tu = e("turns"), ti = e("tilts"), st = e("stabiliser");
    skin = 0.3 * (1 - cue(t, e("Inside"), 10));
    grease = 0.6;
    wear = 0;
    const spin = Math.max(0, t - tu);
    turn = spin * 0.35 - Math.max(0, t - st) * 0.7;
    travel = cue(t, ti, 16) - 1.6 * cue(t, st, 18);
    keys = [k(WIDE, 0), k(WIDE, Math.min(e("screw"), 40) - 3), k(MED, Math.min(e("screw"), 40) + 12), k(MED, e("nut") - 3), k(CLOSE, e("nut") + 10), k(CLOSE, st - 3), k(MED, st + 14), k(MED, end + 10)];
  } else if (mode === "turn") {
    turn = t * 0.05;
    grease = 0;
    wear = 0.55 + 0.35 * cue(t, e("flight"), 20);
    hot = 0.4 + 0.5 * cue(t, e("thickness"), 12);
    keys = [k(MED, 0), k(MED, e("thickness") - 3), k(CLOSE, e("thickness") + 10), k(CLOSE, end + 10)];
  } else {
    const sh = e("sheared");
    grease = 0;
    wear = 0.9;
    hot = 1;
    turn = t * 0.04 + (t > e("last") && t < sh ? 0.03 * Math.sin(t * 2.4) : 0);
    strip = cue(t, sh, 10);
    pull = cue(t, sh + 2, 8);
    flash = t >= sh ? Math.max(0, 1 - (t - sh) / 8) : 0;
    dark = 0.35 * (1 - cue(t, e("last"), 8)) * cue(t, 0, 4);
    keys = [k(CLOSE, 0), k(CLOSE, sh - 2), k({ ...CLOSE, pos: [1.3, 0.75, 2.3] }, sh + 10), k({ ...CLOSE, pos: [1.3, 0.75, 2.3] }, end + 10)];
  }
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.8} shadowBox={6} light={0.95}
      backdrop={{ top: "#243546", bottom: "#4a6177", glow: "rgba(255,176,0,0.10)" }} vignette={0.45} bloom={0.7}
      overlay={
        <Over t={t} flash={flash} dark={dark}>
          {mode === "screw" && <Chip t={t} at={e("screw")} text="JACKSCREW" top={300} size={56} color={AMBER} border={AMBER} />}
          {mode === "screw" && <Chip t={t} at={e("nut")} text="NUT" top={400} size={56} />}
          {mode === "screw" && <Chip t={t} at={e("tilts")} text="STABILISER TILTS" top={500} size={48} color={INK} border={AMBER} />}
          {mode === "turn" && <Readout x={70} y={300} label="THREAD WORN AWAY" k={cue(t, e("About") - 6, 6)} value={countText(fig("worn"), cue(t, e("About") - 6, 12, (x) => x))} color={RED} t={t} hit={e("thickness")} />}
          {mode === "turn" && t >= e("thickness") && <StampHtml t={t} at={e("thickness")} text="WORN AWAY" x={110} y={620} size={74} />}
          {mode === "fail" && <Chip t={t} at={e("last")} text="LAST THREAD" top={300} size={52} color={RED} border={RED} />}
          {mode === "fail" && t >= e("sheared") && <StampHtml t={t} at={e("sheared")} text="SHEARED" x={130} y={420} size={80} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.012} />
      <Focus at={[0, 0.15, 0]} range={mode === "screw" ? 6 : 3} />
      <ambientLight intensity={0.45} color="#b9c6d4" />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff0d8" castShadow />
      <pointLight position={[0.8, 0.4, 1.2]} intensity={hot > 0.5 ? 2.2 : 0.8} color={hot > 0.5 ? "#ff7a3a" : "#ffd9a0"} distance={5} />
      <Jackscrew turn={turn} travel={travel} grease={grease} wear={wear} hot={hot} strip={strip} pull={pull} cut stabColor="#e9edf1" seed={`as-${mode}`} />
      {/* the fin's skin, fading away to show the inside on "Inside" */}
      {skin > 0.02 ? (
        <mesh position={[0, 0, 0.9]}>
          <boxGeometry args={[3.6, 3.8, 0.04]} />
          <meshStandardMaterial color="#0b2c55" roughness={0.5} metalness={0.2} transparent opacity={skin} />
        </mesh>
      ) : null}
      {/* the fin's inside behind: spars, ribs and stringers with rivet rows, lit from the side */}
      <mesh position={[0.2, 0.2, -1.0]} receiveShadow><boxGeometry args={[9, 7, 0.05]} /><meshStandardMaterial color="#2d4256" roughness={0.65} metalness={0.35} /></mesh>
      {Array.from({ length: 13 }, (_, i) => -3.6 + i * 0.6).map((x) => (
        <mesh key={`v${x}`} position={[x, 0.2, -0.92]} castShadow receiveShadow><boxGeometry args={[0.07, 7, 0.14]} /><meshStandardMaterial color="#6e7c88" roughness={0.5} metalness={0.6} /></mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => -2.8 + i * 0.55).map((y) => (
        <mesh key={`h${y}`} position={[0.2, y, -0.88]} castShadow receiveShadow><boxGeometry args={[9, 0.05, 0.1]} /><meshStandardMaterial color="#8794a0" roughness={0.45} metalness={0.6} /></mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => Array.from({ length: 14 }, (_, j) => (
        <mesh key={`r${i}-${j}`} position={[-3.6 + j * 0.6 + 0.3, -2.8 + i * 0.55 + 0.27, -0.95]}><sphereGeometry args={[0.025, 6, 4]} /><meshStandardMaterial color="#b9c3cc" roughness={0.3} metalness={0.8} /></mesh>
      )))}
      <mesh position={[-1.4, 0.2, -0.4]} castShadow><boxGeometry args={[0.16, 7, 0.4]} /><meshStandardMaterial color="#5a6772" roughness={0.5} metalness={0.6} /></mesh>
    </DisasterStage>
  );
};
export default Tail;
