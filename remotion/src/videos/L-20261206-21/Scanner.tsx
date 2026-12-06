// Scanner: inside a chip-printing scanner. Light comes down through a glowing mask, narrows through a lens column and
// prints the mask's pattern into one bright window on a blank silicon wafer. Rulers mark the window's two sides; the
// wafer steps under the lens and window after window prints; one window becomes a die; a red outline twice the size is
// crossed out; two dies at the limit slide together with a seam between them.
// Actions: light, beamon, mask, shrink, window, print, flash, dims, dimb, hold, step, fill, stamp, die, pick, big, cross,
// fit, two, join, sep, slow, wire, ask.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Die, glow, mat, TECH, type V3 } from "../../three/index";
import { Ask, Beam, Cone, FloorGrid, LAB, q, Hit, Shot, useBeat, Words, type Anchor } from "./kit";

const WW = 0.78, WH = 0.99; // the printing window's sides, in the ratio of the real field (an illustration)
const R = 3.2; // wafer radius
const GRID: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const x = i * (WW + 0.06), z = j * (WH + 0.06);
    if (Math.hypot(Math.abs(x) + WW / 2, Math.abs(z) + WH / 2) < R * 0.95) out.push([x, z]);
  }
  // start in the middle and spiral out, like a stepper's order (roughly)
  return out.sort((a, c) => Math.hypot(a[0], a[1]) - Math.hypot(c[0], c[1]) || a[0] - c[0]);
})();

const Rect: React.FC<{ at: V3; w: number; h: number; color: string; o: number; t?: number }> = ({ at, w, h, color, o, t = 0.03 }) =>
  o <= 0.02 ? null : (
    <group position={at}>
      {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, 0, (s * h) / 2]} material={glow(color, q(o, 10))}><boxGeometry args={[w + t, 0.02, t]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`v${s}`} position={[(s * w) / 2, 0, 0]} material={glow(color, q(o, 10))}><boxGeometry args={[t, 0.02, h + t]} /></mesh>)}
    </group>
  );

