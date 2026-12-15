// Buffalo Creek (26 Feb 1972, the Governor's Ad Hoc Commission's report): the shared 3D world of the Short.
//   - the kit's RefuseDam (Dam No. 3: black coal waste across the hollow, pond upstream -x, downstream face +x) on the
//     old pond's SludgeFlat, in the kit's HollowLand (the floor drops from x = 16 to the creek valley at y = -6);
//   - Pond: the water behind the dam at `level`; StaffPost: a white post on the upstream face the water climbs;
//   - Torrent: the black water and waste pouring through the breach and down the hollow, its front at `front`;
//   - Town: the coal-town houses along Buffalo Creek in the valley (x 56-74), lifted and drifting once the water
//     reaches them; people hurrying up the hillside before it does;
//   - HollowStage: a wet grey February morning, the honesty tag, the beat's plates over it.
// Places and machines only; every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { Crowd3D, DisasterStage, FloodRibbon, hollowFloor, Rain, REFUSE_DAM, refuseFaceX, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag } from "../../disaster/index";
import { RECIPE } from "./ui";

export const { DH, BASE, LEN, BREACH_Z } = REFUSE_DAM;
export const PIPE_Z = -3.2;

/** The pond behind the dam at `level` (0..1.05 of its height), rain rings on it. */
export const Pond: React.FC<{ level: number; t: number; rain?: number }> = ({ level, t, rain = 1 }) => level <= 0.01 ? null : (
  <group>
    <mesh position={[-32, DH * level - 0.02 + 0.015 * Math.sin(t / 11), 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[58, 40]} />
      <meshStandardMaterial color="#3d474c" roughness={0.85} metalness={0} envMapIntensity={0.25} />
    </mesh>
    {Array.from({ length: 60 }, (_, i) => {
      const r = 0.05 + 0.4 * ((t * 0.03 + random(`bp-p${i}`)) % 1);
      return (
        <mesh key={i} position={[-1.8 - random(`bp-x${i}`) * 20, DH * level + 0.01, -6.5 + random(`bp-z${i}`) * 13]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[r, r + 0.02, 20]} />
          <meshBasicMaterial color="#cfd8dc" transparent opacity={0.45 * rain * (1 - r / 0.45)} />
        </mesh>
      );
    })}
  </group>
);

/** A white staff post on the upstream face, black ticks; `top` 0..1 reds its top band (the water near the crest). */
export const StaffPost: React.FC<{ top?: number }> = ({ top = 0 }) => {
  const x = -refuseFaceX(DH * 0.6) - 0.15;
  return (
    <group position={[x, 0, 3.5]}>
      <mesh position={[0, DH * 0.62, 0]} castShadow><boxGeometry args={[0.07, DH * 1.1, 0.16]} /><meshStandardMaterial color="#d9d6cc" roughness={0.7} /></mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[-0.04, DH * 0.15 + i * DH * 0.06, i % 2 ? 0.05 : 0.02]}><boxGeometry args={[0.01, 0.035, i % 2 ? 0.1 : 0.16]} /><meshStandardMaterial color="#111" /></mesh>
      ))}
      <mesh position={[-0.045, DH * 1.08, 0]}><boxGeometry args={[0.01, DH * 0.1, 0.17]} /><meshStandardMaterial color={top > 0.5 ? "#ff3b30" : "#d9d6cc"} emissive={top > 0.5 ? "#ff3b30" : "#000000"} emissiveIntensity={0.5 * top} /></mesh>
    </group>
  );
};

/** The crest's upstream edge lit red (the water at the top), `k` 0..1 drawing along the dam from the post. */
export const CrestLine: React.FC<{ k: number; from?: number }> = ({ k, from = 3.5 }) => k <= 0.01 ? null : (
  <group>
    {Array.from({ length: 28 }, (_, i) => {
      const z = -LEN / 2 + 0.25 + (i / 27) * (LEN - 0.5);
      if (Math.abs(z - from) > k * LEN) return null;
      return <mesh key={i} position={[-0.55, DH + 0.02, z]}><boxGeometry args={[0.035, 0.025, 0.42]} /><meshBasicMaterial color="#ff3b30" toneMapped={false} /></mesh>;
    })}
  </group>
);

