// Windscreen (2026-12-11, for v-20261211-41 British Airways 5390): an airliner's bolted windscreen.
//   <PaneBlowout pane={jetCockpitPane(JET)} blow={…} hot={…} frame={t} />
//     on a whole Jet: the pane's frame glows amber on `hot`, then on `blow` 0..1 the pane leaves along its outward
//     normal and back with the airflow, tumbling, a dark hole is left in the glazing and papers stream out of it.
//   <WindscreenFrame lit={…} bolts={90} bulge={…} blow={…} hot={…} frame={t} />
//     the windscreen close up, facing +z, centred on the origin (about 2.2 wide): a curved panel of nose skin with the
//     window opening, the glass panel laid over the frame from OUTSIDE (as the BAC One-Eleven's is), a ring of `bolts`
//     countersunk bolts through its edge into the frame. `lit` lights that many bolts amber, in order round the ring
//     (the too-thin ones); `bulge` 0..1 pushes the glass out as the bolts' shafts pull out of their threads; `blow`
//     0..1 throws the glass off and the bolts after it; `push` 0..1 shows cabin-pressure arrows from behind the glass.
//     `fly` (optional, the glass's offset at blow = 1) sends the glass and its bolts off along the airflow instead of
//     straight out at a camera in front (default [-0.6, 0.9, 3.2], the old path).
//   PaneBlowout `ring` (optional): the hot glow is drawn as the pane's frame with its bolt heads instead of a filled
//     plate, so the glass stays dark and the frame is what glows.
//   <PilotOut pos={…} n={…} back={…} size={…} out={…} frame={t} />
//     a pilot pulled out of an opening: his torso slides out along the normal `n` on `out` 0..0.55, then is folded back
//     along `back` (the airflow) on 0.55..1, arms trailing and fluttering, shirt rippling, his head a sculpted `Bust3D`
//     face turned out of the opening; small, no injury shown.
//   WINDSCREEN gives its size. Illustrations, not to scale. Pure functions of their props: no clocks, no randomness.
import React, { useMemo } from "react";
import * as THREE from "three";
import { glass, paintedMetal, steel } from "../materials";
import { glow } from "../Proc";
import { BevelGeometry } from "../Bevel";
import { rampColor } from "./look";
import { Bust3D } from "../Face3D";
import type { V3 } from "../core";

const k01 = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (v: number) => `#${rampColor(v).getHexString()}`;
const hash = (i: number, s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export const WINDSCREEN = { W: 1.5, H: 1.0, frame: 0.16, curve: 3.2, depth: 0.5 };

/** Bolt positions round the glass edge, in order (top edge left→right, then down the right, back along the bottom, up the left). */
export function windscreenBolts(n: number): [number, number][] {
  const { W, H } = WINDSCREEN;
  const w = W / 2 + 0.06, h = H / 2 + 0.06;
  const per = 2 * (2 * w + 2 * h);
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    let s = (i / n) * per;
    if (s < 2 * w) { out.push([-w + s, h]); continue; }
    s -= 2 * w;
    if (s < 2 * h) { out.push([w, h - s]); continue; }
    s -= 2 * h;
    if (s < 2 * w) { out.push([w - s, -h]); continue; }
    s -= 2 * w;
    out.push([-w, -h + s]);
  }
  return out;
}

/** z of the curved skin at x (the nose curves away to the sides). */
const skinZ = (x: number) => { const R = WINDSCREEN.curve; return Math.sqrt(R * R - x * x) - R; };

