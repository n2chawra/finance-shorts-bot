// Edmund Fitzgerald (10 November 1975, Lake Superior; NTSB MAR-78-3): the shared world of the Short, in the
// clay-studio look (clay models under a key light on a dark stage, blue accent, red only for the failure).
//   - Laker: the kit's cargo hull as a Great Lakes ore carrier: the pilothouse forward, a long flat deck with a row
//     of hatch covers held by clamps, the engine house and funnel aft. `clamp` 0..1 swings the clamps of every cover
//     down; `broke` 0..1 buckles one cover red and drops it into its hold; `xray` 0..1 swaps the hull for a
//     see-through one with the holds inside, filled to `flood` 0..1;
//   - LakerAt: the ship riding the lake's swell (pitch, roll, sinking by `sink`, bow down by `dip`);
//   - Lake: the storm lake, the low ceiling and the rain;
//   - LakeStage: the 3D stage with the honesty tag and the beat's plates;
//   - Chip / Readout / Stamp: the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterStage, glow, oceanHeight, oceanTilt, Ocean, Rain, Ship, Smoke, useDLook, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export const RECIPE = "clay-studio" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", BLUE = "#2f7de1", AMBER = "#ffb000", INK = "#f4efe7", PANEL = "rgba(20,20,22,0.88)";
export const W = 1080, H = 1920;
export const L = 10;
export const BEAM = L * 0.14, TOP = L * 0.06;

export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
export const typed = (s: string, t: number, at: number, cps = 1.8) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
/** A punch 0..1 after `hit` (a quick swell that settles). */
export const punch = (t: number, hit?: number) => (hit === undefined || t < hit || t > hit + 14 ? 0 : Math.sin(((t - hit) / 14) * Math.PI));

type Mom = { at: string };
/** Every moment's word as a story frame (fallbacks spaced through the beat when an event is missing). */
export function moments(p: SceneProps, at: (name: string, fallback: number) => number, end: number): Record<string, number> {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  const out: Record<string, number> = {};
  ms.forEach((x, i) => { out[x.at] = at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)); });
  return out;
}

/** A figure from params.fig by name ("" when missing). */
export const figOf = (p: SceneProps, name: string): string => ((p.beat.params as { fig?: Record<string, string> }).fig ?? {})[name] ?? "";

/** The November gale's swell: long, steep seas from astern-quarter. */
export const WAVES = { amp: 0.26, length: 7, speed: 0.06, dir: Math.PI * 0.85 };

// ---------------------------------------------------------------- the ship

const N_COVERS = 14;
/** The x of hatch cover i along the deck (bow +x). */
export const coverX = (i: number) => -L * 0.33 + (i + 0.5) * (L * 0.68) / N_COVERS;
/** The cover that gives way (forward part of the deck). */
export const BROKEN = 10;
const CW = (L * 0.68) / N_COVERS * 0.72;

/** The pilothouse forward: a white block of three decks, its wheelhouse windows lit. */
const Pilothouse: React.FC = () => {
  const { paint } = useDLook();
  const white = paint("body", "#f1eee8"), dark = paint("dark", "#1b1e22");
  const lit = glow("#ffd59a", 0.9);
  const x0 = L * 0.37, len = L * 0.08, dh = L * 0.022;
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[x0 + len / 2 - i * 0.03, TOP + dh * (i + 0.5), 0]} material={white} castShadow receiveShadow>
          <boxGeometry args={[len - i * 0.08, dh * 0.98, BEAM * (i === 2 ? 0.95 : 0.8)]} />
        </mesh>
      ))}
      {Array.from({ length: 7 }, (_, k) => (
        <mesh key={k} position={[x0 + len - 0.1, TOP + dh * 2.55, (k - 3) * BEAM * 0.12]} material={k % 3 === 1 ? dark : lit}>
          <boxGeometry args={[0.012, dh * 0.42, BEAM * 0.09]} />
        </mesh>
      ))}
      {[0, 1].map((i) => [1, -1].map((s) => Array.from({ length: 4 }, (_, k) => (
        <mesh key={`${i}${s}${k}`} position={[x0 + 0.1 + k * 0.17, TOP + dh * (i + 0.55), s * BEAM * 0.4 + s * 0.006]} material={random(`ef-w${i}${s}${k}`) > 0.4 ? lit : dark}>
          <boxGeometry args={[0.08, dh * 0.34, 0.01]} />
        </mesh>
      ))))}
      <mesh position={[x0 + len * 0.4, TOP + dh * 3 + 0.3, 0]} material={paint("metal")} castShadow><cylinderGeometry args={[0.025, 0.035, 0.6, 8]} /></mesh>
      <mesh position={[x0 + len * 0.4, TOP + dh * 3 + 0.5, 0]} material={dark}><boxGeometry args={[0.05, 0.03, 0.42]} /></mesh>
    </group>
  );
};

