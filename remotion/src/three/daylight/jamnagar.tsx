// The Jamnagar crude unit set (first made for v-20261222-73) (one crude column at Jamnagar sorts black crude into gas, petrol, diesel and road
// tar): the crude column at the origin (cut opens toward +z, the side draws leave toward +x), its fired heater at
// x = -24, a concrete unit pad on the flat Gujarat coast at noon, pipe racks, and the rest of the refinery behind
// (-z): more columns, storage tanks, a flare. Cameras are world keys on the story clock (camAt from the rack kit).
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import * as THREE from "three";
import { Cam, camAt, k01 } from "./rack";
import type { CamKey } from "./rack";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { concrete as concreteMat, brushedAluminium, steel } from "../materials";
import { COL, useRefineryMats } from "./refinery";
import { QuestionMark } from "./freight";

export { Cam, camAt, k01, QuestionMark };
export type { CamKey };

/** noon on the Gujarat coast: the sun high, a little to the front-right */
export const SUN: V3 = [12, 30, 16];

/** where the bottoms line ends at the unit's edge (the tar comes out here in the payoff) */
export const PIPE_END: V3 = [COL.r0 + 12, 1.4, 0.9];
/** the naphtha sight glass (the hook's close and the loop's last view) */
export const GLASS: V3 = [4.75, 42.4, 0.05];

/** the hook's close after the flash, and the loop's last frame: on the naphtha sight glass high on the column */
export const GLASS_VIEW: CamKey = { at: 0, pos: [10.5, 44.6, 7.5], look: [4.6, 42.6, 0], fov: 34 };
/** the whole tower, the cut side toward us */
export const TOWER_VIEW: CamKey = { at: 0, pos: [27, 27, 66], look: [2, 26, 0], fov: 44 };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// ---- the place ----------------------------------------------------------------------------------------------

