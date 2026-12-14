// A bullet fired into the sky at a wedding and where it comes down (first made for v-20261214-71): a small-town
// baraat lane at night (fairy-light strings that twinkle, a striped wedding tent with a marigold gate, flat-roofed
// houses, a decorated mare, a band in red and relatives who dance on `dance`); a copper rifle-type bullet that turns
// on `spin`, tips on `tumble` and carries an air shock and a speed trail (`trail` long, `hot` red, else blue); a
// muzzle flash; a dashed arc that draws on `k`; air arrows that push on a body or slide off its point; the night sky
// above a town (the town's lights far below, thin clouds, a cloud sea); a film studio (painted baraat backdrop,
// cine camera on a dolly, a clapperboard that snaps on `clap`, studio lamps on `lamps`, a crew member in a cap, a
// prop pebble on a fishing line); a family's flat rooftop (charpai, tulsi pot, a black water tank whose lid takes a
// hole on `hit`, a dish antenna, a lamp post with a speed board whose figure is a prop); a New Year street in Puerto
// Rico (colourful houses, palms, firework bursts, a crowd, an ambulance with a turning beacon and a hospital board
// whose figure is a prop); an Indian police duty room (desk, the Arms Act book, a rubber stamp that slams, a ceiling
// fan, a notice board whose two cards flip to figures given as props).
// Units: metres, y up. Pure functions of their props; no figure is typed here.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { glowTexture } from "../core";
import { Person } from "./models";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const q = (x: number, n = 10) => Math.round(clamp01(x) * n) / n;

/** the moon as the night's key light: high, from behind-left */
export const BARAAT_MOON: V3 = [-10, 14, -8];
export const BARAAT_FOG = { near: 18, far: 70 };
export const BARAAT_FOG_COLOR = "#1a2134";

