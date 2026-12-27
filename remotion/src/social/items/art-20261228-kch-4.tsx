// Hubballi (Karnataka): the 1,507 m platform with a 24-coach LHB train standing at it, in metres (the item scales it).
// Everything is laid along the platform's centre line: `s` metres from its near end, `off` metres to its left.
// The length, the coaches (24.0 m over couplers) and the engine are to scale; the bend, roofs and town are drawn freely.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import type { V3 } from "../../three/daylight/stage";
import { Wap7 } from "../../three/daylight/kavachloco";
import { Human, canvasTex, mat, speckle, std } from "./art-20261222-kch";

export const HB = { len: 1507, half: 5, top: 0.98, left: 6.75, right: -6.75, locoFront: 20, loco: 20.8, coach: 24, coaches: 24 };
export const TRAIN_END = HB.locoFront + HB.loco + HB.coach * HB.coaches;
const RIGHT = [HB.right, -12.4, -18.1];
const TRACKS = [HB.left, ...RIGHT];

// ---- the centre line: straight for 260 m, then a long gentle bend to the right --------------------------------
const S0 = -160, S1 = 1900, DS = 2;
const LINE = (() => {
  const out: [number, number, number][] = [];
  let x = -S0, z = 0, th = 0;
  for (let s = S0; s <= S1; s += DS) {
    out.push([x, z, th]);
    th += (Math.min(1, Math.max(0, (s - 260) / 300)) / 3600) * DS;
    x -= Math.cos(th) * DS; z -= Math.sin(th) * DS;
  }
  return out;
})();
export function along(s: number, off = 0, y = 0): { p: V3; yaw: number } {
  const u = Math.min(LINE.length - 1.001, Math.max(0, (s - S0) / DS)), i = Math.floor(u), k = u - i, a = LINE[i]!, b = LINE[i + 1]!;
  const th = a[2] + (b[2] - a[2]) * k;
  return { p: [a[0] + (b[0] - a[0]) * k - Math.sin(th) * off, y, a[1] + (b[1] - a[1]) * k + Math.cos(th) * off], yaw: -th };
}

/** a profile (off, y) swept along the line; uv in metres / (us, vs) */
function sweep(prof: [number, number][], s0: number, s1: number, us = 1, vs = 1, yMul: (s: number) => number = () => 1, step = 12): THREE.BufferGeometry {
  const n = Math.max(1, Math.ceil((s1 - s0) / step)), pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let v = 0;
  for (let j = 0; j + 1 < prof.length; j++) {
    const a = prof[j]!, b = prof[j + 1]!, v1 = v + Math.hypot(b[0] - a[0], b[1] - a[1]), base = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const s = s0 + ((s1 - s0) * i) / n, m = yMul(s);
      pos.push(...along(s, a[0], a[1] * m).p, ...along(s, b[0], b[1] * m).p);
      uv.push(s / us, v / vs, s / us, v1 / vs);
      if (i < n) { const q = base + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    v = v1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const two = (key: string, o: THREE.MeshStandardMaterialParameters) => mat(`hb${key}`, () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85, ...o }));
const Sweep: React.FC<{ prof: [number, number][]; s0: number; s1: number; m: THREE.Material; us?: number; vs?: number; yMul?: (s: number) => number; cast?: boolean; catches?: boolean; step?: number }> = ({ prof, s0, s1, m, us, vs, yMul, cast = false, catches = true, step }) => {
  const g = useMemo(() => sweep(prof, s0, s1, us, vs, yMul, step), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={g} material={m} castShadow={cast} receiveShadow={catches} />;
};

type Inst = { s: number; off: number; y: number; size?: V3; yaw?: number; tilt?: number; color?: string };
/** many copies of one geometry along the line */
const Many: React.FC<{ list: Inst[]; geo: THREE.BufferGeometry; m: THREE.Material | THREE.Material[]; cast?: boolean }> = ({ list, geo, m, cast = true }) => {
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(geo, m as THREE.Material, list.length), o = new THREE.Object3D(), c = new THREE.Color();
    o.rotation.order = "YXZ";
    list.forEach((b, i) => {
      const a = along(b.s, b.off, b.y);
      o.position.set(...a.p); o.rotation.set(b.tilt ?? 0, a.yaw + (b.yaw ?? 0), 0); o.scale.set(...(b.size ?? [1, 1, 1])); o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      if (b.color) im.setColorAt(i, c.set(b.color));
    });
    im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false;
    return im;
  }, [list, geo, m, cast]);
  return <primitive object={mesh} />;
};
const BOX = new THREE.BoxGeometry(1, 1, 1);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const R = (k: string) => random(`hb${k}`);
const pick = <T,>(k: string, a: T[]) => a[Math.floor(R(k) * a.length)]!;

