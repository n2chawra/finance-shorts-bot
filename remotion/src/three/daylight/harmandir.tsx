// The Harmandir Sahib (the Golden Temple, Amritsar) on its sarovar, first made for v-20261229-71 (the langar Short),
// in metres around its own origin (the temple's centre at water level, the causeway running toward +x): a square
// two-storey sanctum on a white marble plinth in the middle of the pool, the lower storey white marble with inlaid
// panels and arched doorways, the upper storey and parapet gilded with arched windows, four gilded corner kiosks
// (chhatris) with fluted domes, a gilded third pavilion and the great fluted inverted-lotus dome with its finial and a
// ring of small domes; the marble causeway (Guru's bridge) with gilded lamp posts to the gateway (Darshani Deori), the
// still green sarovar and the white marble parikrama with its arcaded buildings round it. A recognisable glimpse for
// long and medium shots, warm sunlit gold. Pure functions of their props; no figure or word is typed here.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "./stage";
import { canvasTexture } from "../textures";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";

const TAU = Math.PI * 2;

const mats = new Map<string, THREE.Material>();
const cached = <M extends THREE.Material>(k: string, make: () => M): M => { const h = mats.get(k); if (h) return h as M; const m = make(); mats.set(k, m); return m; };

/** embossed gold: floral panels and fine lines (a bump map) */
function goldBump() {
  return canvasTexture("hmGoldBump", 512, 512, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#d0d0d0"; g.lineWidth = 6;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = 64 + i * 128, cy = 64 + j * 128;
      g.strokeRect(cx - 56, cy - 56, 112, 112);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; g.beginPath(); g.ellipse(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 16, 7, a, 0, TAU); g.stroke(); }
      g.beginPath(); g.arc(cx, cy, 9, 0, TAU); g.fillStyle = "#e0e0e0"; g.fill();
    }
  }, false);
}
/** white marble with inlaid floral panels (pietra dura) */
function marbleInlay() {
  return canvasTexture("hmInlay", 512, 512, (g) => {
    g.fillStyle = "#f3efe6"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = 40 + i * 256, y = 40 + j * 256;
      g.strokeStyle = "#b9a98c"; g.lineWidth = 4; g.strokeRect(x, y, 176, 176);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU; g.fillStyle = k % 2 ? "#8a4a3a" : "#3f6a4a";
        g.beginPath(); g.ellipse(x + 88 + Math.cos(a) * 34, y + 88 + Math.sin(a) * 34, 16, 6, a, 0, TAU); g.fill();
      }
      g.fillStyle = "#b8862e"; g.beginPath(); g.arc(x + 88, y + 88, 10, 0, TAU); g.fill();
    }
  });
}
/** a row of arched openings on a white facade (the parikrama buildings) */
function arcadeTex() {
  return canvasTexture("hmArcade", 1024, 256, (g) => {
    g.fillStyle = "#efe8da"; g.fillRect(0, 0, 1024, 256);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 16; i++) {
      const x = 16 + i * 64, y = 30 + row * 112;
      g.fillStyle = "#4a3e34"; g.beginPath(); g.moveTo(x, y + 90); g.lineTo(x, y + 30); g.arc(x + 20, y + 30, 20, Math.PI, 0); g.lineTo(x + 40, y + 90); g.closePath(); g.fill();
    }
    g.fillStyle = "#d8cbb2"; g.fillRect(0, 0, 1024, 14); g.fillRect(0, 136, 1024, 8);
  });
}
const M = {
  gold: () => cached("hmGold", () => finish(new THREE.MeshStandardMaterial({ color: "#e2ab4a", metalness: 1, roughness: 0.28, bumpMap: goldBump(), bumpScale: 1.5, envMapIntensity: 1.3 }), "metal")),
  goldDark: () => cached("hmGoldD", () => finish(new THREE.MeshStandardMaterial({ color: "#9a6a22", metalness: 1, roughness: 0.4 }), "metal")),
  marble: () => cached("hmMarble", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: marbleInlay(), roughness: 0.35 }), "ceramic")),
  plain: () => cached("hmPlain", () => finish(new THREE.MeshStandardMaterial({ color: "#f1ece2", roughness: 0.4 }), "ceramic")),
  dark: () => cached("hmDark", () => new THREE.MeshStandardMaterial({ color: "#2e241c", roughness: 0.7 })),
  water: () => cached("hmWater", () => new THREE.MeshStandardMaterial({ color: "#42716a", roughness: 0.06, metalness: 0.15, envMapIntensity: 1.3 })),
  arcade: () => cached("hmArc", () => finish(new THREE.MeshStandardMaterial({ color: "#ffffff", map: arcadeTex(), roughness: 0.6 }), "concrete")),
};

const B: React.FC<{ p: V3; s: V3; m: THREE.Material; r?: number }> = ({ p, s, m, r }) => (
  <mesh position={p} material={m} castShadow receiveShadow><BevelGeometry args={s} radius={r} /></mesh>
);

