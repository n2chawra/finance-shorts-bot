// Shared bits for v-20270101-21 (why the XB-70 Valkyrie folded its wingtips down at Mach 3): the high desert sky with
// the Mojave scrolling far below and the white bomber in it, the gliding word camera, the camera anchors on the plane
// and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, DesertRun, SHOT_SIZE, ShockAir, Stage3D, StarDome, Valkyrie, valPoint, type CamAnchor, type CamKey, type ShockAirProps, type V3, type ValkyrieProps, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
/** the two droop stops: part way (25 deg of 65) and fully down */
export const HALF = 25 / 65;

/** params.camera → Camera3D keys: each move a gentle glide that lands before the next word, then parks. */
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = 24, fov = 38, minGlide = 20): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const list = cams.map((c, i) => ({ ...c, f: c.at ? at(c.at, 20 + i * 30) : Math.round((c.sec ?? 0) * 30) })).sort((a, b) => a.f - b.f);
  const names = Object.keys(anchors);
  const pose = (on: string, size: keyof typeof SHOT_SIZE): { pos: V3; look: V3 } => {
    const a = anchors[on] ?? anchors[names[0]!]!;
    const l = Math.hypot(...a.dir) || 1, d = a.d * SHOT_SIZE[size];
    return { pos: [a.look[0] + (a.dir[0] / l) * d, a.look[1] + (a.dir[1] / l) * d, a.look[2] + (a.dir[2] / l) * d], look: a.look };
  };
  const keys: CamKey[] = [];
  let on = names[0]!;
  list.forEach((c, i) => {
    on = c.on && anchors[c.on] ? c.on : on;
    const q = pose(on, c.size);
    if (i === 0) { keys.push({ f: 0, ...q, fov }); return; }
    const prev = keys[keys.length - 1]!;
    // a cut: hold the last pose to the frame before the word, then jump (Camera3D glides between any two keys)
    if (c.move === "cut") { const fc = Math.max(c.f, prev.f + 2); keys.push({ f: fc - 1, pos: prev.pos, look: prev.look, fov }); keys.push({ f: fc, ...q, fov }); return; }
    const f0 = Math.max(c.f - 2, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + minGlide, Math.min(f0 + Math.max(glide, 28), next - 4, end - 6));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

export const IllTag: React.FC<{ top?: number }> = ({ top = 300 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.55)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#eef2f8" }}>
      3D RECREATION
    </div>
  </div>
);

export const DAY = { top: "#0f3270", bottom: "#6f9fd8", glow: "rgba(255,240,210,0.08)" };
export const HIGH = { top: "#030616", bottom: "#2d5a9a", glow: "rgba(150,190,255,0.08)" };

/** The sky over the Mojave, the desert scrolling past far below, and the bomber at the origin (pitch nose-up +, yaw, roll). */
export const Sky: React.FC<{
  f: number; children?: React.ReactNode; overlay?: React.ReactNode; plane: ValkyrieProps; air?: ShockAirProps | null;
  hit?: number[]; pitch?: number; yaw?: number; roll?: number; lift?: number; high?: number; speed?: number; dof?: number; ground?: number; stars?: boolean;
}> = ({ f, children, overlay, plane, air, hit, pitch = 0, yaw = 0, roll = 0, lift = 0, high = 0, speed = 1.6, dof = 0.03, ground = -70, stars = false }) => (
  <Stage3D backdrop={high > 0.5 ? HIGH : DAY} floor={false} bloom={0.6} dof={dof} blur={0.8} light={1.0} threshold={0.95} fog={{ color: high > 0.5 ? "#35507c" : "#8fb0d6", near: 110, far: 420 }} overlay={overlay}>
    <directionalLight position={[8, 16, 10]} intensity={2.4} color="#fff3e0" castShadow />
    <hemisphereLight args={["#a9c6ee", "#8a6a4a", 0.7]} />
    <pointLight position={[-6, -3, 6]} intensity={22} distance={30} color="#9fc4ff" />
    {stars && <StarDome n={160} r={140} bright={0.7} />}
    <group position={[0, ground, 0]}><DesertRun travel={f * speed} seed="xb70" rocks={220} outcrops={12} sand="#9a6236" /></group>
    <group position={[0, lift, 0]} rotation-y={yaw} rotation-z={pitch} rotation-x={roll}>
      <Valkyrie f={f} {...plane} hit={hit ?? plane.hit} />
      {air && <ShockAir {...air} />}
    </group>
    {children}
  </Stage3D>
);

const P = valPoint;
/** Camera anchors on the plane (droop changes where the tips are, so they take it). */
export const A = {
  plane: { look: [-0.4, -0.2, 0], dir: [0.6, 0.4, 1], d: 16 } as CamAnchor,
  tip: (droop: number) => ({ look: [-5.2, -0.5 * droop, 3.0], dir: [0.55, 0.12, 1], d: 15 }) as CamAnchor,
  wing: (droop: number) => ({ look: [-4.6, -0.6 * droop, 2.9], dir: [-0.2, 0.6, 1], d: 10 }) as CamAnchor,
  hinge: { look: [-4.7, -0.3, 2.6], dir: [-0.15, 0.9, 0.55], d: 8 } as CamAnchor,
  meter: { look: [4.6, 1.5, 1.5], dir: [0.6, 0.35, 1], d: 7 } as CamAnchor,
  top: { look: [-1.2, 0, 0], dir: [0.02, 1, 0.001], d: 18 } as CamAnchor,
  tail: { look: [-6.0, 0.2, 0], dir: [-1, 0.32, 0.22], d: 12 } as CamAnchor,
  fin: { look: P("finR"), dir: [-1, 0.25, 0.5], d: 8 } as CamAnchor,
  belly: { look: [-2.0, -0.5, 0], dir: [-0.9, -0.55, 0.35], d: 11 } as CamAnchor,
  nozzles: { look: P("nozzles"), dir: [-1, -0.35, 0.45], d: 8 } as CamAnchor,
  wedge: { look: P("wedge"), dir: [0.7, -0.5, 0.75], d: 7 } as CamAnchor,
  side: { look: [-1.5, -0.7, 0], dir: [0.15, -0.12, 1], d: 14 } as CamAnchor,
  under: { look: [-3.0, -1.0, 1.0], dir: [0.2, -0.25, 1], d: 10 } as CamAnchor,
  front: { look: [-3.5, -0.7, 0], dir: [1, 0.04, 0.02], d: 16 } as CamAnchor,
  whole: { look: [-0.5, -0.4, 0], dir: [0.4, 0.12, 1], d: 17 } as CamAnchor,
};

/** the air shared by the head-on beats */
export const headAir = (f: number, over: Partial<ShockAirProps>): ShockAirProps => ({ f, n: 320, size: 0.075, speed: 0.22, squeeze: 1, xMax: 2.5, ...over });

export default IllTag;
