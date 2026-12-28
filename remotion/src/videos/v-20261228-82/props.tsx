// Shared bits for v-20261228-82 (why eye floaters run away): the amber body stage, the word camera, the eyeball cut
// through the middle (kit `Eye.tsx`, its own units, cornea toward +x) stood upright (cornea up, optic nerve down) so it
// fills the tall frame, anchors on it, the sky patch and tags. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BodyStage } from "../../three/BodyStage";
import { EYE, EyeCut, strandPoint, type EyeCutProps } from "../../three/Eye";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
/** a point of the eye's own units after it is stood upright (its +x, the cornea, becomes +y) */
export const R = (p: V3): V3 => [-p[1], p[0], p[2]];
export const E = EYE;
/** the main strand's middle, upright, for a label */
export const strandAt = (drift: number, slosh: number, f: number): V3 => { const s = R(strandPoint(0, drift, slosh, f)); return [s[0], s[1], s[2] + 0.02]; };

export const GLIDE = 42;
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = EA, override?: WordCam[]): CamKey[] {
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

const st = R(E.strand), fov = R(E.fovea), gel = R(E.gel);
/** anchors on the upright eye (world units: about 1.2 across, the globe's centre at the origin) */
export const EA: Record<string, CamAnchor> = {
  eye: { look: [0, -0.08, -0.12], dir: [0.12, 0.1, 1], d: 1.6 },
  sky: { look: [0, -0.05, -0.12], dir: [0.1, 0.06, 1], d: 1.5 },
  gel: { look: [gel[0], gel[1], -0.1], dir: [0.12, 0.08, 1], d: 1.6 },
  strand: { look: [st[0], st[1], st[2]], dir: [0.1, 0.12, 1], d: 1.1 },
  retina: { look: [fov[0], fov[1] + 0.1, -0.05], dir: [0.1, 0.35, 1], d: 1.3 },
  shadow: { look: [fov[0], fov[1] + 0.04, -0.03], dir: [0.06, 0.4, 1], d: 0.9 },
  pupil: { look: R(E.pupil), dir: [0.15, -0.15, 1], d: 1.7 },
  lens: { look: R(E.lens), dir: [0.2, -0.05, 1], d: 1.3 },
  dial: { look: [0.2, -0.15, -0.05], dir: [0.15, 0.05, 1], d: 1.6 },
  hero: { look: [-0.04, -0.02, 0.0], dir: [0.06, 0.08, 1], d: 0.85 },
};

/** The amber room every beat stands in, with the honesty tag. */
export const AmberStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number }> = ({ f, overlay, children, dof = 0.05 }) => (
  <BodyStage f={f} tone="amber" size={1.2} at={[0, 0, -0.1]} dof={dof} overlay={<><IllTag />{overlay}</>}>
    {children}
  </BodyStage>
);

/** the eye, upright */
export const Eye: React.FC<EyeCutProps> = (e) => (
  <group rotation-z={Math.PI / 2}>
    <EyeCut ink={0.75} {...e} />
  </group>
);

/** a round patch of bright sky with a dark speck drifting on it (DOM over the 3D): `k` 0..1 how big, `dx` the speck's
 * sideways dodge, `cx`,`cy` its centre on the frame (px), `o` opacity */
export const SkyPatch: React.FC<{ k: number; dx: number; f: number; cx?: number; cy?: number; o?: number }> = ({ k, dx, f, cx = 540, cy = 760, o = 1 }) => {
  if (k < 0.02 || o < 0.02) return null;
  const r = 60 + 360 * k;
  const sx = cx + r * (0.15 + 0.35 * dx) + 8 * Math.sin(f * 0.05), sy = cy - r * 0.1 + 6 * Math.sin(f * 0.037 + 1);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden",
        background: "radial-gradient(circle at 40% 35%, #dff1ff 0%, #8cc8f6 45%, #4f93d8 100%)", boxShadow: "0 0 40px rgba(255,255,255,0.5)" }}>
        <div style={{ position: "absolute", left: "8%", top: "62%", width: "55%", height: "16%", borderRadius: "50%", background: "rgba(255,255,255,0.55)", filter: "blur(10px)" }} />
      </div>
      <svg style={{ position: "absolute", left: sx - 0.35 * r, top: sy - 0.2 * r, width: 0.7 * r, height: 0.4 * r, overflow: "visible" }} viewBox="0 0 100 60">
        <path d="M5 30 C20 5, 35 55, 50 28 S80 10, 95 35" stroke="rgba(30,30,40,0.55)" strokeWidth={6} fill="none" strokeLinecap="round" />
        <circle cx={48} cy={30} r={9} fill="rgba(30,30,40,0.5)" />
      </svg>
    </div>
  );
};

/** a target ring on the retina that jumps toward the shadow and misses (`k` 0..1 the jump) */
export const MissRing: React.FC<{ k: number; at: V3 }> = ({ k, at }) =>
  k > 0.02 && k < 0.98 ? (
    <mesh position={[at[0] + 0.12 * (1 - k), at[1] + 0.03, at[2] + 0.03]} userData={{ noClip: true }}>
      <torusGeometry args={[0.045, 0.006, 10, 40]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={Math.round(0.9 * Math.sin(Math.PI * k) * 10) / 10} />
    </mesh>
  ) : null;

/** The words-free honesty tag, top right, small caps. */
const TagBox: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: "absolute", top: 150, right: 160, opacity: o, padding: "6px 18px", borderRadius: 10, background: "rgba(80,40,20,0.5)", border: "2px solid rgba(255,255,255,0.4)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#fff7ef" }}>
    {text}
  </div>
);
export const IllTag: React.FC = () => <TagBox text="ILLUSTRATION" />;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#fff8ee", o = 0.5 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