// ---- the coaches (LHB: red with a pale window band, ribbed stainless roof) ------------------------------------
const CL = 23.5, CW = 3.24, FLOOR = 1.05, EAVE = 3.55, ROOF = 4.25;
const coachSide = (kind: 0 | 1) => canvasTex(`hb-side${kind}`, 2048, 224, (g) => {
  const px = 2048 / CL, py = 224 / (EAVE - FLOOR), X = (m: number) => m * px, Y = (m: number) => 224 - m * py;
  g.fillStyle = "#b3222b"; g.fillRect(0, 0, 2048, 224);
  g.fillStyle = "#d9d3c6"; g.fillRect(0, Y(2.05), 2048, 1.02 * py);
  g.fillStyle = "#f1ece0"; g.fillRect(0, Y(2.13), 2048, 0.08 * py); g.fillRect(0, Y(1.03), 2048, 0.08 * py);
  g.fillStyle = "#7f161d"; g.fillRect(0, Y(0.12), 2048, 0.12 * py);
  const win = (x: number, w: number) => {
    g.fillStyle = "#4a4d50"; g.fillRect(X(x) - 4, Y(1.95) - 4, X(w) + 8, 0.8 * py + 8);
    const gr = g.createLinearGradient(0, Y(1.95), 0, Y(1.15)); gr.addColorStop(0, "#33475a"); gr.addColorStop(1, "#131b24");
    g.fillStyle = gr; g.fillRect(X(x), Y(1.95), X(w), 0.8 * py);
    if (kind) { g.fillStyle = "rgba(200,205,205,.55)"; for (let i = 1; i < 6; i++) g.fillRect(X(x), Y(1.95) + (0.8 * py * i) / 6, X(w), 2); }
  };
  const n = kind ? 11 : 9, w = kind ? 0.95 : 1.35;
  for (let i = 0; i < n; i++) win(2.9 + ((CL - 5.8) * (i + 0.5)) / n - w / 2, w);
  for (const d of [0.75, CL - 1.65]) {
    g.fillStyle = "#8c1a22"; g.fillRect(X(d) - 3, Y(2.2) - 3, X(0.9) + 6, 2.2 * py + 3);
    g.fillStyle = "#c23a40"; g.fillRect(X(d), Y(2.17), X(0.9), 2.15 * py);
    g.fillStyle = "#1c2732"; g.fillRect(X(d + 0.24), Y(1.9), X(0.42), 0.62 * py);
    g.fillStyle = "#e8c23a"; g.fillRect(X(d - 0.13), Y(1.75), 5, 1.2 * py); g.fillRect(X(d + 0.99), Y(1.75), 5, 1.2 * py);
  }
});
const plane = (w: number, h: number, f: (g: THREE.PlaneGeometry) => void) => { const g = new THREE.PlaneGeometry(w, h); f(g); return g; };
const SIDE_L = plane(CL, EAVE - FLOOR, (g) => g.translate(0, (EAVE + FLOOR) / 2, CW / 2));
const SIDE_R = plane(CL, EAVE - FLOOR, (g) => g.rotateY(Math.PI).translate(0, (EAVE + FLOOR) / 2, -CW / 2));
const extrudeX = (pts: [number, number][], len: number) => {
  const sh = new THREE.Shape(); pts.forEach(([z, y], i) => (i ? sh.lineTo(z, y) : sh.moveTo(z, y))); sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2).rotateY(Math.PI / 2);
};
const arc: [number, number][] = range(13).map((i) => { const a = (Math.PI * i) / 12; return [(CW / 2) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62, EAVE + (ROOF - EAVE) * Math.sin(a) ** 0.8]; });
const ROOF_G = extrudeX(arc, CL);
const CORE_G = extrudeX([[-CW / 2 + 0.02, FLOOR], [CW / 2 - 0.02, FLOOR], [CW / 2 - 0.02, EAVE], [-CW / 2 + 0.02, EAVE]], CL - 0.02);
const WHEEL = new THREE.CylinderGeometry(0.457, 0.457, 0.13, 20).rotateX(Math.PI / 2);

