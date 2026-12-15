// Refuse dam (2026-12-15, for v-20261215-41 Buffalo Creek): a coal-waste embankment dumped across an Appalachian
// hollow, standing on the sludge of an older pond downstream of it. The dam runs along z (LEN wide) across the
// hollow; its pond is upstream (-x), its downstream face toward +x, where the old pond's grey sludge flat lies at
// its foot. Built in slices along z so the crest can sag and open at REFUSE_DAM.BREACH_Z; the lower downstream face
// can slump out over the sludge (`slump`), and the foot glows amber (`hot`) where it sits in the sludge.
// Also: `HollowLand` (steep wooded hollow walls, the floor dropping away downstream to the creek valley),
// `SludgeFlat` (glossy grey sludge that heaves), `OverflowPipe` (one thin pipe through the crest, a trickle out of it).
// Illustrations, not to scale. Pure functions of their props and `t`; seeded scatter only.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";

/** refuse dam proportions: height, crest and base half-widths, length along z, the breach's z */
export const REFUSE_DAM = { DH: 3, CREST: 0.5, BASE: 4.2, LEN: 14, BREACH_Z: 1.6 } as const;
const { DH, CREST, BASE, LEN, BREACH_Z } = REFUSE_DAM;
const k01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };

/** The downstream face's x at height y (before any slump). */
export const refuseFaceX = (y: number) => CREST + ((DH - y) / DH) * (BASE - CREST);
/** The floor of the hollow at x (downstream the floor drops to the creek valley). */
export const hollowFloor = (x: number) => (x < 16 ? 0 : x < 52 ? -((x - 16) / 36) * 6 : -6);
/** Ground height of the hollow at (x, z): its floor plus the steep walls past |z| > 7. */
export function hollowHeight(x: number, z: number): number {
  const a = Math.abs(z);
  const open = x > 50 ? sm((x - 50) / 10) : 0;             // the hollow opens out into the creek valley
  const half = 7 + open * 9;
  const wall = sm((a - half) / 4) * (7 + 2 * sm((a - half - 4) / 6));
  const n = (random(`rh-${Math.round(x * 1.2)}-${Math.round(z * 1.2)}`) - 0.5) * 0.4 * sm((a - half) / 2);
  return hollowFloor(x) - 0.05 + wall + n;
}

const COAL = "#1d1c1b", COAL_HI = "#2c2a27", SLUDGE = "#4c4f52", SLUDGE_DK = "#3b3e41";

/** One slice of the embankment between z0 and z1: top lowered by `drop`, the lower downstream face pushed out by `out`. */
function sliceGeometry(z0: number, z1: number, drop: number, gone: number, out: number): THREE.BufferGeometry {
  const h = Math.max(0.02, DH - drop);
  const crest = CREST + (BASE - CREST) * (drop / DH) * (1 - gone);
  const s = new THREE.Shape();
  s.moveTo(-BASE, 0);
  s.lineTo(BASE + out * 1.6, 0);
  s.lineTo(refuseFaceX(DH * 0.35) + out * 1.1, DH * 0.35 - out * 0.35);
  s.lineTo(crest, h);
  s.lineTo(-crest, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false });
  g.translate(0, 0, z0);
  g.computeVertexNormals();
  return g;
}

/** RefuseDam: black coal waste across the hollow. `breach` 0..1 opens it round BREACH_Z; `slump` 0..1 pushes the
 *  lower downstream face out over the sludge near the breach; `hot` tints the foot amber; `fail` reds the crest. */
