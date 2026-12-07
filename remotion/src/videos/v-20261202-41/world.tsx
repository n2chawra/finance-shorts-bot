// El Faro (1 October 2015, NTSB): the shared world of the Short.
//   - ElFaro: the kit's cargo hull with El Faro's layout: the deck house and bridge forward, containers on the
//     main deck aft of it, the funnel aft; `list` heels it (radians, + = to port, away from the camera side),
//     `marker` pulses an amber mark on the hull side over the hidden hatch into the hold;
//   - Sea: the storm ocean, the hurricane's dark wall ahead (+x) with lightning, rain, a low cloud ceiling;
//   - StormStage: the 3D stage in the storm look with the honesty tag and the beat's plates;
//   - Chip / Readout / Screen: the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterStage, glow, oceanHeight, oceanTilt, Ocean, Rain, Ship, Smoke, useDLook, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export const RECIPE = "cross-section" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffb000", INK = "#f2f4f5", BLUE = "#1f6fd1", PANEL = "rgba(8,12,18,0.86)";
export const W = 1080, H = 1920;
export const L = 8;

export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
export const ramp = (t: number, at: number, len = 12) => sm((t - at) / len);
export const typed = (s: string, t: number, at: number, cps = 1.6) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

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

/** Storm waves: long, steep swell from ahead. */
export const WAVES = { amp: 0.2, length: 6, speed: 0.06, dir: Math.PI };

/** Lightning: a flash at the listed frames, plus a seeded flash now and then; 0..1. */
export function flash(t: number, at: number[] = []): number {
  let k = 0;
  for (const a of at) if (t >= a && t < a + 10) k = Math.max(k, (1 - (t - a) / 10) * (Math.floor(t - a) % 3 === 2 ? 0.4 : 1));
  const slot = Math.floor(t / 45);
  if (random(`elf-bolt-${slot}`) > 0.55) {
    const s = slot * 45 + Math.floor(random(`elf-at-${slot}`) * 30);
    if (t >= s && t < s + 7) k = Math.max(k, 0.6 * (1 - (t - s) / 7));
  }
  return k;
}

// ---------------------------------------------------------------- the ship

/** El Faro's forward deck house: four decks of cabins with a full-width bridge on top, its windows lit. */
const House: React.FC<{ B: number; top: number }> = ({ B, top }) => {
  const { paint } = useDLook();
  const white = paint("body", "#eef0f1"), trim = paint("trim", "#c9ced4"), dark = paint("dark", "#1b1e22");
  const x0 = L * 0.22, len = L * 0.13, dh = L * 0.024;
  const lit = glow("#ffd59a", 0.9);
  return (
    <group>
      {[0, 1, 2, 3].map((i) => (
        <group key={i}>
          <mesh position={[x0 + len / 2, top + dh * (i + 0.5), 0]} material={white} castShadow receiveShadow>
            <boxGeometry args={[len - i * 0.04, dh * 0.98, B * (i === 3 ? 1.0 : 0.86)]} />
          </mesh>
          <mesh position={[x0 + len / 2, top + dh * (i + 1), 0]} material={trim}><boxGeometry args={[len - i * 0.04 + 0.03, 0.02, B * (i === 3 ? 1.02 : 0.88)]} /></mesh>
          {/* window rows down both sides */}
          {Array.from({ length: 7 }, (_, k) => [1, -1].map((s) => (
            <mesh key={`${k}${s}`} position={[x0 + 0.08 + k * (len - 0.16) / 6, top + dh * (i + 0.55), s * (B * (i === 3 ? 0.5 : 0.43) + 0.006)]}
              material={random(`elf-w${i}${k}${s}`) > 0.35 ? lit : dark}>
              <boxGeometry args={[0.07, dh * 0.34, 0.01]} />
            </mesh>
          )))}
        </group>
      ))}
      {/* the bridge front: a band of glass facing forward */}
      {Array.from({ length: 9 }, (_, k) => (
        <mesh key={`b${k}`} position={[x0 + len - 0.06, top + dh * 3.55, (k - 4) * B * 0.1]} material={k % 3 === 1 ? dark : lit}>
          <boxGeometry args={[0.01, dh * 0.4, B * 0.08]} />
        </mesh>
      ))}
      {/* mast and radar */}
      <mesh position={[x0 + len * 0.4, top + dh * 4 + 0.32, 0]} material={paint("metal")} castShadow><cylinderGeometry args={[0.025, 0.035, 0.64, 8]} /></mesh>
      <mesh position={[x0 + len * 0.4, top + dh * 4 + 0.5, 0]} material={dark}><boxGeometry args={[0.05, 0.03, 0.4]} /></mesh>
      <mesh position={[x0 + len * 0.4, top + dh * 4 + 0.66, 0]} material={glow("#ff4a3a", 0.9)}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
    </group>
  );
};

