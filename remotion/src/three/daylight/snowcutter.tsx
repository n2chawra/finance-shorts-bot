// A BRO heavy rotary snow cutter (first made for v-20261230-71, how the Zojila pass is opened every spring): a yellow
// 4x4 forward-control truck carrying a two-stage cutter in front. Two rows of spiral auger drums (a big lower pair and a
// smaller upper pair, opposite-handed so both halves feed the middle) chew into the snow and push it to the centre, where
// an impeller in its drum throws it up a rotating discharge chute and out past a hinged deflector, high over the road's
// side wall. Hydraulic lift arms and rams hold the cutter on the truck's push frame; the cab has glazing, wipers that sweep,
// mirrors, steps and two amber beacons; behind it the blower's engine module with louvres, an exhaust stack, a fuel tank and
// a ladder; four big lugged tyres wear snow chains; snow is packed on the roof, the hood and the guards.
// `SnowWall`: the wall of old snow the cutter works against (taller than the truck): layered falls, scallop marks left by
// the augers and a cornice on top, along the road side (-z) and/or across the road ahead (+x).
// Units: metres; the truck faces +x, y up, z across (the chute throws toward -z at `chute` 0). Time `t` in seconds.
// Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { paintedIron } from "./materials";
import { SnowSpray } from "./kashmir";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const G = 9.81;

/** the machine's main dimensions (a heavy cutter-blower on a 4x4 truck, about 8.8 m long with the cutter, 2.9 m wide) */
export const SC = {
  /** length (x), height to the chute's top (y), width of the cutter (z) */
  size: [8.8, 4.05, 2.95] as V3,
  /** the centre of the footprint */
  centre: [0.38, 0, 0] as V3,
  /** wheel radius and axles */
  wheelR: 0.62, frontAxle: 0.85, rearAxle: -2.7, track: 1.04,
  /** the cutter housing: back plate x, front lip x, half width, hood centre and radius */
  backX: 2.6, frontX: 4.74, half: 1.46, hood: [3.65, 1.0] as [number, number], hoodR: 1.05,
  /** the augers: centre (x, y), outer radius */
  lower: [3.97, 0.63, 0.52] as V3, upper: [3.72, 1.48, 0.4] as V3,
  /** the impeller drum (axis along x) */
  impeller: [2.83, 1.05, 0.6] as V3,
  /** the chute's turning ring */
  chuteBase: [2.83, 1.68, 0] as V3,
};

// ---- materials -----------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  texCache.set(key, t);
  return t;
}
const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material): THREE.Material {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}
const std = (color: string, rough = 0.5, metal = 0.1, side: THREE.Side = THREE.FrontSide) => () =>
  finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side }));
function glow(color: string, k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 8) / 8;
  return mat(`scglow${color}${s}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4 + s * 2.6, roughness: 0.3, transparent: true, opacity: 0.92 }));
}

const YELLOW = "#f0b40c";
/** road grime: a dark grey-brown that rises over the lowest third of the body (by height above the ground) */
function dirty<T extends THREE.MeshStandardMaterial>(m: T): T {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vDirtY;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvDirtY = (modelMatrix * vec4(transformed, 1.0)).y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vDirtY;")
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.24, 0.21, 0.17), 0.8 * smoothstep(2.2, 0.35, vDirtY));");
  };
  m.customProgramCacheKey = () => "sc-dirt";
  return m;
}
/** BRO yellow, with a grimy lower band and dark streaks of road spray */
const yellowTex = () => canvasTex("sc-yellow", 512, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, YELLOW); grd.addColorStop(0.7, "#e2a90e"); grd.addColorStop(1, "#9c7a2a");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) {
    const x = random(`yx${i}`) * 512, y = 250 + random(`yy${i}`) * 260;
    g.fillStyle = `rgba(70,55,35,${0.06 + random(`ya${i}`) * 0.12})`;
    g.fillRect(x, y, 2 + random(`yw${i}`) * 5, 20 + random(`yh${i}`) * 80);
  }
  // mud splashed on the lowest quarter
  for (let i = 0; i < 140; i++) {
    g.fillStyle = `rgba(${90 + random(`ym${i}`) * 30},${72 + random(`yn${i}`) * 20},50,${0.15 + random(`yo${i}`) * 0.3})`;
    g.beginPath(); g.ellipse(random(`yp${i}`) * 512, 430 + random(`yq${i}`) * 82, 2 + random(`ys${i}`) * 9, 1 + random(`yt${i}`) * 4, 0, 0, TAU); g.fill();
  }
  // scuffs and chips through the paint (small, scattered; the panel edges wear in the iron texture)
  for (let i = 0; i < 90; i++) {
    g.fillStyle = random(`yk${i}`) > 0.5 ? "rgba(120,66,30,0.55)" : "rgba(80,72,62,0.45)";
    g.beginPath(); g.ellipse(random(`ye${i}`) * 512, random(`yf${i}`) * 512, 1 + random(`yg${i}`) * 4, 0.6 + random(`yh2${i}`) * 2, random(`yj${i}`) * 3, 0, TAU); g.fill();
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(60,40,25,${0.3 + random(`yc${i}`) * 0.4})`;
    g.beginPath(); g.arc(random(`yu${i}`) * 512, random(`yv${i}`) * 512, 1 + random(`yr${i}`) * 3, 0, TAU); g.fill();
  }
});
const M = {
  yellow: () => mat("sc-yellow", () => dirty(finish(new THREE.MeshStandardMaterial({ map: yellowTex(), roughness: 0.45, metalness: 0.25 })))),
  yellowIron: () => mat("sc-yiron", () => dirty(finish(new THREE.MeshStandardMaterial({ map: paintedIron(YELLOW, "scy"), roughness: 0.45, metalness: 0.3 })))),
  inner: () => mat("sc-inner", std("#5d5b55", 0.6, 0.6, THREE.BackSide)),
  dark: () => mat("sc-dark", std("#2a2c2f", 0.65, 0.45)),
  black: () => mat("sc-black", std("#17181a", 0.6, 0.3)),
  steel: () => mat("sc-steel", std("#a7abb0", 0.32, 0.85)),
  worn: () => mat("sc-worn", std("#7d7a73", 0.45, 0.8)),
  chrome: () => mat("sc-chrome", std("#e4e7ea", 0.08, 1)),
  rubber: () => mat("sc-rubber", std("#1c1c1e", 0.92, 0)),
  red: () => mat("sc-red", std("#b8261c", 0.45, 0.2)),
  white: () => mat("sc-white", std("#eceae2", 0.5, 0.1)),
  rim: () => mat("sc-rim", std("#c79a12", 0.5, 0.4)),
  glass: () => mat("sc-glass", () => new THREE.MeshPhysicalMaterial({ color: "#b4cadb", roughness: 0.03, metalness: 0.35, transparent: true, opacity: 0.38, clearcoat: 1, reflectivity: 0.9 })),
  cabin: () => mat("sc-cabin", std("#8a8f96", 0.8, 0.05)),
  lamp: () => mat("sc-lamp", () => new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#fff1c8", emissiveIntensity: 0.8, roughness: 0.2 })),
  tail: () => mat("sc-tail", () => new THREE.MeshStandardMaterial({ color: "#c0180e", emissive: "#a8100a", emissiveIntensity: 0.5, roughness: 0.3 })),
  hose: () => mat("sc-hose", std("#202123", 0.8, 0.05)),
  rust: () => mat("sc-rust", () => new THREE.MeshStandardMaterial({ color: "#7a4322", roughness: 0.9, transparent: true, opacity: 0.6 })),
  crust: () => mat("sc-crust", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#c9ccd0", roughness: 0.8 })),
  chain: () => mat("sc-chain", std("#8d9095", 0.35, 0.9)),
  snow: () => mat("sc-snow", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#ffffff", roughness: 0.75, metalness: 0 })),
  dirtySnow: () => mat("sc-dsnow", () => new THREE.MeshStandardMaterial({ map: snowTex(), color: "#d9dade", roughness: 0.85, metalness: 0 })),
  flake: () => mat("sc-flake", () => new THREE.MeshStandardMaterial({ color: "#f1f5fa", roughness: 0.95 })),
  mist: () => mat("sc-mist", () => new THREE.MeshStandardMaterial({ color: "#f4f8fc", roughness: 1, transparent: true, opacity: 0.38, depthWrite: false })),
};
const snowTex = () => canvasTex("sc-snowtex", 512, 512, (g) => {
  g.fillStyle = "#f2f5f9"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 500; i++) {
    g.globalAlpha = 0.05 + random(`ss${i}`) * 0.12;
    g.fillStyle = random(`sk${i}`) > 0.5 ? "#c6d3e3" : "#ffffff";
    const r = 4 + random(`sr${i}`) * 34;
    g.beginPath(); g.ellipse(random(`sx${i}`) * 512, random(`sy${i}`) * 512, r, r * 0.6, random(`sa${i}`) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}, [2, 2]);

// ---- small helpers -------------------------------------------------------------------------------------

const UP = new THREE.Vector3(0, 1, 0);
/** a cylinder between two points */
const Rod: React.FC<{ a: V3; b: V3; r: number; m: THREE.Material; seg?: number; shadow?: boolean }> = ({ a, b, r, m, seg = 12, shadow = true }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const len = d.length();
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  const mid = A.clone().add(B).multiplyScalar(0.5);
  return <mesh position={mid} quaternion={qn} material={m} castShadow={shadow}><cylinderGeometry args={[r, r, len, seg]} /></mesh>;
};
/** a hydraulic ram: a painted barrel at `a` and a chrome rod to `b`, with eyes at both ends */
const Ram: React.FC<{ a: V3; b: V3; r: number }> = ({ a, b, r }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const mid = A.clone().lerp(B, 0.55);
  return (
    <group>
      <Rod a={a} b={[mid.x, mid.y, mid.z]} r={r} m={M.yellowIron()} />
      <Rod a={[mid.x, mid.y, mid.z]} b={b} r={r * 0.5} m={M.chrome()} />
      <mesh position={a} material={M.dark()}><sphereGeometry args={[r * 1.2, 12, 8]} /></mesh>
      <mesh position={b} material={M.dark()}><sphereGeometry args={[r * 0.9, 12, 8]} /></mesh>
    </group>
  );
};

type Inst = { p: V3; r?: V3; s?: V3 };
/** many copies of one shape (instanced, so the small parts render fast) */
const Many: React.FC<{ list: Inst[]; m: THREE.Material; shadow?: boolean; children: React.ReactNode }> = ({ list, m, shadow = true, children }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    list.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.count = list.length;
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  });
  if (!list.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, list.length]} material={m} castShadow={shadow} receiveShadow frustumCulled={false}>
      {children}
    </instancedMesh>
  );
};

