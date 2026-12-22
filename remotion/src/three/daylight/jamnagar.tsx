// The Jamnagar crude unit set (first made for v-20261222-73) (one crude column at Jamnagar sorts black crude into gas, petrol, diesel and road
// tar): the crude column at the origin (cut opens toward +z, the side draws leave toward +x), its fired heater at
// x = -24, a concrete unit pad on the flat Gujarat coast at noon, pipe racks, and the rest of the refinery behind
// (-z): more columns, storage tanks, a flare. Cameras are world keys on the story clock (camAt from the rack kit).
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { Freeze } from "remotion";
import * as THREE from "three";
import { Cam, camAt, k01 } from "./rack";
import type { CamKey } from "./rack";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { concrete as concreteMat, brushedAluminium, steel } from "../materials";
import { COL, colR, nozzleEnd, pipeCurve, heatCol, useRefineryMats, Trays } from "./refinery";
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

/** how far the "site lights up" wave has reached a column at (x, z): from ours outward as `lit` goes 0..1 */
const waveK = (lit: number, x: number, z: number) => clamp01(lit * 1.7 - Math.hypot(x, z) / 260);

/** the rest of the refinery: columns of other units, storage tanks, a flare; `lit` 0..1 their side pipes glow */
const Backdrop: React.FC<{ t: number; lit?: number }> = ({ t, lit = 0 }) => {
  const clad = useMemo(() => brushedAluminium("#d3d5d7"), []);
  const tankM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eeeeea", roughness: 0.55, metalness: 0.2 }), []);
  const st = useMemo(() => steel("#7d8287"), []);
  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0ad18", roughness: 0.5 }), []);
  const glowM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f0b04a", emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0 }), []);
  glowM.emissiveIntensity = 1.6 * lit;
  const waveM = useMemo(() => ["#ffc928", "#ff9f1a", "#e0661a"].map((c) => new THREE.MeshBasicMaterial({ color: c })), []);
  const cols = useMemo(() => {
    const out: { x: number; z: number; h: number; r: number }[] = [];
    for (let i = 0; i < 44; i++) {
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
          {/* when the site runs (lit), each column's draws glow in a wave from ours outward: gold, amber, brown */}
          {lit > 0.01 && waveK(lit, c.x, c.z) > 0.01 && [0.85, 0.7, 0.5].map((k, j) => (
            <mesh key={`w${k}`} position={[0, c.h * k, 0]} rotation-x={Math.PI / 2} material={waveM[j]!} scale={0.4 + 0.6 * waveK(lit, c.x, c.z)}>
              <torusGeometry args={[c.r + 1.4, 0.85, 8, 28]} />
            </mesh>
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
      {/* the Gulf of Kutch beyond the tank farms */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.05, -900]}><planeGeometry args={[3000, 1100]} /><meshStandardMaterial color="#4f86ad" roughness={0.25} metalness={0.1} /></mesh>
      {/* more tank farms toward the sea */}
      {Array.from({ length: 18 }, (_, i) => (
        <group key={`ft${i}`} position={[-300 + (i % 9) * 70, 0, -260 - Math.floor(i / 9) * 70]}>
          <mesh position={[0, 8, 0]} material={tankM} castShadow receiveShadow><cylinderGeometry args={[22, 22, 16, 40]} /></mesh>
          <mesh position={[0, 16.2, 0]} material={st}><cylinderGeometry args={[21.6, 21.6, 0.3, 40]} /></mesh>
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

export const World: React.FC<{ f: number; look: V3; lit?: number; shadowBox?: number; focus?: V3 | null; overlay?: React.ReactNode; children: React.ReactNode }> = ({ f, look, lit = 0, shadowBox = 40, focus, overlay, children }) => (
  <Freeze frame={f}>
    <DayStage sun={SUN} fog={{ near: 190, far: 950 }} fogColor="#e3dfd6" grade={{ base: "day", contrast: 0.46, saturation: 1.3, lift: -0.02, warmth: 0.07 }} shadowBox={shadowBox} shadowAt={[look[0], 0, look[2] * 0.5]} focus={focus === undefined ? look : focus} overlay={overlay}>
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


// ---- added by the animator (v-20261222-73): a continuous camera, fluid you can see, signs, vapour, the sieve, the road


/** the camera set while the frame is drawn, not after it: a page that seeks between far-apart frames (the animator's
 * strips) otherwise shows the pose of the frame it drew before */
export const CamNow: React.FC<{ pose: { pos: V3; look: V3; fov: number } }> = ({ pose }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const apply = () => {
    camera.position.set(...pose.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...pose.look);
    if (camera.fov !== pose.fov) { camera.fov = pose.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  };
  apply();
  useLayoutEffect(apply);
  return null;
};

export type PathKey = CamKey & { glide?: number };
/** a camera that never jumps: each key glides from wherever the camera is when it starts (not from the last key's
 * pose), keys sorted by time, a slow push over the beat (`push`, a fraction of the distance) and a light sway */
export function camPath(f: number, keys: PathKey[], glide = 24, push = 0.05, len = 150): { pos: V3; look: V3; fov: number } {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  const poseAt = (ff: number, n: number): { pos: V3; look: V3; fov: number } => {
    const k = ks[n]!;
    if (n === 0) return { pos: k.pos, look: k.look, fov: k.fov ?? 40 };
    if (ff < k.at) return poseAt(ff, n - 1);
    const from = poseAt(k.at, n - 1);
    const t = ease(clamp01((ff - k.at) / Math.max(1, k.glide ?? glide)));
    const mix = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    return { pos: mix(from.pos, k.pos), look: mix(from.look, k.look), fov: from.fov + ((k.fov ?? 40) - from.fov) * t };
  };
  const p = poseAt(f, ks.length - 1);
  const d = push * clamp01(f / len);
  const sway = (j: number) => Math.sin(f * 0.045 + j * 1.7) * 0.02 + Math.sin(f * 0.11 + j) * 0.008;
  const pos: V3 = [p.pos[0] + (p.look[0] - p.pos[0]) * d + sway(1), p.pos[1] + (p.look[1] - p.pos[1]) * d + sway(2), p.pos[2] + (p.look[2] - p.pos[2]) * d + sway(3)];
  return { pos, look: p.look, fov: p.fov };
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** the column's pipe runs, in the direction the fluid moves (same geometry as refinery.tsx draws them) */
export const PATHS = (() => {
  const top = COL.top + COL.head;
  const gas: V3[] = [[0, top - 0.2, 0], [0, top + 1.4, 0], [COL.r1 + 1.8, top + 1.4, -1.4], [COL.r1 + 1.8, 1.0, -1.4], [COL.r1 + 8, 1.0, -1.4]];
  const draw = (k: "naphtha" | "kero" | "diesel", i: number): V3[] => {
    const y = COL.draws[k].y;
    const e = nozzleEnd(Math.PI / 2, y, 0.8 + i * 0.1);
    const x0 = e[0] + 0.1, z = 0.9 - i * 0.9;
    return [[e[0] - 0.3, y, e[2]], [x0 + 0.8 + i * 0.6, y, e[2]], [x0 + 0.8 + i * 0.6, 3.2 + i * 0.5, z], [x0 + 14, 3.2 + i * 0.5, z]];
  };
  const bottoms: V3[] = [[0, COL.skirtTop - COL.head * 0.75, 0], [0, 1.4, 0], [COL.r0 + 0.6, 1.4, 0.9], [COL.r0 + 12, 1.4, 0.9]];
  const fx = -colR(COL.feedY);
  const feed: V3[] = [[-20, 2.2, 0], [fx - 3, 2.2, 0], [fx - 3, COL.feedY, 0], [fx - 0.2, COL.feedY, 0]];
  return { gas, naphtha: draw("naphtha", 0), kero: draw("kero", 1), diesel: draw("diesel", 2), bottoms, feed };
})();
export const PATH_R = { gas: 0.55, naphtha: 0.24, kero: 0.24, diesel: 0.24, bottoms: 0.36, feed: 0.5 };
/** what each run carries: colour and how it moves */
export const FLUID = {
  gas: { col: "#bfe9ff", hi: "#ffffff", lo: "#7cc3ea", speed: 0.5, glow: 0.7 },
  naphtha: { col: "#f7b500", hi: "#ffd84a", lo: "#d88400", speed: 0.28, glow: 0.75 },
  kero: { col: "#ff9f1a", hi: "#ffd27a", lo: "#c96a00", speed: 0.24, glow: 0.6 },
  diesel: { col: "#b8560e", hi: "#e48a3a", lo: "#6e2b05", speed: 0.2, glow: 0.45 },
  bottoms: { col: "#0b0807", hi: "#2a1d14", lo: "#020101", speed: 0.06, glow: 0.05 },
  feed: { col: "#0f0b08", hi: "#2e1f13", lo: "#030202", speed: 0.18, glow: 0.05 },
  vapour: { col: "#ff9a3a", hi: "#ffd08a", lo: "#ff5a10", speed: 0.6, glow: 1.0 },
};
export type FluidName = keyof typeof FLUID;

const texCache = new Map<string, THREE.CanvasTexture>();
function streakTex(key: string, col: string, hi: string, lo: string): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) { const c2 = hit.clone(); c2.needsUpdate = true; return c2; }
  const c = document.createElement("canvas");
  c.width = 512; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = col; g.fillRect(0, 0, 512, 64);
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, w = 20 + r() * 90, y = r() * 64, h = 4 + r() * 14;
    g.fillStyle = r() > 0.45 ? hi : lo;
    g.globalAlpha = 0.35 + r() * 0.5;
    g.beginPath(); g.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(x - 512, y, w / 2, h / 2, 0, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  const c2 = t.clone();
  c2.needsUpdate = true;
  return c2;
}

/** the fluid in a pipe run, seen through the pipe (an x-ray): a fat tube of moving fluid over the pipe, its front
 * running in from the start as `k` goes 0..1, a bright head at the front, a thin glass skin over it */
export const FlowLine: React.FC<{ run?: keyof typeof PATHS; pts?: V3[]; r?: number; fluid: FluidName; t: number; k: number; id?: string; glass?: boolean; scale?: number }> = ({ run, pts, r, fluid, t, k, id, glass = true, scale = 1.1 }) => {
  const P = pts ?? PATHS[run ?? "feed"];
  const R = (r ?? PATH_R[run ?? "feed"]) * scale;
  const key = id ?? `${run}-${fluid}`;
  const F = FLUID[fluid];
  const curve = useMemo(() => pipeCurve(P, R * 2.7), [key]);
  const len = useMemo(() => curve.getLength(), [curve]);
  const tube = useMemo(() => new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, Math.max(32, Math.round(len * 5)), R, 20, false), [curve, R]);
  const skin = useMemo(() => new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, Math.max(32, Math.round(len * 4)), R * 1.12, 20, false), [curve, R]);
  const tex = useMemo(() => streakTex(fluid, F.col, F.hi, F.lo), [fluid]);
  const dark = fluid === "bottoms" || fluid === "feed";
  // dark fluids: matt enough that the noon sky does not paint them grey; bright ones: little sun, their own glow, so
  // the tone curve keeps them saturated instead of washing them to cream
  const mat = useMemo(() => dark
    ? new THREE.MeshBasicMaterial({ map: tex, color: "#ffffff" })
    : new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.92, 0.92, 0.92) }), [tex]);
  // a faint glass haze only (a reflective skin, even at 5% opacity, turns a black fluid grey under the noon sky)
  const skinM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.07, depthWrite: false }), []);
  const head = useMemo(() => new THREE.MeshStandardMaterial({ color: F.hi, emissive: new THREE.Color(F.hi), emissiveIntensity: fluid === "bottoms" || fluid === "feed" ? 0.1 : 1.2, roughness: 0.2 }), [fluid]);
  tex.repeat.set(len / (R * 9), 1);
  tex.offset.x = -(t * F.speed) / (R * 9);
  const kk = clamp01(k);
  const idx = tube.index ? tube.index.count : 0;
  tube.setDrawRange(0, Math.round((idx * kk) / 6) * 6);
  if (kk < 0.005) return null;
  const hp = kk < 0.995 ? curve.getPointAt(Math.max(0.001, kk)) : null;
  return (
    <group>
      <mesh geometry={tube} material={mat} />
      {glass && !dark && <mesh geometry={skin} material={skinM} />}
      {hp && <mesh position={hp} material={head} scale={R * 1.15}><sphereGeometry args={[1, 16, 12]} /></mesh>}
    </group>
  );
};

/** a hanging enamel sign with one word on it, on two chains from a short bar; it drops in on `hit` with a swing that
 * settles, sways a little while it hangs and lifts out on `out` (frames) */
export const Tag: React.FC<{ at: V3; text: string; bg: string; fg?: string; f: number; hit: number; out?: number; w?: number; ry?: number }> = ({ at, text, bg, fg = "#ffffff", f, hit, out = 1e9, w = 2, ry = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 400;
    const g = c.getContext("2d")!;
    const rr = 60;
    g.fillStyle = "#1b1d20";
    g.beginPath(); g.roundRect(0, 0, 1024, 400, rr); g.fill();
    g.fillStyle = bg;
    g.beginPath(); g.roundRect(18, 18, 988, 364, rr - 14); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 8;
    g.beginPath(); g.roundRect(40, 40, 944, 320, rr - 24); g.stroke();
    let size = 230;
    g.font = `700 ${size}px Poppins, sans-serif`;
    while (g.measureText(text).width > 860 && size > 60) { size -= 8; g.font = `700 ${size}px Poppins, sans-serif`; }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 16; g.strokeStyle = "rgba(0,0,0,0.45)"; g.strokeText(text, 512, 214);
    g.fillStyle = fg; g.fillText(text, 512, 214);
    for (const [x, y] of [[70, 70], [954, 70], [70, 330], [954, 330]]) { g.fillStyle = "#d8d8d2"; g.beginPath(); g.arc(x!, y!, 16, 0, Math.PI * 2); g.fill(); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, bg, fg]);
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.15, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.28 }), [tex]);
  const chainM = useMemo(() => steel("#5a5f64"), []);
  if (f < hit) return null;
  const u = f - hit;
  const drop = 1 - Math.exp(-u / 4) * Math.cos(u * 0.5);   // falls in, bounces once, settles
  const leave = clamp01((f - out) / 10);
  if (leave >= 1) return null;
  const h = w * 0.39;
  const swing = 0.32 * Math.exp(-u / 14) * Math.sin(u * 0.38) + 0.025 * Math.sin(f * 0.07);
  const y = at[1] + (1 - Math.min(1.15, drop)) * h * 2.2 + leave * h * 3;
  const sc = 1 - leave;
  return (
    <group position={[at[0], y, at[2]]} rotation-y={ry} scale={sc}>
      <mesh position={[0, h * 0.95, 0]} material={chainM}><boxGeometry args={[w * 0.75, 0.06 * w, 0.06 * w]} /></mesh>
      <group position={[0, h * 0.95, 0]} rotation-z={swing}>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * w * 0.33, -h * 0.25, 0]} rotation-z={sd * 0.12} material={chainM}><cylinderGeometry args={[0.012 * w, 0.012 * w, h * 0.5, 5]} /></mesh>
        ))}
        <mesh position={[0, -h * 0.5 - h / 2 + 0.02, 0]} material={plate} castShadow><boxGeometry args={[w, h, 0.03 * w]} /></mesh>
      </group>
    </group>
  );
};