/** the rest of the refinery: columns of other units, storage tanks, a flare; `lit` 0..1 their side pipes glow */
const Backdrop: React.FC<{ t: number; lit?: number }> = ({ t, lit = 0 }) => {
  const clad = useMemo(() => brushedAluminium("#d3d5d7"), []);
  const tankM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eeeeea", roughness: 0.55, metalness: 0.2 }), []);
  const st = useMemo(() => steel("#7d8287"), []);
  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0ad18", roughness: 0.5 }), []);
  const glowM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f0b04a", emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0 }), []);
  glowM.emissiveIntensity = 1.6 * lit;
  const cols = useMemo(() => {
    const out: { x: number; z: number; h: number; r: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const row = Math.floor(i / 6);
      out.push({ x: -70 + (i % 6) * 34 + row * 9, z: -38 - row * 34, h: 26 + ((i * 7) % 5) * 6, r: 1.6 + ((i * 3) % 4) * 0.4 });
    }
    return out;
  }, []);
  const tanks = useMemo(() => {
    const out: { x: number; z: number; r: number }[] = [];
    for (let i = 0; i < 12; i++) out.push({ x: -150 + (i % 6) * 48, z: -170 - Math.floor(i / 6) * 50, r: 15 + (i % 3) * 3 });
    for (let i = 0; i < 4; i++) out.push({ x: 110 + (i % 2) * 44, z: -60 - Math.floor(i / 2) * 46, r: 16 });
    return out;
  }, []);
  return (
    <group>
      {cols.map((c, i) => (
        <group key={i} position={[c.x, 0, c.z]}>
          <mesh position={[0, c.h / 2, 0]} material={clad} castShadow receiveShadow><cylinderGeometry args={[c.r, c.r, c.h, 28]} /></mesh>
          <mesh position={[0, c.h, 0]} material={clad} castShadow><sphereGeometry args={[c.r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          {[0.35, 0.65, 0.92].map((k) => (
            <mesh key={k} position={[0, c.h * k, 0]} rotation-x={Math.PI / 2} material={yellow}><torusGeometry args={[c.r + 0.9, 0.05, 4, 28]} /></mesh>
          ))}
          {[0.5, 0.7, 0.85].map((k) => (
            <mesh key={k} position={[c.r + 0.6, c.h * k, 0]} rotation-z={Math.PI / 2} material={glowM}><cylinderGeometry args={[0.25, 0.25, 1.2, 10]} /></mesh>
          ))}
          <mesh position={[c.r + 1.4, c.h * 0.4, -0.6]} material={st} castShadow><cylinderGeometry args={[0.3, 0.3, c.h * 0.8, 10]} /></mesh>
        </group>
      ))}
      {tanks.map((k, i) => (
        <group key={i} position={[k.x, 0, k.z]}>
          <mesh position={[0, 7, 0]} material={tankM} castShadow receiveShadow><cylinderGeometry args={[k.r, k.r, 14, 48]} /></mesh>
          <mesh position={[0, 14.2, 0]} material={st}><cylinderGeometry args={[k.r - 0.3, k.r - 0.3, 0.3, 48]} /></mesh>
          {[3.5, 7, 10.5].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={st}><torusGeometry args={[k.r + 0.03, 0.06, 4, 48]} /></mesh>)}
        </group>
      ))}
      {/* the flare far off, its flame flickering */}
      <group position={[-160, 0, -120]}>
        <mesh position={[0, 35, 0]} material={st}><cylinderGeometry args={[0.8, 1.2, 70, 12]} /></mesh>
        <mesh position={[0, 72 + Math.sin(t * 0.4) * 0.6, 0]} scale={[3, 6 + Math.sin(t * 0.7) * 0.8, 3]}>
          <coneGeometry args={[1, 1, 12, 1, true]} /><meshBasicMaterial color="#ffa53a" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

/** pipe racks: steel bents carrying the side-draw lines away along +x, and a second rack behind */
const Racks: React.FC = () => {
  const st = useMemo(() => steel("#5c6a78"), []);
  const xs = useMemo(() => Array.from({ length: 12 }, (_, i) => 8 + i * 6), []);
  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-2.2, 2.2].map((z) => <mesh key={z} position={[0, 2.5, z]} material={st} castShadow><boxGeometry args={[0.3, 5, 0.3]} /></mesh>)}
          <mesh position={[0, 2.95, 0]} material={st} castShadow><boxGeometry args={[0.25, 0.25, 4.7]} /></mesh>
          <mesh position={[0, 4.95, 0]} material={st} castShadow><boxGeometry args={[0.25, 0.25, 4.7]} /></mesh>
          <mesh position={[0, 0.1, 0]} castShadow><boxGeometry args={[1, 0.2, 5.4]} /><meshStandardMaterial color="#b4ada2" roughness={0.9} /></mesh>
        </group>
      ))}
      {/* the long rack behind the unit */}
      {Array.from({ length: 20 }, (_, i) => -60 + i * 7).map((x) => (
        <group key={x} position={[x, 0, -18]}>
          {[-1.8, 1.8].map((z) => <mesh key={z} position={[0, 3.5, z]} material={st} castShadow><boxGeometry args={[0.3, 7, 0.3]} /></mesh>)}
          <mesh position={[0, 6.9, 0]} material={st}><boxGeometry args={[0.25, 0.25, 3.9]} /></mesh>
        </group>
      ))}
      {[-0.9, 0, 0.9, 1.6].map((z, i) => (
        <mesh key={z} position={[10, 7.25, -18 + z]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.28, 0.28, 140, 12]} /><meshStandardMaterial color={i % 2 ? "#a9adb1" : "#8c9296"} metalness={0.6} roughness={0.4} /></mesh>
      ))}
    </group>
  );
};

/** the ground: sandy coast, the unit's concrete pad with drain channels and painted walkway lines */
const Ground: React.FC = () => {
  const pad = useMemo(() => concreteMat("#c4beb2", [8, 6]), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#cdb895" roughness={0.97} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[2, 0.0, -2]} material={pad} receiveShadow><planeGeometry args={[70, 44]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} rotation-x={-Math.PI / 2} position={[2, 0.01, s * 12]}><planeGeometry args={[66, 0.25]} /><meshBasicMaterial color="#e2c23a" /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[2, 0.012, 16.5]}><planeGeometry args={[66, 0.6]} /><meshStandardMaterial color="#5c5853" roughness={0.6} /></mesh>
    </group>
  );
};

export const World: React.FC<{ f: number; look: V3; lit?: number; shadowBox?: number; focus?: V3 | null; children: React.ReactNode }> = ({ f, look, lit = 0, shadowBox = 40, focus, children }) => (
  <Freeze frame={f}>
    <DayStage sun={SUN} fog={{ near: 140, far: 700 }} fogColor="#e6e1d6" shadowBox={shadowBox} shadowAt={[look[0], 0, look[2] * 0.5]} focus={focus === undefined ? look : focus}>
      <Ground />
      <Racks />
      <Backdrop t={f} lit={lit} />
      {children}
    </DayStage>
  </Freeze>
);