export const WindscreenFrame: React.FC<{
  lit?: number; bolts?: number; bulge?: number; blow?: number; hot?: number; push?: number; frame?: number; skin?: string; fly?: V3;
}> = ({ lit = 0, bolts = 90, bulge = 0, blow = 0, hot = 0, push = 0, frame = 0, skin = "#eef1f4", fly }) => {
  const { W, H, frame: F } = WINDSCREEN;
  const pts = useMemo(() => windscreenBolts(bolts), [bolts]);
  const skinMat = useMemo(() => paintedMetal(skin), [skin]);
  const frameMat = useMemo(() => steel("#8e959e"), []);
  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#26394d", metalness: 0, roughness: 0.06, transparent: true, opacity: 0.5, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false }), []);
  const boltMat = useMemo(() => steel("#b9bec6"), []);
  // the skin round the opening: slices of a curved plate, skipping the window
  const slices = useMemo(() => {
    const out: { x: number; y: number; w: number; h: number }[] = [];
    const n = 14, X = 2.4, Y = 2.2;
    for (let i = 0; i < n; i++) {
      const x0 = -X + (2 * X * i) / n, x1 = x0 + (2 * X) / n, xc = (x0 + x1) / 2;
      const inWin = Math.abs(xc) < W / 2 + 0.01;
      if (!inWin) out.push({ x: xc, y: 0, w: x1 - x0, h: 2 * Y });
      else { out.push({ x: xc, y: (H / 2 + Y) / 2, w: x1 - x0, h: Y - H / 2 }); out.push({ x: xc, y: -(H / 2 + Y) / 2, w: x1 - x0, h: Y - H / 2 }); }
    }
    return out;
  }, [W, H]);
  const out = k01(bulge) * 0.1;
  const b = k01(blow);
  const gPos: V3 = fly ? [fly[0] * b * b, fly[1] * b, out + fly[2] * b] : [-0.6 * b * b, 0.9 * b, out + 3.2 * b];
  const gRot: V3 = [0.9 * b, 1.4 * b, 0.5 * b];
  const hotCol = hot > 0 ? ramp(0.45 + 0.55 * k01(hot)) : null;
  return (
    <group>
      {slices.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, skinZ(s.x) - 0.02]} rotation-y={Math.asin(Math.max(-1, Math.min(1, -s.x / WINDSCREEN.curve)))} material={skinMat} castShadow receiveShadow>
          <boxGeometry args={[s.w + 0.005, s.h, 0.04]} />
        </mesh>
      ))}
      {/* the frame lip the glass sits on, from outside */}
      {[[0, H / 2 + F / 2, W + 2 * F, F], [0, -H / 2 - F / 2, W + 2 * F, F], [-W / 2 - F / 2, 0, F, H], [W / 2 + F / 2, 0, F, H]].map(([x, y, w, h], i) => (
        <group key={i} position={[x!, y!, skinZ(x!) + 0.01]}><mesh castShadow receiveShadow material={hotCol ? glow(hotCol, 0.35 + 0.4 * k01(hot)) : frameMat}><BevelGeometry args={[w!, h!, 0.06]} /></mesh></group>
      ))}
      {/* the dark cockpit behind the window: a seat back and the glow of instruments */}
      <mesh position={[0, -0.1, -WINDSCREEN.depth]} material={glow("#101317", 1)}><boxGeometry args={[W + 0.4, H + 0.4, 0.02]} /></mesh>
      <mesh position={[0.2, -0.25, -0.32]} material={glow("#1a1f28", 1)}><boxGeometry args={[0.5, 0.7, 0.08]} /></mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[-0.55 + i * 0.27, -0.42, -0.2]} material={glow(i % 2 ? "#3fd08a" : "#ffb347", 0.55 + 0.25 * Math.sin(frame / 9 + i))}><boxGeometry args={[0.16, 0.08, 0.01]} /></mesh>
      ))}
      {/* cabin pressure pushing out from behind the glass */}
      {push > 0 && Array.from({ length: 6 }, (_, i) => {
        const x = -0.55 + (i % 3) * 0.55, y = i < 3 ? 0.22 : -0.22;
        const ph = ((frame / 18 + i * 0.37) % 1);
        return (
          <group key={i} position={[x, y, -0.3 + 0.25 * ph]}>
            <mesh rotation-x={Math.PI / 2} material={glow("#ffb347", 0.9 * push * (1 - ph * 0.5))}><coneGeometry args={[0.07, 0.16, 12]} /></mesh>
            <mesh position={[0, 0, -0.12]} rotation-x={Math.PI / 2} material={glow("#ffb347", 0.7 * push)}><cylinderGeometry args={[0.022, 0.022, 0.18, 8]} /></mesh>
          </group>
        );
      })}
      {/* the glass, over the frame from outside, and its bolts */}
      {b < 1 && (
        <group position={gPos} rotation-x={gRot[0]} rotation-y={gRot[1]} rotation-z={gRot[2]}>
          <group position={[0, 0, 0.06]}><mesh material={glassMat}><BevelGeometry args={[W + 0.2, H + 0.2, 0.07]} /></mesh></group>
          {pts.map(([x, y], i) => {
            const on = i < lit;
            const loose = k01(bulge * (0.7 + 0.6 * hash(i, 1)));
            return (
              <group key={i} position={[x, y, 0.1]}>
                <mesh rotation-x={Math.PI / 2} material={on ? glow(ramp(0.55 + 0.45 * k01(bulge)), 1) : boltMat}><cylinderGeometry args={[0.028, 0.028, 0.014, 6]} /></mesh>
                {/* the shaft pulling out of its thread behind the glass */}
                {loose > 0.02 && <mesh position={[0, 0, -0.05 - 0.06 * loose]} rotation-x={Math.PI / 2} material={on ? glow("#ff3b30", 0.9) : boltMat}><cylinderGeometry args={[0.012, 0.012, 0.08 + 0.12 * loose, 6]} /></mesh>}
              </group>
            );
          })}
        </group>
      )}
      {/* after the blow: the bolts tumbling away */}
      {b > 0 && b < 1 && pts.filter((_, i) => i % 3 === 0).map(([x, y], i) => (
        <mesh key={`f${i}`} position={fly
          ? [x + b * b * fly[0] * (0.8 + 0.6 * hash(i, 4)), y + b * (fly[1] * 0.6 + 0.5 * (hash(i, 3) - 0.3)), 0.2 + b * fly[2] * (0.5 + 0.6 * hash(i, 4))]
          : [x * (1 + 1.5 * b), y + b * (0.6 + hash(i, 3)), 0.2 + b * (1.5 + 2 * hash(i, 4))]} rotation-x={b * 9 * hash(i, 5)} rotation-y={b * 7} material={boltMat}>
          <cylinderGeometry args={[0.02, 0.02, 0.1, 6]} />
        </mesh>
      ))}
    </group>
  );
};

