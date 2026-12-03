// Boston's Big Dig, I-90 connector tunnel (10 Jul 2006; NTSB HWY06MH024): the shared world of the Short.
//   - Bore: the tunnel along x: road (two lanes, traffic toward -x), tiled walls with light strips, the concrete
//     roof slab at ROOF; the suspended ceiling of concrete panels at PANEL_Y over the road, each panel hung by steel
//     rods from bolts glued into the roof (amber rings of epoxy); the panels with i in FAIL are the ones that fall;
//   - Car: a small car with headlights and tail lights; `hazard` blinks;
//   - Slabs: the fallen panels across the lanes with rubble and dust;
//   - TunnelStage and the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterStage, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffb000", INK = "#f2f4f5", BLUE = "#6fb7ff", YEL = "#ffd84a", PANEL = "rgba(8,12,18,0.86)";
export const W = 1080, H = 1920;

export const HALF = 4.4, WALL_H = 6.1, ROOF = 6.1, PANEL_Y = 4.6, PANEL_T = 0.2, STEP = 2.4;
export const PANELS = Array.from({ length: 30 }, (_, i) => -16 + i); // panel indices; x = i * STEP
export const FAIL = [0, 1, 2];
export const ROD_Z = [-3, -1, 1, 3];
export const isFail = (i: number) => FAIL.includes(i);

export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
export const typed = (s: string, t: number, at: number, cps = 1.6) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

type Mom = { at: string };
export function moments(p: SceneProps, at: (name: string, fallback: number) => number, end: number): Record<string, number> {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  const out: Record<string, number> = {};
  ms.forEach((x, i) => { out[x.at] = at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)); });
  return out;
}
export const figOf = (p: SceneProps, name: string): string => ((p.beat.params as { fig?: Record<string, string> }).fig ?? {})[name] ?? "";

export type BoreState = {
  /** 0..1 how far the failing bolts have slid out (staggered) */
  pull: number;
  /** 0..1 the failing panels tilting down at one end */
  tilt: number;
  /** 0..1 the failing panels falling to the road */
  fall: number;
  /** the slabs already lying on the road (after the fall) */
  fallen: boolean;
  /** glow on the glue rings of the failing bolts */
  glue: number;
  /** amber outline on panel 1 */
  mark: number;
  t: number;
};

/** The tunnel bore: road, walls with light strips, roof, and the suspended ceiling. */
export const Bore: React.FC<BoreState> = ({ pull, tilt, fall, fallen, glue, mark, t }) => (
  <group>
    {/* road and lane marks */}
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow><planeGeometry args={[120, HALF * 2]} /><meshStandardMaterial color="#26282c" roughness={0.85} /></mesh>
    {Array.from({ length: 40 }, (_, i) => (
      <mesh key={`d${i}`} rotation-x={-Math.PI / 2} position={[-50 + i * 3, 0.01, 0]}><planeGeometry args={[1.4, 0.12]} /><meshBasicMaterial color="#d9d4c0" /></mesh>
    ))}
    {[1, -1].map((s) => (
      <mesh key={`e${s}`} rotation-x={-Math.PI / 2} position={[0, 0.01, s * (HALF - 0.5)]}><planeGeometry args={[120, 0.12]} /><meshBasicMaterial color="#e8c64a" /></mesh>
    ))}
    {/* walls: tiled, with a curb and a light strip */}
    {[1, -1].map((s) => (
      <group key={`w${s}`}>
        <mesh position={[0, WALL_H / 2, s * (HALF + 0.1)]} receiveShadow><boxGeometry args={[120, WALL_H, 0.2]} /><meshStandardMaterial color="#c9ccc4" roughness={0.6} /></mesh>
        {Array.from({ length: 60 }, (_, i) => (
          <mesh key={i} position={[-60 + i * 2, 2.2, s * HALF]}><boxGeometry args={[0.04, 4.0, 0.02]} /><meshStandardMaterial color="#9ea29a" /></mesh>
        ))}
        <mesh position={[0, 0.3, s * (HALF - 0.25)]}><boxGeometry args={[120, 0.6, 0.5]} /><meshStandardMaterial color="#8d8f89" roughness={0.9} /></mesh>
        <mesh position={[0, 4.05, s * (HALF - 0.02)]}><boxGeometry args={[120, 0.14, 0.06]} /><meshStandardMaterial color="#fff2d0" emissive="#ffe2a6" emissiveIntensity={2.2} /></mesh>
      </group>
    ))}
    {/* the concrete roof slab */}
    <mesh position={[0, ROOF + 0.3, 0]} receiveShadow><boxGeometry args={[120, 0.6, HALF * 2 + 0.6]} /><meshStandardMaterial color="#7d7f7c" roughness={0.95} /></mesh>
    {/* the suspended ceiling, rods and glued bolts */}
    {PANELS.map((i) => {
      const x = i * STEP, f = isFail(i);
      const order = f ? FAIL.indexOf(i) : 0;
      const myPull = f ? k01(pull * 1.4 - order * 0.2) : 0;
      const drop = f ? 0.35 * myPull : 0;
      const myTilt = f ? tilt * (0.5 + 0.25 * order) : 0;
      const fy = f ? fall : 0;
      const panelY = PANEL_Y - drop - (PANEL_Y - 0.35 - order * 0.12) * fy;
      if (f && fallen) return null;
      return (
        <group key={i}>
          <group position={[x, panelY, 0]} rotation={[myTilt * (order % 2 ? 1 : -1) * 0.5, 0, myTilt * 0.6]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[STEP - 0.04, PANEL_T, HALF * 2 - 0.2]} />
              <meshStandardMaterial color={i === 1 && mark > 0 ? "#c98a30" : "#5f5e59"} roughness={0.9} emissive={i === 1 && mark > 0 ? "#ff9a20" : "#000000"} emissiveIntensity={0.25 * mark} />
            </mesh>
            <mesh position={[0, -PANEL_T / 2 - 0.005, 0]} rotation-x={Math.PI / 2}><planeGeometry args={[STEP - 0.16, HALF * 2 - 0.3]} /><meshStandardMaterial color={i === 1 && mark > 0 ? "#e8c98e" : "#cfcabd"} roughness={0.8} /></mesh>
          </group>
          {ROD_Z.map((z, j) => {
            const bd = f ? 0.6 * k01(myPull * 1.3 - j * 0.08) : 0;
            const top = ROOF - bd;
            const rodLen = Math.max(0.05, top - (panelY + PANEL_T / 2));
            if (f && fy > 0.3) return null;
            return (
              <group key={j}>
                <mesh position={[x, panelY + PANEL_T / 2 + rodLen / 2, z]}><cylinderGeometry args={[0.035, 0.035, rodLen, 8]} /><meshStandardMaterial color="#8f969c" metalness={0.8} roughness={0.35} /></mesh>
                <mesh position={[x, top - 0.08, z]}><cylinderGeometry args={[0.06, 0.06, 0.18, 10]} /><meshStandardMaterial color="#a4abb1" metalness={0.8} roughness={0.3} /></mesh>
                <mesh position={[x, ROOF - 0.005, z]} rotation-x={Math.PI / 2}>
                  <ringGeometry args={[0.07, 0.16, 20]} />
                  <meshStandardMaterial color="#d99a2b" emissive="#ffa020" emissiveIntensity={f ? 0.4 + 1.6 * glue : 0.25} side={2} />
                </mesh>
              </group>
            );
          })}
        </group>
      );
    })}
  </group>
);

