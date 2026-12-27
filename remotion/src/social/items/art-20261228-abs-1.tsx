/**
 * A home fire sprinkler in its ceiling, everything in front of z = 0 cut away (S-20261228-abs-1). 1 unit = 1 cm.
 * The underside of the ceiling is y = 0; the pipe and tee are above it, the frame, bulb and deflector hang below.
 * Real proportions: 1/2 inch threaded brass body, an 11 mm waterway, a 5 mm glass bulb, a 32 mm toothed deflector,
 * orange CPVC pipe (the usual home sprinkler pipe), 12.7 mm plasterboard. The kitchen is drawn small and near the
 * lens (scaled about the camera), which gives the same picture as the full-size room.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import { canvasTex, mat, speckle } from "./art-20261225-abs-1";

const phys = (k: string, p: THREE.MeshPhysicalMaterialParameters) => mat(`abs28-${k}`, () => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...p }));
const basic = (k: string, p: THREE.MeshBasicMaterialParameters) => mat(`abs28-${k}`, () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, ...p }));
const vec = (p: [number, number][]) => p.map(([x, y]) => new THREE.Vector2(x, y));

const fibres = (key: string, base: string, cols: string[], n: number, rep: [number, number]) => canvasTex(`abs28-${key}`, 1024, 1024, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); g.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const R = (s: string) => random(`${key}${s}${i}`), x = R("x") * 1024, y = R("y") * 1024, a = R("a") * 6.28, l = 30 + R("l") * 90;
    g.globalAlpha = 0.12 + R("o") * 0.3; g.strokeStyle = cols[Math.floor(R("c") * cols.length)]!; g.lineWidth = 1 + R("w") * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 1.2) * l * 1.4, y + Math.sin(a + 1.2) * l * 1.4); g.stroke();
  }
  g.globalAlpha = 1;
}, rep);
const wood = () => canvasTex("abs28-wood", 1024, 512, (g) => {
  g.fillStyle = "#b98a56"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 170; i++) {
    const y = random(`wy${i}`) * 512, a = random(`wa${i}`) * 14; g.globalAlpha = 0.12 + random(`wo${i}`) * 0.25; g.strokeStyle = random(`wc${i}`) > 0.4 ? "#7c5228" : "#dcb27c"; g.lineWidth = 1 + random(`ww${i}`) * 4;
    g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x / 190 + i * 0.13) * a); g.stroke();
  }
  g.globalAlpha = 1;
}, [1, 1]);
const waterTex = () => canvasTex("abs28-water", 1024, 1024, (g) => {
  const l = g.createLinearGradient(0, 0, 0, 1024); l.addColorStop(0, "#1c86cf"); l.addColorStop(0.5, "#1a9fe6"); l.addColorStop(1, "#4cc6fb");
  g.fillStyle = l; g.fillRect(0, 0, 1024, 1024);
  g.filter = "blur(5px)";
  for (let i = 0; i < 90; i++) { // soft light through the water
    const x = random(`cx${i}`) * 1024, y = random(`cy${i}`) * 1024; g.globalAlpha = 0.1 + random(`co${i}`) * 0.18; g.strokeStyle = random(`cc${i}`) > 0.35 ? "#bdeeff" : "#0a5ea6"; g.lineWidth = 3 + random(`cw${i}`) * 7;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 50, y - 34, x + 90, y + 40, x + 150, y - 6); g.stroke();
  }
  g.filter = "none"; g.globalAlpha = 1;
});

const M = {
  brass: () => phys("brass", { color: "#d9a441", roughness: 0.27, metalness: 0.85, emissive: "#5a3a08", emissiveIntensity: 0.28 }),
  brassCut: () => phys("brassCut", { color: "#cf9428", roughness: 0.55, metalness: 0.3 }),
  cpvc: () => phys("cpvc", { color: "#e2701f", roughness: 0.42, clearcoat: 0.35 }),
  cpvcIn: () => phys("cpvcIn", { color: "#a94a12", roughness: 0.6 }),
  cpvcCut: () => phys("cpvcCut", { color: "#e4621a", roughness: 0.8 }),
  water: () => phys("water", { map: waterTex(), color: "#8fb6cf", roughness: 0.55, emissive: "#0a5fa8", emissiveIntensity: 0.25 }),
  bubble: () => phys("bubble", { color: "#e9fbff", roughness: 0.05, transparent: true, opacity: 0.6 }),
  plug: () => phys("plug", { color: "#cfd5da", roughness: 0.25, metalness: 0.8, emissive: "#40464c", emissiveIntensity: 0.3 }),
  seal: () => phys("seal", { color: "#1f2227", roughness: 0.6 }),
  liquid: () => phys("liquid", { color: "#780004", roughness: 0.6, envMapIntensity: 0.3, emissive: "#d00008", emissiveIntensity: 0.42 }),
  glass: () => phys("glass", { color: "#ffd0d0", roughness: 0.02, transparent: true, opacity: 0.07, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02 }),
  shine: () => basic("shine", { color: "#ffffff", transparent: true, opacity: 0.85 }),
  plate: () => phys("plate", { color: "#f7f5ef", roughness: 0.32, clearcoat: 0.4 }),
  board: () => phys("board", { map: canvasTex("abs28-board", 512, 128, (g) => { g.fillStyle = "#e6e2d8"; g.fillRect(0, 0, 512, 128); speckle(g, "bd", 512, 128, 1500, ["#c6c0b3", "#ffffff", "#b3ac9e"], 1, 3, 0.4); g.fillStyle = "#a8845c"; g.fillRect(0, 0, 512, 7); g.fillStyle = "#fbfaf6"; g.fillRect(0, 121, 512, 7); }), roughness: 0.95 }),
  ceiling: () => phys("ceiling", { map: canvasTex("abs28-ceil", 512, 512, (g) => { g.fillStyle = "#e9e4da"; g.fillRect(0, 0, 512, 512); speckle(g, "cl", 512, 512, 2600, ["#d3ccbf", "#ffffff"], 1, 4, 0.35); }, [8, 8]), roughness: 0.95, emissive: "#b9ada0", emissiveIntensity: 0.42 }),
  wool: () => phys("wool", { map: fibres("wool", "#e79aa6", ["#ffd3d9", "#c96b7c", "#f7b6c0", "#fff0f2"], 5200, [1.2, 0.6]), roughness: 1 }),
  wood: () => phys("wood", { map: wood(), roughness: 0.8 }),
};
const Me: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; cast?: boolean }> = ({ g, m, p, r, cast = true }) => <mesh geometry={g} material={m} position={p} rotation={r} castShadow={cast} receiveShadow />;
/** the back half of a turned part (z < 0) */
const half = (p: [number, number][]) => new THREE.LatheGeometry(vec(p), 72, Math.PI / 2, Math.PI);
/** a closed outline (x >= 0) as the cut face on both sides of the axis */
const face = (p: [number, number][]) => {
  const s = [1, -1].map((k) => new THREE.Shape(vec(p.map(([x, y]) => [x * k, y] as [number, number]))));
  return new THREE.ShapeGeometry(s, 4);
};
/** planar uv from x/y for a textured face */
const planar = (g: THREE.BufferGeometry, w: number, h: number) => {
  const p = g.attributes.position!, uv: number[] = [];
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / w + 0.5, p.getY(i) / h);
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
};

