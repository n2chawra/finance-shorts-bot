// Shared bits for v-20261217-21 (Boston Dynamics' electric Atlas turning round on its waist, feet planted): the
// warehouse aisle, the camera glide, easing helpers and the honesty tags. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import { ATLAS, cue, glow, punch, PalletRack, ShopHall, TECH, type CamKey, type V3 } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const out3 = (x: number) => 1 - Math.pow(1 - x, 3);
export { punch, TECH };

/** Where things stand: Atlas at the origin facing +z (the camera), the person to its left, the rack behind. */
export const ATLAS_AT: V3 = [0.45, 0, 0];
export const PERSON_AT: V3 = [-0.45, 0, 0.05];
export const RACK_Z = -1.35;

export type Shot = { at: number; look: V3; dir: V3; d: number; dur?: number };
const poseOf = (s: Shot): { pos: V3; look: V3 } => {
  const l = Math.hypot(s.dir[0], s.dir[1], s.dir[2]) || 1;
  return { pos: [s.look[0] + (s.dir[0] / l) * s.d, s.look[1] + (s.dir[1] / l) * s.d, s.look[2] + (s.dir[2] / l) * s.d], look: s.look };
};
/** The word camera: the first shot from frame 0, each later one a single eased glide started on its word, then parked. */
export function glide(shots: Shot[], fov = 38): CamKey[] {
  const keys: CamKey[] = [];
  shots.forEach((s, i) => {
    const pose = poseOf(s);
    if (i === 0) { keys.push({ f: 0, ...pose, fov }); return; }
    const prev = keys[keys.length - 1]!;
    const f0 = Math.max(s.at, prev.f + 1);
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: f0 + (s.dur ?? 24), ...pose, fov, ease: Easing.inOut(Easing.cubic) });
  });
  return keys;
}

/** The aisle: the shop floor with its safety lines, pallet racking behind the pair. */
export const Aisle: React.FC<{ lights?: number; rackZ?: number; ruler?: number; hideBox?: [number, number]; side?: boolean }> = ({ lights = 0.85, rackZ = RACK_Z, ruler = 0, hideBox, side = true }) => (
  <group>
    <ShopHall lights={lights} fence={false} />
    <PalletRack position={[0, 0, rackZ]} bays={3} ruler={ruler} hideBox={hideBox} />
    {side && <PalletRack position={[-3.2, 0, 0.6]} rotation-y={Math.PI / 2} bays={2} />}
  </group>
);

/** Wraps a thing the line names: a quick punch of scale on each hit frame. */
export const Punch: React.FC<{ f: number; hit: number | number[]; at?: V3; amount?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amount = 0.05, children }) => {
  const s = 1 + amount * punch(f, hit);
  return (
    <group position={at}>
      <group scale={[s, s, s]}>
        <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
      </group>
    </group>
  );
};

/** A big readable word written on in the frame's upper third (a name or a spec word, never a figure). */
export const BigWord: React.FC<{ text: string; k: number; top?: number; color?: string; size?: number }> = ({ text, k, top = 330, color = "#ffffff", size = 84 }) => {
  if (k <= 0.01) return null;
  const n = Math.max(1, Math.round(text.length * Math.min(1, k * 1.4)));
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 3) }}>
      <div style={{ padding: "10px 30px", borderRadius: 14, background: "rgba(8,11,22,0.55)", border: `3px solid ${TECH.cyan}`, fontFamily: "Poppins, sans-serif", fontSize: size, fontWeight: 800, letterSpacing: 6, color, transform: `scale(${0.9 + 0.1 * Math.min(1, k * 2)})` }}>
        {text.slice(0, n)}
      </div>
    </div>
  );
};

/** The honesty tag at a readable size, top centre (the kit's Tag is small print). */
const BigTag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      {text}
    </div>
  </div>
);
export const RecTag: React.FC = () => <BigTag text="3D RECREATION" />;
export const IllTag: React.FC = () => <BigTag text="ILLUSTRATION" />;

/** A glowing pointer sticking out of the chest front at waist height (rides in the upper body's frame). */
export const Heading: React.FC<{ y?: number; color?: string; len?: number; k?: number }> = ({ y = ATLAS.waistY, color = TECH.cyan, len = 0.34, k = 1 }) => {
  if (k <= 0.02) return null;
  return (
    <group position={[0, y, 0.16]} scale={[1, 1, Math.max(0.05, k)]}>
      <mesh position={[0, 0, len / 2]} material={glow(color, 1)}><boxGeometry args={[0.025, 0.025, len]} /></mesh>
      <mesh position={[0, 0, len + 0.04]} rotation-x={Math.PI / 2} material={glow(color, 1)}><coneGeometry args={[0.05, 0.1, 16]} /></mesh>
    </group>
  );
};

/** The turn the person's waist reaches before it stops (an illustration of a twist limit, not a measured figure). */
export const PERSON_LIMIT = 1.05;

const PROPS = { ATLAS_AT, PERSON_AT, RACK_Z, PERSON_LIMIT };
export default PROPS;