const Coaches: React.FC = () => {
  const mid = (i: number) => HB.locoFront + HB.loco + HB.coach * (i + 0.5), at = (d: number, y = 0): Inst[] => range(HB.coaches).map((i) => ({ s: mid(i) + d, off: HB.left, y }));
  const all = useMemo(() => {
    const kinds = [0, 1].map((k) => at(0).filter((_, i) => (i > 3 && i < 13 ? 1 : 0) === k));
    const roofBits: Inst[] = [], under: Inst[] = [], wheels: Inst[] = [], ribs: Inst[] = [];
    range(HB.coaches).forEach((i) => {
      const c = mid(i);
      const sleeper = i > 3 && i < 13;
      if (!sleeper) for (const d of [-8.6, 8.6]) roofBits.push({ s: c + d, off: HB.left, y: ROOF + 0.02, size: [3.1, 0.34, 1.9] });
      for (const d of sleeper ? [-9, -5.4, -1.8, 1.8, 5.4, 9] : [-3, 0, 3]) roofBits.push({ s: c + d, off: HB.left, y: ROOF + 0.05, size: [0.5, 0.2, 0.5] });
      if (i < 14) for (let d = -11; d <= 11; d += 1) ribs.push({ s: c + d, off: HB.left, y: ROOF - 0.005, size: [0.07, 0.05, 1.7] });
      under.push({ s: c, off: HB.left, y: 0.78, size: [6.5, 0.6, 2.7] });
      for (const b of [-7.45, 7.45]) {
        under.push({ s: c + b, off: HB.left, y: 0.68, size: [3.3, 0.3, 2.6] });
        for (const a of [-1.28, 1.28]) for (const z of [-0.84, 0.84]) wheels.push({ s: c + b + a, off: HB.left + z, y: 0.66 });
      }
    });
    return { kinds, roofBits, under, wheels, ribs, core: at(0), bellows: range(HB.coaches).map((i) => ({ s: mid(i) - HB.coach / 2, off: HB.left, y: 2.35, size: [0.7, 2.5, 1.5] as V3 })) };
  }, []);
  const roof = two("roof", { color: "#aeb4b6", roughness: 0.42, metalness: 0.45 });
  return (
    <group>
      <Many list={all.core} geo={CORE_G} m={std("#a31f28", 0.5)} />
      <Many list={all.core} geo={ROOF_G} m={roof} />
      {([0, 1] as const).map((k) => [SIDE_L, SIDE_R].map((g, j) => <Many key={`${k}${j}`} list={all.kinds[k]!} geo={g} m={two(`side${k}`, { map: coachSide(k), roughness: 0.38, metalness: 0.1 })} />))}
      <Many list={all.roofBits} geo={BOX} m={std("#8f979a", 0.6, 0.3)} />
      <Many list={all.ribs} geo={BOX} m={std("#c3c8c9", 0.5, 0.4)} cast={false} />
      <Many list={all.under} geo={BOX} m={std("#2c2d2f", 0.8)} />
      <Many list={all.wheels} geo={WHEEL} m={std("#4d4a47", 0.6, 0.5)} cast={false} />
      <Many list={all.bellows} geo={BOX} m={std("#232527", 0.95)} />
      <Many list={[{ s: TRAIN_END + 0.05, off: HB.left, y: 2.4, size: [0.1, 2.7, 3.0] }]} geo={BOX} m={std("#a31f28", 0.6)} />
    </group>
  );
};