let puffTex: THREE.CanvasTexture | null = null;
function softTex(): THREE.CanvasTexture {
  if (puffTex) return puffTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  puffTex = new THREE.CanvasTexture(c);
  return puffTex;
}

/** soft puffs of vapour or steam rising from `at` along `dir`, growing and fading as they go; `k` how strong, `col`
 * at the start blending to `col2` at the end (hot orange that cools to pale blue), `glow` additive */
export const Plume: React.FC<{ at: V3; t: number; k: number; col: string; col2?: string; n?: number; rise?: number; spread?: number; size?: number; seed?: number; dir?: V3; rate?: number; glow?: boolean; opacity?: number }> = ({ at, t, k, col, col2, n = 12, rise = 3, spread = 0.6, size = 0.6, seed = 0, dir = [0, 1, 0], rate = 0.02, glow = false, opacity = 0.7 }) => {
  const mats = useMemo(() => Array.from({ length: n }, () => new THREE.SpriteMaterial({ map: softTex(), transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending })), [n, glow]);
  if (k < 0.01) return null;
  const c1 = new THREE.Color(col), c2 = new THREE.Color(col2 ?? col);
  return (
    <group>
      {mats.map((m, i) => {
        const ph = (t * rate + i / n + seed * 0.37) % 1;
        const a = i * 2.39996 + seed;
        const lat = spread * (0.3 + ph);
        m.color.copy(c1).lerp(c2, ph);
        m.opacity = clamp01(k) * opacity * Math.sin(Math.PI * Math.min(1, ph * 1.3)) * (ph < 0.92 ? 1 : (1 - ph) / 0.08);
        const s = size * (0.45 + 1.1 * ph);
        return <sprite key={i} material={m} position={[at[0] + dir[0] * ph * rise + Math.cos(a) * lat, at[1] + dir[1] * ph * rise + Math.sin(a * 1.3) * lat * 0.3, at[2] + dir[2] * ph * rise + Math.sin(a) * lat]} scale={[s, s, s]} />;
      })}
    </group>
  );
};

