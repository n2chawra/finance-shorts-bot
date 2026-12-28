// Shared bits for v-20261228-81 (how a broken bone heals): the sky body stage, the word camera, the broken shin bone of
// the kit (`Bone.tsx`, its own units, lying along x) stood upright (knee end up) so it fills the tall frame, anchors on
// it, the cast, the weight arrow and tags. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { BodyStage } from "../../three/BodyStage";
import { BONE, BoneCells, BoneCut, type BoneCutProps } from "../../three/Bone";
import { BODYC } from "../../three/Body";
import { lumpGeometry, tissue } from "../../three/Tissue";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** a point of the bone's own units after it is stood upright (its +x, the knee end, becomes +y) */
export const R = (p: V3): V3 => [-p[1], p[0], p[2]];
export const B = BONE;

export const GLIDE = 30;
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = BA, override?: WordCam[]): CamKey[] {
  const cams = (override ?? (p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const raw = wordCamera(p.beat.events, cams, anchors);
  // a word too near the beat's end can't carry a calm move: drop its park+land pair (the camera holds), or start the
  // glide a little before the word so it lands and holds for the last frames instead of snapping in the final few
  const F = p.beat.frames, ks: CamKey[] = [];
  for (let i = 0; i < raw.length; i++) {
    const k = raw[i]!, nx = raw[i + 1];
    if (i > 0 && !k.cut && !k.ease && nx && nx.ease && !nx.cut) {
      if (k.f > F - 30) { i++; continue; }
      if (k.f > F - 54) { const park = { ...k, f: Math.max((ks[ks.length - 1]?.f ?? 0) + 1, F - 54) }; ks.push(park, { ...nx, f: Math.min(F - 18, park.f + 32) }); i++; continue; }
    }
    ks.push(k);
  }
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  return ks;
}

const top = R(B.callusTop), edgeP = R([B.breakTop[0] - 0.01, B.breakTop[1], 0]);
/** anchors on the upright bone (world units: about 1.6 tall, the break at the origin) */
export const BA: Record<string, CamAnchor> = {
  bone: { look: [0, 0.02, -0.03], dir: [0.25, 0.08, 1], d: 1.3 },
  cast: { look: [0, 0.0, -0.03], dir: [0.3, 0.12, 1], d: 1.15 },
  break: { look: [0, 0, -0.01], dir: [0.22, 0.1, 1], d: 1.0 },
  clot: { look: [0, 0, 0], dir: [0.18, 0.06, 1], d: 0.62 },
  callus: { look: [top[0] * 0.5, top[1], 0], dir: [0.3, 0.12, 1], d: 0.78 },
  end: { look: [0, -0.05, 0], dir: [0.1, 0.25, 1], d: 0.65 },
  lining: { look: [R([0, B.radius - 0.045, 0])[0], -0.07, 0], dir: [0.15, 0.1, 1], d: 0.62 },
  clock: { look: [0.12, 0.08, 0], dir: [0.2, 0.05, 1], d: 0.7 },
  vessel: { look: [0, 0.02, 0], dir: [-0.2, 0.15, 1], d: 0.8 },
  edge: { look: edgeP, dir: [0.15, 0.08, 1], d: 0.4 },
  osteoclast: { look: edgeP, dir: [0.08, 0.04, 1], d: 0.32 },
  osteoblast: { look: [top[0] * 0.9, top[1] + 0.06, 0], dir: [0.1, 0.1, 1], d: 0.36 },
  lattice: { look: [0, 0.01, 0], dir: [0.12, 0.08, 1], d: 0.52 },
};

/** The sky room every beat stands in, with the honesty tag. */
export const SkyStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number }> = ({ f, overlay, children, dof = 0.16 }) => (
  <BodyStage f={f} tone="sky" size={1.2} at={[0, 0, 0]} dof={dof} overlay={<><IllTag />{overlay}</>}>
    {children}
  </BodyStage>
);

/** the bone, upright, with its repair cells (`sag` bows it under a weight, `wob` wobbles the soft bridge) */
export const Bone: React.FC<BoneCutProps & { cells?: { eat?: number; build?: number; n?: number }; sag?: number; wob?: number }> = ({ cells, sag = 0, wob = 0, f = 0, ...b }) => {
  const sq = 1 - 0.035 * sag - 0.012 * wob * Math.sin(f * 0.5);
  return (
    <group rotation-z={Math.PI / 2} scale={[sq, 1 + 0.02 * sag, 1]}>
      <BoneCut f={f} {...b} />
      {cells && <BoneCells f={f} gap={b.gap} callus={b.callus} eat={cells.eat} build={cells.build} n={cells.n} />}
    </group>
  );
};

/** a plaster cast round the bone sleeve: `o` its opacity (low = see-through), `sign` how many marker signatures */
export const Cast: React.FC<{ o: number; sign?: number; f?: number }> = ({ o, sign = 0 }) => {
  if (o < 0.02) return null;
  const op = Math.round(Math.min(1, o) * 20) / 20;
  const n = Math.round(Math.min(1, sign) * 5);
  const ink = ["#2f6fd6", "#d84a6a", "#2c9a63", "#7a4ed0", "#e08a1c"];
  return (
    <group>
      <mesh position={[0, 0, -0.02]} userData={{ noClip: true }}>
        <cylinderGeometry args={[0.235, 0.215, 1.25, 48, 1, true]} />
        <meshPhysicalMaterial color="#f7f5f0" roughness={0.85} transparent opacity={op} depthWrite={false} side={2} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const y = -0.42 + i * 0.19;
        return (
          <group key={i}>
            {Array.from({ length: 26 }, (_, k) => {
              const t = k / 25, a = -0.55 + 1.1 * t;
              const yy = y + 0.025 * Math.sin(t * 19 + i * 2) + 0.012 * Math.sin(t * 41 + i);
              return (
                <mesh key={k} position={[Math.sin(a) * 0.238, yy, Math.cos(a) * 0.238 - 0.02]} userData={{ noClip: true }}>
                  <sphereGeometry args={[0.006, 8, 6]} />
                  <meshBasicMaterial color={ink[i]!} transparent opacity={Math.min(1, op * 1.2)} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/** a weight pressing down the bone from above (`k` 0..1 how far it has come down) */
export const Weight: React.FC<{ k: number }> = ({ k }) =>
  k > 0.02 ? (
    <group position={[0, 0.42 - 0.08 * k, 0.12]}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.03, 0.2, 18]} /><meshBasicMaterial color={BODYC.risk} transparent opacity={Math.round(0.9 * k * 10) / 10} /></mesh>
      <mesh rotation-x={Math.PI}><coneGeometry args={[0.07, 0.11, 24]} /><meshBasicMaterial color={BODYC.risk} transparent opacity={Math.round(0.9 * k * 10) / 10} /></mesh>
    </group>
  ) : null;

/** The words-free honesty tag, top right, small caps. */
const TagBox: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => (
  <div style={{ position: "absolute", top: 150, right: 160, opacity: o, padding: "6px 18px", borderRadius: 10, background: "rgba(20,40,80,0.5)", border: "2px solid rgba(255,255,255,0.4)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#f2f7ff" }}>
    {text}
  </div>
);
export const IllTag: React.FC = () => <TagBox text="ILLUSTRATION" />;

/** A flash over the frame on a word. */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string; o?: number }> = ({ f, at, w = 8, color = "#f3f8ff", o = 0.5 }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: o * k }} /> : null;
};

export const shake = (f: number, at: number, amp = 0.008, w = 16): V3 => {
  if (f < at || f > at + w) return [0, 0, 0];
  const k = 1 - (f - at) / w;
  return [amp * k * Math.sin((f - at) * 2.1), amp * 0.7 * k * Math.cos((f - at) * 2.7), 0];
};

/** where the labels hang: the break, the callus top, the cells (world units) */
export const AT = {
  break: [0, 0, 0.01] as V3,
  callus: [top[0] * 0.6, top[1], 0.01] as V3,
  lining: [R([0, B.radius - 0.05, 0])[0], -0.08, 0.01] as V3,
  edge: [edgeP[0], edgeP[1], 0.01] as V3,
  blast: [top[0] * 0.9, top[1] + 0.06, 0.01] as V3,
  sleeve: [0.2, 0.12, 0.02] as V3,
};
export default BA;

const BRIDGE_GEO = lumpGeometry(41, 0.14, 36);
const COLLAR_GEO = lumpGeometry(53, 0.2, 30);
const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i]! - v) * t).toString(16).padStart(2, "0")).join("");
};
/** The soft bridge across the break, drawn over the clot on the cut face: `k` 0..1 how far it has grown (0: two buds at
 * the ends, 1: the gap filled and a collar round the outside), `bone` 0..1 bluish cartilage turning to ivory bone,
 * `slim` 0..1 the bulge carved back, `wob` it wobbles like rubber, `sag` it bows under a weight. Tilted along the
 * oblique break of the upright bone. */