// ---- track, wires ------------------------------------------------------------------------------------------------
const stone = () => canvasTex("hb-stone", 512, 512, (g) => { g.fillStyle = "#77695c"; g.fillRect(0, 0, 512, 512); speckle(g, "hbst", 512, 512, 5200, ["#9b8d7e", "#5a4e45", "#b3a797", "#6f5a4a", "#85786c"], 3, 7, 0.9); });
const Tracks: React.FC = () => {
  const sleepers = useMemo(() => TRACKS.flatMap((o) => range(640).map((i) => ({ s: -90 + i * 0.95, off: o, y: 0.03, size: [0.26, 0.12, 2.7] as V3 }))), []);
  const poles = useMemo(() => {
    const mast: Inst[] = [], arm: Inst[] = [], ins: Inst[] = [], wire: Inst[] = [], N = 34, P = 55;
    const lines = TRACKS.map((o) => ({ o, m: o > 0 ? 10.4 : o > -13 ? -9.6 : -15.25 }));
    for (let i = -2; i < N; i++) {
      const s = i * P + 12;
      for (const m of [10.4, -9.6, -15.25]) mast.push({ s, off: m, y: 4.1, size: [0.3, 8.2, 0.3] });
      for (const { o, m } of lines) {
        const w = Math.abs(o - m), c = (o + m) / 2;
        arm.push({ s, off: c, y: 7.0, size: [0.09, 0.09, w] }, { s, off: c, y: 5.95, size: [0.07, 0.07, w] });
        ins.push({ s, off: m + (o - m) * 0.16, y: 7.0, size: [0.2, 0.22, 0.5] }, { s, off: m + (o - m) * 0.16, y: 5.95, size: [0.2, 0.22, 0.5] });
        const seg = 5, L = P / seg;
        for (let j = 0; j < seg; j++) {
          const u = (j + 0.5) / seg - 0.5, sag = 5.75 + 4 * 1.15 * u * u;
          wire.push({ s: s + (j + 0.5) * L, off: o, y: 5.5, size: [L, 0.03, 0.03] }, { s: s + (j + 0.5) * L, off: o, y: sag, size: [L, 0.035, 0.035] });
          wire.push({ s: s + j * L + 0.2, off: o, y: (5.5 + sag) / 2, size: [0.025, sag - 5.5, 0.025] });
        }
      }
    }
    return { mast, arm, ins, wire };
  }, []);
  const bed = two("bed", { map: stone(), roughness: 1 });
  return (
    <group>
      <Sweep prof={[[-22.8, -0.35], [-21.4, 0.02], [-4.9, 0.02]]} s0={S0} s1={1850} us={4} vs={4} m={bed} />
      <Sweep prof={[[4.9, 0.02], [9.2, 0.02], [10.3, -0.35]]} s0={S0} s1={1850} us={4} vs={4} m={bed} />
      <Many list={sleepers} geo={BOX} m={std("#aaa193", 0.95)} cast={false} />
      {TRACKS.flatMap((o) => [-0.838, 0.838].map((r) => (
        <group key={`${o}${r}`}>
          <Sweep prof={[[o + r - 0.07, 0.08], [o + r - 0.05, 0.2], [o + r + 0.05, 0.2], [o + r + 0.07, 0.08]]} s0={S0} s1={1850} m={two("rust", { color: "#6d5140", metalness: 0.2 })} />
          <Sweep prof={[[o + r - 0.035, 0.205], [o + r + 0.035, 0.205]]} s0={S0} s1={1850} m={two("steel", { color: "#d5dade", metalness: 0.7, roughness: 0.3 })} />
        </group>
      )))}
      <Many list={poles.mast} geo={BOX} m={std("#8d9498", 0.6, 0.3)} />
      <Many list={poles.arm} geo={BOX} m={std("#9ba2a6", 0.6, 0.3)} />
      <Many list={poles.ins} geo={BOX} m={std("#6b2f22", 0.4)} cast={false} />
      <Many list={poles.wire} geo={BOX} m={std("#3b332d", 0.7, 0.2)} cast={false} />
    </group>
  );
};

// ---- the platform ------------------------------------------------------------------------------------------------
const ROOFS: [number, number][] = [[96, 246], [300, 430], [500, 640], [760, 900], [1020, 1150], [1290, 1400]];
const paving = () => canvasTex("hb-pave", 1024, 1024, (g) => {
  // v runs across the 10 m platform, u covers 10 m of its length
  const tones = ["#b9b2a6", "#aea79b", "#c2bbae", "#b3aca2"];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = tones[Math.floor(random(`pv${i}-${j}`) * 4)]!; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = "rgba(90,82,74,.5)"; g.lineWidth = 2; g.strokeRect(i * 64, j * 64, 64, 64); }
  speckle(g, "hbpv", 1024, 1024, 900, ["#8f877c", "#d4cec3", "#7d756b"], 2, 6, 0.3);
  for (const e of [0, 1]) {
    const y = (m: number, h: number) => (e ? 1024 - (m + h) * 102.4 : m * 102.4);
    g.fillStyle = "#ece8dd"; g.fillRect(0, y(0, 0.4), 1024, 0.4 * 102.4);
    g.fillStyle = "#e9b21c"; g.fillRect(0, y(0.85, 0.42), 1024, 0.42 * 102.4);
  }
});
const roofTex = () => canvasTex("hb-tin", 512, 64, (g) => { for (let i = 0; i < 32; i++) { const gr = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); gr.addColorStop(0, "#5a96c2"); gr.addColorStop(0.5, "#6fa9d2"); gr.addColorStop(1, "#5690bc"); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, 64); } });