const matCache = new Map<string, THREE.Material>();
function mat(key: string, color: string, rough = 0.6, metal = 0.02, emissive?: string, glow = 0): THREE.Material {
  const g = q(glow, 10);
  const k = `br${key}|${color}|${rough}|${metal}|${emissive ?? ""}|${g}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = finish(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  if (emissive) { m.emissive = new THREE.Color(emissive); m.emissiveIntensity = g * 2.4; }
  matCache.set(k, m);
  return m;
}
function basic(color: string, opacity = 1, additive = false): THREE.Material {
  const o = Math.round(clamp01(opacity) * 20) / 20;
  const k = `brb${color}|${o}|${additive}`;
  const hit = matCache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: o < 1 || additive, opacity: o, depthWrite: o >= 1 && !additive,
    side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
  matCache.set(k, m);
  return m;
}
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
  if (texCache.size > 300) texCache.clear();
  texCache.set(key, t);
  return t;
}
function fitFont(g: CanvasRenderingContext2D, text: string, max: number, size: number, min = 24): void {
  let s = size;
  g.font = `bold ${s}px Poppins, Arial, sans-serif`;
  while (s > min && g.measureText(text).width > max) { s -= 4; g.font = `bold ${s}px Poppins, Arial, sans-serif`; }
}

const Glow: React.FC<{ at: V3; s: number; color: string; o?: number }> = ({ at, s, color, o = 0.8 }) => {
  const glow = glowTexture();
  if (s <= 0.001 || o <= 0.01) return null;
  return (
    <sprite position={at} scale={[s, s, 1]}>
      <spriteMaterial map={glow} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  );
};

// ---- the baraat lane -------------------------------------------------------------------------------------

/** the lane runs along x; houses on both sides at z = -6 and z = +6 (the camera usually stands near z = +4, so the
 * near row is only drawn when `near`); the tent stands at the far end on the left */
export const LANE = { tent: [-4.5, 0, -3.6] as V3, gate: [-1.2, 0, -1.4] as V3, horse: [1.8, 0, -0.6] as V3, shooter: [3.6, 0, -2.4] as V3, roofY: 6.2 };

/** fairy lights: strings that sag between two points, each bulb twinkling on its own phase */
const FairyString: React.FC<{ a: V3; b: V3; n: number; f: number; sag?: number; colors?: string[]; seed: string }> = ({ a, b, n, f, sag = 0.5, colors = ["#ffd36b", "#ff9a3c", "#fff2c4", "#ff6f91"], seed }) => {
  const pts = useMemo(() => Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n;
    return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * sag * u * (1 - u), a[2] + (b[2] - a[2]) * u] as V3, ph: random(`${seed}${i}`) * TAU, c: colors[i % colors.length]! };
  }), [a, b, n, sag, seed, colors]);
  const wire = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => {
    const u = i / 16;
    return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * sag * u * (1 - u), a[2] + (b[2] - a[2]) * u);
  })), 32, 0.008, 4, false), [a, b, sag]);
  return (
    <group>
      <mesh geometry={wire} material={mat("fwire", "#2a2a2a", 0.8)} />
      {pts.map((p, i) => {
        const tw = 0.55 + 0.45 * Math.sin(f * 0.16 + p.ph);
        return (
          <group key={i}>
            <mesh position={p.p} material={basic(p.c, 1)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
            <Glow at={p.p} s={0.32 * tw} color={p.c} o={0.75} />
          </group>
        );
      })}
    </group>
  );
};

/** a flat-roofed house front: plastered wall, a door, two windows (lit at night), a parapet */
const House: React.FC<{ at: V3; w: number; h: number; color: string; yaw?: number; seed: string; lit?: number }> = ({ at, w, h, color, yaw = 0, seed, lit = 1 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow material={mat(`hw${color}`, color, 0.92)}><BevelGeometry args={[w, h, 3]} /></mesh>
    <mesh position={[0, h + 0.25, 1.4]} material={mat(`hp${color}`, color, 0.9)}><BevelGeometry args={[w, 0.5, 0.18]} /></mesh>
    <mesh position={[-w * 0.18, 1.1, 1.51]} material={mat("door", "#5b3a24", 0.7)}><planeGeometry args={[0.9, 2.1]} /></mesh>
    {[-0.32, 0.25].map((x, i) => [h * 0.35, h * 0.72].map((y, j) => {
      const on = random(`${seed}w${i}${j}`) < 0.7 ? lit : 0;
      return <mesh key={`${i}${j}`} position={[x * w, y, 1.51]} material={on > 0.1 ? basic(random(`${seed}c${i}${j}`) < 0.5 ? "#ffcf7a" : "#ffe3a8", 0.85) : mat("win", "#22262e", 0.4)}><planeGeometry args={[0.8, 0.9]} /></mesh>;
    }))}
  </group>
);

/** the striped wedding tent (shamiana) with a marigold gate: `glow` lights it from inside */
const Tent: React.FC<{ f: number }> = ({ f }) => {
  const stripes = useMemo(() => canvasTex("br-stripes", 256, 64, (g) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#c8202f" : "#f4d23c"; g.fillRect(i * 16, 0, 16, 64); }
  }), []);
  const canvasMat = useMemo(() => new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color("#ffb066"), emissiveIntensity: 0.25 }), [stripes]);
  return (
    <group position={LANE.tent}>
      {/* the canopy: a low pyramid over four poles, walls of the same cloth on three sides */}
      <mesh position={[0, 4.1, 0]} rotation-y={Math.PI / 4} castShadow material={canvasMat}><coneGeometry args={[4.4, 1.4, 4, 1, true]} /></mesh>
      {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z], i) => <mesh key={i} position={[x!, 1.75, z!]} material={mat("tpole", "#d9c08a", 0.6, 0.3)}><cylinderGeometry args={[0.06, 0.06, 3.5, 8]} /></mesh>)}
      <mesh position={[0, 1.75, -3]} material={canvasMat}><planeGeometry args={[6, 3.5]} /></mesh>
      <mesh position={[-3, 1.75, 0]} rotation-y={Math.PI / 2} material={canvasMat}><planeGeometry args={[6, 3.5]} /></mesh>
      <pointLight position={[0, 2.6, 0]} intensity={26} distance={12} decay={1.4} color="#ffb870" />
      <Glow at={[0, 2.2, 1]} s={5} color="#ffb066" o={0.25 + 0.05 * Math.sin(f * 0.2)} />
      {/* chairs inside */}
      {Array.from({ length: 6 }, (_, i) => <RoundedBox key={i} args={[0.45, 0.9, 0.45]} radius={0.05} position={[-1.8 + (i % 3) * 1.2, 0.45, -1.6 + Math.floor(i / 3) * 1.2]} material={mat("chair", "#e9e2d2", 0.5)} />)}
    </group>
  );
};

/** a marigold gate: an arch of orange flower garlands with hanging strings */
const MarigoldGate: React.FC<{ f: number }> = ({ f }) => {
  const balls = useMemo(() => {
    const out: { p: V3; c: string }[] = [];
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI;
      out.push({ p: [Math.cos(a) * 1.8, 2.2 + Math.sin(a) * 1.2, 0], c: i % 3 ? "#ff8c1a" : "#ffd21f" });
    }
    for (let s = 0; s < 7; s++) for (let j = 0; j < 6; j++) out.push({ p: [-1.5 + s * 0.5, 3.1 - j * 0.16 - (s % 2) * 0.1, 0.02], c: j % 2 ? "#ffb21a" : "#ff7a14" });
    return out;
  }, []);
  const sway = Math.sin(f * 0.07) * 0.03;
  return (
    <group position={LANE.gate} rotation-z={sway * 0.2}>
      {[-1.8, 1.8].map((x) => <mesh key={x} position={[x, 1.1, 0]} material={mat("gpost", "#8a5a2e", 0.7)}><cylinderGeometry args={[0.08, 0.1, 2.2, 8]} /></mesh>)}
      {balls.map((b, i) => <mesh key={i} position={b.p} material={mat(`mg${b.c}`, b.c, 0.85, 0, b.c, 0.15)}><sphereGeometry args={[0.085, 8, 6]} /></mesh>)}
    </group>
  );
};

/** the mare in wedding dress: body, neck, head, four legs, a red cloth with gold trim; `toss` lifts the head */
export const Mare: React.FC<{ at: V3; toss?: number; f: number }> = ({ at, toss = 0, f }) => {
  const coat = mat("mare", "#e9e4da", 0.7);
  const red = mat("mcloth", "#b3122c", 0.8);
  const gold = mat("mgold", "#d9a93a", 0.35, 0.8);
  const nod = Math.sin(f * 0.09) * 0.05 + toss * 0.35;
  return (
    <group position={at} rotation-y={-0.4}>
      <mesh position={[0, 1.35, 0]} rotation-z={Math.PI / 2} castShadow material={coat}><capsuleGeometry args={[0.34, 1.1, 8, 16]} /></mesh>
      {[[-0.5, 0.18], [-0.5, -0.18], [0.5, 0.18], [0.5, -0.18]].map(([x, z], i) => (
        <mesh key={i} position={[x!, 0.6, z!]} castShadow material={coat}><cylinderGeometry args={[0.07, 0.06, 1.2, 8]} /></mesh>
      ))}
      <group position={[0.78, 1.55, 0]} rotation-z={-0.7 + nod}>
        <mesh position={[0, 0.35, 0]} castShadow material={coat}><cylinderGeometry args={[0.14, 0.2, 0.8, 10]} /></mesh>
        <group position={[0.05, 0.78, 0]} rotation-z={1.2}>
          <mesh castShadow material={coat}><capsuleGeometry args={[0.12, 0.38, 6, 12]} /></mesh>
          <mesh position={[0.02, -0.12, 0]} material={red}><torusGeometry args={[0.14, 0.025, 6, 16]} /></mesh>
          {[0.08, -0.08].map((z) => <mesh key={z} position={[-0.1, 0.24, z]} material={coat}><coneGeometry args={[0.04, 0.12, 6]} /></mesh>)}
        </group>
        {/* the plume on its head */}
        <mesh position={[0.1, 1.05, 0]} material={mat("plume", "#ff4f7a", 0.8)}><coneGeometry args={[0.07, 0.35, 8]} /></mesh>
      </group>
      <mesh position={[0, 1.55, 0]} castShadow material={red}><BevelGeometry args={[1.0, 0.08, 0.9]} /></mesh>
      <mesh position={[0, 1.3, 0.46]} material={red}><planeGeometry args={[1.0, 0.5]} /></mesh>
      <mesh position={[0, 1.3, -0.46]} material={red}><planeGeometry args={[1.0, 0.5]} /></mesh>
      <mesh position={[0, 1.06, 0.462]} material={gold}><planeGeometry args={[1.0, 0.05]} /></mesh>
      <mesh position={[0, 1.06, -0.462]} material={gold}><planeGeometry args={[1.0, 0.05]} /></mesh>
      <mesh position={[-0.95, 1.2, 0]} rotation-z={-0.5} material={coat}><cylinderGeometry args={[0.03, 0.06, 0.6, 6]} /></mesh>
    </group>
  );
};

/** one dancer: a Person whose hands swing up and down on the beat; `kind` picks the clothes */
const Dancer: React.FC<{ at: V3; f: number; ph: number; shirt: string; yaw: number; dance: number }> = ({ at, f, ph, shirt, yaw, dance }) => {
  const b = Math.sin(f * 0.32 + ph);
  const up = dance * (0.35 + 0.25 * b);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const local = (x: number, y: number, z: number): V3 => [at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c];
  return (
    <group position={[0, Math.abs(b) * 0.05 * dance, 0]}>
      <Person feet={at} yaw={yaw} shirt={shirt} lean={0.05 + 0.05 * b * dance}
        hands={[local(0.15, 1.3 + up, -0.38 - 0.1 * b), local(0.15, 1.3 + dance * (0.35 - 0.25 * b), 0.38 + 0.1 * b)]} />
    </group>
  );
};

/** a bandsman in red with a gold drum or a brass horn */
const Bandsman: React.FC<{ at: V3; f: number; ph: number; horn: boolean }> = ({ at, f, ph, horn }) => {
  const b = Math.sin(f * 0.32 + ph);
  return (
    <group>
      <Person feet={at} yaw={Math.PI / 2} shirt="#b3122c" lean={0.05}
        hands={horn ? [[at[0] - 0.05, 1.45, at[2] + 0.32], [at[0] + 0.12, 1.42 + b * 0.02, at[2] + 0.38]] : [[at[0] - 0.25, 1.05 + Math.max(0, b) * 0.15, at[2] + 0.3], [at[0] + 0.25, 1.05 + Math.max(0, -b) * 0.15, at[2] + 0.3]]} />
      {horn
        ? <mesh position={[at[0], 1.45, at[2] + 0.55]} rotation-x={-Math.PI / 2} material={mat("brass", "#e0b24a", 0.25, 0.9)}><coneGeometry args={[0.12, 0.4, 14, 1, true]} /></mesh>
        : <mesh position={[at[0], 0.95, at[2] + 0.3]} rotation-x={Math.PI / 2} material={mat("drum", "#e9c35a", 0.4, 0.6)}><cylinderGeometry args={[0.22, 0.22, 0.3, 18]} /></mesh>}
      <mesh position={[at[0], 1.86, at[2]]} material={mat("bcap", "#b3122c", 0.6)}><cylinderGeometry args={[0.12, 0.12, 0.14, 12]} /></mesh>
    </group>
  );
};

/** the whole lane: `dance` 0..1 sets the crowd going, `near` adds the camera-side row of houses */
export const BaraatLane: React.FC<{ f: number; dance?: number; toss?: number; near?: boolean; crowd?: boolean }> = ({ f, dance = 1, toss = 0, near = false, crowd = true }) => {
  const tar = useMemo(() => canvasTex("br-lane", 512, 512, (g) => {
    g.fillStyle = "#3f3d3a"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) { const v = 50 + Math.floor(random(`bl${i}`) * 34); g.fillStyle = `rgb(${v},${v - 2},${v - 4})`; g.fillRect(random(`blx${i}`) * 512, random(`bly${i}`) * 512, 3, 3); }
  }, [10, 4]), []);
  const tarMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tar, roughness: 0.9 }), [tar]);
  const houses = ["#d9b98c", "#b8c7c2", "#e0a88a", "#c9c08f", "#a9b6cf", "#d7c3a5", "#b9a37e"];
  const dancers = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    at: [-1.2 + (i % 5) * 1.0 + random(`dx${i}`) * 0.4, 0, 0.6 + Math.floor(i / 5) * 1.0 + random(`dz${i}`) * 0.4] as V3,
    ph: random(`dp${i}`) * TAU, yaw: (random(`dy${i}`) - 0.5) * 2.4,
    shirt: ["#e04f8a", "#f2b632", "#2f8f6f", "#6a4fc1", "#e86b2b", "#d9d9d9", "#c0392b", "#1f7fbf", "#f07fa0"][i]!,
  })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow material={tarMat}><planeGeometry args={[60, 14]} /></mesh>
      {houses.map((c, i) => <House key={`f${i}`} at={[-15 + i * 5.1, 0, -7.5]} w={5} h={5.6 + (i % 3) * 0.6} color={c} seed={`hf${i}`} />)}
      {near && houses.map((c, i) => <House key={`n${i}`} at={[-14 + i * 5.1, 0, 8.5]} w={5} h={5.6 + ((i + 1) % 3) * 0.6} color={houses[(i + 3) % houses.length]!} yaw={Math.PI} seed={`hn${i}`} />)}
      {/* fairy lights strung across the lane and along the tent */}
      {[-9, -5, -1, 3, 7].map((x, i) => <FairyString key={x} a={[x, 5.6, -6]} b={[x + 1.5, 5.4, 6]} n={26} f={f} sag={0.6} seed={`fs${i}`} />)}
      <FairyString a={[-9, 4.6, -6]} b={[8, 4.6, -6]} n={60} f={f} sag={0.2} seed="fsrow" colors={["#fff2c4", "#ffd36b"]} />
      <Tent f={f} />
      <MarigoldGate f={f} />
      <Mare at={LANE.horse} toss={toss} f={f} />
      {crowd && dancers.map((d, i) => <Dancer key={i} at={d.at} f={f} ph={d.ph} shirt={d.shirt} yaw={d.yaw} dance={dance} />)}
      {crowd && [0, 1, 2, 3].map((i) => <Bandsman key={i} at={[-3.4 + i * 0.8, 0, 2.6]} f={f} ph={i * 1.3} horn={i % 2 === 1} />)}
      {/* warm light from the strings onto the crowd */}
      <pointLight position={[0, 4.5, 1.5]} intensity={22} distance={14} decay={1.5} color="#ffc98a" />
      <pointLight position={[5, 4, -2]} intensity={10} distance={10} decay={1.5} color="#ff9ad0" />
    </group>
  );
};

// ---- the bullet, its flash and its path --------------------------------------------------------------

/** a jacketed rifle-type bullet along +y (base at 0, tip at `len`): ogive nose, cannelure groove and rifling marks;
 * `spin` turns it on its axis, the parent group points it */
export const Bullet: React.FC<{ s?: number; spin?: number; glow?: number }> = ({ s = 1, spin = 0, glow = 0 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0)];
    const R = 0.0039, L = 0.031;
    pts.push(new THREE.Vector2(R * 0.92, 0), new THREE.Vector2(R, 0.002), new THREE.Vector2(R, 0.014));
    for (let i = 1; i <= 16; i++) {
      const u = i / 16;
      pts.push(new THREE.Vector2(R * Math.sqrt(1 - u * u * 0.96) * (1 - u * 0.05), 0.014 + (L - 0.014) * u));
    }
    pts.push(new THREE.Vector2(0, L));
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  const copper = mat("bcopper", "#c87a3e", 0.28, 0.95, "#ff8a3a", glow);
  return (
    <group scale={s} rotation-y={spin}>
      <mesh geometry={geo} castShadow material={copper} />
      {/* the cannelure ring and two rifling marks, so the spin reads */}
      <mesh position={[0, 0.009, 0]} rotation-x={Math.PI / 2} material={mat("bgroove", "#7a4520", 0.5, 0.8)}><torusGeometry args={[0.0039, 0.00035, 6, 32]} /></mesh>
      {[0, Math.PI].map((a) => <mesh key={a} position={[Math.cos(a) * 0.00395, 0.0075, Math.sin(a) * 0.00395]} rotation-y={-a} rotation-z={0.25} material={mat("brifle", "#8a5228", 0.4, 0.9)}><boxGeometry args={[0.0004, 0.012, 0.0009]} /></mesh>)}
    </group>
  );
};

/** a speed trail behind a moving point: a tapering glowing ribbon along `dir` (unit, the way it travels) of `len`
 * metres, red when `hot` 1, blue at 0 */
export const Trail: React.FC<{ at: V3; dir: V3; len: number; width?: number; hot?: number; o?: number }> = ({ at, dir, len, width = 0.04, hot = 0, o = 0.9 }) => {
  if (len <= 0.01) return null;
  const n = 10;
  const col = new THREE.Color("#5fb8ff").lerp(new THREE.Color("#ff3b2a"), clamp01(hot));
  const hex = `#${col.getHexString()}`;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 0.5) / n;
        const p: V3 = [at[0] - dir[0] * len * u, at[1] - dir[1] * len * u, at[2] - dir[2] * len * u];
        return <Glow key={i} at={p} s={width * 6 * (1 - u * 0.8)} color={hex} o={o * (1 - u) * 0.9} />;
      })}
    </group>
  );
};

