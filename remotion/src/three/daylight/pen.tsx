// The ballpoint pen (first made for v-20261201-72, László Bíró's ballpoint): a clear hexagonal pen with a full blue
// ink tube, a hand that holds it, a ruled notebook whose ink line grows, a classroom desk by a sunny window; an old
// editor's desk with a fountain pen that blots and smears; a rain-wet cobbled street with a puddle, glass marbles
// and a wet trail; the pen's tip cut open (brass socket, steel ball that turns, ink film, the line it leaves); a
// stationery shop counter with a heap of pens. Units: centimetres. Pure functions of the frame; figures come in as
// props (from `params.fig`), never typed here.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { concreteMap } from "./materials";
import { mottleMap, TableTop } from "./pin";
import type { V3 } from "./stage";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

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
function blotches(g: CanvasRenderingContext2D, seed: string, w: number, h: number, n: number, a: number, cols = ["#000000", "#ffffff"]) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + random(`${seed}a${i}`) * 0.6);
    g.fillStyle = cols[i % cols.length]!;
    const r = 3 + random(`${seed}r${i}`) * 22;
    g.beginPath(); g.ellipse(random(`${seed}x${i}`) * w, random(`${seed}y${i}`) * h, r, r * 0.7, random(`${seed}t${i}`) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}

// ---- materials ---------------------------------------------------------------------------------------

