// Dreamworld, Thunder River Rapids (25 Oct 2016; Queensland coroner, via Clayton Utz): the shared world.
//   - Channel: a concrete water channel along x (z = ±CH_W/2), its floor at FLOOR, rocky banks either side;
//   - Water: the pumped water at `level` (NORMAL, drained to LOW when the pump stops), ripples drifting downstream (+x);
//   - Conveyor: from the channel floor at CONV_X0 up to the unload station at CONV_X1, slats running up, two bare
//     steel rails under it that the water normally covers at the foot;
//   - Raft: a round six-seat raft (rubber ring, fibreglass deck, seats round a centre post); `riders` seats small
//     clay figures without faces; `tilt` and `pitch` when it jams;
//   - PumpHouse: the blue pump, its pipe into the channel and its warning lamp; Station: the unload platform;
//   - RideStage and the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterStage, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffb000", INK = "#f2f4f5", BLUE = "#6fb7ff", YEL = "#ffd84a", PANEL = "rgba(8,14,30,0.86)";
export const W = 1080, H = 1920;

export const CH_W = 4.4, FLOOR = -0.95, BANK = 0.45;
export const NORMAL = 0.05, LOW = -0.62;
export const CONV_X0 = -1.6, CONV_X1 = 7.2, CONV_Y1 = 1.55;
export const CONV_A = Math.atan2(CONV_Y1 - FLOOR, CONV_X1 - CONV_X0);
/** The conveyor's top surface height at x. */
export const convY = (x: number) => FLOOR + 0.18 + (Math.max(CONV_X0, Math.min(CONV_X1, x)) - CONV_X0) * Math.tan(CONV_A);
export const STUCK: V3 = [-0.7, 0, 0];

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

// ---------------------------------------------------------------- the park

const Palm: React.FC<{ p: V3; s: number; lean: number; t: number }> = ({ p, s, lean, t }) => (
  <group position={p} scale={s} rotation-z={lean}>
    {Array.from({ length: 6 }, (_, i) => (
      <mesh key={i} position={[0.02 * i * i * 0.1, 0.35 + i * 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.11 - i * 0.008, 0.13 - i * 0.008, 0.62, 7]} />
        <meshStandardMaterial color={i % 2 ? "#7a6248" : "#6b553e"} roughness={1} />
      </mesh>
    ))}
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2, sway = 0.06 * Math.sin(t / 25 + i);
      return (
        <group key={`l${i}`} position={[0, 3.8, 0]} rotation-y={a}>
          <mesh position={[0.75, -0.15, 0]} rotation-z={-0.45 + sway} castShadow scale={[1.6, 0.05, 0.38]}>
            <sphereGeometry args={[0.55, 10, 6]} />
            <meshStandardMaterial color={i % 2 ? "#3f7a3a" : "#4d8c3f"} roughness={0.9} />
          </mesh>
        </group>
      );
    })}
  </group>
);

const Rock: React.FC<{ p: V3; s: number; seed: string }> = ({ p, s, seed }) => (
  <mesh position={p} scale={[s * (1 + 0.5 * random(`${seed}a`)), s * (0.6 + 0.4 * random(`${seed}b`)), s]} rotation-y={random(`${seed}c`) * 6} castShadow receiveShadow>
    <dodecahedronGeometry args={[1, 0]} />
    <meshStandardMaterial color={random(`${seed}d`) > 0.5 ? "#8b7d6b" : "#a08f78"} roughness={0.95} flatShading />
  </mesh>
);

/** The ground, the concrete channel along x, rocks and palms on its banks. */
export const Channel: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {/* banks either side of the channel */}
    {[1, -1].map((s) => (
      <mesh key={s} position={[-6, (BANK - 3) / 2, s * (CH_W / 2 + 30)]} receiveShadow>
        <boxGeometry args={[90, 3 + BANK, 60]} />
        <meshStandardMaterial color="#5f8a4a" roughness={1} />
      </mesh>
    ))}
    {/* channel floor and walls (painted concrete) */}
    <mesh position={[-14, FLOOR - 0.05, 0]} receiveShadow><boxGeometry args={[60, 0.1, CH_W]} /><meshStandardMaterial color="#6f8a92" roughness={0.9} /></mesh>
    {[1, -1].map((s) => (
      <mesh key={`w${s}`} position={[-14, (FLOOR + BANK) / 2, s * (CH_W / 2 + 0.1)]} receiveShadow castShadow>
        <boxGeometry args={[60, BANK - FLOOR, 0.2]} />
        <meshStandardMaterial color="#9aa4a2" roughness={0.85} />
      </mesh>
    ))}
    {/* a paved path along the far bank */}
    <mesh rotation-x={-Math.PI / 2} position={[-10, BANK + 0.01, -CH_W / 2 - 2.2]} receiveShadow><planeGeometry args={[50, 1.6]} /><meshStandardMaterial color="#c9b89a" roughness={1} /></mesh>
    {/* rocks along both edges */}
    {Array.from({ length: 46 }, (_, i) => {
      const s = i % 2 ? 1 : -1;
      const x = -38 + (i / 46) * 36 + random(`dr-x${i}`) * 0.8;
      return <Rock key={`r${i}`} p={[x, BANK + 0.05, s * (CH_W / 2 + 0.5 + random(`dr-z${i}`) * 0.9)]} s={0.35 + 0.35 * random(`dr-s${i}`)} seed={`dr${i}`} />;
    })}
    {/* palms */}
    {Array.from({ length: 22 }, (_, i) => {
      const s = random(`dp-s${i}`) > 0.45 ? 1 : -1;
      const x = -36 + random(`dp-x${i}`) * 44;
      const z = s * (CH_W / 2 + 2.6 + random(`dp-z${i}`) * 9);
      return <Palm key={`p${i}`} p={[x, BANK, z]} s={0.8 + 0.5 * random(`dp-r${i}`)} lean={(random(`dp-l${i}`) - 0.5) * 0.25} t={t} />;
    })}
  </group>
);