/** The fallen panels across the lanes, broken, with rubble; `dust` 0..1 hangs in the air. */
export const Slabs: React.FC<{ dust: number; t: number }> = ({ dust, t }) => (
  <group>
    {FAIL.map((i, n) => (
      <group key={i}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[i * STEP + 0.2 * s, 0.14 + 0.1 * n + (s > 0 ? 0.08 : 0), s * 2.1]} rotation={[0.08 * s, 0.1 * (n - 1), 0.06 * s * (n + 1)]} castShadow receiveShadow>
            <boxGeometry args={[STEP - 0.1, PANEL_T, HALF - 0.3]} />
            <meshStandardMaterial color="#aeada6" roughness={0.95} />
          </mesh>
        ))}
      </group>
    ))}
    {Array.from({ length: 50 }, (_, i) => (
      <mesh key={`r${i}`} position={[-1.5 + random(`bd-x${i}`) * 7.5, 0.08, (random(`bd-z${i}`) - 0.5) * 7.6]} rotation={[random(`bd-a${i}`) * 3, random(`bd-b${i}`) * 3, 0]} castShadow>
        <dodecahedronGeometry args={[0.08 + 0.12 * random(`bd-s${i}`), 0]} />
        <meshStandardMaterial color="#9c9b95" roughness={1} flatShading />
      </mesh>
    ))}
    {dust > 0.01 ? Array.from({ length: 40 }, (_, i) => (
      <mesh key={`u${i}`} position={[-2 + random(`bu-x${i}`) * 9, 0.6 + random(`bu-y${i}`) * 3 + 0.004 * t, (random(`bu-z${i}`) - 0.5) * 7]}>
        <sphereGeometry args={[0.5 + random(`bu-s${i}`) * 0.7, 10, 8]} />
        <meshStandardMaterial color="#b8b2a6" transparent opacity={0.12 * dust} depthWrite={false} />
      </mesh>
    )) : null}
  </group>
);