const M = {
  clear: new THREE.MeshStandardMaterial({ color: "#eef4f8", transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.1, depthWrite: false }),
  ink: new THREE.MeshStandardMaterial({ color: "#1840d8", roughness: 0.3, emissive: "#0a2aa8", emissiveIntensity: 0.45 }),
  inkWet: new THREE.MeshStandardMaterial({ color: "#1a35a0", roughness: 0.15, metalness: 0.1 }),
  cap: new THREE.MeshStandardMaterial({ color: "#1f4fd1", roughness: 0.4 }),
  tube: new THREE.MeshStandardMaterial({ color: "#e9eef2", transparent: true, opacity: 0.14, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false }),
  inkIn: new THREE.MeshStandardMaterial({ color: "#1840d8", roughness: 0.3, emissive: "#0a2aa8", emissiveIntensity: 0.45, side: THREE.DoubleSide }),
  tubeSeen: new THREE.MeshStandardMaterial({ color: "#dfe8ee", transparent: true, opacity: 0.35, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false }),
  body: new THREE.MeshStandardMaterial({ color: "#e8f1f6", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  brassIn: new THREE.MeshStandardMaterial({ color: "#c9a24f", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide }),
  brass: new THREE.MeshStandardMaterial({ color: "#c9a24f", metalness: 0.85, roughness: 0.3 }),
  steel: new THREE.MeshStandardMaterial({ color: "#d8dce2", metalness: 0.8, roughness: 0.18 }),
  skin: new THREE.MeshStandardMaterial({ color: "#9a6446", roughness: 0.55 }),
  sleeve: new THREE.MeshStandardMaterial({ color: "#f2f2ee", roughness: 0.9 }),
  black: new THREE.MeshStandardMaterial({ color: "#16161a", roughness: 0.25, metalness: 0.2 }),
  gold: new THREE.MeshStandardMaterial({ color: "#d9b24a", metalness: 0.95, roughness: 0.22 }),
  cut: new THREE.MeshStandardMaterial({ color: "#c94a32", roughness: 0.55 }),
};

// ---- the pen -----------------------------------------------------------------------------------------

export const PEN = { len: 14.5, r: 0.42, tip: 1.3 };

/** A clear hexagonal ballpoint, its point at the local origin and its body up +y: a full blue ink tube inside,
 * a brass tip with a steel ball at the point, a blue end plug; `ink` 0..1 how full the tube is */
export const BallPen: React.FC<{ ink?: number }> = ({ ink = 0.85 }) => {
  const L = PEN.len, t = PEN.tip;
  const inkLen = (L - t - 1.2) * ink;
  return (
    <group>
      <mesh position={[0, 0.06, 0]} material={M.steel}><sphereGeometry args={[0.07, 16, 12]} /></mesh>
      <mesh position={[0, t / 2 + 0.05, 0]} material={M.brass} castShadow><cylinderGeometry args={[0.2, 0.07, t, 24]} /></mesh>
      <mesh position={[0, t + 0.9, 0]} material={M.clear}><cylinderGeometry args={[0.32, 0.22, 1.8, 6]} /></mesh>
      <mesh position={[0, t + 1.8 + (L - t - 1.8) / 2, 0]} material={M.clear} castShadow><cylinderGeometry args={[PEN.r, PEN.r, L - t - 1.8, 6]} /></mesh>
      {/* the ink tube: clear plastic, filled with blue ink up to `ink` */}
      <mesh position={[0, t + (L - t) / 2, 0]} material={M.tube}><cylinderGeometry args={[0.23, 0.23, L - t - 0.4, 16]} /></mesh>
      <mesh position={[0, t + 0.2 + inkLen / 2, 0]} material={M.ink}><cylinderGeometry args={[0.2, 0.2, inkLen, 16]} /></mesh>
      <mesh position={[0, L + 0.25, 0]} material={M.cap} castShadow><cylinderGeometry args={[0.3, 0.32, 0.6, 16]} /></mesh>
    </group>
  );
};

/** A hand holding a pen: the pen's point at the local origin, its body up +y tilted by the hand; a sleeve runs off
 * toward +x+y so the arm comes in from the edge of the frame */
export const PenHand: React.FC<{ at: V3; tilt?: number; yaw?: number; ink?: number }> = ({ at, tilt = 0.35, yaw = 0, ink }) => (
  <group position={at} rotation-y={yaw}>
    <group rotation-z={-tilt}>
      <BallPen ink={ink} />
      {/* fingers round the grip: thumb in front, index on top, middle under */}
      <mesh position={[0.55, 3.2, 0.5]} rotation-z={0.5} material={M.skin} castShadow><capsuleGeometry args={[0.62, 3.6, 8, 16]} /></mesh>
      <mesh position={[-0.2, 3.9, -0.55]} rotation-z={0.2} rotation-x={0.3} material={M.skin} castShadow><capsuleGeometry args={[0.6, 4.2, 8, 16]} /></mesh>
      <mesh position={[0.9, 2.6, -0.7]} rotation-z={0.9} material={M.skin} castShadow><capsuleGeometry args={[0.6, 3.0, 8, 16]} /></mesh>
      <mesh position={[0.7, 4.0, 0.95]} material={M.skin} castShadow><sphereGeometry args={[0.35, 12, 10]} /></mesh>
      {/* the palm and the back of the hand */}
      <mesh position={[3.2, 6.4, 0]} rotation-z={0.7} material={M.skin} castShadow scale={[1, 1.35, 0.6]}><sphereGeometry args={[3.0, 24, 18]} /></mesh>
      {/* the wrist and a school-shirt sleeve going off frame */}
      <mesh position={[6.6, 10.5, 0]} rotation-z={0.75} material={M.skin} castShadow><cylinderGeometry args={[1.7, 1.9, 5, 20]} /></mesh>
      <mesh position={[11.5, 16.4, 0]} rotation-z={0.75} material={M.sleeve} castShadow><cylinderGeometry args={[2.6, 2.6, 13, 24]} /></mesh>
    </group>
  </group>
);

/** a clear glass tumbler used as a pen cup (bottom at y=0), with a thick base */
export const PenCup: React.FC<{ at: V3; r?: number; h?: number }> = ({ at, r = 4, h = 10 }) => (
  <group position={at}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 0.92, h, 40, 1, true]} /><meshStandardMaterial color="#e6f0f4" transparent opacity={0.18} roughness={0.04} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
    <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[r * 0.92, r * 0.92, 0.8, 40]} /><meshStandardMaterial color="#d8e6ec" transparent opacity={0.45} roughness={0.05} /></mesh>
    <mesh position={[0, h, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[r, 0.08, 8, 48]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.5} roughness={0.05} /></mesh>
  </group>
);

/** a short figure like "100B" (from params.fig) as the Indian count the voice reads ("10,000 करोड़"), by code */
export function croreText(fig: string): string {
  const m = fig.replace(/,/g, "").match(/([0-9.]+)\s*([KMBT]?)/);
  if (!m) return fig;
  const mult: Record<string, number> = { "": 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 };
  const v = parseFloat(m[1]!) * (mult[m[2] ?? ""] ?? 1);
  const cr = v / 1e7;
  return cr >= 1 ? `${Math.round(cr).toLocaleString("en-IN")} करोड़` : fig;
}

// ---- paper and ink ------------------------------------------------------------------------------------

