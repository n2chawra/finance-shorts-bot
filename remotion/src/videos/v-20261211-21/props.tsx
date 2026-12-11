// Shared bits for v-20261211-21 (Figure's humanoid loading parts at BMW Spartanburg): camera anchors, the word
// camera, the welding cell set and the humanoid's carry poses. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { BodyLine, cue, punch, FIX, Humanoid, SheetPart, ShopHall, WeldFixture, WeldRobot, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

/** The humanoid's loading spot (it faces -z, toward the fixture). */
export const S: V3 = [0, 0, 0.55];
/** Part heights: carried, hovering over the fixture, seated on the plate. */
export const CARRY_Y = 1.12;
export const HOVER_Y = 1.06;
export const SEAT_Y = FIX.top + 0.012;
/** The part's centre in the humanoid's own frame when it carries it. */
export const CARRY: V3 = [0, CARRY_Y, 0.42];

export const ANCH: Record<string, CamAnchor> = {
  hands: { look: [0, 1.05, 0.25], dir: [0.45, 0.5, -1], d: 2.9 },
  outline: { look: [0, 1.0, 0.1], dir: [0.4, 0.65, -1], d: 4.0 },
  fixture: { look: [0, 1.0, 0.2], dir: [0.55, 0.45, -1], d: 3.4 },
  rack: { look: [-1.95, 1.0, 0.2], dir: [0.15, 0.35, 1], d: 3.6 },
  cell: { look: [-0.5, 1.0, 0.1], dir: [0.55, 0.55, -0.8], d: 3.6 },
  clock: { look: [1.6, 1.6, 1.0], dir: [-0.15, 0.05, 1], d: 2.6 },
  weld: { look: [0, 1.0, -0.2], dir: [0.3, 0.9, 0.75], d: 3.4 },
  floor: { look: [-0.6, 1.0, -0.4], dir: [0.4, 1.0, 1], d: 4.2 },
  board: { look: [0, 3.0, -2.0], dir: [0.05, -0.05, 1], d: 3.2 },
  counter: { look: [0, 2.3, -3.0], dir: [0.3, -0.05, 1], d: 3.4 },
  line: { look: [0, 1.2, -3.2], dir: [0.75, 0.3, 1], d: 3.8 },
  plate: { look: [0.42, 0.97, 0.0], dir: [1, 0.1, -0.35], d: 2.0 },
  plateside: { look: [0.2, 1.0, 0.1], dir: [1, 0.22, -0.5], d: 2.6 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}

/** One framing of a hand-placed camera: look at `look` from direction `dir`, `d` away; it leaves on frame `at` and
 * lands `dur` frames later (eased in and out), then holds still until the next shot. */
export type Shot = { at: number; look: V3; dir: V3; d: number; dur?: number };
const poseOf = (s: Shot): { pos: V3; look: V3 } => {
  const l = Math.hypot(s.dir[0], s.dir[1], s.dir[2]) || 1;
  return { pos: [s.look[0] + (s.dir[0] / l) * s.d, s.look[1] + (s.dir[1] / l) * s.d, s.look[2] + (s.dir[2] / l) * s.d], look: s.look };
};
/** Calm word camera: the first shot from frame 0, each later one a single eased glide started on its word. */
export function glide(shots: Shot[], fov = 38): CamKey[] {
  const keys: CamKey[] = [];
  shots.forEach((s, i) => {
    const pose = poseOf(s);
    if (i === 0) { keys.push({ f: 0, ...pose, fov }); return; }
    const prev = keys[keys.length - 1]!;
    const f0 = Math.max(s.at, prev.f + 1);
    keys.push({ f: f0, pos: prev.pos, look: prev.look, fov });
    keys.push({ f: f0 + (s.dur ?? 36), ...pose, fov, ease: Easing.inOut(Easing.cubic) });
  });
  return keys;
}

/** The two hand targets for a part centred at `c` (humanoid frame), gripping its ends. */
export const gripAt = (c: V3): [V3, V3] => [[c[0] - 0.33, c[1] - 0.03, c[2]], [c[0] + 0.33, c[1] - 0.03, c[2]]];

/** The body shop around the fixture: hall, the line behind, the two welding robots folded. */
export const Cell: React.FC<{ f: number; lights?: number; cellLight?: number; lineShift?: number; reach?: number; squeeze?: number; robots?: boolean; sparks?: React.ReactNode; lineZ?: number }> = ({ f, lights = 1, cellLight = 0, lineShift, reach = 0, squeeze = 0, robots = true, sparks, lineZ = FIX.line }) => (
  <group>
    <ShopHall lights={lights} cellLight={cellLight} />
    <BodyLine position={[0, 0, lineZ]} shift={lineShift ?? f * 0.012} />
    {robots && FIX.robots.map((r, i) => (
      <WeldRobot key={i} position={r} yaw={Math.atan2(-r[0], -r[2])} reach={reach} squeeze={squeeze} workAt={[0, 0.98, Math.hypot(r[0], r[2]) - 0.1]}>
        {sparks}
      </WeldRobot>
    ))}
  </group>
);

/** The humanoid at its loading spot with the part between its hands at local centre `c`. */
export const Loader: React.FC<{ c: V3; pos?: V3; yaw?: number; visor?: number; look?: number; walk?: number; grip?: number; crouch?: number; holes?: number; part?: boolean }> = ({ c, pos = S, yaw = Math.PI, visor = 0.6, look = 0.35, walk = 0, grip = 0.8, crouch = 0, part = true }) => (
  <Humanoid position={pos} rotation-y={yaw} hands={part ? gripAt(c) : undefined} visor={visor} look={look} walk={walk} grip={part ? grip : 0.2} crouch={crouch}>
    {part && <SheetPart position={c} />}
  </Humanoid>
);

/** Wraps a thing the line names: a quick punch of scale on each hit frame. */
export const Punch: React.FC<{ f: number; hit: number | number[]; at?: V3; amount?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amount = 0.06, children }) => {
  const s = 1 + amount * punch(f, hit);
  return (
    <group position={at}>
      <group scale={[s, s, s]}>
        <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
      </group>
    </group>
  );
};

export { FIX, WeldFixture };
export default ANCH;

/** "3D RECREATION", top centre, readable size (the kit's Tag is small print). */
export const RecTag: React.FC = () => (
  <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "8px 22px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 46, fontWeight: 600, letterSpacing: 4, color: "#dfe5f2" }}>
      3D RECREATION
    </div>
  </div>
);
