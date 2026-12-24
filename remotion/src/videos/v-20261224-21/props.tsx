// Shared bits for v-20261224-21 (how a hovering Harrier keeps level with puffs of engine air): the desert pad in
// daylight with the Harrier hovering over it, the dark x-ray studio, the cockpit, the word camera, the camera anchors,
// the overlays (illustration tag, the stick inset, the level vial, the roll arrow). No figures typed here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  cue, DesertPad, punch, Harrier, HarrierCockpit, harrierPoint, Motes, SandRing, Stage3D, wordCamera,
  type CamAnchor, type CamKey, type CockpitProps, type HarrierPart, type HarrierProps, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
/** A value through keyframes [frame, value] (eased between them, held outside). */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}

/** Where the jet hovers over the pad (its own origin: the main wheels' bottoms), and in the studio. */
export const H: V3 = [0, 4.2, 0];
export const HS: V3 = [0, 1.2, 0];
export const at = (p: V3, h: V3 = H): V3 => [h[0] + p[0], h[1] + p[1], h[2] + p[2]];
export const pt = (name: HarrierPart, h: V3 = H): V3 => at(harrierPoint(name), h);

/** Anchors over the desert pad (camera on the +z side: the right wing nearest). */
export const DESERT: Record<string, CamAnchor> = {
  wingtip: { look: pt("wingR"), dir: [0.55, 0.32, 1], d: 15 },
  wing: { look: at([-0.8, 2.2, 2.6]), dir: [0.35, 0.75, 1], d: 17 },
  aileron: { look: pt("aileronR"), dir: [-0.25, 0.7, 1], d: 13 },
  jet: { look: at([0.3, 1.5, 0]), dir: [0.75, 0.3, 1], d: 17 },
  belly: { look: at([0.2, 0.8, 0]), dir: [0.55, -0.32, 1], d: 20 },
  nozzle: { look: pt("nozzleFR"), dir: [0.55, -0.15, 1], d: 10 },
  jets: { look: at([0.2, -0.6, 0]), dir: [0.6, 0.05, 1], d: 14 },
  nose: { look: at([5.6, 1.2, 0]), dir: [0.75, -0.05, 1], d: 12 },
  tail: { look: at([-6.0, 2.0, 0]), dir: [-0.45, 0.35, 1], d: 14 },
  engine: { look: at([0.2, 1.9, 0]), dir: [0.55, 0.45, 1], d: 22 },
  // the animator's whole-jet framings (2026-12-24): the vertical frame holds the jet only from near nose-on
  hero: { look: at([1.2, 1.2, 1.9]), dir: [1, 0.26, 0.45], d: 26 },
  wingTop: { look: at([-0.6, 2.0, 2.6]), dir: [1, 0.62, 0.62], d: 21 },
  wingBack: { look: at([-1.9, 2.05, 3.2]), dir: [-0.55, 0.85, 0.55], d: 14 },
  rear: { look: at([-1.6, 1.9, 1.1]), dir: [-1, 0.5, 0.5], d: 27 },
  aileronRear: { look: at([-2.0, 2.0, 3.1]), dir: [-1, 0.62, 0.5], d: 17 },
  front: { look: at([0.4, 1.3, 0]), dir: [1, 0.16, 0.1], d: 27 },
  top: { look: at([-0.5, 1.8, 0]), dir: [0.25, 1, 0.12], d: 27 },
  pad: { look: at([-0.5, 1.4, 0]), dir: [0.25, 1, 0.12], d: 14 },
  under: { look: at([0.6, 0.6, 0.3]), dir: [1, -0.12, 0.6], d: 24 },
};

/** Anchors in the x-ray studio. */
export const STUDIO: Record<string, CamAnchor> = {
  jet: { look: at([0.3, 1.9, 0], HS), dir: [0.55, 0.9, 1], d: 22 },
  valve: { look: pt("valve", HS), dir: [0.45, 0.8, 1], d: 9 },
  engine: { look: pt("engine", HS), dir: [0.5, 0.55, 1], d: 14 },
  ducts: { look: at([0, 2.2, 0], HS), dir: [0.3, 1.25, 0.65], d: 26 },
  nose: { look: at([5.4, 1.4, 0], HS), dir: [0.7, 0.3, 1], d: 10 },
  centre: { look: at([0, 2.2, 0], HS), dir: [0.02, 1, 0.18], d: 24 },
  wingtip: { look: pt("wingR", HS), dir: [0.4, 0.5, 1], d: 12 },
  front: { look: at([0, 2.0, 0], HS), dir: [1, 0.3, 0.25], d: 26 },
};

/** Anchors in the cockpit (the stick's base at the origin). */
export const COCKPIT: Record<string, CamAnchor> = {
  stick: { look: [0.05, 0.5, 0], dir: [-0.7, 0.55, 0.45], d: 1.5 },
  hand: { look: [0.05, 0.55, 0], dir: [-0.6, 0.5, 0.6], d: 1.7 },
  cockpit: { look: [0.35, 0.5, 0], dir: [-1, 0.65, 0.2], d: 2.4 },
  pedals: { look: [0.7, 0.15, 0], dir: [-0.8, 0.85, 0.35], d: 1.4 },
  lever: { look: [0.0, 0.55, -0.42], dir: [-0.5, 0.75, 0.4], d: 1.1 },
};