function notebookTex() {
  return canvasTex("notebook", 1024, 1400, (g) => {
    g.fillStyle = "#f7f4ea"; g.fillRect(0, 0, 1024, 1400);
    blotches(g, "nb", 1024, 1400, 260, 0.05, ["#b8ad90", "#ffffff"]);
    g.strokeStyle = "#7fa6d6"; g.lineWidth = 3;
    for (let y = 140; y < 1400; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
    g.strokeStyle = "#d9605a"; g.lineWidth = 4; g.beginPath(); g.moveTo(130, 0); g.lineTo(130, 1400); g.stroke();
    // lines already written above: blue handwriting squiggles, no digits
    g.strokeStyle = "#2a3fa8"; g.lineWidth = 4; g.lineCap = "round";
    for (let row = 0; row < 6; row++) {
      const y = 140 + row * 52 - 12;
      g.beginPath();
      for (let x = 160; x < 880 - (row % 3) * 120; x += 6) {
        const yy = y + Math.sin(x * 0.21 + row) * 9 + Math.sin(x * 0.07 + row * 2) * 5;
        if (x === 160) g.moveTo(x, yy); else g.lineTo(x, yy);
        if (random(`gap${row}${x}`) < 0.03) { g.stroke(); g.beginPath(); x += 18; g.moveTo(x, yy); }
      }
      g.stroke();
    }
  });
}

/** An open ruled notebook lying on a desk (top at y=0), its pages `w` × `d` */
export const Notebook: React.FC<{ at: V3; w?: number; d?: number; yaw?: number }> = ({ at, w = 17, d = 24, yaw = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: notebookTex(), roughness: 0.9 }), []);
  return (
    <group position={at} rotation-y={yaw}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 + 0.1), 0.35, 0]} rotation-z={s * -0.03} material={mat} receiveShadow castShadow>
          <boxGeometry args={[w, 0.6, d]} />
        </mesh>
      ))}
      <mesh position={[0, 0.15, 0]}><boxGeometry args={[2 * w + 1.4, 0.3, d + 1]} /><meshStandardMaterial color="#2c4f86" roughness={0.6} /></mesh>
    </group>
  );
};

/** a line of ink along +x from `from`, drawn to `len` (a wobbling handwritten line), lying on a surface */
export const InkLine: React.FC<{ from: V3; len: number; w?: number; wet?: boolean; smear?: number }> = ({ from, len, w = 0.09, wet = false, smear = 0 }) => {
  if (len <= 0.02) return null;
  const n = Math.max(2, Math.ceil(len / 0.25));
  return (
    <group position={from}>
      {Array.from({ length: n }, (_, i) => {
        const x0 = (i / n) * len, seg = len / n;
        const z = Math.sin((x0 + seg / 2) * 2.1) * 0.12 + Math.sin(x0 * 0.7) * 0.08;
        const sw = w * (1 + smear * (2 + 6 * Math.max(0, Math.sin(x0 * 1.7))));
        return (
          <mesh key={i} position={[x0 + seg / 2, 0.01, z + smear * 0.4]} rotation-x={-Math.PI / 2} material={wet ? M.inkWet : M.ink}>
            <planeGeometry args={[seg * 1.05, sw]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a blot of ink swelling on paper, `k` 0..1 */
export const Blot: React.FC<{ at: V3; k: number; r?: number }> = ({ at, k, r = 0.9 }) =>
  k <= 0.01 ? null : (
    <group position={at}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.cos(i * 1.3) * r * 0.45 * k, 0.012 + i * 0.001, Math.sin(i * 1.3) * r * 0.35 * k]} rotation-x={-Math.PI / 2} material={M.inkWet} scale={[1, 0.8, 1]}>
          <circleGeometry args={[r * k * (0.5 + 0.2 * Math.sin(i * 2.3)), 28]} />
        </mesh>
      ))}
    </group>
  );

/** a black fountain pen with a gold nib, its nib point at the local origin, body up +y (tilt by the parent) */
export const FountainPen: React.FC = () => (
  <group>
    <mesh position={[0, 0.9, 0]} material={M.gold} castShadow scale={[1, 1, 0.35]}><coneGeometry args={[0.45, 1.8, 24]} /></mesh>
    <mesh position={[0, 1.35, 0.17]} material={M.black}><boxGeometry args={[0.03, 0.9, 0.02]} /></mesh>
    <mesh position={[0, 2.3, 0]} material={M.black} castShadow><cylinderGeometry args={[0.5, 0.42, 1.4, 24]} /></mesh>
    <mesh position={[0, 7.5, 0]} material={M.black} castShadow><cylinderGeometry args={[0.62, 0.55, 9, 24]} /></mesh>
    <mesh position={[0, 3.2, 0]} material={M.gold}><torusGeometry args={[0.52, 0.06, 8, 24]} /></mesh>
    <mesh position={[0, 12.2, 0]} material={M.black} castShadow><sphereGeometry args={[0.62, 20, 14]} /></mesh>
  </group>
);

/** a dark jacket sleeve with a white cuff, lying along +x (its end at the origin) */
export const Sleeve: React.FC<{ at: V3; yaw?: number }> = ({ at, yaw = 0 }) => (
  <group position={at} rotation-y={yaw}>
    <mesh position={[14, 3, 0]} rotation-z={Math.PI / 2 - 0.12} castShadow><cylinderGeometry args={[3.4, 3.0, 26, 24]} /><meshStandardMaterial color="#2c2f3a" roughness={0.85} /></mesh>
    <mesh position={[0.6, 2.4, 0]} rotation-z={Math.PI / 2 - 0.12} material={M.sleeve} castShadow><cylinderGeometry args={[2.7, 2.7, 1.6, 24]} /></mesh>
  </group>
);

function letterTex() {
  return canvasTex("letter", 1024, 1400, (g) => {
    g.fillStyle = "#efe6cf"; g.fillRect(0, 0, 1024, 1400);
    blotches(g, "lt", 1024, 1400, 300, 0.06, ["#a8936a", "#ffffff"]);
    g.strokeStyle = "#1c2346"; g.lineWidth = 4; g.lineCap = "round";
    for (let row = 0; row < 9; row++) {
      const y = 160 + row * 70;
      g.beginPath();
      for (let x = 110; x < 900 - (row % 4) * 90; x += 6) {
        const yy = y + Math.sin(x * 0.19 + row * 3) * 10 + Math.sin(x * 0.05 + row) * 6;
        if (x === 110) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
  });
}
/** a written sheet (old handwriting) lying flat */
export const Letter: React.FC<{ at: V3; w?: number; d?: number; yaw?: number }> = ({ at, w = 21, d = 29, yaw = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: letterTex(), roughness: 0.9 }), []);
  return <mesh position={[at[0], at[1] + 0.02, at[2]]} rotation={[-Math.PI / 2, 0, yaw]} material={mat} receiveShadow><planeGeometry args={[w, d]} /></mesh>;
};

/** a squat glass ink bottle with dark ink */
export const InkBottle: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 2.4, 0]} castShadow><boxGeometry args={[5, 4.8, 5]} /><meshStandardMaterial color="#1b2340" roughness={0.08} metalness={0.3} /></mesh>
    <mesh position={[0, 5.4, 0]} material={M.black}><cylinderGeometry args={[1.3, 1.3, 1.4, 20]} /></mesh>
  </group>
);