/** a stream of liquid falling from `a` straight down to `b` (y below), its surface sliding down; `k` 0..1 the stream
 * reaches from the top toward the bottom, `w` width at the top */
export const FallStream: React.FC<{ a: V3; yEnd: number; t: number; k: number; fluid: FluidName; w?: number }> = ({ a, yEnd, t, k, fluid, w = 0.35 }) => {
  const F = FLUID[fluid];
  const tex = useMemo(() => streakTex(`fall-${fluid}`, F.col, F.hi, F.lo), [fluid]);
  const mat = useMemo(() => new THREE.MeshLambertMaterial({ map: tex }), [tex]);
  const H = (a[1] - yEnd) * clamp01(k);
  tex.rotation = Math.PI / 2;
  tex.repeat.set(1.2, H / 1.5 + 0.01);
  tex.offset.y = t * F.speed * 0.6;
  if (H < 0.02) return null;
  return (
    <mesh position={[a[0], a[1] - H / 2, a[2]]} material={mat}>
      <cylinderGeometry args={[w / 2, w * 0.36, H, 18, 1, true]} />
    </mesh>
  );
};

let meshTexC: THREE.CanvasTexture | null = null;
function meshTex(): THREE.CanvasTexture {
  if (meshTexC) return meshTexC;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = "#ffffff"; g.lineWidth = 5;
  for (let i = 0; i <= 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  meshTexC = new THREE.CanvasTexture(c);
  meshTexC.wrapS = meshTexC.wrapT = THREE.RepeatWrapping;
  meshTexC.repeat.set(6, 3);
  return meshTexC;
}

/** a giant kitchen sieve (छन्नी): a steel bowl of fine wire mesh in a rolled rim, a handle with a hanging loop and a
 * hook on the far side; `k` it swings in from above, `shake` a hit that jolts it, `stain` darkens the mesh */
export const Sieve: React.FC<{ at: V3; R?: number; k: number; shake?: number; stain?: number; f: number }> = ({ at, R = 1.4, k, shake = 0, stain = 0, f }) => {
  const rimM = useMemo(() => steel("#cfd3d6"), []);
  const meshM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9aa0a6", metalness: 0.7, roughness: 0.35, alphaMap: meshTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), []);
  meshM.color.set(new THREE.Color("#9aa0a6").lerp(new THREE.Color("#2a1d12"), stain));
  const handleM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2b2e", roughness: 0.6 }), []);
  if (k < 0.01) return null;
  const jolt = shake * Math.sin(f * 1.3) * 0.05;
  return (
    <group position={[at[0], at[1] + (1 - k) * 4, at[2]]} rotation-x={(1 - k) * -0.9 + jolt} rotation-z={jolt * 0.6}>
      {/* the bowl: a shallow mesh dome hanging under the rim */}
      <mesh rotation-x={Math.PI} material={meshM} scale={[1, 0.55, 1]}><sphereGeometry args={[R, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh rotation-x={Math.PI / 2} material={rimM} castShadow><torusGeometry args={[R, 0.07, 10, 48]} /></mesh>
      <mesh position={[0, -0.04, 0]} rotation-x={Math.PI / 2} material={rimM}><torusGeometry args={[R - 0.06, 0.03, 6, 48]} /></mesh>
      {/* handle: a steel neck and a black grip with its hanging ring */}
      <mesh position={[R + 0.5, 0.05, 0]} rotation-z={Math.PI / 2 - 0.08} material={rimM} castShadow><cylinderGeometry args={[0.05, 0.06, 1.0, 10]} /></mesh>
      <mesh position={[R + 1.6, 0.13, 0]} rotation-z={Math.PI / 2 - 0.08} material={handleM} castShadow><cylinderGeometry args={[0.1, 0.11, 1.3, 14]} /></mesh>
      <mesh position={[R + 2.35, 0.18, 0]} rotation-y={Math.PI / 2} material={rimM}><torusGeometry args={[0.13, 0.025, 6, 18]} /></mesh>
      {/* the hook ear opposite the handle */}
      <mesh position={[-R - 0.18, 0, 0]} rotation-x={Math.PI / 2} material={rimM}><torusGeometry args={[0.14, 0.03, 6, 16, Math.PI]} /></mesh>
    </group>
  );
};

/** an open-top steel drum the stream falls into, its black level rising on `level` (0..1) with a ripple ring */
export const Drum: React.FC<{ at: V3; level: number; f: number; R?: number; H?: number; fluid?: FluidName }> = ({ at, level, f, R = 1.0, H = 1.8, fluid = "feed" }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2f6fb0", roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide }), []);
  const rib = useMemo(() => steel("#26598d"), []);
  const liq = useMemo(() => new THREE.MeshPhongMaterial({ color: FLUID[fluid].col, specular: new THREE.Color("#3a3530"), shininess: 40 }), [fluid]);
  const y = 0.15 + (H - 0.35) * clamp01(level);
  const ring = (f * 0.04) % 1;
  return (
    <group position={at}>
      <mesh position={[0, H / 2, 0]} material={body} castShadow receiveShadow><cylinderGeometry args={[R, R, H, 36, 1, true]} /></mesh>
      <mesh position={[0, 0.05, 0]} material={body}><cylinderGeometry args={[R, R, 0.1, 36]} /></mesh>
      {[0.33, 0.66].map((k) => <mesh key={k} position={[0, H * k, 0]} rotation-x={Math.PI / 2} material={rib}><torusGeometry args={[R + 0.02, 0.04, 6, 36]} /></mesh>)}
      <mesh position={[0, H, 0]} rotation-x={Math.PI / 2} material={rib}><torusGeometry args={[R, 0.045, 6, 36]} /></mesh>
      {level > 0.01 && <mesh position={[0, y, 0]} rotation-x={-Math.PI / 2} material={liq}><circleGeometry args={[R - 0.02, 36]} /></mesh>}
      {level > 0.01 && <mesh position={[0.1, y + 0.01, 0]} rotation-x={-Math.PI / 2} scale={0.2 + ring * 0.7}><ringGeometry args={[0.9, 1, 32]} /><meshBasicMaterial color="#6a5240" transparent opacity={0.5 * (1 - ring)} /></mesh>}
    </group>
  );
};

/** a glow inside the opened column: hot orange low, cool blue high (`k` how strong, `upTo` 0..1 how far up it has
 * climbed), drawn as an additive core behind the trays */
export const HeatCore: React.FC<{ k: number; upTo?: number; from?: number }> = ({ k, upTo = 1, from = 0 }) => {
  const g = useMemo(() => {
    const geo = new THREE.CylinderGeometry(COL.r1 - 0.4, COL.r0 - 0.5, COL.top - COL.skirtTop, 24, 40, true);
    const pos = geo.getAttribute("position");
    const cols = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const c = heatCol(pos.getY(i) + (COL.top + COL.skirtTop) / 2);
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    return geo;
  }, []);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  m.opacity = 0.5 * clamp01(k);
  if (k < 0.01) return null;
  const H = (COL.top - COL.skirtTop) * clamp01(upTo);
  if (from > 0) m.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -from)];
  return (
    <group position={[0, COL.skirtTop, 0]} scale={[1, Math.max(0.001, clamp01(upTo)), 1]}>
      <mesh geometry={g} material={m} position={[0, (COL.top - COL.skirtTop) / 2, 0]} />
      {void H}
    </group>
  );
};

/** the new road: a gravel bed between Indian black-and-white kerb stones, hot tar pouring from the bottoms line's
 * end and spreading along it (`pour`, `spread` 0..1), steam off it, then white lines painted on (`lines`) */
export const TarRoad: React.FC<{ t: number; pour: number; spread: number; lines?: number; len?: number; w?: number }> = ({ t, pour, spread, lines = 0, len = 70, w = 7 }) => {
  const tar = useMemo(() => new THREE.MeshLambertMaterial({ color: "#151210" }), []);
  const wet = useMemo(() => new THREE.MeshPhongMaterial({ color: "#0c0a09", specular: new THREE.Color("#3a3530"), shininess: 40 }), []);
  const gravel = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#8f877c"; g.fillRect(0, 0, 256, 256);
    let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) { const v = 90 + r() * 110; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(w / 2, len / 2); tx.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tx, roughness: 1 });
  }, [len, w]);
  const kerbW = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f2f0ea", roughness: 0.8 }), []);
  const kerbB = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1d1d1d", roughness: 0.8 }), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f8f6f0", roughness: 0.6, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.15 }), []);
  const [px, py, pz] = PIPE_END;
  const x0 = px + 1.2, z0 = pz + 1.6;         // the road runs from the pipe's end toward +z, clear of the rack
  const L = len * clamp01(spread);
  const kerbs = Math.floor(len / 1.2);
  return (
    <group>
      {/* the spout: the bottoms line turns down at its end */}
      <mesh position={[px + 0.6, py, pz]} rotation-z={Math.PI / 2} material={kerbB}><cylinderGeometry args={[0.38, 0.38, 1.2, 16]} /></mesh>
      <mesh position={[px + 1.2, py - 0.25, pz]} material={kerbB}><cylinderGeometry args={[0.36, 0.3, 0.7, 16]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[x0, 0.02, z0 + len / 2 - 2]} material={gravel} receiveShadow><planeGeometry args={[w, len + 4]} /></mesh>
      {Array.from({ length: kerbs }, (_, i) => [-1, 1].map((sd) => (
        <mesh key={`${i}${sd}`} position={[x0 + sd * (w / 2 + 0.18), 0.14, z0 - 1.4 + i * 1.2 + 0.6]} material={i % 2 ? kerbB : kerbW} castShadow receiveShadow><boxGeometry args={[0.3, 0.28, 1.16]} /></mesh>
      )))}
      {/* the falling tar and the pool under it */}
      {pour > 0.01 && <FallStream a={[px + 1.2, py - 0.55, pz]} yEnd={0.05} t={t} k={clamp01(pour * 1.5)} fluid="bottoms" w={0.5} />}
      {pour > 0.01 && <mesh rotation-x={-Math.PI / 2} position={[x0, 0.05, pz + 0.6]} material={wet} scale={[1, 1, 1]}><circleGeometry args={[0.6 + 2.6 * clamp01(pour), 40]} /></mesh>}
      {L > 0.05 && <mesh position={[x0, 0.09, z0 + L / 2 - 1.4]} material={tar} receiveShadow><boxGeometry args={[w - 0.1, 0.12, L]} /></mesh>}
      {L > 0.05 && spread < 1 && <mesh position={[x0, 0.09, z0 + L - 1.4]} scale={[w / 2 - 0.05, 1, 1.4]} material={wet}><cylinderGeometry args={[1, 1, 0.12, 32, 1, false, -Math.PI / 2, Math.PI]} /></mesh>}
      {lines > 0.01 && [-1, 1].map((sd) => (
        <mesh key={sd} position={[x0 + sd * (w / 2 - 0.45), 0.155, z0 - 1.2 + (len * lines) / 2]} material={paint}><boxGeometry args={[0.18, 0.01, len * lines]} /></mesh>
      ))}
      {lines > 0.01 && Array.from({ length: Math.floor((len * lines) / 5) }, (_, i) => (
        <mesh key={i} position={[x0, 0.156, z0 + 0.6 + i * 5]} material={paint}><boxGeometry args={[0.16, 0.01, 2.6]} /></mesh>
      ))}
      {/* steam off the hot tar, near the front */}
      <Plume at={[x0, 0.3, z0 + Math.max(0, L - 4)]} t={t} k={pour * (1 - 0.6 * lines)} col="#f4f1ea" n={10} rise={3} spread={2.4} size={1.6} rate={0.025} opacity={0.4} />
      <Plume at={[x0, 0.3, pz + 0.6]} t={t + 13} k={pour} col="#f4f1ea" n={8} rise={2.6} spread={0.9} size={1.2} rate={0.03} seed={3} opacity={0.45} />
    </group>
  );
};

