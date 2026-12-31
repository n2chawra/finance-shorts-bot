/**
 * A car seat belt retractor at the foot of the B-pillar, cut open, ball-sensing type, locked (S-20270101-abs-1).
 * 1 unit = 1 cm, seen nearly along the spool axis (z). The belt leaves the right of the roll, so pulling it turns the
 * spool anticlockwise; the steel ball has rolled up its cup, tipped the hinged lever, and the lever holds the pawl in
 * the ratchet teeth. Ball 15 mm, wheel 58 mm, webbing 47 mm.
 */
import React, { useMemo } from "react";
import * as THREE from "three";

const cache = new Map<string, unknown>();
const memo = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T; };
const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => memo(`m-${k}`, () => new THREE.MeshPhysicalMaterial(p));
const tex = (k: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => memo(`t-${k}`, () => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
});
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const grain = (g: CanvasRenderingContext2D, w: number, h: number, n: number, cols: string[], r: number, a: number) => {
  for (let i = 0; i < n; i++) { g.globalAlpha = a; g.fillStyle = cols[i % cols.length]!; g.beginPath(); g.arc(rnd(i) * w, rnd(i + 9999) * h, r * (0.4 + rnd(i + 5)), 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const brushed = (k: string, base: string, a: string, b: string) => tex(k, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.globalAlpha = 0.07 + rnd(i) * 0.1; g.strokeStyle = i % 2 ? a : b; g.beginPath(); const x = rnd(i + 1) * 512, y = rnd(i + 2) * 512; g.moveTo(x, y); g.lineTo(x + 40 + rnd(i + 3) * 180, y + 3); g.stroke(); }
  g.globalAlpha = 1;
}, [0.14, 0.14]);
const webbing = (k: string, rep: [number, number]) => tex(k, 512, 512, (g) => {
  g.fillStyle = "#565d67"; g.fillRect(0, 0, 512, 512);
  // herringbone weave, stripes running along the belt
  for (let x = 0; x < 512; x += 32) for (let y = -32; y < 544; y += 11) {
    const d = (x / 32) % 2 ? 12 : -12;
    g.strokeStyle = "#2c3037"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 30, y + d); g.stroke();
    g.strokeStyle = "#7d848e"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 2, y + 5); g.lineTo(x + 30, y + 5 + d); g.stroke();
  }
  g.fillStyle = "#23272d"; g.fillRect(0, 0, 22, 512); g.fillRect(490, 0, 22, 512);
}, rep);