const PY = 3.88, PIN = 0.85, POUT = 1.1, TOUT = 1.42, TL = 2.5, HALF = 9; // the pipe along x, and the tee round it
const THREAD: [number, number][] = [];
for (let i = 0; i <= 8; i++) { const y = 2.95 - i * 0.19; THREAD.push([1.0, y], [1.1, y - 0.095]); }
const T0 = 2.95, T1 = 1.32, SEAT = -0.12;
const BORE: [number, number][] = [[0.74, T0], [0.7, 2.3], [0.56, 0.9], [0.52, SEAT]];

const PipeWork: React.FC = () => {
  const g = useMemo(() => {
    const cyl = (r: number, x0: number, x1: number) => new THREE.CylinderGeometry(r, r, x1 - x0, 60, 1, true, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, PY, 0);
    const rect = (x0: number, x1: number, y0: number, y1: number) => new THREE.Shape(vec([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]));
    const both = (x0: number, x1: number, y0: number, y1: number) => [rect(x0, x1, y0, y1), rect(-x1, -x0, y0, y1)];
    const drop = PY - PIN; // the bottom of the bore
    return {
      out: [cyl(POUT, -HALF, HALF), cyl(TOUT, -TL, TL), cyl(TOUT + 0.09, -TL, -TL + 0.35), cyl(TOUT + 0.09, TL - 0.35, TL)],
      inn: cyl(PIN, -HALF, HALF),
      branch: half([[TOUT, PY - 0.7], [TOUT, T1 + 0.35], [TOUT + 0.09, T1 + 0.33], [TOUT + 0.09, T1], [1.1, T1]]),
      cut: new THREE.ShapeGeometry([
        ...both(TL, HALF, PY - POUT, drop), rect(-HALF, -TL, PY + PIN, PY + POUT), rect(TL, HALF, PY + PIN, PY + POUT), rect(-TL, TL, PY + PIN, PY + TOUT),
        ...both(TOUT, TL, PY - TOUT, drop),
      ]),
      neck: face([[0.78, drop], [TOUT, drop], [TOUT, T1 + 0.35], [TOUT + 0.09, T1 + 0.33], [TOUT + 0.09, T1], ...[...THREAD].reverse().filter(([, y]) => y >= T1), [0.78, T0]]),
      water: planar(new THREE.ShapeGeometry(new THREE.Shape(vec([[-HALF, PY + PIN], [-HALF, drop], [-0.78, drop], [-0.78, T0], ...BORE.map(([x, y]) => [-x, y] as [number, number]), ...[...BORE].reverse(), [0.78, T0], [0.78, drop], [HALF, drop], [HALF, PY + PIN]]))), 11, 6),
    };
  }, []);
  return (
    <group>
      {g.out.map((o, i) => <Me key={i} g={o} m={M.cpvc()} />)}
      <Me g={g.inn} m={M.cpvcIn()} /><Me g={g.branch} m={M.cpvc()} />
      <Me g={g.cut} m={M.cpvcCut()} /><Me g={g.neck} m={M.cpvcCut()} />
      <Me g={g.water} m={M.water()} p={[0, 0, 0.004]} cast={false} />
      {Array.from({ length: 26 }, (_, i) => {
        const x = (random(`bx${i}`) - 0.5) * 10, r = 0.03 + random(`br${i}`) ** 2 * 0.08;
        return <mesh key={i} position={[x, PY + 0.76 - random(`by${i}`) ** 2 * 1.5, 0]} material={M.bubble()}><sphereGeometry args={[r, 16, 12]} /></mesh>;
      })}
    </group>
  );
};