/** A bright ring where the pond's water meets the staff post, so the climbing waterline reads. */
export const PostWaterline: React.FC<{ level: number; t: number }> = ({ level, t }) => {
  const x = -refuseFaceX(DH * 0.6) - 0.15;
  return (
    <mesh position={[x, DH * level + 0.01, 3.5]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.12, 0.2 + 0.03 * Math.sin(t / 4), 24]} />
      <meshBasicMaterial color="#e9f4fa" transparent opacity={0.85} toneMapped={false} />
    </mesh>
  );
};

/** The black water and waste through the breach and down the hollow: `k` its strength, `front` the x its head has
 *  reached, `pond` the pond's level (0..1 of DH) it pours from, `since` frames since the dam burst (waste flung on arcs). */
export const Torrent: React.FC<{ k: number; t: number; front: number; z?: number; pond?: number; since?: number }> = ({ k, t, front, z = BREACH_Z, pond = 0.9, since = -1 }) => {
  if (k <= 0.01) return null;
  const segs = 26;
  const gw = 0.8 + 2.6 * k;
  const top = DH * Math.max(0.25, pond);
  return (
    <group>
      {/* the breach pouring: a low dark sheet under a churning mass of black water and waste falling to the floor */}
      {Array.from({ length: 12 }, (_, i) => {
        const u0 = i / 12, u1 = (i + 1) / 12;
        const xa = -2.6 + u0 * (BASE + 3.4), xb = -2.6 + u1 * (BASE + 3.4);
        const ya = top * Math.pow(1 - u0, 1.5), yb = top * Math.pow(1 - u1, 1.5);
        const len = Math.hypot(xb - xa, yb - ya);
        return (
          <mesh key={`g${i}`} position={[(xa + xb) / 2, (ya + yb) / 2, z]} rotation-z={Math.atan2(yb - ya, xb - xa)}>
            <boxGeometry args={[len + 0.06, 0.45, gw * (0.7 + 0.4 * u0)]} />
            <meshStandardMaterial color="#141210" roughness={0.7} metalness={0} envMapIntensity={0.2} />
          </mesh>
        );
      })}
      {Array.from({ length: 110 }, (_, i) => {
        const u = ((t * (0.06 + 0.03 * random(`bt-gs${i}`)) + random(`bt-g${i}`)) % 1);
        const x = -2.6 + u * (BASE + 3.4);
        const r = (0.16 + 0.26 * random(`bt-gr${i}`)) * (0.6 + 0.4 * k);
        const foam = random(`bt-gf${i}`) > 0.78;
        return (
          <mesh key={`w${i}`} position={[x, top * Math.pow(1 - u, 1.5) + r * 0.5 + 0.08 * Math.sin(t / 3 + i), z + (random(`bt-gz${i}`) - 0.5) * gw * (0.7 + 0.5 * u)]}
            scale={[3.2, 0.12, 0.35]} rotation-y={(random(`bt-gy${i}`) - 0.5) * 0.3}>
            <sphereGeometry args={[r * k * 0.7, 8, 6]} />
            <meshStandardMaterial color={foam ? "#8d877a" : i % 2 ? "#161411" : "#2a2621"} roughness={foam ? 0.9 : 0.45} envMapIntensity={0.2} />
          </mesh>
        );
      })}
      {/* dirty spray thrown up where the sheet hits the hollow floor */}
      {Array.from({ length: 26 }, (_, i) => {
        const a = ((t * 0.04 + random(`bt-sp${i}`)) % 1);
        return (
          <mesh key={`s${i}`} position={[BASE + 0.4 + a * 2.5, 0.3 + 1.4 * a * (1 - a) * 2, z + (random(`bt-sz${i}`) - 0.5) * gw * 1.2]} scale={[1.4, 0.7, 1]}>
            <sphereGeometry args={[(0.25 + 0.35 * a) * k, 8, 6]} />
            <meshStandardMaterial color="#6f685c" roughness={0.9} transparent opacity={0.55 * (1 - a)} depthWrite={false} />
          </mesh>
        );
      })}
      {/* waste flung out of the breach on arcs when it bursts, landing in the flood */}
      {since >= 0 && since < 70 ? Array.from({ length: 34 }, (_, i) => {
        const s = (since - random(`bt-d${i}`) * 6) / 30;
        if (s < 0) return null;
        const vx = 3 + 5 * random(`bt-vx${i}`), vy = 2.5 + 3 * random(`bt-vy${i}`), vz = (random(`bt-vz${i}`) - 0.5) * 4;
        const y = DH * 0.75 + vy * s - 4.9 * s * s;
        if (y < 0.1) return null;
        return (
          <mesh key={`c${i}`} position={[BASE * 0.2 + vx * s, y, z + vz * s]} rotation={[s * 7 + i, s * 5, 0]} castShadow>
            <dodecahedronGeometry args={[0.1 + 0.16 * random(`bt-cr${i}`), 0]} />
            <meshStandardMaterial color="#26231f" roughness={0.6} />
          </mesh>
        );
      }) : null}
      {/* the flood running down the floor to its front: one smooth ribbon, widening as the hollow opens */}
      <FloodRibbon k={k} front={front} z={z} />
      {/* foam and waste in it, flowing; a foam head at the front */}
      {Array.from({ length: 160 }, (_, i) => {
        const age = ((t * 0.9 + i * 0.37) % 40) / 40;
        const x = BASE * 0.9 + age * (front - BASE * 0.9);
        const zz = z * (1 - x / 60) + (random(`bt-z${i}`) - 0.5) * (3 + 5 * Math.min(1, x / 30)) * k;
        return (
          <mesh key={i} position={[x, hollowFloor(x) + 0.45 * k + 0.12 * Math.sin(i + t / 4), zz]}>
            <boxGeometry args={[0.35 + 0.5 * random(`bt-r${i}`), 0.025, 0.06 + 0.05 * random(`bt-q${i}`)]} />
            <meshStandardMaterial color={i % 3 ? "#4a443b" : "#9a9283"} roughness={0.5} />
          </mesh>
        );
      })}
      {Array.from({ length: 22 }, (_, i) => {
        const zz = z * (1 - front / 60) + (i / 21 - 0.5) * (4 + 6 * Math.min(1, front / 30)) * k;
        return (
          <mesh key={`f${i}`} position={[front + 0.2 * Math.sin(t / 3 + i), hollowFloor(front) + 0.45 * k, zz]} scale={[0.9, 0.28 + 0.1 * Math.sin(t / 5 + i * 1.7), 0.7]}>
            <sphereGeometry args={[0.6 * k, 10, 8]} />
            <meshStandardMaterial color="#8f8778" roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The foot of the downstream face where it sits in the sludge, glowing amber (`hot` 0..1), pulsing slowly; it moves
 *  out with the slump. A seep of grey water oozes from it onto the flat. */
export const FootGlow: React.FC<{ hot: number; slump: number; t: number }> = ({ hot, slump, t }) => hot <= 0.02 ? null : (
  <group>
    {Array.from({ length: 24 }, (_, i) => {
      const z = -LEN / 2 + 0.6 + (i / 23) * (LEN - 1.2);
      const out = slump * 1.6 * Math.exp(-((z - BREACH_Z) ** 2) / 9);
      const pulse = 0.75 + 0.25 * Math.sin(t / 9 + i * 0.6);
      return (
        <mesh key={i} position={[BASE - 0.25 + out, 0.09, z]}>
          <boxGeometry args={[0.55, 0.14, LEN / 23 + 0.02]} />
          <meshBasicMaterial color="#ffa531" transparent opacity={Math.min(1, hot * pulse)} toneMapped={false} />
        </mesh>
      );
    })}
    <pointLight position={[BASE + 1.2 + slump, 0.9, BREACH_Z]} intensity={6 * hot} distance={7} color="#ff9a3c" />
  </group>
);

/** A crack drawing across the downstream face at about half height (`k` 0..1 how far it has run), amber going red. */
export const FaceCrack: React.FC<{ k: number; red?: number }> = ({ k, red = 0 }) => {
  if (k <= 0.01) return null;
  const n = 22, y0 = DH * 0.5;
  const ang = Math.atan2(DH, BASE - 0.5);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = i / (n - 1);
        if (Math.abs(u - 0.5) * 2 > k) return null;
        const z = BREACH_Z + (u - 0.5) * 7.5;
        const y = y0 + (random(`bc-cy${i}`) - 0.5) * 0.28;
        return (
          <mesh key={i} position={[refuseFaceX(y) + 0.05, y, z]} rotation={[(random(`bc-cr${i}`) - 0.5) * 0.9, 0, ang - Math.PI / 2]}>
            <boxGeometry args={[0.06, 0.07, 7.5 / n + 0.08]} />
            <meshBasicMaterial color={red > 0.5 ? "#ff3b30" : "#ffa531"} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The wave front entering the valley at `x`: a rolling wall of black water, ragged along the creek, with dirty foam
 *  breaking on its crest and debris tumbling in it. */
export const WaveFront: React.FC<{ x: number; t: number; k: number }> = ({ x, t, k }) => k <= 0.01 ? null : (
  <group position={[x, -6, 0]}>
    {Array.from({ length: 26 }, (_, i) => {
      const z = (i / 25 - 0.5) * 14;
      const lag = 0.9 * Math.sin(i * 1.9) + 0.5 * Math.sin(i * 0.7 + 1);
      const h = (0.7 + 0.2 * Math.sin(t / 4 + i * 1.3)) * k;
      return (
        <group key={i} position={[lag, 0, z]}>
          <mesh position={[-1.4, h * 0.45, 0]} rotation-z={-0.22}><boxGeometry args={[2.2, h * 0.8, 14 / 25 + 0.12]} /><meshStandardMaterial color="#1c1915" roughness={0.6} envMapIntensity={0.3} /></mesh>
          {[0, 1, 2, 3].map((j) => {
            const r = 0.1 + 0.14 * random(`bw-r${i}-${j}`);
            return (
              <mesh key={j} scale={[1.6, 0.4, 1]} position={[0.05 - j * 0.35 + 0.12 * Math.sin(t / 3 + i + j), h + 0.02 + 0.06 * Math.sin(t / 2.5 + i * 2 + j), (random(`bw-z${i}-${j}`) - 0.5) * 0.9]}>
                <sphereGeometry args={[r, 8, 6]} />
                <meshStandardMaterial color={j % 2 ? "#6e675b" : "#8e8677"} roughness={0.8} />
              </mesh>
            );
          })}
          {/* a plank or roof piece tumbling in the wave */}
          {i % 4 === 1 ? <mesh position={[-0.8, h * 0.9, 0]} rotation={[t / 9 + i, t / 13, t / 11 + i]}><boxGeometry args={[0.7, 0.05, 0.22]} /><meshStandardMaterial color="#6b5a47" roughness={0.9} /></mesh> : null}
        </group>
      );
    })}
  </group>
);

/** Coal waste breaking off the slumping face and rolling down it onto the sludge, `since` frames after it starts. */
export const FaceRubble: React.FC<{ since: number }> = ({ since }) => since < 0 ? null : (
  <group>
    {Array.from({ length: 30 }, (_, i) => {
      const s = (since - random(`fr-d${i}`) * 18) / 22;
      if (s < 0) return null;
      const u = Math.min(1, s);
      const y0 = DH * (0.45 + 0.25 * random(`fr-y${i}`));
      const y = y0 * (1 - u) + 0.12;
      const x = refuseFaceX(y) + 0.12 + 1.2 * u * u + (s > 1 ? (s - 1) * 0.4 * Math.max(0, 1.6 - s) : 0);
      const z = BREACH_Z + (random(`fr-z${i}`) - 0.5) * 5.5;
      return (
        <mesh key={i} position={[x, y, z]} rotation={[s * 9 + i, s * 6, 0]} castShadow>
          <dodecahedronGeometry args={[0.07 + 0.1 * random(`fr-r${i}`), 0]} />
          <meshStandardMaterial color="#24221f" roughness={0.75} />
        </mesh>
      );
    })}
  </group>
);

/** The overflow pipe's trickle: a thin stream from its downstream mouth running down the face, `k` 0..1. */
export const PipeTrickle: React.FC<{ x: number; y: number; z: number; t: number; k: number }> = ({ x, y, z, t, k }) => k <= 0.01 ? null : (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const u0 = i / 14, u1 = (i + 1) / 14;
      const p = (u: number): [number, number] => [x + 0.35 * u + 0.25 * Math.sqrt(u), y - 0.12 - 1.1 * u * u - 0.25 * u];
      const [xa, ya] = p(u0), [xb, yb] = p(u1);
      return (
        <mesh key={i} position={[(xa + xb) / 2, (ya + yb) / 2, z]} rotation-z={Math.atan2(yb - ya, xb - xa)}>
          <boxGeometry args={[Math.hypot(xb - xa, yb - ya) + 0.01, 0.045 * k, 0.07 * k]} />
          <meshStandardMaterial color="#9fb2bb" roughness={0.15} metalness={0.1} transparent opacity={0.8} />
        </mesh>
      );
    })}
    {Array.from({ length: 8 }, (_, i) => {
      const u = (t * 0.05 + i / 8) % 1;
      return (
        <mesh key={`d${i}`} position={[x + 0.35 * u + 0.25 * Math.sqrt(u), y - 0.12 - 1.1 * u * u - 0.25 * u, z]}>
          <sphereGeometry args={[0.03 * k, 6, 5]} />
          <meshBasicMaterial color="#e8f2f6" />
        </mesh>
      );
    })}
  </group>
);

/** A yellow measuring tape snapped across the pipe's mouth (vertical, across its diameter) with black ticks; `k` 0..1. */
export const MouthTape: React.FC<{ x: number; y: number; z: number; r: number; k: number }> = ({ x, y, z, r, k }) => k <= 0.01 ? null : (
  <group position={[x, y, z]}>
    <mesh scale={[1, k, 1]}><boxGeometry args={[0.012, 2 * r + 0.16, 0.07]} /><meshStandardMaterial color="#ffd23a" roughness={0.5} metalness={0.2} /></mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} position={[0.008, (-0.5 + i / 8) * (2 * r + 0.1) * k, 0.015]}><boxGeometry args={[0.004, 0.006, i % 4 === 0 ? 0.05 : 0.03]} /><meshBasicMaterial color="#111" /></mesh>
    ))}
  </group>
);

type House = { x: number; z: number; c: string; yaw: number; s: number };
const HOUSES: House[] = Array.from({ length: 18 }, (_, i) => ({
  x: 56 + (i % 9) * 2.1 + random(`bh-x${i}`) * 0.6,
  z: (i < 9 ? -4.2 : 4.2) + (random(`bh-z${i}`) - 0.5) * 1.2,
  c: ["#cdbfa3", "#a9b4bb", "#d8d2c4", "#b79c84", "#9fa58d"][i % 5]!,
  yaw: (random(`bh-y${i}`) - 0.5) * 0.4,
  s: 0.9 + random(`bh-s${i}`) * 0.3,
}));

/** The coal-town houses along Buffalo Creek (the creek runs along x between the two rows); the water `front` lifts and
 *  carries any house it has passed, `water` the depth of the dark water over the valley. */
export const Town: React.FC<{ t: number; front: number; water: number; since: number }> = ({ t, front, water, since }) => (
  <group>
    <mesh position={[66, -5.97, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[30, 1.6]} /><meshStandardMaterial color="#53646b" roughness={0.3} metalness={0.1} /></mesh>
    <mesh position={[66, -5.98, -6.6]} rotation-x={-Math.PI / 2}><planeGeometry args={[30, 1.1]} /><meshStandardMaterial color="#3d3d3b" roughness={0.9} /></mesh>
    {HOUSES.map((h, i) => {
      const hit = h.x < front;
      const drift = hit ? Math.min(1, Math.max(0, (t - since - (h.x - 56) * 1.5) / 60)) : 0;
      const dx = drift * 3, dz = drift * (h.z < 0 ? 0.8 : -0.8);
      const bob = hit ? water * 0.9 + 0.08 * Math.sin(t / 9 + i) : 0;
      return (
        <group key={i} position={[h.x + dx, -6 + bob, h.z + dz]} rotation={[hit ? 0.05 * Math.sin(t / 13 + i) : 0, h.yaw + drift * 0.6, hit ? 0.06 * Math.sin(t / 11 + i) : 0]} scale={h.s}>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[1.2, 0.9, 0.95]} /><meshStandardMaterial color={h.c} roughness={0.95} /></mesh>
          <mesh position={[0, 1.13, 0]} rotation-y={Math.PI / 4} castShadow><coneGeometry args={[0.9, 0.5, 4]} /><meshStandardMaterial color="#4f433a" roughness={1} /></mesh>
          {[-0.3, 0.3].map((wx) => <mesh key={wx} position={[wx, 0.5, h.z < 0 ? 0.48 : -0.48]}><planeGeometry args={[0.22, 0.24]} /><meshStandardMaterial color="#f5d78a" emissive="#f5c66a" emissiveIntensity={hit ? 0 : 0.5} side={2} /></mesh>)}
          <mesh position={[0.32, 1.25, 0.1]}><boxGeometry args={[0.1, 0.4, 0.1]} /><meshStandardMaterial color="#5a4a40" /></mesh>
        </group>
      );
    })}
    {water > 0.01 ? (
      <mesh position={[Math.min(front, 76) / 2 + 27, -6 + water * 0.8, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[Math.max(0.1, Math.min(front, 76) - 54), 18]} />
        <meshStandardMaterial color="#1e1b17" roughness={0.3} metalness={0.05} />
      </mesh>
    ) : null}
  </group>
);

/** People of the town hurrying up the hillside away from the creek (small, never reached by the water). */
export const Climbers: React.FC<{ at: number }> = ({ at }) => (
  <group>
    <Crowd3D count={12} area={[10, 1.2]} height={0.95} seed="bc-up" mood="stand" scatterAt={at} from={[0, 0, 8]} scatterDist={4} position={[61, -6, -7.4]} />
    <Crowd3D count={10} area={[12, 1.2]} height={0.75} seed="bc-up2" mood="stand" scatterAt={at + 4} from={[0, 0, -9.5]} scatterDist={3} position={[63, -6, 9.5]} />
  </group>
);

/** The 3D stage: a wet, grey February morning in the hollow; the honesty tag first, then the beat's plates. */
export const HollowStage: React.FC<{ t: number; overlay?: React.ReactNode; children: React.ReactNode; rain?: number; dark?: number; far?: number }> = ({ t, overlay, children, rain = 1, dark = 0, far = 1 }) => (
  <DisasterStage look="storm" floor={false} dof={0.8} shadowBox={20} light={0.55 - 0.2 * dark} fog={{ color: "#848c92", near: 24 * far, far: 95 * far }}
    overlay={
      <DisasterLookProvider value={RECIPE}>
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <HonestyTag t={t} tag="reconstruction" at={-60} />
          {overlay}
        </AbsoluteFill>
      </DisasterLookProvider>
    }>
    <ambientLight intensity={0.3 - 0.12 * dark} color="#c7cdd2" />
    <directionalLight position={[16, 14, -14]} intensity={0.75 - 0.3 * dark} color="#e9edf0" castShadow />
    <hemisphereLight args={["#a3adb6", "#4a463c", 0.25]} />
    <mesh><sphereGeometry args={[160, 24, 16]} /><meshBasicMaterial color="#7b848b" side={1} /></mesh>
    {rain > 0 ? <Rain frame={t} center={[2, 4, 0]} size={[28, 10, 24]} count={1400} speed={0.7} wind={[0.12, 0.05]} opacity={0.32 * rain} /> : null}
    {children}
  </DisasterStage>
);

export type Pose = { pos: V3; look: V3; fov: number };
export default HollowStage;