/** a muzzle flash: a star of light that blooms and dies in a few frames (`k` frames since the shot) */
export const MuzzleFlash: React.FC<{ at: V3; k: number; s?: number }> = ({ at, k, s = 1 }) => {
  if (k < 0 || k > 10) return null;
  const a = Math.exp(-k / 2.2);
  return (
    <group>
      <Glow at={at} s={2.6 * s * a} color="#fff1b0" o={1} />
      <Glow at={at} s={5 * s * a} color="#ff9b3a" o={0.6} />
      {k < 4 && <pointLight position={at} intensity={80 * a} distance={12} decay={1.5} color="#ffd08a" />}
    </group>
  );
};

/** a dashed path along points, drawn from its start to `k` 0..1 */
export const DashedPath: React.FC<{ pts: V3[]; k: number; color?: string; r?: number; gap?: number }> = ({ pts, k, color = "#ffe08a", r = 0.05, gap = 2 }) => {
  const n = pts.length;
  const upto = Math.floor(clamp01(k) * n);
  return (
    <group>
      {pts.slice(0, upto).map((p, i) => (i % gap === 0 ? <mesh key={i} position={p} material={basic(color, 0.95)}><sphereGeometry args={[r, 8, 6]} /></mesh> : null))}
      {upto > 0 && upto < n && <Glow at={pts[upto - 1]!} s={r * 10} color={color} o={0.9} />}
    </group>
  );
};

/** points on a ballistic arc from `a` up to the apex height `h` above the higher end and down to `b` */
export function arcPoints(a: V3, b: V3, h: number, n = 60): V3[] {
  const top = Math.max(a[1], b[1]) + h;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    // a parabola through a, the apex and b (apex at the u where it peaks)
    const ya = a[1], yb = b[1];
    const um = 1 / (1 + Math.sqrt((top - yb) / Math.max(0.001, top - ya)));
    const y = u <= um ? top - (top - ya) * Math.pow((um - u) / um, 2) : top - (top - yb) * Math.pow((u - um) / (1 - um), 2);
    return [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u] as V3;
  });
}

/** air arrows: a row of arrows pointing along `dir` at a body, pushing (`push` 0..1 grows and nudges them in) or
 * sliding off a point (`slide`: they split to the sides) */
