// Shared bits for v-20261213-22 (IBM's first hard drive, the RAMAC's disk unit): camera anchors, the word camera, the
// room with the cabinet, stack and arm, and the overlay tag. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { AccessArm, cue, diskY, DiskStack, glow, OfficeRoom, RAMAC, RamacCabinet, wordCamera, type CamAnchor, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
/** the disk the arm fetches from */
export const HOT = 25;
export const HY = diskY(HOT);
export const FLOOR = -RAMAC.stackBase;
/** the top disk, whose face can be seen, and where the spin beat lifts one disk out to */
export const TOPI = RAMAC.n - 1;
export const TY = diskY(TOPI);
export const OUT: [number, number, number] = [0.3, TY + 0.12, 0.5];
/** the fork's reach that puts its heads over the track ring (radius 0.22), and the heads' x there */
export const TRACK_REACH = 0.82;
export const HEAD_X = RAMAC.railX - 0.04 - (RAMAC.railX - 0.2) * TRACK_REACH + 0.01;
export const ROOM = { top: "#20242c", bottom: "#4a4f58", glow: "rgba(255,240,210,0.08)" };

export const ANCH: Record<string, CamAnchor> = {
  room: { look: [0.1, 0.3, 0], dir: [0.75, 0.22, 1], d: 5.4 },
  cab: { look: [0.25, 0.25, 0], dir: [1, 0.15, 0.6], d: 4.2 },
  stack: { look: [0.05, 0.3, 0], dir: [1, 0.12, 0.55], d: 1.7 },
  shaft: { look: [0, 0.0, 0], dir: [1, 0.25, 0.6], d: 1.8 },
  edge: { look: [0.05, 0.3, 0], dir: [1, 0.06, 0.35], d: 1.4 },
  stackSide: { look: [0.1, 0.3, 0], dir: [1, 0.12, 0.45], d: 1.1 },
  face: { look: [OUT[0], OUT[1], OUT[2]], dir: [0.45, 1.1, 0.9], d: 1.2 },
  topFace: { look: [0.05, TY, 0.08], dir: [0.45, 1.1, 0.9], d: 1.1 },
  topWide: { look: [0, TY, 0], dir: [0.45, 1.1, 0.9], d: 1.5 },
  faceWide: { look: [0, HY + 0.05, 0], dir: [0.45, 1.1, 0.9], d: 1.3 },
  rail: { look: [0.42, 0.3, 0], dir: [1, 0.12, 0.95], d: 1.5 },
  carriage: { look: [0.38, HY, 0], dir: [1, 0.15, 0.95], d: 1.7 },
  gap: { look: [0.3, HY, 0], dir: [0.6, 0.25, 1], d: 1.0 },
  gapClose: { look: [0.26, HY, 0], dir: [0.6, 0.18, 1], d: 0.9 },
  head: { look: [0.22, HY + 0.01, 0], dir: [0.35, 0.14, 1], d: 0.55 },
  headClose: { look: [0.22, HY + 0.01, 0], dir: [0.35, 0.1, 1], d: 0.55 },
  cards: { look: [-1.25, 0.25, 0.9], dir: [0.45, 0.45, 1], d: 1.9 },
  /** the room from a little higher than "room", so the stack's spinning top shows through the cabinet's glass */
  roomHigh: { look: [0.1, 0.25, 0], dir: [0.75, 0.4, 1], d: 5.2 },
  /** the whole stack, top face to motor, from a little above */
  stackWhole: { look: [0, 0.22, 0], dir: [1, 0.42, 0.6], d: 2.1 },
  /** the top disk from above at an angle: the whole disk, its face and the stack under it */
  topView: { look: [0.04, TY - 0.08, 0.04], dir: [0.6, 0.95, 0.9], d: 1.9 },
  /** the head over the chosen disk's face, the disks above cut away, seen from a little above */
  headSide: { look: [0.215, HY + 0.004, 0.02], dir: [0.3, 0.1, 1], d: 0.42 },
};