/** A small car, nose toward -x (driving toward the camera), headlights on; `hazard` blinks amber. */
export const Car: React.FC<{ p: V3; color: string; hazard?: boolean; t: number }> = ({ p, color, hazard = false, t }) => {
  const blink = hazard && Math.floor(t / 7) % 2 === 0;
  return (
    <group position={p}>
      <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[3.8, 0.6, 1.7]} /><meshStandardMaterial color={color} roughness={0.35} metalness={0.5} /></mesh>
      <mesh position={[0.25, 0.95, 0]} castShadow><boxGeometry args={[2.0, 0.5, 1.5]} /><meshStandardMaterial color="#1d2430" roughness={0.1} metalness={0.6} transparent opacity={0.8} /></mesh>
      {[-0.38, 0.38].map((z) => <mesh key={`h${z}`} position={[0.35, 1.0, z]}><sphereGeometry args={[0.15, 10, 8]} /><meshStandardMaterial color="#c9a888" roughness={0.9} /></mesh>)}
      {[-1.3, 1.3].map((x) => [-0.8, 0.8].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.3, z]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.3, 0.3, 0.2, 14]} /><meshStandardMaterial color="#111" roughness={0.9} /></mesh>
      )))}
      {[-0.55, 0.55].map((z) => (
        <group key={z}>
          <mesh position={[-1.91, 0.55, z]}><boxGeometry args={[0.04, 0.16, 0.36]} /><meshStandardMaterial color="#fff" emissive="#fff6dd" emissiveIntensity={3.5} /></mesh>
          <mesh position={[1.91, 0.55, z]}><boxGeometry args={[0.04, 0.14, 0.34]} /><meshStandardMaterial color="#ff2a1a" emissive="#ff2a1a" emissiveIntensity={2.4} /></mesh>
          <mesh position={[-1.9, 0.72, z * 1.4]}><boxGeometry args={[0.05, 0.1, 0.12]} /><meshStandardMaterial color={blink ? "#ffb020" : "#5a4010"} emissive={blink ? "#ffa010" : "#000"} emissiveIntensity={blink ? 4 : 0} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** Traffic toward -x in two lanes; `stop` holds them still (x frozen at that frame). */
export const Traffic: React.FC<{ t: number; stopAt?: number; skipNear?: boolean }> = ({ t, stopAt, skipNear = false }) => {
  const f = stopAt === undefined ? t : Math.min(t, stopAt);
  const cols = ["#8a1c1c", "#d9d9d9", "#1f3f7a", "#3a3a3a", "#6b6f2a", "#a8a8a8"];
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const lane = i % 2 ? 2 : -2;
        let x = 40 - ((i * 13 + f * 0.25) % 80);
        if (stopAt !== undefined) x = 10 + i * 6;
        if (skipNear && x < 9 && x > -6) return null;
        return <Car key={i} p={[x, 0, lane]} color={cols[i] ?? "#888"} hazard={stopAt !== undefined} t={t} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- plates and the stage

export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string }> = ({ t, at, text, top, left = 60, size = 48, color = INK, border = AMBER }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.05, color,
      background: PANEL, border: `3px solid ${border}`, padding: "6px 18px", borderRadius: 6, whiteSpace: "nowrap" }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number }> = ({ x, y, label, value, k, color = RED, size = 120 }) => {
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

/** The 3D stage: the tunnel at night under sodium-white light, the honesty tag first, then the beat's plates. */
export const TunnelStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; dark?: number; alarm?: number }> = ({ t, overlay, children, dark = 0, alarm = 0 }) => {
  const flash = alarm > 0 ? (Math.floor(t / 6) % 2 === 0 ? 1 : 0) : 0;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.7} shadowBox={16} light={0.9} fog={{ color: "#0d1218", near: 22, far: 70 }}
      overlay={
        <DisasterLookProvider value="night-grid">
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            <HonestyTag t={t} tag="reconstruction" at={-60} />
            {overlay}
            {dark > 0 ? <AbsoluteFill style={{ background: "#000", opacity: dark }} /> : null}
          </AbsoluteFill>
        </DisasterLookProvider>
      }>
      <ambientLight intensity={0.45} color="#ffe9c8" />
      <directionalLight position={[-6, 5.8, 2]} intensity={0.9} color="#ffe6bd" castShadow />
      <hemisphereLight args={["#ffe3b0", "#20242a", 0.45]} />
      {[-20, -10, 0, 10, 20].map((x) => <pointLight key={x} position={[x, 3.9, 0]} intensity={14} distance={14} decay={1.6} color="#ffdca0" />)}
      {alarm > 0 ? <pointLight position={[14, 2.2, 0]} intensity={30 * flash} distance={22} color={Math.floor(t / 12) % 2 ? "#ff2a2a" : "#2a6aff"} /> : null}
      {children}
    </DisasterStage>
  );
};

/** A slow orbit round each key's look point so the camera never holds still. */
export function orbit<K extends { f: number; pos: V3; look: V3 }>(keys: K[], rate = 0.003, dir = 1): K[] {
  return keys.map((k) => {
    const a = dir * rate * k.f;
    const dx = k.pos[0] - k.look[0], dz = k.pos[2] - k.look[2];
    const c = Math.cos(a), s = Math.sin(a);
    return { ...k, pos: [k.look[0] + dx * c - dz * s, k.pos[1] + 0.002 * k.f, k.look[2] + dx * s + dz * c] as V3 };
  });
}

export default Bore;