const SHIRTS = ["#d9572f", "#2f6fae", "#e8e2d2", "#3f8f5f", "#8e4a9c", "#d9a42a", "#c43c58", "#5a6b7a", "#f0ede4", "#27857f"];
const Platform: React.FC = () => {
  const ramp = (s: number) => Math.min(1, 0.12 + Math.max(0, s) / 9);
  const d = useMemo(() => {
    const cols: Inst[] = [], beams: Inst[] = [], bench: Inst[] = [], lamp: Inst[] = [], stall: Inst[] = [], stallTop: Inst[] = [], far: Inst[] = [], heads: Inst[] = [], bags: Inst[] = [];
    for (const [a, b] of ROOFS) for (let s = a + 3; s < b; s += 7) {
      for (const o of [-1.9, 1.9]) cols.push({ s, off: o, y: 2.9, size: [0.24, 3.9, 0.24] });
      beams.push({ s, off: 0, y: 4.72, size: [0.2, 0.24, 9] });
    }
    for (let s = 34; s < HB.len - 8; s += 26) {
      if (!ROOFS.some(([a, b]) => s > a && s < b)) { cols.push({ s, off: 0, y: 4, size: [0.16, 6.2, 0.16] }); lamp.push({ s, off: 1, y: 7.1, size: [0.34, 0.12, 1.2] }, { s, off: -1, y: 7.1, size: [0.34, 0.12, 1.2] }); }
      bench.push({ s: s + 9, off: 0.45, y: 1.42, size: [2.2, 0.09, 0.5] }, { s: s + 9, off: -0.45, y: 1.42, size: [2.2, 0.09, 0.5] }, { s: s + 9, off: 0, y: 1.75, size: [2.2, 0.6, 0.08] });
    }
    for (const s of [62, 128, 215, 340, 410, 560, 700, 820, 1080, 1340]) { stall.push({ s, off: 0, y: 2.05, size: [4.4, 2.1, 2.4] }); stallTop.push({ s, off: 0, y: 3.2, size: [5.4, 0.2, 3.6], color: pick(`st${s}`, ["#c8362c", "#2f8a5b", "#e09a24"]) }); }
    for (let i = 0; i < 900; i++) {
      const s = 185 + R(`fs${i}`) ** 1.25 * 1290, nearTrain = s < TRAIN_END && R(`ft${i}`) < 0.6, o = nearTrain ? 2.4 + R(`fo${i}`) * 1.9 : (R(`fo${i}`) - 0.5) * 7.6;
      far.push({ s, off: o, y: HB.top + 0.72, size: [1, 1, 1], color: pick(`fc${i}`, SHIRTS) }); heads.push({ s, off: o, y: HB.top + 1.55, color: "#2a1f19" });
    }
    for (let i = 0; i < 90; i++) bags.push({ s: 24 + R(`bs${i}`) * 260, off: (R(`bo${i}`) - 0.5) * 7, y: HB.top + 0.3, size: [0.32 + R(`bw${i}`) * 0.3, 0.6, 0.34], yaw: R(`by${i}`) * 3, color: pick(`bc${i}`, ["#274b7a", "#7a2230", "#2e2f33", "#3d6b4a", "#a8702c"]) });
    return { cols, beams, bench, lamp, stall, stallTop, far, heads, bags };
  }, []);
  const people = useMemo(() => range(96).map((i) => {
    const s = 23 + R(`ps${i}`) ** 1.15 * 168, near = R(`pn${i}`) < 0.55, off = near ? 2.5 + R(`po${i}`) * 1.7 : -3.8 + R(`po${i}`) * 5.6;
    return { s, off, yaw: R(`py${i}`) * 6.28, saree: R(`pq${i}`) < 0.36, shirt: pick(`pc${i}`, SHIRTS), pants: pick(`pp${i}`, ["#2e3440", "#4a4038", "#6b6250", "#26324a"]), stride: R(`pw${i}`) < 0.55 ? 0.9 : 0, k: 0.95 + R(`ph${i}`) * 0.12 };
  }).filter((p) => Math.abs(p.off) > 1.5 || Math.abs(p.s - 62) > 4), []);
  const coolies: [number, number, number][] = [[28, 3.0, 0.2], [31, -2.8, 3.1], [47, 2.0, 0.1], [73, -2.6, 0], [88, 2.7, 3.2]];
  return (
    <group>
      <Sweep prof={[[-5.0, HB.top], [5.0, HB.top]]} s0={0} s1={HB.len} us={10} vs={10} yMul={ramp} step={3} m={two("pave", { map: paving() })} />
      <Sweep prof={[[-4.8, -0.2], [-4.8, HB.top - 0.14], [-5.02, HB.top - 0.14], [-5.02, HB.top]]} s0={0} s1={HB.len} yMul={ramp} step={3} m={two("wall", { color: "#a3978a" })} />
      <Sweep prof={[[4.8, -0.2], [4.8, HB.top - 0.14], [5.02, HB.top - 0.14], [5.02, HB.top]]} s0={0} s1={HB.len} yMul={ramp} step={3} m={two("wall", { color: "#a3978a" })} />
      {ROOFS.map(([a, b]) => (
        <group key={a}>
          <Sweep prof={[[-4.75, 4.78], [0, 5.75], [4.75, 4.78]]} s0={a} s1={b} us={72} vs={4} cast catches={false} m={two("tin", { map: roofTex(), roughness: 0.45, metalness: 0.25 })} />
          <Sweep prof={[[-4.77, 4.5], [-4.77, 4.82]]} s0={a} s1={b} m={two("fascia", { color: "#f2efe6" })} />
          <Sweep prof={[[4.77, 4.5], [4.77, 4.82]]} s0={a} s1={b} m={two("fascia", { color: "#f2efe6" })} />
        </group>
      ))}
      <Many list={d.cols} geo={BOX} m={std("#dfe3e2", 0.6)} />
      <Many list={d.beams} geo={BOX} m={std("#dfe3e2", 0.6)} />
      <Many list={d.lamp} geo={BOX} m={std("#f4f6f4", 0.4)} />
      <Many list={d.bench} geo={BOX} m={std("#4f5f6c", 0.4, 0.4)} />
      <Many list={d.stall} geo={BOX} m={std("#e9e0cd", 0.8)} />
      <Many list={d.stallTop} geo={BOX} m={mat("hbst", () => new THREE.MeshStandardMaterial({ roughness: 0.6 }))} />
      <Many list={d.bags} geo={BOX} m={mat("hbbag", () => new THREE.MeshStandardMaterial({ roughness: 0.6 }))} />
      <Many list={d.far} geo={useMemo(() => new THREE.CapsuleGeometry(0.22, 1.0, 3, 8), [])} m={mat("hbfar", () => new THREE.MeshStandardMaterial({ roughness: 0.9 }))} />
      <Many list={d.heads} geo={useMemo(() => new THREE.SphereGeometry(0.14, 8, 6), [])} m={mat("hbhead", () => new THREE.MeshStandardMaterial({ roughness: 0.9 }))} cast={false} />
      {people.map((p, i) => <Human key={i} at={along(p.s, p.off, HB.top).p} yaw={p.yaw} shirt={p.shirt} pants={p.pants} saree={p.saree} stride={p.stride} s={p.k} />)}
      {coolies.map(([s, o, y], i) => (
        <group key={i} position={along(s, o, HB.top).p} rotation-y={y}>
          <Human at={[0, 0, 0]} shirt="#d3261f" pants="#e8e2d2" stride={0.9} cap="#d3261f" />
          <mesh position={[0, 1.85, 0]} castShadow material={std("#2b4d80", 0.6)}><boxGeometry args={[0.42, 0.3, 0.8]} /></mesh>
          <mesh position={[0, 2.13, 0]} castShadow material={std("#8a2c34", 0.6)}><boxGeometry args={[0.36, 0.25, 0.66]} /></mesh>
        </group>
      ))}
      {/* the near end: a family waiting by a bench */}
      <group position={along(16.5, 0, HB.top).p} rotation-y={along(16.5).yaw}>
        <mesh position={[0, 0.45, 0]} castShadow material={std("#4f5f6c", 0.4, 0.4)}><boxGeometry args={[0.55, 0.09, 2.6]} /></mesh>
        <mesh position={[-0.27, 0.78, 0]} castShadow material={std("#4f5f6c", 0.4, 0.4)}><boxGeometry args={[0.07, 0.55, 2.6]} /></mesh>
        {[-1.1, 1.1].map((z) => <mesh key={z} position={[0, 0.22, z]} castShadow material={std("#39434b", 0.5, 0.4)}><boxGeometry args={[0.45, 0.44, 0.08]} /></mesh>)}
        <Human at={[0.9, 0, 1.9]} yaw={1.2} shirt="#c43c58" pants="#e8c23a" saree />
        <Human at={[1.3, 0, 0.9]} yaw={-1.4} shirt="#f0ede4" pants="#26324a" />
        <Human at={[0.7, 0, -1.9]} yaw={2.4} shirt="#2f6fae" pants="#4a4038" />
        <Human at={[1.2, 0, 1.5]} yaw={0.4} shirt="#d9a42a" pants="#2e3440" s={0.68} />
        <mesh position={[0.9, 0.32, -0.6]} castShadow material={std("#7a2230", 0.6)}><boxGeometry args={[0.35, 0.64, 0.5]} /></mesh>
      </group>
    </group>
  );
};

