// Shared bits for v-20261228-21 (how a home circuit breaker trips with no chip and no battery): the hallway at night
// (the consumer unit on the wall, one breaker cut open at the row's end under a clamp work light; the kit's MCBreaker at
// the origin, world units 1 = 3.3 cm), the rooms in 10 cm units (living room, bedroom, kitchen) built from the kit's
// HomeWiring pieces, the dashed "no chip" and "no battery" outlines, the "?" tags, the camera anchors on the breaker's
// named points and the word camera. Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  cue, glow, Label3D, mat, Motes, plastic, Stage3D, TECH, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { BreakerPanel, MCB, mcbPath, mcbPoint, MCBreaker, type MCBProps, type MCBState } from "../../three/Breaker";
import { CeilingLamp, HouseCable, PlasterWall, WallClock, WallOutlet } from "../../three/HomeWiring";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const c01 = (x: number) => Math.min(1, Math.max(0, x));
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks); glides stretch to `glide`
 * frames but never past 3 frames before the next move, and the last lands inside the beat. */
export function camKeys(p: SceneProps, A: Record<string, CamAnchor>, cams?: WordCam[], fov = 38, glide = 30): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, A, 30, fov);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + glide, next !== undefined ? next - 3 : start.f + glide));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

// ---- camera anchors on the cut breaker (at the origin, cut face toward +z) -----------------------------------------

export function anchors(s: MCBState = {}): Record<string, CamAnchor> {
  const strip = mcbPoint("strip", s), tip = mcbPoint("stripTip", s), coil = mcbPoint("coil", s), con = mcbPoint("contacts", s);
  return {
    /** the whole cut breaker filling the frame, the lever on the right */
    breaker: { look: [0.12, 0, 0], dir: [0.16, 0.1, 1], d: 7.4 },
    /** frame 0: the breaker big, the strip and lever side a little nearer */
    hook0: { look: [0.15, -0.1, 0], dir: [0.22, 0.12, 1], d: 6.6 },
    /** the whole inside, square on */
    inside: { look: [-0.05, 0, 0], dir: [0.08, 0.08, 1], d: 6.4 },
    /** the strip with its trip bar and latch */
    strip: { look: [strip[0] + 0.05, strip[1] + 0.05, 0], dir: [0.22, 0.12, 1], d: 4.2 },
    /** the strip's tip at the trip bar */
    tip: { look: [tip[0] + 0.05, tip[1] - 0.05, 0], dir: [0.25, 0.15, 1], d: 3.4 },
    /** along the strip's edge (its two layers seen side by side) */
    layers: { look: [strip[0], strip[1], 0], dir: [0.85, 0.22, 0.6], d: 3.6 },
    /** the coil, yoke and plunger */
    coil: { look: [coil[0], coil[1], 0], dir: [-0.12, 0.12, 1], d: 4.4 },
    plunger: { look: [coil[0], coil[1] - 0.28, 0], dir: [-0.15, 0.1, 1], d: 3.8 },
    /** the contacts and the arc chute beside them */
    contacts: { look: [con[0] - 0.1, con[1] + 0.02, 0], dir: [-0.12, 0.1, 1], d: 4.6 },
    /** the empty lower back of the case, where the dashed chip and battery outlines go */
    board: { look: [-0.42, -0.62, 0.1], dir: [0.05, 0.08, 1], d: 4.6 },
    /** the lever on the front nose */
    lever: { look: [1.05, 0.15, 0], dir: [0.55, 0.15, 1], d: 3.8 },
    /** the panel's row from the front-right, the cut breaker at its near end */
    panel: { look: [0.2, -0.1, -2.0], dir: [0.85, 0.18, 0.75], d: 11 },
    /** the hallway: the panel on the wall, the ceiling light and the lit doorway beyond */
    hall: { look: [6, -6, -14], dir: [0.9, 0.22, 0.55], d: 30 },
    /** the load cable leaving the breaker's bottom, the breaker above it */
    cable: { look: [-0.1, -2.4, 0.3], dir: [0.22, 0.12, 1], d: 7.2 },
  };
}