/** Containers on the main deck, aft of the house: seeded colours, two to three high. */
const Boxes: React.FC<{ B: number; top: number }> = ({ B, top }) => {
  const { paint } = useDLook();
  const cols = ["#b23a2e", "#2e6fb5", "#c99a2e", "#1f7a63", "#6b4a8a", "#8c8f93", "#c85a20"];
  const out: { p: V3; c: string }[] = [];
  for (let b = 0; b < 11; b++) for (let r = 0; r < 4; r++) {
    const h = 2 + Math.floor(random(`elf-h${b}${r}`) * 2);
    for (let k = 0; k < h; k++) out.push({ p: [-L * 0.37 + b * L * 0.05, top + L * 0.012 + k * L * 0.021, (r - 1.5) * B * 0.23], c: cols[Math.floor(random(`elf-c${out.length}`) * cols.length)]! });
  }
  return (
    <group>
      {out.map((c, i) => (
        <mesh key={i} position={c.p} material={paint("accent", c.c)} castShadow receiveShadow>
          <boxGeometry args={[L * 0.047, L * 0.02, B * 0.22]} />
        </mesh>
      ))}
    </group>
  );
};

export const BEAM = L * 0.14, TOP = L * 0.06;

/** El Faro: bow +x, waterline y = 0, origin amidships. */
export const ElFaro: React.FC<{ marker?: number; t?: number }> = ({ marker = 0, t = 0 }) => (
  <group>
    <Ship hull="cargo" length={L} decks={1} funnels={1} seed="elfaro"
      livery={{ hull: "#1d2a3a", bottom: "#8f2c25", boot: "#121417", band: "#a8322d", deck: "#6d7378", funnel: "#d8dbde", window: "#ffcf87" }}
      wrap={{ superstructure: () => <House B={BEAM} top={TOP} />, cargo: () => <Boxes B={BEAM} top={TOP} /> }} />
    {/* the amber mark on the starboard side over the hidden hatch into the hold */}
    {marker > 0 ? (
      <mesh position={[-L * 0.05, TOP * 0.45, -BEAM / 2 - 0.02]}>
        <boxGeometry args={[0.36, 0.2, 0.02]} />
        <meshBasicMaterial color={AMBER} transparent opacity={marker * (0.55 + 0.45 * Math.sin(t / 4))} />
      </mesh>
    ) : null}
  </group>
);

/** The ship riding the storm sea: floats on the swell, pitches, heels by `list`, sinks by `sink`. */
export const ShipAt: React.FC<{ t: number; x?: number; yaw?: number; list?: number; sink?: number; marker?: number; smoke?: number; wake?: number }> = ({
  t, x = 0, yaw = 0, list = 0, sink = 0, marker = 0, smoke = 1, wake = 1,
}) => {
  const y = oceanHeight(x, 0, t, WAVES) * 0.6 - sink;
  const [roll, pitch] = oceanTilt(x, 0, t, WAVES, 2.5);
  return (
    <group position={[x, y, 0]} rotation-y={yaw}>
      <group rotation-x={roll * 0.5 + list} rotation-z={pitch * 0.6}>
        <ElFaro marker={marker} t={t} />
        {smoke > 0.02 ? <Smoke frame={t} at={[-L * 0.45, TOP + 0.7, 0]} height={3} width={1.2} count={20} wind={[-1.4, 0.2, 0.3]} opacity={0.55 * smoke} color="#2c3036" seed="elf-smoke" /> : null}
      </group>
      {/* white water along the hull and the propeller's wake astern */}
      {Array.from({ length: 16 }, (_, i) => [1, -1].map((s) => (
        <mesh key={`${i}${s}`} position={[-L / 2 + (i + 0.5) * L / 16, 0.05, s * (BEAM / 2 + 0.06)]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[L / 14, 0.1 + 0.12 * random(`elf-ww${i}${s}`)]} />
          <meshBasicMaterial color="#dfe8ee" transparent opacity={Math.max(0, 0.25 + 0.25 * Math.sin(t * 0.25 + i * 1.7 + s))} />
        </mesh>
      )))}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={`wk${i}`} position={[-L / 2 - 0.4 - i * 0.7, 0.04, 0.12 * Math.sin(i + t * 0.05)]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.7, 0.35 + i * 0.06]} />
          <meshBasicMaterial color="#e6eef2" transparent opacity={wake * Math.max(0, 0.42 - i * 0.04)} />
        </mesh>
      ))}
    </group>
  );
};

