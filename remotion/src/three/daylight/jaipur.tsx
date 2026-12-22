// The Jantar Mantar courtyard, Jaipur (first made for v-20261222-74): the Samrat Yantra (samrat.tsx) on pale stone
// paving between lawns, the compound's ochre walls with their crenellations, other instruments of the observatory in
// the distance (sunken hemispheres, round open towers, smaller wall-dials), neem trees, the Nahargarh ridge beyond;
// and the pieces its beats act with: an open human hand that lays flat on the stone, visitors, a big ?, ghost clock
// hands and a ghost gear that flash and fade, a thread across a small dial, a dusk sky with the pole star and a beam,
// ghost storeys of a building, a stone plaque, and a figure carved into the stone. The sun is a prop: `sunAt(ha)`
// (samrat.tsx) puts it where the hour angle puts it, so the gnomon's real shadow falls on the scale and moves.
// Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import * as THREE from "three";
import { Cam, camAt, k01 } from "./rack";
import type { CamKey } from "./rack";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { QuestionMark } from "./freight";
import { SY, edgeAt, scaleAt, sunAt, eqDown, polar } from "./samrat";

export { Cam, camAt, k01, QuestionMark };
export type { CamKey };

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the morning hour angle the story keeps (about 9 am solar time), and how far it may run in a beat */
export const HA0 = -0.85;

/** where a hour angle's shadow falls on the west scale */
export const shadowPoint = (ha: number, r = SY.R, s = 0): V3 => scaleAt(-1, Math.PI / 2 - Math.abs(ha), r, s);

// ---- the place ----------------------------------------------------------------------------------------------

const Courtyard: React.FC = () => {
  const paving = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9ccb2", roughness: 0.9 }), []);
  const joint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9ab90", roughness: 1 }), []);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7f9a52", roughness: 1 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8b56f", roughness: 0.9 }), []);
  const pink = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9826a", roughness: 0.9 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4f6b2e", roughness: 0.95 }), []);
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b4632", roughness: 1 }), []);
  const hill = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9b8a6c", roughness: 1 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.41, 0]} material={lawn} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.4, -2]} material={paving} receiveShadow><planeGeometry args={[90, 110]} /></mesh>
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={`x${i}`} rotation-x={-Math.PI / 2} position={[-45 + i * 4.3, -0.395, -2]} material={joint}><planeGeometry args={[0.06, 110]} /></mesh>
      ))}
      {/* the compound walls with crenellations, and a gate */}
      {[[-70, 0, 0.0], [70, 0, 0.0], [0, -80, Math.PI / 2], [0, 60, Math.PI / 2]].map(([x, z, r], i) => (
        <group key={i} position={[x!, 0, z!]} rotation-y={r!}>
          <mesh position={[0, 2.6, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[1.2, 6, 160]} /></mesh>
          {Array.from({ length: 40 }, (_, k) => <mesh key={k} position={[0, 5.9, -78 + k * 4]} material={pink}><boxGeometry args={[1.25, 0.8, 1.6]} /></mesh>)}
        </group>
      ))}
      {/* other instruments of the observatory, far off */}
      {[[-40, -50], [-28, -50]].map(([x, z], i) => (
        <group key={`jp${i}`} position={[x!, -0.4, z!]}>
          <mesh material={wall}><cylinderGeometry args={[5.5, 5.5, 1.2, 32]} /></mesh>
          <mesh position={[0, 0.62, 0]} rotation-x={Math.PI}><sphereGeometry args={[5.2, 24, 10, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color="#efe6d2" roughness={0.6} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {[[40, -48], [52, -48]].map(([x, z], i) => (
        <group key={`ry${i}`} position={[x!, 0, z!]}>
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[Math.sin((k / 12) * TAU) * 6, 3, Math.cos((k / 12) * TAU) * 6]} material={wall} castShadow><boxGeometry args={[1.2, 6.4, 1.2]} /></mesh>
          ))}
          <mesh position={[0, 6.3, 0]} rotation-x={Math.PI / 2} material={pink}><torusGeometry args={[6, 0.5, 6, 40]} /></mesh>
          <mesh position={[0, 3, 0]} material={wall}><cylinderGeometry args={[0.6, 0.6, 6, 12]} /></mesh>
        </group>
      ))}
      <group position={[-46, 0, 18]} rotation-y={0.1}>
        <mesh position={[0, 3.5, 0]} material={wall} castShadow><boxGeometry args={[1.2, 7, 12]} /></mesh>
      </group>
      {/* neem trees */}
      {[[-30, 25], [-55, -20], [34, 30], [58, 8], [-18, 45], [22, -66], [-60, -60]].map(([x, z], i) => (
        <group key={`t${i}`} position={[x!, -0.4, z!]}>
          <mesh position={[0, 2.2, 0]} material={bark} castShadow><cylinderGeometry args={[0.35, 0.5, 4.4, 8]} /></mesh>
          {[[0, 5.6, 0, 3.2], [1.6, 5, 0.8, 2.4], [-1.4, 5.2, -0.6, 2.6], [0.3, 6.8, -0.4, 2.2]].map(([a, b, c, r], k) => (
            <mesh key={k} position={[a!, b!, c!]} material={leaf} castShadow><icosahedronGeometry args={[r!, 1]} /></mesh>
          ))}
        </group>
      ))}
      {/* the Nahargarh ridge to the north */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`h${i}`} position={[-260 + i * 65, -6, -420 - (i % 3) * 30]} scale={[60, 38 + (i % 4) * 12, 40]} material={hill}><sphereGeometry args={[1, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
      ))}
    </group>
  );
};