/** the road beside the line: autos, cars, buses and a wall towards the tracks */
const Road: React.FC = () => {
  const d = useMemo(() => {
    const body: Inst[] = [], cab: Inst[] = [], wheel: Inst[] = [], dash: Inst[] = [];
    let s = -60;
    for (let i = 0; i < 190; i++) {
      s += 5 + R(`rd${i}`) ** 2 * 16;
      const o = R(`rl${i}`) < 0.5 ? -31.6 : -35.6, t = R(`rk${i}`);
      const [l, w, h, c, hc] = t < 0.4 ? [2.7, 1.35, 0.75, "#2e8b4a", "#f2c21c"] : t < 0.85 ? [4.0, 1.7, 0.85, pick(`rc${i}`, ["#f3f3ef", "#b9bfc4", "#a92b2b", "#2b4f86", "#2d2f33"]), "#27323c"] : [10.5, 2.5, 1.5, pick(`rb${i}`, ["#c8402f", "#2f6fae", "#e9e4d4"]), "#e9e4d4"];
      const ln = l as number, wd = w as number, hh = h as number;
      body.push({ s: s + ln / 2, off: o, y: 0.35 + hh / 2, size: [ln, hh, wd], color: c as string });
      cab.push({ s: s + ln / 2, off: o, y: 0.35 + hh + (t < 0.85 ? 0.32 : 0.7), size: [ln * (t < 0.4 ? 0.8 : t < 0.85 ? 0.55 : 0.99), t < 0.85 ? 0.64 : 1.4, wd * 0.94], color: hc as string });
      for (const a of [-0.32, 0.32]) wheel.push({ s: s + ln / 2 + a * ln, off: o, y: 0.25, size: [0.6, 0.6, wd * 1.02] });
      s += ln;
    }
    for (let q = -80; q < 1500; q += 9) dash.push({ s: q, off: -33.6, y: 0.0, size: [4, 0.02, 0.16] });
    return { body, cab, wheel, dash };
  }, []);
  const paint = mat("hbveh", () => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 }));
  return (
    <group>
      <Sweep prof={[[-38.4, -0.12], [-28.8, -0.12]]} s0={S0} s1={1850} m={two("asph", { color: "#5b5c60", roughness: 0.95 })} />
      <Sweep prof={[[-41, -0.05], [-38.4, -0.05]]} s0={S0} s1={1850} m={two("kerb", { color: "#bfb5a3" })} />
      <Sweep prof={[[-25.6, -0.4], [-25.6, 1.9], [-25.3, 1.9], [-25.3, -0.4]]} s0={S0} s1={1850} cast m={two("bwall", { color: "#d9cbb0" })} />
      <Many list={d.body} geo={BOX} m={paint} /><Many list={d.cab} geo={BOX} m={paint} />
      <Many list={d.wheel} geo={BOX} m={std("#1c1c1e", 0.9)} cast={false} />
      <Many list={d.dash} geo={BOX} m={std("#efece2", 0.8)} cast={false} />
    </group>
  );
};