// ---- the hallway -------------------------------------------------------------------------------------------------

/** The wall the panel hangs on (world x of its face). */
export const WALL_X = -1.52;
/** The floor, the ceiling (world y). */
export const FLOOR_Y = -45;
/** The outlet low on the hallway wall (world; facing +x) and the vacuum's spot on the floor. */
export const SOCKET: V3 = [WALL_X + 0.05, -36, -18];
/** The load cable: from the cut breaker's bottom terminal down out of the panel, along the wall and away (world). */
export const LOAD_PATH: V3[] = [[0.3, -1.6, 0], [0.3, -2.6, 0], [0.2, -3.4, 0.05], [-0.9, -4.2, 0.1], [-1.3, -6.5, 0.1], [-1.3, -12, 0.1], [-1.3, -20, -3]];
/** The vacuum socket's cable in the wall (world, behind a cut strip of plaster): from the socket up to the panel. */
export const SOCKET_PATH: V3[] = [[WALL_X - 0.4, -36, -18], [WALL_X - 0.4, -20, -18], [WALL_X - 0.4, -6, -18], [WALL_X - 0.4, -4.4, -16.5], [WALL_X - 0.4, -4.4, -6], [-1.0, -3.0, -3.2], [0.2, -2.2, -1.4], [0.3, -1.6, 0]];

/** The hallway at night round the panel: the wall (a cut strip shows the socket's cable), the floor, the far wall with
 * a lit doorway (`door` 0..1 its light), the ceiling lamp (`lights` 0..1), the clamp work light on the cut breaker
 * (`work`), a wall clock beside the panel (`clock`: minute-hand radians, or null for none), the socket low on the wall. */
export const Hall: React.FC<{ f: number; lights?: number; door?: number; work?: number; clock?: number | null; socketCut?: number; levers?: number[]; busLit?: number }> = ({
  f, lights = 1, door = 1, work = 1, clock = null, socketCut = 0, levers, busLit = 0,
}) => {
  const wallM = plastic("#c9bfae");
  return (
    <group>
      {/* the wall: 10 cm house units scaled to the breaker's world */}
      <group scale={3} position={[WALL_X, FLOOR_Y, -15]} rotation-y={Math.PI / 2}>
        <PlasterWall w={44} h={26} color="#cdbfa8" hole={[-3.9, 2.0, 1.3, 14.0]} cut={socketCut} studs={[-18, -14, -10, -6, -2, 2, 6, 10, 14, 18]} />
      </group>
      {/* the floor boards and a runner rug */}
      <mesh position={[30, FLOOR_Y, -15]} rotation-x={-Math.PI / 2} material={mat("clay", "#5a3f2c", { roughness: 0.7 })} receiveShadow><planeGeometry args={[70, 140]} /></mesh>
      <mesh position={[22, FLOOR_Y + 0.1, -20]} rotation-x={-Math.PI / 2} material={mat("clay", "#6b2f35", { roughness: 1 })} receiveShadow><planeGeometry args={[18, 70]} /></mesh>
      {/* the far wall with the lit doorway */}
      <group position={[25, FLOOR_Y, -80]}>
        <mesh position={[0, 36, 0]} material={wallM} receiveShadow><planeGeometry args={[60, 72]} /></mesh>
        <mesh position={[4, 31, 0.1]} material={glow("#ffcf8f", Math.max(0.12, Math.round(door * 10) / 10 * 0.8))}><planeGeometry args={[24, 62]} /></mesh>
        <mesh position={[4, 62.5, 0.3]} material={mat("clay", "#efe9dc")}><boxGeometry args={[26, 1.2, 0.6]} /></mesh>
        {door > 0.05 && <pointLight position={[4, 30, 8]} intensity={260 * door} distance={70} color="#ffc98a" />}
      </group>
      {/* the ceiling lamp over the hallway */}
      <group scale={3} position={[20, 22, -22]}>
        <CeilingLamp on={lights} power={0} />
      </group>
      {lights > 0.05 && <pointLight position={[20, 20, -22]} intensity={900 * lights} distance={110} color="#ffd7a0" />}
      {/* the clamp work light, its shade aimed at the cut breaker */}
      <group position={[5.5, 6.5, 7]}>
        <mesh material={mat("glossy", "#c8382b")} castShadow rotation-x={0.6} rotation-z={0.55}><coneGeometry args={[1.2, 1.8, 28, 1, true]} /></mesh>
        <mesh material={glow("#fff3dc", Math.round(work * 10) / 10 || 0.2)}><sphereGeometry args={[0.45, 14, 10]} /></mesh>
        <mesh position={[0.8, 3, -1]} rotation-z={0.3} material={mat("brushed", "#8a9098")}><cylinderGeometry args={[0.12, 0.12, 6, 10]} /></mesh>
      </group>
      {work > 0.05 && <spotLight position={[5.5, 6.5, 7]} angle={0.42} penumbra={0.8} intensity={140 * work} distance={30} color="#fff1dc" castShadow />}
      {/* the panel round the cut breaker */}
      <BreakerPanel n={9} levers={levers} lit={busLit} />
      {/* the socket low on the wall, facing the hall */}
      <group position={SOCKET} rotation-y={Math.PI / 2} scale={3}><WallOutlet plug={false} /></group>
      {clock !== null && <group position={[WALL_X + 0.2, 3.6, -1.6]} rotation-y={Math.PI / 2}><WallClock r={1.25} minute={clock} hour={clock / 12 + 1.2} /></group>}
      <Motes f={f} spec={{ c: [1, 0.5, 1], r0: 1.2, r1: 6, size: 0.02, n: 140, color: "#ffe3bd", seed: "mcb-dust" }} />
    </group>
  );
};

