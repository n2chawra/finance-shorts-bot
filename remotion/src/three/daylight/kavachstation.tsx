// The wayside station of a Kavach section (first made for v-20261226-71), in metres. Built from photos of small Indian
// Railways stations (Commons Category:Railway_stations_in_India) and the PIB Kavach backgrounder: a single-storey
// station building in ochre with a maroon dado, a Mangalore-tile gable roof and a lean-to verandah on turned columns,
// arched windows with iron grilles, the ticket window, benches and a wall clock; a low platform with coping stones and
// a yellow line, a ramp at its end; the yellow name board on two legs; a separate flat-roofed equipment room (the
// Stationary Kavach room) with a steel louvred door, split-AC outdoor units, a rain pipe, an earthing strip and a cable
// entry, whose near wall can turn see-through to show the racks of station Kavach units (modules, glass doors, LEDs),
// the battery bank, the overhead cable ladder and a fire extinguisher; and the tall four-legged galvanised lattice UHF
// tower in its fenced compound: angle-section legs on concrete pedestals with base plates and anchor bolts, X bracing,
// a caged ladder with rest platforms, a railed top platform, a mast with two fibreglass UHF antennas on side arms, a
// lightning finial and a red aviation light; the feeder cables run down a leg and along a cable tray into the room.
// A street lamp on the platform, a broad-gauge track along its edge.
//
// Coordinates: x along the track, y up (ground y = 0), z toward the track (the track at KS.trackZ, the platform edge at
// KS.edgeZ). One unit = one metre. Pure functions of their props and the frame (no clocks, no Math.random); no figure
// or label is typed here: the name board shows the `name` prop.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BevelGeometry } from "../Bevel";
import { glowTexture, useFontReady } from "../core";
import { finish, type Finish } from "../materials";
import { brickMap, concreteMap, dirtMap, galvanised } from "./materials";
import type { V3 } from "./stage";
import { Rails } from "./vandebharat";

const UPV = new THREE.Vector3(0, 1, 0);

/** a bevelled box mesh (casts and receives shadows) */
const BevelBox: React.FC<{ args: V3; radius?: number; position?: V3; rotation?: V3; "rotation-x"?: number; material: THREE.Material }> = ({ args, radius, position, rotation, material, ...rest }) => (
  <mesh position={position} rotation={rotation ?? [rest["rotation-x"] ?? 0, 0, 0]} material={material} castShadow receiveShadow>
    <BevelGeometry args={args} radius={radius} />
  </mesh>
);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = Math.PI * 2;

// ---- the numbers ------------------------------------------------------------------------------------------------------

/** the layout (metres) */
export const KS = {
  /** the platform: from x0 to x1, its top, its back and its edge (toward the track) */
  px0: -15, px1: 11, top: 0.66, backZ: -5.2, edgeZ: 4.1,
  /** the track's centre line */
  trackZ: 5.85,
  /** the station building (on the platform) and its verandah */
  bx0: -11.4, bx1: 0.4, bz0: -3.6, bz1: 0.2, wallH: 3.3, verZ: 3.0,
  /** the Kavach room (on the platform) */
  rx0: 2.6, rx1: 8.6, rz0: -4.5, rz1: -0.5, roomH: 3.1, wall: 0.23,
  /** the tower's centre at ground level, its height to the top platform, and the mast top */
  tower: [15.6, 0, -2.0] as V3,
  towerH: 22, sectionTop: 25.6, mastTop: 28.4,
  /** the fenced compound */
  fx0: 12.9, fx1: 18.3, fz0: -4.7, fz1: 0.7,
};

const TB = 1.62; // tower half-width at the base (between leg centres)
const TT = 0.46; // half-width at and above the top platform
/** the tower's half-width at height y */
export const towerHalf = (y: number) => (y >= KS.towerH ? TT : lerp(TB, TT, y / KS.towerH));
/** the tower's levels (panel joints) */
const LEVELS = [0.55, 3.4, 6.2, 8.9, 11.5, 13.9, 16.2, 18.3, 20.2, 22, 23.8, 25.6];
/** the two UHF antennas (tower-local), each a vertical fibreglass radome on a side arm */
const ANT_ARM = 1.05, ANT_Y0 = 23.4, ANT_LEN = 3.3;
export const ANTENNAS: V3[] = [[-ANT_ARM, ANT_Y0 + ANT_LEN / 2, 0.15], [ANT_ARM, ANT_Y0 + ANT_LEN / 2, -0.15]];
/** the antennas' top centre in station coordinates: where the radio rings start */
export const ANTENNA_TOP: V3 = [KS.tower[0], ANT_Y0 + ANT_LEN, KS.tower[2]];
/** the aviation light (station coordinates) */
export const BEACON: V3 = [KS.tower[0], KS.mastTop + 0.25, KS.tower[2]];
/** the middle of the Kavach room's racks (station coordinates): where a close-up looks */
export const RACKS_AT: V3 = [(KS.rx0 + KS.rx1) / 2 - 0.6, KS.top + 1.1, KS.rz0 + 0.8];

// ---- textures ---------------------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true): THREE.CanvasTexture {
  const k = `${key}|${repeat?.join("x") ?? ""}`;
  const hit = texCache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(...repeat);
  texCache.set(k, t);
  return t;
}
const rr = (seed: string, i: number) => random(`${seed}:${i}`);

/** lime plaster in a colour, weathered: soft clouds, rain streaks from the top, a dirty band at the foot */
function plasterTex(color: string, seed: string, repeat: [number, number] = [1, 1]) {
  return canvasTex(`plaster${color}${seed}`, 1024, 512, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.015 + rr(seed, i) * 0.025;
      g.fillStyle = rr(seed, i + 99) > 0.5 ? "#000" : "#fff";
      g.beginPath(); g.ellipse(rr(seed, i + 7) * 1024, rr(seed, i + 13) * 512, 40 + rr(seed, i + 3) * 140, 20 + rr(seed, i + 5) * 70, 0, 0, TAU); g.fill();
    }
    for (let i = 0; i < 6000; i++) {
      g.globalAlpha = 0.12; g.fillStyle = rr(seed, i * 3) > 0.5 ? "#3a3026" : "#fffaf0";
      g.fillRect(rr(seed, i * 3 + 1) * 1024, rr(seed, i * 3 + 2) * 512, 1.5, 1.5);
    }
    for (let i = 0; i < 46; i++) {
      const x = rr(seed, 500 + i) * 1024, len = 60 + rr(seed, 600 + i) * 260;
      const grd = g.createLinearGradient(0, 0, 0, len);
      grd.addColorStop(0, "rgba(60,48,36,0.32)"); grd.addColorStop(1, "rgba(60,48,36,0)");
      g.globalAlpha = 1; g.fillStyle = grd; g.fillRect(x, 0, 2 + rr(seed, 700 + i) * 7, len);
    }
    const foot = g.createLinearGradient(0, 512, 0, 400);
    foot.addColorStop(0, "rgba(70,52,34,0.5)"); foot.addColorStop(1, "rgba(70,52,34,0)");
    g.fillStyle = foot; g.fillRect(0, 380, 1024, 132);
    // hairline cracks
    g.strokeStyle = "rgba(50,40,30,0.35)"; g.lineWidth = 1.2;
    for (let i = 0; i < 7; i++) {
      let x = rr(seed, 800 + i) * 1024, y = rr(seed, 810 + i) * 512;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rr(seed, 820 + i * 9 + k) - 0.5) * 40; y += 8 + rr(seed, 830 + i * 9 + k) * 18; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  }, repeat);
}

/** Mangalore tiles: overlapping rows of half-round terracotta tiles, mottled, with moss and dirt */
function tileTex(repeat: [number, number]) {
  return canvasTex("tiles", 512, 512, (g) => {
    g.fillStyle = "#6e2f1c"; g.fillRect(0, 0, 512, 512);
    const tw = 32, th = 42;
    for (let row = 0; row < 512 / th + 1; row++) {
      for (let col = 0; col < 512 / tw + 1; col++) {
        const i = row * 40 + col;
        const k = rr("tl", i);
        const x = col * tw + (row % 2 ? tw / 2 : 0), y = row * th;
        const grd = g.createLinearGradient(x, 0, x + tw, 0);
        const base = `rgb(${150 + k * 40},${70 + k * 22},${46 + k * 14})`;
        grd.addColorStop(0, "#5a2516"); grd.addColorStop(0.35, base); grd.addColorStop(0.6, base); grd.addColorStop(1, "#4a1d10");
        g.fillStyle = grd; g.fillRect(x + 1, y, tw - 2, th - 3);
        g.fillStyle = "rgba(30,12,6,0.55)"; g.fillRect(x, y + th - 5, tw, 5); // the shadow line under each row
        if (rr("tm", i) > 0.82) { g.fillStyle = `rgba(70,80,40,${0.25 + rr("tn", i) * 0.3})`; g.fillRect(x + 2, y + th - 14, tw - 4, 9); }
        if (rr("tb", i) > 0.93) { g.fillStyle = "rgba(25,20,18,0.5)"; g.fillRect(x + 3, y + 4, tw - 6, th - 10); } // a blackened tile
      }
    }
  }, repeat);
}

/** a cabinet's tinted glass front with a fine dot perforation frame */
function perfTex() {
  return canvasTex("perf", 256, 512, (g) => {
    g.fillStyle = "#151719"; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "#2c3034";
    for (let y = 8; y < 512; y += 9) for (let x = 6; x < 256; x += 9) g.fillRect(x, y, 4, 4);
  });
}

/** welded mesh for the fence: a square grid, alpha only */
function meshAlpha() {
  return canvasTex("fencemesh", 256, 256, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff";
    for (let i = 0; i < 256; i += 32) { g.fillRect(i, 0, 3, 256); g.fillRect(0, i, 256, 3); }
  }, [5, 2], false);
}

/** steel grating for the tower platforms, alpha only */
function gratingAlpha() {
  return canvasTex("grating", 256, 256, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff";
    for (let i = 0; i < 256; i += 16) g.fillRect(i, 0, 4, 256);
    for (let i = 0; i < 256; i += 64) g.fillRect(0, i, 256, 4);
  }, [3, 3], false);
}