/** The pumped water at `level`; ripples drift downstream with `flow` (0 when the pump stops). */
export const Water: React.FC<{ level: number; t: number; flow?: number }> = ({ level, t, flow = 1 }) => (
  <group>
    <mesh position={[-14 + 0.8, level, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[58.4, CH_W]} />
      <meshStandardMaterial color="#2d7f95" roughness={0.18} metalness={0.15} transparent opacity={0.86} />
    </mesh>
    {Array.from({ length: 60 }, (_, i) => {
      const x = -38 + ((random(`dw-x${i}`) * 38 + t * 0.03 * flow) % 38);
      return (
        <mesh key={i} position={[x, level + 0.012, (random(`dw-z${i}`) - 0.5) * (CH_W - 0.6)]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.5 + random(`dw-w${i}`) * 0.8, 0.05]} />
          <meshBasicMaterial color="#e2f3f6" transparent opacity={(0.25 + 0.25 * Math.sin(t / 8 + i)) * (0.3 + 0.7 * flow)} />
        </mesh>
      );
    })}
  </group>
);

/** The conveyor up to the station: steel frame, two bare rails, slats moving up by `run` (frames of travel). */
export const Conveyor: React.FC<{ run: number; hot?: number }> = ({ run, hot = 0 }) => {
  const len = Math.hypot(CONV_X1 - CONV_X0, CONV_Y1 - FLOOR);
  const cx = (CONV_X0 + CONV_X1) / 2, cy = (FLOOR + CONV_Y1) / 2;
  const railCol = hot > 0 ? `rgb(${Math.round(150 + 105 * hot)},${Math.round(160 - 110 * hot)},${Math.round(170 - 130 * hot)})` : "#9aa6b2";
  return (
    <group position={[cx, cy, 0]} rotation-z={CONV_A}>
      {/* side frames */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, -0.05, s * 1.35]} castShadow receiveShadow><boxGeometry args={[len, 0.32, 0.14]} /><meshStandardMaterial color="#3d4a57" roughness={0.5} metalness={0.6} /></mesh>
      ))}
      {/* the two steel rails */}
      {[1, -1].map((s) => (
        <mesh key={`r${s}`} position={[0, 0.12, s * 0.85]} castShadow>
          <boxGeometry args={[len + 0.4, 0.12, 0.16]} />
          <meshStandardMaterial color={railCol} roughness={0.3} metalness={0.85} emissive={hot > 0 ? "#ff2a1a" : "#000000"} emissiveIntensity={1.6 * hot} />
        </mesh>
      ))}
      {/* slats running up the incline */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = -len / 2 + ((i * (len / 34) + run * 0.02) % len);
        return <mesh key={`s${i}`} position={[x, 0.02, 0]} receiveShadow><boxGeometry args={[0.16, 0.06, 2.4]} /><meshStandardMaterial color="#4e5a64" roughness={0.6} metalness={0.4} /></mesh>;
      })}
      {/* supports down to the floor */}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={`p${i}`} position={[-len / 2 + 1.5 + i * 2.2, -0.6 - i * 0.2, 1.35]}><boxGeometry args={[0.12, 1.2 + i * 0.4, 0.12]} /><meshStandardMaterial color="#3d4a57" metalness={0.5} roughness={0.5} /></mesh>
      ))}
    </group>
  );
};