// ---- the station building and the town ---------------------------------------------------------------------------
const facade = () => canvasTex("hb-facade", 512, 512, (g) => {
  g.fillStyle = "#ead9b8"; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const x = 28 + i * 128, y = 44 + r * 256;
    g.fillStyle = "#c8a878"; g.fillRect(x - 8, y - 4, 88, 172);
    g.fillStyle = "#3b4650"; g.beginPath(); g.moveTo(x, y + 164); g.lineTo(x, y + 40); g.arc(x + 36, y + 40, 36, Math.PI, 0); g.lineTo(x + 72, y + 164); g.fill();
  }
  g.fillStyle = "#a4553a"; g.fillRect(0, 232, 512, 14); g.fillRect(0, 498, 512, 14);
});
const windows = () => canvasTex("hb-win", 256, 256, (g) => {
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = random(`w${i}${j}`) < 0.3 ? "#7c8790" : "#59636c"; g.fillRect(16 + i * 64, 16 + j * 64, 30, 34); g.fillStyle = "#d9d4c8"; g.fillRect(8 + i * 64, 54 + j * 64, 46, 5); }
});
const BLOB = (() => {
  const g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.11 * Math.sin(x * 7 + y * 5) + 0.1 * Math.sin(z * 8 - y * 6 + 1) + 0.05 * Math.sin(x * 17 + z * 13); p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g;
})();
const HIP = (() => { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0).toNonIndexed(); g.computeVertexNormals(); return g; })();
const groundTex = () => canvasTex("hb-ground", 1024, 1024, (g) => {
  g.fillStyle = "#a08a63"; g.fillRect(0, 0, 1024, 1024);
  speckle(g, "hbg1", 1024, 1024, 240, ["#8a8a4c", "#7b8246", "#b39a70", "#94754f"], 30, 110, 0.3);
  speckle(g, "hbg2", 1024, 1024, 3000, ["#6f7a3e", "#b9a27c", "#86683f", "#8c9350"], 2, 7, 0.6);
}, [26, 26]);