/** a small danger plate: white with a red border and a red lightning flash (no text) */
function dangerTex() {
  return canvasTex("danger", 256, 256, (g) => {
    g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#c0241b"; g.lineWidth = 16; g.strokeRect(12, 12, 232, 232);
    g.fillStyle = "#c0241b";
    g.beginPath(); g.moveTo(150, 36); g.lineTo(82, 140); g.lineTo(124, 140); g.lineTo(100, 222); g.lineTo(176, 108); g.lineTo(134, 108); g.closePath(); g.fill();
  });
}

/** a galvanised steel with a few rust streaks and dirt at the feet */
function towerTex() {
  return canvasTex("towersteel", 256, 1024, (g) => {
    const base = galvanised().image as HTMLCanvasElement;
    g.drawImage(base, 0, 0, 256, 512); g.drawImage(base, 0, 512, 256, 512);
    for (let i = 0; i < 18; i++) {
      const x = rr("tr", i) * 256, y = rr("ty", i) * 1024;
      const grd = g.createLinearGradient(0, y, 0, y + 90);
      grd.addColorStop(0, "rgba(120,66,30,0.45)"); grd.addColorStop(1, "rgba(120,66,30,0)");
      g.fillStyle = grd; g.fillRect(x, y, 3, 90);
    }
  });
}

// ---- materials --------------------------------------------------------------------------------------------------------

const std = (p: THREE.MeshStandardMaterialParameters, hint?: Finish) => finish(new THREE.MeshStandardMaterial(p), hint);

function makeMats() {
  return {
    ochre: std({ map: plasterTex("#e3b55a", "och", [2, 1]), roughness: 0.92 }, "clay"),
    ochreEnd: std({ map: plasterTex("#e3b55a", "oce"), roughness: 0.92 }, "clay"),
    maroon: std({ map: plasterTex("#7a2a1f", "mar", [3, 1]), roughness: 0.85 }, "paint"),
    roomWall: std({ map: plasterTex("#e9dfc8", "room", [1.5, 1]), roughness: 0.92 }, "clay"),
    roomDado: std({ map: plasterTex("#8a3b2a", "rdado", [2, 1]), roughness: 0.85 }, "paint"),
    cream: std({ color: "#efe6cf", roughness: 0.7 }, "paint"),
    tiles: std({ map: tileTex([6, 2]), roughness: 0.75 }, "ceramic"),
    tilesV: std({ map: tileTex([5, 1]), roughness: 0.75 }, "ceramic"),
    ridge: std({ color: "#8a3a22", roughness: 0.7 }, "ceramic"),
    wood: std({ color: "#5a3a24", roughness: 0.75 }, "paint"),
    woodDoor: std({ color: "#6b2a1c", roughness: 0.55, metalness: 0.05 }, "paint"),
    green: std({ color: "#2f5a3e", roughness: 0.5, metalness: 0.2 }, "paint"),
    glass: new THREE.MeshStandardMaterial({ color: "#1d2a33", roughness: 0.06, metalness: 0.5 }),
    iron: std({ color: "#2a2b2d", roughness: 0.55, metalness: 0.7 }, "metal"),
    steel: std({ color: "#9aa0a5", roughness: 0.4, metalness: 0.9 }, "metal"),
    greyDoor: std({ color: "#7d858a", roughness: 0.45, metalness: 0.5 }, "paint"),
    concrete: std({ map: concreteMap([3, 1], "#a39c90"), roughness: 0.95 }, "concrete"),
    concreteLight: std({ map: concreteMap([1, 1], "#b5afa3"), roughness: 0.92 }, "concrete"),
    coping: std({ map: concreteMap([1, 1], "#d6d0c2"), roughness: 0.85 }, "concrete"),
    brick: std({ map: brickMap([14, 0.6]), roughness: 0.9 }, "clay"),
    yellow: std({ color: "#e9c21a", roughness: 0.6 }, "paint"),
    gravel: std({ map: dirtMap([4, 4]), color: "#b7b0a4", roughness: 1 }, "concrete"),
    towerSteel: std({ map: towerTex(), color: "#ffffff", roughness: 0.42, metalness: 0.75 }, "metal"),
    galv: std({ map: galvanised(), color: "#ffffff", roughness: 0.4, metalness: 0.8 }, "metal"),
    grating: finish(new THREE.MeshStandardMaterial({ color: "#a3a8ab", roughness: 0.5, metalness: 0.75, alphaMap: gratingAlpha(), alphaTest: 0.4, side: THREE.DoubleSide }), "metal"),
    fenceMesh: finish(new THREE.MeshStandardMaterial({ color: "#9ea4a7", roughness: 0.45, metalness: 0.75, alphaMap: meshAlpha(), alphaTest: 0.4, side: THREE.DoubleSide }), "metal"),
    fibreglass: std({ color: "#eeeeea", roughness: 0.35 }, "plastic"),
    rubber: std({ color: "#1b1c1e", roughness: 0.85 }, "rubber"),
    cable: std({ color: "#121314", roughness: 0.6 }, "rubber"),
    acBody: std({ color: "#e8e9e6", roughness: 0.45, metalness: 0.2 }, "plastic"),
    acGrille: std({ color: "#3a3d40", roughness: 0.5, metalness: 0.6 }, "metal"),
    rack: std({ color: "#1e2023", roughness: 0.45, metalness: 0.6 }, "paint"),
    rackGlass: new THREE.MeshStandardMaterial({ color: "#a8c4d0", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.12, depthWrite: false }),
    perf: std({ map: perfTex(), roughness: 0.5, metalness: 0.6 }, "metal"),
    module: std({ color: "#b9bec2", roughness: 0.4, metalness: 0.6 }, "brushed"),
    moduleDark: std({ color: "#3b4046", roughness: 0.45, metalness: 0.5 }, "paint"),
    battery: std({ color: "#2f3a44", roughness: 0.5 }, "plastic"),
    redPaint: std({ color: "#c0241b", roughness: 0.35, metalness: 0.2 }, "paint"),
    floor: std({ color: "#8d9192", roughness: 0.6 }, "plastic"),
    copper: std({ color: "#b06a3a", roughness: 0.35, metalness: 1 }, "metal"),
    danger: new THREE.MeshStandardMaterial({ map: dangerTex(), roughness: 0.5 }),
    lampGlass: new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#fff0c8", emissiveIntensity: 0.6, roughness: 0.2 }),
    tube: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#e8f2ff", emissiveIntensity: 1.4, toneMapped: false }),
    soil: std({ color: "#7a6650", roughness: 1 }, "concrete"),
  };
}
type Mats = ReturnType<typeof makeMats>;
let MATS: Mats | null = null;
const useMats = () => useMemo(() => (MATS ??= makeMats()), []);

/** a see-through copy of a material (`k` 0..1, quantised so a fade doesn't make a material per frame) */
const seeCache = new Map<string, THREE.Material>();
function seeMat(base: THREE.MeshStandardMaterial, key: string, k: number): THREE.Material {
  const s = Math.round(clamp01(k) * 10) / 10;
  if (s <= 0) return base;
  const id = `${key}|${s}`;
  let m = seeCache.get(id);
  if (!m) {
    const c = base.clone();
    c.transparent = true;
    c.opacity = 1 - 0.88 * s;
    c.depthWrite = s < 0.4;
    seeCache.set(id, c);
    m = c;
  }
  return m;
}

// ---- shared geometry ---------------------------------------------------------------------------------------------------

const BOX = new THREE.BoxGeometry(1, 1, 1);
const GUSSET = new THREE.BoxGeometry(1, 1, 0.02);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
/** an equal-angle steel section (L), unit size, its length along y, the corner toward (-x, +z) */
const ANGLE = (() => {
  const t = 0.2;
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, -0.5 + t); s.lineTo(-0.5 + t, -0.5 + t); s.lineTo(-0.5 + t, 0.5); s.lineTo(-0.5, 0.5); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  g.rotateX(-Math.PI / 2);
  return g;
})();

