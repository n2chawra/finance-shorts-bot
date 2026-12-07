// Face3D (2026-11-29, owner note on How Tech Works' v-20261129-22: "The face animation is very bad"): a
// sculpted human head for the 3D kit, so a beat about a face (Face ID, a camera, a scan, a person looking at a
// screen) never stands an egg with a cone nose in front of the viewer. One displaced sphere carries the face:
// eye sockets, a brow ridge, a nose with a bridge, tip and nostril wings, cheekbones, lips with a mouth line, a
// chin and a jaw that narrows; real eyeballs with irises sit in the sockets behind lids that blink from a seed;
// ears, hair, neck and shoulders make it read as a person at any size.
//
// Local space: the head's centre at the origin, the face looking toward +z, the neck and shoulders below.
// `bustSkin(u, v)` gives the same skin surface in JS, so dots, scans and meshes land on the face itself:
// `bustDots()` (a jittered grid of points with their depth, 0 = nearest the viewer in front, the nose tip),
// `FaceMap3D` (the same surface as a glowing wire map, the "depth map") and `Dots3D` (round dots, never the
// square points a bare `pointsMaterial` draws). Put them inside `<Bust3D>` as children so they turn with it.
import type { ThreeElements } from "@react-three/fiber";
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { clamp01, lerp, rnd, type V3 } from "./core";
import { glow, mat } from "./Proc";
import { canvasTexture } from "./textures";

type Group = ThreeElements["group"];

/** the head's radii: width, height, depth (the face is a little flatter than the back of the skull) */
export const BUST_R: V3 = [0.6, 0.8, 0.68];

const sstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const g2 = (u: number, v: number, cu: number, cv: number, su: number, sv: number) =>
  Math.exp(-((u - cu) ** 2) / (2 * su * su) - ((v - cv) ** 2) / (2 * sv * sv));

/** The face's relief toward +z at (u, v) on the unit head (u across, v up, both -1..1), in units of the
 * head's depth radius. Positive = closer to a viewer in front. */
export function faceRelief(u: number, v: number): number {
  let d = 0;
  for (const s of [-1, 1]) {
    d -= 0.1 * g2(u, v, s * 0.34, 0.11, 0.12, 0.085); // eye socket
    d += 0.055 * g2(u, v, s * 0.44, -0.1, 0.13, 0.09); // cheekbone
    d -= 0.035 * g2(u, v, s * 0.42, -0.42, 0.11, 0.12); // hollow under the cheekbone
    d += 0.075 * g2(u, v, s * 0.09, -0.235, 0.045, 0.035); // nostril wing
  }
  d += 0.05 * g2(u, v, 0, 0.29, 0.4, 0.05); // brow ridge
  // the nose: a bridge that rises from between the eyes to the tip, then falls away under it
  const along = sstep(0.24, -0.2, v); // 0 at the bridge's top, 1 at the tip
  const under = v < -0.22 ? Math.exp(-((v + 0.22) ** 2) / (2 * 0.028 ** 2)) : 1;
  const top = sstep(0.34, 0.2, v);
  const w = 0.042 + 0.045 * along;
  d += top * under * (0.035 + 0.19 * along) * Math.exp(-(u * u) / (2 * w * w));
  d += 0.04 * g2(u, v, 0, -0.2, 0.06, 0.05); // the tip's ball
  // the mouth: upper lip, lower lip, the line between them, a little philtrum
  d += 0.012 * g2(u, v, 0, -0.34, 0.035, 0.04);
  d += 0.065 * g2(u, v, 0, -0.43, 0.16, 0.032);
  d += 0.07 * g2(u, v, 0, -0.52, 0.13, 0.038);
  d -= 0.04 * g2(u, v, 0, -0.475, 0.16, 0.011);
  d += 0.075 * g2(u, v, 0, -0.78, 0.16, 0.09); // chin
  return d;
}