const Town: React.FC = () => {
  const d = useMemo(() => {
    const house: Inst[] = [], hip: Inst[] = [], tank: Inst[] = [], tree: Inst[] = [], trunk: Inst[] = [];
    const addTree = (k: string, s: number, off: number, h: number) => {
      trunk.push({ s, off, y: h * 0.22, size: [0.4, h * 0.5, 0.4] });
      const c = pick(`${k}c`, ["#4f7434", "#5d8239", "#42672f", "#6b8b40", "#537a3c"]);
      for (let j = 0; j < 5; j++) tree.push({ s: s + (R(`${k}x${j}`) - 0.5) * h * 0.6, off: off + (R(`${k}z${j}`) - 0.5) * h * 0.6, y: h * (0.5 + R(`${k}y${j}`) * 0.32), size: [h * 0.28, h * 0.23, h * 0.28], yaw: j, color: c });
    };
    for (let i = 0; i < 1500; i++) {
      const side = R(`hs${i}`) < 0.55 ? -1 : 1, s = 10 + R(`hx${i}`) * 1850, off = side * ((side > 0 ? 66 : 62) + R(`ho${i}`) ** 1.4 * 760);
      const w = 9 + R(`hw${i}`) * 13, l = 9 + R(`hl${i}`) * 15, h = 4 + R(`hh${i}`) ** 2.2 * 15;
      if (along(s, off).p[0] > -5) continue;
      house.push({ s, off, y: h / 2, size: [l, h, w], yaw: (R(`hy${i}`) - 0.5) * 0.25, color: pick(`hc${i}`, ["#efe6d2", "#e3c9a0", "#d9b08a", "#f4f0e6", "#c9d6d6", "#e8d79a", "#d8a58e", "#cfd8c0"]) });
      if (h < 7.5 && R(`hr${i}`) < 0.5) hip.push({ s, off, y: h, size: [l * 1.12, 2.6, w * 1.12], yaw: house[house.length - 1]!.yaw, color: pick(`hq${i}`, ["#a8563a", "#96492f", "#b9694a"]) });
      else tank.push({ s: s + l * 0.25, off, y: h + 0.9, size: [1.8, 1.8, 1.8] });
    }
    for (let i = 0; i < 1100; i++) { const side = R(`ts${i}`) < 0.5 ? -1 : 1; addTree(`t${i}`, -40 + R(`tx${i}`) * 1900, side * (44 + R(`to${i}`) ** 1.6 * 700), 7 + R(`th${i}`) * 7); }
    for (let i = 0; i < 90; i++) addTree(`n${i}`, i * 20 + R(`nx${i}`) * 12, -(44 + R(`no${i}`) * 9), 6 + R(`nh${i}`) * 5);
    for (let i = 0; i < 70; i++) addTree(`m${i}`, 210 + i * 22 + R(`mx${i}`) * 12, 17 + R(`mo${i}`) * 13, 6 + R(`mh${i}`) * 5);
    return { house, hip, tank, tree, trunk };
  }, []);
  const vc = (k: string, map?: THREE.Texture) => mat(`hbv${k}`, () => new THREE.MeshStandardMaterial({ roughness: 0.92, map: map ?? null }));
  const F = facade(); F.repeat.set(9, 1);
  const wallM = two("fac", { map: F });
  const plainR = two("tile", { color: "#a9553a" });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[-700, -0.36, 0]} receiveShadow material={mat("hb-gr", () => new THREE.MeshStandardMaterial({ map: groundTex(), roughness: 1 }))}><planeGeometry args={[3000, 3000]} /></mesh>
      <Many list={d.house} geo={BOX} m={vc("house", windows())} />
      <Many list={d.hip} geo={HIP} m={vc("hip")} />
      <Many list={d.tank} geo={BOX} m={std("#2d3338", 0.6)} cast={false} />
      <Many list={d.tree} geo={BLOB} m={vc("tree")} />
      <Many list={d.trunk} geo={BOX} m={std("#5f4a36", 0.95)} cast={false} />
      {/* the main building on the train's far side */}
      <group position={along(125, 29).p}>
        <mesh position={[0, 4.6, 0]} material={wallM} castShadow receiveShadow><boxGeometry args={[150, 9.6, 14]} /></mesh>
        <mesh geometry={HIP} position={[0, 9.3, 0]} scale={[156, 3.6, 17]} material={plainR} castShadow />
        {[-60, 0, 60].map((x) => <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 6.4, 0]} material={std("#f1e4c8", 0.9)} castShadow><boxGeometry args={[15, 13, 17]} /></mesh>
          <mesh geometry={HIP} position={[0, 12.9, 0]} scale={[17, 5, 19]} material={plainR} castShadow />
        </group>)}
      </group>
    </group>
  );
};

/** the whole place, in metres; its near platform end is at the origin */
export const Hubballi: React.FC = () => {
  const l = along(HB.locoFront + HB.loco / 2, HB.left);
  return (
    <group>
      <Town /><Road /><Tracks /><Platform /><Coaches />
      <group position={l.p} rotation-y={l.yaw}><Wap7 headlight={1} panto={[0, 1]} number="" /></group>
    </group>
  );
};