/** where the labels hang (world units) */
export const AT = {
  gel: [gel[0] + 0.1, gel[1] + 0.05, 0.01] as V3,
  retina: [fov[0] + 0.12, fov[1] + 0.03, 0.01] as V3,
  fovea: [fov[0], fov[1] + 0.02, 0.01] as V3,
  dial: [0.33, -0.2, 0.02] as V3,
};
export default EA;

/** The hero floater of this video: one big dark clump of gel strands, drawn over the kit's eye (world units, upright eye),
 * `dx` how far it has swung sideways, `rot` its turn, `o` how dark. Seeded shape, no randomness. */
const HERO: [number, number][][] = [0, 1, 2, 3].map((s) => Array.from({ length: 34 }, (_, i) => {
  const t = i / 33 - 0.5;
  const a = [0.4, -0.9, 1.9, 2.8][s]!;
  const L = [0.24, 0.2, 0.14, 0.11][s]!;
  const w = 0.03 * Math.sin(t * 9 + s * 2) + 0.012 * Math.sin(t * 23 + s);
  return [t * L * Math.cos(a) - w * Math.sin(a), t * L * Math.sin(a) + w * Math.cos(a)];
}));
export const HERO_AT: V3 = [0.03, 0.04, 0.012];
export const Hero: React.FC<{ dx?: number; rot?: number; o?: number; f: number }> = ({ dx = 0, rot = 0, o = 1, f }) => {
  if (o < 0.02) return null;
  const op = Math.round(Math.min(1, o) * 0.85 * 20) / 20;
  const r = rot + 0.04 * Math.sin(f * 0.03);
  return (
    <group position={[HERO_AT[0] + dx, HERO_AT[1] + 0.006 * Math.sin(f * 0.021), HERO_AT[2]]} rotation-z={r}>
      {HERO.map((pts, s) => pts.map(([x, y], i) => (
        <mesh key={`${s}-${i}`} position={[x, y, 0]} userData={{ noClip: true }}>
          <sphereGeometry args={[0.0075 + 0.004 * Math.sin(i * 0.7 + s), 10, 8]} />
          <meshStandardMaterial color="#3d3a44" roughness={0.6} transparent opacity={op} />
        </mesh>
      )))}
      <mesh position={[0.004, -0.006, 0]} scale={[0.034, 0.026, 0.016]} userData={{ noClip: true }}>
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial color="#34313a" roughness={0.6} transparent opacity={op} />
      </mesh>
    </group>
  );
};

/** the hero's shadow on the retina at the bottom of the upright eye: the same squiggle, flattened onto the back wall,
 * slid round the wall opposite to the floater (`dx` the floater's swing), `o` how dark */
export const RETINA_R = Math.hypot(E.fovea[0], E.fovea[1]);
export const heroShadowAt = (dx: number): V3 => { const a = -Math.PI / 2 - 1.1 * (HERO_AT[0] + dx); return [Math.cos(a) * RETINA_R * 0.96, Math.sin(a) * RETINA_R * 0.96, 0.012]; };
export const HeroShadow: React.FC<{ dx?: number; o?: number; f: number }> = ({ dx = 0, o = 1, f }) => {
  if (o < 0.02) return null;
  const at = heroShadowAt(dx), a = Math.atan2(at[1], at[0]);
  const op = Math.round(Math.min(1, o) * 0.7 * 20) / 20;
  return (
    <group position={at} rotation-z={a + Math.PI / 2}>
      {HERO.slice(0, 3).map((pts, s) => pts.filter((_, i) => i % 2 === 0).map(([x, y], i) => (
        <mesh key={`${s}-${i}`} position={[-x * 0.8, y * 0.25, 0]} scale={[0.012, 0.007, 0.002]} userData={{ noClip: true }}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#2a1a1c" transparent opacity={op} depthWrite={false} />
        </mesh>
      )))}
    </group>
  );
};

/** a warm beam of light: in through the cornea at the top, past the pupil to the lens (`k1`), then on through the gel to
 * the back wall (`k2`) */
export const Beam: React.FC<{ k1: number; k2: number }> = ({ k1, k2 }) => {
  const top = 0.78, lens = 0.41, back = -0.47;
  const seg = (y0: number, y1: number, r0: number, r1: number, o: number, key: string) => {
    const h = y0 - y1;
    return h > 0.005 ? (
      <mesh key={key} position={[0, (y0 + y1) / 2, 0.02]} userData={{ noClip: true }}>
        <cylinderGeometry args={[r1, r0, h, 28, 1, true]} />
        <meshBasicMaterial color="#fff2c2" transparent opacity={Math.round(o * 20) / 20} depthWrite={false} side={2} />
      </mesh>
    ) : null;
  };
  const a = Math.min(1, Math.max(0, k1)), b = Math.min(1, Math.max(0, k2));
  return (
    <group>
      {a > 0.02 && seg(top, top - (top - lens) * a, 0.15, 0.15 - 0.07 * a, 0.42, "in")}
      {b > 0.02 && seg(lens, lens - (lens - back) * b, 0.08, 0.08 - 0.07 * b, 0.35, "on")}
    </group>
  );
};