/** a point on the unit sphere → the head's surface (the face's relief on the front, the jaw narrowing) */
function shape(sx: number, sy: number, sz: number): V3 {
  const [rx, ry, rz] = BUST_R;
  const taper = 1 - 0.24 * sstep(-0.1, -0.95, sy); // the jaw narrows toward the chin
  const front = sstep(0.05, 0.5, sz);
  const flat = sz > 0 ? Math.pow(sz, 0.78) : sz * 1.12; // a flatter face, a rounder back of the skull
  const z = rz * (flat + front * faceRelief(sx, sy));
  return [rx * sx * taper, ry * sy, z];
}

/** The skin's point in front of (u, v) (u across, v up; -1..1 inside the head's outline), or null outside it. */
export function bustSkin(u: number, v: number): V3 | null {
  const r = 1 - u * u - v * v;
  if (r <= 0.01) return null;
  return shape(u, v, Math.sqrt(r));
}

export type BustDot = { p: V3; depth: number };
/** Dots on the face (a jittered grid, `step` in u/v units), each with its depth: 0 = nearest a viewer in
 * front (the nose tip), 1 = farthest (the sides of the face). Same seed → same dots. */
export function bustDots(step = 0.05, seed = "bust"): BustDot[] {
  const raw: V3[] = [];
  let i = 0;
  for (let v = -0.9; v <= 0.62; v += step) {
    for (let u = -0.86; u <= 0.86; u += step) {
      const ju = u + (rnd(seed, i) - 0.5) * step * 0.7, jv = v + (rnd(seed, i + 7919) - 0.5) * step * 0.7;
      i++;
      if (ju * ju + jv * jv > 0.8) continue;
      const p = bustSkin(ju, jv);
      if (p) raw.push([p[0], p[1], p[2] + 0.008]);
    }
  }
  let zmin = Infinity, zmax = -Infinity;
  for (const p of raw) { zmin = Math.min(zmin, p[2]); zmax = Math.max(zmax, p[2]); }
  return raw.map((p) => ({ p, depth: (zmax - p[2]) / Math.max(1e-6, zmax - zmin) }));
}