const HALL_BACK = { top: "#1a1d2a", bottom: "#07080d", glow: "rgba(255,200,140,0.06)" };

/** The hallway stage: the night backdrop and light, the hallway, then the children (the cut breaker, tags). */
export const HallStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; light?: number; hall?: Omit<React.ComponentProps<typeof Hall>, "f"> }> = ({
  f, overlay, children, dof = 0.3, light = 0.75, hall,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={HALL_BACK} floor={false} shadowBox={4} bloom={0.7} dof={dof} blur={0.6} light={light} keyFrom={[4, 6, 6]} rim="#8fc4ff" overlay={overlay} threshold={0.9}
      fog={{ color: "#0b0c12", near: 30, far: 220 }}>
      <hemisphereLight args={["#ffe9cf", "#141218", 0.35]} />
      <Hall f={f} {...hall} />
      {children}
    </Stage3D>
  </Freeze>
);

/** The cut-open breaker at the origin (the kit's MCBreaker). */
export const Breaker: React.FC<MCBProps> = (b) => <MCBreaker {...b} />;

// ---- tags and outlines ---------------------------------------------------------------------------------------------

/** A big "?" over a point. */
export const Ask: React.FC<{ at: V3; start?: number; end?: number; px?: number; color?: string; offset?: V3 }> = ({ at, start = 0, end, px = 110, color = TECH.amber, offset = [0, 0.05, 0.1] }) => (
  <Label3D at={at} offset={offset} text="?" start={start} end={end} px={px} color={color} align="center" dot={0.001} />
);

/** A dashed glowing outline (world, in the x-y plane at z): a list of corners, closed, drawn as dashes; `k` 0..1 fades. */
export const Dashed: React.FC<{ pts: [number, number][]; z?: number; k: number; color?: string; dash?: number; w?: number }> = ({ pts, z = 0.32, k, color = "#9fd0ff", dash = 0.07, w = 0.018 }) => {
  const kq = Math.round(c01(k) * 10) / 10;
  if (kq <= 0) return null;
  const m = glow(color, Math.max(0.2, kq));
  const segs: React.ReactNode[] = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.floor(len / (dash * 2)));
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.25) / n;
      segs.push(
        <mesh key={`${i}-${j}`} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z]} rotation-z={ang} material={m} userData={{ noClip: true }}>
          <boxGeometry args={[Math.min(dash, len / n * 0.6), w, w]} />
        </mesh>,
      );
    }
  });
  return <group>{segs}</group>;
};