/** the arm's centre line, from the body round to the boss */
const ARM = [[1.12, 0.3], [1.24, -0.7], [1.24, -1.6], [1.08, -2.35], [0.72, -2.9], [0.3, -3.2]] as const;
export const BULB: V3 = [0, -1.6, 0.27], PLUG: V3 = [0, -0.3, 0.3], DEFLECT = -3.85;
const Head: React.FC = () => {
  const g = useMemo(() => {
    const outer: [number, number][] = [...THREAD.filter(([, y]) => y > 1.4), [1.0, 1.32], [1.36, 1.3], [1.4, 1.2], [1.4, 0.42], [1.34, 0.32], [1.16, 0.3], [1.16, SEAT]];
    const body = [...outer, ...[...BORE].reverse()] as [number, number][];
    const arm = (k: number) => {
      const curve = new THREE.CatmullRomCurve3(ARM.map(([x, y]) => new THREE.Vector3(x * k, y, 0))), n = 48;
      const cross = new THREE.Shape(); cross.absellipse(0, 0, 0.17, 0.29, 0, Math.PI * 2, false, 0);
      const geo = new THREE.BufferGeometry(), v: number[] = [], idx: number[] = [], m = 28;
      for (let i = 0; i <= n; i++) {
        const c = curve.getPoint(i / n), t = curve.getTangent(i / n), nx = -t.y, ny = t.x, e = Math.sqrt(Math.min(1, i / 5));
        for (let j = 0; j <= m; j++) { const a = (j / m) * Math.PI * 2, u = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * 0.16 * e, w = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 * 0.28 * e; v.push(c.x + nx * u, c.y + ny * u, w); if (i < n && j < m) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } }
      }
      geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
    };
    // the deflector: a toothed plate, its teeth bent down
    const s = new THREE.Shape(), N = 14, R = 1.72, r0 = 0.98;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, d = (Math.PI * 2) / N, slot = 0.11;
      const pt = (r: number, t: number) => [Math.cos(t) * r, Math.sin(t) * r] as const;
      if (i) s.lineTo(...pt(r0, a + slot * 1.2)); else s.moveTo(...pt(r0, a + slot * 1.2));
      const e = i % 2 ? R : R - 0.12;
      s.lineTo(...pt(e, a + slot * 0.8)); for (let k = 1; k <= 5; k++) s.lineTo(...pt(e, a + slot * 0.8 + ((d - slot * 1.6) * k) / 5)); s.lineTo(...pt(r0, a + d - slot * 1.2));
      s.absarc(...pt(r0, a + d), r0 * slot, a + d - Math.PI / 2, a + d - Math.PI * 1.5, true);
    }
    const defl = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2 }).rotateX(-Math.PI / 2), p = defl.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - Math.max(0, Math.hypot(p.getX(i), p.getZ(i)) - 0.95) * 0.3);
    defl.computeVertexNormals();
    const lathe = (q: [number, number][], n = 48) => new THREE.LatheGeometry(vec(q), n);
    const tube = (r: number, k: number): [number, number][] => [[0.001, -0.56 - k], [r * 0.45, -0.6 - k], [r * 0.85, -0.74 - k * 0.6], [r, -0.92], [r, -2.2], [r * 0.85, -2.38 + k * 0.6], [r * 0.45, -2.55 + k], [r * 0.34, -2.72 + k], [0.001, -2.78 + k]];
    return {
      arms: [arm(1), arm(-1)], body: half(outer), bore: half(BORE), cut: face(body), defl,
      cap: lathe([[0.001, 0.02], [0.5, 0.02], [0.5, SEAT - 0.02], [0.74, SEAT - 0.04], [0.74, SEAT - 0.14], [0.42, SEAT - 0.18], [0.36, -0.5], [0.3, -0.68], [0.16, -0.68], [0.13, -0.56], [0.001, -0.56]]),
      seal: lathe([[0.5, SEAT + 0.01], [0.78, SEAT + 0.01], [0.8, SEAT - 0.03], [0.76, SEAT - 0.07], [0.5, SEAT - 0.07]]),
      boss: lathe([[0.001, -2.72], [0.14, -2.72], [0.18, -2.6], [0.3, -2.6], [0.32, -2.9], [0.46, -2.98], [0.5, -3.1], [0.5, -3.45], [0.4, -3.6], [0.36, DEFLECT + 0.06], [0.001, DEFLECT + 0.06]]),
      nut: lathe([[0.001, DEFLECT + 0.2], [0.34, DEFLECT + 0.2], [0.46, DEFLECT + 0.13], [0.46, DEFLECT + 0.06], [0.001, DEFLECT + 0.06]]),
      glass: lathe(tube(0.29, 0), 60), red: lathe(tube(0.235, 0.05), 60),
      plate: half([[1.2, 0.02], [1.24, -0.16], [2.3, -0.1], [2.95, 0.0]]), plateCut: face([[1.18, 0.03], [1.24, -0.18], [2.3, -0.12], [2.98, 0.0], [2.9, 0.03]]),
    };
  }, []);
  return (
    <group>
      <Me g={g.body} m={M.brass()} /><Me g={g.bore} m={M.brass()} /><Me g={g.cut} m={M.brassCut()} />
      <Me g={g.plate} m={M.plate()} /><Me g={g.plateCut} m={M.plate()} p={[0, 0, 0.005]} />
      {g.arms.map((a, i) => <Me key={i} g={a} m={M.brass()} />)}
      <Me g={g.seal} m={M.seal()} /><Me g={g.cap} m={M.plug()} />
      <Me g={g.boss} m={M.brass()} /><Me g={g.nut} m={M.brass()} /><Me g={g.defl} m={M.brass()} p={[0, DEFLECT, 0]} />
      <Me g={g.red} m={M.liquid()} /><Me g={g.glass} m={M.glass()} cast={false} />
      <mesh position={[0, -1.65, -0.45]} material={basic("halo", { transparent: true, depthWrite: false, map: canvasTex("abs28-halo", 256, 256, (c) => {
        c.clearRect(0, 0, 256, 256); const q = c.createRadialGradient(128, 128, 10, 128, 128, 128); q.addColorStop(0, "rgba(255,40,30,.75)"); q.addColorStop(0.45, "rgba(255,50,35,.3)"); q.addColorStop(1, "rgba(255,50,35,0)"); c.fillStyle = q; c.fillRect(0, 0, 256, 256);
      }) })}><planeGeometry args={[2.5, 3.9]} /></mesh>
      {/* the air bubble every bulb has, and the glint of the glass */}
      <mesh position={[0.02, -0.98, 0.2]} scale={[1, 1.25, 0.5]} material={phys("air", { color: "#ffd9d2", roughness: 0.1, emissive: "#ff9a8c", emissiveIntensity: 0.5 })}><sphereGeometry args={[0.1, 24, 16]} /></mesh>
      <mesh position={[-0.13, -1.62, 0.27]} material={M.shine()}><capsuleGeometry args={[0.022, 1.0, 6, 12]} /></mesh>
    </group>
  );
};