// ---- the street ----------------------------------------------------------------------------------------

function cobbleTex2() {
  return canvasTex("cobbles2", 1024, 1024, (g) => {
    g.fillStyle = "#4a4640"; g.fillRect(0, 0, 1024, 1024);
    const s = 64;
    for (let r = 0; r < 1024 / s + 1; r++) for (let c = -1; c < 1024 / s + 1; c++) {
      const x = c * s + (r % 2 ? s / 2 : 0) + (random(`cx${r}${c}`) - 0.5) * 8, y = r * s + (random(`cy${r}${c}`) - 0.5) * 8;
      const v = 95 + Math.floor(random(`cv${r}${c}`) * 60);
      g.fillStyle = `rgb(${v},${v - 6},${v - 14})`;
      g.beginPath(); g.ellipse(x + s / 2, y + s / 2, s * 0.45, s * 0.42, random(`ca${r}${c}`), 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,0.18)";
      g.beginPath(); g.ellipse(x + s / 2 - 8, y + s / 2 - 8, s * 0.2, s * 0.14, 0.4, 0, TAU); g.fill();
    }
  }, [24, 13]);
}
function facadeTex(col: string, seed: string) {
  return canvasTex(`facade-${seed}`, 512, 1024, (g) => {
    g.fillStyle = col; g.fillRect(0, 0, 512, 1024);
    blotches(g, seed, 512, 1024, 300, 0.1);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 50 + c * 160, y = 120 + r * 230;
      g.fillStyle = "#e9e2d0"; g.fillRect(x - 10, y - 10, 110, 170);
      g.fillStyle = "#2d3a48"; g.fillRect(x, y, 90, 150);
      g.fillStyle = "#e9e2d0"; g.fillRect(x + 42, y, 6, 150); g.fillRect(x, y + 60, 90, 6);
    }
  });
}
/** a narrow lane after rain: cobbles (top at y=0) and two rows of old houses along x, their fronts at z = ±100
 * (kept inside the sky dome: the camera stays within ~280 of the origin) */