/** the courtyard under a sun at hour angle `ha`; `dusk` 0..1 darkens the sky toward evening; `shadowAt` centres the sun's
 * shadow box (default: on the ground under the look point; a close-up of the raised scale passes the look point itself so
 * the gnomon's shadow edge is drawn on it) */
export const World: React.FC<{ f: number; look: V3; ha?: number; shadowBox?: number; focus?: V3 | null; dusk?: number; shadowAt?: V3; children: React.ReactNode }> = ({
  f, look, ha = HA0, shadowBox = 30, focus, dusk = 0, shadowAt, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={sunAt(ha, 40)} fog={{ near: 160, far: 900 }} fogColor={dusk > 0.01 ? new THREE.Color("#e8d6bd").lerp(new THREE.Color("#5b4a6a"), dusk).getStyle() : "#e8d6bd"}
      shadowBox={shadowBox} shadowAt={shadowAt ?? [look[0], 0, look[2]]} focus={focus === undefined ? null : focus} exposure={1.35 - 0.7 * dusk} quality="fast" softShadows={0}>
      <Courtyard />
      {children}
    </DayStage>
  </Freeze>
);

// ---- the pieces the beats act with ----------------------------------------------------------------------------

const skin = () => new THREE.MeshStandardMaterial({ color: "#9a6544", roughness: 0.55 });

/** an open right hand, palm down, fingers along +x of its frame; `spread` 0..1 opens the fingers; laid at `at` on a
 * surface whose normal is `n` and whose "along" direction is `along` */
export const Hand: React.FC<{ at: V3; n: V3; along: V3; s?: number; lift?: number; spread?: number }> = ({ at, n, along, s = 1, lift = 0, spread = 1 }) => {
  const m = useMemo(skin, []);
  const nail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9b7a1", roughness: 0.3 }), []);
  const q = useMemo(() => {
    const N = new THREE.Vector3(...n).normalize();
    const A = new THREE.Vector3(...along).normalize();
    const B = new THREE.Vector3().crossVectors(N, A).normalize();
    const A2 = new THREE.Vector3().crossVectors(B, N).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A2, N, B));
  }, [n[0], n[1], n[2], along[0], along[1], along[2]]);
  const fingers: [number, number, number, number][] = [
    [0.04, 0.035, 0.085, 0.0], [0.045, 0.012, 0.095, 0.0], [0.042, -0.012, 0.09, 0.0], [0.036, -0.034, 0.07, 0.0], [-0.03, 0.055, 0.065, 0.9],
  ];
  return (
    <group position={[at[0] + n[0] * (0.012 + lift), at[1] + n[1] * (0.012 + lift), at[2] + n[2] * (0.012 + lift)]} quaternion={q} scale={s}>
      {/* palm, the heel of the hand, the wrist and forearm going back */}
      <mesh material={m} castShadow scale={[0.085, 0.022, 0.08]}><sphereGeometry args={[0.5, 20, 12]} /></mesh>
      <mesh position={[-0.045, 0.004, 0]} material={m} castShadow scale={[0.05, 0.026, 0.07]}><sphereGeometry args={[0.5, 16, 10]} /></mesh>
      <mesh position={[-0.16, 0.03, 0]} rotation-z={Math.PI / 2 + 0.15} material={m} castShadow><cylinderGeometry args={[0.028, 0.032, 0.2, 14]} /></mesh>
      <mesh position={[-0.2, 0.05, 0]} rotation-z={Math.PI / 2 + 0.15}><cylinderGeometry args={[0.036, 0.036, 0.1, 14]} /><meshStandardMaterial color="#e8e2d4" roughness={0.8} /></mesh>
      {fingers.map(([x, z, len, ang], i) => {
        const a = ang + (i === 4 ? 0 : (z * 3.2) * spread);
        return (
          <group key={i} position={[x, 0, z]} rotation-y={-a}>
            <mesh position={[len / 2, 0, 0]} rotation-z={Math.PI / 2} material={m} castShadow><capsuleGeometry args={[0.0085, len - 0.017, 4, 10]} /></mesh>
            <mesh position={[len - 0.008, 0.006, 0]} rotation-x={-Math.PI / 2} material={nail}><circleGeometry args={[0.006, 10]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** ghost clock hands over a point (facing the camera roughly up the normal), `k` shows them, `t` turns them */
export const GhostHands: React.FC<{ at: V3; k: number; t: number; s?: number }> = ({ at, k, t, s = 1 }) => {
  if (k < 0.01) return null;
  return (
    <group position={at} scale={s}>
      <mesh rotation-x={-Math.PI / 2}><ringGeometry args={[0.95, 1, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * k} depthWrite={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={-t * 0.08} position={[0, 0.01, 0]}><planeGeometry args={[0.06, 1.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * k} depthWrite={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={-t * 0.01 + 1} position={[0, 0.012, 0]}><planeGeometry args={[0.09, 1.0]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * k} depthWrite={false} /></mesh>
    </group>
  );
};

/** a ghost gear wheel turning, `k` shows it */
export const GhostGear: React.FC<{ at: V3; k: number; t: number; s?: number }> = ({ at, k, t, s = 1 }) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    const n = 14;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * TAU, r = i % 2 ? 0.8 : 1;
      if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.3, 0, TAU, true); sh.holes.push(hole);
    return new THREE.ShapeGeometry(sh);
  }, []);
  if (k < 0.01) return null;
  return (
    <mesh geometry={g} position={at} rotation-x={-Math.PI / 2} rotation-z={t * 0.05} scale={s}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * k} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** a glowing mark lying on the west scale at th (thin line across the band), `k` its glow */
export const ScaleGlow: React.FC<{ th: number; k: number; w?: number; col?: string }> = ({ th, k, w = 0.06, col = "#ffd75a" }) => {
  const p = scaleAt(-1, th, SY.R - 0.03, 0);
  const q = useMemo(() => {
    const nn = new THREE.Vector3(Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)).normalize();
    const al = new THREE.Vector3(...polar);
    const tt = new THREE.Vector3().crossVectors(al, nn).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tt, nn, al));
  }, [th]);
  if (k < 0.01) return null;
  return (
    <mesh position={p} quaternion={q} scale={[1, 1, SY.W * 0.95]}>
      <boxGeometry args={[w, 0.014, 1]} />
      <meshBasicMaterial color={col} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

/** the normal (pointing up out of the scale) and the along-the-arc direction at th on the west scale */
export function scaleFrame(th: number): { n: V3; arc: V3; across: V3 } {
  const n: V3 = [Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)];
  const a1 = scaleAt(-1, th, SY.R), a2 = scaleAt(-1, th + 0.01, SY.R);
  const d = new THREE.Vector3(a2[0] - a1[0], a2[1] - a1[1], a2[2] - a1[2]).normalize();
  return { n, arc: [d.x, d.y, d.z], across: polar };
}

/** a thread laid across a small dial (a fine white line), `k` lays it */
export const Thread: React.FC<{ at: V3; len: number; rot?: number; k: number }> = ({ at, len, rot = 0, k }) => {
  if (k < 0.01) return null;
  return (
    <mesh position={at} rotation-y={rot} scale={[1, 1, Math.max(0.001, k)]}>
      <boxGeometry args={[0.0015, 0.0015, len]} />
      <meshStandardMaterial color="#f4f1ea" roughness={0.8} />
    </mesh>
  );
};

/** a starry dusk dome with the pole star (bright) and a beam from the gnomon's top to it; `k` stars, `beam` 0..1 */
export const PoleSky: React.FC<{ k: number; beam: number; t: number; spin?: number; trail?: number; r?: number }> = ({ k, beam, t, spin = 0, trail = 0, r: R = 300 }) => {
  const top = edgeAt(SY.H);
  const dir = new THREE.Vector3(...polar).normalize();
  const star: V3 = [top[0] + dir.x * 220, top[1] + dir.y * 220, top[2] + dir.z * 220];
  const stars = useMemo(() => Array.from({ length: 140 }, (_, i) => {
    const a = (i * 2.399) % TAU, e = 0.25 + ((i * 0.618) % 1) * 1.1;
    return [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R - 50 * (R / 300)] as V3;
  }), [R]);
  if (k < 0.01 && beam < 0.01) return null;
  const len = 220 * clamp01(beam);
  const mid: V3 = [top[0] + dir.x * len / 2, top[1] + dir.y * len / 2, top[2] + dir.z * len / 2];
  return (
    <group>
      {/* the sky turns round the pole star (`spin` radians about the polar axis); `trail` draws each star's arc behind it */}
      <group position={top}><group quaternion={new THREE.Quaternion().setFromAxisAngle(dir, spin)}><group position={[-top[0], -top[1], -top[2]]}>
        {stars.map((p, i) => (
          <mesh key={i} position={p}><sphereGeometry args={[0.35 + (i % 3) * 0.2, 6, 4]} /><meshBasicMaterial color="#fff8e6" transparent opacity={k * (0.5 + 0.5 * Math.sin(t * 0.1 + i))} toneMapped={false} /></mesh>
        ))}
      </group></group></group>
      {trail > 0.01 && Math.abs(spin) > 0.002 && stars.map((p, i) => {
        if (i % 2) return null;
        const T = new THREE.Vector3(...top), v = new THREE.Vector3(...p).sub(T), a = v.clone().projectOnVector(dir), r = v.clone().sub(a).length();
        a.add(T); v.add(T);
        if (r < 8) return null;
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
        const u = v.clone().sub(a).normalize().applyQuaternion(q.clone().invert());
        const start = Math.atan2(u.y, u.x);
        return (
          <mesh key={`tr${i}`} position={[a.x, a.y, a.z]} quaternion={q}>
            <ringGeometry args={[r - 0.18, r + 0.18, 48, 1, start, spin]} />
            <meshBasicMaterial color="#fff1c8" transparent opacity={0.45 * trail * k} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <mesh position={star}><sphereGeometry args={[2.2 + 0.4 * Math.sin(t * 0.2), 12, 8]} /><meshBasicMaterial color="#fffbe8" transparent opacity={k} toneMapped={false} /></mesh>
      {len > 0.5 && (
        <mesh position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)}>
          <cylinderGeometry args={[0.15, 0.15, len, 8]} /><meshBasicMaterial color="#ffe7a0" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

/** ghost storeys of a building rising beside the gnomon, `k` 0..1 how many floors are up (each 3.2 m) */
export const GhostStoreys: React.FC<{ at: V3; k: number; floors?: number }> = ({ at, k, floors = 7 }) => {
  const n = k * floors;
  return (
    <group position={at}>
      {Array.from({ length: floors }, (_, i) => {
        const v = clamp01(n - i);
        if (v < 0.01) return null;
        return (
          <group key={i} position={[0, i * 3.2 + 1.6, 0]} scale={[1, v, 1]}>
            <mesh><boxGeometry args={[8, 3.1, 8]} /><meshBasicMaterial color="#cfe4ff" transparent opacity={0.22} depthWrite={false} /></mesh>
            <mesh position={[0, 1.55, 0]}><boxGeometry args={[8.1, 0.1, 8.1]} /><meshBasicMaterial color="#e8f2ff" transparent opacity={0.7} depthWrite={false} /></mesh>
            {[-2.5, 0, 2.5].map((x) => <mesh key={x} position={[x, 0.2, 4.02]}><planeGeometry args={[1.4, 1.6]} /><meshBasicMaterial color="#e8f2ff" transparent opacity={0.45} depthWrite={false} /></mesh>)}
          </group>
        );
      })}
    </group>
  );
};

/** a stone plaque on a low post with a carved name (English, read at a glance); `k` drops it in */
export const Plaque: React.FC<{ at: V3; rot?: number; text: string; sub: string; k: number }> = ({ at, rot = 0, text, sub, k }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#cbb894"; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = "#8a7550"; g.lineWidth = 14; g.strokeRect(24, 24, 976, 464);
    g.fillStyle = "#4a3a24"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText(text, 512, 210);
    g.font = "bold 58px Poppins, Arial, sans-serif"; g.fillText(sub, 512, 340);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  if (k < 0.01) return null;
  return (
    <group position={[at[0], at[1] - (1 - k) * 2, at[2]]} rotation-y={rot}>
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.25, 1, 0.25]} /><meshStandardMaterial color="#b9a37c" roughness={0.9} /></mesh>
      <mesh position={[0, 1.35, 0]} rotation-x={-0.25} castShadow><boxGeometry args={[2.2, 1.1, 0.12]} /><meshStandardMaterial color="#b9a37c" roughness={0.9} /></mesh>
      <mesh position={[0, 1.35, 0.065]} rotation-x={-0.25}><planeGeometry args={[2.1, 1.02]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
    </group>
  );
};

/** a figure carved into the stone of the west scale beside th (dark letters cut into the marble); `k` cuts it in */
export const CarvedFigure: React.FC<{ th: number; text: string; sub: string; k: number; w?: number; s?: number; turn?: number }> = ({ th, text, sub, k, w = 1.4, s: across = 0.45, turn = 0 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = "#5a2a1c"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 300px Poppins, Arial, sans-serif"; g.fillText(text, 512, 210);
    g.font = "bold 90px Poppins, 'Noto Sans Devanagari', Arial, sans-serif"; g.fillText(sub, 512, 440);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  const f = scaleFrame(th);
  const p = scaleAt(-1, th, SY.R - (w >= 1.4 ? 0.035 : 0.003), across);
  const q = useMemo(() => {
    const N = new THREE.Vector3(...f.n).normalize(), A = new THREE.Vector3(...f.arc).normalize();
    const B = new THREE.Vector3().crossVectors(A, N).normalize();
    const base = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(B, A, N));
    return turn ? base.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), turn)) : base;
  }, [th, turn]);
  if (k < 0.01) return null;
  return (
    <mesh position={p} quaternion={q}>
      <planeGeometry args={[w, w / 2]} />
      <meshStandardMaterial map={tex} transparent opacity={clamp01(k)} roughness={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};

export { Person } from "./models";

export default {};

// ---- camera helpers for the scale -----------------------------------------------------------------------------

/** a view of the west scale at th: from `d` metres off its surface (along its normal), raised `up`, shifted `side`
 * metres along the band; looks at the scale point */
export function scaleView(th: number, d: number, up = 0.6, side = 0, fov = 38): { at: number; pos: V3; look: V3; fov: number } {
  const p = scaleAt(-1, th, SY.R, 0);
  const f = scaleFrame(th);
  return {
    at: 0,
    pos: [p[0] + f.n[0] * d + f.across[0] * side, p[1] + f.n[1] * d + up + f.across[1] * side, p[2] + f.n[2] * d + f.across[2] * side],
    look: p,
    fov,
  };
}
/** the story's shadow, running: hour angle at frame f with a visible creep (rate rad/frame) */
export const haAt = (f: number, rate = 0.0012, start = HA0) => start + rate * f;
/** the scale th where the edge's shadow is at hour angle ha */
export const thOf = (ha: number) => Math.PI / 2 - Math.abs(ha);
