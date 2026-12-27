// Shared bits for v-20261227-81 (what happens when food goes down the wrong pipe): the teal body stage, the word camera,
// anchors on the throat cut down the middle (kit `Throat.tsx`, its own units, the cut face toward +z, the front of the
// neck toward +x), the crumb on its paths, the air, tags. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { BODYC, BodyAir, cue, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BodyStage } from "../../three/BodyStage";
import { Crumb, THROAT, throatPath, throatPoint } from "../../three/Throat";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const T = THROAT;
export const FOOD = throatPath("food");
export const WRONG = throatPath("wrong");
export const AIR = throatPath("air");
/** the windpipe's own air path, top to bottom (breathing in) */
export const PIPE_IN: V3[] = [T.laryngealInlet, T.vocalFolds, T.tracheaTop, [0.052, -0.35, -0.01], T.tracheaBottom];
/** the wrong path backwards: out of the voice box and up into the mouth */
export const OUT: V3[] = [T.vocalFolds, T.laryngealInlet, [0.05, 0.12, -0.01], T.mouthBack, T.mouth];

/** params.camera → Camera3D keys with the kit's word camera (moves on the word, lands, parks). */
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

/** anchors on the throat cut (its own units, about 1.1 tall) */
export const TA: Record<string, CamAnchor> = {
  throat: { look: [0.05, 0.03, -0.02], dir: [0.22, 0.08, 1], d: 0.95 },
  crossing: { look: [0.06, 0.08, -0.02], dir: [0.28, 0.1, 1], d: 1.35 },
  inlet: { look: [0.06, 0.0, -0.01], dir: [0.34, 0.22, 1], d: 1.3 },
  flap: { look: [0.07, 0.05, -0.01], dir: [0.3, 0.15, 1], d: 1.25 },
  foodpipe: { look: [-0.01, -0.12, -0.02], dir: [-0.15, 0.08, 1], d: 1.35 },
  larynx: { look: [0.07, -0.06, -0.02], dir: [0.35, 0.08, 1], d: 1.35 },
  palate: { look: [0.08, 0.34, -0.02], dir: [0.3, -0.1, 1], d: 1.6 },
  cords: { look: [T.vocalFolds[0], T.vocalFolds[1], -0.01], dir: [0.25, 0.6, 0.85], d: 1.15 },
  windpipe: { look: [0.05, -0.22, -0.01], dir: [0.3, 0.08, 1], d: 1.35 },
};

/** The teal room every beat stands in, with the honesty tag. */
export const TealStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number }> = ({ f, overlay, children, dof = 0.18 }) => (
  <BodyStage f={f} tone="teal" size={1.1} at={[0.05, 0.03, 0]} dof={dof} overlay={<><IllTag />{overlay}</>}>
    {children}
  </BodyStage>
);

/** the crumb at `u` along a path (`size` its width) */
export const CrumbOn: React.FC<{ path: V3[]; u: number; f: number; size?: number; seed?: number }> = ({ path, u, f, size = 0.042, seed = 1 }) => {
  const at = throatPoint(path, u);
  return <Crumb f={f} seed={seed} position={[at[0], at[1], at[2] + 0.015]} scale={size} />;
};

/** breathing air through the nose and down the windpipe (`flow` 0 stops it) */
export const Breath: React.FC<{ f: number; flow: number; speed?: number }> = ({ f, flow, speed = 0.012 }) =>
  flow > 0.01 ? <BodyAir path={AIR} flow={flow} f={f} n={55} r={0.0045} spread={0.03} color={BODYC.air} seed="br" speed={speed} /> : null;

/** The words-free honesty tag, top right, small caps. */
const TagBox: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: "absolute", top: 150, right: 160, opacity: o, padding: "6px 18px", borderRadius: 10, background: "rgba(10,40,50,0.55)", border: "2px solid rgba(255,255,255,0.4)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#f2fbfb" }}>
    {text}
  </div>
);
export const IllTag: React.FC = () => <TagBox text="ILLUSTRATION" />;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#f3fffd", o = 0.5 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

/** a soft red glow on the part that is hit (the one signal colour) */
export const RiskGlow: React.FC<{ at: V3; k: number; r?: number }> = ({ at, k, r = 0.03 }) =>
  k > 0.02 ? (
    <mesh position={[at[0], at[1], at[2] + 0.01]} userData={{ noClip: true }}>
      <sphereGeometry args={[r, 20, 14]} />
      <meshBasicMaterial color={BODYC.risk} transparent opacity={Math.round(0.45 * k * 20) / 20} depthWrite={false} />
    </mesh>
  ) : null;

export default TA;

/** the throat jolting on a word (a cough, an impact): a decaying wobble for a <group position> */
export const shake = (f: number, at: number, amp = 0.008, w = 16): V3 => {
  if (f < at || f > at + w) return [0, 0, 0];
  const k = 1 - (f - at) / w;
  return [amp * k * Math.sin((f - at) * 2.1), amp * 0.7 * k * Math.cos((f - at) * 2.7), 0];
};
export const addV = (...vs: V3[]): V3 => vs.reduce<V3>((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);

const SWELL_PATH: V3[] = [T.vocalFolds, T.tracheaTop, [0.052, -0.35, -0.01], T.tracheaBottom];
/** the windpipe under the shut cords swelling with trapped air: a translucent bulge in the signal colour (`k` 0..1) */
export const PipeSwell: React.FC<{ k: number; f: number }> = ({ k, f }) => {
  if (k < 0.02) return null;
  const n = 16;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        const at = throatPoint(SWELL_PATH, u);
        const shape = Math.sin(Math.PI * Math.min(1, 0.15 + u));
        const throb = 1 + 0.08 * k * Math.sin(f * 0.7 - i * 0.6);
        const r = (0.02 + 0.024 * k * shape) * throb;
        return (
          <mesh key={i} position={[at[0], at[1], at[2] + 0.014]} scale={[r, 0.024, r * 0.5]} userData={{ noClip: true }}>
            <sphereGeometry args={[1, 18, 12]} />
            <meshBasicMaterial color={BODYC.risk} transparent opacity={Math.round((0.12 + 0.22 * k) * 20) / 20} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** gold dots climbing a path (the voice box rising, `k` 0..1 how far on) */
export const Climb: React.FC<{ path: V3[]; f: number; k: number; n?: number; color?: string }> = ({ path, f, k, n = 5, color = "#ffc24a" }) =>
  k > 0.02 ? (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = ((f * 0.03 + i / n) % 1) * k;
        const at = throatPoint(path, u);
        return (
          <mesh key={i} position={[at[0], at[1], at[2] + 0.02]} userData={{ noClip: true }}>
            <sphereGeometry args={[0.007, 12, 8]} />
            <meshBasicMaterial color={color} transparent opacity={Math.round(0.9 * Math.sin(Math.PI * (u / Math.max(k, 0.01))) * 10) / 10} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  ) : null;