export const OldStreet: React.FC = () => {
  const cob = useMemo(() => new THREE.MeshStandardMaterial({ map: cobbleTex2(), roughness: 0.55, metalness: 0.05 }), []);
  const fronts = ["#c9a77a", "#9fb3a2", "#d6c2a0", "#b58a76"];
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={cob} receiveShadow><planeGeometry args={[1200, 640]} /></mesh>
      {[-1, 1].map((side) => fronts.map((c, i) => (
        <mesh key={`${side}${i}`} position={[-225 + i * 150, 225, side * 120]} rotation-y={side > 0 ? Math.PI : 0} castShadow receiveShadow>
          <boxGeometry args={[148, 450, 40]} />
          <meshStandardMaterial map={facadeTex(c, `f${side}${i}`)} roughness={0.9} />
        </mesh>
      )))}
    </group>
  );
};

/** a puddle on the cobbles: a dark sheet of water that mirrors the sky */
export const Puddle: React.FC<{ at: V3; r?: number }> = ({ at, r = 40 }) => (
  <group position={at}>
    <mesh position={[0, 0.3, 0]} rotation-x={-Math.PI / 2} scale={[1, 0.6, 1]} receiveShadow>
      <circleGeometry args={[r, 48]} />
      <meshStandardMaterial color="#4b5d70" roughness={0.04} metalness={0.7} />
    </mesh>
    {[0.7, 0.85].map((s, i) => (
      <mesh key={i} position={[r * 0.2 * i, 0.32, 0]} rotation-x={-Math.PI / 2} scale={[s, 0.6 * s, 1]}>
        <ringGeometry args={[r * 0.95, r, 48]} />
        <meshBasicMaterial color="#c9d6e2" transparent opacity={0.25} toneMapped={false} />
      </mesh>
    ))}
  </group>
);

