// Shared bits for v-20261225-22 (SpaceX's Raptor: full-flow staged combustion): the night test stand with the cut-open
// Raptor hanging in it over its flame trench (deck, pit, frame, the mass plate and the thrust gauge on their posts), the
// camera anchors on the engine's parts, the word camera, the turbopump spin, the hot-gas dots that stop at the closed
// duct ends (they burn again only in beat 9), the ghost one-fire turbopump (beat 5), the Starship upper stage (the loop)
// and the overlay tag. Geometry only: no figures here; every figure comes from params.fig.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  BevelGeometry, concrete, mat, cue, Dots3D, GDial, glass, glow, Motes, paintedMetal, StarDome, Stage3D, steel, wordCamera,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";
import { RaptorEngine, raptorStreamAt, STREAM_COLORS, type RaptorProps, type RaptorStream } from "../../three/Raptor";

type Mat = ReturnType<typeof mat>;
/** A bevelled box (the kit's BevelGeometry on a mesh). */
const Box: React.FC<{ args: V3; radius?: number; position?: V3; rotY?: number; rotZ?: number; material: Mat; castShadow?: boolean; receiveShadow?: boolean }> = ({
  args, radius = 0.02, position, rotY = 0, rotZ = 0, material, castShadow, receiveShadow,
}) => (
  <mesh position={position} rotation={[0, rotY, rotZ]} material={material} castShadow={castShadow} receiveShadow={receiveShadow}>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);

/** The engine hangs in the stand with its nozzle exit this high over the deck (the flame goes down into the pit). */
export const Y0 = 2.4;
export const W = (p: V3): V3 => [p[0], p[1] + Y0, p[2]];

/** The camera anchors (world units, metres). All look from the cut side (+z), a little from the right. */
export const A: Record<string, CamAnchor> = {
  /** the hook's frame: the cut-open powerhead big, the dark bell under it */
  engine: { look: W([0, 1.95, 0]), dir: [0.35, 0.12, 1], d: 4.6 },
  /** both preburners and both pumps (close = the powerhead filling the frame) */
  powerhead: { look: W([0, 2.6, 0]), dir: [0.3, 0.15, 1], d: 7.4 },
  fuelBurner: { look: W([-0.45, 2.75, 0]), dir: [0.18, 0.12, 1], d: 4.2 },
  oxBurner: { look: W([0.45, 2.75, 0]), dir: [-0.3, 0.12, 1], d: 4.2 },
  fuelTurbine: { look: W([-0.45, 2.5, 0]), dir: [0.22, 0.06, 1], d: 4.2 },
  /** the whole methane turbopump: preburner, turbine, shaft, pump */
  fuelPump: { look: W([-0.4, 2.45, 0]), dir: [0.3, 0.1, 1], d: 3.2 },
  oxPump: { look: W([0.45, 2.4, 0]), dir: [-0.25, 0.1, 1], d: 4.2 },
  /** both turbopumps side by side */
  pair: { look: W([0, 2.45, 0]), dir: [0.1, 0.15, 1], d: 3.6 },
  injector: { look: W([0, 2.3, 0]), dir: [0.2, 0.12, 1], d: 4.0 },
  chamber: { look: W([0, 1.75, 0]), dir: [0.25, 0.1, 1], d: 3.8 },
  /** the whole stand, the flame and the pit (wide = 2.1 × d) */
  stand: { look: W([0, 0.9, 0]), dir: [0.4, 0.16, 1], d: 5.2 },
  /** the mass plate and the engine's bell beside it */
  plate: { look: W([-0.55, 1.7, 0]), dir: [0.25, 0.08, 1], d: 3.0 },
  /** the payoff's last shot: the whole firing engine with the mass plate (left) and the thrust gauge (right) high in frame */
  figs: { look: W([0.1, 0.35, 0]), dir: [0.3, 0.1, 1], d: 7.6 },
};

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands, parks); moves glide in over up to
 * 30 frames, never past 4 frames before the next word's move, and the last lands inside the beat. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[]): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  const keys = wordCamera(p.beat.events, list, anchors);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 30, next !== undefined ? next - 4 : start.f + 30));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

/** A shaft angle that turns at `base` radians a frame, `fast` from frame `at` (ramping over `ramp` frames). */
export function spin(f: number, base: number, fast = base, at = 1e9, ramp = 12): number {
  if (f <= at) return f * base;
  const d = f - at;
  const r = Math.min(d, ramp);
  return at * base + r * base + ((fast - base) * r * r) / (2 * ramp) + Math.max(0, d - ramp) * fast;
}