export function camKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, anchors);
}

/** Like camKeys, but every glide takes `dur` frames (default 1.4 s) so a move reads as a calm, weighted push. */
export function calmKeys(p: SceneProps, at: (w: string, fb: number) => number, anchors: Record<string, CamAnchor> = ANCH, dur = 42) {
  const keys = camKeys(p, at, anchors);
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i]!;
    if (!k.ease || k.cut) continue;
    const park = keys[i - 1]!.f;
    const next = keys[i + 1]?.f;
    k.f = Math.max(k.f, next !== undefined ? Math.min(park + dur, next - 2) : park + dur);
  }
  return keys;
}

export type DriveProps = {
  f: number; spin: number; see?: number; armY?: number; reach?: number; armLit?: number; air?: number; hit?: number | number[];
  cabHit?: number | number[]; hot?: number; gapOpen?: number; track?: number; spots?: number; diskLit?: number; room?: boolean; cabinet?: boolean; n?: number;
};

/** The room, the cabinet round the stack, the spinning stack and its arm. */
export const Drive: React.FC<DriveProps> = ({ f, spin, see = 1, armY = 0, reach = 0, armLit = 0, air = 0, hit, cabHit, hot = -1, gapOpen = 0, track = 0, spots = 0, diskLit = 0, room = true, cabinet = true, n }) => (
  <group>
    {room && <group position={[0, FLOOR, 0]}><OfficeRoom /></group>}
    {cabinet && <RamacCabinet see={see} f={f} hit={cabHit} />}
    <DiskStack n={n} spin={spin} hot={hot} gapOpen={gapOpen} track={track} spots={spots} f={f} lit={diskLit} />
    <AccessArm y={armY} reach={reach} lit={armLit} air={air} f={f} hit={hit} />
  </group>
);

/** A speed blur on the top disk: fading arcs of light trailing round as the stack spins (k: 0..1 strength). */
export const SpinBlur: React.FC<{ spin: number; k: number; y?: number }> = ({ spin, k, y = TY + RAMAC.thick / 2 + 0.002 }) =>
  k > 0.02 ? (
    <group position={[0, y, 0]} rotation-y={spin}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={i * 0.18} material={glow("#ffe9d0", 0.16 * k * (1 - i / 5))}>
          <ringGeometry args={[0.07, RAMAC.r - 0.01, 48, 1, 0, 0.9]} />
        </mesh>
      ))}
    </group>
  ) : null;

/** The cabinet's outline drawing on in amber from the floor up: its whole height and width (k: 0..1, draws then holds). */
export const CabOutline: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.02) return null;
  const W = RAMAC.W + 0.03, H = RAMAC.H + 0.02, D = RAMAC.D + 0.03, t = 0.012;
  const h = H * Math.min(1, k * 1.25);
  const m = glow("#ffb547", Math.min(1, k * 1.5));
  const xs = [-W / 2, W / 2], zs = [-D / 2, D / 2];
  return (
    <group position={[0.2, FLOOR, 0]}>
      {xs.flatMap((x) => zs.map((z) => <mesh key={`v${x}${z}`} position={[x, h / 2, z]} material={m}><boxGeometry args={[t, h, t]} /></mesh>))}
      {[0, h].flatMap((y) => [
        ...zs.map((z) => <mesh key={`w${y}${z}`} position={[0, y, z]} material={m}><boxGeometry args={[W, t, t]} /></mesh>),
        ...xs.map((x) => <mesh key={`d${y}${x}`} position={[x, y, 0]} material={m}><boxGeometry args={[t, t, D]} /></mesh>),
      ])}
    </group>
  );
};

/** "3D RECREATION", top centre, readable size. */
export const RecTag: React.FC<{ top?: number }> = ({ top = 330 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      3D RECREATION
    </div>
  </div>
);

export default ANCH;