const marbleCols = ["#2f7fd1", "#d23d3d", "#2fae6a", "#e2b12f", "#8f4fd1"];
/** a glass marble of radius `r` resting at `at` (its centre at y=r), turned by `roll` about z */
export const Marble: React.FC<{ at: V3; r?: number; i?: number; roll?: number; wet?: number }> = ({ at, r = 0.8, i = 0, roll = 0, wet = 0 }) => (
  <group position={[at[0], at[1] + r, at[2]]} rotation-z={-roll}>
    <mesh castShadow><sphereGeometry args={[r, 32, 24]} /><meshStandardMaterial color="#dfeaf2" transparent opacity={0.55} roughness={0.02 + 0.05 * (1 - wet)} metalness={0.2} /></mesh>
    <mesh rotation-x={0.6} scale={[0.18, 0.75, 0.5]}><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color={marbleCols[i % marbleCols.length]!} roughness={0.3} /></mesh>
    <mesh position={[-r * 0.35, r * 0.4, r * 0.55]}><sphereGeometry args={[r * 0.12, 10, 8]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
  </group>
);

/** the wet trail a rolling marble leaves on dry stones, from `from` along +x for `len` */
export const WetTrail: React.FC<{ from: V3; len: number; w?: number }> = ({ from, len, w = 0.7 }) =>
  len <= 0.05 ? null : (
    <mesh position={[from[0] + len / 2, from[1] + 0.05, from[2]]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[len, w]} />
      <meshStandardMaterial color="#14120f" transparent opacity={0.85} roughness={0.04} metalness={0.5} />
    </mesh>
  );

/** a brass plate on a door frame with a name (no figures), facing +z */
export const DoorPlate: React.FC<{ at: V3; lines: string[] }> = ({ at, lines }) => {
  const tex = canvasTex(`door-${lines.join("|")}`, 1024, 512, (g) => {
    g.fillStyle = "#c39a45"; g.fillRect(0, 0, 1024, 512);
    blotches(g, "dp", 1024, 512, 120, 0.12);
    g.strokeStyle = "#5a4214"; g.lineWidth = 16; g.strokeRect(20, 20, 984, 472);
    g.fillStyle = "#2e2108"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 150px Georgia, serif"; g.fillText(lines[0] ?? "", 512, 200);
    g.font = "italic 80px Georgia, serif"; g.fillText(lines[1] ?? "", 512, 370);
  });
  return (
    <group position={at}>
      <mesh position={[0, -60, -2]} castShadow><boxGeometry args={[150, 260, 6]} /><meshStandardMaterial color="#4a2c1a" roughness={0.6} /></mesh>
      <mesh><planeGeometry args={[80, 40]} /><meshStandardMaterial map={tex} metalness={0.5} roughness={0.35} /></mesh>
    </group>
  );
};

// ---- the tip, cut open (units: the ball's radius is 1) ------------------------------------------------

/** The ballpoint's tip cut in half toward the viewer (+z): a brass socket narrowing to a lip round the steel ball,
 * the ink channel and the clear tube of blue ink above, an ink film on the ball's top. The ball's centre is at the
 * origin; `spin` turns it (radians, about z), `seat` 0..1 lifts it up against the lip (sealed), `film` 0..1 the ink
 * on its top, `inkOn` 0..1 the ink in the tube. */
export const TipSection: React.FC<{ spin?: number; seat?: number; film?: number; inkOn?: number; ballY?: number }> = ({ spin = 0, seat = 0, film = 1, inkOn = 1, ballY = 0 }) => {
  const half = (a: number, b: number, h: number, y: number, mat: THREE.Material, inner = false) => (
    <mesh position={[0, y, 0]} material={mat} castShadow={!inner}>
      <cylinderGeometry args={[a, b, h, 48, 1, true, Math.PI / 2, Math.PI]} />
    </mesh>
  );
  const bm = useMemo(() => {
    const t = canvasTex("balltex3", 512, 256, (g) => {
      g.fillStyle = "#d6dbe1"; g.fillRect(0, 0, 512, 256);
      blotches(g, "ball", 512, 256, 80, 0.08);
      g.fillStyle = "#59606c"; g.fillRect(124, 0, 8, 256); g.fillRect(380, 0, 8, 256);
    });
    return new THREE.MeshStandardMaterial({ map: t, metalness: 0.75, roughness: 0.2 });
  }, []);
  const gap = 0.12 * (1 - seat);
  return (
    <group>
      {/* brass socket: a cone shell from the lip (just under the ball's equator) up to the channel */}
      {half(1.9, 1.05, 3.2, 1.9, M.brassIn)}
      {half(1.6, 0.98, 3.2, 1.9, M.brassIn, true)}
      {half(0.86, 0.9, 0.5, -0.45 + gap * 0.3, M.brassIn)}
      {/* the cut faces painted section red */}
      {/* the outer taper of the tip */}
      {half(2.9, 1.9, 3.5, 5.0, M.brassIn)}
      {/* the clear ink tube and the ink */}
      {half(1.6, 1.6, 14, 13.7, M.tubeSeen)}
      {/* the clear pen body round it, cut open the same way */}
      {half(4.6, 3.0, 6, 9.7, M.body)}
      {half(4.6, 4.6, 26, 25.7, M.body)}
      {inkOn > 0 && <mesh position={[0, 6.7 + 15 * inkOn, -0.05]} material={M.inkIn}><cylinderGeometry args={[1.3, 1.3, 30 * inkOn, 32, 1, false, Math.PI / 2, Math.PI]} /></mesh>}
      {inkOn > 0 && <mesh position={[0, 2.0, -0.05]} material={M.inkIn}><cylinderGeometry args={[0.8, 0.5, 3.2, 32, 1, false, Math.PI / 2, Math.PI]} /></mesh>}
      {/* the ball */}
      <group position={[0, ballY + gap, 0]}>
        <mesh rotation-z={spin} material={bm} castShadow><sphereGeometry args={[1, 48, 32]} /></mesh>
        {film > 0.01 && (
          <mesh material={M.ink} scale={1.03}>
            <sphereGeometry args={[1, 48, 24, 0, TAU, 0, Math.PI * 0.42 * film]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** paper under the cut tip, with the line the ball leaves (`len` along -x from the ball) */
export const TipPaper: React.FC<{ y: number; len: number }> = ({ y, len }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasTex("tippaper", 512, 512, (g) => {
    g.fillStyle = "#f6f3ea"; g.fillRect(0, 0, 512, 512); blotches(g, "tp", 512, 512, 200, 0.06, ["#b9ae94", "#ffffff"]);
    g.strokeStyle = "#8fb1dc"; g.lineWidth = 6; for (let i = 40; i < 512; i += 120) { g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  }, [3, 3]), roughness: 0.9 }), []);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation-x={-Math.PI / 2} material={mat} receiveShadow><planeGeometry args={[120, 60]} /></mesh>
      {len > 0.05 && <mesh position={[-len / 2, 0.02, 0]} rotation-x={-Math.PI / 2} material={M.ink}><planeGeometry args={[len, 0.9]} /></mesh>}
    </group>
  );
};

// ---- the heap of pens -----------------------------------------------------------------------------------

/** pens pouring onto a heap at `at`: `k` 0..1 how many have landed; up to `n` pens */
export const PenHeap: React.FC<{ at: V3; k: number; n?: number; r?: number }> = ({ at, k, n = 260, r = 26 }) => {
  const body = useMemo(() => new THREE.InstancedMesh(new THREE.CylinderGeometry(0.42, 0.42, 14.5, 6), new THREE.MeshStandardMaterial({ color: "#dfe9f2", roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.75 }), n), [n]);
  const caps = useMemo(() => new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.45, 2.6, 12), new THREE.MeshStandardMaterial({ color: "#1f4fd1", roughness: 0.4 }), n), [n]);
  const ink = useMemo(() => new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 12, 8), new THREE.MeshStandardMaterial({ color: "#1d3fb3", roughness: 0.35 }), n), [n]);
  const o = new THREE.Object3D();
  let shown = 0;
  for (let i = 0; i < n; i++) {
    const land = clamp01(k * n * 1.15 - i);
    if (land <= 0) { o.scale.set(0, 0, 0); }
    else {
      const ang = random(`ha${i}`) * TAU, rr = Math.sqrt(random(`hr${i}`)) * r;
      const h = Math.max(0.4, (1 - rr / r) * r * 0.55 * Math.min(1, k * 1.3)) + random(`hy${i}`) * 1.2;
      o.position.set(Math.cos(ang) * rr, h + (1 - land) * 40, Math.sin(ang) * rr);
      o.rotation.set(Math.PI / 2 + (random(`hx${i}`) - 0.5) * 0.5, random(`hz${i}`) * TAU, (random(`hw${i}`) - 0.5) * 0.4 + (1 - land) * 2);
      o.scale.set(1, 1, 1);
      shown++;
    }
    o.updateMatrix();
    body.setMatrixAt(i, o.matrix); ink.setMatrixAt(i, o.matrix);
    const c = o.clone(); c.translateY(6.2); c.updateMatrix(); caps.setMatrixAt(i, c.matrix);
  }
  body.instanceMatrix.needsUpdate = true; caps.instanceMatrix.needsUpdate = true; ink.instanceMatrix.needsUpdate = true;
  body.castShadow = caps.castShadow = true;
  return shown === 0 ? null : (
    <group position={at}>
      <primitive object={body} />
      <primitive object={ink} />
      <primitive object={caps} />
    </group>
  );
};

