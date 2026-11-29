// Space pieces for the disaster kit (2026-11-29, for v-20261129-41, the Mars Climate Orbiter): the kit had
// no spacecraft, planet or sky, so a space-mission failure could not be drawn.
//   - Planet: a lit sphere with a seeded surface (rust plains, dark highlands, craters, a polar cap),
//     painted once per seed on a canvas (no files), `spin` turns it;
//   - Atmosphere: a thin glowing haze shell round a planet (fresnel rim, additive), `k` brightens it;
//   - Starfield: seeded stars on a far sphere, a few brighter ones twinkling with the frame;
//   - Orbiter: a Mars-orbiter-shaped probe (gold-foil box bus, one long solar wing, a high-gain dish, the main
//     engine bell under it, four small thruster clusters), `fire[i]` 0..1 puffs a thruster, `engine` lights
//     the bell, `heat` 0..1 walks the wing and bus along the ramp (grey → amber → red: the failure only),
//     `breakup` 0..1 tears the wing off and tumbles it away with seeded foil debris and sparks.
//   - TrackTube / TrackDots: a glowing tube drawn on along points to `k`, or glowing dashes (a planned path).
// Pure functions of their props (drive them from the frame); no clocks, no Math.random.
import React, { useMemo } from "react";
import * as THREE from "three";
import { clamp01, rnd, type V3 } from "../core";
import { glow, mat } from "../Proc";
import { rampColor } from "./look";

const sh = { castShadow: true, receiveShadow: true } as const;
const q = (x: number, n = 12) => Math.round(clamp01(x) * n) / n;

// ---------------------------------------------------------------- the planet

const surfaces = new Map<string, THREE.Texture>();

/** A seeded planet surface (equirectangular), painted once per seed and palette. */
function surfaceTexture(seed: string, base: string, dark: string, light: string, cap: boolean): THREE.Texture {
  const key = `${seed}|${base}|${dark}|${light}|${cap}`;
  const hit = surfaces.get(key);
  if (hit) return hit;
  const W = 2048, H = 1024;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);
  // broad dark highlands and bright plains: soft blobs
  for (let i = 0; i < 70; i++) {
    const x = rnd(`${seed}bx`, i) * W, y = H * (0.15 + 0.7 * rnd(`${seed}by`, i)), r = 30 + 120 * rnd(`${seed}br`, i);
    const tone = rnd(`${seed}bt`, i) > 0.45 ? dark : light;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, tone);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.globalAlpha = 0.35 + 0.35 * rnd(`${seed}ba`, i);
    g.fillStyle = grad;
    for (const dx of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y, r * 1.6, r, 0, 0, Math.PI * 2); g.fill(); }
  }
  // craters: a dark rim and a lit floor
  for (let i = 0; i < 900; i++) {
    const x = rnd(`${seed}cx`, i) * W, y = H * (0.08 + 0.84 * rnd(`${seed}cy`, i)), r = 1.5 + 9 * rnd(`${seed}cr`, i) ** 2;
    g.globalAlpha = 0.5;
    g.strokeStyle = dark; g.lineWidth = Math.max(1, r * 0.35);
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 0.25; g.fillStyle = light;
    g.beginPath(); g.arc(x - r * 0.2, y - r * 0.2, r * 0.6, 0, Math.PI * 2); g.fill();
  }
  // fine dust, dunes and small craters, so a close view of the surface still has grain
  for (let i = 0; i < 9000; i++) {
    const x = rnd(`${seed}fx`, i) * W, y = rnd(`${seed}fy`, i) * H, r = 0.6 + 2.2 * rnd(`${seed}fr`, i);
    g.globalAlpha = 0.18 + 0.3 * rnd(`${seed}fa`, i);
    g.fillStyle = rnd(`${seed}ft`, i) > 0.5 ? dark : light;
    g.fillRect(x, y, r, r);
  }
  // a long canyon scar
  g.globalAlpha = 0.55; g.strokeStyle = dark; g.lineWidth = 5;
  g.beginPath();
  for (let i = 0; i <= 30; i++) {
    const x = W * (0.3 + 0.35 * (i / 30)), y = H * (0.52 + 0.03 * Math.sin(i * 0.7) + 0.01 * rnd(`${seed}cv`, i));
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  if (cap) {
    const grad = g.createLinearGradient(0, 0, 0, H * 0.12);
    grad.addColorStop(0, "rgba(250,246,240,0.95)");
    grad.addColorStop(1, "rgba(250,246,240,0)");
    g.globalAlpha = 1; g.fillStyle = grad; g.fillRect(0, 0, W, H * 0.12);
  }
  g.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  surfaces.set(key, tex);
  return tex;
}