/** A course line on the water from the bow toward the storm, drawing on with `k`. */
export const CourseLine: React.FC<{ k: number; t: number }> = ({ k, t }) => k <= 0 ? null : (
  <group>
    {Array.from({ length: 24 }, (_, i) => i / 24 < k ? (
      <mesh key={i} position={[L / 2 + 1 + i * 1.6, 0.25, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.0, 0.16]} />
        <meshBasicMaterial color={AMBER} transparent opacity={0.5 + 0.4 * Math.sin(t / 5 - i * 0.6)} />
      </mesh>
    ) : null)}
  </group>
);

/** The hurricane's wall ahead (+x): a bank of dark cloud masses lit from inside by lightning, and its rain. */
export const StormWall: React.FC<{ t: number; bolt: number }> = ({ t, bolt }) => (
  <group>
    {Array.from({ length: 16 }, (_, i) => {
      const z = -48 + i * 6.4 + 2 * random(`elf-sz${i}`), y = 3 + 7 * random(`elf-sy${i}`), r = 7 + 5 * random(`elf-sr${i}`);
      return (
        <mesh key={i} position={[42 + 6 * random(`elf-sx${i}`) + 0.01 * t, y, z]} scale={[1, 0.8, 1.2]}>
          <sphereGeometry args={[r, 18, 12]} />
          <meshStandardMaterial color="#232a33" roughness={1} emissive="#a9c2ff" emissiveIntensity={bolt * (0.35 + 0.5 * random(`elf-se${i}`))} />
        </mesh>
      );
    })}
    {/* the lightning bolt itself, a jagged white line inside the wall */}
    {bolt > 0.3 ? Array.from({ length: 6 }, (_, i) => (
      <mesh key={`b${i}`} position={[38, 12 - i * 2, 6 + 1.4 * Math.sin(i * 2.1)]} rotation-x={0.5 * Math.sin(i * 3.1)}>
        <boxGeometry args={[0.12, 2.3, 0.12]} />
        <meshBasicMaterial color="#f4f7ff" transparent opacity={bolt} />
      </mesh>
    )) : null}
  </group>
);

/** The storm sea: ocean, the hurricane wall, a low ceiling, rain. */
export const Sea: React.FC<{ t: number; bolt: number; dawn?: boolean }> = ({ t, bolt, dawn = false }) => (
  <group>
    <Ocean frame={t} size={140} segments={180} color={dawn ? "#3f5260" : "#1e2f3b"} waves={WAVES} />
    {dawn ? null : <StormWall t={t} bolt={bolt} />}
    {/* the ceiling: a dark cloud sheet low overhead */}
    <mesh position={[0, 16, 0]} rotation-x={Math.PI / 2}>
      <planeGeometry args={[220, 220]} />
      <meshStandardMaterial color={dawn ? "#5d6a74" : "#1a2028"} side={2} emissive="#a9c2ff" emissiveIntensity={bolt * 0.25} />
    </mesh>
    <Rain frame={t} center={[2, 4, 0]} size={[26, 10, 22]} count={dawn ? 500 : 1600} speed={0.7} wind={[-0.25, 0.05]} opacity={dawn ? 0.2 : 0.42} />
    <pointLight position={[36, 10, 6]} intensity={bolt * 260} distance={90} color="#cfdcff" />
  </group>
);

// ---------------------------------------------------------------- plates and the stage