export const RefuseDam: React.FC<{ breach?: number; slump?: number; hot?: number; fail?: number }> = ({ breach = 0, slump = 0, hot = 0, fail = 0 }) => {
  const n = 40, dz = LEN / n;
  const q = (x: number) => Math.round(k01(x) * 40) / 40;
  const bq = q(breach), sq = q(slump);
  const slices = useMemo(() => Array.from({ length: n }, (_, i) => {
    const z0 = -LEN / 2 + i * dz, zc = z0 + dz / 2;
    const w = 0.6 + 2.6 * bq;
    const d = Math.abs(zc - BREACH_Z);
    const drop = bq <= 0 ? 0 : DH * Math.min(1, bq * 1.6) * (d < w ? 1 : Math.exp(-((d - w) ** 2) / 0.6));
    const gone = d < w * 0.8 ? bq : 0;
    const out = sq * Math.exp(-(d ** 2) / 9);
    return { geo: sliceGeometry(z0, z0 + dz + 0.002, Math.round(drop * 40) / 40, Math.round(gone * 20) / 20, Math.round(out * 20) / 20) };
  }), [bq, sq, dz]);
  const coal = useMemo(() => new THREE.MeshStandardMaterial({ color: COAL, roughness: 0.82, metalness: 0.08 }), []);
  const lump = useMemo(() => new THREE.MeshStandardMaterial({ color: COAL_HI, roughness: 0.6, metalness: 0.15 }), []);
  const redCrest = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ff3b30", emissive: "#ff3b30", emissiveIntensity: 0.6, roughness: 0.6 }), []);
  return (
    <group>
      {slices.map((s, i) => <mesh key={i} geometry={s.geo} material={coal} castShadow receiveShadow />)}
      {/* loose lumps of coal waste on both faces, seeded */}
      {Array.from({ length: 420 }, (_, i) => {
        const up = i % 3 === 0;
        const y = 0.15 + random(`rd-y${i}`) * (DH - 0.3), z = -LEN / 2 + 0.3 + random(`rd-z${i}`) * (LEN - 0.6);
        if (breach > 0.02 && Math.abs(z - BREACH_Z) < 0.9 + 2.8 * breach) return null;
        const x = up ? -refuseFaceX(y) + 0.03 : refuseFaceX(y) - 0.02 + (y < DH * 0.4 ? slump * 1.3 * Math.exp(-((z - BREACH_Z) ** 2) / 9) : 0);
        return <mesh key={i} position={[x, y, z]} material={lump} rotation={[random(`rd-a${i}`) * 3, random(`rd-b${i}`) * 3, 0]}><dodecahedronGeometry args={[0.035 + 0.045 * random(`rd-r${i}`), 0]} /></mesh>;
      })}
      {/* the crest: a dirt haul road */}
      {breach < 0.05 ? <mesh position={[0, DH + 0.012, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[CREST * 1.7, LEN]} /><meshStandardMaterial color="#3b3833" roughness={0.95} /></mesh> : null}
      {fail > 0.02 && breach < 0.5 ? (
        <mesh position={[0, DH + 0.03, BREACH_Z]} rotation-x={-Math.PI / 2} material={redCrest}><planeGeometry args={[CREST * 1.8, 2.4 * fail]} /></mesh>
      ) : null}
      {/* the foot sunk in the sludge, lit amber */}
      {hot > 0.02 ? (
        <group>
          <mesh position={[BASE - 0.35 + slump * 1.2, 0.06, BREACH_Z * 0.4]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.2 + slump, LEN * 0.8]} />
            <meshBasicMaterial color="#ffa531" transparent opacity={0.45 * q(hot)} toneMapped={false} depthWrite={false} />
          </mesh>
          <pointLight position={[BASE + 1, 0.8, BREACH_Z]} intensity={3 * hot} distance={5} color="#ff9a3c" />
        </group>
      ) : null}
    </group>
  );
};

/** HollowLand: the hollow's terrain (floor and steep walls, the floor dropping to the creek valley) with bare
 *  February trees on the walls. */