export const AirArrows: React.FC<{ at: V3; dir: V3; n?: number; k: number; slide?: number; f: number; spread?: number; color?: string; s?: number }> = ({ at, dir, n = 5, k, slide = 0, f, spread = 0.5, color = "#8fd3ff", s = 1 }) => {
  if (k <= 0.01) return null;
  const d = new THREE.Vector3(...dir).normalize();
  const side = new THREE.Vector3(0, 0, 1).cross(d).normalize();
  if (side.lengthSq() < 0.1) side.set(1, 0, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) / Math.max(1, n - 1);
        const flow = ((f * 0.05 + i * 0.27) % 1);
        const back = (1.4 - flow * 0.9) * s;
        const sideOff = off * spread * s + Math.sign(off || 0.001) * slide * flow * 0.6 * s;
        const p = new THREE.Vector3(...at).addScaledVector(d, -back).addScaledVector(side, sideOff);
        const len = 0.35 * s * clamp01(k);
        const o = clamp01(k) * (1 - Math.abs(flow - 0.5) * 1.2);
        return (
          <group key={i} position={p.toArray() as V3} quaternion={quat}>
            <mesh position={[0, len / 2, 0]} material={basic(color, o)}><cylinderGeometry args={[0.012 * s, 0.012 * s, len, 6]} /></mesh>
            <mesh position={[0, len + 0.04 * s, 0]} material={basic(color, o)}><coneGeometry args={[0.04 * s, 0.09 * s, 8]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- the sky above the town -------------------------------------------------------------------------------

/** the town far below at night: a dark ground with clusters of warm window lights and a few street lines, and the
 * wedding's own bright patch at the origin; put it a few hundred metres under the camera */
export const TownBelow: React.FC<{ f: number; r?: number }> = ({ f, r = 400 }) => {
  const tex = useMemo(() => canvasTex("br-town", 1024, 1024, (g) => {
    g.fillStyle = "#0b0e16"; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255,190,110,0.35)"; g.lineWidth = 2;
    for (let i = 0; i < 26; i++) { g.beginPath(); const x = random(`tl${i}`) * 1024; g.moveTo(x, 0); g.lineTo(x + (random(`tm${i}`) - 0.5) * 400, 1024); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.beginPath(); const y = random(`tn${i}`) * 1024; g.moveTo(0, y); g.lineTo(1024, y + (random(`to${i}`) - 0.5) * 300); g.stroke(); }
    for (let i = 0; i < 5000; i++) {
      const cx = random(`tc${i % 70}`) * 1024, cy = random(`td${i % 70}`) * 1024;
      const x = cx + (random(`tx${i}`) - 0.5) * 160, y = cy + (random(`ty${i}`) - 0.5) * 160;
      g.fillStyle = random(`tk${i}`) < 0.8 ? "#ffcf7a" : "#e9f1ff"; g.globalAlpha = 0.4 + random(`ta${i}`) * 0.6;
      g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
    const gr = g.createRadialGradient(512, 512, 0, 512, 512, 60);
    gr.addColorStop(0, "rgba(255,200,120,0.95)"); gr.addColorStop(1, "rgba(255,160,80,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024);
  }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}><planeGeometry args={[r * 2, r * 2]} /><meshBasicMaterial map={tex} toneMapped={false} fog={false} /></mesh>
      <Glow at={[0, 4, 0]} s={30 + 2 * Math.sin(f * 0.2)} color="#ffb066" o={0.5} />
    </group>
  );
};

/** soft night clouds: flat sprites lit from below by the town and from above by the moon */
export const NightClouds: React.FC<{ y: number; f: number; n?: number; spread?: number; seed?: string; o?: number }> = ({ y, f, n = 14, spread = 60, seed = "nc", o = 0.55 }) => {
  const tex = useMemo(() => canvasTex("br-cloud", 256, 256, (g) => {
    for (let i = 0; i < 30; i++) {
      const x = 128 + (random(`cl${i}`) - 0.5) * 140, yy = 128 + (random(`cm${i}`) - 0.5) * 60, r = 30 + random(`cr${i}`) * 50;
      const gr = g.createRadialGradient(x, yy, 0, x, yy, r);
      gr.addColorStop(0, "rgba(200,210,235,0.35)"); gr.addColorStop(1, "rgba(200,210,235,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
  }), []);
  const items = useMemo(() => Array.from({ length: n }, (_, i) => ({
    p: [(random(`${seed}x${i}`) - 0.5) * spread, y + (random(`${seed}y${i}`) - 0.5) * 4, (random(`${seed}z${i}`) - 0.5) * spread] as V3,
    s: 14 + random(`${seed}s${i}`) * 18,
  })), [n, spread, y, seed]);
  return (
    <group>
      {items.map((c, i) => (
        <sprite key={i} position={[c.p[0] + f * 0.01, c.p[1], c.p[2]]} scale={[c.s, c.s * 0.45, 1]}>
          <spriteMaterial map={tex} color="#9fb0d6" transparent opacity={o} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
};

/** a ring of shocked air around a point (the bullet at its stop, or at a hit): `k` 0..1 grows and fades it */
export const AirRing: React.FC<{ at: V3; k: number; r?: number; color?: string; axis?: "x" | "y" | "z" }> = ({ at, k, r = 0.3, color = "#cfe8ff", axis = "y" }) => {
  if (k <= 0.01 || k >= 0.99) return null;
  const rot: [number, number, number] = axis === "y" ? [Math.PI / 2, 0, 0] : axis === "x" ? [0, Math.PI / 2, 0] : [0, 0, 0];
  return <mesh position={at} rotation={rot} scale={0.3 + k * 1.4}><torusGeometry args={[r, 0.008, 6, 48]} /><meshBasicMaterial color={color} transparent opacity={(1 - k) * 0.85} toneMapped={false} depthWrite={false} /></mesh>;
};

// ---- the film studio ---------------------------------------------------------------------------------------

/** a painted backdrop of a baraat at night (flat, the way a set painter does it) */
function backdropTex(): THREE.CanvasTexture {
  return canvasTex("br-backdrop", 1024, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#1b2450"); gr.addColorStop(0.7, "#4a3a6a"); gr.addColorStop(1, "#7a4a4a");
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 9; i++) { g.fillStyle = ["#c9a46a", "#a98f7a", "#b48a6a"][i % 3]!; const h = 140 + random(`bd${i}`) * 80; g.fillRect(i * 118, 512 - h, 110, h); }
    for (let i = 0; i < 120; i++) { g.fillStyle = i % 2 ? "#ffd36b" : "#ff8fb0"; g.beginPath(); g.arc((i / 120) * 1024, 200 + Math.sin(i * 0.4) * 30, 4, 0, TAU); g.fill(); }
    g.fillStyle = "#f2e6c8"; g.beginPath(); g.arc(840, 90, 36, 0, TAU); g.fill();
    g.fillStyle = "#c8202f"; g.fillRect(380, 330, 260, 182);
    g.fillStyle = "#f4d23c"; for (let i = 0; i < 6; i++) g.fillRect(392 + i * 42, 330, 20, 182);
  });
}

/** a clapperboard: a slate with a striped clapper hinged on top; `clap` 0..1 snaps it shut */
export const Clapper: React.FC<{ at: V3; clap: number; yaw?: number }> = ({ at, clap, yaw = 0 }) => {
  const stripes = useMemo(() => canvasTex("br-clapstripe", 256, 32, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f2f2f2" : "#151515"; g.save(); g.translate(i * 32, 0); g.transform(1, 0, -0.6, 1, 0, 0); g.fillRect(0, 0, 32, 32); g.restore(); }
  }), []);
  const slate = useMemo(() => canvasTex("br-slate", 256, 192, (g) => {
    g.fillStyle = "#1c1c1c"; g.fillRect(0, 0, 256, 192);
    g.strokeStyle = "#e8e8e8"; g.lineWidth = 3;
    for (const y of [60, 120]) { g.beginPath(); g.moveTo(10, y); g.lineTo(246, y); g.stroke(); }
    g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 192); g.stroke();
    g.fillStyle = "#e8e8e8"; g.font = "bold 30px Poppins, Arial, sans-serif"; g.fillText("SCENE", 20, 45); g.fillText("TAKE", 20, 100); g.fillText("ROLL", 140, 100);
  }), []);
  const open = (1 - clamp01(clap)) * 0.55;
  return (
    <group position={at} rotation-y={yaw}>
      <mesh castShadow><boxGeometry args={[0.32, 0.24, 0.015]} /><meshStandardMaterial map={slate} roughness={0.7} /></mesh>
      <mesh position={[0, 0.135, 0]}><boxGeometry args={[0.32, 0.03, 0.016]} /><meshStandardMaterial map={stripes} roughness={0.6} /></mesh>
      <group position={[-0.16, 0.15, 0]} rotation-z={open}>
        <mesh position={[0.16, 0.018, 0]}><boxGeometry args={[0.32, 0.03, 0.016]} /><meshStandardMaterial map={stripes} roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

/** a cine camera on a dolly: body, lens, magazine reels and a tripod head on a wheeled base */
export const CineCamera: React.FC<{ at: V3; yaw?: number; f: number }> = ({ at, yaw = 0, f }) => (
  <group position={at} rotation-y={yaw}>
    <RoundedBox args={[0.9, 0.12, 0.7]} radius={0.03} position={[0, 0.25, 0]} castShadow material={mat("dolly", "#3a3d42", 0.5, 0.5)} />
    {[[-0.38, -0.28], [0.38, -0.28], [-0.38, 0.28], [0.38, 0.28]].map(([x, z], i) => <mesh key={i} position={[x!, 0.1, z!]} rotation-x={Math.PI / 2} material={mat("dwheel", "#151515", 0.8)}><torusGeometry args={[0.07, 0.03, 8, 16]} /></mesh>)}
    <mesh position={[0, 0.85, 0]} material={mat("dpost", "#2a2c30", 0.4, 0.7)}><cylinderGeometry args={[0.05, 0.07, 1.1, 10]} /></mesh>
    <RoundedBox args={[0.55, 0.32, 0.26]} radius={0.04} position={[0, 1.55, 0]} castShadow material={mat("cbody", "#202226", 0.45, 0.4)} />
    <mesh position={[0.4, 1.55, 0]} rotation-z={Math.PI / 2} castShadow material={mat("clens", "#111214", 0.3, 0.6)}><cylinderGeometry args={[0.08, 0.1, 0.3, 18]} /></mesh>
    <mesh position={[0.56, 1.55, 0]} rotation-z={Math.PI / 2} material={mat("cglass", "#3a5a8a", 0.05, 0.9)}><cylinderGeometry args={[0.07, 0.07, 0.01, 18]} /></mesh>
    {[-0.12, 0.14].map((x, i) => <group key={x} position={[x, 1.85, 0]} rotation-z={f * 0.05 * (i ? 1 : -1)}><mesh rotation-x={Math.PI / 2} material={mat("creel", "#2b2d31", 0.5, 0.5)}><cylinderGeometry args={[0.15, 0.15, 0.08, 20]} /></mesh></group>)}
    <mesh position={[-0.3, 1.62, 0.14]} material={basic("#ff3030", 0.5 + 0.5 * Math.sin(f * 0.3))}><sphereGeometry args={[0.015, 6, 6]} /></mesh>
  </group>
);

/** a studio lamp on a stand pointing at `aim`; `on` 0..1 */
export const StudioLamp: React.FC<{ at: V3; aim: V3; on: number }> = ({ at, aim, on }) => {
  const dir = new THREE.Vector3(aim[0] - at[0], aim[1] - at[1] - 2.2, aim[2] - at[2]).normalize();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().negate().multiplyScalar(-1));
  return (
    <group position={at}>
      {[0, 1, 2].map((i) => { const a = (i / 3) * TAU; return <mesh key={i} position={[Math.cos(a) * 0.25, 0.5, Math.sin(a) * 0.25]} rotation={[Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45]} material={mat("lstand", "#1e1f22", 0.5, 0.6)}><cylinderGeometry args={[0.015, 0.015, 1.1, 6]} /></mesh>; })}
      <mesh position={[0, 1.6, 0]} material={mat("lpole", "#2a2b2e", 0.4, 0.7)}><cylinderGeometry args={[0.025, 0.025, 1.4, 8]} /></mesh>
      <group position={[0, 2.25, 0]} quaternion={quat}>
        <mesh castShadow material={mat("lhead", "#2b2c30", 0.5, 0.5)}><cylinderGeometry args={[0.2, 0.26, 0.4, 18, 1, true]} /></mesh>
        <mesh position={[0, -0.21, 0]} material={on > 0.05 ? basic("#fff4d8", 1) : mat("lglass", "#555", 0.2)}><circleGeometry args={[0.25, 20]} /></mesh>
      </group>
      {on > 0.05 && <Glow at={[dir.x * 0.3, 2.25 + dir.y * 0.3, dir.z * 0.3]} s={2.4 * on} color="#fff0d0" o={0.7} />}
      {on > 0.05 && <spotLight position={[0, 2.25, 0]} target-position={[aim[0] - at[0], aim[1] - at[1], aim[2] - at[2]]} angle={0.6} penumbra={0.6} intensity={60 * on} distance={14} decay={1.4} color="#fff0d8" castShadow />}
    </group>
  );
};

/** the studio: a dark floor, the painted backdrop on a flat, the camera, two lamps, a crew member in a cap; a
 * fishing line from a rig above lowers a pebble (`lower` 0..1) that taps the cap and bounces (`bounce` frames) */
/** `pebble`: the prop pebble's radius in metres (0.05 real size; a close shot may draw it bigger so it reads) */
export const FilmStudio: React.FC<{ f: number; lamps: number; lower: number; bounce: number; shrug: number; pebble?: number }> = ({ f, lamps, lower, bounce, shrug, pebble = 0.05 }) => {
  const bd = backdropTex();
  const crew: V3 = [0.2, 0, 0.6];
  const capTop: V3 = [crew[0], 1.83, crew[2]];
  const b = bounce < 0 ? 0 : Math.abs(Math.sin(bounce * 0.3)) * Math.exp(-bounce / 14) * 0.35;
  const pebY = capTop[1] + pebble + (1 - clamp01(lower)) * 1.6 + b;
  const pebX = capTop[0] + (bounce > 0 ? Math.min(0.25, bounce * 0.012) : 0);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("sfloor", "#26231f", 0.85)}><planeGeometry args={[30, 20]} /></mesh>
      <mesh position={[0, 3, -3.2]} material={new THREE.MeshStandardMaterial({ map: bd, roughness: 0.95 })}><planeGeometry args={[12, 6]} /></mesh>
      <mesh position={[0, 3, -3.3]} material={mat("flatback", "#6b5a44", 0.9)}><BevelGeometry args={[12.2, 6.2, 0.1]} /></mesh>
      {/* the rig bar above, with the fishing line and the pebble */}
      <mesh position={[0, 4.4, 0.4]} rotation-z={Math.PI / 2} material={mat("rig", "#1d1e21", 0.4, 0.7)}><cylinderGeometry args={[0.04, 0.04, 8, 8]} /></mesh>
      <mesh position={[pebX, (4.4 + pebY) / 2, crew[2]]} material={basic("#dfe6ee", 0.6)}><cylinderGeometry args={[0.003, 0.003, Math.max(0.01, 4.4 - pebY), 4]} /></mesh>
      <mesh position={[pebX, pebY, crew[2]]} castShadow material={mat("pebble", "#8c8579", 0.9)} scale={[1, 0.75, 0.9]}><dodecahedronGeometry args={[pebble, 1]} /></mesh>
      <CineCamera at={[2.4, 0, 2.2]} yaw={Math.PI * 0.8} f={f} />
      <StudioLamp at={[-2.6, 0, 1.6]} aim={[0, 1.4, 0]} on={lamps} />
      <StudioLamp at={[2.8, 0, -0.6]} aim={[0, 1.6, 0]} on={lamps} />
      <Person feet={crew} yaw={Math.PI / 2} shirt="#3b5f8a" lean={0.02}
        hands={[[crew[0] - 0.3, 1.0 + shrug * 0.35, crew[2] - 0.3], [crew[0] - 0.3, 1.0 + shrug * 0.35, crew[2] + 0.3]]} />
      {/* the cap */}
      <group position={[crew[0], 1.77, crew[2]]} rotation-z={b * 0.3}>
        <mesh material={mat("cap", "#c0392b", 0.8)}><sphereGeometry args={[0.13, 18, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0.13, 0.0, 0]} rotation-z={-0.1} material={mat("cap", "#c0392b", 0.8)}><cylinderGeometry args={[0.1, 0.1, 0.012, 16, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
      </group>
      <ambientLight intensity={0.25 + 0.4 * lamps} color="#ffe8cc" />
    </group>
  );
};

// ---- the rooftop -----------------------------------------------------------------------------------------

/** a speed board: an LED panel whose `text` (a figure from props) and `unit` light on `k` */
function boardTex(text: string, unit: string, k: number): THREE.CanvasTexture {
  k = q(k, 8);
  return canvasTex(`br-board-${text}-${unit}-${k}`, 512, 320, (g) => {
    g.fillStyle = "#0b0d10"; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#3a3f46"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 310);
    if (k <= 0) return;
    g.globalAlpha = k;
    g.fillStyle = "#ff3b2a"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, text, 440, 170, 60);
    g.shadowColor = "#ff3b2a"; g.shadowBlur = 24;
    g.fillText(text, 256, 140);
    g.shadowBlur = 0; g.fillStyle = "#ffb3a8";
    fitFont(g, unit, 460, 46, 24);
    g.fillText(unit, 256, 270);
  });
}

export const ROOF = { y: 0, tank: [1.2, 0, -1.0] as V3, post: [-1.6, 0, -0.8] as V3, board: [-1.6, 3.0, -0.65] as V3, tankTop: [1.2, 1.45, -1.0] as V3 };

/** a family's flat rooftop: the slab and parapet, a charpai with a folded quilt, a tulsi pot, a black water tank whose
 * lid takes a hole on `hit` (frames since the strike; dust and a ring), a dish antenna, a lamp post carrying a speed
 * board (`text`, `unit` from props; `board` 0..1 lights it); the town and the wedding's glow beyond */
export const Rooftop: React.FC<{ f: number; text: string; unit: string; board: number; hit: number }> = ({ f, text, unit, board, hit }) => {
  const bt = boardTex(text, unit, board);
  const h = hit >= 0;
  const dust = h ? clamp01(hit / 24) : 0;
  return (
    <group>
      <mesh position={[0, -0.15, 0]} receiveShadow material={mat("roof", "#9c958a", 0.92)}><BevelGeometry args={[9, 0.3, 7]} /></mesh>
      {[[0, -3.4, 9, 0.2], [-4.4, 0, 0.2, 7], [4.4, 0, 0.2, 7]].map(([x, z, w, d], i) => <mesh key={i} position={[x!, 0.45, z!]} castShadow receiveShadow material={mat("parapet", "#c9bfae", 0.9)}><BevelGeometry args={[w!, 0.9, d!]} /></mesh>)}
      {/* charpai */}
      <group position={[-1.0, 0, 1.2]} rotation-y={0.2}>
        {[[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]].map(([x, z], i) => <mesh key={i} position={[x!, 0.22, z!]} castShadow material={mat("cwood", "#6b4423", 0.7)}><cylinderGeometry args={[0.04, 0.05, 0.44, 8]} /></mesh>)}
        <mesh position={[0, 0.44, 0]} castShadow material={mat("cweave", "#d8c39a", 0.95)}><BevelGeometry args={[1.8, 0.05, 0.9]} /></mesh>
        <RoundedBox args={[0.6, 0.14, 0.7]} radius={0.06} position={[0.5, 0.53, 0]} castShadow material={mat("quilt", "#b0344f", 0.95)} />
      </group>
      {/* tulsi pot */}
      <group position={[2.8, 0, 1.6]}>
        <mesh position={[0, 0.35, 0]} castShadow material={mat("tpot", "#b5643a", 0.8)}><cylinderGeometry args={[0.25, 0.2, 0.7, 16]} /></mesh>
        {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.7) * 0.1, 0.8 + (i % 5) * 0.08, Math.sin(i * 1.7) * 0.1]} rotation-z={Math.sin(f * 0.05 + i) * 0.1} material={mat("tleaf", "#3f7a35", 0.8)}><sphereGeometry args={[0.07, 6, 5]} /></mesh>)}
      </group>
      {/* the water tank */}
      <group position={ROOF.tank}>
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow material={mat("tank", "#1c1d1f", 0.55)}><cylinderGeometry args={[0.65, 0.7, 1.4, 32]} /></mesh>
        {[0.3, 0.7, 1.1].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mat("tankrib", "#151617", 0.5)}><torusGeometry args={[0.69, 0.02, 6, 40]} /></mesh>)}
        <mesh position={[0, 1.44, 0]} castShadow material={mat("lid", "#232427", 0.5)}><cylinderGeometry args={[0.28, 0.3, 0.08, 24]} /></mesh>
        {h && <mesh position={[0.05, 1.49, 0.04]} rotation-x={-Math.PI / 2} material={basic("#050505", 1)}><circleGeometry args={[0.03, 12]} /></mesh>}
        {h && Array.from({ length: 6 }, (_, i) => { const a = i * 1.05; return <mesh key={i} position={[0.05 + Math.cos(a) * 0.045, 1.491, 0.04 + Math.sin(a) * 0.045]} rotation={[-Math.PI / 2, 0, a]} material={basic("#6a6a6a", 0.9)}><planeGeometry args={[0.05, 0.006]} /></mesh>; })}
      </group>
      {h && hit < 30 && <AirRing at={ROOF.tankTop} k={dust} r={0.25} color="#e8dcc8" />}
      {h && hit < 36 && Array.from({ length: 10 }, (_, i) => {
        const a = random(`rd${i}`) * TAU, sp = 0.6 + random(`rs${i}`);
        const t = hit / 30;
        return <mesh key={i} position={[ROOF.tankTop[0] + Math.cos(a) * sp * t * 0.6, ROOF.tankTop[1] + 0.1 + sp * t * 0.5 - t * t * 0.4, ROOF.tankTop[2] + Math.sin(a) * sp * t * 0.6]} material={basic("#b9ad98", 1 - t)}><sphereGeometry args={[0.02, 5, 4]} /></mesh>;
      })}
      {/* dish antenna */}
      <group position={[3.4, 0, -2.6]}>
        <mesh position={[0, 0.6, 0]} material={mat("dpole", "#8a8d90", 0.4, 0.7)}><cylinderGeometry args={[0.03, 0.03, 1.2, 8]} /></mesh>
        <mesh position={[0, 1.25, 0.08]} rotation-x={-0.9} material={mat("dish", "#d9dadc", 0.4, 0.2)}><sphereGeometry args={[0.38, 24, 10, 0, TAU, 0, 0.6]} /></mesh>
      </group>
      {/* the lamp post with the speed board */}
      <group position={ROOF.post}>
        <mesh position={[0, 1.8, 0]} castShadow material={mat("rpost", "#4a4e53", 0.5, 0.6)}><cylinderGeometry args={[0.05, 0.06, 3.6, 10]} /></mesh>
        <mesh position={[0, 3.75, 0.25]} material={mat("rhead", "#2f3236", 0.5, 0.5)}><BevelGeometry args={[0.3, 0.1, 0.5]} /></mesh>
        <pointLight position={[0, 3.6, 0.4]} intensity={10} distance={8} decay={1.5} color="#ffd9a0" />
        <Glow at={[0, 3.65, 0.45]} s={1.2} color="#ffd9a0" o={0.6} />
      </group>
      <group position={ROOF.board}>
        <mesh castShadow material={mat("bframe", "#222428", 0.5, 0.5)}><BevelGeometry args={[1.34, 0.86, 0.08]} /></mesh>
        <mesh position={[0, 0, 0.045]}><planeGeometry args={[1.26, 0.79]} /><meshBasicMaterial map={bt} toneMapped={false} /></mesh>
        {board > 0.1 && <pointLight position={[0, 0, 0.5]} intensity={4 * board} distance={3} color="#ff4a30" />}
      </group>
    </group>
  );
};