// ---- geometry ------------------------------------------------------------------------------------------

/** a helicoid flight (the auger's spiral blade) along +z from 0 to `len`; `hand` +1/-1 sets the twist */
function flightGeometry(len: number, rIn: number, rOut: number, pitch: number, hand: number): THREE.BufferGeometry {
  const turns = len / pitch;
  const n = Math.ceil(turns * 40);
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * TAU * hand;
    const z = (i / n) * len;
    for (const r of [rIn, rOut]) pos.push(r * Math.cos(a), r * Math.sin(a), z);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** the flight's outer edge, a thick steel helix */
function helixCurve(len: number, r: number, pitch: number, hand: number): THREE.CatmullRomCurve3 {
  const turns = len / pitch;
  const n = Math.ceil(turns * 16);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * TAU * hand;
    pts.push(new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), (i / n) * len));
  }
  return new THREE.CatmullRomCurve3(pts);
}

/** one auger half: shaft, helical flight with a thick edge and cutting teeth; from z0 to z1 */
const AugerHalf: React.FC<{ z0: number; z1: number; rOut: number; rShaft: number; pitch: number; hand: number }> = ({ z0, z1, rOut, rShaft, pitch, hand }) => {
  const len = Math.abs(z1 - z0);
  const flight = useMemo(() => flightGeometry(len, rShaft, rOut, pitch, hand), [len, rShaft, rOut, pitch, hand]);
  const edge = useMemo(() => new THREE.TubeGeometry(helixCurve(len, rOut, pitch, hand), Math.ceil((len / pitch) * 40), 0.022, 6, false), [len, rOut, pitch, hand]);
  const flightMat = mat("sc-flight", std("#b9b4a6", 0.42, 0.7, THREE.DoubleSide));
  const teeth = useMemo(() => {
    const out: Inst[] = [];
    const turns = len / pitch;
    const n = Math.floor(turns * 12);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * turns * TAU * hand;
      const z = ((i + 0.5) / n) * len;
      out.push({ p: [(rOut + 0.025) * Math.cos(a), (rOut + 0.025) * Math.sin(a), z], r: [0, 0, a] });
    }
    return out;
  }, [len, rOut, pitch, hand]);
  const zLo = Math.min(z0, z1);
  return (
    <group position={[0, 0, zLo]}>
      <mesh position={[0, 0, len / 2]} rotation-x={Math.PI / 2} material={M.worn()} castShadow><cylinderGeometry args={[rShaft, rShaft, len, 18]} /></mesh>
      <mesh geometry={flight} material={flightMat} castShadow receiveShadow />
      <mesh geometry={edge} material={M.steel()} castShadow />
      <Many list={teeth} m={M.steel()}><BevelGeometry args={[0.07, 0.045, 0.05]} /></Many>
    </group>
  );
};

/** a whole auger row across the housing: two opposite-handed halves feeding the centre and two paddles there */
const Auger: React.FC<{ at: [number, number]; r: number; spin: number; half: number; pitch: number }> = ({ at, r, spin, half, pitch }) => {
  const shaft = r * 0.21;
  const gap = 0.46;
  return (
    <group position={[at[0], at[1], 0]} rotation-z={spin}>
      <AugerHalf z0={gap} z1={half} rOut={r} rShaft={shaft} pitch={pitch} hand={1} />
      <AugerHalf z0={-half} z1={-gap} rOut={r} rShaft={shaft} pitch={pitch} hand={-1} />
      <mesh rotation-x={Math.PI / 2} material={M.worn()}><cylinderGeometry args={[shaft, shaft, gap * 2, 16]} /></mesh>
      {[0, Math.PI].map((a) => (
        <mesh key={a} rotation-z={a} position={[Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, 0]} material={M.yellowIron()} castShadow>
          <BevelGeometry args={[r * 0.55, 0.035, gap * 0.9]} />
        </mesh>
      ))}
    </group>
  );
};

/** a big lugged tyre with snow chains on a yellow rim, its axis along z; `side` +1 on the +z side */
const Wheel: React.FC<{ at: V3; rot: number; side: number }> = ({ at, rot, side }) => {
  const R = SC.wheelR, W = 0.5;
  const tyre = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI;
      pts.push(new THREE.Vector2(R - 0.12 + Math.cos(a) * 0.12, Math.sin(a) * (W / 2)));
    }
    pts.unshift(new THREE.Vector2(0.38, -W / 2 + 0.02));
    pts.push(new THREE.Vector2(0.38, W / 2 - 0.02));
    const g = new THREE.LatheGeometry(pts, 48);
    g.rotateX(Math.PI / 2);
    return g;
  }, [R]);
  const rimDish = useMemo(() => {
    const pts = [new THREE.Vector2(0.39, -0.2), new THREE.Vector2(0.37, -0.12), new THREE.Vector2(0.24, -0.05), new THREE.Vector2(0.12, 0.0), new THREE.Vector2(0.001, 0.0)];
    const g = new THREE.LatheGeometry(pts, 32);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);
  const lugs = useMemo(() => {
    const out: Inst[] = [];
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      for (const s of [-1, 1]) {
        const aa = a + (s > 0 ? TAU / n / 2 : 0);
        out.push({ p: [(R + 0.005) * Math.cos(aa), (R + 0.005) * Math.sin(aa), s * 0.11], r: [s * 0.35, 0, aa] });
      }
    }
    return out;
  }, [R]);
  const links = useMemo(() => {
    const out: Inst[] = [];
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + 0.12;
      for (let j = 0; j < 7; j++) {
        const z = -0.21 + j * 0.07;
        const rr = R + 0.035 - Math.pow(Math.abs(z) / 0.25, 4) * 0.06;
        out.push({ p: [rr * Math.cos(a), rr * Math.sin(a), z], r: [j % 2 ? Math.PI / 2 : 0, Math.PI / 2, a] });
      }
    }
    return out;
  }, [R]);
  const nuts = useMemo(() => Array.from({ length: 10 }, (_, i): Inst => {
    const a = (i / 10) * TAU;
    return { p: [0.16 * Math.cos(a), 0.16 * Math.sin(a), 0.02], r: [Math.PI / 2, 0, 0] };
  }), []);
  return (
    <group position={at} rotation-y={side > 0 ? 0 : Math.PI}>
      <group rotation-z={rot}>
        <mesh geometry={tyre} material={M.rubber()} castShadow receiveShadow />
        <Many list={lugs} m={M.rubber()}><BevelGeometry args={[0.07, 0.22, 0.05]} /></Many>
        <Many list={links} m={M.chain()} shadow={false}><torusGeometry args={[0.03, 0.009, 5, 10]} /></Many>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0, s * 0.23]} material={M.chain()}><torusGeometry args={[R - 0.06, 0.009, 5, 64]} /></mesh>
        ))}
        <group position={[0, 0, 0.2]}>
          <mesh geometry={rimDish} material={M.rim()} castShadow />
          <mesh position={[0, 0, 0.03]} rotation-x={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.1, 0.12, 0.12, 20]} /></mesh>
          <Many list={nuts} m={M.steel()}><cylinderGeometry args={[0.018, 0.018, 0.05, 6]} /></Many>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * TAU;
            return <mesh key={i} position={[0.3 * Math.cos(a), 0.3 * Math.sin(a), -0.06]} rotation-z={a} material={M.dark()}><BevelGeometry args={[0.07, 0.035, 0.03]} /></mesh>;
          })}
        </group>
        {/* snow caught in the tread at the bottom */}
        <mesh position={[0, -R + 0.05, 0]} scale={[0.35, 0.08, 0.26]} material={M.dirtySnow()}><sphereGeometry args={[1, 12, 8]} /></mesh>
      </group>
    </group>
  );
};