/** A mono caption typing on (dark plate). */
export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string }> = ({ t, at, text, top, left = 60, size = 46, color = INK, border = AMBER }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.05, color,
      background: PANEL, border: `3px solid ${border}`, padding: "6px 18px", borderRadius: 6, whiteSpace: "nowrap" }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** A readout plate: a mono label and a big value. */
export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number }> = ({ x, y, label, value, k, color = RED, size = 110 }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: PANEL,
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
      fontFamily: ANTON, fontSize: size, padding: "0 22px", letterSpacing: 4, background: "rgba(8,12,18,0.88)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** The bridge's weather screen: a monitor with the storm's spiral and the ship's dot. `lag` 0..1 slides the
 * spiral the screen shows back from where the storm really is (the real one drawn dashed in red). */
export const Screen: React.FC<{ t: number; k: number; lag?: number; x?: number; y?: number }> = ({ t, k, lag = 0, x = 120, y = 520 }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 1.5);
  const spiral = (cx: number, cy: number, color: string, dash?: string) => (
    <g transform={`rotate(${-t * 2} ${cx} ${cy})`}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${cx} ${cy} q ${40} ${-60 + i * 4} ${110} ${-30} q ${60} ${30} ${40} ${110}`} transform={`rotate(${i * 120} ${cx} ${cy})`} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeDasharray={dash} opacity={0.9} />
      ))}
      <circle cx={cx} cy={cy} r={18} fill={color} />
    </g>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, transformOrigin: "50% 50%" }}>
      <div style={{ width: 760, height: 520, background: "#0b1a26", border: "16px solid #2b2f35", borderRadius: 18, boxShadow: "0 18px 60px rgba(0,0,0,0.6)", overflow: "hidden", position: "relative" }}>
        <svg width={728} height={488} viewBox="0 0 728 488" style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={0} width={728} height={488} fill="#10273a" />
          {Array.from({ length: 8 }, (_, i) => <line key={`g${i}`} x1={i * 100} y1={0} x2={i * 100} y2={488} stroke="rgba(120,170,220,0.15)" strokeWidth={2} />)}
          {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 100} x2={728} y2={i * 100} stroke="rgba(120,170,220,0.15)" strokeWidth={2} />)}
          <path d="M 0 420 Q 120 380 220 430 L 260 488 L 0 488 Z" fill="#2c4a3a" />
          <path d="M 560 360 q 40 -20 90 10 q 30 30 -10 50 q -50 10 -80 -60 Z" fill="#2c4a3a" />
          {spiral(470 - 130 * lag, 220 - 30 * lag, "#ff6b4a")}
          {lag > 0 ? spiral(470, 220, RED, "6 18") : null}
          <line x1={150} y1={300} x2={150 + 260 * Math.min(1, k)} y2={300 - 70 * Math.min(1, k)} stroke={AMBER} strokeWidth={6} strokeDasharray="16 12" />
          <circle cx={150} cy={300} r={14} fill="#ffffff" />
        </svg>
      </div>
      <div style={{ marginTop: 10, textAlign: "center" }}><span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK, background: PANEL, padding: "6px 18px" }}>BRIDGE · WEATHER</span></div>
    </div>
  );
};

/** The 3D stage in the storm: the honesty tag top-left and the beat's plates. */
export const StormStage: React.FC<{ t: number; bolt: number; overlay?: React.ReactNode; children: React.ReactNode; dawn?: boolean }> = ({ t, bolt, overlay, children, dawn = false }) => (
  <DisasterStage look="storm" floor={false} dof={1} shadowBox={14} light={dawn ? 0.9 : 0.7} fog={{ color: dawn ? "#56626c" : "#1c232b", near: 18, far: 80 }}
    overlay={
      <DisasterLookProvider value="night-grid">
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <AbsoluteFill style={{ background: `rgba(220,230,255,${0.18 * bolt})` }} />
          <HonestyTag t={t} tag="reconstruction" at={0} />
          {overlay}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={dawn ? 0.5 : 0.32} color="#8fa0b4" />
    <directionalLight position={[-14, 18, -10]} intensity={dawn ? 1.2 : 0.8} color="#cbd8ea" castShadow />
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
    return { ...k, pos: [k.look[0] + dx * c - dz * s, k.pos[1] + 0.003 * k.f, k.look[2] + dx * s + dz * c] as V3 };
  });
}

export default ElFaro;