export const Bridge: React.FC<{ k: number; f: number; bone?: number; slim?: number; wob?: number; sag?: number }> = ({ k, f, bone = 0, slim = 0, wob = 0, sag = 0 }) => {
  if (k < 0.02) return null;
  const b = Math.round(Math.min(1, Math.max(0, bone)) * 10) / 10;
  const col = mix("#bcd8ec", "#efe2c4", b);
  const mat = tissue(b > 0.55 ? "bone" : "lining", col, { size: 0.2 });
  const w = 1 + 0.06 * wob * Math.sin(f * 0.45), sq = 1 - 0.25 * sag;
  const g = Math.min(1, k);
  const bud = (s: number) => (
    <mesh key={s} geometry={BRIDGE_GEO} material={mat} position={[0, s * 0.07 * (1 - g), 0.012]} scale={[0.085 * (0.55 + 0.45 * g) * w / sq, 0.026 + 0.026 * g * sq, 0.012]} userData={{ noClip: true }} />
  );
  const collar = Math.max(0, (g - 0.55) / 0.45) * (1 - 0.8 * slim);
  return (
    <group rotation-z={-0.29}>
      {g < 0.85 ? [bud(1), bud(-1)] : <mesh geometry={BRIDGE_GEO} material={mat} position={[0, 0, 0.012]} scale={[0.095 * w / sq, 0.062 * sq * (1 - 0.3 * slim), 0.012]} userData={{ noClip: true }} />}
      {collar > 0.02 && [1, -1].map((s) => (
        <mesh key={s} geometry={COLLAR_GEO} material={mat} position={[s * (0.13 + 0.015 * collar), 0, -0.005]} scale={[0.025 * collar * w, 0.08 * sq, 0.02]} userData={{ noClip: true }} />
      ))}
    </group>
  );
};