/** a curved mudguard over a wheel (an arc extruded across the tyre) */
const Guard: React.FC<{ x: number; z: number; r: number; w: number; a0?: number; a1?: number }> = ({ x, z, r, w, a0 = 0.12, a1 = Math.PI - 0.12 }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.absarc(0, 0, r + 0.05, a0, a1, false);
    sh.absarc(0, 0, r, a1, a0, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 32 });
    g.translate(0, 0, -w / 2);
    return g;
  }, [r, w, a0, a1]);
  return <mesh geometry={geo} position={[x, SC.wheelR, z]} material={M.dark()} castShadow receiveShadow />;
};

/** snow lumps packed on a surface: soft flattened blobs */
function lumps(seed: string, x0: number, x1: number, y: number, z0: number, z1: number, n: number, h = 0.12, r = 0.3): Inst[] {
  return Array.from({ length: n }, (_, i): Inst => {
    const sx = r * (0.6 + random(`${seed}r${i}`) * 0.8);
    return {
      p: [x0 + random(`${seed}x${i}`) * (x1 - x0), y, z0 + random(`${seed}z${i}`) * (z1 - z0)],
      r: [0, random(`${seed}a${i}`) * TAU, 0],
      s: [sx, h * (0.5 + random(`${seed}h${i}`) * 0.8), sx * (0.6 + random(`${seed}w${i}`) * 0.6)],
    };
  });
}

// ---- the cutter head -----------------------------------------------------------------------------------

const CutterHead: React.FC<{ spin: number; imp: number; chute: number; deflect: number }> = ({ spin, imp, chute, deflect }) => {
  const { backX, frontX, half, hood, hoodR } = SC;
  const hoodGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(hoodR, hoodR, half * 2, 48, 1, true, 0.75 * Math.PI, 0.75 * Math.PI);
    g.rotateX(Math.PI / 2);
    return g;
  }, [hoodR, half]);
  const sideGeo = useMemo(() => {
    const sh = new THREE.Shape();
    const [cx, cy] = hood;
    const a0 = Math.PI / 4;
    sh.moveTo(backX, 0.06);
    sh.lineTo(frontX, 0.06);
    sh.lineTo(frontX, 0.95);
    sh.lineTo(cx + (hoodR + 0.02) * Math.cos(a0), cy + (hoodR + 0.02) * Math.sin(a0));
    sh.absarc(cx, cy, hoodR + 0.02, a0, Math.PI, false);
    sh.lineTo(backX - 0.02, 0.06);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 40 });
    g.translate(0, 0, -0.025);
    return g;
  }, [backX, frontX, hood, hoodR]);
  // black-and-yellow warning stripes down the side plates' front edges
  const stripes = useMemo(() => Array.from({ length: 7 }, (_, i): Inst => ({ p: [frontX - 0.11, 0.18 + i * 0.13, 0], r: [0, 0, 0.6] })), [frontX]);
  // ribs across the hood top
  const ribs = useMemo(() => [0.95, 1.12, 1.3].map((a): Inst => {
    const ang = a * Math.PI * 0.62;
    return { p: [hood[0] + (hoodR + 0.03) * Math.cos(ang), hood[1] + (hoodR + 0.03) * Math.sin(ang), 0], r: [0, 0, ang] };
  }), [hood, hoodR]);
  const [ix, iy, ir] = SC.impeller;
  const [lx, ly, lr] = SC.lower;
  const [ux, uy, ur] = SC.upper;
  return (
    <group>
      {/* the hood: yellow outside, worn dark steel inside */}
      <mesh geometry={hoodGeo} position={[hood[0], hood[1], 0]} material={M.yellowIron()} castShadow receiveShadow />
      <mesh geometry={hoodGeo} position={[hood[0], hood[1], 0]} material={M.inner()} />
      <mesh position={[hood[0] + hoodR * Math.cos(Math.PI / 4), hood[1] + hoodR * Math.sin(Math.PI / 4), 0]} rotation-x={Math.PI / 2} material={M.steel()} castShadow>
        <cylinderGeometry args={[0.035, 0.035, half * 2 + 0.08, 12]} />
      </mesh>
      <Many list={ribs} m={M.yellowIron()}><BevelGeometry args={[0.06, 0.05, half * 2 + 0.06]} /></Many>
      {/* side plates with the warning stripes, skids under them, the chain-drive case on the +z side */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={sideGeo} position={[0, 0, s * half]} material={M.yellowIron()} castShadow receiveShadow />
          <group position={[0, 0, s * (half + 0.04)]}>
            <Many list={stripes} m={M.black()} shadow={false}><BevelGeometry args={[0.07, 0.24, 0.012]} /></Many>
          </group>
          <mesh position={[frontX - 0.01, 0.5, s * half]} material={M.steel()} castShadow><BevelGeometry args={[0.05, 0.9, 0.09]} /></mesh>
          <mesh position={[(backX + frontX) / 2, 0.1, s * (half + 0.03)]} material={M.steel()}><BevelGeometry args={[frontX - backX, 0.07, 0.03]} /></mesh>
          <mesh position={[(backX + frontX) / 2 + 0.1, 0.04, s * (half - 0.02)]} material={M.worn()} castShadow><BevelGeometry args={[frontX - backX - 0.1, 0.07, 0.16]} /></mesh>
          {[[lx, ly], [ux, uy]].map(([x, y], i) => (
            <mesh key={i} position={[x!, y!, s * (half + 0.06)]} rotation-x={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.13, 0.15, 0.08, 20]} /></mesh>
          ))}
        </group>
      ))}
      <group position={[0, 0, half + 0.14]}>
        <RoundedBox args={[0.5, uy - ly + 0.42, 0.14]} radius={0.06} position={[(lx + ux) / 2, (ly + uy) / 2, 0]} rotation-z={Math.atan2(uy - ly, ux - lx) - Math.PI / 2} material={M.yellowIron()} castShadow />
        <mesh position={[lx, ly, 0.08]} rotation-x={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.1, 0.1, 0.04, 16]} /></mesh>
      </group>
      {/* the back plate and the floor plate where the cut snow slides back to the impeller */}
      <mesh position={[backX, 0.53, 0]} material={M.dark()} castShadow><BevelGeometry args={[0.05, 0.95, half * 2]} /></mesh>
      <mesh position={[(backX + 3.55) / 2, 0.08, 0]} material={M.worn()} receiveShadow><BevelGeometry args={[3.55 - backX, 0.04, half * 2]} /></mesh>
      {/* the cutting edge along the bottom front */}
      <mesh position={[3.6, 0.03, 0]} material={M.steel()} castShadow><BevelGeometry args={[0.12, 0.05, half * 2]} /></mesh>
      {/* the two auger rows */}
      <Auger at={[lx, ly]} r={lr} spin={spin} half={half - 0.06} pitch={1.0} />
      <Auger at={[ux, uy]} r={ur} spin={spin * 1.25} half={half - 0.06} pitch={0.8} />
      {/* the impeller in its drum behind the augers' centre */}
      <group position={[ix, iy, 0]}>
        <mesh rotation-z={Math.PI / 2} material={M.yellowIron()} castShadow><cylinderGeometry args={[ir + 0.03, ir + 0.03, 0.46, 36, 1, true]} /></mesh>
        <mesh rotation-z={Math.PI / 2} material={mat("sc-liner", std("#c9c8c2", 0.4, 0.6, THREE.BackSide))}><cylinderGeometry args={[ir + 0.03, ir + 0.03, 0.46, 36, 1, true]} /></mesh>
        <mesh position={[-0.2, 0, 0]} rotation-y={Math.PI / 2} material={mat("sc-liner2", std("#b8b7b0", 0.45, 0.6))}><circleGeometry args={[ir + 0.03, 36]} /></mesh>
        <mesh position={[0.235, 0, 0]} rotation-y={Math.PI / 2} material={M.steel()}><torusGeometry args={[ir + 0.03, 0.025, 8, 40]} /></mesh>
        <group rotation-x={imp}>
          <mesh rotation-z={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.1, 0.12, 0.42, 16]} /></mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} rotation-x={(i / 5) * TAU}>
              <mesh position={[0.02, (ir - 0.04) / 2 + 0.06, 0]} material={M.chrome()} castShadow><BevelGeometry args={[0.36, ir - 0.08, 0.05]} /></mesh>
              <mesh position={[0.02, ir - 0.04, 0]} material={M.steel()}><BevelGeometry args={[0.38, 0.03, 0.05]} /></mesh>
            </group>
          ))}
        </group>
      </group>
      {/* work lamps on the hood */}
      {[-1, 1].map((s) => (
        <group key={s} position={[hood[0] - 0.55, hood[1] + hoodR - 0.02, s * (half - 0.3)]}>
          <mesh position={[0, 0.1, 0]} material={M.dark()}><cylinderGeometry args={[0.02, 0.02, 0.2, 8]} /></mesh>
          <RoundedBox args={[0.14, 0.13, 0.2]} radius={0.03} position={[0.03, 0.24, 0]} material={M.black()} />
          <mesh position={[0.1, 0.24, 0]} material={M.lamp()}><BevelGeometry args={[0.012, 0.09, 0.15]} /></mesh>
        </group>
      ))}
      <Chute yaw={chute} deflect={deflect} />
      {/* packed snow on the hood's top and in its corners */}
      <Many list={hoodSnow} m={M.snow()}><sphereGeometry args={[1, 12, 8]} /></Many>
    </group>
  );
};

