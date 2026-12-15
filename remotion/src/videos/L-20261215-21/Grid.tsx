// Grid: a night landscape: a power station with tall stacks on the left, pylons carrying lines right to a campus of
// data-centre halls, a big sign board by the road, a country's worth of city lights along a coast in the distance.
// Actions: plant, plantnew (a second station lights on the horizon), lines, beads (power racing along them), campus,
// grow, double, biggrow (new halls rise), ailit/dimai/relight (the AI halls glow green, the ordinary ones dim), dots
// (question dots rise from the land), sky (thousands more), rain (they stream into the campus), one (a single dot
// rises alone), dim (everything else dims), board, bar, barnext (a second, taller bar), figb/fignew/figs (flashes as
// figures land), city, country, countrylit, share (a small slice of the lights turns green), drop, dropring.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, rnd, TECH, type V3 } from "../../three/index";
import { Beam, Dots, FloorGrid, lerpV, NIGHT, q, Ripples, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { GREEN } from "./chip";

const PLANT: V3 = [-16, 0, -2];
const CAMPUS: V3 = [13, 0, -1];
const BOARD: V3 = [4.5, 0, 6];
const PYLONS: V3[] = [[-11, 0, -1.6], [-6, 0, -1.2], [-1, 0, -0.9], [4, 0, -0.8], [8.5, 0, -0.9]];
const PY_H = 5.2;
// campus halls: four rows (the first standing, then grow, double, biggrow), five halls a row
const HALLS = Array.from({ length: 20 }, (_, i) => ({ row: Math.floor(i / 5), col: i % 5, ai: (i * 7) % 3 === 0 }));
const hallPos = (row: number, col: number): V3 => [CAMPUS[0] + col * 2.6 - 5.2, 0, CAMPUS[2] - 6 + row * 3.3];

const Grid: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const flash = (n: string, d = 20) => (has(n) && on(n) ? Math.max(0, 1 - (f - at(n)) / d) : 0);
  const dim = 1 - 0.75 * k("dim", 14);
  const plant = Math.max(0.35, k("plant", 12)) * dim;
  const lines = Math.max(0.2, k("lines", 14), k("beads", 10) * 0.7) * dim;
  const beads = k("beads", 10) * dim;
  const campus = Math.max(0.3, k("campus", 12), k("relight", 12)) * dim;
  const rise = [1, Math.max(k("grow", 24), has("double") || has("biggrow") || has("ailit") ? 1 : 0), Math.max(k("double", 24), has("biggrow") ? 1 : 0), k("biggrow", 30)];
  const ai = Math.max(k("ailit", 12), 0) * (1 - k("relight", 12) * 0.5);
  const dimAI = Math.max(k("dimai", 12) - k("relight", 12), 0);
  const board = Math.max(k("board", 12), has("bar") || has("figb") || has("barnext") ? 0.8 : 0);
  const bar1 = Math.max(k("bar", 24), has("barnext") || has("fignew") ? 1 : 0), bar2 = k("barnext", 40);
  // question dots rising from the land, more on `sky`, then streaming into the campus
  const nDots = has("sky") && on("sky") ? 160 : has("dots") ? 50 : 0;
  const rain = k("rain", 30);
  const dots = (has("dots") && on("dots")) || (has("sky") && on("sky")) ? Array.from({ length: nDots }, (_, i): V3 => {
    const start = has("dots") ? at("dots") : at("sky");
    const u = Math.min(1, Math.max(0, ((f - start) * 0.02 + rnd("qd", i) * 0.6)));
    const from: V3 = [(rnd("qd", i + 300) - 0.5) * 60, 0.2, -6 - rnd("qd", i + 600) * 30];
    const up: V3 = [from[0] * 0.8, 4 + 8 * u + rnd("qd", i + 900) * 4, from[2]];
    const inC: V3 = [CAMPUS[0] + (rnd("qd", i + 1200) - 0.5) * 10, 1.5, CAMPUS[2] + (rnd("qd", i + 1500) - 0.5) * 8];
    return rain > 0.02 ? lerpV(up, inC, Math.min(1, rain * 1.2 - rnd("qd", i + 1800) * 0.2)) : lerpV(from, up, u);
  }) : [];
  const lone = has("one") && on("one") ? [lerpV([CAMPUS[0] - 10, 0.3, 2], [CAMPUS[0] - 10, 6, 2], k("one", 40))] : [];
  // the city lights along a coast
  const city = k("city", 16), country = k("country", 40), countryLit = flash("countrylit", 30), share = k("share", 14);
  const coast = React.useMemo(() => Array.from({ length: 2000 }, (_, i): V3 => {
    const t = rnd("cs", i), x = -70 + t * 140, z = -14 - 10 * Math.sin(t * 5) - rnd("cs", i + 2000) * 40;
    return [x, 0.15, z];
  }), []);
  const nCity = Math.floor(700 + 1300 * country);
  const cityPts = city > 0.02 || has("country") ? coast.slice(0, nCity) : [];
  const greenPts = share > 0.02 ? cityPts.filter((_, i) => i % 60 === 0) : [];
  const beadPts = beads > 0.02 ? PYLONS.slice(0, -1).flatMap((a, i) => Array.from({ length: 5 }, (_, j): V3 => {
    const c = PYLONS[i + 1]!, u = ((f * (0.03 + 0.03 * flash("double", 60))) + j / 5) % 1;
    return [a[0] + (c[0] - a[0]) * u, PY_H - 0.2 - Math.sin(u * Math.PI) * 0.5, a[2] + (c[2] - a[2]) * u];
  })) : [];
  const dropT = has("drop") && on("drop") ? Math.min(1, (f - at("drop")) / 24) : -1;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 2.5, -1], dir: [0.05, 0.3, 1], d: 24 },
    plant: { look: [PLANT[0], 3.5, PLANT[2]], dir: [0.35, 0.22, 1], d: 13 },
    campus: { look: [CAMPUS[0], 1.2, CAMPUS[2] - 1], dir: [-0.25, 0.4, 1], d: 11 },
    board: { look: [BOARD[0], 3.6, BOARD[2]], dir: [0.12, 0.08, 1], d: 11 },
    city: { look: [0, 0, -34], dir: [0, 0.5, 1], d: 30 },
    sky: { look: [0, 5, -10], dir: [0.1, 0.12, 1], d: 24 },
  };
  const pos = (on2: string): V3 => on2 === "board" ? [BOARD[0] - 1.2, 4.55, BOARD[2] + 0.12] : on2 === "boardnew" ? [BOARD[0] + 1.3, 4.55, BOARD[2] + 0.12] : [0, 9, -16];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="grid" backdrop={NIGHT} floor={false} bloom={1.25} light={0.7}
      dust={{ c: [0, 4, -6], r0: 10, r1: 40, size: 0.14, color: "#9fc8ff" }} fog={{ color: "#03050c", near: 30, far: 140 }}>
      {/* the land */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -20]}><planeGeometry args={[220, 140]} /><meshBasicMaterial color="#070b14" /></mesh>
      <Beam a={[-40, 0.02, 4.8]} b={[40, 0.02, 4.8]} r={0.25} color="#1b2230" o={1} />
      <FloorGrid x0={-60} x1={60} z0={-60} z1={10} y={0.02} step={2} color="#1e2a40" o={0.7} />
      <Dots pts={cityPts} color="#ffd59a" size={1.1 + 0.6 * countryLit} o={q(Math.max(city, country, 0.55) * dim)} />
      <Dots pts={greenPts} color={GREEN} size={1.3} o={q(share)} />
      <Hit f={f} hit={hitFrames(b)}>
        {/* the power station */}
        <group position={PLANT}>
          <mesh position={[0, 1.4, 0]} material={mat("clay", "#262b34")}><boxGeometry args={[5, 2.8, 3.5]} /></mesh>
          {[-1.4, 0, 1.4].map((x, i) => (
            <group key={i} position={[x, 0, -1]}>
              <mesh position={[0, 4, 0]} material={mat("clay", "#3a404a")}><cylinderGeometry args={[0.35, 0.5, 8, 16]} /></mesh>
              <mesh position={[0, 8.05, 0]} material={glow("#ff6a4a", q(0.3 + 0.6 * plant, 10))}><torusGeometry args={[0.36, 0.05, 6, 24]} /></mesh>
              {Array.from({ length: 4 }, (_, j) => { const u = ((f * 0.008 + j / 4 + i * 0.2) % 1); return <mesh key={j} position={[u * 3, 8.5 + u * 5, 0]} material={glow("#cdd6e6", q(0.2 * plant * (1 - u)))}><sphereGeometry args={[0.5 + u * 1.4, 10, 8]} /></mesh>; })}
            </group>
          ))}
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-2 + i * 0.8, 1.6, 1.76]} material={glow("#ffd9a0", q(0.2 + 0.6 * plant, 10))}><boxGeometry args={[0.4, 0.5, 0.02]} /></mesh>)}
        </group>
        {has("plantnew") && <group position={[-34, 0, -40]} scale={1.4 * k("plantnew", 20)}>
          <mesh position={[0, 1.4, 0]} material={mat("clay", "#262b34")}><boxGeometry args={[5, 2.8, 3.5]} /></mesh>
          {[-1.4, 1.4].map((x, i) => <mesh key={i} position={[x, 8.05, -1]} material={glow("#ff6a4a", 0.9)}><torusGeometry args={[0.36, 0.05, 6, 24]} /></mesh>)}
          {[-1.4, 1.4].map((x, i) => <mesh key={i} position={[x, 4, -1]} material={mat("clay", "#3a404a")}><cylinderGeometry args={[0.35, 0.5, 8, 16]} /></mesh>)}
        </group>}
        {/* the pylons and their lines */}
        {PYLONS.map((P, i) => (
          <group key={i} position={P}>
            <Beam a={[-0.5, 0, 0]} b={[0, PY_H, 0]} r={0.06} color="#5a606a" o={1} />
            <Beam a={[0.5, 0, 0]} b={[0, PY_H, 0]} r={0.06} color="#5a606a" o={1} />
            <Beam a={[-1.0, PY_H - 0.3, 0]} b={[1.0, PY_H - 0.3, 0]} r={0.05} color="#5a606a" o={1} />
          </group>
        ))}
        {PYLONS.slice(0, -1).map((a, i) => <Beam key={i} a={[a[0], PY_H - 0.25, a[2]]} b={[PYLONS[i + 1]![0], PY_H - 0.25, PYLONS[i + 1]![2]]} r={0.025} color={TECH.amber} o={q(0.15 + 0.7 * lines, 10)} />)}
        <Beam a={[PLANT[0] + 2.5, 2.5, PLANT[2]]} b={[PYLONS[0]![0], PY_H - 0.25, PYLONS[0]![2]]} r={0.025} color={TECH.amber} o={q(0.15 + 0.7 * lines, 10)} />
        <Beam a={[PYLONS[4]![0], PY_H - 0.25, PYLONS[4]![2]]} b={[CAMPUS[0] - 5, 1.6, CAMPUS[2] - 2]} r={0.025} color={TECH.amber} o={q(0.15 + 0.7 * lines, 10)} />
        {/* the campus */}
        {HALLS.map((h, i) => {
          const s = h.row === 0 ? 1 : rise[h.row]!;
          if (s <= 0.02) return null;
          const P = hallPos(h.row, h.col), H = h.row === 3 ? 2.4 : 1.4;
          const tint = h.ai ? (ai > 0.02 ? GREEN : TECH.cyan) : TECH.cyan;
          const lit = q((h.ai ? campus + ai * 0.6 : campus * (1 - 0.7 * dimAI)) * (0.7 + 0.3 * s), 10);
          return (
            <group key={i} position={P} scale={[1, s, 1]}>
              <mesh position={[0, H / 2, 0]} material={mat("clay", "#1d222b")}><boxGeometry args={[2.2, H, 2.6]} /></mesh>
              <mesh position={[0, H * 0.55, 1.31]} material={glow(tint, Math.min(1, 0.15 + 0.7 * lit))}><boxGeometry args={[1.8, H * 0.25, 0.02]} /></mesh>
              <mesh position={[0, H + 0.02, 0]} material={glow(tint, Math.min(1, 0.05 + 0.3 * lit))}><boxGeometry args={[2.0, 0.02, 2.4]} /></mesh>
            </group>
          );
        })}
        {/* the sign board by the road */}
        <group position={BOARD}>
          {[-2.2, 2.2].map((x, i) => <mesh key={i} position={[x, 1.6, 0]} material={mat("brushed", "#3a404a")}><boxGeometry args={[0.15, 3.2, 0.15]} /></mesh>)}
          <mesh position={[0, 4.0, -0.05]} material={mat("brushed", "#1a1f28")}><boxGeometry args={[5.4, 2.6, 0.1]} /></mesh>
          <mesh position={[0, 2.72, 0.02]} material={glow(TECH.cyan, q(0.2 + 0.6 * board + 0.4 * Math.max(flash("figb"), flash("fignew"), flash("board")), 10))}><boxGeometry args={[5.3, 0.04, 0.02]} /></mesh>
          {bar1 > 0.02 && <mesh position={[-1.2, 2.85 + 0.55 * bar1 * 0.5, 0.05]} material={glow(TECH.cyan, 0.85)}><boxGeometry args={[1.4, 0.55 * bar1, 0.04]} /></mesh>}
          {bar2 > 0.02 && <mesh position={[1.3, 2.85 + 1.25 * bar2 * 0.5, 0.05]} material={glow(TECH.amber, 0.9)}><boxGeometry args={[1.4, 1.25 * bar2, 0.04]} /></mesh>}
        </group>
      </Hit>
      <Dots pts={beadPts} color={TECH.amber} size={0.28} o={q(beads)} />
      <Dots pts={dots} color={TECH.cyan} size={0.35} o={0.95} />
      <Dots pts={lone} color={TECH.white} size={0.7} o={1} />
      {dropT >= 0 && dropT < 1 && <mesh position={[CAMPUS[0] - 9, 9 - 8.6 * dropT * dropT, 3]} material={glow("#9fdcff", 1)}><sphereGeometry args={[0.35, 16, 12]} /></mesh>}
      <Ripples f={f} start={has("drop") ? at("drop") + 24 : has("dropring") ? at("dropring") : Infinity} n={3} reach={3} period={30} color="#9fdcff" position={[CAMPUS[0] - 9, 0.05, 3]} />
      <SignBoard b={b} at={[CAMPUS[0] - 9, 3.2, 3.2]} w={3.6} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [CAMPUS[0] - 9, 3.2, 3.26]} signH={0.55} />
    </Shot>
  );
};
export default Grid;