export const M = {
  wheel: () => phys("wheel", { map: brushed("wheel", "#c9d0d6", "#f4f7f9", "#8f979e"), metalness: 0.75, roughness: 0.34, emissive: "#262b30", emissiveIntensity: 0.5 }),
  zinc: () => phys("zinc", { map: brushed("zinc", "#9aa1a7", "#c3c9ce", "#737a81"), metalness: 0.65, roughness: 0.45, envMapIntensity: 0.8 }),
  gold: () => phys("gold", { map: brushed("gold", "#f2b51d", "#ffd964", "#c58a08"), metalness: 0.55, roughness: 0.34, emissive: "#5a3c00", emissiveIntensity: 0.55 }),
  lever: () => phys("lever", { color: "#e8552b", roughness: 0.42, metalness: 0, clearcoat: 0.5, emissive: "#57170a", emissiveIntensity: 0.45 }),
  chrome: () => phys("chrome", { color: "#e4ebf2", metalness: 1, roughness: 0.08, envMapIntensity: 1.7, emissive: "#20262c", emissiveIntensity: 0.6 }),
  black: () => phys("black", { color: "#17191d", roughness: 0.5, metalness: 0.05, clearcoat: 0.25, envMapIntensity: 0.6 }),
  back: () => phys("back", { color: "#1f252d", roughness: 0.8, metalness: 0 }),
  cut: () => phys("cut", { color: "#59616c", roughness: 0.75, metalness: 0, emissive: "#20252b", emissiveIntensity: 0.4 }),
  cup: () => phys("cup", { color: "#aebccb", roughness: 0.45, metalness: 0, clearcoat: 0.5, emissive: "#232c35", emissiveIntensity: 0.3 }),
  cupIn: () => phys("cupin", { color: "#46525f", roughness: 0.35, metalness: 0.1, clearcoat: 0.6 }),
  roll: () => phys("roll", { map: tex("roll", 1024, 1024, (g) => {
    g.fillStyle = "#6d747e"; g.fillRect(0, 0, 1024, 1024);
    for (let r = 100; r < 520; r += 17) { g.strokeStyle = "#3d434b"; g.lineWidth = 5; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); g.strokeStyle = "#98a0a9"; g.lineWidth = 4; g.beginPath(); g.arc(512, 512, r + 7, 0, 7); g.stroke(); }
    grain(g, 1024, 1024, 5000, ["#b9c0c8", "#2f343b"], 2.4, 0.4);
  }), roughness: 0.85, metalness: 0 }),
  belt: () => phys("belt", { map: webbing("belt", [1, 7]), roughness: 0.62, metalness: 0, sheen: 0.5, sheenColor: new THREE.Color("#cfd6de"), side: THREE.DoubleSide, emissive: "#14171a", emissiveIntensity: 0.6 }),
  wound: () => phys("wound", { map: webbing("wound", [3, 1]), roughness: 0.7, metalness: 0 }),
  paint: () => phys("paint", { color: "#8f1f27", roughness: 0.3, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.12 }),
  hole: () => phys("hole", { color: "#12080a", roughness: 0.9 }),
  trim: () => phys("trim", { map: tex("trim", 512, 512, (g) => { g.fillStyle = "#8b8d91"; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 9000, ["#a4a6aa", "#6f7175"], 2, 0.5); }, [0.12, 0.12]), roughness: 0.75, metalness: 0 }),
  seal: () => phys("seal", { color: "#101113", roughness: 0.65 }),
  leather: () => phys("leather", { map: tex("lea", 512, 512, (g) => { g.fillStyle = "#3a3d43"; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 12000, ["#555962", "#25272c", "#484c54"], 2.6, 0.55); }, [3, 3]), roughness: 0.55, metalness: 0, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
  cloth: () => phys("cloth", { map: tex("cloth", 512, 512, (g) => { g.fillStyle = "#63676f"; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 22000, ["#8b9099", "#43464d", "#74787f"], 1.6, 0.7); }, [0.2, 0.2]), roughness: 0.95, metalness: 0 }),
  stitch: () => phys("stitch", { color: "#f1e2c8", roughness: 0.8 }),
  carpet: () => phys("carpet", { map: tex("carpet", 512, 512, (g) => { g.fillStyle = "#2c2d31"; g.fillRect(0, 0, 512, 512); grain(g, 512, 512, 14000, ["#47484e", "#151619"], 2.4, 0.8); }, [3, 2]), roughness: 1 }),
  outside: () => memo("m-out", () => new THREE.MeshBasicMaterial({ toneMapped: false, map: tex("out", 512, 1024, (g) => {
    const l = g.createLinearGradient(0, 0, 0, 1024); l.addColorStop(0, "#7fb2e4"); l.addColorStop(0.5, "#dce9f2"); l.addColorStop(0.62, "#a9b59a"); l.addColorStop(0.66, "#7d7f80"); l.addColorStop(1, "#55585b");
    g.fillStyle = l; g.fillRect(0, 0, 512, 1024); g.filter = "blur(14px)";
    for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#4f7343" : "#6c8d52"; g.beginPath(); g.arc(rnd(i) * 512, 590 + rnd(i + 3) * 60, 30 + rnd(i + 8) * 50, 0, 7); g.fill(); }
    g.filter = "none";
  }) })),
};

type P = [number, number][];
const shape = (p: P) => new THREE.Shape(p.map(([x, y]) => new THREE.Vector2(x, y)));
/** a flat part of the given outline between z0 and z1, its edges rounded */
export const Ex: React.FC<{ s: THREE.Shape; z0: number; z1: number; m: THREE.Material | THREE.Material[]; bev?: number }> = ({ s, z0, z1, m, bev = 0.08 }) => {
  const g = useMemo(() => new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * bev, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 3, curveSegments: 40 }), [s, z0, z1, bev]);
  return <mesh geometry={g} material={m} position={[0, 0, z0 + bev]} castShadow receiveShadow />;
};
const rrect = (x0: number, y0: number, x1: number, y1: number, r: number) => {
  const s = new THREE.Shape();
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
};
const Cyl: React.FC<{ at: [number, number, number]; r: number; h: number; m: THREE.Material; seg?: number; rot?: number }> = ({ at, r, h, m, seg = 48, rot = 0 }) => (
  <group position={at} rotation={[0, 0, rot]}><mesh rotation={[Math.PI / 2, 0, 0]} material={m} castShadow receiveShadow><cylinderGeometry args={[r, r, h, seg]} /></mesh></group>
);