/** The unload station at the top of the conveyor: platform, canopy, rails, and `alarm` flashing lamps. */
export const Station: React.FC<{ alarm?: number; t: number }> = ({ alarm = 0, t }) => {
  const on = alarm > 0 && Math.floor(t / 6) % 2 === 0;
  return (
    <group position={[CONV_X1 + 2.6, 0, 0]}>
      <mesh position={[0, CONV_Y1 / 2 - 0.4, 0]} castShadow receiveShadow><boxGeometry args={[5.2, CONV_Y1 + 0.8, 8]} /><meshStandardMaterial color="#c8b48c" roughness={0.9} /></mesh>
      {([[-2.3, -3.6], [2.3, -3.6], [-2.3, 3.6], [2.3, 3.6]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, CONV_Y1 + 1.4, z]} castShadow><cylinderGeometry args={[0.1, 0.1, 2.8, 8]} /><meshStandardMaterial color="#7a3b22" roughness={0.7} /></mesh>
      ))}
      <mesh position={[0, CONV_Y1 + 2.9, 0]} castShadow><boxGeometry args={[5.8, 0.2, 8.6]} /><meshStandardMaterial color="#d24c2f" roughness={0.7} /></mesh>
      <mesh position={[0, CONV_Y1 + 3.15, 0]} castShadow><boxGeometry args={[4.6, 0.3, 7.4]} /><meshStandardMaterial color="#f0c43a" roughness={0.7} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={`l${s}`} position={[-2.5, CONV_Y1 + 2.55, s * 3.6]}>
          <sphereGeometry args={[0.18, 12, 8]} />
          <meshStandardMaterial color={on ? "#ff3020" : "#5a2620"} emissive={on ? "#ff2010" : "#000000"} emissiveIntensity={on ? 4 : 0} />
        </mesh>
      ))}
    </group>
  );
};

/** The pump beside the channel: a blue pump and motor on a pad, its pipe into the channel, a warning lamp. */
export const PumpHouse: React.FC<{ failed: number; t: number; surge?: number }> = ({ failed, t, surge = 0 }) => {
  const lamp = failed > 0.5 && Math.floor(t / 5) % 2 === 0;
  const spin = failed > 0.5 ? 0 : t * 0.4;
  return (
    <group position={[-9, BANK, -CH_W / 2 - 3.6]}>
      {/* the pump house behind */}
      <mesh position={[0, 1.3, -2.2]} castShadow receiveShadow><boxGeometry args={[5.2, 2.6, 2.6]} /><meshStandardMaterial color="#d8d0bf" roughness={0.9} /></mesh>
      <mesh position={[0, 2.75, -2.2]} castShadow><boxGeometry args={[5.6, 0.3, 3.0]} /><meshStandardMaterial color="#5b6b74" roughness={0.6} /></mesh>
      <mesh position={[-1.2, 1.0, -0.88]}><boxGeometry args={[1.1, 1.9, 0.05]} /><meshStandardMaterial color="#556570" roughness={0.6} /></mesh>
      {/* the pad, the motor and the pump volute */}
      <mesh position={[0.6, 0.08, 0.6]} receiveShadow><boxGeometry args={[3.4, 0.16, 2.0]} /><meshStandardMaterial color="#8c8f8f" roughness={1} /></mesh>
      <mesh position={[0, 0.7, 0.6]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.5, 0.5, 1.5, 20]} /><meshStandardMaterial color="#1f5fbf" roughness={0.4} metalness={0.3} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-0.6 + i * 0.17, 0.7, 0.6]} rotation-x={spin} rotation-z={Math.PI / 2}><torusGeometry args={[0.52, 0.03, 6, 20]} /><meshStandardMaterial color="#174a96" /></mesh>
      ))}
      <mesh position={[1.15, 0.7, 0.6]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.62, 0.62, 0.55, 24]} /><meshStandardMaterial color="#2a72d6" roughness={0.35} metalness={0.35} /></mesh>
      {/* the outlet pipe across the bank into the channel */}
      <mesh position={[1.15, 0.7, 2.3]} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.22, 0.22, 3.2, 14]} /><meshStandardMaterial color="#8a949c" roughness={0.4} metalness={0.7} /></mesh>
      {surge > 0 ? Array.from({ length: 16 }, (_, i) => {
        const a = ((t * 0.08 + i / 16) % 1);
        return <mesh key={`f${i}`} position={[1.15, 0.7, 0.9 + a * 2.9]}><sphereGeometry args={[0.07, 6, 5]} /><meshStandardMaterial color="#bfe9ff" emissive="#5fc8ff" emissiveIntensity={0.8 * surge} /></mesh>;
      }) : null}
      {/* the warning lamp on its pole */}
      <mesh position={[-1.9, 1.2, 0.7]}><cylinderGeometry args={[0.05, 0.05, 2.4, 8]} /><meshStandardMaterial color="#444" /></mesh>
      <mesh position={[-1.9, 2.5, 0.7]}>
        <sphereGeometry args={[0.2, 14, 10]} />
        <meshStandardMaterial color={lamp ? "#ff3020" : "#6a2a22"} emissive={lamp ? "#ff2010" : "#000000"} emissiveIntensity={lamp ? 5 : 0} />
      </mesh>
    </group>
  );
};

