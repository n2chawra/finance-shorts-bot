// An Indian domestic 14.2 kg LPG cylinder, modelled for v-20261222-73 (metres, standing on y = 0): a welded body of
// two deep-drawn halves with its circumferential seam, the foot ring welded under it with four rounded drain slots
// and a rolled lower edge, the guard collar round the valve with its two rounded hand-holes and rolled rim, joined to
// the top dome by three stay plates, the valve pad and the brass self-closing valve (hex, body, outlet with its
// landing ring, rubber O-ring, spindle), a dust cap on a chain, and the white stencilled "LPG" and capacity-free
// marking band on the barrel. The collar and foot ring are real sheet bands with holes (a flat strip with its holes
// cut, extruded to sheet thickness and wrapped round the axis), dark inside. Pure function of its props.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { finish } from "../materials";

const TAU = Math.PI * 2;

type Hole = { a: number; w: number; hh: number; y: number };
/** inside a rounded slot (stadium) centred at (cx, cy), w wide and h high? */
function inSlot(x: number, y: number, o: { cx: number; cy: number; w: number; h: number }): boolean {
  const r = Math.min(o.w, o.h) / 2;
  const dx = Math.max(0, Math.abs(x - o.cx) - (o.w / 2 - r)), dy = Math.max(0, Math.abs(y - o.cy) - (o.h / 2 - r));
  return dx * dx + dy * dy < r * r;
}

/** a sheet band round the y axis, radius R at the bottom to R2 at the top, height h, with rounded holes: a fine grid
 * wrapped round the axis whose cells inside a hole are left out (so it stays round and the holes stay clean) */