/** the cut ceiling: plasterboard, pink insulation lying on it, a joist behind the pipe */
const Ceiling: React.FC = () => {
  const g = useMemo(() => {
    const hole = 1.95, D = 1.27, W = 14;
    const plank = (k: number) => new THREE.Shape(vec([[hole * k, 0], [W * k, 0], [W * k, D], [hole * k, D]]));
    const cut = new THREE.ShapeGeometry([plank(1), plank(-1)]), p = cut.attributes.position!, uv: number[] = [];
    for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / 10 + 0.5, p.getY(i) / D);
    cut.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    const wool = new THREE.PlaneGeometry(30, 7, 260, 80), q = wool.attributes.position!;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i), y = q.getY(i), lump = Math.sin(x * 1.3 + y * 0.7) * 0.25 + Math.sin(x * 2.9 - y * 2.1) * 0.16 + Math.sin(x * 6.1 + y * 5.3) * 0.07 + (random(`wl${i}`) - 0.5) * 0.09;
      q.setZ(i, lump + (y < -1 ? (-1 - y) * 0.35 : 0)); q.setY(i, y + Math.sin(x * 1.7) * 0.18 + (random(`wk${i}`) - 0.5) * 0.05);
    }
    wool.computeVertexNormals();
    const under = new THREE.Shape(vec([[-700, 0], [700, 0], [700, 718], [-700, 718]])), h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI, false); under.holes.push(h);
    const u = new THREE.ShapeGeometry(under, 40).rotateX(-Math.PI / 2), uu = u.attributes.uv!;
    for (let i = 0; i < uu.count; i++) uu.setXY(i, uu.getX(i) / 120, uu.getY(i) / 120);
    return { cut, wool, under: u, wall: half([[hole, 0], [hole, D]]) };
  }, []);
  return (
    <group>
      <Me g={g.cut} m={M.board()} /><Me g={g.wall} m={M.board()} />
      <Me g={g.under} m={M.ceiling()} cast={false} />
      <Me g={g.wool} m={M.wool()} p={[0, 4.75, -2.7]} cast={false} />
      <mesh position={[0, 8.3, -2.2]} material={M.wood()} receiveShadow><boxGeometry args={[30, 5, 1]} /></mesh>
    </group>
  );
};