/** Where each hot-gas path reaches the closed end of its duct (u along `fuelHot` / `oxHot`). */
const ductEnd = (() => {
  let u = 0;
  for (let i = 0; i <= 200; i++) {
    const p = raptorStreamAt("fuelHot", i / 200);
    if (p[0] > -0.2) { u = i / 200; break; }
  }
  return u || 0.7;
})();
const turbineEnd = (() => {
  let u = 0;
  for (let i = 0; i <= 200; i++) {
    const p = raptorStreamAt("fuelHot", i / 200);
    if (p[1] < 2.5) { u = i / 200; break; }
  }
  return u || 0.4;
})();
export const DUCT_U = ductEnd;
export const TURB_U = turbineEnd;

/** Hot gas leaving a preburner as glowing dots, up to `reach` along its path (TURB_U = into the turbine, DUCT_U = to the
 * closed duct end, 1 = on into the main chamber); `press` 0..1 bunches them against the end. World frame. */
export const HotDots: React.FC<{ side: "fuel" | "ox"; f: number; k: number; reach: number; press?: number; n?: number; speed?: number }> = ({
  side, f, k, reach, press = 0, n = 34, speed = 1 / 40,
}) => {
  if (k <= 0.02) return null;
  const stream: RaptorStream = side === "fuel" ? "fuelHot" : "oxHot";
  const pts: V3[] = [];
  const m = Math.round(n * Math.min(1, k));
  for (let i = 0; i < m; i++) {
    let u = (i / n + f * speed + ((i * 7919) % 13) / (13 * n)) % 1;
    u = press > 0 ? 1 - Math.pow(1 - u, 1 + 3 * press) : u;
    const p = raptorStreamAt(stream, u * reach);
    const j = (((i * 2654435761) >>> 0) % 1000) / 1000 - 0.5;
    pts.push(W([p[0] + j * 0.03, p[1] + j * 0.02, p[2] - j * 0.03]));
  }
  return <Dots3D points={pts} color={side === "fuel" ? STREAM_COLORS.hotFuel : STREAM_COLORS.hotOx} size={0.05} bright={1.6} />;
};

/** The night test stand: a concrete deck with the flame pit under the engine, a steel frame round it with the thrust
 * beam on top, the mass plate on its post at the left and the thrust gauge on its post at the right. World frame. */