const geos = new Map<string, THREE.BufferGeometry>();
/** the head's skin (whole, or only its front as a wire map), made once per resolution */
function headGeometry(w: number, h: number, frontOnly: boolean): THREE.BufferGeometry {
  const key = `${w}x${h}${frontOnly ? "f" : ""}`;
  const hit = geos.get(key);
  if (hit) return hit;
  // three's sphere: z = sin(phi)·sin(theta), so phi 0..π is the half facing +z
  const g = frontOnly ? new THREE.SphereGeometry(1, w, h, 0, Math.PI, 0.55, 2.2) : new THREE.SphereGeometry(1, w, h);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = shape(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  geos.set(key, g);
  return g;
}

/** how much of the lips' colour and the cheeks' warmth a point of the head carries (0..1 each) */
export function faceTint(u: number, v: number, front: number): [number, number] {
  const lips = Math.min(1, 1.25 * (g2(u, v, 0, -0.43, 0.15, 0.03) + g2(u, v, 0, -0.52, 0.12, 0.035))) * front;
  const cheek = 0.6 * (g2(u, v, -0.42, -0.18, 0.12, 0.1) + g2(u, v, 0.42, -0.18, 0.12, 0.1)) * front;
  return [lips, cheek];
}

const skins = new Map<string, THREE.BufferGeometry>();
/** the whole head with per-vertex colour (skin tone, redder lips, warm cheeks), sharing the shape's buffers */
function skinGeometry(tone: string): THREE.BufferGeometry {
  const hit = skins.get(tone);
  if (hit) return hit;
  const base = headGeometry(160, 120, false);
  const unit = new THREE.SphereGeometry(1, 160, 120).attributes.position as THREE.BufferAttribute;
  const c = new THREE.Color(tone), lip = new THREE.Color(tone).multiply(new THREE.Color("#c46a68")), warm = new THREE.Color(tone).lerp(new THREE.Color("#e08f80"), 0.5);
  const col = new Float32Array(unit.count * 3);
  const t = new THREE.Color();
  for (let i = 0; i < unit.count; i++) {
    const [lips, cheek] = faceTint(unit.getX(i), unit.getY(i), sstep(0.3, 0.7, unit.getZ(i)));
    t.copy(c).lerp(warm, cheek).lerp(lip, lips);
    col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", base.getAttribute("position"));
  g.setAttribute("normal", base.getAttribute("normal"));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(base.getIndex());
  skins.set(tone, g);
  return g;
}

let hairGeo: THREE.BufferGeometry | null = null;
/** short hair: a cap on the head's own surface, a little proud of it, tipped back so the hairline sits at the
 * top of the forehead in front and at the nape behind */
function hairGeometry(): THREE.BufferGeometry {
  if (hairGeo) return hairGeo;
  const g = new THREE.SphereGeometry(1, 72, 28, 0, Math.PI * 2, 0, 1.36);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const tilt = -0.36, c = Math.cos(tilt), sn = Math.sin(tilt);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const [px, py, pz] = shape(x, y * c - z * sn, y * sn + z * c);
    pos.setXYZ(i, px * 1.035, py * 1.03 + 0.008, pz * 1.035);
  }
  g.computeVertexNormals();
  hairGeo = g;
  return g;
}

/** the eye's centre (left = -1, right = +1, as the viewer in front sees them: -1 on screen left) */
export function bustEye(side: -1 | 1): V3 {
  const p = bustSkin(side * 0.34, 0.11)!;
  return [p[0], p[1], p[2] - 0.05];
}
const EYE_R = 0.078;

/** One eye: a wet white ball, an iris and pupil that look where told, an upper lid that blinks or closes and a
 * lower lid. `open` 0 (shut) .. 1 (wide); `look` [yaw, pitch] radians. */
const Eye: React.FC<{ side: -1 | 1; open: number; look: [number, number]; iris: string; tone: string }> = ({ side, open, look, iris, tone }) => {
  const c = bustEye(side);
  const lid = lerp(1.05, -0.28, clamp01(open)); // the upper lid's tilt: forward (down) when shut
  return (
    <group position={c}>
      <mesh material={mat("glossy", "#f1ede6", { roughness: 0.18, clearcoat: 1 })}>
        <sphereGeometry args={[EYE_R, 28, 20]} />
      </mesh>
      <group rotation={[-look[1], look[0], 0]}>
        <mesh rotation-x={Math.PI / 2} material={mat("glossy", iris, { roughness: 0.3 })}>
          <sphereGeometry args={[EYE_R * 1.006, 24, 8, 0, Math.PI * 2, 0, 0.5]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} material={mat("glossy", "#07080b")}>
          <sphereGeometry args={[EYE_R * 1.012, 20, 6, 0, Math.PI * 2, 0, 0.22]} />
        </mesh>
      </group>
      {/* upper lid: a skin hemisphere a little bigger than the ball, tilted down over it to blink */}
      <mesh rotation-x={lid} material={mat("clay", tone)}>
        <sphereGeometry args={[EYE_R * 1.14, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* lower lid */}
      <mesh rotation-x={Math.PI + 0.45} material={mat("clay", tone)}>
        <sphereGeometry args={[EYE_R * 1.12, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
};

export type Bust3DProps = Group & {
  /** skin, hair, shirt and iris colours (a clay-model look by default) */
  tone?: string;
  hair?: string;
  shirt?: string;
  iris?: string;
  /** eyes open 0..1 (blinks still come on top of it unless `blink` is false) */
  eyes?: number;
  /** seeded blinks, one every 2.5–4 s; false for none (a face being scanned can hold still) */
  blink?: boolean | string;
  /** where the eyes look: [yaw, pitch] radians (+yaw = toward +x) */
  look?: [number, number];
  /** the head's own turn and nod, radians */
  turn?: number;
  nod?: number;
  /** a slow breathing rise of the shoulders and head (default on) */
  breathe?: boolean;
  /** 0..1 tints the skin with a glow (the face lit by infrared, a screen) */
  lit?: number;
  litColor?: string;
  /** shoulders and neck (default on); false for a floating head in a diagram */
  body?: boolean;
  /** extra things in the head's own space (dots, a face map, a scan line): they turn and nod with it */
  children?: React.ReactNode;
};

/** A sculpted human head and shoulders, face toward +z. See the file's header. */
export const Bust3D: React.FC<Bust3DProps> = ({
  tone = "#d2ad92", hair = "#2d2521", shirt = "#3b4a63", iris = "#5a4334", eyes = 1, blink = true, look = [0, 0],
  turn = 0, nod = 0, breathe = true, lit = 0, litColor = "#ff3b4e", body = true, children, ...g
}) => {
  const frame = useCurrentFrame();
  const seed = typeof blink === "string" ? blink : "bust";
  const blinks = useMemo(() => {
    if (blink === false) return [] as number[];
    const out: number[] = [];
    let f = 20 + Math.floor(random(`${seed}:b0`) * 40);
    for (let i = 1; f < 9000 && i < 400; i++) { out.push(f); f += 75 + Math.floor(random(`${seed}:b${i}`) * 45); }
    return out;
  }, [blink, seed]);
  const since = blinks.reduce((m, b) => (frame >= b ? Math.min(m, frame - b) : m), 99);
  const shut = since < 6 ? Math.sin((since / 6) * Math.PI) : 0;
  const open = clamp01(eyes) * (1 - shut);
  const breath = breathe ? Math.sin(frame * 0.07) : 0;
  const skin = lit > 0.02
    ? mat("clay", "#ffffff", { vertexColors: true, emissive: litColor, emissiveIntensity: Math.round(clamp01(lit) * 20) / 20 * 0.35 })
    : mat("clay", "#ffffff", { vertexColors: true });
  const head = skinGeometry(tone);
  return (
    <group {...g}>
      {body && (
        <group position={[0, breath * 0.006, 0]}>
          <mesh position={[0, -0.98, -0.1]} material={mat("clay", tone)} castShadow>
            <cylinderGeometry args={[0.23, 0.27, 0.7, 28]} />
          </mesh>
          <mesh position={[0, -1.52, -0.12]} scale={[1.45, 0.5, 0.72]} material={mat("clay", shirt)} castShadow>
            <sphereGeometry args={[0.72, 40, 20]} />
          </mesh>
          {/* the collar */}
          <mesh position={[0, -1.26, -0.08]} rotation-x={Math.PI / 2 - 0.15} material={mat("clay", shirt)}>
            <torusGeometry args={[0.3, 0.06, 10, 32]} />
          </mesh>
        </group>
      )}
      <group position={[0, breath * 0.01, 0]} rotation={[nod, turn, 0]}>
        <mesh geometry={head} material={skin} castShadow receiveShadow />
        {/* hair: a cap tipped back so the hairline sits high on the forehead */}
        <mesh geometry={hairGeometry()} material={mat("rubber", hair, { roughness: 0.7 })} />
        {/* brows */}
        {([-1, 1] as const).map((s) => {
          const b = bustSkin(s * 0.34, 0.3)!;
          return (
            <mesh key={`b${s}`} position={[b[0], b[1] - 0.005, b[2] - 0.004]} rotation={[-0.25, s * 0.38, Math.PI / 2 - s * 0.1]} scale={[0.42, 1, 0.5]} material={mat("rubber", hair, { roughness: 0.8 })}>
              <capsuleGeometry args={[0.03, 0.15, 4, 10]} />
            </mesh>
          );
        })}
        {([-1, 1] as const).map((s) => (
          <group key={`e${s}`}>
            <Eye side={s} open={open} look={look} iris={iris} tone={tone} />
            {/* ear */}
            <mesh position={[s * BUST_R[0] * 0.97, -0.02, -0.05]} rotation-y={s * 0.25} scale={[0.35, 1, 0.62]} material={mat("clay", tone)}>
              <sphereGeometry args={[0.14, 20, 14]} />
            </mesh>
          </group>
        ))}
        {children}
      </group>
    </group>
  );
};

const partial = new Map<string, THREE.BufferGeometry>();
/** the front wire map drawn from the forehead down to `k` (0..1, in 40 steps), sharing the full map's buffers */
function mapUpTo(k: number): THREE.BufferGeometry {
  const base = headGeometry(44, 30, true);
  const steps = Math.round(clamp01(k) * 40);
  const key = String(steps);
  const hit = partial.get(key);
  if (hit) return hit;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", base.getAttribute("position"));
  g.setAttribute("normal", base.getAttribute("normal"));
  g.setIndex(base.getIndex());
  const n = base.getIndex()!.count;
  g.setDrawRange(0, Math.floor((n * steps) / 40 / 3) * 3);
  partial.set(key, g);
  return g;
}

/** The face's surface as a glowing wire map (what a depth camera builds), in the head's space: `k` 0..1 draws it
 * from the forehead down (a scan sweeping the face); `fill` 0..1 adds a faint solid skin under the wires. */
export const FaceMap3D: React.FC<Group & { color?: string; k?: number; fill?: number; lift?: number }> = ({
  color = "#38e1ff", k = 1, fill = 0, lift = 0.012, ...g
}) => {
  if (k <= 0.01) return null;
  return (
    <group {...g}>
      <group position={[0, 0, lift]}>
        <mesh geometry={mapUpTo(k)} userData={{ noClip: true }}
          material={mat("white", color, { wireframe: true, emissive: color, emissiveIntensity: 1.6, transparent: true, opacity: 0.9 })} />
        {fill > 0.05 && (
          <mesh geometry={mapUpTo(k)} material={mat("white", color, { emissive: color, emissiveIntensity: 0.4, transparent: true, opacity: Math.round(clamp01(fill) * 20) / 20 * 0.3, depthWrite: false })} />
        )}
      </group>
    </group>
  );
};

/** a hard round dot with a soft rim, for point clouds */
export function dotTexture(): THREE.CanvasTexture {
  return canvasTexture("dot-round", 64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.55, "rgba(255,255,255,1)");
    grad.addColorStop(0.8, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  });
}

const hex = (c: string): [number, number, number] => {
  const col = new THREE.Color(c);
  return [col.r, col.g, col.b];
};

/** Round dots at `points` (one colour, or one per dot), `size` in world units. Use instead of a bare
 * `pointsMaterial`, which draws squares. `show` 0..1 draws the first share of them. */
export const Dots3D: React.FC<{ points: V3[]; color?: string; colors?: string[]; size?: number; opacity?: number; show?: number; bright?: number }> = ({
  points, color = "#ff3b4e", colors, size = 0.035, opacity = 1, show = 1, bright = 1,
}) => {
  const n = Math.max(0, Math.min(points.length, Math.round(points.length * clamp01(show))));
  const key = `${n}|${color}|${colors ? colors.length : 0}|${Math.round(bright * 20)}`;
  const { pos, col } = useMemo(() => {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const one = hex(color);
    for (let i = 0; i < n; i++) {
      const p = points[i]!;
      pos[i * 3] = p[0]; pos[i * 3 + 1] = p[1]; pos[i * 3 + 2] = p[2];
      const c = colors?.[i] ? hex(colors[i]!) : one;
      for (let j = 0; j < 3; j++) col[i * 3 + j] = c[j]! * bright;
    }
    return { pos, col };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, key]);
  if (n === 0) return null;
  return (
    <points key={key} userData={{ noClip: true }}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={size} map={dotTexture()} alphaTest={0.4} transparent opacity={Math.round(clamp01(opacity) * 20) / 20}
        vertexColors toneMapped={false} sizeAttenuation depthWrite={false} />
    </points>
  );
};

/** A glowing sphere that marks a point (the dot the line is about, the nose tip). */
export const Marker3D: React.FC<Group & { color?: string; r?: number }> = ({ color = "#ffb23e", r = 0.03, ...g }) => (
  <group {...g}>
    <mesh material={glow(color)}>
      <sphereGeometry args={[r, 16, 10]} />
    </mesh>
  </group>
);
