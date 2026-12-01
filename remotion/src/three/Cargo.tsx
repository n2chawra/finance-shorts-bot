// Cargo: the pieces of a container-ship story (2026-12-02, for v-20261202-21, how boxes stay stacked at sea):
// a shipping container with corrugated sides, doors and corner castings (Container), one big corner casting with its
// oval holes for close shots (CornerCasting), a twistlock whose cones turn a quarter on `turn` (Twistlock), the
// steel cell-guide rails of a hold (CellGuides), a hatch cover that slides shut (HatchCover), a lashing rod with a
// turnbuckle (LashingRod), a tall-stacked container ship whose stacks are instanced boxes (ContainerShip) and a quay
// crane (QuayCrane). Pure functions of their props (seeded with `rnd`, no clocks or Math.random). Illustrations, not
// to scale.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glow, mat } from "./Proc";
import { rnd, TECH, type V3 } from "./core";
import { canvasTexture } from "./textures";
import { Ship } from "./disaster/Vehicles";

type Group = React.JSX.IntrinsicElements["group"];

/** A 40-foot box in world units (12.19 × 2.59 × 2.44 m at 0.39 units a metre): length along x. */
export const BOX = { l: 4.75, h: 1.01, w: 0.95 } as const;
export const BOX_COLORS = ["#b8322a", "#1f5fa8", "#d9a21b", "#1d8a6e", "#6b3fa0", "#c85a1a", "#6f7a82", "#2a9fd6"] as const;