/** a fluted, inverted-lotus dome of radius `r`, its finial on top, at its base */
const LotusDome: React.FC<{ r: number; at?: V3 }> = ({ r, at = [0, 0, 0] }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      // a bulb: swelling out from the neck, round shoulders, then drawn up into a point
      const x = r * (u < 0.12 ? 0.75 + u * 2 : Math.sin(Math.PI * Math.min(1, (u - 0.02) * 1.05)) * (1 - 0.15 * u) + (u > 0.85 ? 0 : 0.02));
      pts.push(new THREE.Vector2(Math.max(0.001, x), u * r * 1.55));
    }
    const g = new THREE.LatheGeometry(pts, 48);
    // the flutes: ribs round the bulb
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.035 * Math.cos(a * 16);
      p.setX(i, x * k); p.setZ(i, z * k);
    }
    g.computeVertexNormals();
    return g;
  }, [r]);
  return (
    <group position={at}>
      <mesh position-y={-0.08 * r} material={M.gold()} castShadow><cylinderGeometry args={[r * 0.85, r * 0.92, 0.16 * r, 32]} /></mesh>
      <mesh geometry={geo} material={M.gold()} castShadow />
      {/* the finial: stacked balls and a parasol (chhatar) */}
      <group position-y={r * 1.55}>
        <mesh material={M.gold()} castShadow><sphereGeometry args={[r * 0.08, 16, 12]} /></mesh>
        <mesh position-y={r * 0.12} material={M.gold()}><sphereGeometry args={[r * 0.055, 14, 10]} /></mesh>
        <mesh position-y={r * 0.24} material={M.gold()}><coneGeometry args={[r * 0.12, r * 0.08, 16]} /></mesh>
        <mesh position-y={r * 0.33} material={M.gold()}><cylinderGeometry args={[r * 0.012, r * 0.012, r * 0.2, 8]} /></mesh>
      </group>
    </group>
  );
};

/** a small gilded kiosk (chhatri): four posts, a cornice, a fluted dome */
const Kiosk: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x! * 0.55, 0.6, z! * 0.55]} material={M.gold()} castShadow><cylinderGeometry args={[0.07, 0.08, 1.2, 10]} /></mesh>)}
    <B p={[0, 1.25, 0]} s={[1.5, 0.14, 1.5]} m={M.gold()} r={0.03} />
    <LotusDome r={0.62} at={[0, 1.32, 0]} />
  </group>
);

/** one face of a storey: arched openings (dark recesses with gold or marble frames) */
const Face: React.FC<{ w: number; h: number; n: number; m: THREE.Material; z: number; rot: number; y: number; frame: THREE.Material }> = ({ w, h, n, m, z, rot, y, frame }) => {
  const arch = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.62); s.absarc(0, 0.62, 0.5, 0, Math.PI, false); s.lineTo(-0.5, 0);
    return new THREE.ShapeGeometry(s, 12);
  }, []);
  const ring = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.62, -0.05); s.lineTo(0.62, -0.05); s.lineTo(0.62, 0.62); s.absarc(0, 0.62, 0.62, 0, Math.PI, false); s.lineTo(-0.62, -0.05);
    const hole = new THREE.Path(); hole.moveTo(-0.5, 0); hole.lineTo(0.5, 0); hole.lineTo(0.5, 0.62); hole.absarc(0, 0.62, 0.5, 0, Math.PI, false); hole.lineTo(-0.5, 0);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  }, []);
  const aw = (w / n) * 0.5, ah = h * 0.62;
  return (
    <group rotation-y={rot}>
      {Array.from({ length: n }, (_, i) => {
        const x = -w / 2 + (w / n) * (i + 0.5);
        return (
          <group key={i} position={[x, y + h * 0.14, z + 0.01]} scale={[aw, ah / 1.12, 1]}>
            <mesh geometry={arch} material={M.dark()} />
            <mesh geometry={ring} material={frame} />
          </group>
        );
      })}
      <mesh position={[0, y + h / 2, z - 0.002]} material={m}><planeGeometry args={[w, h]} /></mesh>
    </group>
  );
};