const hoodSnow: Inst[] = (() => {
  const out: Inst[] = [];
  const [cx, cy] = SC.hood;
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.4 + random(`hs${i}`) * 0.26);
    const z = (random(`hz${i}`) - 0.5) * 2 * (SC.half - 0.15);
    const s = 0.3 + random(`hr${i}`) * 0.25;
    out.push({ p: [cx + (SC.hoodR + 0.02) * Math.cos(a), cy + (SC.hoodR + 0.02) * Math.sin(a), z], r: [0, 0, a - Math.PI / 2], s: [s, 0.035 + random(`hh${i}`) * 0.03, s * 1.6] });
  }
  return out;
})();

/** the discharge chute: a turning ring on the impeller drum, a curved tube and a hinged deflector hood; in the y-z plane,
 * throwing toward -z at yaw 0 */
const CHUTE_PTS: V3[] = [[0, 0, 0], [0, 0.85, 0], [0, 1.45, -0.08], [0, 1.8, -0.26], [0, 2.2, -0.5]];
const CHUTE_R = 0.27;
function chuteEnd(): { p: V3; tan: V3 } {
  const c = new THREE.CatmullRomCurve3(CHUTE_PTS.map((p) => new THREE.Vector3(...p)));
  const p = c.getPoint(1), t = c.getTangent(1);
  return { p: [p.x, p.y, p.z], tan: [t.x, t.y, t.z] };
}
const CHUTE_END = chuteEnd();

/** where the chute's snow leaves it (world, before the truck's own placement) and which way it flies */
export function chuteOutlet(yaw: number, deflect: number): { at: V3; dir: V3 } {
  const { p, tan } = CHUTE_END;
  const a = Math.atan2(tan[2], tan[1]) - deflect * 0.7;
  const L = 0.5;
  const local: V3 = [0, p[1] + Math.cos(a) * L, p[2] + Math.sin(a) * L];
  const dir: V3 = [0, Math.cos(a), Math.sin(a)];
  const rot = (v: V3): V3 => [v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), v[1], -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw)];
  const w = rot(local);
  const [bx, by, bz] = SC.chuteBase;
  return { at: [bx + w[0], by + w[1], bz + w[2]], dir: rot(dir) };
}