export const TestStand: React.FC<{ f: number; fire?: number; shake?: number; needle?: number; dialHit?: number[] }> = ({ f, fire = 0, shake = 0, needle = 0, dialHit }) => {
  const deck = concrete("#7b776f", [6, 6]);
  const pit = concrete("#3c3a37");
  const frame = paintedMetal("#56606e");
  const post = steel("#8c929b");
  const sx = shake * 0.01 * Math.sin(f * 2.3);
  // the top ring and the thrust beam sit well above the engine (they crossed the top of every close shot), the engine
  // hanging from the beam on a short thrust post bolted to its gimbal mount
  const H = Y0 + 4.7;
  const glowK = Math.round(fire * 10) / 10;
  return (
    <group position={[sx, 0, 0]}>
      {/* deck round the pit (pit 2.2 m square, 4 m deep) */}
      <Box args={[9, 0.3, 20]} radius={0.03} position={[-5.6, -0.15, 0]} material={deck} receiveShadow />
      <Box args={[9, 0.3, 20]} radius={0.03} position={[5.6, -0.15, 0]} material={deck} receiveShadow />
      <Box args={[2.2, 0.3, 9]} radius={0.03} position={[0, -0.15, 5.6]} material={deck} receiveShadow />
      <Box args={[2.2, 0.3, 9]} radius={0.03} position={[0, -0.15, -5.6]} material={deck} receiveShadow />
      {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, -2.2, 0]} material={pit}><boxGeometry args={[0.1, 4.2, 2.3]} /></mesh>)}
      <mesh position={[0, -2.2, -1.15]} material={pit}><boxGeometry args={[2.3, 4.2, 0.1]} /></mesh>
      <mesh position={[0, -4.2, 0]} material={pit}><boxGeometry args={[2.3, 0.1, 2.3]} /></mesh>
      {/* the deflector glow and the rim lit by the flame */}
      {glowK > 0 && <mesh position={[0, -4.1, 0]} rotation-x={-Math.PI / 2} material={glow("#ff9a4a", 0.6 + 0.8 * glowK)}><circleGeometry args={[1.0, 32]} /></mesh>}
      {glowK > 0 && <pointLight position={[0, -0.6, 0.4]} intensity={40 * glowK} distance={9} color="#ffb070" />}
      {/* the frame: four columns, the top ring of beams and the thrust beam the engine hangs from */}
      {[[-1.55, -1.2], [1.55, -1.2], [-1.55, 1.0], [1.55, 1.0]].map(([x, z]) => (
        <Box key={`${x}${z}`} args={[0.2, H, 0.2]} radius={0.02} position={[x!, H / 2, z!]} material={frame} castShadow />
      ))}
      {[-1.2, 1.0].map((z) => <Box key={z} args={[3.3, 0.22, 0.2]} radius={0.02} position={[0, H - 0.1, z]} material={frame} castShadow />)}
      {[-1.55, 1.55].map((x) => <Box key={x} args={[0.2, 0.22, 2.4]} radius={0.02} position={[x, H - 0.1, -0.1]} material={frame} castShadow />)}
      <Box args={[3.3, 0.26, 0.3]} radius={0.02} position={[0, Y0 + 4.55, 0]} material={frame} castShadow />
      <mesh position={[0, Y0 + 3.78, 0]} material={post} castShadow><cylinderGeometry args={[0.07, 0.11, 1.4, 20]} /></mesh>
      <mesh position={[0, Y0 + 3.14, 0]} material={post}><cylinderGeometry args={[0.2, 0.2, 0.06, 28]} /></mesh>
      {/* diagonal braces at the back */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.78, H * 0.55, -1.2]} rotation-z={s * 0.47} material={frame} castShadow><boxGeometry args={[0.1, 3.6, 0.1]} /></mesh>
      ))}
      {/* the mass plate's post (left) and the gauge's post (right) */}
      <mesh position={[-1.32, (Y0 + 1.7) / 2, -0.2]} material={post}><cylinderGeometry args={[0.035, 0.045, Y0 + 1.7, 12]} /></mesh>
      <Box args={[0.3, 0.05, 0.05]} radius={0.01} position={[-1.17, Y0 + 1.65, -0.2]} material={post} />
      <Box args={[0.56, 0.34, 0.03]} radius={0.01} position={[-0.98, Y0 + 1.7, -0.18]} rotY={0.3} material={steel("#c8ccd2")} />
      <mesh position={[1.3, (Y0 + 0.8) / 2, 0.8]} material={post}><cylinderGeometry args={[0.035, 0.045, Y0 + 0.8, 12]} /></mesh>
      <Box args={[0.4, 0.05, 0.05]} radius={0.01} position={[1.1, Y0 + 0.8, 0.8]} material={post} />
      <GDial position={[0.86, Y0 + 0.8, 0.82]} rotation-y={0.33} r={0.2} k={needle} f={f} hit={dialHit} />
    </group>
  );
};

/** Where the mass plate's figure and the gauge's readout sit (world). */
export const PLATE_AT: V3 = [-0.95, Y0 + 1.7, -0.1];
export const GAUGE_AT: V3 = [0.86, Y0 + 0.8, 0.9];