function smoothBand(R: number, R2: number, h: number, holes: Hole[], nu = 1440, nv = 140): THREE.BufferGeometry {
  const C = TAU * R;
  const slots = holes.map((o) => ({ cx: ((((o.a / TAU) % 1) + 1) % 1) * C, cy: o.y, w: o.w, h: o.hh }));
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = (i / nu) * TAU, y = (j / nv) * h, r = R + (R2 - R) * (y / h);
    pos.push(r * Math.sin(a), y, r * Math.cos(a));
    nor.push(Math.sin(a), 0, Math.cos(a));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const cx = ((i + 0.5) / nu) * C, cy = ((j + 0.5) / nv) * h;
    if (slots.some((o) => inSlot(cx, cy, o))) continue;
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

function stencilTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 1024, 256);
  g.fillStyle = "#f3f1ea"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 150px Poppins, Arial, sans-serif";
  g.fillText("L P G", 512, 110);
  g.fillRect(170, 205, 684, 14);
  g.font = "bold 46px Poppins, Arial, sans-serif";
  g.fillText("DOMESTIC  ·  HANDLE WITH CARE", 512, 236 - 64 + 64 - 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export const LpgCyl: React.FC<{ at?: V3; rot?: number; s?: number }> = ({ at = [0, 0, 0], rot = 0, s = 1 }) => {
  const m = useMemo(() => ({
    red: finish(new THREE.MeshStandardMaterial({ color: "#c4221b", roughness: 0.3, metalness: 0.25 }), "paint"),
    redIn: new THREE.MeshStandardMaterial({ color: "#5a100c", roughness: 0.7, side: THREE.BackSide }),
    redDark: finish(new THREE.MeshStandardMaterial({ color: "#8e1612", roughness: 0.45, metalness: 0.3 }), "paint"),
    brass: finish(new THREE.MeshStandardMaterial({ color: "#d1a443", roughness: 0.22, metalness: 0.95 }), "metal"),
    black: new THREE.MeshStandardMaterial({ color: "#1d1d1f", roughness: 0.55 }),
    steel: finish(new THREE.MeshStandardMaterial({ color: "#9a9ea1", roughness: 0.35, metalness: 0.9 }), "metal"),
    rubber: new THREE.MeshStandardMaterial({ color: "#232325", roughness: 0.85 }),
  }), []);
  const R = 0.155;
  const body = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const y0 = 0.075, y1 = 0.595, k = 0.09;
    for (let i = 0; i <= 20; i++) { const a = (i / 20) * (Math.PI / 2); pts.push(new THREE.Vector2(R * Math.sin(a), y0 + k - k * Math.cos(a))); }
    for (let i = 0; i <= 20; i++) { const a = (i / 20) * (Math.PI / 2); pts.push(new THREE.Vector2(R * Math.cos(a), y1 - k + k * Math.sin(a))); }
    return new THREE.LatheGeometry(pts, 128);
  }, []);
  // the foot ring: 0.095 high, four rounded drain slots; the collar: 0.12 high, two rounded hand-holes
  const foot = useMemo(() => smoothBand(0.144, 0.14, 0.095, [0, 1, 2, 3].map((i) => ({ a: (i * TAU) / 4 + TAU / 8, w: 0.06, hh: 0.026, y: 0.035 }))), []);
  const collar = useMemo(() => smoothBand(0.1, 0.104, 0.12, [{ a: TAU / 4, w: 0.085, hh: 0.04, y: 0.07 }, { a: (3 * TAU) / 4, w: 0.085, hh: 0.04, y: 0.07 }]), []);
  const stencil = useMemo(() => stencilTex(), []);
  return (
    <group position={at} rotation-y={rot} scale={s}>
      <mesh geometry={body} material={m.red} castShadow receiveShadow />
      {/* circumferential weld and its slight bead */}
      <mesh position={[0, 0.335, 0]} rotation-x={Math.PI / 2} material={m.redDark}><torusGeometry args={[R + 0.001, 0.0045, 8, 128]} /></mesh>
      {/* white stencilled marking on the front of the barrel */}
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[R + 0.0015, R + 0.0015, 0.075, 64, 1, true, -0.85, 1.7]} />
        <meshStandardMaterial map={stencil} transparent roughness={0.5} depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {/* foot ring: holed sheet band, dark inside, rolled bottom edge, weld to the bottom dome */}
      <mesh geometry={foot} material={m.red} castShadow />
      <mesh geometry={foot} material={m.redIn} scale={[0.985, 1, 0.985]} />
      <mesh position={[0, 0.003, 0]} rotation-x={Math.PI / 2} material={m.red}><torusGeometry args={[0.1445, 0.0045, 8, 96]} /></mesh>
      <mesh position={[0, 0.094, 0]} rotation-x={Math.PI / 2} material={m.redDark}><torusGeometry args={[0.137, 0.005, 8, 96]} /></mesh>
      {/* collar: holed sheet band with its rolled rim, three stay plates down to the dome */}
      <mesh geometry={collar} position={[0, 0.585, 0]} material={m.red} castShadow />
      <mesh geometry={collar} position={[0, 0.585, 0]} material={m.redIn} scale={[0.975, 1, 0.975]} />
      <mesh position={[0, 0.706, 0]} rotation-x={Math.PI / 2} material={m.red}><torusGeometry args={[0.106, 0.0065, 10, 72]} /></mesh>
      {[0, 1, 2].map((i) => {
        const a = (i * TAU) / 3 + TAU / 12;
        return (
          <group key={i} rotation-y={a}>
            <mesh position={[0, 0.578, 0.106]} rotation-x={-0.55} material={m.red} castShadow><boxGeometry args={[0.05, 0.04, 0.004]} /></mesh>
            <mesh position={[0, 0.566, 0.112]} rotation-x={-0.55} material={m.redDark}><boxGeometry args={[0.052, 0.004, 0.006]} /></mesh>
          </group>
        );
      })}
      {/* valve pad welded into the top, the brass valve */}
      <mesh position={[0, 0.598, 0]} material={m.steel}><cylinderGeometry args={[0.036, 0.042, 0.016, 32]} /></mesh>
      <mesh position={[0, 0.613, 0]} material={m.brass}><cylinderGeometry args={[0.027, 0.027, 0.016, 6]} /></mesh>
      <mesh position={[0, 0.64, 0]} material={m.brass} castShadow><cylinderGeometry args={[0.02, 0.024, 0.04, 28]} /></mesh>
      <mesh position={[0, 0.664, 0]} material={m.brass}><cylinderGeometry args={[0.027, 0.027, 0.008, 32]} /></mesh>
      <mesh position={[0, 0.669, 0]} rotation-x={Math.PI / 2} material={m.rubber}><torusGeometry args={[0.014, 0.003, 8, 24]} /></mesh>
      <mesh position={[0, 0.672, 0]} material={m.steel}><cylinderGeometry args={[0.007, 0.007, 0.01, 12]} /></mesh>
      {/* dust cap on its chain */}
      <mesh position={[0.052, 0.63, 0.012]} rotation-z={0.3} material={m.black}><cylinderGeometry args={[0.022, 0.022, 0.024, 24]} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.02 + i * 0.007, 0.652 - i * 0.004, 0.006]} rotation-y={i % 2 ? Math.PI / 2 : 0} material={m.steel}><torusGeometry args={[0.004, 0.0012, 4, 8]} /></mesh>)}
    </group>
  );
};

export default {};