/** the figure painted on the cladding, fitted to the patch: big figure, the unit under it */
export const PaintedFigure2: React.FC<{ y: number; text: string; sub: string; k: number; span?: number; h?: number }> = ({ y, text, sub, k, span = 2.3, h = 7 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 1024;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 1024, 1024);
    g.textAlign = "center"; g.textBaseline = "middle";
    let s1 = 470; g.font = `800 ${s1}px Poppins, sans-serif`;
    while (g.measureText(text).width > 900 && s1 > 100) { s1 -= 10; g.font = `800 ${s1}px Poppins, sans-serif`; }
    g.fillStyle = "#c8341c"; g.fillText(text, 512, 390);
    let s2 = 190; g.font = `700 ${s2}px Poppins, sans-serif`;
    while (g.measureText(sub).width > 980 && s2 > 40) { s2 -= 6; g.font = `700 ${s2}px Poppins, sans-serif`; }
    g.fillStyle = "#14325c"; g.fillText(sub, 512, 800);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  if (k < 0.01) return null;
  const R = COL.r1 + 0.135;
  return (
    <mesh position={[0, y, 0]} scale={[1, 0.6 + 0.4 * clamp01(k), 1]}>
      <cylinderGeometry args={[R, R, h, 48, 1, true, -span / 2, span]} />
      <meshStandardMaterial map={tex} transparent opacity={clamp01(k)} roughness={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};

/** the crude spout for the sieve what-if: a branch off the feed line rising, over and down, with a gate valve */
export const SPOUT_PTS: V3[] = [[-15, 2.2, 0], [-15, 7.2, 0], [-15, 7.2, 3.2], [-15, 6.3, 3.2]];
export const Spout: React.FC<{ k: number }> = ({ k }) => {
  const st = useMemo(() => steel("#8c9399"), []);
  const valve = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2f7d3a", roughness: 0.5, metalness: 0.3 }), []);
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c02a1e", roughness: 0.5 }), []);
  const curve = useMemo(() => pipeCurve(SPOUT_PTS, 0.6), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, 60, 0.3, 16, false), [curve]);
  if (k < 0.01) return null;
  return (
    <group scale={[1, 1, 1]}>
      <mesh geometry={tube} material={st} castShadow />
      <group position={[-15, 4.6, 0]}>
        <mesh material={valve} castShadow><boxGeometry args={[0.7, 0.8, 0.7]} /></mesh>
        <mesh position={[0, 0, 0.6]} material={valve}><cylinderGeometry args={[0.08, 0.08, 0.6, 8]} /></mesh>
        <mesh position={[0, 0, 0.92]} rotation-x={Math.PI / 2} material={red}><torusGeometry args={[0.34, 0.05, 8, 24]} /></mesh>
      </group>
      <mesh position={[-15, 6.25, 3.2]} material={st}><cylinderGeometry args={[0.42, 0.42, 0.12, 18]} /></mesh>
    </group>
  );
};

/** the heavy residue's own surface in the bottom head: a black, slow, glossy pool with lazy rings, and a blob that
 * heaves up out of it on `lift` (0..1: up, stretch, fall back) with a splash ring when it lands */
export const HeavyPool: React.FC<{ y: number; R: number; f: number; lift?: number; heave?: number }> = ({ y, R, f, lift = 0, heave = 0 }) => {
  const black = useMemo(() => new THREE.MeshPhongMaterial({ color: "#0a0807", specular: new THREE.Color("#9a7050"), shininess: 30, emissive: new THREE.Color("#1a0d05") }), []);
  const ringM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#5a4030", transparent: true, depthWrite: false }), []);
  const sheenM = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffb070", transparent: true, opacity: 0.22, depthWrite: false, map: softTex() }), []);
  const up = Math.sin(clamp01(lift) * Math.PI);
  const land = clamp01((lift - 0.75) / 0.25);
  const ring = (f * 0.012) % 1;
  ringM.opacity = 0.45 * (1 - ring);
  const yy = y + heave * 0.12 * Math.sin(f * 0.25) * Math.exp(-0.02 * f);
  return (
    <group>
      <mesh position={[0, yy, 0]} rotation-x={-Math.PI / 2} material={black}><circleGeometry args={[R, 48]} /></mesh>
      <mesh position={[0.6, yy + 0.01, 0.8]} rotation-x={-Math.PI / 2} scale={0.3 + ring * 1.6} material={ringM}><ringGeometry args={[0.92, 1, 40]} /></mesh>
      {/* the glossy sheen: the hot glow above caught as a soft streak on the black surface */}
      <mesh position={[-0.6, yy + 0.015, -0.4]} rotation-x={-Math.PI / 2} rotation-z={0.5} scale={[1.6, 0.35, 1]} material={sheenM}><circleGeometry args={[1, 32]} /></mesh>
      {lift > 0.001 && lift < 0.999 && (
        <group position={[0, yy, 1.2]}>
          <mesh position={[0, up * 1.9, 0]} scale={[0.75 - 0.2 * up, 0.75 + 0.45 * up, 0.75 - 0.2 * up]} material={black}><sphereGeometry args={[1, 24, 18]} /></mesh>
          <mesh position={[-0.25, up * 1.9 + 0.35 + 0.2 * up, 0.45]} scale={[0.18, 0.28, 0.1]} material={sheenM}><sphereGeometry args={[1, 12, 10]} /></mesh>
          <mesh position={[0, up * 0.95, 0]} scale={[0.42, Math.max(0.01, up * 0.95), 0.42]} material={black}><cylinderGeometry args={[0.6, 1, 2, 16]} /></mesh>
        </group>
      )}
      {land > 0 && land < 1 && <mesh position={[0, yy + 0.02, 1.2]} rotation-x={-Math.PI / 2} scale={0.4 + land * 1.8} material={ringM}><ringGeometry args={[0.8, 1, 40]} /></mesh>}
    </group>
  );
};

/** a road roller (the tandem kind that finishes bitumen on Indian roads), facing +z, about 4.5 m long: a yellow
 * bevelled body on two smooth steel drums held in black frames, an engine hood with louvres and an exhaust stack,
 * the operator's seat, steering column and wheel under a four-post canopy, the water tank on top, warning beacon,
 * scraper bars on each drum; `roll` the distance travelled (drums turn with it), `t` engine shake */
export const Roller: React.FC<{ at: V3; roll: number; t: number; s?: number }> = ({ at, roll, t, s = 1 }) => {
  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f2b705", roughness: 0.45, metalness: 0.2 }), []);
  const drumM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9bcbf", roughness: 0.25, metalness: 0.9 }), []);
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1d1e20", roughness: 0.6, metalness: 0.3 }), []);
  const grey = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a4e52", roughness: 0.5, metalness: 0.5 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff7a00", emissive: new THREE.Color("#ff7a00"), emissiveIntensity: 0.8 }), []);
  const R = 0.62, W = 1.7;
  const ang = roll / R;
  const shake = Math.sin(t * 2.1) * 0.006;
  const drum = (z: number) => (
    <group key={z} position={[0, R, z]}>
      <group rotation-x={ang}>
        <mesh rotation-z={Math.PI / 2} material={drumM} castShadow receiveShadow><cylinderGeometry args={[R, R, W, 40]} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (W / 2 + 0.01), 0, 0]} rotation-z={Math.PI / 2} material={grey}><cylinderGeometry args={[R * 0.55, R * 0.55, 0.04, 24]} /></mesh>)}
        {[-1, 1].map((sd) => [0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={`${sd}${i}`} position={[sd * (W / 2 + 0.03), Math.cos((i / 6) * Math.PI * 2) * R * 0.4, Math.sin((i / 6) * Math.PI * 2) * R * 0.4]} rotation-z={Math.PI / 2} material={black}><cylinderGeometry args={[0.04, 0.04, 0.04, 8]} /></mesh>
        )))}
      </group>
      {/* the drum's frame and the scraper bar */}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * (W / 2 + 0.12), 0.15, 0]} material={black} castShadow><boxGeometry args={[0.12, 0.7, 1.5]} /></mesh>)}
      <mesh position={[0, 0.1, z > 0 ? R + 0.05 : -R - 0.05]} material={black}><boxGeometry args={[W, 0.06, 0.08]} /></mesh>
    </group>
  );
  return (
    <group position={[at[0], at[1] + shake, at[2]]} scale={s}>
      {drum(1.5)}
      {drum(-1.5)}
      {/* chassis and the engine hood (rear) */}
      <mesh position={[0, 1.35, 0]} material={yellow} castShadow><BoxR w={W + 0.2} h={0.5} d={2.4} /></mesh>
      <mesh position={[0, 1.85, -1.05]} material={yellow} castShadow><BoxR w={W} h={0.6} d={1.2} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[W / 2 + 0.005, 1.85, -1.45 + i * 0.2]} material={black}><boxGeometry args={[0.02, 0.35, 0.06]} /></mesh>)}
      <mesh position={[-0.55, 2.6, -1.3]} material={black}><cylinderGeometry args={[0.06, 0.06, 1.0, 10]} /></mesh>
      <mesh position={[-0.55, 3.12, -1.3]} material={black}><cylinderGeometry args={[0.08, 0.06, 0.08, 10]} /></mesh>
      {/* water tank (front) */}
      <mesh position={[0, 1.85, 0.95]} material={yellow} castShadow><BoxR w={W} h={0.55} d={0.9} /></mesh>
      <mesh position={[0.4, 2.16, 0.95]} material={black}><cylinderGeometry args={[0.12, 0.12, 0.08, 16]} /></mesh>
      {/* operator platform, seat, steering */}
      <mesh position={[0, 1.65, 0.0]} material={black}><boxGeometry args={[W, 0.06, 0.9]} /></mesh>
      <mesh position={[0, 1.95, -0.25]} material={black} castShadow><BoxR w={0.6} h={0.14} d={0.5} /></mesh>
      <mesh position={[0, 2.25, -0.48]} material={black}><BoxR w={0.6} h={0.5} d={0.1} /></mesh>
      <mesh position={[0, 2.05, 0.35]} rotation-x={-0.5} material={grey}><cylinderGeometry args={[0.04, 0.05, 0.8, 10]} /></mesh>
      <mesh position={[0, 2.42, 0.55]} rotation-x={Math.PI / 2 - 0.5} material={black}><torusGeometry args={[0.2, 0.025, 8, 24]} /></mesh>
      {/* the canopy */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a! * (W / 2 - 0.05), 2.6, b! * 0.55]} material={black}><cylinderGeometry args={[0.035, 0.035, 1.9, 8]} /></mesh>)}
      <mesh position={[0, 3.58, 0]} material={yellow} castShadow><BoxR w={W + 0.25} h={0.08} d={1.5} /></mesh>
      <mesh position={[0.6, 3.72, -0.5]} material={glass}><cylinderGeometry args={[0.09, 0.1, 0.2, 14]} /></mesh>
    </group>
  );
};
/** a box with softened edges (a few bevel segments), centred */
const BoxR: React.FC<{ w: number; h: number; d: number; r?: number }> = ({ w, h, d, r = 0.06 }) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    const x = w / 2 - r, y = h / 2 - r;
    sh.moveTo(-x, -h / 2); sh.lineTo(x, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); sh.lineTo(w / 2, y);
    sh.quadraticCurveTo(w / 2, h / 2, x, h / 2); sh.lineTo(-x, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, y);
    sh.lineTo(-w / 2, -y); sh.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 4 });
    geo.translate(0, 0, -(d - 2 * r) / 2);
    return geo;
  }, [w, h, d, r]);
  return <primitive object={g} attach="geometry" />;
};