type Bar = { a: V3; b: V3; w: number; d?: number; roll?: number };
function barMatrix(m: Bar): THREE.Matrix4 {
  const a = new THREE.Vector3(...m.a), b = new THREE.Vector3(...m.b);
  const dir = b.clone().sub(a);
  const len = Math.max(0.001, dir.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UPV, dir.normalize());
  if (m.roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(UPV, m.roll));
  return new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(m.w, len, m.d ?? m.w));
}
/** many bars between point pairs in one instanced mesh */
const Bars: React.FC<{ list: Bar[]; geo: THREE.BufferGeometry; mat: THREE.Material; shadow?: boolean }> = ({ list, geo, mat, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => list.map(barMatrix), [list]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

type Inst = { p: V3; s: V3; r?: V3 };
/** many copies of one geometry (position, scale, rotation) */
const Many: React.FC<{ list: Inst[]; geo: THREE.BufferGeometry; mat: THREE.Material; shadow?: boolean }> = ({ list, geo, mat, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(() => list.map((x) => new THREE.Matrix4().compose(new THREE.Vector3(...x.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(x.r ?? [0, 0, 0]))), new THREE.Vector3(...x.s))), [list]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  if (!list.length) return null;
  return <instancedMesh ref={ref} args={[geo, mat, list.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

/** a tube through points */
const Tube: React.FC<{ pts: V3[]; r: number; mat: THREE.Material; seg?: number }> = ({ pts, r, mat, seg = 64 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2), seg, r, 8, false),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(pts), r, seg]);
  return <mesh geometry={geo} material={mat} castShadow />;
};

/** a lathe from a (radius, height) profile */
function lathe(profile: [number, number][], seg = 24) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

// turned verandah column: plinth, base mouldings, a slightly tapered shaft with an entasis, a capital
const COLUMN = lathe([[0, 0], [0.17, 0], [0.17, 0.32], [0.15, 0.34], [0.15, 0.4], [0.12, 0.44], [0.11, 0.6], [0.105, 1.6], [0.095, 2.4], [0.1, 2.46], [0.14, 2.52], [0.16, 2.6], [0.16, 2.66], [0, 2.66]], 20);
// fibreglass radome of a UHF omni antenna: base clamp, the tube, a rounded cap (length 1, scaled)
const RADOME = lathe([[0, 0], [0.07, 0], [0.07, 0.04], [0.05, 0.05], [0.045, 0.1], [0.04, 0.96], [0.03, 0.99], [0.012, 1], [0, 1]], 16);
// the aviation light: a red glass dome on a base
const BEACON_GEO = lathe([[0, 0], [0.13, 0], [0.13, 0.06], [0.1, 0.07], [0.1, 0.12], [0.09, 0.2], [0.06, 0.26], [0, 0.28]], 20);
// a street lamp pole: a tapered tube with a base flange
const POLE = lathe([[0, 0], [0.16, 0], [0.16, 0.05], [0.09, 0.1], [0.08, 0.6], [0.05, 5.2], [0, 5.2]], 16);
// fire extinguisher: body with a domed top
const EXTING = lathe([[0, 0], [0.09, 0], [0.095, 0.02], [0.095, 0.48], [0.08, 0.54], [0.04, 0.58], [0.02, 0.6], [0, 0.6]], 18);
// half-round ridge tile (length along y after rotation)
const RIDGE_TILE = new THREE.CylinderGeometry(0.13, 0.13, 0.42, 12, 1, false, 0, Math.PI);
// a fan guard ring for the AC units
const RING = new THREE.TorusGeometry(0.22, 0.012, 6, 32);
// arched window frame: a rectangle with a round top, the opening cut out
function archFrame(w: number, h: number, t: number) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
  const hole = new THREE.Path();
  const ri = r - t;
  hole.moveTo(-ri, t); hole.lineTo(ri, t); hole.lineTo(ri, h - r); hole.absarc(0, h - r, ri, 0, Math.PI, false); hole.lineTo(-ri, t);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 20 });
  return g;
}
function archPane(w: number, h: number) {
  const s = new THREE.Shape();
  const r = w / 2;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0);
  return new THREE.ShapeGeometry(s, 20);
}
const WIN_W = 1.0, WIN_H = 1.7;
const WIN_FRAME = archFrame(WIN_W + 0.16, WIN_H + 0.08, 0.09);
const WIN_PANE = archPane(WIN_W, WIN_H);
// the door/window hood (chajja): a wedge in section
const CHAJJA = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0.55, -0.02); s.lineTo(0.55, -0.07); s.lineTo(0, -0.14); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  g.rotateY(-Math.PI / 2); // depth along x, the wedge sticking out toward +z
  return g;
})();

// ---- the tower ---------------------------------------------------------------------------------------------------------

export type TowerProps = {
  /** where its centre stands (ground) */
  at?: V3;
  /** 0..1 radio rings leaving the antennas */
  waves?: number;
  /** the frame for the rings and the blinking light (defaults to the current frame) */
  t?: number;
  /** 0..1 lights the aviation light (blinks) */
  beacon?: number;
};