export const HUB: [number, number] = [0, 1.5];
const ROLL = 3.75, TIP = 2.95, ROOT = 2.35, TEETH = 16;
const BALL: [number, number] = [-0.74, -3.9];
/** points the words point at */
export const AT = {
  wheel: [-2.15, 2.9, 0.95] as [number, number, number], catch: [1.75, -1.88, 0.95] as [number, number, number],
  lever: [-1.45, -2.82, 0.9] as [number, number, number], ball: [-0.8, -4.25, 1.0] as [number, number, number],
};

const wheelShape = () => {
  const pts: P = [], step = (Math.PI * 2) / TEETH, f0 = (-93 * Math.PI) / 180;
  for (let i = 0; i < TEETH; i++) for (let k = 0; k <= 8; k++) {
    const a = f0 + i * step + (k / 8) * step * 0.999, r = ROOT + (TIP - ROOT) * (k / 8);
    pts.push([HUB[0] + r * Math.cos(a), HUB[1] + r * Math.sin(a)]);
  }
  const s = shape(pts);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, h = new THREE.Path(); h.absarc(HUB[0] + 1.5 * Math.cos(a), HUB[1] + 1.5 * Math.sin(a), 0.42, 0, Math.PI * 2, true); s.holes.push(h); }
  return s;
};