const flameTex = () => canvasTex("abs28-flame", 512, 768, (g) => {
  g.clearRect(0, 0, 512, 768); g.globalCompositeOperation = "source-over";
  const tongue = (x: number, h: number, w: number, lean: number, c: string, a: number, blur: number) => {
    g.filter = `blur(${blur}px)`; g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(x - w, 730);
    g.bezierCurveTo(x - w * 1.5, 730 - h * 0.45, x - w * 0.1 + lean * 0.2, 730 - h * 0.55, x + lean, 730 - h);
    g.bezierCurveTo(x + w * 0.55 + lean * 0.6, 730 - h * 0.62, x + w * 1.6, 730 - h * 0.4, x + w, 730); g.closePath(); g.fill();
  };
  const set: [number, number, number, number][] = [[256, 660, 95, 30], [170, 470, 66, -30], [345, 500, 66, 38], [110, 280, 44, -16], [410, 300, 42, 20], [225, 560, 60, -34], [300, 590, 56, 10]];
  g.filter = "blur(26px)"; g.globalAlpha = 0.7; g.fillStyle = "#ff5a10"; g.beginPath(); g.ellipse(256, 520, 170, 210, 0, 0, 7); g.fill();
  set.forEach(([x, h, w, l]) => tongue(x, h, w, l, "#ff4d08", 0.9, 5));
  set.forEach(([x, h, w, l]) => tongue(x, h * 0.78, w * 0.76, l * 0.8, "#ff9612", 0.95, 5));
  set.forEach(([x, h, w, l]) => tongue(x, h * 0.55, w * 0.55, l * 0.6, "#ffd23c", 0.95, 6));
  set.forEach(([x, h, w, l]) => tongue(x, h * 0.32, w * 0.4, l * 0.3, "#fff7cf", 0.95, 7));
  g.filter = "none"; g.globalAlpha = 1;
});
const smokeTex = () => canvasTex("abs28-smoke", 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.filter = "blur(16px)";
  for (let i = 0; i < 60; i++) {
    const t = i / 60, y = 490 - t * 440, x = 256 + (random(`sx${i}`) - 0.5) * (90 + t * 230), r = 26 + t * 62 * random(`sr${i}`);
    g.globalAlpha = 0.3 * (1 - t * 0.45); g.fillStyle = random(`sc${i}`) > 0.5 ? "#8b8580" : "#5b5653"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.filter = "none"; g.globalAlpha = 1;
});