const Scanner: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const early = p.beat.id === "s_light";
  const top = p.beat.id !== "s_light" && p.beat.id !== "s_field"; // the later beats look down on the wafer
  const beam = Math.max(hot("beamon"), hot("light", 20), early ? 0 : 1);
  const flash = has("flash") ? (f >= at("flash") ? Math.max(0.35, 1 - ((f - at("flash")) % 16) / 16) : 0) : 1;
  const step = hot("step", 30);
  const nFill = has("fill") ? Math.floor(Math.max(0, f - at("fill")) / 5) + 1 : p.beat.id === "s_big" || p.beat.id === "s_two" || p.beat.id === "tease4" ? GRID.length : 1;
  const win = Math.max(hot("window"), early ? 0 : 1);
  const shift = step * 1.2;
  // the dies: one fills the centre window, a second the window beside it; join slides them together
  const die1 = Math.max(hot("die"), p.beat.id === "s_two" || p.beat.id === "tease4" ? 1 : 0);
  const die2 = Math.max(hot("two"), p.beat.id === "tease4" ? 1 : 0);
  const sepK = hot("sep", 18) * (1 - hot("join", 14));
  const join = p.beat.id === "s_two" ? hot("join", 18) : 0;
  const dx = WW + 0.06 - join * 0.06 + sepK * 1.6;
  const big = hot("big"), cross = hot("cross", 8), fit = hot("fit");
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 3.6, 0], dir: [0.4, 0.25, 1], d: 15 },
    mask: { look: [0, 7.6, 0], dir: [0.4, 0.2, 1], d: 8 },
    wafer: { look: [0, 0.6, 0], dir: [0.3, 0.75, 1], d: 9 },
    window: { look: [0.4, 0.6, 0], dir: [0.35, 1.3, 1], d: 5.6 },
    grid: { look: [0, 0.6, 0], dir: [0.3, 1.3, 1], d: 9.5 },
  };
  const pos = (on: string): V3 => ({
    mask: [1.8, 7.9, 0.4], wafer: [2.6, 0.9, 1.6], w: [0, 0.75, WH / 2 + 0.35], h: [WW / 2 + 0.4, 0.75, 0], window: [0.6, 0.9, 0.6],
  } as Record<string, V3>)[on] ?? [0, 2, 0];
  const lensY = [4.2, 4.8, 5.4, 6.0];
  return (
    <Shot p={p} b={b} anchors={anchors} seed={top ? "scanner-top" : "scanner"} backdrop={LAB} floor="reflect" bloom={1.15} light={0.95}
      dust={{ c: [0, 4, 0], r0: 4, r1: 14, size: 0.06, color: "#a8f0ff" }} fog={{ color: "#020609", near: 16, far: 46 }}>
      <FloorGrid x0={-10} x1={10} z0={-8} z1={8} y={0.005} step={1} color="#1c3a44" o={0.5} />
      {/* the wafer stage and the blank wafer */}
      <Hit f={f} hit={b.hit0} amp={0.02}><group position={[-shift, 0, 0]}>
        <mesh position={[0, 0.25, 0]} material={mat("brushed", "#59616d")} castShadow><boxGeometry args={[7.4, 0.5, 7.4]} /></mesh>
        <mesh position={[0, 0.52, 0]} material={mat("silicon", "#4a4f7a")}><cylinderGeometry args={[R, R, 0.04, 96]} /></mesh>
        {/* printed windows: the pattern, glowing faintly once printed */}
        {GRID.slice(0, nFill).map(([x, z], i) => (
          <mesh key={i} position={[x, 0.545, z]} rotation-x={-Math.PI / 2} material={glow(i === 0 ? "#bff4ff" : "#7fd6ff", q((i === 0 ? win : 0.4) * (i === 0 ? 0.6 + 0.4 * flash : 1) * 0.32, 10))}>
            <planeGeometry args={[WW, WH]} />
          </mesh>
        ))}
        {GRID.slice(0, nFill).map(([x, z], i) => <Rect key={`r${i}`} at={[x, 0.55, z]} w={WW} h={WH} color="#dff8ff" o={(i === 0 ? win : 0.3) * 0.7} t={0.02} />)}
        {/* the die in the window, and the second die beside it */}
        {die1 > 0.02 && <Die size={1} seed="bw--1" cores={[3, 4]} lit={q(0.4 + 0.5 * die1)} thick={0.05} scale={[WW * 0.97, 1, WH * 0.97]} position={[sepK * -0.8, 0.56 + (1 - die1) * 0.6, 0]} />}
        {die2 > 0.02 && <Die size={1} seed="bw-1" cores={[3, 4]} lit={q(0.4 + 0.5 * die2)} thick={0.05} scale={[WW * 0.97, 1, WH * 0.97]} position={[dx - sepK * 0.8, 0.56 + (1 - die2) * 0.6, 0]} />}
        {(join > 0.3 || (p.beat.id === "tease4" && hot("join") > 0.3)) && <mesh position={[(dx) / 2, 0.6, 0]} material={glow(TECH.cyan, q(0.5 + 0.5 * Math.sin(f * 0.4), 10))}><boxGeometry args={[0.05, 0.02, WH * 0.9]} /></mesh>}
        <Rect at={[0, 0.58, 0]} w={WW + 0.02} h={WH + 0.02} color="#ffffff" o={fit} t={0.035} />
        {fit > 0.02 && die2 > 0.02 && <Rect at={[dx, 0.58, 0]} w={WW + 0.02} h={WH + 0.02} color="#ffffff" o={fit} t={0.035} />}
        {/* too big: a red outline twice the window, crossed out */}
        {big > 0.02 && <Rect at={[0, 0.6, 0]} w={WW * 2 * big} h={WH * 2 * big} color="#ff5a4a" o={big} t={0.045} />}
        {cross > 0.02 && [1, -1].map((s) => <mesh key={s} position={[0, 0.65, 0]} rotation-y={s * 0.9} scale={[cross, 1, 1]} material={glow("#ff5a4a", 1)}><boxGeometry args={[2.2, 0.03, 0.09]} /></mesh>)}
        {/* the slow way: a long wire looping off the board between two separate chips */}
        {has("slow") && (() => {
          const a: V3 = [-sepK * 0.8, 0.62, WH / 2], c: V3 = [dx - sepK * 0.8, 0.62, WH / 2];
          const mid: V3 = [(a[0] + c[0]) / 2, 0.62, 2.6];
          const u = Math.max(0, ((f - at("slow")) * 0.008) % 1);
          const pt = u < 0.5 ? [a[0] + (mid[0] - a[0]) * u * 2, 0.64, a[2] + (mid[2] - a[2]) * u * 2] : [mid[0] + (c[0] - mid[0]) * (u - 0.5) * 2, 0.64, mid[2] + (c[2] - mid[2]) * (u - 0.5) * 2];
          return (
            <group>
              <Beam a={a} b={mid} r={0.02} color="#ffb340" o={q(0.5 + 0.4 * hot("wire"), 10)} />
              <Beam a={mid} b={c} r={0.02} color="#ffb340" o={q(0.5 + 0.4 * hot("wire"), 10)} />
              <mesh position={pt as V3} material={glow(TECH.white, 1)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
            </group>
          );
        })()}
      </group></Hit>
      {/* the lens column */}
      {!top && lensY.map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh material={mat("brushed", "#7c8592", { transparent: top, opacity: top ? 0.35 : 1 })}><cylinderGeometry args={[1.1 - i * 0.05, 1.1 - i * 0.05, 0.45, 48, 1, true]} /></mesh>
          <mesh material={mat("glass")}><cylinderGeometry args={[0.95, 0.95, 0.12, 48]} /></mesh>
        </group>
      ))}
      {/* the mask, above the lens */}
      {!top && <group position={[0, 7.7, 0]}>
        <mesh material={mat("glass", "#d8f3ff")}><boxGeometry args={[3.2, 0.06, 3.2]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-1.1 + (i % 3) * 1.1, 0.04, -1.1 + Math.floor(i / 3) * 1.1]} rotation-x={-Math.PI / 2} material={glow(i % 2 ? "#7fd6ff" : "#bff4ff", q(0.15 + 0.75 * Math.max(hot("mask"), early ? 0 : 0.6), 10))}>
            <planeGeometry args={[0.9, 0.9]} />
          </mesh>
        ))}
      </group>}
      {/* the lamp and the light */}
      {!top && <mesh position={[0, 9.6, 0]} material={mat("brushed", "#4a525e")}><boxGeometry args={[2.4, 0.6, 2.4]} /></mesh>}
      {beam > 0.02 && !top && <Beam a={[0, 9.3, 0]} b={[0, 7.7, 0]} r={1.5} color="#cff6ff" o={q(0.12 * beam * flash, 10)} />}
      {beam > 0.02 && !top && <Cone a={[0, 7.6, 0]} b={[0, 6.2, 0]} r={1.5} color="#cff6ff" o={q(0.12 * beam * flash, 10)} />}
      {beam > 0.02 && <Cone a={[0, 0.6, 0]} b={[0, 4.0, 0]} r={0.9 - 0.35 * Math.max(hot("shrink"), early ? 0 : 1)} color="#e6fbff" o={q((top ? 0.12 : 0.22) * beam * flash, 10)} />}
      <Ask b={b} at={[0.6, 2.4, 0]} />
      <Words b={b} pos={pos} signAt={() => [-3.6, 6.4, -1]} px={44} off={[0.5, 0.5, 0]} signH={0.6} />
    </Shot>
  );
};
export default Scanner;
