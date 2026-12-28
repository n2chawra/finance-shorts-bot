// Navapur station's platform in metres, close and square-on: a slatted bench with the state line painted over the floor,
// the seat and the back; two passengers, a hanging name board, a blue coach at the platform. x = 0 is the state line.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { BUST_R, faceRelief } from "../../three/Face3D";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle, std } from "./art-20261222-kch";

const PAINT = "#fbfaf4";
export const BOARD = { z: -1.35, x: 0.74, y0: 1.40, y1: 1.76 };

const Box: React.FC<{ at: V3; size: V3; m: THREE.Material; rot?: V3; cast?: boolean }> = ({ at, size, m, rot, cast = true }) => (
  <mesh position={at} rotation={rot} material={m} castShadow={cast} receiveShadow><boxGeometry args={size} /></mesh>
);
/** a limb: a tapered tube with round ends between two points */
const Limb: React.FC<{ a: V3; b: V3; r0: number; r1: number; m: THREE.Material }> = ({ a, b, r0, r1, m }) => {
  const { mid, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    return { mid: A.clone().add(B).multiplyScalar(0.5), len: d.length(), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a, b]);
  return (
    <group>
      <mesh position={mid} quaternion={q} material={m} castShadow receiveShadow><cylinderGeometry args={[r1, r0, len, 28]} /></mesh>
      <mesh position={a} material={m} castShadow receiveShadow><sphereGeometry args={[r0, 28, 18]} /></mesh>
      <mesh position={b} material={m} castShadow receiveShadow><sphereGeometry args={[r1, 28, 18]} /></mesh>
    </group>
  );
};
const Tube: React.FC<{ pts: V3[]; r: number; m: THREE.Material; flat?: V3 }> = ({ pts, r, m, flat = [1, 1, 1] }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 60, r, 12), [pts, r]);
  return <mesh geometry={g} material={m} scale={flat} castShadow receiveShadow />;
};

// ---- materials ------------------------------------------------------------------------------------------
const floorM = () => mat("nvp-floor", () => {
  const t = canvasTex("nvp-floor", 1024, 1024, (g) => {
    g.fillStyle = "#8f9188"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = ["#868a80", "#93958b", "#8b8f88", "#9a9a8e", "#818679"][Math.floor(random(`nt${i}-${j}`) * 5)]!;
      g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
    }
    speckle(g, "nvs", 1024, 1024, 90, ["#6f736a", "#a9aa9d"], 30, 120, 0.13);
    speckle(g, "nvf", 1024, 1024, 5000, ["#6b6e66", "#b4b4a8", "#7b7f76"], 0.8, 2.6, 0.4);
    g.globalAlpha = 1; g.fillStyle = "#5e6059";
    for (let i = 0; i < 4; i++) { g.fillRect(i * 256 - 2, 0, 5, 1024); g.fillRect(0, i * 256 - 2, 1024, 5); }
  }, [10, 10]);
  t.anisotropy = 16;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 });
});
/** worn road paint, a little chipped at the edges */
const lineM = () => mat("nvp-line", () => new THREE.MeshStandardMaterial({
  transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2,
  map: canvasTex("nvp-line", 128, 2048, (g) => {
    g.fillStyle = PAINT; g.fillRect(5, 0, 118, 2048);
    speckle(g, "nvl", 128, 2048, 160, ["#cfcdc2", "#b9b7ac"], 1, 6, 0.5);
    g.globalAlpha = 1; g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(random(`nlx${i}`) < 0.5 ? 4 : 124, random(`nly${i}`) * 2048, 2 + random(`nlr${i}`) * 6, 0, 7); g.fill(); }
    g.globalCompositeOperation = "source-over";
  }),
}));
const woodM = (k: number) => mat(`nvp-wood${k}`, () => new THREE.MeshStandardMaterial({
  roughness: 0.5,
  map: canvasTex(`nvp-wood${k}`, 2048, 128, (g) => {
    g.fillStyle = ["#8a5429", "#94592c", "#7f4b24"][k % 3]!; g.fillRect(0, 0, 2048, 128);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.1 + random(`wa${k}${i}`) * 0.25; g.strokeStyle = random(`wc${k}${i}`) < 0.6 ? "#54300f" : "#c08650"; g.lineWidth = 1 + random(`ww${k}${i}`) * 2.5;
      const y = random(`wy${k}${i}`) * 128, x = random(`wx${k}${i}`) * 1500; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 200, y + 5, x + 400, y - 5, x + 600, y + 2); g.stroke();
    }
    g.globalAlpha = 1;
  }),
}));