const Chute: React.FC<{ yaw: number; deflect: number }> = ({ yaw, deflect }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(CHUTE_PTS.map((p) => new THREE.Vector3(...p))), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 40, CHUTE_R, 28, false), [curve]);
  const seams = useMemo(() => [0.2, 0.45, 0.7].map((u): Inst => {
    const p = curve.getPoint(u), t = curve.getTangent(u);
    const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t);
    const e = new THREE.Euler().setFromQuaternion(qn);
    return { p: [p.x, p.y, p.z], r: [e.x, e.y, e.z] };
  }), [curve]);
  const gearTeeth = useMemo(() => Array.from({ length: 36 }, (_, i): Inst => {
    const a = (i / 36) * TAU;
    return { p: [(CHUTE_R + 0.13) * Math.cos(a), 0.06, (CHUTE_R + 0.13) * Math.sin(a)], r: [0, -a, 0] };
  }), []);
  const { p, tan } = CHUTE_END;
  const ang = Math.atan2(tan[2], tan[1]);
  return (
    <group position={SC.chuteBase}>
      {/* the slewing ring and its gear teeth, turned by a hydraulic motor */}
      <mesh position={[0, 0.02, 0]} material={M.dark()} castShadow><cylinderGeometry args={[CHUTE_R + 0.16, CHUTE_R + 0.18, 0.1, 36]} /></mesh>
      <Many list={gearTeeth} m={M.worn()} shadow={false}><BevelGeometry args={[0.035, 0.05, 0.03]} /></Many>
      <group position={[-0.5, 0.12, 0.08]}>
        <RoundedBox args={[0.22, 0.22, 0.22]} radius={0.04} material={M.dark()} castShadow />
        <mesh position={[0, 0.17, 0]} material={M.dark()}><cylinderGeometry args={[0.07, 0.07, 0.14, 12]} /></mesh>
        <Rod a={[0, 0.2, 0.08]} b={[0.4, 0.5, 0.7]} r={0.018} m={M.hose()} shadow={false} />
      </group>
      <group rotation-y={yaw}>
        <mesh position={[0, 0.1, 0]} material={M.yellowIron()} castShadow><cylinderGeometry args={[CHUTE_R + 0.1, CHUTE_R + 0.12, 0.08, 32]} /></mesh>
        <mesh geometry={tube} material={M.yellowIron()} castShadow receiveShadow />
        <Many list={seams} m={M.yellowIron()}><torusGeometry args={[CHUTE_R + 0.012, 0.022, 8, 32]} /></Many>
        {/* a wear liner seen at the mouth, a lifting eye, a snow cap on the bend */}
        <group position={p} rotation-x={ang}>
          <mesh material={M.steel()}><torusGeometry args={[CHUTE_R, 0.03, 8, 32]} /></mesh>
          <mesh rotation-x={Math.PI / 2} material={M.inner()}><cylinderGeometry args={[CHUTE_R - 0.005, CHUTE_R - 0.005, 0.02, 28, 1, true]} /></mesh>
          {/* the deflector: a half shell hinged on the outer edge, tipped in by `deflect` */}
          <group position={[0, 0, CHUTE_R + 0.01]} rotation-x={-deflect}>
            <mesh position={[0, 0.3, -CHUTE_R - 0.01]} material={M.yellowIron()} castShadow><cylinderGeometry args={[CHUTE_R + 0.03, CHUTE_R + 0.06, 0.6, 28, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
            <mesh position={[0, 0.3, -CHUTE_R - 0.01]} material={M.inner()}><cylinderGeometry args={[CHUTE_R + 0.03, CHUTE_R + 0.06, 0.6, 28, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
            <mesh rotation-z={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.035, 0.035, CHUTE_R * 2.2, 10]} /></mesh>
            <mesh position={[0, 0.6, -CHUTE_R - 0.01]} material={M.black()}><cylinderGeometry args={[CHUTE_R + 0.065, CHUTE_R + 0.065, 0.06, 28, 1, true, -Math.PI / 2, Math.PI]} /></mesh>
          </group>
          {/* the deflector's ram */}
          <Ram a={[0, -0.55, CHUTE_R + 0.06]} b={[0, 0.12, CHUTE_R + 0.14 + 0.18 * Math.sin(deflect)]} r={0.03} />
        </group>
        <mesh position={[0, 1.95, -0.33]} rotation-x={0.7} scale={[0.26, 0.06, 0.32]} material={M.snow()}><sphereGeometry args={[1, 14, 8]} /></mesh>
      </group>
    </group>
  );
};

// ---- the truck -----------------------------------------------------------------------------------------

/** the windscreen's lean back from vertical */
const SLOPE = Math.atan2(0.29, 0.95);
const Cab: React.FC<{ t: number; beacon: number; wipe: number }> = ({ t, beacon, wipe }) => {
  const x0 = 0.0, x1 = 1.9, y0 = 1.35, y1 = 3.3, hw = 1.22;
  const cx = (x0 + x1) / 2;
  const wipeA = wipe > 0 ? 0.35 + 1.05 * (0.5 + 0.5 * Math.sin(t * 3.2)) : 0.25;
  const grille = useMemo(() => Array.from({ length: 6 }, (_, i): Inst => ({ p: [x1 + 0.06, 1.62 + i * 0.075, 0] })), []);
  const shell = useMemo(() => {
    const b = 0.36;
    const sh = new THREE.Shape();
    sh.moveTo(x0 + b, y0 + b); sh.lineTo(1.55, y0 + b); sh.lineTo(1.55, 2.14);
    sh.lineTo(1.31, 2.94); sh.quadraticCurveTo(0.8, 3.02, x0 + b, 2.78); sh.lineTo(x0 + b, y0 + b);
    const g = new THREE.ExtrudeGeometry(sh, { depth: hw * 2 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 16 });
    g.translate(0, 0, -(hw - b));
    return g;
  }, []);
  return (
    <group>
      {/* the cab shell: rounded corners all round, the windscreen sloped back */}
      <mesh geometry={shell} material={M.yellowIron()} castShadow receiveShadow />
      {/* the light interior seen through the glass: dashboard, two seats, a wheel */}
      <mesh position={[0.95, 2.55, 0]} material={M.cabin()}><BevelGeometry args={[1.1, 0.8, hw * 2 - 0.5]} /></mesh>
      <mesh position={[1.45, 2.25, 0]} material={M.black()}><BevelGeometry args={[0.35, 0.22, hw * 2 - 0.25]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[0.95, 2.3, s * 0.55]}>
          <RoundedBox args={[0.45, 0.12, 0.5]} radius={0.04} material={M.black()} />
          <RoundedBox args={[0.12, 0.6, 0.5]} radius={0.04} position={[-0.22, 0.3, 0]} rotation-z={-0.15} material={M.black()} />
        </group>
      ))}
      <mesh position={[1.25, 2.6, 0.55]} rotation-z={1.0} material={M.black()}><torusGeometry args={[0.2, 0.03, 8, 24]} /></mesh>
      {/* the sloped windscreen: two panes in a black rubber surround, a centre post, two wipers, a sun visor */}
      <group position={[1.75, 2.62, 0]} rotation-z={SLOPE}>
        <mesh material={M.black()}><BevelGeometry args={[0.04, 0.84, 1.9]} /></mesh>
        <mesh position={[0.02, 0, 0]} material={M.yellowIron()}><BevelGeometry args={[0.04, 0.8, 0.08]} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.025, 0, s * 0.47]} material={M.glass()}><BevelGeometry args={[0.012, 0.74, 0.84]} /></mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.05, -0.36, s * 0.47 - 0.34]} rotation-x={-wipeA}>
            <mesh position={[0, 0.36, 0]} material={M.black()}><BevelGeometry args={[0.035, 0.62, 0.05]} /></mesh>
            <mesh position={[0.02, 0.4, 0]} material={M.rubber()}><BevelGeometry args={[0.03, 0.56, 0.035]} /></mesh>
            <mesh rotation-z={Math.PI / 2} material={M.dark()}><cylinderGeometry args={[0.05, 0.05, 0.06, 12]} /></mesh>
          </group>
        ))}
        <group position={[0.1, 0.45, 0]} rotation-z={-0.25 - SLOPE}>
          <mesh position={[0.15, 0, 0]} material={M.yellowIron()} castShadow><BevelGeometry args={[0.3, 0.04, 2.0]} /></mesh>
        </group>
      </group>
      {/* side windows, door seams, handles, grab rails */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * (hw + 0.005)]}>
          <mesh position={[0.85, 2.55, 0]} material={M.black()}><BevelGeometry args={[0.84, 0.62, 0.012]} /></mesh>
          <mesh position={[0.85, 2.55, s * 0.006]} material={M.glass()}><BevelGeometry args={[0.76, 0.54, 0.01]} /></mesh>
          {[0.4, 1.5].map((x) => <mesh key={x} position={[x, 2.2, s * 0.004]} material={M.black()}><BevelGeometry args={[0.012, 1.0, 0.008]} /></mesh>)}
          <mesh position={[1.14, 1.4, s * 0.004]} material={M.black()}><BevelGeometry args={[1.2, 0.012, 0.008]} /></mesh>
          {/* the painted band across the doors */}
          <mesh position={[0.95, 1.98, s * 0.006]} material={M.red()}><BevelGeometry args={[1.15, 0.16, 0.006]} /></mesh>
          {[1.89, 2.07].map((y) => <mesh key={y} position={[0.95, y, s * 0.008]} material={M.white()}><BevelGeometry args={[1.15, 0.025, 0.006]} /></mesh>)}
          <mesh position={[0.68, 2.2, s * 0.02]} material={M.dark()}><BevelGeometry args={[0.16, 0.04, 0.03]} /></mesh>
          <Rod a={[1.84, 1.55, s * 0.05]} b={[1.84, 2.4, s * 0.05]} r={0.016} m={M.steel()} shadow={false} />
          {/* the two steps under the door */}
          {[0.55, 0.95].map((y, i) => (
            <group key={y}>
              <mesh position={[1.14, y, s * (0.02 - i * 0.03)]} material={M.dark()} castShadow><BevelGeometry args={[0.6, 0.04, 0.26]} /></mesh>
              <mesh position={[1.14, y + 0.025, s * (0.02 - i * 0.03)]} material={M.snow()} scale={[0.25, 0.035, 0.1]}><sphereGeometry args={[1, 10, 6]} /></mesh>
            </group>
          ))}
          <Rod a={[0.86, 0.5, s * 0.02]} b={[0.86, 1.35, s * 0.02]} r={0.015} m={M.dark()} shadow={false} />
          <Rod a={[1.42, 0.5, s * 0.02]} b={[1.42, 1.35, s * 0.02]} r={0.015} m={M.dark()} shadow={false} />
          {/* the mirror on its arm */}
          <group position={[x1 - 0.05, 3.0, s * 0.02]}>
            <Rod a={[0, 0, 0]} b={[0.18, 0.05, s * 0.32]} r={0.016} m={M.dark()} shadow={false} />
            <Rod a={[0, -0.55, 0]} b={[0.18, -0.4, s * 0.32]} r={0.016} m={M.dark()} shadow={false} />
            <RoundedBox args={[0.07, 0.42, 0.22]} radius={0.025} position={[0.2, -0.18, s * 0.36]} material={M.black()} castShadow />
            <mesh position={[0.165, -0.18, s * 0.36]} material={M.chrome()}><BevelGeometry args={[0.005, 0.36, 0.18]} /></mesh>
          </group>
        </group>
      ))}
      {/* grille, bumper, headlamps and indicators */}
      <mesh position={[x1 + 0.01, 1.8, 0]} material={M.black()}><BevelGeometry args={[0.06, 0.52, 1.32]} /></mesh>
      <Many list={grille} m={M.chrome()} shadow={false}><BevelGeometry args={[0.08, 0.035, 1.26]} /></Many>
      <mesh position={[x1 + 0.08, 1.22, 0]} material={M.dark()} castShadow><BevelGeometry args={[0.18, 0.3, 2.5]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[x1 + 0.005, 1.8, s * 0.72]}>
          <RoundedBox args={[0.1, 0.32, 0.32]} radius={0.04} position={[-0.03, 0, 0]} material={M.dark()} />
          <mesh rotation-z={Math.PI / 2} material={M.black()}><cylinderGeometry args={[0.13, 0.13, 0.04, 22]} /></mesh>
          <mesh position={[0.03, 0, 0]} rotation-y={Math.PI / 2} material={M.chrome()}><torusGeometry args={[0.125, 0.025, 8, 28]} /></mesh>
          <mesh position={[0.022, 0, 0]} rotation-z={Math.PI / 2} material={M.lamp()}><cylinderGeometry args={[0.105, 0.105, 0.01, 22]} /></mesh>
          <mesh position={[0.02, -0.2, s * 0.06]} material={glow("#ff9a1a", 0.15)}><BevelGeometry args={[0.02, 0.08, 0.16]} /></mesh>
        </group>
      ))}
      {/* the roof: a light bar with two amber beacons, an antenna, snow packed on it */}
      <mesh position={[cx - 0.3, y1 + 0.04, 0]} material={M.dark()}><BevelGeometry args={[0.2, 0.06, 1.9]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[cx - 0.3, y1 + 0.07, s * 0.78]}>
          <mesh position={[0, 0.03, 0]} material={M.black()}><cylinderGeometry args={[0.11, 0.12, 0.06, 18]} /></mesh>
          <mesh position={[0, 0.15, 0]} material={glow("#ffa21a", beacon * (0.45 + 0.55 * Math.max(0, Math.sin(t * 9 + s))))}><cylinderGeometry args={[0.09, 0.1, 0.18, 18]} /></mesh>
          <group position={[0, 0.15, 0]} rotation-y={t * 9 + s}>
            <mesh position={[0.035, 0, 0]} material={M.chrome()}><BevelGeometry args={[0.012, 0.12, 0.1]} /></mesh>
          </group>
          <mesh position={[0, 0.25, 0]} material={M.black()}><cylinderGeometry args={[0.03, 0.09, 0.03, 18]} /></mesh>
        </group>
      ))}
      <Rod a={[0.25, y1, -0.9]} b={[0.18, y1 + 0.9, -0.92]} r={0.007} m={M.black()} shadow={false} />
      <mesh position={[0.8, y1 - 0.04, 0.0]} material={M.snow()} castShadow><BevelGeometry args={[0.95, 0.1, 1.5]} radius={0.05} /></mesh>
      <Many list={cabSnow} m={M.snow()}><sphereGeometry args={[1, 12, 8]} /></Many>
    </group>
  );
};
const cabSnow = lumps("cab", 0.35, 1.25, 3.3, -1.0, 1.05, 9, 0.06, 0.42);

