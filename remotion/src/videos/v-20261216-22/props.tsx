// Shared bits for v-20261216-22 (why Concorde pumped its fuel into the tail): the dusk sky with a cloud deck streaming
// past, the plane at a pitch, the gliding word camera and the overlay tag. No figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { Concorde, ConcRunway, cue, SHOT_SIZE, SkyDeck, Stage3D, type CamAnchor, type CamKey, type ConcordeProps, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

export const GLIDE = 34;
export function glideKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor>, end: number, glide = GLIDE, fov = 38): CamKey[] {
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
    const f0 = Math.max(c.f - 3, prev.f + 1);
    const next = list[i + 1]?.f ?? end;
    const land = Math.max(f0 + 12, Math.min(f0 + glide, next - 4, end - 8));
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: land, ...q, fov, ease: Easing.inOut(Easing.sin) });
  });
  return keys;
}

/** The hero view: from ahead of the nose and above it, so the delta wing spreads across the frame and the fuselage runs
 * up the tall frame (nose low, fin high), the whole plane in frame at medium. */
/** The rear view: from behind the tail and above, the trailing edge and its elevons across the frame. */
export const REAR: CamAnchor = { look: [-1.6, -0.4, 0], dir: [-1, 1.25, 0.34], d: 19 };
export const HERO: CamAnchor = { look: [0.9, -0.4, 0], dir: [1, 1.25, 0.32], d: 19 };
/** From ahead and level with the plane, three-quarter: its pitch reads against the horizon. */
export const SIDE: CamAnchor = { look: [0.0, 0.1, 0], dir: [1, 0.22, 0.62], d: 11.5 };
/** The hero view from the other wing, a little lower: the seesaw rock reads across the frame. */
export const OTHER: CamAnchor = { look: [0.6, -0.4, 0], dir: [1, 0.85, -0.55], d: 18 };
/** where a point of the plane sits for a closer look from the same side */
export const near = (look: V3, d: number, dir: V3 = HERO.dir): CamAnchor => ({ look, dir, d });

/** A camera pose `d` from `look` along `dir`. */
export const pose = (look: V3, dir: V3, d: number): { pos: V3; look: V3 } => {
  const l = Math.hypot(...dir);
  return { pos: [look[0] + (dir[0] / l) * d, look[1] + (dir[1] / l) * d, look[2] + (dir[2] / l) * d], look };
};

/** Half the wing's span at x along the fuselage (the ogival planform, piecewise). */
export function halfSpan(x: number): number {
  const pts: [number, number][] = [[3.0, 0.25], [1.0, 0.5], [-1.2, 1.4], [-3.9, 2.7], [-4.25, 2.62]];
  if (x >= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]!, [x1, y1] = pts[i]!;
    if (x >= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1]![1];
}

/** The centre of lift drawn so it reads from above: a blue line across the wing at `x` and two arrows standing up off the
 * wing's top surface, rising `k` (0..1); `lit` brightens it (a pulse on its word). Lives inside the pitched plane. */