// ---- the bench ------------------------------------------------------------------------------------------
const BW = 1.98, LW = 0.085;
const seat = [0.03, 0.14, 0.25, 0.36].map((z) => ({ y: 0.455 - 0.01 * (z < 0.1 ? 1 : 0), z }));
const back = [0.60, 0.72, 0.84].map((y) => ({ y, z: -0.045 - (y - 0.45) * 0.2 }));
const Bench: React.FC = () => {
  const iron = std("#25343a", 0.45, 0.5), paint = std(PAINT, 0.6), bolt = std("#b9bdbb", 0.35, 0.8);
  return (
    <group>
      {seat.map((s, i) => <group key={i}>
        <Box at={[0, s.y, s.z]} size={[BW, 0.034, 0.092]} m={woodM(i)} />
        <Box at={[0, s.y, s.z]} size={[LW, 0.0365, 0.0945]} m={paint} />
      </group>)}
      {back.map((s, i) => <group key={i} position={[0, s.y, s.z]} rotation-x={-0.2}>
        <Box at={[0, 0, 0]} size={[BW, 0.092, 0.03]} m={woodM(i + 1)} />
        <Box at={[0, 0, 0]} size={[LW, 0.0945, 0.0325]} m={paint} />
        {[-0.86, -0.3, 0.3, 0.86].map((x) => <mesh key={x} position={[x, 0, 0.017]} rotation-x={Math.PI / 2} material={bolt}><cylinderGeometry args={[0.009, 0.009, 0.008, 12]} /></mesh>)}
      </group>)}
      {[-0.86, 0.86].map((x) => <group key={x}>
        <Box at={[x, 0.215, 0.37]} size={[0.05, 0.43, 0.05]} m={iron} />
        <Box at={[x, 0.215, -0.02]} size={[0.05, 0.43, 0.05]} m={iron} />
        <Box at={[x, 0.42, 0.18]} size={[0.05, 0.04, 0.44]} m={iron} />
        <Box at={[x, 0.12, 0.18]} size={[0.035, 0.03, 0.38]} m={iron} />
        <Box at={[x, 0.66, -0.105]} size={[0.05, 0.5, 0.03]} rot={[-0.2, 0, 0]} m={iron} />
        <Box at={[x * 1.085, 0.66, 0.17]} size={[0.055, 0.03, 0.44]} m={iron} />
        <Box at={[x * 1.085, 0.55, 0.36]} size={[0.035, 0.21, 0.035]} m={iron} />
      </group>)}
      <Box at={[0, 0.12, 0.18]} size={[1.72, 0.03, 0.03]} m={iron} />
    </group>
  );
};