const Retractor: React.FC = () => {
  const s = useMemo(() => {
    const pawl = shape([[-0.16, -0.86], [0.1, -0.9], [0.55, -1.42], [1.6, -1.56], [2.9, -1.55], [3.45, -1.75], [3.6, -2.15], [3.35, -2.55], [2.85, -2.6], [1.7, -2.22], [0.5, -2.18], [-0.1, -1.95], [-0.22, -1.4]]);
    // the hinged lever: a bar tipped up by the ball, with a finger under the pawl and a shallow cap on the ball
    const lever = shape([[2.95, -3.55], [3.2, -3.85], [2.95, -4.18], [2.55, -4.1], [0.1, -3.45], [-0.35, -3.32], [-0.55, -3.18], [-0.95, -3.16], [-1.25, -3.0], [-1.9, -2.82], [-1.85, -2.45], [-1.5, -2.45], [0.2, -2.86], [0.45, -2.14], [1.0, -2.16], [0.92, -3.06], [2.6, -3.5]]);
    // the sensor cup, cut: a dish of 22 mm radius on a stem
    const c = [0.2, -2.8], R = 2.2, dish: P = [], outer: P = [];
    for (let i = 0; i <= 40; i++) { const a = ((-142 + (104 * i) / 40) * Math.PI) / 180; dish.push([c[0]! + R * Math.cos(a), c[1]! + R * Math.sin(a)]); outer.push([c[0]! + (R + 0.42) * Math.cos(a), c[1]! + (R + 0.42) * Math.sin(a)]); }
    const cup = shape([...dish, ...outer.reverse()]);
    const bowl = shape(dish);
    const stem = shape([[-0.55, -5.3], [0.95, -5.3], [1.1, -6.1], [-0.7, -6.1]]);
    // the plastic cover, cut away: only its rim is left
    const rim = rrect(-4.45, -6.6, 4.45, -0.2, 1.1);
    rim.holes.push(new THREE.Path(rrect(-3.95, -6.1, 3.95, 0.3, 0.8).getPoints(20)));
    const rimOpen = shape([[-4.45, -0.6], [-3.95, -0.6], [-3.95, -5.3], [-3.6, -5.95], [-3.0, -6.1], [3.0, -6.1], [3.6, -5.95], [3.95, -5.3], [3.95, -2.9], [4.45, -2.9], [4.45, -5.5], [4.1, -6.3], [3.3, -6.6], [-3.3, -6.6], [-4.1, -6.3], [-4.45, -5.5]]);
    const plate = rrect(-4.9, -6.9, 4.9, 6.0, 1.0);
    const foot = rrect(-2.2, -9.0, 2.2, -5.6, 1.2);
    return { pawl, lever, cup, bowl, stem, rim: rimOpen, plate, foot, wheel: wheelShape(), tray: rrect(-4.3, -6.4, 4.3, -0.4, 1.0) };
  }, []);
  const belt = useMemo(() => {
    // wraps the right side of the roll and rises to the upper guide
    const path: [number, number][] = [];
    for (let i = 0; i <= 14; i++) { const a = -Math.PI * 0.42 + (i / 14) * Math.PI * 0.42; path.push([HUB[0] + (ROLL + 0.08) * Math.cos(a), HUB[1] + (ROLL + 0.08) * Math.sin(a)]); }
    for (let i = 1; i <= 16; i++) path.push([ROLL + 0.08 - i * 0.04, HUB[1] + i * 1.3]);
    const s2 = shape([...path, ...path.slice().reverse().map(([x, y]) => [x + 0.14, y] as [number, number])]);
    const g = new THREE.ExtrudeGeometry(s2, { depth: 4.7, bevelEnabled: false });
    const pos = g.attributes.position!, uv = g.attributes.uv!;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getZ(i) / 4.7, pos.getY(i) / 20);
    return g;
  }, []);
  return (
    <group>
      {/* the steel frame: back plate, two turned-up sides, the bolted foot */}
      <Ex s={s.plate} z0={-6.2} z1={-5.6} m={M.zinc()} />
      {[-4.9, 4.45].map((x) => <mesh key={x} position={[x + 0.22, -0.4, -3.9]} material={M.zinc()} castShadow receiveShadow><boxGeometry args={[0.45, 10.6, 3.6]} /></mesh>)}
      <Ex s={s.foot} z0={-6.2} z1={-5.4} m={M.zinc()} />
      <Cyl at={[0, -7.9, -5.1]} r={1.15} h={0.45} m={M.zinc()} />
      <Cyl at={[0, -7.9, -4.65]} r={0.75} h={0.7} m={M.chrome()} seg={6} />
      {/* the roll of webbing on its spool */}
      <group position={[HUB[0], HUB[1], -2.95]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={M.wound()} castShadow receiveShadow><cylinderGeometry args={[ROLL, ROLL, 4.7, 96, 1, true]} /></mesh>
      </group>
      <mesh position={[HUB[0], HUB[1], -0.6]} material={M.roll()} receiveShadow><circleGeometry args={[ROLL, 96]} /></mesh>
      <mesh geometry={belt} material={M.belt()} position={[0, 0, -5.3]} castShadow receiveShadow />
      {/* the spool's end, the toothed wheel and the axle */}
      <Cyl at={[HUB[0], HUB[1], -0.3]} r={1.2} h={0.8} m={M.zinc()} />
      <Ex s={s.wheel} z0={0.1} z1={0.9} m={M.wheel()} bev={0.1} />
      <Cyl at={[HUB[0], HUB[1], 1.05]} r={0.85} h={0.35} m={M.zinc()} />
      <Cyl at={[HUB[0], HUB[1], 1.3]} r={0.45} h={0.5} m={M.chrome()} seg={6} />
      {/* the sensor's tray and the cut rim of the cover */}
      <Ex s={s.tray} z0={-1.5} z1={-0.9} m={M.back()} />
      <Ex s={s.rim} z0={-1.0} z1={1.0} m={[M.cut(), M.black()]} />
      {/* pawl on its pin */}
      <Ex s={s.pawl} z0={0.15} z1={0.85} m={M.gold()} bev={0.12} />
      <Cyl at={[3.05, -2.08, 0.7]} r={0.34} h={0.7} m={M.chrome()} />
      {/* lever on its hinge */}
      <Ex s={s.lever} z0={0.05} z1={0.8} m={M.lever()} bev={0.1} />
      <Cyl at={[2.85, -3.84, 0.65]} r={0.24} h={0.7} m={M.chrome()} />
      {/* cup and ball */}
      <Ex s={s.bowl} z0={-0.9} z1={-0.7} m={M.cupIn()} bev={0} />
      <Ex s={s.stem} z0={-0.9} z1={0.55} m={M.cup()} />
      <Ex s={s.cup} z0={-0.9} z1={0.75} m={M.cup()} />
      <mesh position={[BALL[0], BALL[1], 0.15]} material={M.chrome()} castShadow receiveShadow><sphereGeometry args={[0.75, 64, 48]} /></mesh>
    </group>
  );
};