/** Frames a framing change glides over (1.2 s). */
export const GLIDE = 36;
/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks), each glide given room. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>, own?: WordCam[]): CamKey[] {
  // `own`: the beat's camera as the animator set it (the same list is in script.json's params.camera)
  const cams = own ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const ks = wordCamera(p.beat.events, cams, anchors);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  const last = ks[ks.length - 1];
  if (last && last.f > p.beat.frames - 3 && ks.length > 1) last.f = Math.max(ks[ks.length - 2]!.f + 6, p.beat.frames - 3);
  return ks;
}

const SKY = { top: "#3f78c0", bottom: "#ecd9b6", glow: "rgba(255,240,210,0.10)" };
const STUDIO_BACK = { top: "#121a30", bottom: "#03050a", glow: "rgba(56,214,255,0.07)" };
const COCKPIT_BACK = { top: "#5b8fd0", bottom: "#d9c7a6", glow: "rgba(255,255,255,0.08)" };

export type Att = { roll?: number; pitch?: number; yaw?: number; dy?: number };

/** The desert pad in daylight and the Harrier hovering at H (bobbing a little), its attitude from `att` (radians). */
export const Desert3D: React.FC<{ f: number; hit?: number[]; jet: HarrierProps; att?: Att; children?: React.ReactNode; inJet?: React.ReactNode; overlay?: React.ReactNode; dof?: number; sand?: number; wind?: number }> = ({ f, hit, jet, att = {}, children, inJet, overlay, dof = 0.08, sand = 0.6, wind = 0 }) => {
  const y = H[1] + (att.dy ?? 0) + 0.06 * Math.sin(f / 18);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.3} dof={dof} blur={0.45} light={0.65} threshold={1} exposure={1.0} grade={{ base: "day", contrast: 0.5, saturation: 1.2 }} vignette={0.28} fog={{ color: "#e6d3b0", near: 70, far: 240 }} overlay={overlay} shadowBox={14}>
        <directionalLight position={[14, 22, 12]} intensity={2.5} color="#fff0d8" castShadow />
        <hemisphereLight args={["#a8c8ee", "#6a4f33", 0.35]} />
        <DesertPad f={f} wind={wind} />
        <SandRing k={sand} f={f} r0={2} r1={11} />
        <group position={[H[0], y, H[2]]} rotation-x={att.roll ?? 0} rotation-z={(att.pitch ?? 0) + 0.012 * Math.sin(f / 26)} rotation-y={att.yaw ?? 0}>
          <Harrier f={f} jetLen={y + 0.6} hit={hit} {...jet} />
          {inJet}
        </group>
        {children}
      </Stage3D>
    </Freeze>
  );
};