export const LiftBar: React.FC<{ x: number; k: number; lit?: number; f: number }> = ({ x, k, lit = 0, f }) => {
  if (k < 0.02) return null;
  const hs = halfSpan(x) * 0.96;
  const h = 1.5 * k * (1 + 0.05 * Math.sin(f / 5));
  const c = "#38c8ff";
  return (
    <group position={[x, -0.06, 0]}>
      <mesh scale={[1, 1, k]} renderOrder={12}>
        <boxGeometry args={[0.14 + 0.06 * lit, 0.05, hs * 2]} />
        <meshBasicMaterial color={c} toneMapped={false} transparent opacity={0.75 + 0.25 * lit} />
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0, 0, sd * hs * 0.55]}>
          <mesh position={[0, h / 2, 0]} renderOrder={12}><cylinderGeometry args={[0.07, 0.07, Math.max(0.01, h), 12]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
          <mesh position={[0, h + 0.2, 0]} renderOrder={12} scale={k}><coneGeometry args={[0.22, 0.42, 18]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** A curved red arrow by the nose, pitching it down (`k` draws it on). */
export const NoseArc: React.FC<{ k: number; color?: string; up?: boolean; x?: number }> = ({ k, color = "#ff4a4a", up = false, x = 4.6 }) => k < 0.02 ? null : (
  <group position={[x, up ? -0.3 : 0.3, 1.0]} scale={[1.2, up ? -1.2 : 1.2, 1.2]}>
    <mesh rotation-z={-0.2}><torusGeometry args={[1.1, 0.07, 8, 40, Math.PI * 0.65 * k]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
  </group>
);

/** A ring on the plane at x (the balance point found), `k` 0..1 opening and fading. */
export const PointRing: React.FC<{ x: number; k: number; y?: number; color?: string; across?: boolean; grow?: number }> = ({ x, k, y = 0.45, color = "#ffe08a", across = false, grow = 1.6 }) => k <= 0.01 || k >= 0.99 ? null : (
  <mesh position={[x, y, 0]} rotation-x={across ? 0 : -Math.PI / 2} rotation-y={across ? Math.PI / 2 : 0} renderOrder={14}>
    <ringGeometry args={[0.3 + grow * k, 0.42 + grow * k, 48]} />
    <meshBasicMaterial color={color} toneMapped={false} transparent opacity={1 - k} depthTest={false} side={2} />
  </mesh>
);

export const IllTag: React.FC<{ top?: number }> = ({ top = 230 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      ILLUSTRATION
    </div>
  </div>
);

/** the fuel, a deep orange so it stays orange under the bloom */
export const FUEL = "#ff7a12";

export const DUSK = { top: "#14213f", bottom: "#d98a5c", glow: "rgba(255,190,140,0.10)" };
export const HIGH = { top: "#050a1c", bottom: "#3b5a8c", glow: "rgba(140,180,255,0.08)" };

/** The sky, the cloud deck far below and the plane (pitched by `pitch`, nose up positive). */
export const Sky: React.FC<{ f: number; children?: React.ReactNode; overlay?: React.ReactNode; plane: ConcordeProps; pitch?: number; at?: V3; high?: boolean; speed?: number; dof?: number; hit?: number[]; inPlane?: React.ReactNode; earth?: boolean; runway?: number }> = ({ f, children, overlay, plane, pitch = 0, at = [0, 0, 0], high = false, speed = 0.5, dof = 0.15, hit, inPlane, earth = false, runway }) => (
  <Stage3D backdrop={high ? HIGH : DUSK} floor={false} bloom={0.6} dof={dof} blur={0.8} light={0.95} threshold={0.95} fog={{ color: high ? "#24375c" : "#c98a66", near: 40, far: 160 }} overlay={overlay}>
    {/* a key from ahead and to one side (the camera's side) so the wing shades from root to tip, a cool fill from below */}
    <directionalLight position={[10, 12, -9]} intensity={1.7} color={high ? "#eef2ff" : "#ffd9b0"} castShadow />
    <hemisphereLight args={[high ? "#6d8cc8" : "#9fb4dd", "#2a3552", 0.45]} />
    <pointLight position={[-6, 4, 6]} intensity={18} distance={22} color={high ? "#9fc4ff" : "#ffb48a"} />
    {/* the cloud sea far below the plane: the camera looks down onto it, so it is the floor of the frame, never a wall in front */}
    {earth && (
      <group position={[0, -470, -60]}>
        <mesh><sphereGeometry args={[440, 96, 64]} /><meshStandardMaterial color="#2c5d9a" roughness={0.9} /></mesh>
        <mesh scale={1.03}><sphereGeometry args={[440, 96, 64]} /><meshBasicMaterial color="#7fc4ff" transparent opacity={0.22} side={1} depthWrite={false} /></mesh>
      </group>
    )}
    {runway !== undefined && <group position={[-runway, -14, 0]}><ConcRunway len={160} /><Fields /></group>}
    {!earth && <SkyDeck f={f} speed={speed * 0.3} y={runway !== undefined ? -4 : -9} z0={-170} zSpan={70} span={300} n={70} size={1.3} opacity={0.75} stretch={2.2} tint={high ? "#8ea6cf" : "#e0b49a"} />}
    {!earth && runway === undefined && <SkyDeck f={f} speed={speed} y={-60} z0={-140} zSpan={210} span={240} n={120} size={0.8} opacity={0.32} stretch={1.5} tint={high ? "#6f86b0" : "#c99a80"} />}
    <group position={at} rotation-z={pitch}><Concorde f={f} fuelColor={FUEL} {...plane} hit={hit} />{inPlane}</group>
    {children}
  </Stage3D>
);

/** Farmland round the runway: seeded field patches, so the ground under the landing reads as land. */
export const Fields: React.FC = () => {
  const cols = ["#5f7a3c", "#7d8c46", "#8a6f3f", "#4e6a35", "#9a8a52", "#6b5a36"];
  return (
    <group position={[0, -0.01, 0]}>
      {Array.from({ length: 140 }, (_, i) => {
        const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 12543.123, c = Math.sin(i * 39.425) * 24634.6345;
        const fx = a - Math.floor(a), fz = b - Math.floor(b), fc = c - Math.floor(c);
        const z = (fz - 0.5) * 120;
        if (Math.abs(z) < 4) return null;
        return <mesh key={i} position={[(fx - 0.5) * 200, 0, z]} rotation-x={-Math.PI / 2}><planeGeometry args={[6 + 10 * fc, 5 + 8 * fx]} /><meshStandardMaterial color={cols[i % cols.length]} roughness={1} /></mesh>;
      })}
    </group>
  );
};

export default DUSK;