export type PlanetProps = {
  at?: V3;
  radius: number;
  /** turn about its axis (radians) */
  spin?: number;
  /** axis tilt (radians, about z) */
  tilt?: number;
  seed?: string;
  /** the surface palette: base, dark highlands, bright plains (Mars by default) */
  colors?: { base: string; dark: string; light: string };
  cap?: boolean;
};

const MARS = { base: "#a04a24", dark: "#4a2010", light: "#d08a58" };

/** A lit planet: Mars by default. */
export const Planet: React.FC<PlanetProps> = ({ at = [0, 0, 0], radius, spin = 0, tilt = 0.25, seed = "mars", colors = MARS, cap = true }) => {
  const material = useMemo(() => {
    const map = surfaceTexture(seed, colors.base, colors.dark, colors.light, cap);
    return new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0, bumpMap: map, bumpScale: 0.3, envMapIntensity: 0 });
  }, [seed, colors.base, colors.dark, colors.light, cap]);
  return (
    <group position={at} rotation-z={tilt}>
      <mesh rotation-y={spin} material={material} receiveShadow>
        <sphereGeometry args={[radius, 128, 96]} />
      </mesh>
    </group>
  );
};

const atmos = new Map<string, THREE.Material>();
function atmosphereMaterial(color: string, k: number): THREE.Material {
  const key = `${color}|${q(k, 20)}`;
  let m = atmos.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: q(k, 20) } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uK; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.6); gl_FragColor = vec4(uColor * (0.5 + 0.9 * uK), f * (0.25 + 0.3 * uK)); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    });
    atmos.set(key, m);
  }
  return m;
}

/** A thin haze shell round a planet (fresnel rim glow). `thickness` is a share of the radius. */
export const Atmosphere: React.FC<{ at?: V3; radius: number; thickness?: number; color?: string; k?: number }> = ({
  at = [0, 0, 0], radius, thickness = 0.03, color = "#ff9a5a", k = 0.5,
}) => (
  <mesh position={at} material={atmosphereMaterial(color, k)} userData={{ noClip: true, noFade: true }}>
    <sphereGeometry args={[radius * (1 + thickness), 96, 64]} />
  </mesh>
);

// ---------------------------------------------------------------- the sky