/** The dark studio for the x-ray beats: the jet floating at HS over a reflective floor, cool fill, warm kicker, motes. */
export const Studio3D: React.FC<{ f: number; hit?: number[]; jet: HarrierProps; att?: Att; children?: React.ReactNode; inJet?: React.ReactNode; overlay?: React.ReactNode; dof?: number }> = ({ f, hit, jet, att = {}, children, inJet, overlay, dof = 0.12 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={STUDIO_BACK} floor={{ y: 0, reflect: true, grid: true, size: 120 }} shadowBox={12} bloom={0.7} dof={dof} blur={0.6} light={1} threshold={0.9} overlay={overlay}>
      <directionalLight position={[8, 16, 10]} intensity={2.2} color="#eef2ff" castShadow />
      <pointLight position={[-8, 6, 8]} intensity={60} distance={40} color="#5fd2ff" />
      <pointLight position={[10, 4, 6]} intensity={50} distance={40} color="#ffc08a" />
      <hemisphereLight args={["#6b7ca6", "#121316", 0.5]} />
      <Motes f={f} spec={{ c: [0, 3, 0], r0: 9, r1: 22, size: 0.08, n: 110, color: "#7fb8ff" }} />
      <group position={[HS[0], HS[1] + (att.dy ?? 0) + 0.04 * Math.sin(f / 20), HS[2]]} rotation-x={att.roll ?? 0} rotation-z={att.pitch ?? 0} rotation-y={att.yaw ?? 0}>
        <Harrier f={f} gear={0} darkXray={false} hit={hit} {...jet} />
        {inJet}
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** The cockpit, the sky beyond the coaming. */
export const Cockpit3D: React.FC<{ f: number; hit?: number[]; pit: CockpitProps; children?: React.ReactNode; overlay?: React.ReactNode; dof?: number }> = ({ f, hit, pit, children, overlay, dof = 0.25 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={COCKPIT_BACK} floor={false} shadowBox={2} bloom={0.4} dof={dof} blur={0.5} light={0.8} threshold={1} grade={{ base: "day", contrast: 0.45, saturation: 1.1 }} vignette={0.35} overlay={overlay}>
      <directionalLight position={[3, 5, 2]} intensity={2.4} color="#fff2dc" castShadow />
      <pointLight position={[-0.6, 1.4, 0.5]} intensity={1.6} distance={4} color="#d8e6ff" />
      <hemisphereLight args={["#b8d2f2", "#2a2c30", 0.5]} />
      <group scale={1 + 0.012 * punch(f, hit)}><HarrierCockpit f={f} {...pit} /></group>
      {children}
    </Stage3D>
  </Freeze>
);

const FONT = "Poppins, sans-serif";

export const IllTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.55)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: FONT, fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

/** The stick (and pedals) in a round inset: `pitch` −1..1 (back +), `roll` −1..1, `pedal` −1..1, `show` "stick" | "pedals". */
export const StickInset: React.FC<{ k: number; pitch?: number; roll?: number; pedal?: number; show?: "stick" | "pedals"; x?: number; y?: number; lit?: number }> = ({ k, pitch = 0, roll = 0, pedal = 0, show = "stick", x = 90, y = 330, lit = 1 }) => {
  if (k < 0.02) return null;
  const s = 0.85 + 0.15 * k;
  const amber = `rgba(255,179,64,${0.55 + 0.45 * lit})`;
  const tilt = roll * 22, lean = pitch * 18;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 300, opacity: k, transform: `scale(${s})`, transformOrigin: "top left" }}>
      <svg width={300} height={300} viewBox="0 0 300 300">
        <circle cx={150} cy={150} r={144} fill="rgba(10,14,24,0.78)" stroke="rgba(255,255,255,0.55)" strokeWidth={5} />
        {show === "stick" ? (
          <g>
            <ellipse cx={150} cy={238} rx={62} ry={16} fill="#1c1f23" stroke="#4a5058" strokeWidth={4} />
            <g transform={`rotate(${tilt} 150 236) translate(0 ${-lean * 0.4}) rotate(${-lean * 0.6} 150 236)`}>
              <rect x={143} y={110} width={14} height={128} rx={6} fill="#6a7077" />
              <rect x={128} y={66} width={44} height={64} rx={18} fill={amber} stroke="#20242a" strokeWidth={4} />
              <rect x={168} y={88} width={12} height={20} rx={3} fill="#8e1f1a" />
            </g>
          </g>
        ) : (
          <g>
            {[-1, 1].map((sd) => {
              const push = (sd === 1 ? Math.max(0, pedal) : Math.max(0, -pedal)) * 26;
              return (
                <g key={sd} transform={`translate(${150 + sd * 52} ${150 - push})`}>
                  <rect x={-26} y={-58} width={52} height={116} rx={12} fill={push > 2 ? amber : "#5b6168"} stroke="#20242a" strokeWidth={4} />
                  <rect x={-6} y={58} width={12} height={50} fill="#3c4248" />
                </g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};

/** A spirit-level vial over the jet: the bubble slides with `tilt` (−1..1); amber when off-level. */
export const LevelVial: React.FC<{ k: number; tilt: number; top?: number }> = ({ k, tilt, top = 360 }) => {
  if (k < 0.02) return null;
  const off = Math.abs(tilt) > 0.25;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
      <svg width={460} height={110} viewBox="0 0 460 110">
        <rect x={10} y={20} width={440} height={70} rx={35} fill="rgba(10,14,24,0.7)" stroke="rgba(255,255,255,0.6)" strokeWidth={5} />
        <rect x={40} y={34} width={380} height={42} rx={21} fill={off ? "rgba(255,179,64,0.35)" : "rgba(120,220,140,0.35)"} />
        <line x1={200} y1={30} x2={200} y2={80} stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
        <line x1={260} y1={30} x2={260} y2={80} stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
        <ellipse cx={230 + tilt * 160} cy={55} rx={34} ry={17} fill={off ? "#ffd27a" : "#e8fff0"} />
      </svg>
    </div>
  );
};

/** A curved roll arrow over the jet that draws on with `k` and is struck through by a red cross with `cross`. */
export const RollArrow: React.FC<{ k: number; cross: number; top?: number }> = ({ k, cross, top = 360 }) => {
  if (k < 0.02) return null;
  const len = 520;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <svg width={460} height={220} viewBox="0 0 460 220">
        <path d="M 60 170 Q 230 20 400 170" fill="none" stroke="#ffd27a" strokeWidth={16} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
        {k > 0.9 && <polygon points="400,170 360,160 392,128" fill="#ffd27a" />}
        {cross > 0.02 && (
          <g opacity={cross} stroke="#ff4a3a" strokeWidth={20} strokeLinecap="round">
            <line x1={150} y1={40} x2={150 + 160 * cross} y2={40 + 160 * cross} />
            <line x1={310} y1={40} x2={310 - 160 * cross} y2={40 + 160 * cross} />
          </g>
        )}
      </svg>
    </div>
  );
};

export default IllTag;
