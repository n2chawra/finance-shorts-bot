// Sound (3D, storm-weather look: grey sky, a breeze on the water): the Golden Ray leaving port down St. Simons Sound,
// seen from its starboard side. Modes (params.mode):
//   hook  wide on the tall car carrier sliding down the sound (under 1.5 s), medium on its side; the stability screen
//         slides in and stamps STABLE;
//   roll  close beside the hull: the bow swings right, the wake curls, the hull leans to port until its red bottom shows;
//   fail  from above: the wake draws a hard curve to the right, the hull leans and rolls onto its side; far wide;
//   loop  the ship upright again with the screen, pulling back to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CarCarrier, CloudDeck, cue, DisasterStage, Focus, glow, Ocean, type CamKey, type V3 } from "../../three/index";
import { AMBER, ANTON, Chip, figOf, GREEN, INK, MONO, moments, Over, PANEL, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [5.5, 5.2, 10.5], look: [0, 0.2, 0], fov: 46 };
const MED: Pose = { pos: [3.0, 2.8, 6.6], look: [0.2, 0.5, 0], fov: 46 };
const CLOSE: Pose = { pos: [1.4, 1.0, 4.6], look: [0.2, 0.5, 0], fov: 46 };
const TOPW: Pose = { pos: [7, 12, 11], look: [0, 0, 0], fov: 46 };
const TOPM: Pose = { pos: [4.5, 7, 7.5], look: [0, 0.2, 0], fov: 46 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

/** The stability program's screen (HTML), with its tick. */
export const StabScreen: React.FC<{ t: number; at: number; tick: number; scroll?: number }> = ({ t, at, tick, scroll = 0 }) => {
  const o = cue(t, at, 8);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: 880, width: 600, opacity: o, transform: `translateX(${(1 - o) * -60}px)`, background: PANEL,
      border: `4px solid ${GREEN}`, borderRadius: 10, padding: "16px 22px", fontFamily: MONO, color: INK }}>
      <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 2 }}>STABILITY PROGRAM</div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ height: 14, margin: "12px 0", background: "rgba(255,255,255,0.18)", width: `${60 + 30 * Math.abs(Math.sin(i * 1.7 + scroll / 6))}%` }} />
      ))}
      <div style={{ fontFamily: ANTON, fontSize: 84, color: GREEN, transform: `scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(t - tick) / 8) * (t >= tick ? 1 : 0)})`, transformOrigin: "left center", opacity: t >= tick ? 1 : 0.15 }}>
        STABLE ✓
      </div>
    </div>
  );
};