/** The engine house aft with its funnel. */
const AftHouse: React.FC = () => {
  const { paint } = useDLook();
  const white = paint("body", "#f1eee8");
  const x0 = -L * 0.47, len = L * 0.11, dh = L * 0.022;
  return (
    <group>
      {[0, 1].map((i) => (
        <mesh key={i} position={[x0 + len / 2, TOP + dh * (i + 0.5), 0]} material={white} castShadow receiveShadow>
          <boxGeometry args={[len - i * 0.2, dh * 0.98, BEAM * 0.9]} />
        </mesh>
      ))}
      <group position={[x0 + len * 0.45, TOP + dh * 2 + 0.28, 0]} rotation-z={0.08}>
        <mesh scale={[1.5, 1, 1]} material={paint("accent", "#2a2c30")} castShadow><cylinderGeometry args={[0.16, 0.19, 0.56, 20]} /></mesh>
        <mesh position={[0, 0.12, 0]} scale={[1.5, 1, 1]} material={paint("accent", "#e0c06a")}><cylinderGeometry args={[0.165, 0.17, 0.1, 20]} /></mesh>
      </group>
    </group>
  );
};

/** One hatch cover on its coaming with clamps along both long edges. */
const Cover: React.FC<{ i: number; clamp: number; broke: number; t: number; pour: number; rise: number }> = ({ i, clamp, broke, t, pour, rise }) => {
  const { paint } = useDLook();
  const isB = i === BROKEN;
  const b = isB ? broke : 0;
  const coverMat = isB && b > 0.05 ? paint("accent", RED) : paint("accent", "#97a39c");
  const x = coverX(i);
  const w = BEAM * 0.66;
  const clampN = 5;
  return (
    <group position={[x, TOP, 0]}>
      {/* the coaming: a raised rim round the opening */}
      <mesh position={[0, isB ? 0.1 : 0.05, 0]} material={isB && b > 0.15 ? paint("accent", RED) : paint("dark", "#3a3f44")} castShadow receiveShadow><boxGeometry args={[CW * 1.12, isB ? 0.2 : 0.1, w * 1.08]} /></mesh>
      {b > 0.15 ? <mesh position={[0, 0.205, 0]} rotation-x={-Math.PI / 2} material={paint("dark", "#07090b")}><planeGeometry args={[CW, w]} /></mesh> : null}
      {isB && b > 0.15 && pour > 0 ? (
        <group>
          {/* the lake pouring over the far coaming into the hold, and the water inside rising toward the deck */}
          <mesh position={[0, 0.3, w * 0.42]} rotation-x={0.25}>
            <boxGeometry args={[CW * 0.95, 0.5, 0.05]} />
            <meshPhysicalMaterial color="#5aa0c8" transparent opacity={0.75} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.21 + 0.03 * rise, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[CW * 0.98, w * 0.98]} />
            <meshPhysicalMaterial color={BLUE} transparent opacity={0.6} roughness={0.1} />
          </mesh>
          {Array.from({ length: 8 }, (_, j) => {
            const ph = ((t + j * 5) % 24) / 24;
            return <mesh key={j} position={[(j - 3.5) * CW / 8, 0.42 - 0.2 * ph, w * 0.42 - 0.3 * ph]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.05, 10]} /><meshBasicMaterial color="#eef4f6" transparent opacity={1 - ph} /></mesh>;
          })}
        </group>
      ) : null}
      {/* the cover: buckles (bends in the middle) and drops into the hold */}
      <group position={[0, isB ? 0.24 : 0.12, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * w * 0.5]} rotation-x={-s * 0.35 * sm(b)}>
            <mesh position={[0, 0, -s * w * 0.25]} material={coverMat} castShadow receiveShadow>
              <boxGeometry args={[CW, 0.035, w * 0.52]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* clamps: small dogs that swing down onto the cover's edge */}
      {b < 0.15 ? [1, -1].map((s) => Array.from({ length: clampN }, (_, k) => {
        const kk = k01(clamp * (clampN + 2) - k - (s > 0 ? 0 : 0.5));
        return (
          <group key={`${s}${k}`} position={[(k - (clampN - 1) / 2) * CW / clampN, 0.11, s * w * 0.53]} rotation-x={s * (1.3 - 1.3 * kk)}>
            <mesh position={[0, 0.03, -s * 0.03]} material={paint("metal", kk > 0.95 ? "#d8dde2" : "#9aa3ad")}><boxGeometry args={[0.04, 0.03, 0.08]} /></mesh>
          </group>
        );
      })) : null}
      {/* a glint along the cover as it settles */}
      {clamp > 0 && clamp < 1 ? <mesh position={[0, 0.16, 0]} material={glow("#9fd0ff", 0.4 * Math.sin(Math.PI * clamp))}><boxGeometry args={[CW * 1.02, 0.005, w * 1.02]} /></mesh> : null}
      {t < 0 ? null : null}
    </group>
  );
};