// ---- Puerto Rico on New Year's night -------------------------------------------------------------------

/** a firework burst at `at` that blooms on `k` frames since its launch (0..60) */
export const Firework: React.FC<{ at: V3; k: number; color: string; seed: string; s?: number }> = ({ at, k, color, seed, s = 1 }) => {
  if (k < 0 || k > 60) return null;
  const rise = clamp01(k / 14);
  if (k < 14) return <Glow at={[at[0], at[1] - (1 - rise) * 8 * s, at[2]]} s={0.5 * s} color="#fff2c8" o={0.9} />;
  const t = (k - 14) / 46;
  const r = (1 - Math.pow(1 - t, 2)) * 4 * s;
  return (
    <group>
      {Array.from({ length: 28 }, (_, i) => {
        const a = random(`${seed}a${i}`) * TAU, e = (random(`${seed}e${i}`) - 0.5) * Math.PI;
        const p: V3 = [at[0] + Math.cos(a) * Math.cos(e) * r, at[1] + Math.sin(e) * r - t * t * 1.5 * s, at[2] + Math.sin(a) * Math.cos(e) * r];
        return <Glow key={i} at={p} s={0.6 * s * (1 - t * 0.6)} color={color} o={1 - t} />;
      })}
      {k < 22 && <pointLight position={at} intensity={40 * (1 - t)} distance={30} decay={1.5} color={color} />}
    </group>
  );
};

