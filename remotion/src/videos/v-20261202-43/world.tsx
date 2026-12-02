// Edenville Dam (19 May 2020, FERC Independent Forensic Team): the shared world of the Short.
//   - the kit's EarthDam (embankment along z, upstream -x, downstream +x; `breach` sags and opens the crest
//     at EARTH_DAM.BREACH_Z) in flat, wooded Michigan farmland: high wooded banks past the dam's ends, the
//     fields and the Tittabawassee river valley downstream (+x), Sanford Dam far downstream;
//   - Lake: Wixom Lake upstream at `level`; Gauge: a staff gauge on the upstream face;
//   - MudPatch: the stretch of downstream slope that turns to liquid; MudFlow / Torrent: what pours out;
//   - DamStage and the plates over the 3D (kept above y = 1340 and left of x = 920).
// Machines and places only. Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterStage, EARTH_DAM, earthFacePt, EARTH_FACE_TILT, Rain, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";

export { EarthDam } from "../../three/index";
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffb000", INK = "#f2f4f5", BLUE = "#6fb7ff", PANEL = "rgba(8,12,18,0.86)";
export const W = 1080, H = 1920;
export const { DH, CREST, BASE, LEN, BREACH_Z } = EARTH_DAM;
export const facePt = earthFacePt;
export const FACE_TILT = EARTH_FACE_TILT;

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

// ---------------------------------------------------------------- the land

/** A conifer or a broadleaf tree. */
const Tree: React.FC<{ p: V3; s: number; kind: number }> = ({ p, s, kind }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.06, 0.08, 0.5, 6]} /><meshStandardMaterial color="#4a3a2a" roughness={1} /></mesh>
    {kind > 0.45 ? (
      <mesh position={[0, 0.95, 0]} castShadow><coneGeometry args={[0.42, 1.3, 8]} /><meshStandardMaterial color="#2f4a32" roughness={1} flatShading /></mesh>
    ) : (
      <mesh position={[0, 0.85, 0]} castShadow scale={[1, 0.9, 1]}><icosahedronGeometry args={[0.5, 0]} /><meshStandardMaterial color="#4b6b3a" roughness={1} flatShading /></mesh>
    )}
  </group>
);