/** The night stand's stage: sky, lights, motes, the stand, the engine (world placement) and the beat's children. */
export const RaptorStage: React.FC<{
  f: number; engine: RaptorProps; hit?: number[]; stand?: { fire?: number; shake?: number; needle?: number; dialHit?: number[] };
  overlay?: React.ReactNode; children?: React.ReactNode; dof?: number; bloom?: number; light?: number;
}> = ({ f, engine, hit, stand, overlay, children, dof = 0.3, bloom = 0.55, light = 1 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#0a1330", bottom: "#020309", glow: "rgba(90,140,255,0.06)" }} floor={false} bloom={bloom} dof={dof} blur={0.6} light={light} threshold={0.96} overlay={overlay}>
      <directionalLight position={[4, 9, 7]} intensity={2.2} color="#e8eeff" castShadow />
      <pointLight position={[-3.5, Y0 + 3, 3.5]} intensity={34} distance={14} color="#5fd2ff" />
      <pointLight position={[3.5, Y0 + 1.5, 3]} intensity={26} distance={12} color="#ffc08a" />
      <pointLight position={[0, Y0 + 2.5, -3]} intensity={18} distance={10} color="#8fa8ff" />
      <hemisphereLight args={["#5d6c96", "#121316", 0.55]} />
      <StarDome n={160} r={60} bright={0.55} f={f} />
      <Motes f={f} spec={{ c: [0, Y0 + 2, -1], r0: 4, r1: 11, size: 0.05, n: 80, color: "#7fb8ff" }} />
      <TestStand f={f} {...stand} />
      <group position={[0, Y0, 0]}>
        <RaptorEngine f={f} {...engine} hit={hit ?? engine.hit} />
      </group>
      {children}
    </Stage3D>
  </Freeze>
);

/** The ghost of a one-fire design (beat 5): one fuel-rich preburner on top of one shaft that drives both pumps, the
 * oxygen pump next to the turbine's fuel-rich gas, and the red seal between them. A see-through illustration. World. */
export const GhostPump: React.FC<{ at: V3; k: number; seal: number; f: number }> = ({ at, k, seal, f }) => {
  if (k <= 0.02) return null;
  const q = Math.round(k * 10) / 10;
  const shell = glass("#cfe6ff", { opacity: 0.16 * q + 0.02 });
  const flick = 0.85 + 0.15 * Math.sin(f * 1.7);
  const s = Math.round(seal * 10) / 10;
  return (
    <group position={at}>
      {/* preburner, turbine, oxygen pump, fuel pump on one shaft */}
      <mesh position={[0, 0.98, 0]} material={shell}><cylinderGeometry args={[0.08, 0.09, 0.32, 24, 1, true]} /></mesh>
      <mesh position={[0, 0.98, 0]} material={glow("#ff8a3a", (0.9 * flick) * q)}><sphereGeometry args={[0.055, 16, 12]} /></mesh>
      <mesh position={[0, 0.7, 0]} material={shell}><cylinderGeometry args={[0.15, 0.15, 0.22, 28, 1, true]} /></mesh>
      <mesh position={[0, 0.7, 0]} rotation-y={f * 0.5} material={glow("#ff7a2a", 0.5 * q)}><cylinderGeometry args={[0.12, 0.12, 0.04, 18]} /></mesh>
      <mesh position={[0, 0.3, 0]} material={shell}><cylinderGeometry args={[0.14, 0.14, 0.26, 28, 1, true]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation-y={f * 0.5} material={glow(STREAM_COLORS.oxygen, 0.5 * q)}><cylinderGeometry args={[0.11, 0.11, 0.05, 18]} /></mesh>
      <mesh position={[0, -0.06, 0]} material={shell}><cylinderGeometry args={[0.13, 0.13, 0.24, 28, 1, true]} /></mesh>
      <mesh position={[0, -0.06, 0]} rotation-y={f * 0.5} material={glow(STREAM_COLORS.methane, 0.5 * q)}><cylinderGeometry args={[0.1, 0.1, 0.05, 18]} /></mesh>
      <mesh position={[0, 0.45, 0]} material={steel("#b4b8bf")}><cylinderGeometry args={[0.018, 0.018, 1.2, 10]} /></mesh>
      {/* the seal between the fuel-rich turbine gas and the oxygen pump */}
      {s > 0 && <mesh position={[0, 0.52, 0]} rotation-x={Math.PI / 2} material={glow("#ff2a1a", 0.6 + 0.9 * s * q)}><torusGeometry args={[0.05, 0.016, 10, 28]} /></mesh>}
    </group>
  );
};

/** Starship's upper stage on top of Super Heavy (booster units: about 4.5 m each): stainless barrel, ogive nose, two
 * forward and two aft flaps, the dark heat-shield side. Its base at y = 0. */
export const StarshipShip: React.FC = () => {
  const skin = steel("#c9ccd1");
  const tile = paintedMetal("#1d1f24");
  const flap = paintedMetal("#2c2f35");
  const L = 9.6;
  return (
    <group>
      <mesh position={[0, L / 2, 0]} material={skin} castShadow><cylinderGeometry args={[1, 1, L, 48]} /></mesh>
      <mesh position={[0, L / 2, 0]} material={tile}><cylinderGeometry args={[1.01, 1.01, L, 48, 1, true, Math.PI * 0.5, Math.PI]} /></mesh>
      <mesh position={[0, L + 1.1, 0]} material={skin} castShadow><cylinderGeometry args={[0.55, 1, 2.2, 48]} /></mesh>
      <mesh position={[0, L + 2.2, 0]} scale={[0.55, 0.45, 0.55]} material={skin} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box args={[0.9, 2.6, 0.08]} radius={0.03} position={[s * 1.25, 1.6, 0]} material={flap} />
          <Box args={[0.6, 1.6, 0.06]} radius={0.03} position={[s * 1.0, L + 0.9, 0]} rotZ={-s * 0.25} material={flap} />
        </group>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, 0.8 + i * 1.3, 0]} material={steel("#aeb2b8")}><torusGeometry args={[1.004, 0.01, 4, 48]} /></mesh>
      ))}
    </group>
  );
};

/** The "ILLUSTRATION" tag, top right under the corner logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    ILLUSTRATION
  </div>
);

export default IllTag;