/** A see-through hull with the holds inside, water filling them to `flood`. */
const XrayHull: React.FC<{ flood: number; t: number }> = ({ flood, t }) => {
  const depth = L * 0.12, bottom = TOP - depth;
  return (
    <group>
      <mesh position={[0, (TOP + bottom) / 2, 0]}>
        <boxGeometry args={[L * 0.94, depth, BEAM * 0.96]} />
        <meshPhysicalMaterial color="#cfe4ff" transparent opacity={0.22} roughness={0.2} depthWrite={false} />
      </mesh>
      {/* the hold bulkheads */}
      {[-0.33, -0.11, 0.11, 0.33].map((u) => (
        <mesh key={u} position={[L * u, (TOP + bottom) / 2, 0]}><boxGeometry args={[0.03, depth * 0.98, BEAM * 0.9]} /><meshStandardMaterial color="#e8e2d6" /></mesh>
      ))}
      {/* the ore in the holds: a dark ridge */}
      <mesh position={[0, bottom + depth * 0.22, 0]}><boxGeometry args={[L * 0.66, depth * 0.36, BEAM * 0.84]} /><meshStandardMaterial color="#5b3a2c" roughness={1} /></mesh>
      {/* the water: from the broken hatch forward first, then aft */}
      {[0.22, 0, -0.22].map((u, i) => {
        const f = k01(flood * 1.6 - i * 0.3);
        return f > 0.01 ? (
          <mesh key={u} position={[L * u, bottom + depth * 0.45 * f + 0.01 * Math.sin(t / 6 + i), 0]}>
            <boxGeometry args={[L * 0.21, depth * 0.9 * f, BEAM * 0.86]} />
            <meshPhysicalMaterial color={BLUE} transparent opacity={0.6} roughness={0.15} />
          </mesh>
        ) : null;
      })}
    </group>
  );
};

/** The Edmund Fitzgerald: bow +x, waterline y = 0, origin amidships. */
export const Laker: React.FC<{ clamp?: number; broke?: number; xray?: number; flood?: number; t?: number }> = ({ clamp = 1, broke = 0, xray = 0, flood = 0, t = 0 }) => (
  <group>
    <Ship hull="cargo" length={L} decks={1} funnels={1} seed="fitz"
      livery={{ hull: "#2b2d31", bottom: "#8f2c25", boot: "#121417", band: "#2b2d31", deck: "#596058", funnel: "#2a2c30", window: "#ffcf87" }}
      wrap={{
        hull: (el) => (xray > 0.5 ? <XrayHull flood={flood} t={t} /> : el),
        superstructure: () => <group><Pilothouse /><AftHouse /></group>,
        funnel: () => null,
        cargo: () => <group>{Array.from({ length: N_COVERS }, (_, i) => <Cover key={i} i={i} clamp={clamp} broke={broke} t={t} pour={flood > 0 ? 1 : 0} rise={flood} />)}</group>,
      }} />
  </group>
);