/** Vertical corrugation: pale ribs on a grey ground, multiplied by the box colour. */
function corrugation(): THREE.Texture {
  const t = canvasTexture("cargo-corrugation", 256, 32, (g) => {
    for (let x = 0; x < 256; x++) {
      const v = 0.62 + 0.38 * Math.max(0, Math.sin((x / 256) * Math.PI * 2 * 16));
      const c = Math.round(255 * v);
      g.fillStyle = `rgb(${c},${c},${c})`;
      g.fillRect(x, 0, 1, 32);
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

const boxMats = new Map<string, THREE.Material>();
function boxMat(color: string, lit = 0): THREE.Material {
  const q = Math.round(Math.min(1, Math.max(0, lit)) * 8) / 8;
  const key = `${color}|${q}`;
  let m = boxMats.get(key);
  if (!m) {
    const map = corrugation().clone();
    map.repeat.set(2, 1);
    map.needsUpdate = true;
    m = new THREE.MeshPhysicalMaterial({ color, map, roughness: 0.62, metalness: 0.25, clearcoat: 0.15, emissive: color, emissiveIntensity: q * 0.9 });
    boxMats.set(key, m);
  }
  return m;
}

const STEEL = "#3b4048";

/** One corner casting: a steel block with the oval hole on top (and on the side). `s` its edge length. */
export const CornerCasting: React.FC<Group & { s?: number; lit?: number; holeTop?: boolean }> = ({ s = 0.12, lit = 0, holeTop = true, ...g }) => (
  <group {...g}>
    <mesh material={lit > 0.02 ? mat("brushed", "#5a616c", { emissive: TECH.cyan, emissiveIntensity: lit * 0.8 }) : mat("brushed", "#4a5059")} castShadow receiveShadow>
      <boxGeometry args={[s, s * 0.92, s]} />
    </mesh>
    {holeTop && (
      <mesh position={[0, s * 0.465, 0]} rotation-x={-Math.PI / 2} scale={[1.7, 1, 1]} material={mat("blackPlastic", "#07080b")}>
        <circleGeometry args={[s * 0.2, 24]} />
      </mesh>
    )}
    <mesh position={[0, 0, s * 0.505]} scale={[1.6, 1, 1]} material={mat("blackPlastic", "#07080b")}>
      <circleGeometry args={[s * 0.18, 24]} />
    </mesh>
  </group>
);

/** A 40-foot container standing on y = 0 (origin at its floor centre), doors at -x. `lit` makes its body glow;
 * `edge` lights its outline; `corners` lights its corner castings. */
export const Container: React.FC<Group & { color?: string; lit?: number; edge?: number; corners?: number; size?: V3 }> = ({
  color = BOX_COLORS[0], lit = 0, edge = 0, corners = 0, size, ...g
}) => {
  const [l, h, w] = size ?? [BOX.l, BOX.h, BOX.w];
  const c = Math.min(h, w) * 0.13;
  const cs: V3[] = [];
  for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) cs.push([x * (l / 2 - c / 2), y * (h - c) + c / 2, z * (w / 2 - c / 2)]);
  return (
    <group {...g}>
      <mesh position={[0, h / 2, 0]} material={boxMat(color, lit)} castShadow receiveShadow>
        <boxGeometry args={[l - c * 0.4, h - c * 0.3, w - c * 0.3]} />
      </mesh>
      {/* the frame: top and bottom rails */}
      {[c / 2, h - c / 2].map((y) => [-1, 1].map((z) => (
        <mesh key={`${y}${z}`} position={[0, y, z * (w / 2 - c / 2)]} material={mat("brushed", STEEL)}>
          <boxGeometry args={[l, c * 0.7, c * 0.7]} />
        </mesh>
      )))}
      {/* door end: two doors with lock rods */}
      <group position={[-l / 2 + c * 0.15, h / 2, 0]}>
        {[-1, 1].map((z) => (
          <group key={z}>
            <mesh position={[-0.004, 0, z * w * 0.245]} material={mat("white", color, { roughness: 0.7, metalness: 0.2 })}>
              <boxGeometry args={[0.02, h * 0.86, w * 0.47]} />
            </mesh>
            {[0.3, 0.7].map((u) => (
              <mesh key={u} position={[-0.02, 0, z * w * u * 0.48]} material={mat("brushed", "#8d939c")}>
                <cylinderGeometry args={[0.012, 0.012, h * 0.9, 8]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {cs.map((p, i) => <CornerCasting key={i} position={p} s={c} lit={corners} holeTop={p[1] > h / 2} />)}
      {edge > 0.02 && (
        <lineSegments position={[0, h / 2, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(l * 1.01, h * 1.02, w * 1.02)]} />
          <lineBasicMaterial color={TECH.cyan} transparent opacity={Math.min(1, edge)} toneMapped={false} />
        </lineSegments>
      )}
    </group>
  );
};

/** A twistlock: a flat flange with a cone above and one below, and a handle on the side. `turn` 0..1 turns both
 * cones a quarter (90°) about y so they hook under the castings' oval holes. `s` scales it (1 = about 0.3 units tall). */
export const Twistlock: React.FC<Group & { turn?: number; lit?: number; s?: number }> = ({ turn = 0, lit = 0, s = 1, ...g }) => {
  const a = (Math.PI / 2) * Math.min(1, Math.max(0, turn));
  const coneMat = lit > 0.02 ? mat("brushed", "#c7a35a", { emissive: TECH.amber, emissiveIntensity: lit * 0.9 }) : mat("brushed", "#b89a5a");
  const cone = (up: number) => (
    <group rotation-y={a} position={[0, up * 0.075, 0]}>
      {/* an elongated cone: wide one way, narrow the other, so it passes the oval hole only lined up */}
      <mesh position={[0, up * 0.05, 0]} scale={[1.7, 1, 1]} rotation-x={up > 0 ? 0 : Math.PI} material={coneMat} castShadow>
        <cylinderGeometry args={[0.03, 0.055, 0.1, 20]} />
      </mesh>
      <mesh position={[0, up * 0.1 + up * 0.012, 0]} scale={[1.7, 1, 1]} material={coneMat}>
        <sphereGeometry args={[0.03, 16, 8]} />
      </mesh>
    </group>
  );
  return (
    <group scale={s} {...g}>
      <mesh material={mat("brushed", "#6e747d")} castShadow>
        <boxGeometry args={[0.2, 0.05, 0.13]} />
      </mesh>
      {cone(1)}
      {cone(-1)}
      {/* the handle: swings with the cones */}
      <group rotation-y={a}>
        <mesh position={[0, 0, 0.12]} rotation-x={Math.PI / 2} material={mat("brushed", "#d24a2a")}>
          <cylinderGeometry args={[0.012, 0.012, 0.14, 8]} />
        </mesh>
        <mesh position={[0, 0, 0.19]} material={mat("rubber", "#d24a2a")}>
          <sphereGeometry args={[0.022, 12, 8]} />
        </mesh>
      </group>
    </group>
  );
};

/** The steel rails of a hold: an L-shaped angle bar standing at every corner of a `cols` × `rows` grid of box
 * slots (`pitch` [x, z] apart), `height` tall from y = 0. `lit` glows them cyan; `slot` lights one slot's four. */
export const CellGuides: React.FC<Group & { cols?: number; rows?: number; pitch?: [number, number]; height?: number; lit?: number; slot?: [number, number]; slotLit?: number }> = ({
  cols = 3, rows = 2, pitch = [BOX.l + 0.12, BOX.w + 0.12], height = 6, lit = 0, slot, slotLit = 0, ...g
}) => {
  const bars: { p: V3; hot: boolean }[] = [];
  for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) {
    const x = (i - cols / 2) * pitch[0], z = (j - rows / 2) * pitch[1];
    const hot = !!slot && (i === slot[0] || i === slot[0] + 1) && (j === slot[1] || j === slot[1] + 1);
    bars.push({ p: [x, height / 2, z], hot });
  }
  return (
    <group {...g}>
      {bars.map((b, i) => {
        const k = b.hot ? Math.max(lit, slotLit) : lit;
        const m = k > 0.02 ? mat("brushed", "#7a828e", { emissive: TECH.cyan, emissiveIntensity: k * 1.4 }) : mat("brushed", "#5c636d");
        return (
          <group key={i} position={b.p}>
            <mesh position={[0.035, 0, 0]} material={m} castShadow><boxGeometry args={[0.03, height, 0.1]} /></mesh>
            <mesh position={[0, 0, 0.035]} material={m} castShadow><boxGeometry args={[0.1, height, 0.03]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** A hatch cover: a ribbed steel lid `size` [x, z] that slides in along +x as `close` goes 0 → 1 (closed at x = 0). */
export const HatchCover: React.FC<Group & { size?: [number, number]; close?: number; color?: string }> = ({ size = [10, 6], close = 1, color = "#2f5d7c", ...g }) => {
  const k = Math.min(1, Math.max(0, close));
  const ribs = Math.round(size[0] / 0.8);
  return (
    <group {...g}>
      <group position={[-(1 - k) * size[0] * 1.05, 0, 0]}>
        <mesh position={[0, 0.09, 0]} material={mat("white", color, { roughness: 0.55, metalness: 0.4 })} castShadow receiveShadow>
          <boxGeometry args={[size[0], 0.18, size[1]]} />
        </mesh>
        {Array.from({ length: ribs }, (_, i) => (
          <mesh key={i} position={[-size[0] / 2 + (i + 0.5) * (size[0] / ribs), 0.2, 0]} material={mat("white", "#25485f", { roughness: 0.6, metalness: 0.4 })}>
            <boxGeometry args={[0.06, 0.05, size[1] * 0.96]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** A lashing rod from `a` (a box's corner casting) to `b` (the deck's lashing point), with a turnbuckle near `b`.
 * `k` 0..1 draws it in from `a`; `spin` turns the turnbuckle (radians); `lit` glows it. */
export const LashingRod: React.FC<{ a: V3; b: V3; k?: number; spin?: number; lit?: number }> = ({ a, b, k = 1, spin = 0, lit = 0 }) => {
  const kk = Math.min(1, Math.max(0, k));
  if (kk <= 0) return null;
  const e: V3 = [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk, a[2] + (b[2] - a[2]) * kk];
  const d = new THREE.Vector3(e[0] - a[0], e[1] - a[1], e[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid: V3 = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2];
  const m = lit > 0.02 ? mat("brushed", "#9aa3ad", { emissive: TECH.cyan, emissiveIntensity: lit * 1.2 }) : mat("brushed", "#9aa3ad");
  const tb = 0.82; // the turnbuckle's place along the rod
  return (
    <group>
      <mesh position={mid} quaternion={q} material={m} castShadow>
        <cylinderGeometry args={[0.025, 0.025, len, 10]} />
      </mesh>
      {kk > tb && (
        <group position={[a[0] + (b[0] - a[0]) * tb, a[1] + (b[1] - a[1]) * tb, a[2] + (b[2] - a[2]) * tb]} quaternion={q}>
          <group rotation-y={spin}>
            <mesh material={mat("brushed", "#d6a23a", lit > 0.02 ? { emissive: TECH.amber, emissiveIntensity: lit } : undefined)} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.34, 6, 1, true]} />
            </mesh>
            <mesh position={[0.06, 0, 0]} material={mat("brushed", "#7c5a1e")}><boxGeometry args={[0.02, 0.28, 0.03]} /></mesh>
            <mesh position={[-0.06, 0, 0]} material={mat("brushed", "#7c5a1e")}><boxGeometry args={[0.02, 0.28, 0.03]} /></mesh>
          </group>
        </group>
      )}
    </group>
  );
};

/** A box slot of a ship's deck stacks: where each box sits, in ship units. */
export type ShipBox = { p: V3; c: string; bay: number; row: number; tier: number };

/** The slots of a container ship's deck stacks (length `L`): `bays` along x, `rows` across, up to `tiers` high
 * (seeded heights, the middle rows tallest). Pure; ContainerShip draws them. */
export function shipBoxes(L = 24, tiers = 9, seed = "irina"): { boxes: ShipBox[]; box: V3; deckY: number } {
  const beam = L * 0.14, deckY = L * 0.06;
  const bl = L / 34, bw = (beam * 0.92) / 17, bh = bw * 1.06;
  const x0 = -L * 0.34, x1 = L * 0.3;
  const bays = Math.floor((x1 - x0) / (bl * 1.06));
  const rows = 17;
  const out: ShipBox[] = [];
  for (let b = 0; b < bays; b++) {
    const u = b / (bays - 1);
    const taper = u > 0.82 ? 1 - (u - 0.82) * 3.2 : 1; // narrower toward the bow
    for (let r = 0; r < rows; r++) {
      const zr = (r - (rows - 1) / 2) / ((rows - 1) / 2);
      if (Math.abs(zr) > taper) continue;
      const top = Math.max(2, Math.round(tiers - Math.abs(zr) * 1.5 - rnd(seed, b * 31 + r) * 2.2 - (u > 0.82 ? 3 : 0)));
      for (let t = 0; t < top; t++) {
        out.push({ p: [x0 + b * bl * 1.06 + bl / 2, deckY + 0.02 + t * bh, (r - (rows - 1) / 2) * bw], c: BOX_COLORS[Math.floor(rnd(seed, 900 + b * 97 + r * 13 + t) * BOX_COLORS.length)]!, bay: b, row: r, tier: t });
      }
    }
  }
  return { boxes: out, box: [bl * 0.98, bh * 0.96, bw * 0.96], deckY };
}

/** A container ship `length` long (bow +x, waterline y = 0) with tall instanced deck stacks. `name` is painted on the
 * hull near the stern; `corners` 0..1 lights a glowing point at every box's corners; `hot(b)` 0..1 tints one box. */
export const ContainerShip: React.FC<Group & { length?: number; tiers?: number; seed?: string; corners?: number; hot?: (b: ShipBox, i: number) => number; hideAbove?: number }> = ({
  length: L = 24, tiers = 9, seed = "irina", corners = 0, hot, hideAbove, ...g
}) => {
  const S = useMemo(() => shipBoxes(L, tiers, seed), [L, tiers, seed]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const cref = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);
  const material = useMemo(() => {
    const map = corrugation().clone();
    map.repeat.set(3, 1);
    map.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({ color: "#ffffff", map, roughness: 0.6, metalness: 0.2 });
  }, []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    S.boxes.forEach((b, i) => {
      const show = hideAbove === undefined || b.tier < hideAbove;
      tmp.position.set(b.p[0], b.p[1] + S.box[1] / 2, b.p[2]);
      tmp.scale.set(show ? S.box[0] : 0.0001, show ? S.box[1] : 0.0001, show ? S.box[2] : 0.0001);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
      const h = hot ? Math.min(1, Math.max(0, hot(b, i))) : 0;
      col.set(b.c).lerp(new THREE.Color(TECH.amber), h * 0.8);
      m.setColorAt(i, col);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    const c = cref.current;
    if (c) {
      S.boxes.forEach((b, i) => {
        tmp.position.set(b.p[0] + S.box[0] / 2, b.p[1] + S.box[1], b.p[2] + S.box[2] / 2);
        const s = corners > 0.01 ? 0.05 : 0.0001;
        tmp.scale.set(s, s, s);
        tmp.updateMatrix();
        c.setMatrixAt(i, tmp.matrix);
      });
      c.instanceMatrix.needsUpdate = true;
    }
  });
  return (
    <group {...g}>
      <Ship hull="cargo" length={L} decks={7} seed={seed} livery={{ hull: "#14294a", band: "#0d1b33", deck: "#59636d", super: "#eef1f4", funnel: "#f0c43a" }} wrap={{ cargo: () => null }} />
      <instancedMesh ref={ref} args={[undefined, undefined, S.boxes.length]} material={material} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={cref} args={[undefined, undefined, S.boxes.length]} material={glow(TECH.cyan, Math.min(1, corners))} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </group>
  );
};

/** A quay crane: two legs straddling the quay, a boom out over the water along +z, a trolley at `trolley` 0..1 along
 * the boom with a spreader hanging `drop` below it. Origin at the quay between its legs. */
export const QuayCrane: React.FC<Group & { height?: number; reach?: number; trolley?: number; drop?: number; color?: string }> = ({
  height = 9, reach = 9, trolley = 0.6, drop = 3, color = "#d9472b", ...g
}) => {
  const m = mat("white", color, { roughness: 0.55, metalness: 0.3 });
  const tz = -2 + (reach + 2) * trolley;
  return (
    <group {...g}>
      {[-1.2, 1.2].map((x) => [-1.6, 1.6].map((z) => (
        <mesh key={`${x}${z}`} position={[x, height / 2, z]} material={m} castShadow><boxGeometry args={[0.22, height, 0.22]} /></mesh>
      )))}
      <mesh position={[0, height, (reach - 2) / 2]} material={m} castShadow><boxGeometry args={[2.6, 0.35, reach + 2]} /></mesh>
      <mesh position={[0, height + 1.4, 0]} material={m}><boxGeometry args={[0.3, 2.8, 0.3]} /></mesh>
      <group position={[0, height - 0.3, tz]}>
        <mesh material={mat("brushed", "#4a5059")}><boxGeometry args={[1.2, 0.3, 0.8]} /></mesh>
        {[-0.4, 0.4].map((x) => (
          <mesh key={x} position={[x, -drop / 2, 0]} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.012, 0.012, drop, 6]} /></mesh>
        ))}
        <mesh position={[0, -drop, 0]} material={mat("white", "#e0b52a", { roughness: 0.5, metalness: 0.3 })} castShadow>
          <boxGeometry args={[BOX.l * 0.98, 0.12, BOX.w * 0.9]} />
        </mesh>
      </group>
    </group>
  );
};