// ---- the passengers ---------------------------------------------------------------------------------------
type Look = { shirt: string; pants: string; skin: string; hair: string; woman?: boolean };
/** a torso as rounded slices: [y, half width, half depth] */
const torso = (sl: [number, number, number][]) => {
  const n = 40, pos: number[] = [], idx: number[] = [];
  const cv = new THREE.CatmullRomCurve3(sl.map(([y, w, d]) => new THREE.Vector3(w, y, d))), m = 30;
  for (let j = 0; j <= m; j++) {
    const p = cv.getPoint(j / m);
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 0.8;
      pos.push(p.x * Math.sign(c) * Math.abs(c) ** e, p.y, p.z * Math.sign(s) * Math.abs(s) ** e);
      if (i < n && j < m) { const q = j * (n + 1) + i; idx.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const MAN = torso([[0.44, 0.165, 0.115], [0.55, 0.17, 0.125], [0.72, 0.165, 0.115], [0.86, 0.19, 0.115], [0.96, 0.212, 0.1], [1.015, 0.185, 0.082], [1.065, 0.075, 0.062]]);
const WOMAN = torso([[0.44, 0.175, 0.125], [0.55, 0.165, 0.12], [0.69, 0.138, 0.1], [0.82, 0.155, 0.12], [0.91, 0.176, 0.1], [0.975, 0.158, 0.078], [1.03, 0.066, 0.056]]);

// ---- heads: the kit's sculpted face (Face3D's relief) with a wider, smiling mouth and real hair ---------------
const sst = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const smile = (u: number, v: number): [number, number] => {
  const k = Math.exp(-((v + 0.46) ** 2) / 0.018 - (u * u) / 0.16);
  return [u * (1 - 0.42 * k), v - 1.15 * u * u * k];
};
const skinAt = (x: number, y: number, z: number, m = 1): V3 => {
  const [u, v] = smile(x, y), taper = 1 - 0.2 * sst(-0.1, -0.95, y);
  const flat = z > 0 ? z ** 0.78 : z * 1.12;
  return [BUST_R[0] * x * taper * m, BUST_R[1] * y * m, BUST_R[2] * (flat + sst(0.05, 0.5, z) * faceRelief(u, v)) * m];
};
const front = (u: number, v: number, lift = 0): V3 => { const p = skinAt(u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v))); return [p[0], p[1], p[2] + lift]; };
const headGeo = (tone: string, lipCol: string) => {
  const g = new THREE.SphereGeometry(1, 180, 140), pos = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(pos.count * 3);
  const c = new THREE.Color(tone), lip = new THREE.Color(lipCol), warm = c.clone().lerp(new THREE.Color("#d9705c"), 0.35), line = c.clone().multiplyScalar(0.28), t = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), f = sst(0.3, 0.7, z), [u, v] = smile(x, y);
    const e = (cv: number, su: number, sv: number) => Math.exp(-(u * u) / (2 * su * su) - ((v - cv) ** 2) / (2 * sv * sv));
    t.copy(c).lerp(warm, 0.6 * f * (Math.exp(-((Math.abs(x) - 0.42) ** 2) / 0.03 - ((y + 0.18) ** 2) / 0.02)));
    t.lerp(lip, Math.min(1, 1.3 * (e(-0.43, 0.13, 0.028) + e(-0.52, 0.11, 0.032))) * f).lerp(line, Math.min(1, 1.1 * e(-0.475, 0.15, 0.011)) * f);
    col.set([t.r, t.g, t.b], i * 3);
    pos.setXYZ(i, ...skinAt(x, y, z));
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
};
/** hair on the skull from the crown down to a hairline that dips at the temples and the nape */
const hairGeo = (woman: boolean) => {
  const n = 120, m = 34, pos: number[] = [], idx: number[] = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, x0 = Math.sin(a), z0 = Math.cos(a), k = j / m; // a = 0 is the front
    const fr = Math.max(0, z0), side = Math.abs(x0);
    let end = z0 > 0 ? 1.62 - (woman ? 0.72 : 0.64) * sst(0.25, 0.75, fr) : 1.62 + 0.42 * Math.min(1, -z0 * 1.6);
    if (woman) end -= 0.13 * Math.exp(-(x0 * x0) / 0.02) * (z0 > 0 ? 1 : 0); else end += 0.07 * Math.sin(x0 * 3 + 0.8) * fr;
    const th = k * end, y = Math.cos(th), q = Math.sin(th);
    const vol = (woman ? 0.055 : 0.07 + 0.07 * fr * sst(0.35, 0.8, k)) * (1 - k ** 7) + 0.012 + 0.012 * side + 0.007 * Math.sin(a * 34 + k * 5) * k * (1 - k ** 8);
    const part = woman && z0 > 0 ? 0.035 * Math.exp(-(x0 * q * x0 * q) / 0.0012) : 0;
    pos.push(...skinAt(x0 * q, y, z0 * q, 1 + vol - part));
    if (i < n && j < m) { const o = j * (n + 1) + i; idx.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const Head: React.FC<{ look: Look; gaze: number }> = ({ look, gaze }) => {
  const w = !!look.woman;
  const [skinG, hairG] = useMemo(() => [headGeo(look.skin, w ? "#a83a48" : "#8f4e42"), hairGeo(w)], [look, w]);
  const skin = std(look.skin, 0.6), hair = mat(`nvp-h${look.hair}`, () => new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.42, side: THREE.DoubleSide }));
  return (
    <group>
      <mesh geometry={skinG} castShadow receiveShadow material={mat("nvp-skin", () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 }))} />
      <mesh geometry={hairG} castShadow material={hair} />
      {[-1, 1].map((k) => {
        const e = front(k * 0.34, 0.11), R = 0.098;
        const arc = (r0: number, y: number, b: number): V3[] => [-1, -0.5, 0, 0.5, 1].map((i) => [i * r0, y + b * (1 - i * i), Math.sqrt(Math.max(0.0004, (R * 1.12) ** 2 - (i * r0) ** 2 - (y + b * (1 - i * i)) ** 2))]);
        return (
          <group key={k}>
            <group position={[e[0], e[1], e[2] - 0.055]}>
              <mesh material={std("#f6f2ea", 0.25)}><sphereGeometry args={[R, 32, 24]} /></mesh>
              <group rotation={[0.02, gaze, 0]}>
                <mesh rotation-x={Math.PI / 2} material={std("#2a160c", 0.15)}><sphereGeometry args={[R * 1.01, 28, 8, 0, Math.PI * 2, 0, 0.56]} /></mesh>
                <mesh position={[-0.018, 0.022, R * 1.0]} material={std("#ffffff", 0.2)}><sphereGeometry args={[0.009, 10, 8]} /></mesh>
              </group>
              <mesh rotation-x={-0.02} position={[0, 0.036, 0]} material={skin}><sphereGeometry args={[R * 1.1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
              <mesh rotation-x={Math.PI} position={[0, -0.05, 0]} material={skin}><sphereGeometry args={[R * 1.08, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
              <Tube pts={arc(0.092, 0.012, 0.026)} r={w ? 0.012 : 0.008} m={std("#120c09", 0.7)} />
            </group>
            <Tube m={hair} r={w ? 0.016 : 0.024} pts={[front(k * 0.17, 0.27, 0.004), front(k * 0.3, 0.325, 0.006), front(k * 0.42, 0.325, 0.006), front(k * 0.53, 0.27, 0.004)]} />
            <mesh position={[k * BUST_R[0] * 0.98, -0.02, -0.04]} rotation-y={k * 0.35} scale={[0.4, 1, 0.65]} material={skin} castShadow><sphereGeometry args={[0.15, 24, 18]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};
const rounded = new Map<string, THREE.BufferGeometry>();
const Soft: React.FC<{ at: V3; size: V3; r: number; m: THREE.Material; rot?: V3 }> = ({ at, size, r, m, rot }) => {
  const k = [...size, r].join();
  if (!rounded.has(k)) rounded.set(k, new RoundedBoxGeometry(...size, 8, r));
  return <mesh position={at} rotation={rot} geometry={rounded.get(k)} material={m} castShadow receiveShadow />;
};

/** a person sitting on the bench, facing +z; `turn` turns the head (radians, + toward +x); `cup` is a glass of tea */
const Sitter: React.FC<{ x: number; look: Look; turn: number; cup?: boolean }> = ({ x, look, turn, cup }) => {
  const cloth = mat(`nvp-c${look.shirt}`, () => new THREE.MeshStandardMaterial({ color: look.shirt, roughness: 0.85, side: THREE.DoubleSide }));
  const pants = std(look.pants, 0.88), skin = std(look.skin, 0.6), shoe = std(look.woman ? "#7a4a2c" : "#2b2623", 0.5), hair = std(look.hair, 0.55);
  const w = look.woman, sh = w ? 0.145 : 0.178, shY = w ? 0.93 : 0.955, headY = w ? 1.17 : 1.215;
  const hs = w ? 0.158 : 0.164;
  const elbow = (k: number): V3 => (cup && k < 0 ? [k * 0.235, 0.71, 0.12] : [k * (w ? 0.215 : 0.25), 0.7, 0.05]);
  const hand = (k: number): V3 => (cup && k < 0 ? [-0.1, 0.79, 0.31] : [k * 0.1, 0.612, 0.33]);
  const mid = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return (
    <group position={[x, 0, 0.1]}>
      <mesh geometry={w ? WOMAN : MAN} material={cloth} castShadow receiveShadow />
      {/* legs: thighs along the seat, shins down, shoes flat on the floor */}
      {[-1, 1].map((k) => {
        const hip: V3 = [k * 0.085, 0.545, 0.03], knee: V3 = [k * (w ? 0.085 : 0.125), 0.535, 0.44], foot: V3 = [k * (w ? 0.08 : 0.125), 0.1, 0.42];
        return (
          <group key={k}>
            {w ? null : <Limb a={hip} b={knee} r0={0.082} r1={0.066} m={pants} />}
            <Limb a={knee} b={foot} r0={w ? 0.058 : 0.063} r1={w ? 0.043 : 0.054} m={pants} />
            <Limb a={[foot[0], 0.1, 0.42]} b={[foot[0], 0.05, 0.43]} r0={0.034} r1={0.034} m={skin} />
            <mesh position={[foot[0] + k * 0.008, 0.04, 0.5]} scale={[0.048, 0.042, 0.135]} material={shoe} castShadow><sphereGeometry args={[1, 28, 16]} /></mesh>
          </group>
        );
      })}
      {w ? <>
        {/* the kurta's front falls over the knees */}
        <Soft at={[0, 0.535, 0.24]} size={[0.335, 0.165, 0.52]} r={0.075} m={cloth} />
        <Soft at={[0, 0.45, 0.445]} size={[0.335, 0.31, 0.125]} r={0.055} rot={[-0.05, 0, 0]} m={cloth} />
        <Box at={[0, 0.322, 0.5145]} size={[0.27, 0.014, 0.006]} rot={[-0.05, 0, 0]} m={std("#f0c564", 0.6)} />
      </> : <>
        {/* collar, placket, buttons, pocket */}
        {[-1, 1].map((k) => <Box key={k} at={[k * 0.036, 1.055, 0.078]} size={[0.062, 0.034, 0.008]} rot={[-0.5, k * 0.45, -k * 0.62]} m={cloth} />)}
        <Tube pts={[[0, 1.02, 0.099], [0, 0.93, 0.118], [0, 0.82, 0.124], [0, 0.7, 0.124], [0, 0.6, 0.128]]} r={0.006} m={cloth} />
        {[0.96, 0.87, 0.78, 0.69].map((y) => <mesh key={y} position={[0, y, y > 0.9 ? 0.121 : 0.131]} material={std("#ffffff", 0.4)}><sphereGeometry args={[0.0065, 12, 8]} /></mesh>)}
      </>}
      {/* arms */}
      {[-1, 1].map((k) => {
        const s: V3 = [k * sh, shY, 0], e = elbow(k), h = hand(k), cuff = mid(e, h, w ? 0.35 : 0.12);
        return (
          <group key={k}>
            <Limb a={s} b={e} r0={w ? 0.05 : 0.06} r1={w ? 0.04 : 0.048} m={cloth} />
            <Limb a={e} b={cuff} r0={w ? 0.04 : 0.048} r1={w ? 0.036 : 0.045} m={cloth} />
            <Limb a={cuff} b={h} r0={w ? 0.03 : 0.036} r1={w ? 0.022 : 0.026} m={skin} />
            <mesh position={[h[0], h[1], h[2] + 0.03]} scale={[0.036, 0.026, 0.05]} material={skin} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
            {[-1.5, -0.5, 0.5, 1.5].map((f) => cup && k < 0
              ? <Limb key={f} a={[h[0] - 0.02, h[1] + f * 0.015, h[2] + 0.05]} b={[h[0] + 0.03, h[1] + f * 0.015, h[2] + 0.085]} r0={0.009} r1={0.008} m={skin} />
              : <Limb key={f} a={[h[0] + f * 0.016, h[1], h[2] + 0.055]} b={[h[0] + f * 0.017, h[1] - 0.012, h[2] + 0.105]} r0={0.0095} r1={0.008} m={skin} />)}
            {w ? <mesh position={mid(cuff, h, 0.8)} rotation={[1.2, 0, k * 0.4]} material={std("#e0a52e", 0.3, 0.7)}><torusGeometry args={[0.03, 0.005, 10, 28]} /></mesh> : null}
          </group>
        );
      })}
      {cup ? <group position={[-0.062, 0.8, 0.375]}>
        <mesh material={std("#a4622c", 0.35)} castShadow><cylinderGeometry args={[0.027, 0.02, 0.07, 24]} /></mesh>
        <mesh position={[0, 0.042, 0]} material={std("#e9eeee", 0.15, 0.1)}><cylinderGeometry args={[0.0295, 0.028, 0.016, 24]} /></mesh>
      </group> : null}
      {/* neck and head */}
      <Limb a={[0, 0.99, -0.005]} b={[0, headY - 0.07, 0]} r0={w ? 0.044 : 0.054} r1={w ? 0.041 : 0.051} m={skin} />
      <group position={[0, headY, 0.015]} rotation-y={turn}>
        <group scale={hs}><Head look={look} gaze={-turn * 0.75} /></group>
        {w ? <>
          <Tube m={hair} r={0.027} pts={[[0.02, -0.02, -0.09], [0.075, -0.1, -0.06], [0.098, -0.16, 0.005], [0.099, -0.19, 0.03]]} />
          {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0.098 - (i % 2) * 0.008, -0.155 - i * 0.028, 0.02 + 0.088 * Math.min(1, i / 4)]} rotation-z={i % 2 ? 0.6 : -0.6} scale={[0.031 - i * 0.001, 0.023, 0.026]} material={hair} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>)}
          <mesh position={[0.094, -0.44, 0.108]} material={std("#f0c564", 0.6)}><sphereGeometry args={[0.017, 14, 10]} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.097, -0.038, 0.005]} material={std("#e0a52e", 0.25, 0.8)}><sphereGeometry args={[0.009, 12, 10]} /></mesh>)}
        </> : null}
      </group>
      {w ? <Tube m={std("#f3d27a", 0.8)} r={0.026} pts={[[-0.125, 0.6, 0.3], [-0.12, 0.655, 0.17], [-0.12, 0.84, 0.135], [-0.1, 0.965, 0.075], [-0.05, 1.03, -0.05], [0.05, 1.03, -0.05], [0.1, 0.965, 0.075], [0.115, 0.84, 0.14], [0.115, 0.655, 0.17], [0.12, 0.6, 0.3]]} /> : null}
    </group>
  );
};

// ---- behind the bench -------------------------------------------------------------------------------------
const EDGE = -1.95, FACE = -2.3;
const Coach: React.FC = () => {
  const blue = std("#1d4e9e", 0.42, 0.1), pale = std("#8fc1e6", 0.42, 0.1), dark = std("#111b26", 0.25, 0.3), steel = std("#aeb8bd", 0.4, 0.6), frame = std("#c9d2d6", 0.4, 0.4);
  const bays = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => i * 0.95);
  return (
    <group position={[0, 0, FACE]}>
      <Box at={[0, 1.35, -1.6]} size={[20, 2.9, 3.2]} m={blue} />
      <Box at={[0, 1.53, 0.004]} size={[20, 0.92, 0.012]} m={pale} />
      {[1.05, 2.01].map((y) => <Box key={y} at={[0, y, 0.008]} size={[20, 0.035, 0.02]} m={std("#f1ead2", 0.5)} />)}
      {bays.map((x) => <group key={x} position={[x, 1.53, 0]}>
        <Box at={[0, 0, 0.012]} size={[0.7, 0.72, 0.03]} m={frame} />
        <Box at={[0, 0, 0.02]} size={[0.62, 0.64, 0.03]} m={dark} />
        {[-2, -1, 0, 1, 2].map((i) => <Box key={i} at={[0, i * 0.108, 0.045]} size={[0.62, 0.013, 0.013]} m={steel} />)}
      </group>)}
      {[-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].map((i) => <Box key={i} at={[i * 0.95, 0.5, 0.004]} size={[0.012, 1, 0.012]} m={std("#163f83", 0.5)} />)}
      <mesh position={[0, 2.78, -1.6]} rotation-z={Math.PI / 2} scale={[0.36, 1, 1]} material={std("#a9b0b1", 0.5, 0.3)}><cylinderGeometry args={[1.62, 1.62, 20, 40, 1, false]} /></mesh>
      <Box at={[0, 2.77, 0.02]} size={[20, 0.05, 0.05]} m={std("#d5dadb", 0.5)} />
      <Box at={[0, -0.4, -1.4]} size={[20, 0.6, 2.4]} m={std("#22262a", 0.9)} />
    </group>
  );
};
const Shed: React.FC = () => {
  const steel = std("#5d7f86", 0.55, 0.3), sheet = std("#c4cdcc", 0.6, 0.3), post = std("#e8dfc4", 0.6), band = std("#a63a2c", 0.6);
  return (
    <group>
      {[-1.32, 1.32].map((x) => <group key={x} position={[x, 0, -0.95]}>
        <Box at={[0, 1.7, 0]} size={[0.2, 3.4, 0.2]} m={post} />
        <Box at={[0, 0.45, 0]} size={[0.215, 0.9, 0.215]} m={band} />
        <Box at={[0, 0.05, 0]} size={[0.34, 0.1, 0.34]} m={std("#8b8b82", 0.9)} />
      </group>)}
      {/* the roof's underside, sloping up to the track side */}
      <group position={[0, 3.05, -0.95]} rotation-x={0.14}>
        <Box at={[0, 0.2, 0]} size={[12, 0.03, 2.6]} m={sheet} cast={false} />
        {Array.from({ length: 48 }, (_, i) => <Box key={i} at={[(i - 24) * 0.25, 0.175, 0]} size={[0.1, 0.03, 2.6]} m={sheet} cast={false} />)}
        {[-1.2, -0.4, 0.4, 1.2].map((z) => <Box key={z} at={[0, 0.12, z]} size={[12, 0.09, 0.06]} m={steel} cast={false} />)}
      </group>
      <Box at={[0, 2.83, -0.95]} size={[12, 0.1, 0.08]} m={steel} cast={false} />
    </group>
  );
};
const Board: React.FC = () => {
  const cy = (BOARD.y0 + BOARD.y1) / 2, h = BOARD.y1 - BOARD.y0;
  return (
    <group position={[0, 0, BOARD.z]}>
      <Box at={[0, cy, -0.03]} size={[BOARD.x * 2 + 0.06, h + 0.06, 0.05]} m={std("#1c1c1a", 0.6)} />
      <Box at={[0, cy, 0]} size={[BOARD.x * 2, h, 0.04]} m={std("#ffc814", 0.55)} />
      {[-0.56, 0.56].map((x) => <Box key={x} at={[x, BOARD.y1 + 0.7, -0.03]} size={[0.03, 1.4, 0.03]} m={std("#39464a", 0.5, 0.5)} />)}
    </group>
  );
};

export const Navapur: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, EDGE + 6]} receiveShadow material={floorM()}><planeGeometry args={[12, 12]} /></mesh>
    <Box at={[0, 0.002, EDGE + 0.2]} size={[12, 0.006, 0.4]} m={std("#e7e4da", 0.8)} cast={false} />
    <Box at={[0, 0.004, EDGE + 0.62]} size={[12, 0.008, 0.3]} m={std("#e2ae24", 0.8)} cast={false} />
    <Box at={[0, -0.5, EDGE + 0.05]} size={[12, 0.99, 0.1]} m={std("#77746b", 0.9)} />
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.0095, EDGE + 3]} receiveShadow material={lineM()}><planeGeometry args={[0.1, 6]} /></mesh>
    <Bench />
    <Sitter x={-0.54} turn={0.3} look={{ shirt: "#eef1ee", pants: "#33415a", skin: "#a87450", hair: "#17120f" }} />
    <Sitter x={0.54} turn={-0.3} cup look={{ shirt: "#a62e55", pants: "#f2ead8", skin: "#b07c56", hair: "#17110e", woman: true }} />
    <Coach />
    <Shed />
    <Board />
  </group>
);