/** A red strike line drawn across from `a` to `b` by `k` 0..1. */
export const Strike: React.FC<{ a: [number, number]; b: [number, number]; k: number; z?: number }> = ({ a, b, k, z = 0.36 }) => {
  const kq = Math.round(c01(k) * 12) / 12;
  if (kq <= 0) return null;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * kq;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <mesh position={[a[0] + Math.cos(ang) * len / 2, a[1] + Math.sin(ang) * len / 2, z]} rotation-z={ang} material={glow("#ff3b30", 1)} userData={{ noClip: true }}>
      <boxGeometry args={[len, 0.05, 0.03]} />
    </mesh>
  );
};

/** Where a chip and a battery would sit in the empty lower back of the case (world). */
export const CHIP_AT: [number, number] = [-0.62, -0.98];
export const BATT_AT: [number, number] = [-0.58, -0.48];

/** The dashed outline of a chip (a square package with pins) at CHIP_AT; `strike` 0..1 crosses it out. */
export const NoChip: React.FC<{ k: number; strike?: number; label?: number; end?: number }> = ({ k, strike = 0, label, end }) => {
  const [x, y] = CHIP_AT, s = 0.17;
  return (
    <group>
      <Dashed k={k} pts={[[x - s, y - s], [x + s, y - s], [x + s, y + s], [x - s, y + s]]} />
      {[-0.09, 0, 0.09].map((d) => (
        <group key={d}>
          <Dashed k={k * 0.8} pts={[[x - s - 0.07, y + d], [x - s, y + d]]} dash={0.03} />
          <Dashed k={k * 0.8} pts={[[x + s, y + d], [x + s + 0.07, y + d]]} dash={0.03} />
        </group>
      ))}
      <Strike a={[x - s - 0.08, y - s - 0.06]} b={[x + s + 0.08, y + s + 0.06]} k={strike} />
      {label !== undefined && <Label3D at={[x + s, y, 0.32]} offset={[0.42, -0.08, 0.1]} text="NO CHIP" start={label} end={end} px={52} color="#ff6b5e" dot={0.012} />}
    </group>
  );
};

/** The dashed outline of a cylindrical battery lying on its side at BATT_AT; `strike` crosses it out. */
export const NoBattery: React.FC<{ k: number; strike?: number; label?: number; end?: number }> = ({ k, strike = 0, label, end }) => {
  const [x, y] = BATT_AT, w = 0.24, h = 0.11;
  return (
    <group>
      <Dashed k={k} pts={[[x - w, y - h], [x + w, y - h], [x + w, y + h], [x - w, y + h]]} />
      <Dashed k={k} pts={[[x + w, y - 0.04], [x + w + 0.05, y - 0.04], [x + w + 0.05, y + 0.04], [x + w, y + 0.04]]} dash={0.025} />
      <Strike a={[x - w - 0.06, y - h - 0.05]} b={[x + w + 0.1, y + h + 0.05]} k={strike} />
      {label !== undefined && <Label3D at={[x + w, y, 0.32]} offset={[0.45, 0.1, 0.1]} text="NO BATTERY" start={label} end={end} px={52} color="#ff6b5e" dot={0.012} />}
    </group>
  );
};