// ---- pieces this video's beats act with ----------------------------------------------------------------------

/** the bottoms line's open end at the edge of the unit: hot black residue pours down and spreads along +x into a
 * smooth strip (`k` pours, `spread` 0..1 how far the strip has run, `lines` paints the white edge lines) */
export const TarPour: React.FC<{ t: number; k: number; spread: number; lines?: number; len?: number; w?: number }> = ({ t, k, spread, lines = 0, len = 60, w = 7 }) => {
  const tar = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#16110e", roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.1 }), []);
  const steam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4f1ea", transparent: true, depthWrite: false }), []);
  const gravel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9b948a", roughness: 1 }), []);
  const L = len * clamp01(spread);
  const [px, py, pz] = PIPE_END;
  return (
    <group>
      {/* the gravel bed the road is laid on */}
      <mesh rotation-x={-Math.PI / 2} position={[px + 2 + len / 2, 0.015, pz]} material={gravel} receiveShadow><planeGeometry args={[len, w + 1.2]} /></mesh>
      {k > 0.01 && (
        <mesh position={[px + 0.2, py / 2, pz]} material={tar} scale={[1, 1, 1]}>
          <cylinderGeometry args={[0.18 * k, 0.32 * k, py, 14]} />
        </mesh>
      )}
      {k > 0.01 && <mesh rotation-x={-Math.PI / 2} position={[px + 0.4, 0.03, pz]} material={tar}><circleGeometry args={[1.2 + 1.4 * k, 32]} /></mesh>}
      {L > 0.05 && (
        <mesh position={[px + 1 + L / 2, 0.06, pz]} material={tar} receiveShadow>
          <boxGeometry args={[L, 0.1, w]} />
        </mesh>
      )}
      {/* the rounded, still-flowing front of the strip */}
      {L > 0.05 && spread < 1 && (
        <mesh position={[px + 1 + L, 0.06, pz]} rotation-x={Math.PI / 2} scale={[0.6, w / 2, 1]} material={tar}><cylinderGeometry args={[1, 1, 0.1, 24, 1, false, 0, Math.PI]} /></mesh>
      )}
      {lines > 0.01 && [-1, 1].map((s) => (
        <mesh key={s} rotation-x={-Math.PI / 2} position={[px + 1.5 + (len * lines) / 2, 0.115, pz + s * (w / 2 - 0.4)]}>
          <planeGeometry args={[len * lines, 0.18]} /><meshBasicMaterial color="#f6f4ee" />
        </mesh>
      ))}
      {lines > 0.01 && Array.from({ length: Math.floor((len * lines) / 6) }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[px + 4 + i * 6, 0.116, pz]}><planeGeometry args={[3, 0.16]} /><meshBasicMaterial color="#f6f4ee" /></mesh>
      ))}
      {/* steam off the hot tar */}
      {k > 0.01 && Array.from({ length: 14 }, (_, i) => {
        const u = (t * 0.02 + i / 14) % 1;
        const x = px + 0.5 + ((i * 37) % 100) / 100 * Math.max(1.5, L);
        steam.opacity = 0.32;
        return (
          <mesh key={i} position={[x, 0.3 + u * 2.4, pz + (((i * 53) % 100) / 100 - 0.5) * 4]} scale={0.25 + u * 0.8} material={steam}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a giant mesh filter (a what-if, ghosted) standing across the feed line at x; `k` swings it in, `clog` blackens */
export const MeshFilter: React.FC<{ x: number; y: number; k: number; clog?: number }> = ({ x, y, k, clog = 0 }) => {
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9ccd0", metalness: 0.9, roughness: 0.3, transparent: true }), []);
  const wire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d6d8da", metalness: 0.9, roughness: 0.35, transparent: true }), []);
  frame.opacity = 0.85 * k; wire.opacity = 0.7 * k;
  wire.color.set(new THREE.Color("#d6d8da").lerp(new THREE.Color("#22180f"), clog));
  if (k < 0.01) return null;
  const R = 1.4;
  return (
    <group position={[x, y + (1 - k) * 3, 0]} rotation-y={Math.PI / 2} rotation-x={(1 - k) * 1.2}>
      <mesh material={frame}><torusGeometry args={[R, 0.12, 10, 40]} /></mesh>
      {Array.from({ length: 13 }, (_, i) => {
        const u = -R + ((i + 0.5) * 2 * R) / 13;
        const h = 2 * Math.sqrt(Math.max(0, R * R - u * u));
        return (
          <group key={i}>
            <mesh position={[u, 0, 0]} material={wire}><boxGeometry args={[0.03, h, 0.03]} /></mesh>
            <mesh position={[0, u, 0]} material={wire}><boxGeometry args={[h, 0.03, 0.03]} /></mesh>
          </group>
        );
      })}
      {/* the handle bar on top */}
      <mesh position={[0, R + 0.4, 0]} material={frame}><boxGeometry args={[0.18, 0.8, 0.18]} /></mesh>
    </group>
  );
};

/** a rising thread of vapour: glowing beads climbing from y0 to y1 at (x, z); `k` shows it; `col` its colour */
export const VapourThread: React.FC<{ x: number; z: number; y0: number; y1: number; t: number; k: number; col: string; n?: number; s?: number }> = ({ x, z, y0, y1, t, k, col, n = 16, s = 0.12 }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false }), [col]);
  m.opacity = 0.8 * clamp01(k);
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (t * 0.03 + i / n) % 1;
        const y = y0 + (y1 - y0) * u * clamp01(k * 1.2);
        return (
          <mesh key={i} position={[x + Math.sin(u * 9 + i) * 0.15, y, z + Math.cos(u * 7 + i) * 0.15]} scale={s * (0.6 + 0.6 * Math.sin(u * Math.PI))} material={m}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** falling drops: from y0 down to y1 at (x, z), `k` shows them */
export const Drops: React.FC<{ x: number; z: number; y0: number; y1: number; t: number; k: number; col: string }> = ({ x, z, y0, y1, t, k, col }) => {
  const m = useMemo(() => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, clearcoat: 1, emissive: new THREE.Color(col), emissiveIntensity: 0.3 }), [col]);
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: 9 }, (_, i) => {
        const u = (t * 0.045 + i / 9) % 1;
        return (
          <mesh key={i} position={[x + ((i * 31) % 10) / 10 * 0.8 - 0.4, y0 + (y1 - y0) * u * u, z + ((i * 17) % 10) / 10 * 0.8 - 0.4]} scale={[0.07, 0.11, 0.07]} material={m}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** hot vapour blobs flowing along a straight run of pipe (the transfer line): from a to b, `k` shows them */
export const VapourRun: React.FC<{ a: V3; b: V3; t: number; k: number }> = ({ a, b, t, k }) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffcf8a", transparent: true, depthWrite: false }), []);
  m.opacity = 0.75 * clamp01(k);
  if (k < 0.01) return null;
  return (
    <group>
      {Array.from({ length: 22 }, (_, i) => {
        const u = (t * 0.035 + i / 22) % 1;
        return (
          <mesh key={i} position={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(i * 3.1) * 0.12, a[2] + (b[2] - a[2]) * u + Math.cos(i * 2.3) * 0.12]} scale={0.16 + 0.08 * Math.sin(u * 12 + i)} material={m}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a figure painted down the column's cladding (on a curved patch of the top section, facing +z); `k` paints it on */
export const PaintedFigure: React.FC<{ y: number; text: string; sub: string; k: number }> = ({ y, text, sub, k }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 1024;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 1024, 1024);
    g.fillStyle = "#14325c"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 430px Poppins, Arial, sans-serif"; g.fillText(text, 512, 400);
    g.font = "bold 120px Poppins, 'Noto Sans Devanagari', Arial, sans-serif"; g.fillText(sub, 512, 760);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  if (k < 0.01) return null;
  const R = COL.r1 + 0.135;
  const span = 1.9;
  return (
    <mesh position={[0, y, 0]}>
      <cylinderGeometry args={[R, R, 7, 48, 1, true, -span / 2, span]} />
      <meshStandardMaterial map={tex} transparent opacity={clamp01(k)} roughness={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};

/** the cylinder rack at the end of the overhead gas line: rows of red LPG cylinders that pop in on `k` */
export { LpgCyl } from "./lpgcyl";

/** a scale pulse on a hit, for a part that acts on its word */
export const pulseAt = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));

export const useMats = useRefineryMats;

export default {};