/** the temple itself, centred at its own origin on the water: about 12 m square and 26 m to the finial */
export const Harmandir: React.FC<{ at?: V3; yaw?: number; s?: number }> = ({ at = [0, 0, 0], yaw = 0, s = 1 }) => {
  const W1 = 12, H1 = 5.2, W2 = 11.2, H2 = 4.6, W3 = 6.2, H3 = 2.6;
  const y1 = 0.9, y2 = y1 + H1 + 0.5, y3 = y2 + H2 + 0.9;
  const faces = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {/* the plinth in the water and its steps */}
      <B p={[0, 0.45, 0]} s={[15, 0.9, 15]} m={M.plain()} r={0.05} />
      <B p={[0, 0.15, 0]} s={[16.4, 0.3, 16.4]} m={M.plain()} r={0.04} />
      {/* the lower storey: white marble with inlaid panels and arched doorways */}
      <B p={[0, y1 + H1 / 2, 0]} s={[W1 - 0.04, H1, W1 - 0.04]} m={M.marble()} r={0.05} />
      {faces.map((r) => <Face key={`f1${r}`} w={W1} h={H1} n={5} m={M.marble()} z={W1 / 2} rot={r} y={y1} frame={M.gold()} />)}
      {/* the gilded band and cornice, then the upper storey in gold */}
      <B p={[0, y1 + H1 + 0.25, 0]} s={[W1 + 0.6, 0.5, W1 + 0.6]} m={M.gold()} r={0.05} />
      <B p={[0, y2 + H2 / 2, 0]} s={[W2 - 0.04, H2, W2 - 0.04]} m={M.gold()} r={0.05} />
      {faces.map((r) => <Face key={`f2${r}`} w={W2} h={H2} n={5} m={M.gold()} z={W2 / 2} rot={r} y={y2} frame={M.goldDark()} />)}
      <B p={[0, y2 + H2 + 0.25, 0]} s={[W2 + 0.8, 0.5, W2 + 0.8]} m={M.gold()} r={0.05} />
      {/* the parapet: little gilded domes along its edge, and the four corner kiosks */}
      {faces.flatMap((r) => [-4, -2, 0, 2, 4].map((x) => {
        const c = Math.cos(r), sn = Math.sin(r);
        const px = x * c + (W2 / 2 + 0.1) * sn, pz = -x * sn + (W2 / 2 + 0.1) * c;
        return <LotusDome key={`p${r}${x}`} r={0.32} at={[px, y2 + H2 + 0.5, pz]} />;
      }))}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <Kiosk key={`k${x}${z}`} at={[x! * (W2 / 2 - 0.4), y2 + H2 + 0.5, z! * (W2 / 2 - 0.4)]} s={1.25} />)}
      {/* the third pavilion and the great dome with its ring of small domes */}
      <B p={[0, y3 + H3 / 2 - 0.4, 0]} s={[W3, H3, W3]} m={M.gold()} r={0.05} />
      {faces.map((r) => <Face key={`f3${r}`} w={W3} h={H3} n={3} m={M.gold()} z={W3 / 2} rot={r} y={y3 - 0.4} frame={M.goldDark()} />)}
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU; return <LotusDome key={`r${i}`} r={0.45} at={[Math.cos(a) * 2.6, y3 + H3 - 0.4, Math.sin(a) * 2.6]} />; })}
      <LotusDome r={3.2} at={[0, y3 + H3 - 0.2, 0]} />
    </group>
  );
};

/** the sarovar round the temple: still green water `size` square, a white marble rim and parikrama, and the arcaded
 * buildings beyond; the causeway with gilded lamp posts from the temple (at the origin) toward +x, `len` long */
export const Sarovar: React.FC<{ size?: number; len?: number; skip?: number[] }> = ({ size = 140, len = 26, skip = [] }) => {
  const half = size / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0.0} material={M.water()} receiveShadow><planeGeometry args={[size, size]} /></mesh>
      {/* the parikrama: a broad marble walk round the pool, and the white buildings with their arcades */}
      {[0, 1, 2, 3].map((k) => {
        const a = (k * Math.PI) / 2;
        return (
          <group key={k} rotation-y={a}>
            <mesh position={[0, 0.6, -half - 6]} material={M.plain()} receiveShadow><boxGeometry args={[size + 24, 1.2, 12]} /></mesh>
            {!skip.includes(k) && <mesh position={[0, 6.5, -half - 13]} material={M.arcade()} castShadow receiveShadow><boxGeometry args={[size + 30, 11, 2]} /></mesh>}
          </group>
        );
      })}
      {/* the causeway, its marble railings and the gilded lamp posts */}
      <B p={[len / 2 + 7, 0.55, 0]} s={[len, 0.5, 6.5]} m={M.plain()} r={0.04} />
      {[-3.1, 3.1].map((z) => <B key={z} p={[len / 2 + 7, 1.15, z]} s={[len, 0.7, 0.25]} m={M.plain()} r={0.03} />)}
      {Array.from({ length: 9 }, (_, i) => i).flatMap((i) => [-3.1, 3.1].map((z) => (
        <group key={`l${i}${z}`} position={[8 + i * (len / 8), 1.5, z]}>
          <mesh position-y={1.2} material={M.gold()} castShadow><cylinderGeometry args={[0.07, 0.1, 2.4, 10]} /></mesh>
          <mesh position-y={2.55} material={M.gold()} castShadow><sphereGeometry args={[0.28, 14, 10]} /></mesh>
        </group>
      )))}
    </group>
  );
};

export default {};