/** A bright bead travelling the breaker's current path at u (0 top terminal .. 1 bottom), for a state. */
export const PathBead: React.FC<{ u: number; s?: MCBState; color?: string; size?: number; from?: number; to?: number }> = ({ u, s = {}, color = "#fff4d6", size = 0.07, from = 0, to = 1 }) => {
  if (u <= 0 || u >= 1) return null;
  const pts = mcbPath(s);
  const at = alongPts(pts, from + (to - from) * u);
  return (
    <group position={[at[0], at[1], at[2] + 0.12]}>
      <mesh material={glow(color, 1)} userData={{ noClip: true }}><sphereGeometry args={[size, 14, 10]} /></mesh>
      <mesh material={glow("#ffc36b", 0.35)} userData={{ noClip: true }}><sphereGeometry args={[size * 2.4, 14, 10]} /></mesh>
    </group>
  );
};

/** A point along points at u (by length). */
export function alongPts(pts: V3[], u: number): V3 {
  const seg: number[] = [];
  let tot = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); seg.push(l); tot += l; }
  let d = c01(u) * tot;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const k = seg[i]! > 0 ? Math.min(1, d / seg[i]!) : 0, a = pts[i]!, b = pts[i + 1]!;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
    d -= seg[i]!;
  }
  return pts[pts.length - 1]!;
}

/** The load cable from the cut breaker down the wall (the kit's HouseCable on LOAD_PATH). */
export const LoadCable: React.FC<Omit<React.ComponentProps<typeof HouseCable>, "pts">> = (c) => <HouseCable pts={LOAD_PATH} r={0.16} {...c} />;

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC<{ text?: string }> = ({ text = "ILLUSTRATION" }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);

/** A white flash over the frame (a cut on a word). */
export const Flash: React.FC<{ k: number; color?: string }> = ({ k, color = "255,255,255" }) => (k > 0.01 ? <div style={{ position: "absolute", inset: 0, background: `rgba(${color},${Math.min(0.85, k)})` }} /> : null);

// ---- rooms (10 cm units) -------------------------------------------------------------------------------------------

/** A room at night in 10 cm units: a back wall (face at z = 0, a cut window `hole` opened by `cut`), a floor at y = 0,
 * a side wall on the left, a lamp. The stage for the heater, the nail and the kitchen. */
export const RoomStage: React.FC<{ f: number; wall?: string; floor?: string; hole?: [number, number, number, number]; cut?: number; lamp?: number; overlay?: React.ReactNode; dof?: number; light?: number; children?: React.ReactNode; back?: { top: string; bottom: string; glow?: string } }> = ({
  f, wall = "#b9c4c9", floor = "#6b4a33", hole, cut = 0, lamp = 1, overlay, dof = 0.3, light = 0.8, children, back = { top: "#1c2030", bottom: "#08090e", glow: "rgba(255,190,130,0.08)" },
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={back} floor={false} shadowBox={9} bloom={0.65} dof={dof} blur={0.6} light={light} keyFrom={[6, 12, 10]} rim="#8fc4ff" overlay={overlay} threshold={0.9}
      fog={{ color: "#0b0c12", near: 30, far: 120 }}>
      <hemisphereLight args={["#ffe6c8", "#151318", 0.35]} />
      <PlasterWall w={40} h={26} color={wall} hole={hole} cut={cut} studs={[-18, -14, -10, -6, -2, 2, 6, 10, 14, 18]} />
      <mesh position={[0, 0, 12]} rotation-x={-Math.PI / 2} material={mat("clay", floor, { roughness: 0.75 })} receiveShadow><planeGeometry args={[40, 24]} /></mesh>
      <mesh position={[-14, 13, 10]} rotation-y={Math.PI / 2} material={mat("clay", wall, { roughness: 0.95 })} receiveShadow><planeGeometry args={[20, 26]} /></mesh>
      <group position={[4, 22, 7]}><CeilingLamp on={lamp} power={40} /></group>
      <Motes f={f} spec={{ c: [0, 8, 5], r0: 2, r1: 10, size: 0.03, n: 120, color: "#ffe3bd", seed: "room-dust" }} />
      {children}
    </Stage3D>
  </Freeze>
);

export { MCB, mcbPath, mcbPoint };
export default IllTag;