/** On a whole Jet: the pane's frame glowing, then the pane blown off and papers streaming from the hole. */
export const PaneBlowout: React.FC<{ pane: { pos: V3; q: THREE.Quaternion; n: V3; w: number; h: number }; blow?: number; hot?: number; frame?: number; papers?: number; ring?: boolean }> = ({ pane, blow = 0, hot = 0, frame = 0, papers = 14, ring = false }) => {
  const b = k01(blow);
  const [nx, ny, nz] = pane.n;
  const hotCol = ramp(0.45 + 0.55 * k01(hot));
  return (
    <group>
      {hot > 0 && b <= 0 && !ring && (
        <mesh position={pane.pos} quaternion={pane.q} material={glow(hotCol, 0.8 * k01(hot))}><boxGeometry args={[pane.w * 1.18, pane.h * 1.22, 0.012]} /></mesh>
      )}
      {hot > 0 && b <= 0 && ring && (
        <group position={pane.pos} quaternion={pane.q}>
          <mesh material={glow("#0d1722", 0.95)}><boxGeometry args={[pane.w, pane.h, 0.003]} /></mesh>
          {([[0, pane.h * 0.56, pane.w * 1.16, pane.h * 0.12], [0, -pane.h * 0.56, pane.w * 1.16, pane.h * 0.12], [-pane.w * 0.55, 0, pane.w * 0.1, pane.h], [pane.w * 0.55, 0, pane.w * 0.1, pane.h]] as const).map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0.002]} material={glow(hotCol, 0.55 + 0.4 * k01(hot) + 0.05 * Math.sin(frame / 4 + i))}><boxGeometry args={[w, h, 0.004]} /></mesh>
          ))}
        </group>
      )}
      {b > 0 && (
        <>
          {/* the hole: a dark opening, the frame round it red */}
          <mesh position={[pane.pos[0] + nx * 0.004, pane.pos[1] + ny * 0.004, pane.pos[2] + nz * 0.004]} quaternion={pane.q} material={glow("#07080a", 1)}><boxGeometry args={[pane.w, pane.h, 0.01]} /></mesh>
          <mesh position={pane.pos} quaternion={pane.q} material={glow("#ff3b30", 0.7)}><boxGeometry args={[pane.w * 1.16, pane.h * 1.2, 0.006]} /></mesh>
          {b < 1 && (
            <group position={[pane.pos[0] + nx * 0.5 * b - 1.6 * b * b, pane.pos[1] + ny * 0.5 * b + 0.25 * b, pane.pos[2] + nz * 0.5 * b]} quaternion={pane.q}>
              <mesh rotation-x={3 * b} rotation-y={2 * b} rotation-z={1.2 * b} material={glass("#cfe6f2", { opacity: 0.6 })}><boxGeometry args={[pane.w, pane.h, 0.01]} /></mesh>
            </group>
          )}
          {/* papers streaming out of the hole and back along the fuselage */}
          {Array.from({ length: papers }, (_, i) => {
            const ph = ((frame / 22 + hash(i, 7)) % 1);
            const k = ph * Math.min(1, b * 3);
            const p: V3 = [pane.pos[0] - 1.8 * k, pane.pos[1] + 0.1 * k + 0.12 * Math.sin(i + frame / 5) * k, pane.pos[2] + nz * (0.08 + 0.4 * k * hash(i, 8))];
            return (
              <mesh key={i} position={p} rotation-x={frame / 4 + i} rotation-y={frame / 6 + i * 2} rotation-z={i} material={glow("#f6f4ee", 0.95 * (1 - ph))}>
                <planeGeometry args={[0.05, 0.065]} />
              </mesh>
            );
          })}
        </>
      )}
    </group>
  );
};