/** a card tag on a stick with a figure (from props) */
export const CountTag: React.FC<{ at: V3; text: string; k: number }> = ({ at, text, k }) => {
  const tex = canvasTex(`tag2-${text}`, 1024, 512, (g) => {
    g.fillStyle = "#fff6d6"; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = "#c0392b"; g.lineWidth = 22; g.strokeRect(14, 14, 996, 484);
    g.fillStyle = "#1d2a6b"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 200px Poppins, Arial, sans-serif";
    const w = g.measureText(text).width;
    const fs = Math.min(200, Math.floor(200 * 900 / Math.max(1, w)));
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`; g.fillText(text, 512, 220);
    g.font = "bold 90px Poppins, Arial, sans-serif"; g.fillText("PENS", 512, 400);
  });
  if (k <= 0.01) return null;
  return (
    <group position={at} scale={[0.75 * k, 0.75 * k, 0.75 * k]}>
      <mesh position={[0, -9, -0.2]} castShadow><cylinderGeometry args={[0.35, 0.35, 18, 8]} /><meshStandardMaterial color="#8a6a42" roughness={0.7} /></mesh>
      <mesh castShadow><boxGeometry args={[26, 13, 0.3]} /><meshStandardMaterial color="#fff6d6" roughness={0.8} /></mesh>
      <mesh position={[0, 0, 0.16]}><planeGeometry args={[25.4, 12.4]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
    </group>
  );
};

// ---- the rooms ------------------------------------------------------------------------------------------

/** a classroom corner in India: a wooden desk (top at y=0), a pale green wall with a window, a blackboard */
export const Classroom: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#cfe0cf"), roughness: 0.95 }), []);
  const board = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasTex("board", 1024, 512, (g) => {
    g.fillStyle = "#24392d"; g.fillRect(0, 0, 1024, 512);
    blotches(g, "bd", 1024, 512, 220, 0.12, ["#5d7465", "#101a14"]);
    g.strokeStyle = "rgba(240,240,230,0.75)"; g.lineWidth = 6;
    for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 80; x < 800 - r * 90; x += 8) { const y = 100 + r * 90 + Math.sin(x * 0.12 + r) * 10; if (x === 80) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  }), roughness: 0.9 }), []);
  return (
    <group>
      <TableTop w={140} d={70} base="#a87445" dark="#4f2f15" seed="desk" />
      <mesh position={[0, 50, -60]} material={wall} receiveShadow><boxGeometry args={[320, 160, 2]} /></mesh>
      <mesh position={[30, 52, -58.8]} material={board}><boxGeometry args={[110, 55, 1]} /></mesh>
      <group position={[-70, 55, -58.6]}>
        <mesh><boxGeometry args={[50, 60, 1]} /><meshStandardMaterial color="#3d5c80" roughness={0.6} /></mesh>
        {[[-12, 14], [12, 14], [-12, -14], [12, -14]].map(([x, y], i) => (
          <mesh key={i} position={[x!, y!, 0.6]}><planeGeometry args={[21, 25]} /><meshBasicMaterial color="#f4f8fb" toneMapped={false} /></mesh>
        ))}
      </group>
    </group>
  );
};

/** an old editor's room: a dark desk (top at y=0), a wall with a tall window, shelves of bound volumes */
export const EditorDesk: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#d8c9a6"), roughness: 0.95 }), []);
  return (
    <group>
      <TableTop w={150} d={80} base="#5e3a22" dark="#24130a" seed="editor" />
      <mesh position={[0, 0.03, 4]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[60, 40]} /><meshStandardMaterial map={mottleMap("#4b3a2a", "blotter", [2, 1.4], 0.12)} roughness={0.85} /></mesh>
      <mesh position={[0, 50, -45]} material={wall} receiveShadow><boxGeometry args={[300, 160, 2]} /></mesh>
      <group position={[-55, 60, -43.6]}>
        <mesh><boxGeometry args={[36, 70, 1]} /><meshStandardMaterial color="#4a3020" roughness={0.7} /></mesh>
        {[[-8, 16], [8, 16], [-8, -16], [8, -16]].map(([x, y], i) => (
          <mesh key={i} position={[x!, y!, 0.6]}><planeGeometry args={[14, 30]} /><meshBasicMaterial color="#eef2f5" toneMapped={false} /></mesh>
        ))}
      </group>
      {[0, 1].map((row) => (
        <group key={row} position={[40, 30 + row * 26, -38]}>
          <mesh position={[0, -1, 0]} castShadow><boxGeometry args={[80, 1.4, 12]} /><meshStandardMaterial color="#3b2416" roughness={0.7} /></mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[-36 + i * 5.4, 10, 0]} castShadow>
              <boxGeometry args={[4.6, 20 - (i % 3) * 2, 10]} />
              <meshStandardMaterial color={["#6b1f1f", "#1f3b5b", "#4b3a1d", "#2f4a2f"][(i + row) % 4]!} roughness={0.75} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** a stationery shop counter (top at y=0) with shelves of boxes and a sign behind */
export const ShopCounter: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([3, 2], "#e8d9b0"), roughness: 0.95 }), []);
  const sign = canvasTex("shopsign", 1024, 256, (g) => {
    g.fillStyle = "#c0392b"; g.fillRect(0, 0, 1024, 256);
    g.fillStyle = "#fff6d6"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 120px Poppins, Arial, sans-serif"; g.fillText("STATIONERY", 512, 132);
  });
  const boxes = ["#2f6db5", "#e2b12f", "#3d9a5c", "#d2553d", "#7a4fb5", "#f0f0ea"];
  return (
    <group>
      <TableTop w={200} d={80} base="#c49a62" dark="#6b4a22" seed="shop" />
      <mesh position={[0, 80, -70]} material={wall} receiveShadow><boxGeometry args={[400, 240, 2]} /></mesh>
      <mesh position={[0, 120, -68]}><planeGeometry args={[120, 30]} /><meshStandardMaterial map={sign} roughness={0.6} /></mesh>
      {[0, 1, 2].map((row) => (
        <group key={row} position={[0, 30 + row * 26, -62]}>
          <mesh position={[0, -1, 0]} castShadow><boxGeometry args={[220, 1.4, 14]} /><meshStandardMaterial color="#7a5232" roughness={0.7} /></mesh>
          {Array.from({ length: 16 }, (_, i) => (
            <mesh key={i} position={[-100 + i * 13.3, 8, 0]} castShadow>
              <boxGeometry args={[11, 16 - ((i + row) % 3) * 3, 10]} />
              <meshStandardMaterial color={boxes[(i + row * 2) % boxes.length]!} roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

export const PEN_SUN_CLASS: V3 = [-30, 24, 18];
export const PEN_SUN_OLD: V3 = [-26, 20, 6];
export const PEN_SUN_STREET: V3 = [-20, 26, 12];
export const PEN_SUN_STUDIO: V3 = [-12, 30, 22];
export const PEN_FOG = { near: 400, far: 4000 };