/** where the retractor sits: the painted pillar, its trim cut away, the side window, the seat, the sill */
const Car: React.FC = () => {
  const s = useMemo(() => {
    const pillar = shape([[-6.6, -14], [7.4, -14], [6.6, 24], [-5.8, 24]]);
    const trimL = shape([[-9.4, -14], [-6.3, -14], [-6.3, -7], [-6.8, -3], [-6.1, 2], [-6.4, 9], [-5.6, 24], [-7.8, 24]]);
    const trimR = shape([[6.6, -14], [20, -14], [20, 24], [6.0, 24], [6.3, 10], [5.9, 4], [6.8, -2], [6.4, -8]]);
    const seat = new THREE.Shape();
    seat.moveTo(8.2, -16); seat.bezierCurveTo(6.6, -6, 6.9, 1, 8.6, 5.2); seat.bezierCurveTo(9.8, 8.4, 13, 9, 18, 8.4); seat.lineTo(20, -16);
    const stitch = new THREE.CatmullRomCurve3([[9.4, -14], [8.3, -5], [8.5, 1], [9.9, 5.4], [12, 7], [17, 6.9]].map(([x, y]) => new THREE.Vector3(x, y, 4.05)));
    const panel = new THREE.Shape();
    panel.moveTo(10.4, -16); panel.bezierCurveTo(9.2, -6, 9.4, 0, 10.6, 3.4); panel.bezierCurveTo(11.6, 6, 14, 6.4, 19, 6); panel.lineTo(19, -16);
    return { panel, pillar, trimL, trimR, seat, stitch: new THREE.TubeGeometry(stitch, 90, 0.07, 8) };
  }, []);
  return (
    <group>
      <Ex s={s.pillar} z0={-8} z1={-6.3} m={M.paint()} bev={0.6} />
      {[[-4.6, 7.8, 0.7], [-4.3, -10.2, 0.9], [4.9, -9.8, 0.5]].map(([x, y, r], i) => <mesh key={i} position={[x!, y!, -6.25]} material={M.hole()}><circleGeometry args={[r!, 32]} /></mesh>)}
      {[-12, -7, -2, 3, 8, 13].map((y) => <mesh key={y} position={[-5.7, y, -6.28]} material={M.hole()}><torusGeometry args={[0.22, 0.05, 8, 24]} /></mesh>)}
      <mesh position={[-19, 4, -10]} material={M.outside()}><planeGeometry args={[24, 44]} /></mesh>
      <Ex s={s.trimL} z0={-7} z1={-3.6} m={M.trim()} bev={0.5} />
      <mesh position={[-9.6, 4, -4.6]} rotation={[0, 0, -0.03]} material={M.seal()} castShadow><capsuleGeometry args={[0.55, 40, 8, 24]} /></mesh>
      <Ex s={s.trimR} z0={-7.4} z1={-3.6} m={M.trim()} bev={0.5} />
      <group position={[-0.7, -0.6, -0.4]}>
        <Ex s={s.seat} z0={-1} z1={4} m={M.leather()} bev={1.2} />
        <mesh geometry={s.stitch} material={M.stitch()} />
        {/* the seat's centre panel, pleated, inside the side bolster */}
        <Ex s={s.panel} z0={3.2} z1={4.6} m={M.cloth()} bev={0.6} />
        {[-10, -7.6, -5.2, -2.8, -0.4, 2].map((y) => <mesh key={y} position={[14.6, y, 4.62]} rotation={[0, 0, Math.PI / 2]} material={M.seal()}><capsuleGeometry args={[0.07, 7, 6, 12]} /></mesh>)}
      </group>
      {/* the sill and the carpet */}
      <mesh position={[0, -11.6, -3.4]} material={M.trim()} castShadow receiveShadow><boxGeometry args={[46, 3.2, 6]} /></mesh>
      <mesh position={[0, -9.95, -0.8]} rotation={[0, 0, Math.PI / 2]} material={M.seal()} castShadow><capsuleGeometry args={[0.35, 44, 8, 24]} /></mesh>
      <mesh position={[0, -18, 1]} material={M.carpet()} receiveShadow><boxGeometry args={[46, 10, 6]} /></mesh>
    </group>
  );
};

export const BeltScene: React.FC = () => (<><Car /><Retractor /></>);