/** a palm tree: a curved trunk and a crown of drooping fronds that sway */
const Palm: React.FC<{ at: V3; h?: number; f: number; seed: string }> = ({ at, h = 6, f, seed }) => {
  const trunk = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, h * 0.5, 0), new THREE.Vector3(0.8, h, 0)]), 20, 0.14, 8, false), [h]);
  const lean = Math.sin(f * 0.04 + random(seed) * 5) * 0.06;
  return (
    <group position={at} rotation-y={random(`${seed}y`) * TAU}>
      <mesh geometry={trunk} castShadow material={mat("palmt", "#6a5440", 0.9)} />
      <group position={[0.8, h, 0]} rotation-z={lean}>
        {Array.from({ length: 9 }, (_, i) => (
          <group key={i} rotation-y={(i / 9) * TAU}>
            <mesh position={[1.1, -0.35, 0]} rotation-z={-0.5} castShadow material={mat("palml", "#2f6b3a", 0.85)}><boxGeometry args={[2.2, 0.03, 0.45]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

/** a hospital board: a lit sign whose `text` (a figure from props) and `label` paint on with `k` */
function hospTex(text: string, label: string, k: number): THREE.CanvasTexture {
  k = q(k, 8);
  return canvasTex(`br-hosp-${text}-${label}-${k}`, 640, 400, (g) => {
    g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#c62828"; g.fillRect(0, 0, 640, 90);
    g.fillStyle = "#ffffff"; g.fillRect(40, 30, 50, 14); g.fillRect(58, 12, 14, 50);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#ffffff"; fitFont(g, label, 480, 46, 24); g.fillText(label, 360, 46);
    if (k <= 0) return;
    g.globalAlpha = k;
    g.fillStyle = "#c62828"; fitFont(g, text, 560, 220, 60); g.fillText(text, 320, 250);
  });
}

export const PR = { hosp: [6, 0, -4] as V3, board: [6, 4.6, -2.45] as V3, amb: [3.4, 0, -0.6] as V3 };

/** the street: two rows of colourful two-storey houses with balconies, palms, a crowd that cheers on `cheer`, an
 * ambulance that pulls up on `amb` 0..1 with a turning beacon, a hospital front with a board (`text`, `label`
 * props; `board` 0..1) */
export const NewYearStreet: React.FC<{ f: number; cheer: number; amb: number; text: string; label: string; board: number }> = ({ f, cheer, amb, text, label, board }) => {
  const cols = ["#f2a7c3", "#7fd3c8", "#f6d36b", "#9fc3f2", "#f08a5d", "#b7e07a", "#c9a0f0"];
  const crowd = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    at: [-4 + (i % 6) * 1.1 + random(`pc${i}`) * 0.4, 0, 1.2 + Math.floor(i / 6) * 1.1 + random(`pz${i}`) * 0.3] as V3,
    ph: random(`pp${i}`) * TAU, shirt: cols[(i * 3) % cols.length]!, yaw: Math.PI * 0.5 + (random(`py${i}`) - 0.5),
  })), []);
  const ht = hospTex(text, label, board);
  const ambX = PR.amb[0] - (1 - clamp01(amb)) * 14;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("prroad", "#5a5650", 0.85)}><planeGeometry args={[60, 16]} /></mesh>
      {cols.map((c, i) => (
        <group key={i} position={[-16 + i * 4.6, 0, -6]}>
          <mesh position={[0, 3.2, 0]} castShadow receiveShadow material={mat(`prh${c}`, c, 0.9)}><BevelGeometry args={[4.4, 6.4, 3]} /></mesh>
          <mesh position={[0, 3.4, 1.7]} material={mat("balc", "#f5f5f0", 0.6)}><BevelGeometry args={[3.0, 0.12, 0.6]} /></mesh>
          {[-1, 0, 1].map((x) => <mesh key={x} position={[x * 1.2, 4.6, 1.51]} material={basic(random(`prw${i}${x}`) < 0.6 ? "#ffd58a" : "#2b2f36", 0.9)}><planeGeometry args={[0.7, 1.0]} /></mesh>)}
          <mesh position={[0.6, 1.1, 1.51]} material={mat("prdoor", "#6b4a32", 0.7)}><planeGeometry args={[1, 2.2]} /></mesh>
        </group>
      ))}
      {/* the hospital front, white with a red stripe */}
      <group position={PR.hosp}>
        <mesh position={[0, 3.5, 0]} castShadow receiveShadow material={mat("hosp", "#eef0f2", 0.8)}><BevelGeometry args={[7, 7, 3]} /></mesh>
        <mesh position={[0, 1.4, 1.52]} material={basic("#bfe3ff", 0.8)}><planeGeometry args={[2.4, 2.6]} /></mesh>
        <mesh position={[0, 6.4, 1.52]} material={mat("hstripe", "#c62828", 0.6)}><planeGeometry args={[7, 0.5]} /></mesh>
      </group>
      <group position={PR.board}>
        <mesh material={mat("hbframe", "#3a3d42", 0.5, 0.5)}><BevelGeometry args={[2.7, 1.75, 0.1]} /></mesh>
        <mesh position={[0, 0, 0.055]}><planeGeometry args={[2.6, 1.65]} /><meshBasicMaterial map={ht} toneMapped={false} /></mesh>
      </group>
      {[-12, -6, 0, 11].map((x, i) => <Palm key={x} at={[x, 0, -3.6 + (i % 2) * 0.4]} h={5.5 + (i % 3)} f={f} seed={`palm${i}`} />)}
      {crowd.map((d, i) => <Dancer key={i} at={d.at} f={f} ph={d.ph} shirt={d.shirt} yaw={d.yaw} dance={0.3 + 0.7 * cheer} />)}
      {/* the ambulance */}
      <group position={[ambX, 0, PR.amb[2]]}>
        <RoundedBox args={[3.6, 1.8, 1.8]} radius={0.15} position={[0, 1.35, 0]} castShadow material={mat("amb", "#f5f6f7", 0.5, 0.1)} />
        <RoundedBox args={[1.1, 1.1, 1.75]} radius={0.12} position={[2.2, 1.0, 0]} castShadow material={mat("amb", "#f5f6f7", 0.5, 0.1)} />
        <mesh position={[2.5, 1.25, 0.88]} material={mat("ambw", "#2a3440", 0.1, 0.5)}><planeGeometry args={[0.6, 0.5]} /></mesh>
        <mesh position={[0, 1.4, 0.91]} material={mat("ambs", "#d32f2f", 0.6)}><planeGeometry args={[3.4, 0.25]} /></mesh>
        {[-1.2, 1.9].map((x) => <mesh key={x} position={[x, 0.38, 0.85]} rotation-x={Math.PI / 2} material={mat("ambt", "#141414", 0.8)}><cylinderGeometry args={[0.36, 0.36, 0.25, 18]} /></mesh>)}
        <mesh position={[1.6, 2.35, 0]} material={basic(Math.sin(f * 0.5) > 0 ? "#ff2a2a" : "#2a6bff", 1)}><boxGeometry args={[0.5, 0.18, 0.4]} /></mesh>
        <Glow at={[1.6, 2.4, 0]} s={2.4} color={Math.sin(f * 0.5) > 0 ? "#ff2a2a" : "#2a6bff"} o={0.85} />
        <pointLight position={[1.6, 2.6, 0.6]} intensity={14} distance={9} color={Math.sin(f * 0.5) > 0 ? "#ff3030" : "#3060ff"} />
      </group>
      <pointLight position={[0, 5, 3]} intensity={14} distance={18} decay={1.5} color="#ffcf9a" />
    </group>
  );
};