/** the blower's engine module behind the cab: louvres, filler, exhaust stack, air intake, ladder and tail lights */
const Module: React.FC = () => {
  const x0 = -3.95, x1 = -0.15, y0 = 1.35, y1 = 2.95, hw = 1.15;
  const cx = (x0 + x1) / 2;
  const louvres = useMemo(() => {
    const out: Inst[] = [];
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) out.push({ p: [-2.95 + i * 0.13, 2.2, s * (hw + 0.012)], r: [s * 0.0, 0, 0.5] });
    return out;
  }, []);
  const rungs = useMemo(() => Array.from({ length: 6 }, (_, i): Inst => ({ p: [x0 - 0.08, 0.7 + i * 0.36, -0.75], r: [Math.PI / 2, 0, 0] })), []);
  return (
    <group>
      <RoundedBox args={[x1 - x0, y1 - y0, hw * 2]} radius={0.36} smoothness={6} position={[cx, (y0 + y1) / 2, 0]} material={M.yellow()} castShadow receiveShadow />
      {/* panel seams and a red-white reflective band */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * (hw + 0.004)]}>
          {[-3.2, -2.05, -0.95].map((x) => <mesh key={x} position={[x, 2.15, 0]} material={M.black()}><BevelGeometry args={[0.012, 1.5, 0.008]} /></mesh>)}
          {[-3.2, -2.05, -0.95, -3.85, -0.3].map((x, i) => <mesh key={`r${x}`} position={[x + 0.03, 2.55 - (i % 3) * 0.25, s * 0.006]} material={M.rust()}><BevelGeometry args={[0.035, 0.5 + (i % 2) * 0.3, 0.004]} /></mesh>)}
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[x0 + 0.45 + i * 0.28, 1.78, 0]} material={i % 2 ? M.white() : M.red()}><BevelGeometry args={[0.3, 0.1, 0.008]} /></mesh>
          ))}
          <mesh position={[-2.43, 2.2, 0]} material={M.black()}><BevelGeometry args={[1.25, 0.62, 0.006]} /></mesh>
        </group>
      ))}
      <Many list={louvres} m={M.yellowIron()} shadow={false}><BevelGeometry args={[0.03, 0.56, 0.02]} /></Many>
      {/* exhaust stack with heat shield and rain cap; air intake with its cap */}
      <group position={[-0.55, y1 - 0.05, 0.6]}>
        <Rod a={[0, 0, 0]} b={[0, 1.0, 0]} r={0.075} m={M.worn()} />
        <mesh position={[0, 0.55, 0]} material={M.dark()}><cylinderGeometry args={[0.1, 0.1, 0.5, 16, 1, true]} /></mesh>
        <mesh position={[0.04, 1.03, 0]} rotation-z={-0.5} material={M.black()}><cylinderGeometry args={[0.085, 0.085, 0.03, 16]} /></mesh>
        <mesh position={[0, 0.98, 0]} material={M.black()}><cylinderGeometry args={[0.078, 0.078, 0.06, 16]} /></mesh>
      </group>
      <group position={[-0.55, y1 - 0.05, -0.6]}>
        <Rod a={[0, 0, 0]} b={[0, 0.6, 0]} r={0.11} m={M.dark()} />
        <mesh position={[0, 0.66, 0]} material={M.dark()}><cylinderGeometry args={[0.16, 0.13, 0.12, 18]} /></mesh>
      </group>
      {/* roof hatch, walkway grip strips and snow on top */}
      <mesh position={[cx, y1 - 0.01, 0]} material={M.snow()} castShadow><BevelGeometry args={[x1 - x0 - 0.8, 0.09, hw * 2 - 0.8]} radius={0.04} /></mesh>
      <Many list={modSnow} m={M.snow()}><sphereGeometry args={[1, 12, 8]} /></Many>
      {/* the ladder on the back and the tail lights, reflective chevrons */}
      {[-1.0, -0.5].map((z) => <Rod key={z} a={[x0 - 0.08, 0.55, z]} b={[x0 - 0.08, 2.98, z]} r={0.022} m={M.dark()} />)}
      <Many list={rungs} m={M.dark()}><cylinderGeometry args={[0.016, 0.016, 0.5, 8]} /></Many>
      {[-1, 1].map((s) => (
        <group key={s} position={[x0 - 0.005, 1.15, s * 0.98]}>
          <mesh material={M.tail()}><BevelGeometry args={[0.03, 0.12, 0.24]} /></mesh>
          <mesh position={[0, 0, -s * 0.2]} material={glow("#ff9a1a", 0.1)}><BevelGeometry args={[0.03, 0.1, 0.1]} /></mesh>
        </group>
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[x0 - 0.006, 1.75, 0.15 + i * 0.16]} rotation-x={0.7} material={i % 2 ? M.white() : M.red()}><BevelGeometry args={[0.006, 0.3, 0.07]} /></mesh>
      ))}
      {/* fuel tank and battery box between the axles */}
      <group position={[-1.2, 1.0, -0.98]}>
        <mesh rotation-z={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.27, 0.27, 1.1, 24]} /></mesh>
        {[-0.38, 0.38].map((x) => <mesh key={x} position={[x, 0, 0]} rotation-z={Math.PI / 2} material={M.worn()}><torusGeometry args={[0.275, 0.018, 6, 28]} /></mesh>)}
        <mesh position={[0.3, 0.28, 0]} material={M.steel()}><cylinderGeometry args={[0.05, 0.05, 0.05, 12]} /></mesh>
      </group>
      <RoundedBox args={[0.8, 0.45, 0.4]} radius={0.04} position={[-1.2, 1.02, 0.95]} material={M.dark()} castShadow />
    </group>
  );
};
const modSnow = lumps("mod", -3.3, -0.8, 2.98, -0.6, 0.6, 5, 0.04, 0.55);

/** mud and ice caked along the lower edges of the cab and the module and on the wheel arches */
const CRUST: Inst[] = [
  ...[-1, 1].flatMap((s) => [
    ...lumps(`cr${s}a`, 0.3, 1.6, 1.42, s * 1.08, s * 1.08, 8, 0.05, 0.2),
    ...lumps(`cr${s}b`, -3.6, -0.5, 1.42, s * 1.0, s * 1.0, 12, 0.05, 0.22),
    ...[SC.frontAxle, SC.rearAxle].flatMap((x) => Array.from({ length: 4 }, (_, i): Inst => {
      const a = 1.05 + (i / 3) * 1.0;
      const rr = SC.wheelR + 0.12;
      return { p: [x + Math.cos(a) * rr, SC.wheelR + Math.sin(a) * rr, s * (SC.track + 0.3)], r: [0, 0, a + Math.PI / 2], s: [0.24, 0.06, 0.2] };
    })),
  ]),
];