/** A channel buoy bobbing. */
const Buoy: React.FC<{ at: V3; t: number; color: string }> = ({ at, t, color }) => (
  <group position={[at[0], at[1] + 0.05 * Math.sin(t / 10 + at[0]), at[2]]}>
    <mesh><cylinderGeometry args={[0.08, 0.12, 0.35, 12]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
    <mesh position={[0, 0.25, 0]} material={glow(color, 0.9)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
  </group>
);

const Sound: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[];
  let heel = 0, yaw = 0, wakeK = 0.4, flash = 0;
  if (mode === "hook") {
    heel = -0.12 - 0.18 * cue(t, 0, Math.max(20, end), (x) => x);
    yaw = -0.08;
    keys = [k(WIDE, 0), k(WIDE, Math.min(e("computer"), 40) - 3), k(MED, Math.min(e("computer"), 40) + 12), k(MED, end + 10)];
  } else if (mode === "roll") {
    yaw = -0.08 - 0.27 * cue(t, e("Then"), 20);
    heel = -0.3 - 0.75 * cue(t, e("heeled"), 40, (x) => x * x * (3 - 2 * x));
    wakeK = 0.4 + 0.6 * cue(t, e("turn"), 10);
    keys = [k(MED, 0), k(MED, e("heeled") - 3), k(CLOSE, e("heeled") + 12), k(CLOSE, e("degrees") - 3), k(MED, e("degrees") + 14), k(MED, end + 10)];
  } else if (mode === "fail") {
    yaw = -1.19 * cue(t, e("turn"), 40);
    heel = -0.5 * cue(t, e("ship"), 14) - 1.07 * cue(t, e("never"), 26);
    wakeK = 1;
    flash = t >= e("never") ? Math.max(0, 1 - (t - e("never")) / 8) : 0;
    keys = [k(TOPW, 0), k(TOPW, Math.min(e("turn"), 40) - 3), k(TOPM, Math.min(e("turn"), 40) + 12), k(TOPM, e("never") - 3), k(WIDE, e("never") + 18), k(WIDE, end + 10)];
  } else {
    keys = [k(MED, 0), k(MED, e("believed") - 3), k(WIDE, end), k(WIDE, end + 10)];
  }
  const dark = mode === "fail" ? 0.3 * (1 - cue(t, e("turn"), 8)) : 0;
  const drift = mode === "fail" ? 0 : (t * 0.006) % 6;
  return (
    <DisasterStage look="storm" floor={false} dof={0.5} shadowBox={10} light={0.9}
      backdrop={{ top: "#59636d", bottom: "#aab4bc" }} fog={{ color: "#9aa4ad", near: 16, far: 60 }} vignette={0.4} bloom={0.5}
      overlay={
        <Over t={t} flash={flash} dark={dark}>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="SEPTEMBER · ST. SIMONS SOUND" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={-60} text="GOLDEN RAY" top={395} size={58} color={AMBER} border={AMBER} />}
          {(mode === "hook" || mode === "loop") && <StabScreen t={t} at={-30} tick={mode === "hook" ? e("stable") : e("computer")} scroll={mode === "loop" ? t * 2 : 0} />}
          {mode === "roll" && <Readout x={70} y={300} label="HEEL · DEGREES" k={cue(t, e("heeled") - 6, 6)} value={countText(fig("heel"), cue(t, e("heeled"), Math.max(10, e("degrees") - e("heeled") - 4), (x) => x))} color={RED} t={t} hit={e("degrees")} />}
          {mode === "fail" && <Readout x={70} y={300} label="TURN TO STARBOARD · DEG" k={cue(t, e("turn") - 6, 6)} value={countText(fig("turn"), 1)} color={AMBER} t={t} hit={e("right")} size={90} />}
          {mode === "fail" && t >= e("never") && <StampHtml t={t} at={e("never")} text="CAPSIZED" x={140} y={560} size={80} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={[0, 0.6, 0]} range={10} />
      <directionalLight position={[-5, 10, 8]} intensity={1.1} color="#eef2f5" castShadow />
      <ambientLight intensity={0.6} color="#b8c2cc" />
      <Ocean frame={t} size={90} waves={{ amp: 0.07, length: 2.4 }} color="#4f6672" />
      {mode !== "fail" && <CloudDeck frame={t} y={9} size={120} cover={0.75} puffs={60} wind={[0.4, 0.05]} seed="gr-sky" color="#c3cad1" shade="#6b757f" />}
      {/* the low shore with trees across the sound, a lighthouse */}
      <mesh position={[0, -0.3, -18]} scale={[40, 0.8, 3]}><sphereGeometry args={[1, 24, 10]} /><meshStandardMaterial color="#5d6b4a" roughness={1} /></mesh>
      <mesh position={[-9, 1.2, -16]}><cylinderGeometry args={[0.18, 0.25, 3, 12]} /><meshStandardMaterial color="#f2efe6" roughness={0.6} /></mesh>
      {[[-5, 0, 4], [5, 0, 4], [-8, 0, -4]].map((b, i) => <Buoy key={i} at={b as V3} t={t} color={i % 2 ? "#3aa35a" : "#c83a2e"} />)}
      <group position={[drift, 0, 0]} rotation-y={yaw}>
        <CarCarrier heel={heel} seed="golden" />
        {/* the wake behind the stern */}
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[-4.4 - i * 0.7, 0.03, 0.2 * Math.sin(i * 0.8) * (mode === "fail" ? 0 : 1) + (mode !== "hook" && mode !== "loop" ? i * i * 0.04 * wakeK : 0)]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.35 + i * 0.12, 20]} />
            <meshBasicMaterial color="#e8eef2" transparent opacity={0.4 * (1 - i / 10)} />
          </mesh>
        ))}
      </group>
    </DisasterStage>
  );
};
export default Sound;