const FLOOR = -230, BACK = -720, TOP = FLOOR + 92;
/** a home kitchen, full size in cm, seen from under its ceiling; the pan on the hob has caught fire */
const Kitchen: React.FC<{ fx: number }> = ({ fx }) => {
  const wall = phys("kwall", { color: "#557f86", roughness: 0.9 }), unit = phys("kunit", { color: "#27485a", roughness: 0.6 }), door = phys("kdoor", { color: "#315a6e", roughness: 0.55 });
  const top = phys("ktop", { color: "#c9a878", roughness: 0.5 }), steel = phys("ksteel", { color: "#aab2b8", roughness: 0.35, metalness: 0.5 }), dark = phys("kdark", { color: "#16191d", roughness: 0.4 });
  const knob = phys("kknob", { color: "#e3b45c", roughness: 0.4, metalness: 0.4 }), tile = phys("ktile", { map: canvasTex("abs28-ktile", 512, 256, (g) => {
    g.fillStyle = "#a9a294"; g.fillRect(0, 0, 512, 256);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { const v = 214 + Math.floor(random(`kt${r}-${c}`) * 22); g.fillStyle = `rgb(${v},${v - 4},${v - 14})`; g.fillRect(c * 128 + (r % 2) * 64 + 3, r * 64 + 3, 122, 58); }
  }, [9, 1.4]), roughness: 0.35 });
  const B: React.FC<{ p: V3; s: V3; m: THREE.Material }> = ({ p, s, m }) => <mesh position={p} material={m}><boxGeometry args={s} /></mesh>;
  const z = -650, front = z + 32;
  const units = Array.from({ length: 11 }, (_, i) => fx - 5 * 66 - 5 + i * 66).filter((x) => Math.abs(x - fx) > 45);
  return (
    <group>
      <B p={[0, FLOOR / 2, BACK]} s={[1100, 230, 4]} m={wall} />
      <B p={[0, TOP + 32, BACK + 34]} s={[1100, 64, 2]} m={tile} />
      <B p={[0, FLOOR - 2, -350]} s={[1100, 4, 760]} m={phys("kfloor", { color: "#8a6844", roughness: 0.6 })} />
      <B p={[-270 + fx - 45, FLOOR + 44, z]} s={[540, 88, 62]} m={unit} /><B p={[270 + fx + 45, FLOOR + 44, z]} s={[540, 88, 62]} m={unit} />
      <B p={[-270 + fx - 45, TOP - 2, z + 2]} s={[540, 5, 68]} m={top} /><B p={[270 + fx + 45, TOP - 2, z + 2]} s={[540, 5, 68]} m={top} />
      {units.map((x) => (
        <group key={x}>
          <B p={[x, FLOOR + 47, front]} s={[60, 74, 3]} m={door} /><B p={[x, FLOOR + 76, front + 3]} s={[18, 2.4, 3]} m={knob} />
          {/* wall cupboards */}
          <B p={[x, FLOOR + 186, BACK + 22]} s={[64, 62, 36]} m={unit} /><B p={[x, FLOOR + 186, BACK + 41]} s={[59, 57, 3]} m={door} /><B p={[x + 22, FLOOR + 166, BACK + 44]} s={[2.4, 13, 3]} m={knob} />
        </group>
      ))}
      {/* the cooker, its hood and the pan */}
      <B p={[fx, FLOOR + 45, z + 2]} s={[84, 90, 66]} m={steel} /><B p={[fx, FLOOR + 38, front + 5]} s={[66, 42, 3]} m={dark} /><B p={[fx, FLOOR + 66, front + 9]} s={[68, 3, 3]} m={knob} />
      {[-28, -10, 10, 28].map((x) => <mesh key={x} position={[fx + x, FLOOR + 79, front + 7]} rotation-x={Math.PI / 2} material={dark}><cylinderGeometry args={[4, 4, 5, 20]} /></mesh>)}
      <B p={[fx, TOP, z + 2]} s={[82, 3, 62]} m={dark} />
      <mesh position={[fx, TOP + 7, z + 8]} material={dark}><cylinderGeometry args={[23, 19, 10, 36]} /></mesh>
      <B p={[fx - 40, TOP + 10, z + 14]} s={[36, 3.4, 4]} m={dark} />
      {/* things on the worktop, for size */}
      <mesh position={[fx - 120, TOP + 13, z]} material={phys("kettle", { color: "#c9d1d6", roughness: 0.25, metalness: 0.5 })}><cylinderGeometry args={[8, 11, 24, 28]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[fx + 84 + i * 19, TOP + 12 - i * 1.5, z - 6]} material={phys(`jar${i}`, { color: ["#e9ddc4", "#c4553b", "#d9a441"][i]!, roughness: 0.5 })}><cylinderGeometry args={[7.5, 7.5, 24 - i * 3, 24]} /></mesh>)}
      <mesh position={[fx + 6, TOP + 92, z + 6]} material={basic("smoke", { map: smokeTex(), transparent: true, opacity: 0.62, depthWrite: false })}><planeGeometry args={[150, 130]} /></mesh>
      <mesh position={[fx, TOP + 60, z + 20]} material={basic("flame", { map: flameTex(), transparent: true, depthWrite: false, toneMapped: false })}><planeGeometry args={[78, 112]} /></mesh>
    </group>
  );
};

export const Sprinkler: React.FC<{ eye: V3; fx: number }> = ({ eye, fx }) => {
  const S = 0.2, at = (p: V3): V3 => [0, 1, 2].map((i) => eye[i]! + (p[i]! - eye[i]!) * S) as V3;
  return (
    <group>
      <PipeWork /><Head /><Ceiling />
      <group position={eye.map((e) => e * (1 - S)) as V3} scale={S}><Kitchen fx={fx} /></group>
      {/* the fire's light on the room and on the sprinkler */}
      <pointLight position={at([fx, TOP + 60, -600])} color="#ff8a35" intensity={900} distance={90} decay={1.7} />
      <pointLight position={[5, -5, -4]} color="#ff9a4a" intensity={60} distance={18} decay={1.8} />
      <pointLight position={[-3, -3, 7]} color="#fff4e2" intensity={45} distance={20} decay={1.8} />
    </group>
  );
};