const CORNERS: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/** the tall four-legged lattice UHF tower of a Kavach station, tower-local (its centre at the origin) */
export const RadioTower: React.FC<TowerProps> = ({ at = [0, 0, 0], waves = 0, t, beacon = 1 }) => {
  const frame = useCurrentFrame();
  const f = t ?? frame;
  const M = useMats();
  const corner = (sx: number, sz: number, y: number): V3 => [sx * towerHalf(y), y, sz * towerHalf(y)];

  const { legs, braces, horiz, plan, ladder, rungs, cage, rails } = useMemo(() => {
    const legs: Bar[] = [];
    const braces: Bar[] = [];
    const horiz: Bar[] = [];
    const plan: Bar[] = [];
    for (const [sx, sz] of CORNERS) {
      const roll = Math.atan2(sx, sz) - Math.atan2(-1, 1);
      legs.push({ a: corner(sx, sz, 0.45), b: corner(sx, sz, KS.towerH), w: 0.17, roll });
      legs.push({ a: corner(sx, sz, KS.towerH), b: corner(sx, sz, KS.sectionTop + 0.05), w: 0.13, roll });
    }
    for (let i = 0; i < LEVELS.length - 1; i++) {
      const y0 = LEVELS[i]!, y1 = LEVELS[i + 1]!;
      const w = i < 4 ? 0.1 : 0.08;
      for (let s = 0; s < 4; s++) {
        const [ax, az] = CORNERS[s]!, [bx, bz] = CORNERS[(s + 1) % 4]!;
        braces.push({ a: corner(ax, az, y0), b: corner(bx, bz, y1), w });
        braces.push({ a: corner(bx, bz, y0), b: corner(ax, az, y1), w });
        horiz.push({ a: corner(ax, az, y1), b: corner(bx, bz, y1), w: 0.08 });
      }
      if (i % 3 === 1) {
        plan.push({ a: corner(-1, -1, y1), b: corner(1, 1, y1), w: 0.06 });
        plan.push({ a: corner(1, -1, y1), b: corner(-1, 1, y1), w: 0.06 });
      }
    }
    // the caged ladder up the +z face, following its slope
    const lz = (y: number) => towerHalf(y) + 0.14;
    const ladder: Bar[] = [-0.22, 0.22].map((x) => ({ a: [x, 0.4, lz(0.4)] as V3, b: [x, KS.towerH + 1.0, lz(KS.towerH) ] as V3, w: 0.045 }));
    const rungs: Bar[] = [];
    for (let y = 0.7; y < KS.towerH + 0.9; y += 0.3) rungs.push({ a: [-0.22, y, lz(y)], b: [0.22, y, lz(y)], w: 0.025 });
    const cage: Inst[] = [];
    for (let y = 2.6; y < KS.towerH; y += 0.9) cage.push({ p: [0, y, lz(y)], s: [1, 1, 1], r: [Math.PI / 2, 0, 0] });
    const rails: Bar[] = [];
    for (let k = 0; k < 5; k++) {
      const a = (k / 4) * Math.PI;
      const dx = Math.cos(a) * 0.38, dz = Math.sin(a) * 0.38;
      rails.push({ a: [dx, 2.6, lz(2.6) + dz], b: [dx, KS.towerH - 0.1, lz(KS.towerH - 0.1) + dz], w: 0.025 });
    }
    return { legs, braces, horiz, plan, ladder, rungs, cage, rails };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gussets = useMemo<Inst[]>(() => LEVELS.flatMap((y) => CORNERS.flatMap(([sx, sz]) => {
    const h = towerHalf(y);
    return [
      { p: [sx * (h - 0.16), y, sz * (h + 0.02)] as V3, s: [0.36, 0.3, 1] as V3 },
      { p: [sx * (h + 0.02), y, sz * (h - 0.16)] as V3, s: [0.36, 0.3, 1] as V3, r: [0, Math.PI / 2, 0] as V3 },
    ];
  })), []);
  // pedestals, base plates and anchor bolts
  const pads = CORNERS.map(([sx, sz]) => [sx * TB, sz * TB] as [number, number]);
  const bolts: Inst[] = pads.flatMap(([x, z]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ p: [x + a! * 0.17, 0.6, z + b! * 0.17] as V3, s: [0.035, 0.12, 0.035] as V3 })));
  // the rest platforms on the ladder side and the top platform's railing
  const rest = [8.9, 16.2];
  const topR = TT + 0.75;
  const topRail: Bar[] = [];
  for (const y of [KS.towerH + 0.55, KS.towerH + 1.05]) {
    const c: V3[] = [[-topR, y, -topR], [topR, y, -topR], [topR, y, topR], [-topR, y, topR]];
    for (let i = 0; i < 4; i++) topRail.push({ a: c[i]!, b: c[(i + 1) % 4]!, w: 0.04 });
  }
  for (const [sx, sz] of CORNERS) topRail.push({ a: [sx * topR, KS.towerH, sz * topR], b: [sx * topR, KS.towerH + 1.08, sz * topR], w: 0.045 });
  for (let i = 0; i < 4; i++) {
    const [ax, az] = CORNERS[i]!, [bx, bz] = CORNERS[(i + 1) % 4]!;
    topRail.push({ a: [(ax + bx) / 2 * topR, KS.towerH, (az + bz) / 2 * topR], b: [(ax + bx) / 2 * topR, KS.towerH + 1.08, (az + bz) / 2 * topR], w: 0.04 });
  }
  const restRail: Bar[] = rest.flatMap((y) => {
    const z0 = towerHalf(y) + 0.05, z1 = z0 + 0.95;
    return [
      { a: [-0.65, y + 1.05, z1] as V3, b: [0.65, y + 1.05, z1] as V3, w: 0.04 },
      { a: [-0.65, y + 0.55, z1] as V3, b: [0.65, y + 0.55, z1] as V3, w: 0.035 },
      { a: [-0.65, y, z1] as V3, b: [-0.65, y + 1.05, z1] as V3, w: 0.04 },
      { a: [0.65, y, z1] as V3, b: [0.65, y + 1.05, z1] as V3, w: 0.04 },
      { a: [-0.65, y + 1.05, z0] as V3, b: [-0.65, y + 1.05, z1] as V3, w: 0.04 },
      { a: [0.65, y + 1.05, z0] as V3, b: [0.65, y + 1.05, z1] as V3, w: 0.04 },
      { a: [-0.65, y - 0.02, z1] as V3, b: [-0.65, y - 0.7, z0] as V3, w: 0.05 }, // knee braces under the landing
      { a: [0.65, y - 0.02, z1] as V3, b: [0.65, y - 0.7, z0] as V3, w: 0.05 },
    ];
  });

  // antenna arms and clamps
  const arms: Bar[] = ANTENNAS.flatMap(([x, , z]) => [
    { a: [0, ANT_Y0 + 0.5, 0] as V3, b: [x, ANT_Y0 + 0.5, z] as V3, w: 0.06 },
    { a: [0, ANT_Y0 + 1.9, 0] as V3, b: [x, ANT_Y0 + 1.9, z] as V3, w: 0.05 },
    { a: [0, ANT_Y0 + 0.2, 0] as V3, b: [x, ANT_Y0 + 1.9, z] as V3, w: 0.035 },
  ]);
  const clamps: Inst[] = ANTENNAS.flatMap(([x, , z]) => [0.5, 1.9].map((dy) => ({ p: [x, ANT_Y0 + dy, z] as V3, s: [0.16, 0.08, 0.16] as V3 })));

  // the feeder cables: from each antenna's foot to the mast, down the -x,+z leg, out at the cable tray height
  const legIn = (y: number, o: number): V3 => [-(towerHalf(y) - 0.13) + o, y, towerHalf(y) - 0.13 + o];
  const feeders = [-0.04, 0.04].map((o, i) => {
    const [ax, , az] = ANTENNAS[i]!;
    const pts: V3[] = [[ax, ANT_Y0 + 0.02, az], [ax * 0.4, ANT_Y0 - 0.25, az * 0.4 + 0.1], [-0.12 + o, KS.towerH + 0.4, 0.2 + o], legIn(KS.towerH - 0.3, o)];
    for (const y of [18, 13, 8, 4.6]) pts.push(legIn(y, o));
    pts.push(legIn(3.5, o), [-(towerHalf(3.3) + 0.3), 3.3 + o, 0.4 + o]);
    return pts;
  });
  const cableTies: Inst[] = [];
  for (let y = 4; y < KS.towerH - 0.5; y += 1.6) cableTies.push({ p: legIn(y, 0), s: [0.12, 0.025, 0.12] });

  // radio rings: expanding horizontal rings round each antenna, fading as they grow
  const w = clamp01(waves);
  const rings: { r: number; o: number; y: number; x: number; z: number }[] = [];
  if (w > 0) {
    ANTENNAS.forEach(([x, y, z], ai) => {
      for (let k = 0; k < 4; k++) {
        const ph = ((f / 40 + k / 4 + ai * 0.125) % 1 + 1) % 1;
        rings.push({ r: 0.3 + ph * 9, o: w * (1 - ph) * 0.75, y: y + (k % 2 ? 0.6 : -0.6), x, z });
      }
    });
  }
  const on = beacon * (Math.floor(f / 18) % 2 === 0 ? 1 : 0.15);
  const glow = glowTexture();

  return (
    <group position={at}>
      {/* pedestals with chamfered tops, base plates, anchor bolts with nuts */}
      {pads.map(([x, z], i) => (
        <group key={i}>
          <BevelBox args={[1.2, 0.5, 1.2]} position={[x, -0.15, z]} material={M.concreteLight} radius={0.04} />
          <BevelBox args={[0.8, 0.55, 0.8]} position={[x, 0.27, z]} material={M.concreteLight} radius={0.05} />
          <mesh position={[x, 0.56, z]} material={M.galv} castShadow><boxGeometry args={[0.5, 0.025, 0.5]} /></mesh>
        </group>
      ))}
      <Many list={bolts} geo={CYL} mat={M.steel} />
      {/* earthing strip from one leg into the ground */}
      <mesh position={[-TB - 0.35, 0.25, TB - 0.35]} rotation-z={0.5} material={M.copper}><boxGeometry args={[0.04, 0.9, 0.012]} /></mesh>

      <Bars list={legs} geo={ANGLE} mat={M.towerSteel} />
      <Bars list={braces} geo={ANGLE} mat={M.towerSteel} />
      <Bars list={horiz} geo={ANGLE} mat={M.towerSteel} />
      <Bars list={plan} geo={ANGLE} mat={M.towerSteel} shadow={false} />
      {/* bolted gusset plates at every leg joint */}
      <Many list={gussets} geo={GUSSET} mat={M.galv} shadow={false} />

      {/* the caged ladder */}
      <Bars list={ladder} geo={BOX} mat={M.galv} />
      <Bars list={rungs} geo={CYL} mat={M.galv} shadow={false} />
      <Many list={cage} geo={new THREE.TorusGeometry(0.38, 0.018, 6, 20, Math.PI)} mat={M.galv} shadow={false} />
      <Bars list={rails} geo={BOX} mat={M.galv} shadow={false} />

      {/* rest platforms (grating) on the ladder side and the railed top platform */}
      {rest.map((y) => (
        <mesh key={y} position={[0, y, towerHalf(y) + 0.52]} rotation-x={-Math.PI / 2} material={M.grating} receiveShadow castShadow><planeGeometry args={[1.35, 0.98]} /></mesh>
      ))}
      <mesh position={[0, KS.towerH + 0.01, 0]} rotation-x={-Math.PI / 2} material={M.grating} castShadow receiveShadow><planeGeometry args={[topR * 2, topR * 2]} /></mesh>
      {[[0, -topR], [0, topR], [-topR, 0], [topR, 0]].map(([x, z], i) => (
        <mesh key={i} position={[x!, KS.towerH - 0.06, z!]} rotation-y={i < 2 ? 0 : Math.PI / 2} material={M.galv} castShadow><boxGeometry args={[topR * 2, 0.12, 0.06]} /></mesh>
      ))}
      <Bars list={[...topRail, ...restRail]} geo={CYL} mat={M.galv} />

      {/* the mast, antenna arms, the two fibreglass UHF antennas */}
      <mesh position={[0, (KS.towerH + KS.mastTop) / 2, 0]} material={M.galv} castShadow><cylinderGeometry args={[0.06, 0.08, KS.mastTop - KS.towerH, 14]} /></mesh>
      <Bars list={arms} geo={CYL} mat={M.galv} />
      <Many list={clamps} geo={BOX} mat={M.iron} />
      {ANTENNAS.map(([x, , z], i) => (
        <group key={i} position={[x, ANT_Y0, z]}>
          <mesh scale={[1, ANT_LEN, 1]} geometry={RADOME} material={M.fibreglass} castShadow />
          <mesh position={[0, -0.12, 0]} material={M.iron}><cylinderGeometry args={[0.03, 0.03, 0.2, 10]} /></mesh>
          {/* the N-connector boot at the foot */}
          <mesh position={[0, -0.24, 0]} material={M.rubber}><cylinderGeometry args={[0.035, 0.025, 0.08, 10]} /></mesh>
        </group>
      ))}
      {/* lightning finial and the aviation light on its bracket */}
      <mesh position={[0, KS.mastTop + 0.75, 0]} material={M.copper} castShadow><cylinderGeometry args={[0.006, 0.02, 1.3, 8]} /></mesh>
      <mesh position={[0, KS.mastTop, 0]} material={M.galv}><cylinderGeometry args={[0.16, 0.16, 0.03, 16]} /></mesh>
      <mesh position={[0, KS.mastTop + 0.015, 0]} geometry={BEACON_GEO}>
        <meshStandardMaterial color="#9a1810" emissive="#ff2a1a" emissiveIntensity={0.2 + 2.4 * on} roughness={0.2} transparent opacity={0.92} />
      </mesh>
      {on > 0.5 && (
        <sprite position={[0, KS.mastTop + 0.15, 0]} scale={[1.4, 1.4, 1]}>
          <spriteMaterial map={glow} color="#ff3a22" transparent opacity={0.85 * on} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
      )}

      {/* feeder cables down the leg, tied every 1.6 m */}
      {feeders.map((p, i) => <Tube key={i} pts={p} r={0.022} mat={M.cable} seg={120} />)}
      <Many list={cableTies} geo={BOX} mat={M.rubber} shadow={false} />

      {rings.map((r, i) => (
        <mesh key={i} position={[r.x, r.y, r.z]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[r.r, 0.04 + r.r * 0.006, 6, 64]} />
          <meshBasicMaterial color="#7ff0ff" transparent opacity={r.o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// ---- small pieces ------------------------------------------------------------------------------------------------------

/** an arched window: green frame, glass, an iron grille, a sill and a hood */
const ArchWindow: React.FC<{ at: V3; yaw?: number; M: Mats }> = ({ at, yaw = 0, M }) => {
  const bars = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    for (let i = 1; i < 7; i++) {
      const x = -WIN_W / 2 + (i * WIN_W) / 7;
      const top = WIN_H - WIN_W / 2 + Math.sqrt(Math.max(0, (WIN_W / 2) ** 2 - x * x)) - 0.04;
      out.push({ a: [x, 0.05, 0.07], b: [x, top, 0.07], w: 0.018 });
    }
    out.push({ a: [-WIN_W / 2, 0.65, 0.07], b: [WIN_W / 2, 0.65, 0.07], w: 0.022 });
    return out;
  }, []);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={WIN_PANE} position={[0, 0, 0.005]} material={M.glass} />
      <mesh geometry={WIN_FRAME} position={[0, -0.04, -0.02]} material={M.green} castShadow />
      <mesh position={[0, WIN_H * 0.62, 0.03]} material={M.green}><boxGeometry args={[0.05, WIN_H * 1.24 - 0.2, 0.04]} /></mesh>
      <Bars list={bars} geo={CYL} mat={M.iron} shadow={false} />
      <BevelBox args={[WIN_W + 0.36, 0.08, 0.22]} position={[0, -0.08, 0.08]} material={M.cream} />
      <mesh geometry={CHAJJA} position={[0, WIN_H + 0.28, 0.0]} scale={[WIN_W + 0.5, 1, 1]} material={M.cream} castShadow />
    </group>
  );
};

/** a two-leaf panelled wooden door in a frame */
const Door: React.FC<{ at: V3; yaw?: number; M: Mats; w?: number; h?: number }> = ({ at, yaw = 0, M, w = 1.3, h = 2.35 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[0, h / 2, -0.03]} material={M.iron}><boxGeometry args={[w, h, 0.02]} /></mesh>
    {[-1, 1].map((s) => (
      <group key={s} position={[(s * w) / 4, 0, 0]}>
        <BevelBox args={[w / 2 - 0.03, h - 0.04, 0.05]} position={[0, h / 2, 0]} material={M.woodDoor} radius={0.01} />
        {[0.5, 1.25, 1.95].map((y) => <BevelBox key={y} args={[w / 2 - 0.2, y === 1.25 ? 0.75 : 0.55, 0.03]} position={[0, y, 0.035]} material={M.woodDoor} radius={0.008} />)}
        <mesh position={[-s * (w / 4 - 0.08), 1.05, 0.06]} material={M.copper}><cylinderGeometry args={[0.012, 0.012, 0.16, 8]} /></mesh>
      </group>
    ))}
    <BevelBox args={[w + 0.18, 0.12, 0.12]} position={[0, h + 0.04, 0.02]} material={M.cream} />
    {[-1, 1].map((s) => <BevelBox key={s} args={[0.09, h, 0.12]} position={[s * (w / 2 + 0.045), h / 2, 0.02]} material={M.cream} />)}
    <mesh geometry={CHAJJA} position={[0, h + 0.35, 0.02]} scale={[w + 0.6, 1, 1]} material={M.cream} castShadow />
  </group>
);

/** a platform bench: slatted wooden seat and back on cast-iron ends */
const Bench: React.FC<{ at: V3; yaw?: number; M: Mats }> = ({ at, yaw = 0, M }) => (
  <group position={at} rotation-y={yaw}>
    {[0, 1, 2].map((i) => <BevelBox key={`s${i}`} args={[1.8, 0.04, 0.11]} position={[0, 0.45, -0.14 + i * 0.13]} material={M.wood} radius={0.01} />)}
    {[0, 1].map((i) => <BevelBox key={`b${i}`} args={[1.8, 0.11, 0.04]} position={[0, 0.65 + i * 0.16, -0.24 - i * 0.03]} rotation-x={-0.18} material={M.wood} radius={0.01} />)}
    {[-0.8, 0.8].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <mesh position={[0, 0.22, 0.12]} material={M.iron}><boxGeometry args={[0.05, 0.45, 0.05]} /></mesh>
        <mesh position={[0, 0.45, -0.24]} rotation-x={-0.18} material={M.iron}><boxGeometry args={[0.05, 0.92, 0.05]} /></mesh>
        <mesh position={[0, 0.42, -0.06]} material={M.iron}><boxGeometry args={[0.05, 0.05, 0.42]} /></mesh>
      </group>
    ))}
  </group>
);

/** a platform lamp: tapered pole, curved arm, LED head */
export const PlatformLamp: React.FC<{ at: V3; yaw?: number; lit?: number }> = ({ at, yaw = 0, lit = 0.2 }) => {
  const M = useMats();
  const arm: V3[] = [[0, 4.9, 0], [0.05, 5.25, 0], [0.35, 5.45, 0], [0.9, 5.45, 0]];
  return (
    <group position={at} rotation-y={yaw}>
      <mesh geometry={POLE} material={M.green} castShadow />
      <BevelBox args={[0.22, 0.4, 0.14]} position={[0, 1.1, 0.07]} material={M.green} radius={0.02} />
      <Tube pts={arm} r={0.035} mat={M.green} seg={24} />
      <BevelBox args={[0.5, 0.09, 0.22]} position={[1.05, 5.42, 0]} material={M.acGrille} radius={0.03} />
      <mesh position={[1.05, 5.37, 0]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[0.42, 0.16]} />
        <meshStandardMaterial color="#fff8e8" emissive="#fff3d0" emissiveIntensity={0.3 + lit * 2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/** the station name board: yellow plate with a black border on two legs; the text comes from `name` */
export const NameBoard: React.FC<{ at: V3; yaw?: number; name?: string; w?: number }> = ({ at, yaw = 0, name = "", w = 3.4 }) => {
  const M = useMats();
  const ready = useFontReady(700);
  const h = w * 0.34;
  const tex = useMemo(() => canvasTex(`board-${name}-${ready}`, 1024, 348, (g) => {
    g.fillStyle = "#f1c814"; g.fillRect(0, 0, 1024, 348);
    for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.08; g.fillStyle = rr("bd", i) > 0.5 ? "#7a5a00" : "#fff"; g.fillRect(rr("bx", i) * 1024, rr("by", i) * 348, 2, 2); }
    g.globalAlpha = 1;
    g.strokeStyle = "#111"; g.lineWidth = 14; g.strokeRect(14, 14, 996, 320);
    const grd = g.createLinearGradient(0, 300, 0, 348); grd.addColorStop(0, "rgba(90,60,20,0)"); grd.addColorStop(1, "rgba(90,60,20,0.35)");
    g.fillStyle = grd; g.fillRect(0, 290, 1024, 58);
    if (name) {
      g.fillStyle = "#111"; g.textAlign = "center"; g.textBaseline = "middle";
      let fs = 170;
      g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
      while (fs > 40 && g.measureText(name).width > 900) { fs -= 6; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
      g.fillText(name, 512, 184);
    }
  }), [name, ready]);
  return (
    <group position={at} rotation-y={yaw}>
      {[-w * 0.38, w * 0.38].map((x) => (
        <group key={x}>
          <mesh position={[x, (2.0 + h) / 2, -0.06]} material={M.iron} castShadow><cylinderGeometry args={[0.045, 0.05, 2.0 + h, 12]} /></mesh>
          <BevelBox args={[0.3, 0.12, 0.3]} position={[x, 0.06, -0.06]} material={M.concreteLight} />
        </group>
      ))}
      <BevelBox args={[w + 0.12, h + 0.12, 0.06]} position={[0, 2.0 + h / 2, -0.02]} material={M.iron} radius={0.015} />
      <mesh position={[0, 2.0 + h / 2, 0.012]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.55} /></mesh>
    </group>
  );
};

/** a split-AC outdoor unit on wall brackets, facing +z in its own frame */
const AcUnit: React.FC<{ at: V3; yaw?: number; M: Mats; t: number }> = ({ at, yaw = 0, M, t }) => (
  <group position={at} rotation-y={yaw}>
    <BevelBox args={[0.82, 0.58, 0.3]} position={[0, 0, 0.17]} material={M.acBody} radius={0.025} />
    <mesh position={[-0.12, 0, 0.325]} rotation-z={t * 0.5}>
      <cylinderGeometry args={[0.2, 0.2, 0.01, 3]} />
      <meshStandardMaterial color="#555b60" roughness={0.5} metalness={0.3} />
    </mesh>
    <mesh position={[-0.12, 0, 0.33]} material={M.acGrille}><primitive object={RING} attach="geometry" /></mesh>
    {[0.07, 0.14].map((r) => <mesh key={r} position={[-0.12, 0, 0.33]} material={M.acGrille}><torusGeometry args={[r, 0.008, 6, 24]} /></mesh>)}
    <mesh position={[0.3, -0.12, 0.33]} material={M.acGrille}><boxGeometry args={[0.14, 0.2, 0.01]} /></mesh>
    {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, -0.32, 0.18]} material={M.iron}><boxGeometry args={[0.04, 0.04, 0.42]} /></mesh>)}
    {/* the refrigerant pipes into the wall */}
    <Tube pts={[[0.38, -0.05, 0.12], [0.5, -0.05, 0.1], [0.55, 0.25, 0.04], [0.55, 0.5, 0.0]]} r={0.018} mat={M.cream} seg={20} />
  </group>
);

// ---- the station -------------------------------------------------------------------------------------------------------

export type StationProps = {
  /** 0..1 turns the Kavach room's near wall see-through (the racks show) */
  roomOpen?: number;
  /** 0..1 lights the rack LEDs */
  racks?: number;
  /** 0..1 radio rings leaving the antennas */
  waves?: number;
  /** the name on the board (from the script) */
  name?: string;
  /** the frame for blinking and the rings (defaults to the current frame) */
  t?: number;
  /** draw the track along the platform */
  track?: boolean;
  /** draw the tower (a beat may place it apart with RadioTower) */
  tower?: boolean;
};

/** the whole wayside station: platform, building, name board, Kavach room, tower compound, lamps, track */
export const KavachStation: React.FC<StationProps> = ({ roomOpen = 0, racks = 0, waves = 0, name = "", t, track = true, tower = true }) => {
  const frame = useCurrentFrame();
  const f = t ?? frame;
  const M = useMats();
  const P = KS.top;
  const pLen = KS.px1 - KS.px0, pMid = (KS.px0 + KS.px1) / 2, pDep = KS.edgeZ - KS.backZ;
  const bLen = KS.bx1 - KS.bx0, bMid = (KS.bx0 + KS.bx1) / 2, bDep = KS.bz1 - KS.bz0, bzMid = (KS.bz0 + KS.bz1) / 2;

  // coping stones along the edge (a seam every 0.6 m)
  const coping = useMemo<Inst[]>(() => {
    const out: Inst[] = [];
    for (let x = KS.px0 + 0.3; x < KS.px1; x += 0.6) out.push({ p: [x, P - 0.02, KS.edgeZ - 0.22], s: [0.585, 0.1, 0.56] });
    return out;
  }, [P]);
  // roof geometry: two slopes of the main gable roof
  const roofRise = 1.35, roofOver = 0.45;
  const half = bDep / 2 + roofOver;
  const slope = Math.atan2(roofRise, bDep / 2);
  const slopeLen = Math.hypot(half, roofRise * (half / (bDep / 2)));
  const ridgeY = P + KS.wallH + roofRise;
  const ridgeTiles = useMemo<Inst[]>(() => {
    const out: Inst[] = [];
    for (let x = KS.bx0 - 0.4; x < KS.bx1 + 0.4; x += 0.38) out.push({ p: [x, ridgeY + 0.03, bzMid], s: [1, 1, 1], r: [0, 0, Math.PI / 2] });
    return out;
  }, [ridgeY, bzMid]);
  // the verandah: lean-to from the wall down to the columns
  const vY0 = P + KS.wallH - 0.15, vY1 = P + 2.72, vZ0 = KS.bz1, vZ1 = KS.verZ + 0.35;
  const vSlope = Math.atan2(vY0 - vY1, vZ1 - vZ0), vLen = Math.hypot(vY0 - vY1, vZ1 - vZ0);
  const colX = useMemo(() => Array.from({ length: 6 }, (_, i) => KS.bx0 + 0.35 + i * ((bLen - 0.7) / 5)), [bLen]);
  const rafters = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    for (let x = KS.bx0; x <= KS.bx1 + 0.01; x += 0.6) out.push({ a: [x, vY0 - 0.12, vZ0 + 0.05], b: [x, vY1 - 0.1, vZ1], w: 0.06, d: 0.1 });
    return out;
  }, [vY0, vY1, vZ0, vZ1]);
  // the gable infill (a triangle) at each end
  const gable = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-bDep / 2, 0); s.lineTo(bDep / 2, 0); s.lineTo(0, roofRise); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false });
    g.translate(0, 0, -0.125);
    g.rotateY(Math.PI / 2);
    return g;
  }, [bDep]);

  // the Kavach room
  const R = KS, rLen = R.rx1 - R.rx0, rMid = (R.rx0 + R.rx1) / 2, rDep = R.rz1 - R.rz0, rzMid = (R.rz0 + R.rz1) / 2;
  const open = clamp01(roomOpen);
  const nearWall = seeMat(M.roomWall, "near", open);
  const nearDado = seeMat(M.roomDado, "neardado", open);
  // racks: 4 Kavach cabinets, then the battery bank and a UPS
  const cabX = [R.rx0 + 0.75, R.rx0 + 1.45, R.rx0 + 2.15, R.rx0 + 2.85];
  const cabZ = R.rz0 + R.wall + 0.45;
  const modules = useMemo(() => {
    const out: Inst[] = [], dark: Inst[] = [], leds: { p: V3; c: string; blink: number }[] = [];
    cabX.forEach((x, ci) => {
      let y = P + 0.25;
      for (let k = 0; k < 6; k++) {
        const h = [0.18, 0.26, 0.34, 0.22][Math.floor(rr(`mh${ci}`, k) * 4)]!;
        if (y + h > P + 1.95) break;
        (k % 3 === 1 ? dark : out).push({ p: [x, y + h / 2, cabZ + 0.3], s: [0.5, h - 0.02, 0.12] });
        const n = 3 + Math.floor(rr(`ln${ci}`, k) * 5);
        for (let j = 0; j < n; j++) {
          const c = rr(`lc${ci}${k}`, j);
          leds.push({ p: [x - 0.2 + j * 0.05, y + h - 0.05, cabZ + 0.365], c: c > 0.9 ? "#ff3a2a" : c > 0.65 ? "#ffb21e" : "#3dff7a", blink: c > 0.65 ? 4 + Math.floor(rr(`lb${ci}${k}`, j) * 14) : 0 });
        }
        y += h + 0.03;
      }
    });
    return { out, dark, leds };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P]);
  const ledRef = useRef<THREE.InstancedMesh>(null);
  const ledOn = clamp01(racks);
  useLayoutEffect(() => {
    const m = ledRef.current;
    if (!m) return;
    const o = new THREE.Object3D(), c = new THREE.Color(), off = new THREE.Color("#1a1c1e");
    modules.leds.forEach((l, i) => {
      o.position.set(...l.p); o.scale.set(0.022, 0.016, 0.01); o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const lit = l.blink ? (Math.floor((f + i * 3) / l.blink) % 2 === 0 ? 1 : 0.1) : 1;
      c.set(l.c).multiplyScalar(1.6);
      m.setColorAt(i, off.clone().lerp(c, ledOn * lit));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });
  const cells = useMemo<Inst[]>(() => {
    const out: Inst[] = [];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) out.push({ p: [R.rx0 + 3.75 + i * 0.2, P + 0.24 + row * 0.42, cabZ - 0.05], s: [0.17, 0.26, 0.3] });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P]);
  const ladderRungs = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    for (let x = R.rx0 + 0.4; x < R.rx1 - 0.3; x += 0.3) out.push({ a: [x, P + 2.55, cabZ - 0.15], b: [x, P + 2.55, cabZ + 0.25], w: 0.02 });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [P]);

  // the cable tray from the tower to the room's east wall
  const trayY = P + 2.62;
  const trayZ = -1.55;
  const trayX0 = R.rx1 + 0.02, trayX1 = KS.tower[0] - towerHalf(trayY) - 0.15;
  const trayRungs = useMemo<Inst[]>(() => {
    const out: Inst[] = [];
    for (let x = trayX0 + 0.15; x < trayX1; x += 0.3) out.push({ p: [x, trayY - 0.04, trayZ], s: [0.03, 0.02, 0.36] });
    return out;
  }, [trayX0, trayX1, trayY]);
  const legAt = (y: number): V3 => [KS.tower[0] - (towerHalf(y) + 0.3), y, KS.tower[2] + 0.4];
  const trayCables = [-0.04, 0.04].map((o): V3[] => {
    const lp = legAt(3.3);
    return [[lp[0], lp[1] + o, lp[2] + o], [trayX1 - 0.2, trayY + 0.03, trayZ + o * 2], [(trayX0 + trayX1) / 2, trayY + 0.03, trayZ + o * 2], [trayX0 + 0.25, trayY + 0.03, trayZ + o * 2], [trayX0 - 0.05, trayY + 0.03, trayZ + o * 2]];
  });

  // the fence round the tower compound: posts, rails, mesh, barbed-wire arms
  const fence = useMemo(() => {
    const posts: Inst[] = [], rails: Bar[] = [], panels: { p: V3; w: number; yaw: number }[] = [], arms: Bar[] = [];
    const c: [number, number][] = [[KS.fx0, KS.fz0], [KS.fx1, KS.fz0], [KS.fx1, KS.fz1], [KS.fx0, KS.fz1]];
    for (let s = 0; s < 4; s++) {
      const [ax, az] = c[s]!, [bx, bz] = c[(s + 1) % 4]!;
      const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.8);
      const yaw = Math.atan2(-(bz - az), bx - ax);
      for (let i = 0; i < n; i++) {
        const u = i / n, u1 = (i + 1) / n;
        const x = lerp(ax, bx, u), z = lerp(az, bz, u);
        posts.push({ p: [x, 1.1, z], s: [0.06, 2.2, 0.06] });
        arms.push({ a: [x, 2.15, z], b: [x + (x < (KS.fx0 + KS.fx1) / 2 ? -0.3 : 0.3) * (s % 2 ? 1 : 0), 2.5, z + (z < (KS.fz0 + KS.fz1) / 2 ? -0.3 : 0.3) * (s % 2 ? 0 : 1)], w: 0.03 });
        // gate gap on the west side, by the cable tray
        if (s === 3 && i === 1) continue;
        panels.push({ p: [(x + lerp(ax, bx, u1)) / 2, 1.05, (z + lerp(az, bz, u1)) / 2], w: len / n - 0.08, yaw });
      }
      for (const y of [0.12, 2.05]) rails.push({ a: [ax, y, az], b: [bx, y, bz], w: 0.04 });
    }
    return { posts, rails, panels, arms };
  }, []);
  const wireStrands = useMemo<Bar[]>(() => {
    const out: Bar[] = [];
    const c: [number, number][] = [[KS.fx0 - 0.25, KS.fz0 - 0.25], [KS.fx1 + 0.25, KS.fz0 - 0.25], [KS.fx1 + 0.25, KS.fz1 + 0.25], [KS.fx0 - 0.25, KS.fz1 + 0.25]];
    for (let s = 0; s < 4; s++) {
      const [ax, az] = c[s]!, [bx, bz] = c[(s + 1) % 4]!;
      for (const [y, k] of [[2.3, 0.12], [2.42, 0.2]] as [number, number][]) out.push({ a: [ax + (Math.sign(KS.tower[0] - ax) * (0.25 - k)), y, az + Math.sign(KS.tower[2] - az) * (0.25 - k)], b: [bx + Math.sign(KS.tower[0] - bx) * (0.25 - k), y, bz + Math.sign(KS.tower[2] - bz) * (0.25 - k)], w: 0.008 });
    }
    return out;
  }, []);

  return (
    <group>
      {track && <Rails z={KS.trackZ} x0={KS.px0 - 8} x1={KS.fx1 + 6} />}

      {/* ---- the platform: brick face, concrete deck, coping stones with seams, the yellow line, the ramp ---- */}
      <mesh position={[pMid, (P - 0.1) / 2, (KS.edgeZ + KS.backZ) / 2 - 0.05]} material={M.concrete} receiveShadow castShadow><BevelGeometry args={[pLen, P + 0.1, pDep - 0.1]} /></mesh>
      <mesh position={[pMid, P / 2 - 0.05, KS.edgeZ - 0.02]} material={M.brick} receiveShadow><boxGeometry args={[pLen, P + 0.1, 0.06]} /></mesh>
      <Many list={coping} geo={BOX} mat={M.coping} />
      <mesh position={[pMid, P + 0.004, KS.edgeZ - 0.95]} rotation-x={-Math.PI / 2} material={M.yellow}><planeGeometry args={[pLen - 0.4, 0.12]} /></mesh>
      <mesh position={[KS.px1 + 0.85, P / 2 - 0.04, (KS.edgeZ + KS.backZ) / 2 - 0.05]} rotation-z={-Math.atan2(P, 1.7)} material={M.concrete} receiveShadow castShadow>
        <boxGeometry args={[Math.hypot(1.7, P) + 0.05, 0.12, pDep - 0.1]} />
      </mesh>

      {/* ---- the station building ---- */}
      <mesh position={[bMid, P + KS.wallH / 2, bzMid]} material={M.ochre} castShadow receiveShadow><BevelGeometry args={[bLen, KS.wallH, bDep]} radius={0.03} /></mesh>
      {/* maroon dado, plinth band and a cornice */}
      <mesh position={[bMid, P + 0.5, bzMid]} material={M.maroon} receiveShadow><BevelGeometry args={[bLen + 0.04, 1.0, bDep + 0.04]} radius={0.01} /></mesh>
      <mesh position={[bMid, P + KS.wallH - 0.12, bzMid]} material={M.cream} castShadow><BevelGeometry args={[bLen + 0.14, 0.16, bDep + 0.14]} radius={0.03} /></mesh>
      {/* the main gable roof: two tiled slopes, gable ends, the ridge of half-round tiles, timber fascia */}
      {[-1, 1].map((s) => (
        <group key={s} position={[bMid, ridgeY - Math.sin(slope) * slopeLen / 2 + 0.02, bzMid + s * Math.cos(slope) * slopeLen / 2]} rotation-x={s * slope}>
          <mesh material={M.tiles} castShadow receiveShadow><BevelGeometry args={[bLen + 0.9, 0.09, slopeLen]} radius={0.01} /></mesh>
          <mesh position={[0, -0.02, s * (slopeLen / 2 - 0.02)]} material={M.wood}><boxGeometry args={[bLen + 0.92, 0.18, 0.05]} /></mesh>
        </group>
      ))}
      {[KS.bx0 + 0.02, KS.bx1 - 0.02].map((x) => <mesh key={x} geometry={gable} position={[x + (x < bMid ? 0.1 : -0.1), P + KS.wallH, bzMid]} material={M.ochreEnd} castShadow />)}
      {[KS.bx0 - 0.44, KS.bx1 + 0.44].map((x) => (
        <group key={x}>
          {[-1, 1].map((s) => <mesh key={s} position={[x, ridgeY - Math.sin(slope) * slopeLen / 2 - 0.05, bzMid + s * Math.cos(slope) * slopeLen / 2]} rotation-x={s * slope} material={M.wood}><boxGeometry args={[0.05, 0.2, slopeLen]} /></mesh>)}
        </group>
      ))}
      <Many list={ridgeTiles} geo={RIDGE_TILE} mat={M.ridge} />
      {/* the verandah: tiled lean-to on rafters and a timber beam, turned columns on plinths, floor */}
      <group position={[bMid, (vY0 + vY1) / 2 + 0.06, (vZ0 + vZ1) / 2]} rotation-x={vSlope}>
        <mesh material={M.tilesV} castShadow receiveShadow><BevelGeometry args={[bLen + 0.5, 0.08, vLen]} radius={0.01} /></mesh>
      </group>
      <Bars list={rafters} geo={BOX} mat={M.wood} />
      <BevelBox args={[bLen + 0.3, 0.22, 0.16]} position={[bMid, P + 2.6, KS.verZ]} material={M.wood} radius={0.02} />
      <mesh position={[bMid, P + 2.62, vZ1 - 0.02]} rotation-x={vSlope} material={M.wood}><boxGeometry args={[bLen + 0.52, 0.2, 0.04]} /></mesh>
      {colX.map((x) => <mesh key={x} geometry={COLUMN} position={[x, P, KS.verZ]} scale={[1, 2.6 / 2.66, 1]} material={M.cream} castShadow receiveShadow />)}
      {colX.map((x) => <BevelBox key={`cb${x}`} args={[0.4, 0.12, 0.4]} position={[x, P + 0.06, KS.verZ]} material={M.maroon} />)}
      <mesh position={[bMid, P + 0.012, (KS.bz1 + KS.verZ) / 2 + 0.15]} material={M.concreteLight} receiveShadow><boxGeometry args={[bLen, 0.025, KS.verZ - KS.bz1 + 0.6]} /></mesh>
      {/* front: two doors, the ticket window (arched, with its counter slot), arched windows; a wall clock; benches */}
      <Door at={[KS.bx0 + 1.7, P, KS.bz1 + 0.01]} M={M} />
      <Door at={[KS.bx1 - 2.6, P, KS.bz1 + 0.01]} M={M} />
      {[KS.bx0 + 4.2, KS.bx0 + 6.1, KS.bx1 - 4.6, KS.bx1 - 0.9].map((x) => <ArchWindow key={x} at={[x, P + 1.0, KS.bz1 + 0.01]} M={M} />)}
      <BevelBox args={[0.5, 0.06, 0.3]} position={[KS.bx0 + 6.1, P + 0.98, KS.bz1 + 0.15]} material={M.wood} />
      <group position={[KS.bx0 + 5.15, P + 2.55, KS.bz1 + 0.03]}>
        <mesh rotation-x={Math.PI / 2} material={M.iron}><cylinderGeometry args={[0.24, 0.24, 0.07, 32]} /></mesh>
        <mesh position={[0, 0, 0.037]}><circleGeometry args={[0.21, 32]} /><meshStandardMaterial color="#f6f2e8" roughness={0.4} /></mesh>
        <mesh position={[0.05, 0.03, 0.045]} rotation-z={-1.0} material={M.iron}><boxGeometry args={[0.13, 0.016, 0.004]} /></mesh>
        <mesh position={[0, 0.08, 0.047]} rotation-z={0.1} material={M.iron}><boxGeometry args={[0.012, 0.17, 0.004]} /></mesh>
      </group>
      <Bench at={[KS.bx0 + 3.2, P, KS.bz1 + 0.75]} M={M} />
      <Bench at={[KS.bx1 - 3.9, P, KS.bz1 + 0.75]} M={M} />
      {/* back and end windows */}
      {[KS.bx0 + 2.5, bMid, KS.bx1 - 2.5].map((x) => <ArchWindow key={`r${x}`} at={[x, P + 1.0, KS.bz0 - 0.01]} yaw={Math.PI} M={M} />)}
      <ArchWindow at={[KS.bx0 - 0.01, P + 1.0, bzMid]} yaw={-Math.PI / 2} M={M} />
      <ArchWindow at={[KS.bx1 + 0.01, P + 1.0, bzMid]} yaw={Math.PI / 2} M={M} />

      {/* ---- the name board and the platform lamps ---- */}
      <NameBoard at={[KS.px0 + 1.9, P, KS.edgeZ - 1.7]} name={name} />
      <PlatformLamp at={[KS.bx1 + 1.2, P, KS.edgeZ - 1.35]} yaw={-Math.PI / 2} />
      <PlatformLamp at={[KS.px1 - 1.2, P, KS.edgeZ - 1.35]} yaw={-Math.PI / 2} />
      {/* a pair of fire buckets on a stand at the room's corner */}
      <group position={[R.rx0 - 0.35, P, R.rz1 + 0.1]}>
        <mesh position={[0, 0.6, -0.04]} material={M.redPaint}><boxGeometry args={[0.6, 1.2, 0.04]} /></mesh>
        {[-0.15, 0.15].map((x) => <mesh key={x} position={[x, 0.7, 0.08]} material={M.redPaint} castShadow><cylinderGeometry args={[0.11, 0.08, 0.22, 16, 1, true]} /></mesh>)}
      </group>

      {/* ---- the Kavach room ---- */}
      {/* floor, roof slab with drip edge and parapet */}
      <mesh position={[rMid, P + 0.03, rzMid]} material={M.floor} receiveShadow><boxGeometry args={[rLen - 0.1, 0.04, rDep - 0.1]} /></mesh>
      <BevelBox args={[rLen + 0.5, 0.16, rDep + 0.5]} position={[rMid, P + R.roomH + 0.08, rzMid]} material={M.concreteLight} radius={0.03} />
      {[[rMid, R.rz0 - 0.2, rLen + 0.5, 0.12], [rMid, R.rz1 + 0.2, rLen + 0.5, 0.12]].map(([x, z, w, d], i) => <BevelBox key={i} args={[w!, 0.32, d!]} position={[x!, P + R.roomH + 0.32, z!]} material={M.roomWall} radius={0.02} />)}
      {[R.rx0 - 0.2, R.rx1 + 0.2].map((x) => <BevelBox key={x} args={[0.12, 0.32, rDep + 0.5]} position={[x, P + R.roomH + 0.32, rzMid]} material={M.roomWall} radius={0.02} />)}
      {/* back and end walls (solid), with the dado */}
      <mesh position={[rMid, P + R.roomH / 2, R.rz0 + R.wall / 2]} material={M.roomWall} castShadow receiveShadow><BevelGeometry args={[rLen, R.roomH, R.wall]} radius={0.02} /></mesh>
      {[R.rx0 + R.wall / 2, R.rx1 - R.wall / 2].map((x) => <mesh key={x} position={[x, P + R.roomH / 2, rzMid]} material={M.roomWall} castShadow receiveShadow><BevelGeometry args={[R.wall, R.roomH, rDep]} radius={0.02} /></mesh>)}
      <mesh position={[rMid, P + 0.45, R.rz0 - 0.005]} material={M.roomDado}><boxGeometry args={[rLen + 0.02, 0.9, 0.02]} /></mesh>
      {[R.rx0 - 0.005, R.rx1 + 0.005].map((x) => <mesh key={x} position={[x, P + 0.45, rzMid]} material={M.roomDado}><boxGeometry args={[0.02, 0.9, rDep + 0.02]} /></mesh>)}
      {/* the near wall: turns see-through on roomOpen */}
      <mesh position={[rMid, P + R.roomH / 2, R.rz1 - R.wall / 2]} material={nearWall} castShadow={open < 0.5} receiveShadow><BevelGeometry args={[rLen, R.roomH, R.wall]} radius={0.02} /></mesh>
      <mesh position={[rMid, P + 0.45, R.rz1 + 0.005]} material={nearDado}><boxGeometry args={[rLen + 0.02, 0.9, 0.02]} /></mesh>
      {open < 0.6 && (
        <group>
          <mesh position={[R.rx0 + 1.2, P + 1.75, R.rz1 + 0.012]} material={M.danger}><planeGeometry args={[0.42, 0.42]} /></mesh>
          {/* a louvred vent high on the wall */}
          <BevelBox args={[0.7, 0.4, 0.06]} position={[R.rx1 - 1.2, P + 2.5, R.rz1 + 0.03]} material={M.greyDoor} radius={0.01} />
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[R.rx1 - 1.2, P + 2.36 + i * 0.07, R.rz1 + 0.07]} rotation-x={0.6} material={M.iron}><boxGeometry args={[0.62, 0.012, 0.05]} /></mesh>)}
        </group>
      )}
      {/* east wall: the steel louvred door with its hood, the cable entry gland box, an earthing strip */}
      <group position={[R.rx1 + 0.005, P, rzMid - 0.7]} rotation-y={Math.PI / 2}>
        <BevelBox args={[1.05, 2.2, 0.05]} position={[0, 1.1, 0]} material={M.greyDoor} radius={0.01} />
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, 0.3 + i * 0.06, 0.03]} rotation-x={0.6} material={M.iron}><boxGeometry args={[0.8, 0.01, 0.05]} /></mesh>)}
        <mesh position={[0.38, 1.05, 0.05]} material={M.steel}><boxGeometry args={[0.04, 0.24, 0.04]} /></mesh>
        <mesh geometry={CHAJJA} position={[0, 2.5, 0]} scale={[1.5, 1, 1]} material={M.concreteLight} castShadow />
        <mesh position={[0, 0.05, 0.4]} material={M.concreteLight}><boxGeometry args={[1.4, 0.1, 0.8]} /></mesh>
      </group>
      <group position={[R.rx1 + 0.01, trayY, trayZ]}>
        <BevelBox args={[0.12, 0.34, 0.5]} position={[0.06, 0, 0]} material={M.greyDoor} radius={0.01} />
        {[-0.1, 0.1].map((z) => <mesh key={z} position={[0.14, 0.03, z]} rotation-z={Math.PI / 2} material={M.rubber}><cylinderGeometry args={[0.04, 0.04, 0.05, 12]} /></mesh>)}
      </group>
      <mesh position={[R.rx1 + 0.012, P + 1.6, R.rz0 + 0.35]} material={M.copper}><boxGeometry args={[0.012, 3.2, 0.035]} /></mesh>
      {/* back wall: two split-AC outdoor units, a rain-water pipe from the roof */}
      <AcUnit at={[R.rx0 + 1.6, P + 2.0, R.rz0 - 0.01]} yaw={Math.PI} M={M} t={f} />
      <AcUnit at={[R.rx0 + 3.5, P + 2.0, R.rz0 - 0.01]} yaw={Math.PI} M={M} t={f + 7} />
      <Tube pts={[[R.rx1 - 0.25, P + R.roomH + 0.2, R.rz0 - 0.25], [R.rx1 - 0.25, P + R.roomH - 0.2, R.rz0 - 0.1], [R.rx1 - 0.25, P + 0.3, R.rz0 - 0.1], [R.rx1 - 0.25, P + 0.08, R.rz0 - 0.3]]} r={0.05} mat={M.iron} seg={30} />
      {/* inside: racks with glass doors, modules and LEDs, a battery bank, a UPS, the overhead cable ladder, a tube light, an extinguisher */}
      {cabX.map((x) => (
        <group key={x} position={[x, P, cabZ]}>
          {/* an open frame: back, two sides, top; the modules show through the glass door */}
          <mesh position={[0, 1.065, -0.38]} material={M.rack} castShadow><boxGeometry args={[0.62, 2.05, 0.04]} /></mesh>
          {[-0.29, 0.29].map((x) => <mesh key={x} position={[x, 1.065, 0]} material={M.rack} castShadow><boxGeometry args={[0.04, 2.05, 0.8]} /></mesh>)}
          <BevelBox args={[0.62, 0.08, 0.8]} position={[0, 2.06, 0]} material={M.rack} radius={0.01} />
          <mesh position={[0, 0.12, 0]} material={M.rack}><boxGeometry args={[0.62, 0.1, 0.8]} /></mesh>
          {/* the door frame round the glass */}
          {[-0.27, 0.27].map((x) => <mesh key={`d${x}`} position={[x, 1.07, 0.4]} material={M.rack}><boxGeometry args={[0.05, 1.9, 0.025]} /></mesh>)}
          {[0.14, 1.99].map((y) => <mesh key={`h${y}`} position={[0, y, 0.4]} material={M.rack}><boxGeometry args={[0.56, 0.05, 0.025]} /></mesh>)}
          {/* the vertical mounting rails */}
          {[-0.24, 0.24].map((x) => <mesh key={`r${x}`} position={[x, 1.07, 0.3]} material={M.steel}><boxGeometry args={[0.02, 1.85, 0.03]} /></mesh>)}
          <BevelBox args={[0.64, 0.06, 0.82]} position={[0, 0.03, 0]} material={M.rubber} radius={0.01} />
          <mesh position={[0, 1.07, 0.405]} material={M.rackGlass}><planeGeometry args={[0.5, 1.85]} /></mesh>
          <mesh position={[0, 2.03, 0.402]} material={M.perf}><planeGeometry args={[0.58, 0.12]} /></mesh>
          <mesh position={[0.27, 1.1, 0.42]} material={M.steel}><boxGeometry args={[0.025, 0.24, 0.03]} /></mesh>
        </group>
      ))}
      <Many list={modules.out} geo={BOX} mat={M.module} />
      <Many list={modules.dark} geo={BOX} mat={M.moduleDark} />
      <instancedMesh ref={ledRef} args={[BOX, undefined, modules.leds.length]} frustumCulled={false}>
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <Many list={cells} geo={BOX} mat={M.battery} />
      {[0, 1, 2].map((row) => <mesh key={row} position={[R.rx0 + 4.25, P + 0.09 + row * 0.42, cabZ - 0.05]} material={M.iron}><boxGeometry args={[1.3, 0.04, 0.4]} /></mesh>)}
      {[-0.65, 0.65].map((dx) => <mesh key={dx} position={[R.rx0 + 4.25 + dx, P + 0.65, cabZ - 0.05]} material={M.iron}><boxGeometry args={[0.04, 1.3, 0.4]} /></mesh>)}
      <BevelBox args={[0.6, 1.4, 0.65]} position={[R.rx1 - 0.62, P + 0.7, cabZ - 0.05]} material={M.acBody} radius={0.02} />
      <mesh position={[R.rx1 - 0.62, P + 1.15, cabZ + 0.28]}><planeGeometry args={[0.32, 0.14]} /><meshBasicMaterial color={ledOn > 0 ? "#5cd0ff" : "#1a2228"} toneMapped={false} /></mesh>
      {[-0.06, 0.06].map((dz) => <mesh key={dz} position={[(R.rx0 + R.rx1) / 2, P + 2.55, cabZ + 0.05 + dz * 3.3]} material={M.galv}><boxGeometry args={[rLen - 0.6, 0.05, 0.03]} /></mesh>)}
      <Bars list={ladderRungs} geo={BOX} mat={M.galv} shadow={false} />
      <Tube pts={[[R.rx1 - 0.25, trayY + 0.02, trayZ], [R.rx1 - 0.6, trayY + 0.0, trayZ - 0.8], [R.rx1 - 1.0, P + 2.6, cabZ + 0.05], [R.rx0 + 0.75, P + 2.6, cabZ + 0.05], [R.rx0 + 0.75, P + 2.08, cabZ]]} r={0.025} mat={M.cable} seg={60} />
      <mesh position={[rMid, P + R.roomH - 0.05, rzMid + 0.3]} material={M.tube}><boxGeometry args={[1.2, 0.04, 0.05]} /></mesh>
      {open > 0 && <pointLight position={[rMid, P + 2.6, rzMid + 0.5]} intensity={6 * open} distance={7} decay={1.5} color="#eef4ff" />}
      <group position={[R.rx0 + 0.45, P + 0.15, R.rz1 - R.wall - 0.25]}>
        <mesh geometry={EXTING} material={M.redPaint} castShadow />
        <mesh position={[0.05, 0.64, 0]} material={M.iron}><boxGeometry args={[0.1, 0.05, 0.03]} /></mesh>
        <Tube pts={[[0.03, 0.6, 0.02], [0.12, 0.45, 0.06], [0.11, 0.2, 0.07]]} r={0.012} mat={M.rubber} seg={12} />
      </group>

      {/* ---- the cable tray to the tower, on two posts ---- */}
      <group>
        <mesh position={[(trayX0 + trayX1) / 2, trayY - 0.06, trayZ - 0.2]} material={M.galv} castShadow><boxGeometry args={[trayX1 - trayX0, 0.12, 0.03]} /></mesh>
        <mesh position={[(trayX0 + trayX1) / 2, trayY - 0.06, trayZ + 0.2]} material={M.galv} castShadow><boxGeometry args={[trayX1 - trayX0, 0.12, 0.03]} /></mesh>
        <Many list={trayRungs} geo={BOX} mat={M.galv} shadow={false} />
        {[R.rx1 + 1.8, KS.px1 + 1.6].map((x, i) => {
          const base = x < KS.px1 ? P : 0;
          return (
            <group key={x}>
              <mesh position={[x, (base + trayY) / 2 - 0.06, trayZ]} material={M.galv} castShadow><boxGeometry args={[0.08, trayY - base, 0.08]} /></mesh>
              <mesh position={[x, trayY - 0.13, trayZ]} material={M.galv}><boxGeometry args={[0.06, 0.04, 0.5]} /></mesh>
              <BevelBox args={[0.3, 0.12, 0.3]} position={[x, base + 0.06, trayZ]} material={M.concreteLight} key={i} />
            </group>
          );
        })}
        {trayCables.map((p, i) => <Tube key={i} pts={p} r={0.022} mat={M.cable} seg={60} />)}
      </group>

      {/* ---- the tower compound: gravel, fence, the tower ---- */}
      <mesh position={[(KS.fx0 + KS.fx1) / 2, 0.01, (KS.fz0 + KS.fz1) / 2]} rotation-x={-Math.PI / 2} material={M.gravel} receiveShadow><planeGeometry args={[KS.fx1 - KS.fx0, KS.fz1 - KS.fz0]} /></mesh>
      <Many list={fence.posts} geo={CYL} mat={M.galv} />
      <Bars list={fence.rails} geo={CYL} mat={M.galv} />
      <Bars list={fence.arms} geo={CYL} mat={M.galv} shadow={false} />
      <Bars list={wireStrands} geo={CYL} mat={M.iron} shadow={false} />
      {fence.panels.map((p, i) => (
        <mesh key={i} position={p.p} rotation-y={p.yaw} material={M.fenceMesh} castShadow><planeGeometry args={[p.w, 1.85]} /></mesh>
      ))}
      {/* the gate leaf, standing ajar */}
      <group position={[KS.fx0, 0, lerp(KS.fz1, KS.fz0, 1 / 3)]} rotation-y={0.5}>
        <mesh position={[0, 1.0, -0.86]} rotation-y={Math.PI / 2} material={M.fenceMesh}><planeGeometry args={[1.7, 1.8]} /></mesh>
        {[0.1, 1.9].map((y) => <mesh key={y} position={[0, y, -0.86]} material={M.green}><boxGeometry args={[0.04, 0.05, 1.75]} /></mesh>)}
        {[0, -1.72].map((z) => <mesh key={z} position={[0, 1.0, z]} material={M.green}><boxGeometry args={[0.05, 1.85, 0.05]} /></mesh>)}
      </group>
      {tower && <RadioTower at={KS.tower} waves={waves} t={f} />}
    </group>
  );
};

export default {};