/** High wooded ground past both ends of the dam, the fields downstream, and the river channel. */
export const Land: React.FC<{ flood?: number; sanford?: number; t?: number }> = ({ flood = 0, sanford = 0, t = 0 }) => (
  <group>
    {/* the banks the embankment ties into */}
    {[1, -1].map((s) => (
      <mesh key={s} position={[-18, (DH + 0.25) / 2 - 0.5, s * (LEN / 2 + 15)]} receiveShadow castShadow>
        <boxGeometry args={[44, DH + 1.25, 30]} />
        <meshStandardMaterial color="#5f7448" roughness={1} />
      </mesh>
    ))}
    {[1, -1].map((s) => (
      <mesh key={`r${s}`} position={[BASE + 0.5, (DH + 0.25) / 2 - 0.5, s * (LEN / 2 + 15)]} rotation-y={0} receiveShadow castShadow>
        <boxGeometry args={[2, DH + 1.25, 30]} />
        <meshStandardMaterial color="#5f7448" roughness={1} />
      </mesh>
    ))}
    {/* the fields downstream */}
    <mesh rotation-x={-Math.PI / 2} position={[40, -0.02, 0]} receiveShadow><planeGeometry args={[80, 120]} /><meshStandardMaterial color="#6f8452" roughness={1} /></mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={`f${i}`} rotation-x={-Math.PI / 2} position={[12 + (i % 3) * 9, 0, -16 + Math.floor(i / 3) * 6 - (i % 2) * 20]}>
        <planeGeometry args={[8, 5]} /><meshStandardMaterial color={i % 2 ? "#7f8f58" : "#8a7a52"} roughness={1} />
      </mesh>
    ))}
    {/* the river channel from the dam's toe toward Sanford */}
    <mesh rotation-x={-Math.PI / 2} position={[40, 0.01, BREACH_Z * 0.5]}><planeGeometry args={[80, 1.2 + 6 * flood]} /><meshStandardMaterial color={flood > 0.05 ? "#6e5638" : "#3e5f6e"} roughness={0.4} /></mesh>
    {/* trees on the banks and along the fields */}
    {Array.from({ length: 110 }, (_, i) => {
      const s = random(`et-s${i}`) > 0.5 ? 1 : -1;
      const onBank = i < 70;
      const x = onBank ? -30 + random(`et-x${i}`) * 32 : 8 + random(`et-x${i}`) * 40;
      const z = onBank ? s * (LEN / 2 + 1 + random(`et-z${i}`) * 16) : s * (8 + random(`et-z${i}`) * 18);
      const y = onBank ? DH + 0.25 : 0;
      return <Tree key={i} p={[x, y, z]} s={0.9 + 0.8 * random(`et-r${i}`)} kind={random(`et-k${i}`)} />;
    })}
    {/* Sanford Dam far downstream: a small concrete dam and powerhouse across the river */}
    <group position={[44, 0, BREACH_Z * 0.5]}>
      {/* its embankment either side of the river; `sanford` opens a gap the flood pours through */}
      {[-1, 1].map((s) => {
        const gap = 0.3 + 2.2 * sanford, len = 6 - gap / 2;
        return <mesh key={s} position={[0, 0.6, s * (gap / 2 + len / 2)]} castShadow receiveShadow><boxGeometry args={[1.4, 1.2, len]} /><meshStandardMaterial color="#9c8a66" roughness={1} /></mesh>;
      })}
      <mesh position={[0.4, 1.4, -3.4]} castShadow><boxGeometry args={[1.6, 1.0, 2.2]} /><meshStandardMaterial color="#8c5a3c" roughness={0.9} /></mesh>
      {flood > 0.05 ? (
        <mesh position={[-0.2, 1.25 + 0.1 * flood, 0]}><boxGeometry args={[1.8, 0.12, 11]} /><meshStandardMaterial color="#6e5a40" roughness={0.6} transparent opacity={0.85 * flood} /></mesh>
      ) : null}
      {sanford > 0.02 ? (
        <group>
          <mesh position={[0.2, 0.55, 0]}><boxGeometry args={[1.8, 1.1, 0.3 + 2.2 * sanford]} /><meshStandardMaterial color="#6e5a40" roughness={0.6} /></mesh>
          {Array.from({ length: 60 }, (_, i) => {
            const a = ((t * 0.04 + i / 60) % 1);
            return (
              <mesh key={i} position={[0.8 + a * 5, 1.0 * (1 - a) + 0.1, (random(`es-z${i}`) - 0.5) * (0.3 + 2.4 * sanford)]}>
                <sphereGeometry args={[0.05 + 0.04 * random(`es-r${i}`), 6, 5]} />
                <meshStandardMaterial color={i % 3 ? "#7d6648" : "#e3ddd0"} roughness={0.5} />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </group>
  </group>
);

/** The grass on the intact downstream face: mown stripes and darker patches. */
export const Grass: React.FC<{ skip?: number }> = ({ skip = 0 }) => (
  <group>
    {Array.from({ length: 90 }, (_, i) => {
      const y = 0.2 + random(`eg-y${i}`) * (DH - 0.4), z = -LEN / 2 + 0.4 + random(`eg-z${i}`) * (LEN - 0.8);
      if (skip > 0 && Math.abs(z - BREACH_Z) < skip) return null;
      return (
        <mesh key={i} position={[facePt(y, z)[0] + 0.02, y, z]} rotation-z={FACE_TILT - Math.PI / 2} scale={[0.02, 0.2 + 0.25 * random(`eg-h${i}`), 0.4 + 0.6 * random(`eg-w${i}`)]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={random(`eg-c${i}`) > 0.5 ? "#5e7a3e" : "#6f8a48"} roughness={1} />
        </mesh>
      );
    })}
    {/* the green skin over the earth face */}
    <mesh position={[facePt(DH / 2, 0)[0] + 0.01, DH / 2, 0]} rotation-z={FACE_TILT - Math.PI / 2}>
      <boxGeometry args={[0.01, Math.hypot(DH, BASE - CREST) * 0.98, LEN * 0.995]} />
      <meshStandardMaterial color="#678346" roughness={1} transparent opacity={skip > 0 ? 0 : 1} />
    </mesh>
  </group>
);

/** Wixom Lake upstream at `level` (0..1.05 of the dam's height). */
export const Lake: React.FC<{ level: number; t: number }> = ({ level, t }) => level <= 0.01 ? null : (
  <group>
    <mesh position={[-22, DH * level - 0.02 + 0.02 * Math.sin(t / 12), 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[44, 60]} />
      <meshStandardMaterial color="#4b6676" roughness={0.4} metalness={0.05} />
    </mesh>
    {Array.from({ length: 50 }, (_, i) => (
      <mesh key={i} position={[-1.5 - random(`el-x${i}`) * 26, DH * level + 0.01, -10 + random(`el-z${i}`) * 20]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[0.6 + random(`el-w${i}`) * 0.9, 0.04]} />
        <meshBasicMaterial color="#d8e2e6" transparent opacity={Math.max(0, 0.35 * Math.sin(t / 7 + i))} />
      </mesh>
    ))}
  </group>
);

/** A staff gauge on the upstream face near the crest: white board, black ticks, the water line meeting it. */
export const Gauge: React.FC<{ normal: number; record?: number; recordK?: number }> = ({ normal, record, recordK = 0 }) => (
  <group position={[-1.05, 0, -1.6]}>
    <mesh position={[0, DH * 0.78, 0]} castShadow><boxGeometry args={[0.05, DH * 0.7, 0.34]} /><meshStandardMaterial color="#f4f2ea" roughness={0.6} /></mesh>
    {Array.from({ length: 14 }, (_, i) => (
      <mesh key={i} position={[0.03, DH * 0.45 + i * DH * 0.05, i % 2 ? 0.06 : 0.03]}><boxGeometry args={[0.01, 0.03, i % 2 ? 0.2 : 0.26]} /><meshStandardMaterial color="#111" /></mesh>
    ))}
    {/* NORMAL mark (blue) and the old record (dashed amber) */}
    <mesh position={[0.04, normal, 0]}><boxGeometry args={[0.01, 0.05, 0.5]} /><meshBasicMaterial color={BLUE} /></mesh>
    {record !== undefined && recordK > 0 ? [0, 1, 2, 3].map((i) => (
      <mesh key={`r${i}`} position={[0.045, record, -0.3 + i * 0.2]}><boxGeometry args={[0.01, 0.05, 0.12 * recordK]} /><meshBasicMaterial color={AMBER} /></mesh>
    )) : null}
  </group>
);

/** The stretch of downstream slope that turns to liquid: brown ripples spreading across it with `k`. */
export const MudPatch: React.FC<{ k: number; t: number }> = ({ k, t }) => k <= 0.01 ? null : (
  <group>
    {Array.from({ length: 26 }, (_, i) => {
      const y = 0.4 + random(`em-y${i}`) * 1.8, z = BREACH_Z + (random(`em-z${i}`) - 0.5) * 3.2 * k;
      const w = 0.35 + 0.35 * random(`em-w${i}`);
      const ripple = 1 + 0.15 * Math.sin(t / 4 + i * 1.3);
      return (
        <mesh key={i} position={[facePt(y, z)[0] + 0.025 + 0.0008 * i, y, z]} rotation-z={FACE_TILT - Math.PI / 2} scale={[0.006, w * ripple * k, w * 1.4 * ripple * k]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color={i % 3 ? "#6b4f33" : "#7d6040"} roughness={0.3} metalness={0.1} />
        </mesh>
      );
    })}
  </group>
);

/** The liquefied slope slumping out over the toe and fanning across the field: `k` how far it has run. */
export const MudFlow: React.FC<{ k: number; t: number }> = ({ k, t }) => k <= 0.01 ? null : (
  <group>
    <mesh position={[BASE + 2.5 * k, 0.05, BREACH_Z]} rotation-x={-Math.PI / 2} scale={[1 + 3 * k, 1 + 1.4 * k, 1]}>
      <circleGeometry args={[1.6, 28]} />
      <meshStandardMaterial color="#6b4f33" roughness={0.25} metalness={0.1} />
    </mesh>
    {Array.from({ length: 40 }, (_, i) => {
      const a = ((t * 0.03 + i / 40) % 1);
      const z = BREACH_Z + (random(`ef-z${i}`) - 0.5) * 2.6;
      const y = DH * 0.7 * (1 - a), x = facePt(Math.max(0, y), z)[0] + a * 4 * k;
      return (
        <mesh key={i} position={[x, Math.max(0.05, y) + 0.1, z]} scale={[1.3, 0.5, 1]}>
          <sphereGeometry args={[0.1 + 0.08 * random(`ef-r${i}`), 8, 6]} />
          <meshStandardMaterial color="#6b4f33" roughness={0.3} />
        </mesh>
      );
    })}
  </group>
);

/** The lake pouring through the gap and down the valley: `k` its strength. */
export const Torrent: React.FC<{ k: number; t: number }> = ({ k, t }) => k <= 0.01 ? null : (
  <group>
    <mesh position={[0.4, DH * 0.3 * k, BREACH_Z]}>
      <boxGeometry args={[BASE * 2.1, DH * 0.6 * k, 2.6 * k + 0.4]} />
      <meshStandardMaterial color="#6e5a40" roughness={0.85} transparent opacity={0.9} />
    </mesh>
    {Array.from({ length: 140 }, (_, i) => {
      const life = 40, age = ((t * 1.2 + i * (life / 140)) % life) / life;
      const z = BREACH_Z + (random(`er-z${i}`) - 0.5) * 2.6 * k;
      return (
        <mesh key={i} position={[BASE * 0.4 + age * 11 * k, 0.3 + DH * 0.5 * k * (1 - age) + 0.15 * Math.sin(i + t / 4), z - age * BREACH_Z * 0.4]}>
          <sphereGeometry args={[0.04 + 0.05 * random(`er-r${i}`), 6, 5]} />
          <meshStandardMaterial color={i % 4 ? "#7d6648" : "#d9d2c2"} roughness={0.4} transparent opacity={0.8} />
        </mesh>
      );
    })}
  </group>
);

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

/** The 3D stage: a grey, rainy May afternoon, the honesty tag first, then the beat's plates. */
export const DamStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; rain?: number }> = ({ t, overlay, children, rain = 1 }) => (
  <DisasterStage look="storm" floor={false} dof={0.8} shadowBox={18} light={0.95} fog={{ color: "#8d98a3", near: 26, far: 90 }}
    overlay={
      <DisasterLookProvider value="night-grid">
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={-60} />
          {overlay}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={0.5} color="#c9d2dc" />
    <directionalLight position={[14, 20, -9]} intensity={1.4} color="#e8eef6" castShadow />
    <hemisphereLight args={["#9fb0c2", "#4a4a3a", 0.5]} />
    <mesh><sphereGeometry args={[120, 24, 16]} /><meshBasicMaterial color="#7f8b97" side={1} /></mesh>
    {rain > 0 ? <Rain frame={t} center={[4, 4, 2]} size={[26, 10, 24]} count={1400} speed={0.7} wind={[0.15, 0.05]} opacity={0.35 * rain} /> : null}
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

export default Land;