export const HollowLand: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(140, 70, 210, 110);
    g.rotateX(-Math.PI / 2);
    g.translate(20, 0, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const mud = new THREE.Color("#5a5244"), leaf = new THREE.Color("#6b5a44"), rock = new THREE.Color("#4d4a44"), grass = new THREE.Color("#66694e");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = hollowHeight(x, z);
      p.setY(i, y);
      const r = random(`rhc-${i}`);
      const c = y - hollowFloor(x) > 1 ? (r > 0.55 ? leaf : rock) : r > 0.5 ? grass : mud;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow castShadow><meshStandardMaterial vertexColors roughness={0.97} metalness={0} flatShading /></mesh>
      {Array.from({ length: 170 }, (_, i) => {
        const x = -30 + random(`rt-x${i}`) * 100, side = random(`rt-s${i}`) > 0.5 ? 1 : -1;
        const half = 7 + (x > 50 ? sm((x - 50) / 10) * 9 : 0);
        const z = side * (half + 1.5 + random(`rt-z${i}`) * 12);
        const y = hollowHeight(x, z), h = 1.1 + random(`rt-h${i}`) * 0.9;
        return (
          <group key={i} position={[x, y, z]} rotation-y={random(`rt-r${i}`) * 6}>
            <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.03, 0.06, h, 5]} /><meshStandardMaterial color="#3e3429" roughness={1} /></mesh>
            {[0, 1, 2].map((j) => (
              <mesh key={j} position={[0, h * (0.55 + j * 0.13), 0]} rotation={[0.7, j * 2.1, 0]}><cylinderGeometry args={[0.01, 0.02, h * 0.45, 4]} /><meshStandardMaterial color="#4a3e31" roughness={1} /></mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** SludgeFlat: the old pond's grey sludge at the dam's foot (+x), out to x1. `heave` 0..1 pushes a ridge out from the
 *  foot (the slumping face shoving it); it ripples with `t`. */
export const SludgeFlat: React.FC<{ t: number; heave?: number; x1?: number }> = ({ t, heave = 0, x1 = 15 }) => {
  const x0 = BASE - 0.6, w = x1 - x0;
  return (
    <group>
      <mesh position={[x0 + w / 2, 0.03, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[w, LEN + 2]} />
        <meshStandardMaterial color={SLUDGE} roughness={1} metalness={0} envMapIntensity={0.2} />
      </mesh>
      {/* darker wet patches and drying crust, seeded */}
      {Array.from({ length: 46 }, (_, i) => (
        <mesh key={`p${i}`} position={[x0 + 0.3 + random(`sp-x${i}`) * (w - 0.6), 0.036 + i * 0.0004, (random(`sp-z${i}`) - 0.5) * LEN]} rotation-x={-Math.PI / 2} scale={[1, 0.4 + random(`sp-s${i}`) * 0.8, 1]}>
          <circleGeometry args={[0.25 + random(`sp-r${i}`) * 0.6, 14]} />
          <meshStandardMaterial color={i % 3 ? "#35383b" : "#6a6a62"} roughness={1} envMapIntensity={0.2} />
        </mesh>
      ))}
      {Array.from({ length: 34 }, (_, i) => {
        const x = x0 + 0.4 + random(`sf-x${i}`) * (w - 0.8), z = (random(`sf-z${i}`) - 0.5) * LEN;
        const r = 0.2 + 0.5 * ((t * 0.01 + random(`sf-p${i}`)) % 1);
        return (
          <mesh key={i} position={[x, 0.045, z]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r, r + 0.03, 24]} />
            <meshBasicMaterial color="#8d9196" transparent opacity={0.3 * (1 - r / 0.7)} />
          </mesh>
        );
      })}
      {heave > 0.02 ? Array.from({ length: 16 }, (_, i) => {
        const z = BREACH_Z + (i / 15 - 0.5) * 7;
        const a = Math.exp(-((z - BREACH_Z) ** 2) / 8);
        return (
          <mesh key={`h${i}`} position={[BASE + 0.4 + heave * 2.2 * a, 0.03, z]} scale={[0.9 * heave * a + 0.05, 0.35 * heave * a + 0.02, 0.5]} castShadow>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial color={SLUDGE_DK} roughness={0.25} metalness={0.15} />
          </mesh>
        );
      }) : null}
    </group>
  );
};

/** OverflowPipe: one thin steel pipe laid through the crest at z (the only emergency spillway); `trickle` 0..1 runs water
 *  out of its downstream mouth; `lit` 0..1 rings its mouth amber. */
export const OverflowPipe: React.FC<{ z: number; t: number; trickle?: number; lit?: number; r?: number }> = ({ z, t, trickle = 0, lit = 0, r = 0.09 }) => {
  const y = DH - 0.32;
  const len = 2 * refuseFaceX(y) + 0.5;
  return (
    <group position={[0, y, z]}>
      <mesh rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[r, r, len, 24, 1, true]} />
        <meshStandardMaterial color="#7e7a72" roughness={0.45} metalness={0.7} side={2} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * len) / 2, 0, 0]} rotation-y={Math.PI / 2}>
          <ringGeometry args={[r * 0.82, r, 24]} />
          <meshStandardMaterial color={lit > 0.02 && s > 0 ? "#ffa531" : "#5d5a54"} emissive={lit > 0.02 && s > 0 ? "#ffa531" : "#000000"} emissiveIntensity={0.8 * lit} side={2} />
        </mesh>
      ))}
      {trickle > 0.02 ? Array.from({ length: 18 }, (_, i) => {
        const a = (t * 0.035 + i / 18) % 1;
        return (
          <mesh key={i} position={[len / 2 + 0.05 + a * 0.5, -a * a * 2.2, (random(`op-${i}`) - 0.5) * r]}>
            <sphereGeometry args={[r * 0.35 * trickle, 8, 6]} />
            <meshStandardMaterial color="#8fa3ad" roughness={0.2} metalness={0.1} transparent opacity={0.8} />
          </mesh>
        );
      }) : null}
    </group>
  );
};

export default RefuseDam;