/** The ship riding the lake: floats on the swell, pitches, rolls, sinks by `sink`, bow down by `dip`. */
export const LakerAt: React.FC<{ t: number; x?: number; yaw?: number; sink?: number; dip?: number; clamp?: number; broke?: number; xray?: number; flood?: number; wake?: number }> = ({
  t, x = 0, yaw = 0, sink = 0, dip = 0, clamp = 1, broke = 0, xray = 0, flood = 0, wake = 1,
}) => {
  const y = oceanHeight(x, 0, t, WAVES) * 0.5 - sink;
  const [roll, pitch] = oceanTilt(x, 0, t, WAVES, 3);
  return (
    <group position={[x, y, 0]} rotation-y={yaw}>
      <group rotation-x={roll * 0.4} rotation-z={pitch * 0.4 - dip}>
        <Laker clamp={clamp} broke={broke} xray={xray} flood={flood} t={t} />
        {wake > 0.02 ? <Smoke frame={t} at={[-L * 0.44, TOP + 0.9, 0]} height={3} width={1.2} count={18} wind={[-1.4, 0.2, 0.3]} opacity={0.5 * wake} color="#2c3036" seed="ef-smoke" /> : null}
      </group>
      {Array.from({ length: 18 }, (_, i) => [1, -1].map((s) => (
        <mesh key={`${i}${s}`} position={[-L / 2 + (i + 0.5) * L / 18, 0.05, s * (BEAM / 2 + 0.06)]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[L / 16, 0.1 + 0.12 * random(`ef-ww${i}${s}`)]} />
          <meshBasicMaterial color="#dfe8ee" transparent opacity={wake * Math.max(0, 0.25 + 0.25 * Math.sin(t * 0.25 + i * 1.7 + s))} />
        </mesh>
      )))}
    </group>
  );
};

/** Green water over the deck: a sheet sweeping across from the near side (`k` 0..1), foam riding on it. */
export const GreenWater: React.FC<{ k: number; x0?: number; x1?: number; t: number }> = ({ k, x0 = -L * 0.3, x1 = L * 0.35, t }) => {
  if (k <= 0 || k >= 1) return null;
  const z = BEAM * 0.9 - BEAM * 1.8 * k;
  const o = Math.sin(Math.PI * k);
  return (
    <group position={[0, TOP + 0.12, 0]}>
      <mesh position={[(x0 + x1) / 2, 0.05 + 0.12 * o, z + 0.35]} scale={[1, 0.6 + 0.6 * o, 1]}>
        <boxGeometry args={[x1 - x0, 0.25, 0.7]} />
        <meshPhysicalMaterial color="#3f7f86" transparent opacity={0.7 * o} roughness={0.1} />
      </mesh>
      {Array.from({ length: 26 }, (_, i) => (
        <mesh key={i} position={[x0 + (i + 0.5) * (x1 - x0) / 26, 0.2 + 0.12 * o + 0.02 * Math.sin(t / 3 + i), z + 0.08 * Math.sin(i * 2.3)]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.06 + 0.03 * (i % 3), 12]} />
          <meshBasicMaterial color="#eef4f6" transparent opacity={0.75 * o} />
        </mesh>
      ))}
    </group>
  );
};

/** A big sea rising beside the hull (near side, -z): a ridge of water along x rising to `k` 0..1 and leaning over
 * toward the deck as `curl` 0..1, foam on its crest. */
export const Breaker: React.FC<{ k: number; curl?: number; x?: number; len?: number; t: number }> = ({ k, curl = 0, x = L * 0.15, len = L * 0.6, t }) => {
  if (k <= 0) return null;
  const y = -0.85 + 0.9 * k;
  return (
    <group position={[x, 0, BEAM * 0.5 + 0.75 - 0.55 * curl]} rotation-x={-0.45 * curl}>
      <mesh position={[0, y, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.55]}>
        <cylinderGeometry args={[0.8, 0.8, len, 28]} />
        <meshPhysicalMaterial color="#2c5562" roughness={0.3} transparent opacity={0.88} />
      </mesh>
      {Array.from({ length: 24 }, (_, i) => (
        <mesh key={i} position={[-len / 2 + (i + 0.5) * len / 24, y + 0.74 + 0.03 * Math.sin(t / 3 + i), 0.08 * Math.sin(i * 1.9)]} scale={[1.8, 0.3, 1.2]}>
          <sphereGeometry args={[0.07 + 0.03 * (i % 3), 10, 6]} />
          <meshStandardMaterial color="#eef4f6" roughness={0.6} transparent opacity={0.9 * k} />
        </mesh>
      ))}
    </group>
  );
};