// ---- the duty room ---------------------------------------------------------------------------------------

/** a notice card: a pinned sheet that flips from blank to its `text` (a figure from props) with an icon: "cell"
 * (bars) or "note" (a banknote); `flip` 0..1 */
function cardTex(text: string, label: string, icon: "cell" | "note"): THREE.CanvasTexture {
  return canvasTex(`br-card-${text}-${label}-${icon}`, 512, 640, (g) => {
    g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "#c9b98f"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 632);
    if (icon === "cell") {
      g.strokeStyle = "#3a3f46"; g.lineWidth = 14; g.strokeRect(156, 60, 200, 180);
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(186 + i * 35, 60); g.lineTo(186 + i * 35, 240); g.stroke(); }
    } else {
      g.fillStyle = "#8fbf7f"; g.fillRect(126, 90, 260, 130); g.strokeStyle = "#4f7a45"; g.lineWidth = 6; g.strokeRect(126, 90, 260, 130);
      g.beginPath(); g.arc(256, 155, 40, 0, TAU); g.stroke();
    }
    g.fillStyle = "#b3122c"; g.textAlign = "center"; g.textBaseline = "middle";
    fitFont(g, text, 460, 150, 50); g.fillText(text, 256, 390);
    g.fillStyle = "#2f3b52"; fitFont(g, label, 460, 56, 26); g.fillText(label, 256, 540);
  });
}
function bookTex(stamp: number): THREE.CanvasTexture {
  stamp = q(stamp, 4);
  return canvasTex(`br-book-${stamp}`, 640, 400, (g) => {
    g.fillStyle = "#f3ecd9"; g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#e4dbc3"; g.fillRect(316, 0, 8, 400);
    g.fillStyle = "#2f3b52"; g.font = "bold 34px Poppins, Arial, sans-serif"; g.textAlign = "center";
    g.fillText("THE ARMS ACT", 160, 60);
    g.font = "26px Poppins, Arial, sans-serif"; g.fillText("Section 25", 160, 104);
    g.fillStyle = "#8a8170";
    for (let i = 0; i < 9; i++) { g.fillRect(30, 140 + i * 26, 250 - (i % 3) * 30, 6); g.fillRect(350, 40 + i * 36, 260 - (i % 4) * 25, 6); }
    if (stamp > 0) {
      g.save(); g.globalAlpha = stamp; g.translate(470, 280); g.rotate(-0.2);
      g.strokeStyle = "#c62828"; g.lineWidth = 8; g.strokeRect(-120, -48, 240, 96);
      g.fillStyle = "#c62828"; g.font = "bold 40px Poppins, Arial, sans-serif"; g.textBaseline = "middle"; g.fillText("OFFENCE", 0, 2);
      g.restore();
    }
  });
}

