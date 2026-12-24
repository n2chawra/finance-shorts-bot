// Shared bits for v-20261224-81 (what a hiccup is): the deep-blue body stage with the glass figure and its organs at the
// origin (kit `Body.tsx`), the big voice box seen from above, the camera anchors (metres), the word camera, the organ
// state each beat sets, tags, a flash, the clock panel and the question mark. Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  AIRWAY, Airway, BodyAir, BODY, BODYC, cue, Diaphragm, FoodPipe, glow, GlassBody, GlassBrain, Label3D, Lungs, mat, Motes, Nerve,
  PHRENIC_L, PHRENIC_R, Stage3D, TECH, VAGUS, VocalCords, wordCamera, xray, type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const q = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
/** a hiccup's kick: 0 → 1 fast on `at` (5 frames), back to 0 over the next 22 */
export const kickAt = (f: number, at: number) => (f < at ? 0 : f < at + 5 ? (f - at) / 5 : Math.max(0, 1 - (f - at - 5) / 22));
/** a value through keyframes [frame, value] (eased between them, held outside) */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}

/** Anchors inside the body (the figure faces +z; the camera mostly in front and a little to its left, +x). */
export const BODYA: Record<string, CamAnchor> = {
  body: { look: [0, 0.98, 0], dir: [0.25, 0.08, 1], d: 1.4 },
  hook: { look: [0.005, 1.17, 0.01], dir: [0.3, 0.12, 1], d: 0.8 },
  hookIn: { look: [0.005, 1.245, 0.015], dir: [0.3, 0.1, 1], d: 0.62 },
  torso: { look: [0, 1.25, 0], dir: [0.3, 0.06, 1], d: 0.9 },
  chest: { look: [0, 1.17, 0], dir: [0.35, 0.18, 1], d: 0.6 },
  diaphragm: { look: [0.04, 1.11, 0], dir: [0.7, 0.4, 1], d: 1.0 },
  lungs: { look: [0, 1.21, 0], dir: [0.3, 0.12, 1], d: 0.62 },
  stomach: { look: [0.05, 1.02, 0], dir: [0.45, 0.12, 1], d: 0.5 },
  vagus: { look: [0.02, 1.3, -0.01], dir: [0.7, 0.05, 1], d: 0.78 },
  vagusLow: { look: [0.05, 1.07, -0.02], dir: [0.7, 0.1, 1], d: 0.42 },
  neck: { look: [0.01, 1.47, 0], dir: [0.7, 0.05, 1], d: 0.48 },
  brainstem: { look: [0, 1.57, -0.025], dir: [0.9, 0.1, 1], d: 0.36 },
  head: { look: [0, 1.6, 0], dir: [0.7, 0.08, 1], d: 0.6 },
  phrenic: { look: [0.03, 1.34, 0.02], dir: [0.45, 0.05, 1], d: 0.82 },
  windpipe: { look: [0, 1.4, 0.03], dir: [0.7, 0.05, 1], d: 0.55 },
  throat: { look: [0, 1.49, 0.02], dir: [0.6, 0.05, 1], d: 0.55 },
  esoTop: { look: [0, 1.43, 0], dir: [0.9, 0.08, 0.7], d: 0.26 },
};

/** The big voice box (VocalCords) stands at VB, scale VBS (the opening about 0.3 m across), seen from above. */
export const VB: V3 = [0, 0.6, 0];
export const VBS = 0.3;
/** the middle of the folds (they run back from the front hinge at z 0.05 to the arytenoids at about -0.25) */
export const VBC: V3 = [0, 0.6, -0.1];
export const BOXA: Record<string, CamAnchor> = {
  cords: { look: VBC, dir: [0, 1, 0.38], d: 2.3 },
  larynx: { look: [0, 0.5, -0.09], dir: [0, 0.55, 1], d: 1.6 },
  throat: { look: [0, 0.52, -0.09], dir: [0.2, 0.45, 1], d: 1.8 },
  under: { look: [0, 0.6, -0.11], dir: [0.06, -1, 0.12], d: 0.62 },
};