/** the chassis: frame rails, axles with differentials, push frame and the cutter's lift links and rams */
const Chassis: React.FC<{ lift: number }> = ({ lift }) => {
  const y = 0.85;
  const ly = lift * 0.35;
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-1.0, y + 0.13, s * 0.45]} material={M.dark()} castShadow><BevelGeometry args={[6.0, 0.26, 0.1]} /></mesh>
      ))}
      {[-3.5, -1.6, 0.2, 1.6].map((x) => <mesh key={x} position={[x, y + 0.13, 0]} material={M.dark()}><BevelGeometry args={[0.1, 0.2, 0.9]} /></mesh>)}
      {[SC.frontAxle, SC.rearAxle].map((x) => (
        <group key={x} position={[x, SC.wheelR, 0]}>
          <mesh rotation-x={Math.PI / 2} material={M.dark()} castShadow><cylinderGeometry args={[0.08, 0.08, SC.track * 2 - 0.3, 14]} /></mesh>
          <mesh scale={[1, 0.85, 0.75]} material={M.dark()} castShadow><sphereGeometry args={[0.24, 18, 12]} /></mesh>
          <Rod a={[0, 0, 0]} b={[x > 0 ? -0.8 : 0.8, 0.22, 0]} r={0.05} m={M.worn()} />
          {[-1, 1].map((s) => (
            <group key={s}>
              {/* leaf springs */}
              {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.12 + i * 0.035, s * 0.45]} material={M.black()}><BevelGeometry args={[1.2 - i * 0.25, 0.03, 0.08]} /></mesh>)}
            </group>
          ))}
        </group>
      ))}
      {/* the push frame on the front of the chassis */}
      <mesh position={[2.12, 0.95, 0]} material={M.yellowIron()} castShadow><BevelGeometry args={[0.2, 0.95, 2.1]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[2.2, 0.95, s * 1.02]} material={M.dark()} castShadow><BevelGeometry args={[0.3, 0.7, 0.14]} /></mesh>)}
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* lower links */}
          <mesh position={[2.35, 0.62 + ly / 2, s * 0.75]} rotation-z={-0.18 + ly * 0.3} material={M.yellowIron()} castShadow><BevelGeometry args={[0.62, 0.2, 0.14]} /></mesh>
          <mesh position={[2.6, 0.55 + ly, s * 0.75]} rotation-x={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.04, 0.04, 0.16, 10]} /></mesh>
          <mesh position={[2.1, 0.68, s * 0.75]} rotation-x={Math.PI / 2} material={M.steel()}><cylinderGeometry args={[0.04, 0.04, 0.16, 10]} /></mesh>
          {/* lift rams from the push frame up to the cutter's back */}
          <Ram a={[2.05, 0.5, s * 1.12]} b={[2.62, 1.25 + ly, s * 1.12]} r={0.11} />
          {/* hoses from the frame to the cutter's drive */}
          <Rod a={[1.95, 1.1, s * 0.25]} b={[2.6, 0.9 + ly, s * 0.2]} r={0.03} m={M.hose()} shadow={false} />
          <Rod a={[1.95, 1.2, s * 0.3]} b={[2.6, 1.2 + ly, s * 0.62]} r={0.03} m={M.hose()} shadow={false} />
        </group>
      ))}
      {/* the upper (top) link */}
      <Rod a={[2.12, 1.32, 0]} b={[2.6, 1.0 + ly + 0.25, 0]} r={0.07} m={M.yellowIron()} />
    </group>
  );
};

// ---- the plume -----------------------------------------------------------------------------------------

/** snow thrown out of the chute on real gravity with air drag: thick clumps near the mouth spreading into powder and a
 * drifting mist; `on` 0..1 the amount; `speed` the throw speed in m/s */
const Plume: React.FC<{ from: V3; dir: V3; t: number; on: number; speed: number; floorY?: number }> = ({ from, dir, t, on, speed, floorY = 0 }) => {
  const rate = 700, life = 1.8;
  const clumps: Inst[] = [];
  const mists: Inst[] = [];
  if (on > 0.02) {
    const e1 = Math.floor(t * rate);
    const n = Math.floor(rate * life);
    for (let j = 0; j < n; j++) {
      const e = e1 - j;
      if (random(`pl-on${e}`) > on) continue;
      const age = t - e / rate;
      if (age < 0.05) continue;
      const jit = (k: number) => (random(`pl${e}:${k}`) - 0.5) * 2;
      const sp = speed * (0.75 + random(`pl-s${e}`) * 0.4);
      const v: V3 = [(dir[0] + jit(0) * 0.09) * sp, (dir[1] + jit(1) * 0.08) * sp, (dir[2] + jit(2) * 0.09) * sp];
      const k = 0.8; // drag: the jet slows fast and spreads
      const d = (1 - Math.exp(-k * age)) / k;
      const p: V3 = [from[0] + v[0] * d, from[1] + v[1] * d - 0.5 * G * age * age * 0.8, from[2] + v[2] * d];
      if (p[1] < floorY - 0.2) continue;
      const grow = 1 + age * 3.2;
      const s = (0.07 + random(`pl-r${e}`) * 0.09) * grow * (1 - Math.pow(age / life, 4));
      if (random(`pl-m${e}`) < 0.2) {
        const ms = 0.3 + age * 1.3;
        mists.push({ p, s: [ms, ms * 0.8, ms] });
      } else {
        clumps.push({ p, r: [jit(3) * 3, jit(4) * 3, 0], s: [s, s * 0.8, s] });
      }
    }
  }
  return (
    <group userData={{ noClip: true }}>
      <Many list={clumps} m={M.flake()} shadow={false}><icosahedronGeometry args={[1, 0]} /></Many>
      <Many list={mists} m={M.mist()} shadow={false}><sphereGeometry args={[1, 10, 8]} /></Many>
    </group>
  );
};

// ---- the snow wall -------------------------------------------------------------------------------------