/** Seeded stars on a far sphere; `t` (frames) twinkles a few. */
export const Starfield: React.FC<{ n?: number; radius?: number; seed?: string; t?: number }> = ({ n = 5000, radius = 400, seed = "stars", t = 0 }) => {
  const geo = useMemo(() => {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd(`${seed}u`, i) * 2 - 1, a = rnd(`${seed}a`, i) * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos.set([radius * s * Math.cos(a), radius * u, radius * s * Math.sin(a)], i * 3);
      const b = 0.35 + 0.65 * rnd(`${seed}b`, i) ** 3, warm = rnd(`${seed}w`, i);
      col.set([b * (warm > 0.8 ? 1 : 0.85), b * 0.9, b * (warm < 0.2 ? 1 : 0.85)], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [n, radius, seed]);
  const pm = useMemo(() => new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false }), []);
  const bright = Array.from({ length: 14 }, (_, i) => {
    const u = rnd(`${seed}U`, i) * 2 - 1, a = rnd(`${seed}A`, i) * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const tw = 0.55 + 0.45 * Math.sin(t * 0.13 + i * 1.7);
    return { p: [radius * 0.95 * s * Math.cos(a), radius * 0.95 * u, radius * 0.95 * s * Math.sin(a)] as V3, tw };
  });
  return (
    <group userData={{ noClip: true }}>
      <points geometry={geo} material={pm} />
      {bright.map((b, i) => (
        <mesh key={i} position={b.p} material={glow("#fff4e0", q(b.tw, 10))}><sphereGeometry args={[radius * 0.0022, 6, 6]} /></mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- the orbiter

/** The four thruster clusters' places on the bus (local), and their nozzle directions. */
export const ORBITER_THRUSTERS: { at: V3; dir: V3 }[] = [
  { at: [0.52, -0.42, 0.52], dir: [1, 0, 0] },
  { at: [-0.52, -0.42, 0.52], dir: [-1, 0, 0] },
  { at: [0.52, -0.42, -0.52], dir: [0, 0, -1] },
  { at: [-0.52, -0.42, -0.52], dir: [0, -1, 0] },
];

const heatMat = (base: string, v: number, metal = 0.6) => {
  const s = q(v);
  if (s <= 0) return mat("aluminium", base, { roughness: 0.4, metalness: metal });
  const c = `#${rampColor(s).getHexString()}`;
  return mat("aluminium", c, { roughness: 0.45, metalness: 0.4, emissive: c, emissiveIntensity: 0.25 + s * 1.8 });
};

export type OrbiterProps = {
  /** 0..1 per thruster cluster (ORBITER_THRUSTERS): a puff of hot gas out of its nozzle */
  fire?: number[];
  /** 0..1 the main engine's glow */
  engine?: number;
  /** 0..1 heating of the wing and the bus along the ramp (the failure) */
  heat?: number;
  /** 0..1 the wing tears off and tumbles away, foil and sparks fly */
  breakup?: number;
  /** the solar wing's turn about its boom (radians) */
  wingTurn?: number;
  seed?: string;
};

/** A Mars-orbiter-shaped probe, about 1 unit tall: box bus in gold foil, one long solar wing (+x), the
 * high-gain dish on top, the main engine bell underneath (−y), four small thruster clusters. */
export const Orbiter: React.FC<OrbiterProps> = ({ fire = [], engine = 0, heat = 0, breakup = 0, wingTurn = 0, seed = "orbiter" }) => {
  const foil = mat("gold", "#d9a441", { roughness: 0.32, metalness: 1 });
  const foilDark = mat("gold", "#a8782c", { roughness: 0.5, metalness: 1 });
  const black = mat("blackPlastic");
  const white = mat("white", "#e8e6e0", { roughness: 0.5 });
  const cell = mat("silicon", "#1d2a63", { roughness: 0.2, metalness: 0.7 });
  const frame = mat("aluminium");
  const b = clamp01(breakup);
  const wingFly = b * b;
  const wingPos: V3 = [0.5 + 1.6 * wingFly, 0.1 + 0.9 * wingFly, -0.4 * wingFly];
  const wingRot: V3 = [wingTurn + 2.4 * wingFly, 0.9 * wingFly, -1.6 * wingFly];
  const panels = 4;
  const hv = clamp01(heat);
  return (
    <group rotation={[b * 0.9, b * 1.4, b * 0.5]}>
      {/* the bus: a gold-foil box with crinkle seams */}
      <mesh material={hv > 0 ? heatMat("#d9a441", hv * 0.8, 1) : foil} {...sh}><boxGeometry args={[0.9, 0.8, 0.9]} /></mesh>
      {[-0.2, 0.15].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={foilDark}><boxGeometry args={[0.905, 0.02, 0.905]} /></mesh>
      ))}
      <mesh position={[0, 0.42, 0]} material={white} {...sh}><boxGeometry args={[0.82, 0.04, 0.82]} /></mesh>
      {/* radiator panel and star trackers */}
      <mesh position={[0, 0, 0.456]} material={white}><planeGeometry args={[0.5, 0.5]} /></mesh>
      {[-0.25, 0.25].map((x) => (
        <mesh key={x} position={[x, 0.3, 0.47]} rotation-x={Math.PI / 2} material={black}><cylinderGeometry args={[0.04, 0.05, 0.08, 12]} /></mesh>
      ))}
      {/* the high-gain dish on its mast */}
      <mesh position={[-0.15, 0.55, 0]} material={frame}><cylinderGeometry args={[0.02, 0.02, 0.26, 8]} /></mesh>
      <group position={[-0.15, 0.72, 0]} rotation={[0, 0, 0.5]}>
        <mesh material={white} {...sh}><sphereGeometry args={[0.36, 32, 12, 0, Math.PI * 2, 0, 0.7]} /></mesh>
        <mesh position={[0, 0.06, 0]} rotation-x={Math.PI} material={black}><coneGeometry args={[0.03, 0.2, 8]} /></mesh>
      </group>
      {/* the main engine bell */}
      <mesh position={[0, -0.52, 0]} material={frame} {...sh}><cylinderGeometry args={[0.07, 0.17, 0.24, 24, 1, true]} /></mesh>
      <mesh position={[0, -0.46, 0]} material={engine > 0.02 ? glow("#ffb45a", q(engine, 10)) : black}><cylinderGeometry args={[0.06, 0.14, 0.14, 20]} /></mesh>
      {engine > 0.02 ? (
        <mesh position={[0, -0.8, 0]} rotation-x={Math.PI} material={glow("#ffd9a0", q(engine * 0.6, 10))}><coneGeometry args={[0.15, 0.5 * engine, 20, 1, true]} /></mesh>
      ) : null}
      {/* the thruster clusters and their puffs */}
      {ORBITER_THRUSTERS.map((th, i) => {
        const k = clamp01(fire[i] ?? 0);
        const d = new THREE.Vector3(...th.dir).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
        return (
          <group key={i} position={th.at}>
            <mesh material={frame}><boxGeometry args={[0.1, 0.08, 0.1]} /></mesh>
            <group quaternion={quat}>
              <mesh position={[0, 0.07, 0]} material={black}><cylinderGeometry args={[0.018, 0.03, 0.06, 10]} /></mesh>
              {k > 0.02 ? (
                <>
                  <mesh position={[0, 0.07 + 0.22 * k, 0]} material={glow("#cfe6ff", q(0.9 * k, 10))}><coneGeometry args={[0.07 * k + 0.02, 0.44 * k, 12, 1, true]} /></mesh>
                  <mesh position={[0, 0.12 + 0.3 * k, 0]} material={glow("#ffffff", q(0.5 * k, 10))}><sphereGeometry args={[0.05 + 0.08 * k, 10, 8]} /></mesh>
                  <pointLight position={[0, 0.2, 0]} intensity={1.5 * k} distance={1.5} color="#cfe6ff" />
                </>
              ) : null}
            </group>
          </group>
        );
      })}
      {/* the solar wing: a boom and four panels of cells */}
      <group position={wingPos} rotation={wingRot}>
        <mesh position={[0.25, 0, 0]} rotation-z={Math.PI / 2} material={frame}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /></mesh>
        {Array.from({ length: panels }, (_, i) => (
          <group key={i} position={[0.55 + i * 0.62, 0, 0]}>
            <mesh material={frame} {...sh}><boxGeometry args={[0.6, 0.02, 0.86]} /></mesh>
            <mesh position={[0, 0.012, 0]} material={hv > 0 ? heatMat("#1d2a63", hv * (0.6 + 0.12 * i), 0.7) : cell}><boxGeometry args={[0.56, 0.006, 0.82]} /></mesh>
            {[-0.2, 0, 0.2].map((z) => (
              <mesh key={z} position={[0, 0.017, z]} material={frame}><boxGeometry args={[0.56, 0.004, 0.008]} /></mesh>
            ))}
          </group>
        ))}
      </group>
      {/* foil and sparks once it breaks */}
      {b > 0.02 ? Array.from({ length: 26 }, (_, i) => {
        const dir: V3 = [rnd(`${seed}dx`, i) - 0.3, rnd(`${seed}dy`, i) - 0.4, rnd(`${seed}dz`, i) - 0.5];
        const r = 0.3 + 2.4 * b * (0.4 + rnd(`${seed}dr`, i));
        const spark = i % 3 === 0;
        return (
          <mesh key={i} position={[dir[0] * r + 0.4, dir[1] * r, dir[2] * r]} rotation={[i, i * 2.1 * b, i * 0.7]}
            material={spark ? glow(i % 2 ? "#ffb23e" : "#ff6a2a", q(1 - b * 0.6, 10)) : foil}>
            {spark ? <sphereGeometry args={[0.018, 6, 6]} /> : <planeGeometry args={[0.08 + 0.06 * rnd(`${seed}ds`, i), 0.05]} />}
          </mesh>
        );
      }) : null}
    </group>
  );
};

// ---------------------------------------------------------------- paths

const solids = new Map<string, THREE.Material>();
/** A flat, unlit colour that keeps its hue (no bloom wash): a line that must read as exactly this colour. */
const solidMat = (color: string) => {
  let m = solids.get(color);
  if (!m) { m = new THREE.MeshBasicMaterial({ color, toneMapped: false }); solids.set(color, m); }
  return m;
};

/** A smooth curve through points (world units). */
export const trackCurve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));

/** A tube along points, drawn on from its start to `k` (0..1). */
export const TrackTube: React.FC<{ pts: V3[]; k: number; color: string; r?: number; bright?: number; solid?: boolean }> = ({ pts, k, color, r = 0.045, bright = 0.8, solid = false }) => {
  const kk = q(k, 40);
  const geo = useMemo(() => {
    if (kk <= 0.01) return null;
    const c = trackCurve(pts);
    const n = Math.max(2, Math.round(60 * kk));
    const sub = Array.from({ length: n + 1 }, (_, i) => c.getPoint((i / n) * kk));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), n * 2, r, 10, false);
  }, [pts, kk, r]);
  if (!geo) return null;
  return <mesh geometry={geo} material={solid ? solidMat(color) : glow(color, bright)} userData={{ noClip: true }} />;
};

/** Dashes (small glowing beads) along points up to `k`. */
export const TrackDots: React.FC<{ pts: V3[]; k: number; color: string; n?: number; r?: number }> = ({ pts, k, color, n = 46, r = 0.05 }) => {
  const c = useMemo(() => trackCurve(pts), [pts]);
  const m = Math.floor(n * clamp01(k));
  return (
    <group userData={{ noClip: true }}>
      {Array.from({ length: m }, (_, i) => {
        const p = c.getPoint(i / n);
        return <mesh key={i} position={[p.x, p.y, p.z]} material={glow(color, 0.75)}><sphereGeometry args={[r, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