/** only a few of the column's trays (a close inside view stays readable), no bubbles */
export const FewTrays: React.FC<{ t: number; only: [number, number]; level?: (i: number) => number; glow?: number }> = ({ t, only, level, glow = 0 }) => {
  const mats = useRefineryMats();
  return <Trays mats={mats} t={t} level={level} bubble={() => 0} only={only} glow={glow} />;
};

/** one travelling cloud of vapour: a cluster of soft puffs around `at`, churning, coloured `col` (hot orange to cool
 * blue as the caller blends it), `size` metres across, `k` how solid */
export const Cloud: React.FC<{ at: V3; t: number; k: number; col: string; size?: number; n?: number }> = ({ at, t, k, col, size = 1.2, n = 9 }) => {
  const mats = useMemo(() => Array.from({ length: n }, () => new THREE.SpriteMaterial({ map: softTex(), transparent: true, depthWrite: false })), [n]);
  if (k < 0.01) return null;
  const c = new THREE.Color(col);
  return (
    <group position={at}>
      {mats.map((m, i) => {
        const a = i * 2.39996 + t * 0.06;
        const r = size * 0.32 * (0.4 + ((i * 37) % 10) / 16);
        m.color.copy(c).offsetHSL(0, 0, ((i % 3) - 1) * 0.06);
        m.opacity = clamp01(k) * 0.85;
        const sc = size * (0.55 + 0.25 * Math.sin(t * 0.09 + i));
        return <sprite key={i} material={m} position={[Math.cos(a) * r, Math.sin(a * 1.4) * r * 0.6, Math.sin(a) * r]} scale={[sc, sc, sc]} />;
      })}
    </group>
  );
};

export const useMats = useRefineryMats;

export default {};