/** A pale shoal under the water near the ship (`k` 0..1). */
export const Shoal: React.FC<{ k: number }> = ({ k }) => (k <= 0 ? null : (
  <mesh position={[3, -0.25, 5]} rotation-x={-Math.PI / 2} scale={[1.6, 0.6, 1]}>
    <circleGeometry args={[4, 32]} />
    <meshBasicMaterial color="#b9a77a" transparent opacity={0.45 * k} depthWrite={false} />
  </mesh>
));

/** The storm lake: water, a low ceiling and rain. */
export const Lake: React.FC<{ t: number; calm?: boolean }> = ({ t, calm = false }) => (
  <group>
    <Ocean frame={t} size={150} segments={180} color="#22353f" waves={WAVES} />
    <mesh position={[0, 14, 0]} rotation-x={Math.PI / 2}>
      <planeGeometry args={[220, 220]} />
      <meshStandardMaterial color="#1a1f26" side={2} />
    </mesh>
    <Rain frame={t} center={[2, 4, 0]} size={[26, 10, 22]} count={calm ? 600 : 1500} speed={0.7} wind={[-0.3, 0.05]} opacity={0.38} seed="ef-rain" />
  </group>
);

// ---------------------------------------------------------------- plates and the stage

/** A mono caption typing on (dark plate). */
export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string; hit?: number }> = ({ t, at, text, top, left = 60, size = 46, color = INK, border = BLUE, hit }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.05, color,
      background: PANEL, border: `3px solid ${border}`, padding: "6px 18px", borderRadius: 6, whiteSpace: "nowrap", transform: `scale(${1 + 0.12 * punch(t, hit)})`, transformOrigin: "left center" }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** A readout plate: a mono label and a big value. */
export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number; t?: number; hit?: number }> = ({ x, y, label, value, k, color = RED, size = 100, t = 0, hit }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.1 * punch(t, hit)})`, transformOrigin: "left center", background: PANEL,
      border: `4px solid ${color}`, borderRadius: 8, padding: "8px 26px", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>{label}</div>
      <div style={{ fontFamily: ANTON, fontSize: size, color, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

/** A rubber stamp landing with a squash at `at`. */
export const Stamp: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 80, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `7px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 22px", letterSpacing: 4, background: "rgba(12,12,14,0.9)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** The 3D stage on the storm lake: the honesty tag top-left and the beat's plates. */
export const LakeStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; flash?: number }> = ({ t, overlay, children, flash = 0 }) => (
  <DisasterStage look="storm" floor={false} dof={1} shadowBox={16} light={0.7} fog={{ color: "#1c232b", near: 18, far: 80 }}
    overlay={
      <DisasterLookProvider value={RECIPE}>
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <AbsoluteFill style={{ background: `rgba(220,230,255,${0.25 * flash})` }} />
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {overlay}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={0.34} color="#8fa0b4" />
    <directionalLight position={[-12, 16, -12]} intensity={1.1} color="#e6ecf4" castShadow />
    <hemisphereLight args={["#3a4a60", "#0c1014", 0.4]} />
    {children}
  </DisasterStage>
);

/** A slow orbit round each key's look point so the camera never holds still. */
export function orbit<K extends { f: number; pos: V3; look: V3 }>(keys: K[], rate = 0.003, dir = 1): K[] {
  return keys.map((k) => {
    const a = dir * rate * k.f;
    const dx = k.pos[0] - k.look[0], dz = k.pos[2] - k.look[2];
    const c = Math.cos(a), s = Math.sin(a);
    return { ...k, pos: [k.look[0] + dx * c - dz * s, k.pos[1] + 0.002 * k.f, k.look[2] + dx * s + dz * c] as V3 };
  });
}

export default Laker;