/** params.camera → Camera3D keys with the kit's word camera (moves on the word, lands within ~1 s, parks). */
export const GLIDE = 30;
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, override?: WordCam[]): CamKey[] {
  const cams = (override ?? (p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ks = wordCamera(p.beat.events, cams, anchors);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  return ks;
}

const BACK = { top: BODYC.bgTop, bottom: BODYC.bgBottom, glow: "rgba(255,120,110,0.10)" };

/** The deep-blue room: soft warm light from inside the body, a cool rim, floating specks. */
export const BlueStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; motes?: V3; spread?: number }> = ({
  f, overlay, children, dof = 0.35, motes = [0, 1.2, 0], spread = 1,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={BACK} floor={false} bloom={0.45} dof={dof} blur={0.6} light={0.65} threshold={0.95} rim={BODYC.rim} keyFrom={[1.5, 3, 2.5]} overlay={overlay}>
      <hemisphereLight args={["#7fa6ff", "#120a12", 0.55]} />
      <pointLight position={[0.05, 1.2, 0.25]} intensity={0.8} distance={1.4} color="#ff8f7a" />
      <pointLight position={[-0.6, 1.6, 0.8]} intensity={2.2} distance={4} color="#8fc4ff" />
      <Motes f={f} spec={{ c: motes, r0: 0.4 * spread, r1: 1.6 * spread, size: 0.006 * spread, n: 90, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

/** The organs' state for one frame. */
export type Inside = {
  body?: number; breath?: number; jolt?: number;
  kick?: number; diaLit?: number; lungFill?: number; lungLit?: number;
  stomach?: number; stomachLit?: number; cut?: number; balloon?: number;
  vagus?: number; vagusLit?: number; vagusSpark?: number;
  phrenic?: number; phrenicLit?: number; phrenicSpark?: number;
  spot?: number; rings?: number; shut?: number; airwayLit?: number;
  air?: number; airPile?: number; brain?: boolean; diaHit?: number;
};

/** The glass figure with everything inside it, as `s` says. */
export const BodyInside: React.FC<{ f: number; s: Inside; hit?: number }> = ({ f, s, hit }) => (
  <group>
    <GlassBody k={s.body ?? 1} breath={s.breath ?? 0} jolt={s.jolt ?? 0} f={f} />
    <Lungs fill={s.lungFill ?? 0} lit={s.lungLit ?? 0} f={f} jolt={s.jolt ?? 0} />
    <Diaphragm kick={s.kick ?? 0} lit={s.diaLit ?? 0} f={f} hit={s.diaHit ?? hit} />
    <Airway lit={s.airwayLit ?? 0} shut={s.shut ?? 0} f={f} />
    <FoodPipe stomach={s.stomach ?? 0} lit={s.stomachLit ?? 0} cut={s.cut ?? 0} balloon={s.balloon ?? 0} f={f} />
    {(s.brain ?? true) && <GlassBrain spot={s.spot ?? 0} rings={s.rings ?? 0} f={f} />}
    <Nerve id="vagus" points={VAGUS} draw={s.vagus ?? 0} lit={s.vagusLit ?? 0} spark={s.vagusSpark ?? -1} />
    <Nerve id="phrL" points={PHRENIC_L} draw={s.phrenic ?? 0} lit={s.phrenicLit ?? 0} spark={s.phrenicSpark ?? -1} />
    <Nerve id="phrR" points={PHRENIC_R} draw={s.phrenic ?? 0} lit={s.phrenicLit ?? 0} spark={s.phrenicSpark ?? -1} />
    <BodyAir path={[AIRWAY.mouth, [0, 1.52, 0.05], ...AIRWAY.trachea, AIRWAY.bronchusL[2]!] as V3[]} flow={s.air ?? 0} pile={s.airPile ?? 0} f={f} n={46} seed="air-in" />
  </group>
);

/** The big voice box from above with the windpipe going down under it (a glass tube) and the air coming up it. */
export const VoiceBox: React.FC<{ f: number; shut: number; flash?: number; bulge?: number; air?: number; pile?: number; lit?: number; hit?: number; cutaway?: boolean }> = ({ f, shut, flash = 0, bulge = 0, air = 0, pile = 0, lit = 0, hit, cutaway = false }) => {
  const punch = hit !== undefined ? pulse(f, hit + 3, 7) : 0;
  const tube = xray("#ffc9d2", 0.8);
  const rings = Array.from({ length: 7 }, (_, i) => i);
  return (
    <group>
      <group position={VB} scale={VBS}><VocalCords shut={shut} flash={flash} bulge={Math.min(1, bulge + 0.5 * punch)} f={f} lit={lit} /></group>
      <mesh position={[0, 0.32, -0.135]} material={tube} userData={{ noClip: true }}><cylinderGeometry args={cutaway ? [0.15, 0.15, 0.5, 40, 1, true, Math.PI / 2, Math.PI] : [0.15, 0.15, 0.5, 40, 1, true]} /></mesh>
      {rings.map((i) => <mesh key={i} position={[0, 0.12 + i * 0.065, -0.135]} rotation={[Math.PI / 2, 0, cutaway ? Math.PI : 0]} material={mat("glossy", "#f7e7e3", { emissive: "#f7e7e3", emissiveIntensity: 0.12 })}><torusGeometry args={[0.152, 0.008, 8, 40, cutaway ? Math.PI : Math.PI * 1.6]} /></mesh>)}
      {/* air coming up the windpipe: along the tube toward the gap; with the cords shut it piles under them */}
      {/* open: the air streams on up through the gap; shut: it ends just under the folds and piles there */}
      {shut < 0.5
        ? <BodyAir path={[[0, 0.1, -0.135], [0, 0.35, -0.135], [0, 0.56, -0.135], [0, 0.66, -0.135], [0, 0.85, -0.135]]} flow={air} pile={pile} f={f} n={70} r={0.006} spread={0.16} seed="air-up" speed={0.012} />
        : <BodyAir path={[[0, 0.2, -0.135], [0, 0.36, -0.135], [0, 0.47, -0.13], [0, 0.545, -0.125]]} flow={air} pile={Math.min(0.72, Math.max(0.45, pile))} f={f} n={90} r={0.0055} spread={0.13} seed="air-up" speed={0.014} />}
    </group>
  );
};

/** The words-free honesty tag, top right, small caps. */
const TagBox: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: "absolute", top: 150, right: 160, opacity: o, padding: "6px 18px", borderRadius: 10, background: "rgba(5,10,28,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);
export const IllTag: React.FC = () => <TagBox text="ILLUSTRATION" />;
export const SlowTag: React.FC<{ o?: number }> = ({ o }) => <TagBox text="SLOW MOTION" o={o} />;

/** A scale badge, top left: where the camera is in the body (a word, never a figure). */
export const WhereBadge: React.FC<{ text: string; o: number }> = ({ text, o }) =>
  o > 0.01 ? (
    <div style={{ position: "absolute", left: 60, top: 150, opacity: o, display: "flex", alignItems: "center", gap: 14, padding: "8px 18px", borderRadius: 10, background: "rgba(5,10,28,0.6)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 700, color: "#fff" }}>
      <div style={{ width: 60, height: 12, borderLeft: "3px solid #fff", borderRight: "3px solid #fff", borderBottom: "3px solid #fff" }} />
      {text}
    </div>
  ) : null;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#fff3d6", o = 0.55 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

/** A big question mark over a point (a one-glyph Label3D). */
export const Ask: React.FC<{ at: V3; start: number; end?: number; px?: number; color?: string }> = ({ at, start, end, px = 130, color = BODYC.gold }) => (
  <Label3D at={at} offset={[0, 0.03, 0]} text="?" start={start} end={end} px={px} color={color} align="center" />
);

/** A clock on a glass panel (facing +z): ticks and a hand that sweeps `turns` times round. */
export const ClockPanel: React.FC<{ at: V3; turns: number; k: number; size?: number; plus?: number }> = ({ at, turns, k, size = 0.11, plus = 0 }) => {
  if (k <= 0.02) return null;
  const s = size * (0.7 + 0.3 * k);
  return (
    <group position={at} scale={s}>
      <mesh material={mat("glass", "#9fd4ff", { transparent: true, opacity: 0.18, roughness: 0.1 })}><boxGeometry args={[1.5, 2.3, 0.04]} /></mesh>
      <mesh position={[0, 0.35, 0.03]} material={xray("#bfe6ff", 1)} userData={{ noClip: true }}><torusGeometry args={[0.55, 0.03, 10, 64]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <mesh key={i} position={[0.47 * Math.sin(a), 0.35 + 0.47 * Math.cos(a), 0.03]} rotation-z={-a} material={glow("#dfeaff", 0.9)}><boxGeometry args={[0.025, i % 3 === 0 ? 0.11 : 0.06, 0.01]} /></mesh>;
      })}
      <group position={[0, 0.35, 0.045]} rotation-z={-turns * Math.PI * 2}>
        <mesh position={[0, 0.2, 0]} material={glow(BODYC.gold, 1)}><boxGeometry args={[0.035, 0.42, 0.01]} /></mesh>
      </group>
      <mesh position={[0, 0.35, 0.05]} material={glow(BODYC.gold, 1)}><circleGeometry args={[0.04, 20]} /></mesh>
      {plus > 0.02 && (
        <group position={[0, -0.7, 0.04]} scale={0.6 + 0.4 * plus}>
          <mesh material={glow("#7fe3b0", q(plus, 20))}><boxGeometry args={[0.36, 0.1, 0.01]} /></mesh>
          <mesh material={glow("#7fe3b0", q(plus, 20))}><boxGeometry args={[0.1, 0.36, 0.01]} /></mesh>
        </group>
      )}
    </group>
  );
};

export { BODY, BODYC, TECH };
export default BODYA;