/** smooth value noise from integer hashes (no clock, no Math.random) */
function hash(i: number, j: number, s: number) { const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); }
function noise(x: number, y: number, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
}
/** the cutter drum's bites on a fresh face: rows of shallow cups (drum radius) with ridges between them */
function scallop(x: number, y: number) {
  const rowH = 0.95, colW = 1.15, R = 0.62;
  const row = Math.floor(y / rowH);
  const yc = (row + 1) * rowH;
  const off = (row % 2) * colW * 0.5;
  const cx = Math.round((x - off) / colW) * colW + off;
  const d = Math.hypot(x - cx, y - yc) / R;
  return d < 1 ? 0.16 * (1 - d * d) : 0;
}
/** the wall's face: layered falls (thin dusty bands, an old blue ice layer) and the scallop arcs the augers cut */
const wallTex = (key: string, len: number, h: number) => canvasTex(`sc-wall${key}`, 1024, 512, (g) => {
  const W = 1024, H = 512;
  g.fillStyle = "#eef2f7"; g.fillRect(0, 0, W, H);
  // layers from the winter's storms, darker and bluer low down
  let y = H;
  let i = 0;
  while (y > 0) {
    const th = 18 + random(`${key}l${i}`) * 50;
    const blue = random(`${key}b${i}`);
    g.fillStyle = blue > 0.75 ? "rgba(170,196,222,0.35)" : blue > 0.4 ? "rgba(214,224,236,0.5)" : "rgba(250,252,255,0.6)";
    g.fillRect(0, y - th, W, th);
    if (random(`${key}d${i}`) > 0.6) { g.fillStyle = "rgba(150,135,110,0.35)"; g.fillRect(0, y - th, W, 2 + random(`${key}w${i}`) * 3); }
    y -= th; i++;
  }
  // the auger scallops: rows of arcs as wide as the cutter, shaded on their upper lip
  const rowH = (H / h) * 1.5;
  const arcW = (W / len) * 1.2;
  for (let r = 0; r * rowH < H * 0.85; r++) {
    const yy = H - r * rowH - rowH * 0.5;
    for (let c = -1; c * arcW < W + arcW; c++) {
      const xx = c * arcW + (r % 2) * arcW * 0.5 + (random(`${key}sx${r}${c}`) - 0.5) * 10;
      const grd = g.createRadialGradient(xx, yy, arcW * 0.1, xx, yy, arcW * 0.62);
      grd.addColorStop(0, "rgba(255,255,255,0.0)"); grd.addColorStop(0.8, "rgba(160,182,206,0.0)"); grd.addColorStop(0.95, "rgba(150,172,198,0.4)"); grd.addColorStop(1, "rgba(255,255,255,0.0)");
      g.fillStyle = grd; g.beginPath(); g.arc(xx, yy, arcW * 0.62, Math.PI, TAU); g.fill();
    }
  }
  // fine grooves from the auger teeth
  for (let k = 0; k < 260; k++) {
    g.strokeStyle = `rgba(160,180,205,${0.08 + random(`${key}g${k}`) * 0.12})`; g.lineWidth = 1;
    const gx = random(`${key}gx${k}`) * W, gy = random(`${key}gy${k}`) * H * 0.9 + H * 0.1;
    g.beginPath(); g.arc(gx, gy, 10 + random(`${key}gr${k}`) * 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  }
});

/** one wall: a lumpy vertical face of length `len` (local x), height `h`, then its top running back `deep` with a cornice
 * curling over the edge; the face looks toward local +z */
const WallSheet: React.FC<{ len: number; h: number; deep: number; seed: number; tex: THREE.Texture }> = ({ len, h, deep, seed, tex }) => {
  const geo = useMemo(() => {
    const nu = 320, nv = 130;
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++) {
      const v = j / nv;
      for (let i = 0; i <= nu; i++) {
        const u = i / nu;
        const x = (u - 0.5) * len;
        let y: number, z: number;
        const n1 = noise(x * 0.6, v * 9, seed) - 0.5, n2 = noise(x * 2.2, v * 30, seed + 3) - 0.5;
        if (v < 0.78) {
          const fy = v / 0.78;
          y = fy * h;
          const cut = fy < 0.8 ? 1 : 0.3;
          z = (n1 * 0.25 + n2 * 0.06) * (1 - 0.7 * cut) - fy * 0.12 // the face leans back slightly
            - cut * scallop(x, y); // the drum's curved bites
          // the cornice: the top overhangs and sags
          const c = Math.max(0, (fy - 0.86) / 0.14);
          z += Math.sin(c * Math.PI * 0.9) * (0.35 + 0.25 * noise(x * 0.4, 1, seed + 7));
          y -= c * c * 0.15;
        } else {
          const fz = (v - 0.78) / 0.22;
          y = h + 0.12 * Math.sin(fz * Math.PI) + n1 * 0.4 + (noise(x * 0.25, fz * 3, seed + 9) - 0.5) * 0.6 * fz;
          z = -0.18 - fz * deep;
        }
        pos.push(x, y, z);
        uv.push(u, v < 0.78 ? v / 0.78 : 1);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [len, h, deep, seed]);
  const m = mat(`sc-wallmat${tex.uuid}`, () => new THREE.MeshStandardMaterial({ map: tex, color: "#ffffff", roughness: 0.82, metalness: 0, side: THREE.DoubleSide }));
  return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};

/** the snow walls the cutter works between: `side` along the road's -z edge (face at z = -`zEdge`), `ahead` across the road
 * at x = `faceX` (the uncut bank, facing the machine); `h` taller than the truck; a packed road floor under the machine */
export const SnowWall: React.FC<{ side?: boolean; ahead?: boolean; h?: number; zEdge?: number; faceX?: number; x0?: number; x1?: number; floor?: boolean }> = ({
  side = true, ahead = false, h = 5.6, zEdge = 2.3, faceX = 5.0, x0 = -9, x1 = 9, floor = true,
}) => {
  const sideTex = wallTex("side", x1 - x0, h);
  const aheadTex = wallTex("ahead", 9, h);
  const ruts = useMemo(() => [-1, 1].map((s): Inst => ({ p: [(x0 + x1) / 2, 0.006, s * SC.track], s: [1, 1, 1] })), [x0, x1]);
  return (
    <group>
      {side && (
        <group position={[(x0 + x1) / 2, 0, -zEdge]}>
          <WallSheet len={x1 - x0} h={h} deep={3} seed={11} tex={sideTex} />
        </group>
      )}
      {ahead && (
        <group position={[faceX, 0, -zEdge + 4.5]} rotation-y={-Math.PI / 2}>
          <WallSheet len={9} h={h} deep={4} seed={23} tex={aheadTex} />
        </group>
      )}
      {floor && (
        <group>
          <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0.003, -zEdge + 3.5]} material={M.dirtySnow()} receiveShadow><planeGeometry args={[x1 - x0, 7.5]} /></mesh>
          <Many list={ruts} m={mat("sc-rut", std("#a9aaae", 0.9, 0))} shadow={false}><boxGeometry args={[x1 - x0, 0.004, 0.45]} /></Many>
          {/* spilled lumps along the foot of the side wall */}
          <Many list={lumps("foot", x0 + 0.3, x1 - 0.3, 0.05, -zEdge + 0.05, -zEdge + 0.55, 40, 0.18, 0.35)} m={M.snow()}><sphereGeometry args={[1, 10, 8]} /></Many>
        </group>
      )}
    </group>
  );
};

// ---- the whole machine ---------------------------------------------------------------------------------

/**
 * The BRO snow cutter, footprint centred near `SC.centre`, facing +x. `t` seconds (augers, impeller, beacons, wipers, the
 * plume); `run` 0..1 how hard the cutter turns; `blow` 0..1 the snow thrown out of the chute; `chute` its turn (radians,
 * 0 throws toward -z); `deflect` the deflector's tilt (0..0.6); `lift` 0..1 raises the cutter; `roll` metres driven
 * (wheels turn); `throwSpeed` m/s; `wall` draws the snow walls (see `SnowWall`); `spill` 0..1 powder falling at the mouth.
 */
export const SnowCutter: React.FC<{
  t: number; run?: number; blow?: number; chute?: number; deflect?: number; lift?: number; roll?: number;
  throwSpeed?: number; wall?: boolean | "side" | "ahead" | "both"; spill?: number; beacon?: number; wipe?: number;
}> = ({ t, run = 1, blow = 1, chute = 0, deflect = 0.3, lift = 0, roll = 0, throwSpeed = 12, wall = false, spill = 0.6, beacon = 1, wipe = 1 }) => {
  const spin = -t * run * 5.5;
  const imp = t * run * 16;
  const rot = -roll / SC.wheelR;
  const shake = run * 0.008 * Math.sin(t * 41);
  const out = chuteOutlet(chute, deflect);
  const ly = lift * 0.35;
  return (
    <group>
      <group position={[0, shake, 0]}>
        <Chassis lift={lift} />
        <Cab t={t} beacon={beacon} wipe={wipe} />
        <Module />
        {/* mudguards over the four wheels, snow on them */}
        {[SC.frontAxle, SC.rearAxle].map((x) => [-1, 1].map((s) => (
          <group key={`${x}${s}`}>
            <Guard x={x} z={s * SC.track} r={SC.wheelR + 0.08} w={0.6} a0={x > 0 ? 0.1 : 0.15} a1={x > 0 ? Math.PI * 0.62 : Math.PI - 0.15} />
            <mesh position={[x, SC.wheelR * 2 + 0.16, s * SC.track]} scale={[0.32, 0.06, 0.25]} material={M.snow()}><sphereGeometry args={[1, 12, 8]} /></mesh>
          </group>
        )))}
        <Many list={CRUST} m={M.crust()}><sphereGeometry args={[1, 10, 7]} /></Many>
        {/* mud flaps behind the rear wheels */}
        {[-1, 1].map((s) => <mesh key={s} position={[SC.rearAxle - 0.85, 0.55, s * SC.track]} material={M.rubber()}><BevelGeometry args={[0.02, 0.6, 0.55]} /></mesh>)}
        <group position={[0, ly, 0]}>
          <CutterHead spin={spin} imp={imp} chute={chute} deflect={deflect} />
        </group>
      </group>
      {[SC.frontAxle, SC.rearAxle].map((x) => [-1, 1].map((s) => (
        <Wheel key={`${x}${s}`} at={[x, SC.wheelR, s * SC.track]} rot={rot * s} side={s} />
      )))}
      <Plume from={[out.at[0], out.at[1] + ly, out.at[2]]} dir={out.dir} t={t} on={blow} speed={throwSpeed} />
      {spill > 0.02 && (
        <SnowSpray from={[SC.frontX - 0.1, 0.3 + ly, 0]} dir={[0.5, 0.6, 0]} t={t * 30} on={[0, 1e6]} n={20} spread={0.9} speed={0.03 * spill} size={0.05} seed="scmouth" />
      )}
      {wall && <SnowWall side={wall === true || wall === "side" || wall === "both"} ahead={wall === "ahead" || wall === "both"} />}
    </group>
  );
};

export default {};