export const DUTY = { book: [0, 0.82, 0.2] as V3, board: [0, 2.3, -1.9] as V3, card1: [-0.75, 2.3, -1.84] as V3, card2: [0.75, 2.3, -1.84] as V3 };

/** the duty room: walls, a wooden desk with the open Arms Act (`stamped` 0..1 prints the mark), a rubber stamp that
 * slams on `stamp` frames since its word, a ceiling fan, a tube light, a cork notice board with two cards that flip
 * (`flip1`, `flip2` 0..1) to `text1`/`text2` with their labels (props); `bump` (frames since a word) springs the board */
export const DutyRoom: React.FC<{ f: number; bump?: number; stamp: number; stamped: number; flip1: number; flip2: number; text1: string; label1: string; text2: string; label2: string }> = ({
  f, bump = -1, stamp, stamped, flip1, flip2, text1, label1, text2, label2,
}) => {
  const bs = bump < 0 ? 1 : 1 + 0.06 * Math.exp(-bump / 7) * Math.sin(bump * 0.55);
  const bt = bookTex(stamped);
  const c1 = cardTex(text1, label1, "cell");
  const c2 = cardTex(text2, label2, "note");
  const stampY = stamp < 0 ? 0.35 : stamp < 4 ? 0.35 - (stamp / 4) * 0.3 : stamp < 10 ? 0.05 : 0.05 + clamp01((stamp - 10) / 10) * 0.3;
  const card = (at: V3, flip: number, tex: THREE.CanvasTexture) => (
    <group position={at} rotation-y={Math.PI * (1 - clamp01(flip))}>
      <mesh position={[0, 0, 0.002]}><planeGeometry args={[1.1, 1.38]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 0, -0.002]} rotation-y={Math.PI}><planeGeometry args={[1.1, 1.38]} /><meshStandardMaterial color="#efe6cc" roughness={0.9} /></mesh>
      <mesh position={[0, 0.62, 0.02]} material={mat("pin", "#d32f2f", 0.4)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat("dfloor", "#8a7f6c", 0.9)}><planeGeometry args={[12, 10]} /></mesh>
      <mesh position={[0, 2.5, -2]} receiveShadow material={mat("dwall", "#cfd8c4", 0.95)}><planeGeometry args={[12, 5]} /></mesh>
      <mesh position={[0, 0.6, -1.99]} material={mat("dado", "#6f8f7a", 0.9)}><planeGeometry args={[12, 1.2]} /></mesh>
      <mesh position={[-4, 2.5, 1]} rotation-y={Math.PI / 2} material={mat("dwall2", "#c7d0bd", 0.95)}><planeGeometry args={[8, 5]} /></mesh>
      {/* desk */}
      <mesh position={[0, 0.74, 0.2]} castShadow receiveShadow material={mat("desk", "#6b4423", 0.6)}><BevelGeometry args={[2.6, 0.08, 1.2]} /></mesh>
      {[[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.7], [1.2, 0.7]].map(([x, z], i) => <mesh key={i} position={[x!, 0.37, z!]} castShadow material={mat("desk", "#6b4423", 0.6)}><BevelGeometry args={[0.08, 0.74, 0.08]} /></mesh>)}
      {/* the book, open */}
      <group position={DUTY.book}>
        <mesh position={[0, 0.0, 0]} castShadow material={mat("bcover", "#5a2a2a", 0.7)}><BevelGeometry args={[0.98, 0.03, 0.62]} /></mesh>
        <mesh position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.94, 0.58]} /><meshStandardMaterial map={bt} roughness={0.9} /></mesh>
      </group>
      {/* the rubber stamp */}
      <group position={[0.3, 0.82 + stampY, 0.25]}>
        <mesh position={[0, 0.02, 0]} castShadow material={mat("srub", "#3a1a1a", 0.8)}><BevelGeometry args={[0.14, 0.03, 0.08]} /></mesh>
        <mesh position={[0, 0.05, 0]} material={mat("sbase", "#6b4423", 0.6)}><BevelGeometry args={[0.15, 0.04, 0.09]} /></mesh>
        <mesh position={[0, 0.15, 0]} castShadow material={mat("shandle", "#3b2416", 0.5)}><cylinderGeometry args={[0.025, 0.03, 0.16, 10]} /></mesh>
        <mesh position={[0, 0.25, 0]} castShadow material={mat("sknob", "#3b2416", 0.5)}><sphereGeometry args={[0.045, 12, 10]} /></mesh>
      </group>
      {stamp >= 3 && stamp < 18 && <AirRing at={[0.3, 0.86, 0.25]} k={(stamp - 3) / 15} r={0.12} color="#ffd9c0" />}
      {/* the inkpad, a lathi in the corner, a file stack */}
      <mesh position={[0.75, 0.8, 0.35]} material={mat("pad", "#2d2f6a", 0.6)}><BevelGeometry args={[0.2, 0.03, 0.14]} /></mesh>
      <mesh position={[-0.9, 0.86, 0.1]} castShadow material={mat("files", "#d8c79c", 0.9)}><BevelGeometry args={[0.4, 0.18, 0.3]} /></mesh>
      <mesh position={[-3.6, 0.9, -1.6]} rotation-z={0.15} material={mat("lathi", "#7a5530", 0.6)}><cylinderGeometry args={[0.025, 0.025, 1.8, 8]} /></mesh>
      {/* the notice board */}
      <group position={DUTY.board} scale={bs}><group position={[-DUTY.board[0], -DUTY.board[1], -DUTY.board[2]]}>
        <mesh position={DUTY.board} material={mat("cork", "#b98d5a", 0.95)}><BevelGeometry args={[3.0, 1.9, 0.06]} /></mesh>
        {card(DUTY.card1, flip1, c1)}
        {card(DUTY.card2, flip2, c2)}
      </group></group>
      {/* ceiling fan */}
      <group position={[0, 4.2, 0.6]}>
        <mesh position={[0, 0.3, 0]} material={mat("frod", "#e8e4da", 0.5)}><cylinderGeometry args={[0.02, 0.02, 0.6, 6]} /></mesh>
        <mesh material={mat("fhub", "#e8e4da", 0.5)}><cylinderGeometry args={[0.12, 0.12, 0.1, 16]} /></mesh>
        <group rotation-y={f * 0.35}>
          {[0, 1, 2].map((i) => <mesh key={i} rotation-y={(i / 3) * TAU} position={[Math.cos((i / 3) * TAU) * 0.5, 0, -Math.sin((i / 3) * TAU) * 0.5]} material={mat("fblade", "#e8e4da", 0.5)}><boxGeometry args={[0.9, 0.015, 0.14]} /></mesh>)}
        </group>
      </group>
      {/* tube light */}
      <mesh position={[0, 3.9, -1.95]} material={basic("#f4fbff", 1)}><boxGeometry args={[1.2, 0.05, 0.05]} /></mesh>
      <pointLight position={[0, 3.6, -1.2]} intensity={18} distance={10} decay={1.4} color="#eef6ff" />
      <pointLight position={[1.5, 2.2, 2]} intensity={6} distance={8} decay={1.5} color="#ffd9a8" />
    </group>
  );
};

export default {};