const SEATS = 6;
const RIDER_COLS = ["#d9534f", "#f0ad4e", "#5bc0de", "#5cb85c", "#9b6bd1", "#f2f2f2"];
/** A round raft: rubber ring, deck, six seats round a centre post. `riders` seats small clay figures. */
export const Raft: React.FC<{ p: V3; tilt?: number; pitch?: number; spin?: number; riders?: boolean; band?: string }> = ({ p, tilt = 0, pitch = 0, spin = 0, riders = false, band = "#e0a21a" }) => (
  <group position={p} rotation={[pitch, spin, tilt]}>
    <mesh rotation-x={Math.PI / 2} castShadow><torusGeometry args={[1.05, 0.3, 14, 36]} /><meshStandardMaterial color="#2b2e33" roughness={0.75} /></mesh>
    <mesh rotation-x={Math.PI / 2} position={[0, 0.06, 0]}><torusGeometry args={[1.05, 0.305, 4, 36, Math.PI * 2]} /><meshStandardMaterial color={band} roughness={0.6} transparent opacity={0.0} /></mesh>
    <mesh position={[0, 0.27, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[1.05, 0.06, 8, 36]} /><meshStandardMaterial color={band} roughness={0.5} /></mesh>
    <mesh position={[0, 0.05, 0]} receiveShadow><cylinderGeometry args={[1.0, 1.0, 0.12, 30]} /><meshStandardMaterial color="#d7d2c4" roughness={0.6} /></mesh>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.8, 10]} /><meshStandardMaterial color="#c7c9cc" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, 0.85, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.28, 0.04, 8, 20]} /><meshStandardMaterial color="#c7c9cc" metalness={0.7} roughness={0.3} /></mesh>
    {Array.from({ length: SEATS }, (_, i) => {
      const a = (i / SEATS) * Math.PI * 2;
      return (
        <group key={i} position={[Math.cos(a) * 0.68, 0.12, Math.sin(a) * 0.68]} rotation-y={-a}>
          <mesh position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.36, 0.14, 0.44]} /><meshStandardMaterial color="#3b5fa8" roughness={0.6} /></mesh>
          <mesh position={[0.17, 0.38, 0]} castShadow><boxGeometry args={[0.08, 0.5, 0.44]} /><meshStandardMaterial color="#3b5fa8" roughness={0.6} /></mesh>
          {riders ? (
            <group position={[-0.06, 0.22, 0]} scale={1.35}>
              <mesh position={[0, 0.28, 0]} castShadow><capsuleGeometry args={[0.12, 0.26, 4, 10]} /><meshStandardMaterial color={RIDER_COLS[i % RIDER_COLS.length]} roughness={0.8} /></mesh>
              <mesh position={[0, 0.62, 0]} castShadow><sphereGeometry args={[0.11, 12, 10]} /><meshStandardMaterial color="#e5c9a8" roughness={0.8} /></mesh>
            </group>
          ) : null}
        </group>
      );
    })}
  </group>
);

/** A raft floating on the water at x (bobbing gently). */
export const floatAt = (x: number, level: number, t: number, z = 0, seed = 0): { p: V3; tilt: number; pitch: number } => ({
  p: [x, level + 0.04 + 0.03 * Math.sin(t / 14 + seed), z],
  tilt: 0.03 * Math.sin(t / 19 + seed),
  pitch: 0.03 * Math.cos(t / 23 + seed),
});

// ---------------------------------------------------------------- plates and the stage

export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string }> = ({ t, at, text, top, left = 60, size = 48, color = INK, border = YEL }) => {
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

/** The 3D stage: a bright Gold Coast afternoon, the honesty tag first, then the beat's plates. */
export const RideStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; dark?: number }> = ({ t, overlay, children, dark = 0 }) => (
  <DisasterStage look="storm" floor={false} dof={0.7} shadowBox={18} light={1.05} backdrop={{ top: "#6f9cc4", bottom: "#c9dbe6", glow: "rgba(255,230,180,0.12)" }}
    fog={{ color: "#b9cbd6", near: 30, far: 95 }}
    overlay={
      <DisasterLookProvider value="blueprint">
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={-60} />
          {overlay}
          {dark > 0 ? <AbsoluteFill style={{ background: "#000", opacity: dark }} /> : null}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={0.55} color="#dfe8f0" />
    <directionalLight position={[10, 22, 12]} intensity={1.7} color="#fff3dc" castShadow />
    <hemisphereLight args={["#bcd6ee", "#4d6a3a", 0.55]} />
    <mesh><sphereGeometry args={[140, 24, 16]} /><meshBasicMaterial color="#9fc2df" side={1} /></mesh>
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

export default Channel;