/** A pilot pulled out of an opening by the rushing air (see the header). Pure function of its props. */
export const PilotOut: React.FC<{ pos: V3; n: V3; back: V3; size?: number; out?: number; frame?: number; shirt?: string; skinTone?: string }> = ({
  pos, n, back, size = 0.14, out = 0, frame = 0, shirt = "#f4f6f8", skinTone = "#d9b08c",
}) => {
  const o = k01(out);
  const shirtMat = useMemo(() => paintedMetal(shirt), [shirt]);
  const skinMat = useMemo(() => paintedMetal(skinTone), [skinTone]);
  const tieMat = useMemo(() => paintedMetal("#1d2a4f"), []);
  if (o <= 0) return null;
  const N = new THREE.Vector3(...n).normalize();
  const B = new THREE.Vector3(...back).normalize();
  // slide out along the normal, then fold back along the airflow (eased, with a little overshoot and a shudder)
  const slide = Math.min(1, o / 0.55);
  const slideE = 1 - (1 - slide) ** 3;
  const fold = k01((o - 0.55) / 0.45);
  const foldE = fold < 1 ? 1 - (1 - fold) ** 3 + Math.sin(fold * Math.PI) * 0.08 : 1;
  const shudder = Math.sin(frame * 1.7) * 0.04 * o;
  const dir = N.clone().multiplyScalar(1 - 0.85 * foldE).addScaledVector(B, foldE + shudder).normalize();
  const len = size * 0.62;
  const base = new THREE.Vector3(...pos).addScaledVector(N, -size * 0.35 * (1 - slideE));
  const mid = base.clone().addScaledVector(dir, len * 0.5 * slideE);
  const shoulders = base.clone().addScaledVector(dir, len * slideE);
  const head = shoulders.clone().addScaledVector(dir, size * 0.17);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const side = new THREE.Vector3().crossVectors(dir, N);
  if (side.lengthSq() < 1e-6) side.set(0, 0, 1);
  side.normalize();
  const arms = [-1, 1].map((s) => {
    const sh = shoulders.clone().addScaledVector(side, s * size * 0.14);
    const flap = Math.sin(frame * 0.9 + s * 1.3) * 0.35 + 0.3;
    const a = B.clone().multiplyScalar(0.9).addScaledVector(side, s * flap).addScaledVector(N, 0.25 * Math.cos(frame * 0.7 + s)).normalize();
    const c = sh.clone().addScaledVector(a, size * 0.24);
    return { c, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), a) };
  });
  const ripple = 1 + 0.06 * Math.sin(frame * 2.3);
  // the head's own frame: up along the body, the face turned out of the opening (toward the normal)
  const fwd = N.clone().addScaledVector(dir, -N.dot(dir));
  if (fwd.lengthSq() < 1e-6) fwd.copy(side);
  fwd.normalize();
  const xAxis = new THREE.Vector3().crossVectors(dir, fwd).normalize();
  const headQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, dir, fwd));
  return (
    <group>
      <mesh position={mid.toArray()} quaternion={q} scale={[ripple, 1, 1 / ripple]} material={shirtMat} castShadow><capsuleGeometry args={[size * 0.13, len * Math.max(0.05, slideE) * 0.8, 4, 12]} /></mesh>
      <mesh position={mid.clone().addScaledVector(N, size * 0.1).toArray()} quaternion={q} material={tieMat}><boxGeometry args={[size * 0.05, len * 0.7 * slideE, size * 0.02]} /></mesh>
      {slide > 0.5 && (
        <group position={head.toArray()} quaternion={headQ} scale={(size * 0.13) / 0.72}>
          <Bust3D body={false} tone={skinTone} hair="#3b3029" blink="pilot" look={[0, 0.2]} />
        </group>
      )}
      {slide > 0.6 && arms.map((a, i) => (
        <mesh key={i} position={a.c.toArray()} quaternion={a.q} material={shirtMat} castShadow><capsuleGeometry args={[size * 0.045, size * 0.4, 4, 8]} /></mesh>
      ))}
    </group>
  );
};
