// Fibre: inside one glass fibre, cut open along its length and seen from the side: a glowing core in the middle,
// wrapped in paler cladding. Light zigzags down the core, bouncing off the boundary. Actions: fibre, split, core,
// shine, clad, both (the two glasses), beam, bend, less, edge, angle, bounce (why light stays in), zig, flash, more,
// run, words, glow (total internal reflection), clear, sparkle, speck, hit, dim, remove (purity), red, green, blue,
// pick, bits (colours), wire, spark, wirefade, fast, blink, dense (why not copper), speed, ask (tease).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, GlowLine, mat, TECH, type V3 } from "../../three/index";
import { Ask, q, Shot, useBeat, Words, type Anchor } from "./kit";

const RC = 1, RCL = 1.7; // core and cladding radius
const X0 = -14, X1 = 30;
const BG = { top: "#03182a", bottom: "#00050a", glow: "rgba(60,200,255,0.14)" };
/** the zigzag the light takes: bouncing between the core's walls, period p along x */
const zig = (x: number, p = 3.4, ph = 0) => { const u = (((x + ph) / p) % 1 + 1) % 1; return (u < 0.5 ? -1 + 4 * u : 3 - 4 * u) * RC * 0.94; };

const Fibre: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0, 0], dir: [0.15, 0.3, 1], d: 9.5 },
    core: { look: [0, 0, 0], dir: [0.1, 0.25, 1], d: 5.5 },
    edge: { look: [0.6, RC, 0], dir: [0.1, 0.25, 1], d: 4.4 },
    far: { look: [6, 0, 0], dir: [-0.6, 0.35, 1], d: 10 },
    speck: { look: [2, 0.2, 0], dir: [0.1, 0.2, 1], d: 4.2 },
    wire: { look: [0, -1.4, 0], dir: [0.1, 0.25, 1], d: 7.5 },
  };
  const pos = (on: string): V3 => ({ core: [-3.5, 0.3, 0.6], clad: [-3.5, RC + 0.45, 0.6], edge: [1.2, RC + 0.5, 0.6], far: [3, RCL + 0.8, 0.4], speck: [2.4, 0.9, 0.6] } as Record<string, V3>)[on] ?? [0, RCL + 0.6, 0];
  // the ray's front: starts on the beat's first zig moment and runs along
  const t0 = has("zig") ? at("zig") : has("beam") ? at("beam") : 0;
  const head = Math.min(X1, X0 + 6 + 0.22 * Math.max(0, f - t0) + 0.4 * Math.max(0, f - at("run", Infinity)));
  const pts = (ph: number, z: number, from = X0): V3[] => { const out: V3[] = []; for (let x = from; x <= head; x += 0.17) out.push([x, zig(x, 3.4, ph), z]); return out; };
  // flashes travel along the zigzag as bright beads
  const beadsOn = has("zig") || has("flash") || has("blink") || has("red");
  const dense = 1 + 2 * hot("blink", 30) + 2 * hot("dense", 20);
  const beads = (ph: number, z: number, color: string, o = 1, after = -99) => beadsOn ? Array.from({ length: Math.round(10 * dense) }, (_, i) => {
    const x = X0 + ((((f - t0) * 0.22 + i * (4.4 / dense)) % 44) + 44) % 44;
    if (x > head || x < after) return null;
    const dimmed = has("dim") && f >= at("dim") && !(has("remove") && f >= at("remove")) && x > 2 ? 0.35 : 1;
    return <mesh key={`${color}${i}`} position={[x, zig(x, 3.4, ph), z]} material={glow(color, q(o * dimmed, 10))}><sphereGeometry args={[0.09, 10, 8]} /></mesh>;
  }) : null;
  const colours = has("red") ? [["#ff4d5e", 0, -0.25, hot("red")], ["#4dff8a", 1.1, 0, hot("green")], ["#5aa8ff", 2.2, 0.25, hot("blue")]] as const : null;
  const split = has("split") ? hot("split", 20) : 1;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="fibre" backdrop={BG} floor={false} bloom={1.25} light={0.8}
      dust={{ c: [0, 0, 0], r0: 3, r1: 12, size: 0.07, color: "#7fd8ff" }} fog={{ color: "#010a12", near: 12, far: 40 }}>
      <ambientLight intensity={0.4} color="#6fb4e0" />
      {/* glints inside the glass, so the cladding is never a flat sheet */}
      {Array.from({ length: 80 }, (_, i) => <mesh key={`g${i}`} position={[X0 + ((i * 53) % 44), (((i * 37) % 17) / 17 - 0.5) * 2 * RCL * 0.95, -0.3 - ((i * 13) % 7) * 0.05]} material={glow(i % 3 ? "#9fdcff" : "#ffffff", q(0.25 + 0.35 * Math.max(0, Math.sin(f * 0.05 + i)), 10))}><sphereGeometry args={[0.025 + 0.02 * (i % 3), 6, 4]} /></mesh>)}
      {/* the cladding (back half) and the core (back half), cut open lengthwise */}
      <mesh position={[(X0 + X1) / 2, 0, 0]} rotation-z={Math.PI / 2} material={mat("glass", has("sea") || has("blue") && p.beat.id === "tease3" ? "#2a7fb8" : "#7fa9c4", { opacity: q(0.1 + 0.18 * Math.max(hot("clad"), hot("both")), 10), side: 2 })}>
        <cylinderGeometry args={[RCL, RCL, X1 - X0, 48, 1, true, 0, Math.PI]} />
      </mesh>
      <mesh position={[(X0 + X1) / 2, 0, -0.02]} rotation-z={Math.PI / 2} material={mat("glass", "#38c8ff", { opacity: q(0.22 + 0.3 * Math.max(hot("core"), hot("shine"), hot("glow"), hot("clear") * 0.5) * split, 10), side: 2 })}>
        <cylinderGeometry args={[RC, RC, X1 - X0, 48, 1, true, 0, Math.PI]} />
      </mesh>
      {/* the boundary lines between core and cladding, and the cladding's outer edge */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[(X0 + X1) / 2, s * RC, 0]} material={glow("#7fd0ff", q(0.35 + 0.6 * Math.max(hot("edge"), hot("flash")), 10))}><boxGeometry args={[X1 - X0, 0.03, 0.03]} /></mesh>
          <mesh position={[(X0 + X1) / 2, s * (RC + (RCL - RC) * split), 0]} material={glow("#cfe9f6", 0.35)}><boxGeometry args={[X1 - X0, 0.02, 0.02]} /></mesh>
        </group>
      ))}
      {/* the zigzag ray(s) */}
      {(has("zig") || has("beam")) && !colours && <GlowLine points={pts(0, 0.05)} color={TECH.cyan} width={5} />}
      {(has("zig") || has("flash")) && !colours && beads(0, 0.06, "#ffffff")}
      {colours && colours.map(([c, ph, z, o]) => o > 0.02 ? <group key={c}><GlowLine points={pts(ph, z)} color={c} width={4} opacity={o} />{beads(ph, z + 0.01, c, o)}</group> : null)}
      {/* the steep ray that crosses into the cladding and bends (g_bend) */}
      {has("bend") && f >= at("bend") && (
        <GlowLine points={[[-2.5, -0.6, 0.05], [-1.4, RC, 0.05], [-0.4, RCL + 1.4 * hot("less", 20), 0.05]]} color={TECH.amber} width={4} k={k("bend", 18)} />
      )}
      {/* the shallow ray that bounces back in, with an arc marking its angle */}
      {has("angle") && f >= at("angle") && (
        <group>
          <GlowLine points={[[-1, 0.1, 0.06], [0.6, RC, 0.06], [2.2 * (0.3 + 0.7 * hot("bounce")), 0.1 + (1 - 0.1) * (1 - hot("bounce")), 0.06]]} color="#ffffff" width={5} k={k("angle", 16)} />
          <mesh position={[0.6, RC, 0.07]} rotation-z={Math.PI} material={glow(TECH.amber, 0.9)}><torusGeometry args={[0.5, 0.02, 6, 24, 0.5 * k("angle", 16)]} /></mesh>
        </group>
      )}
      {/* sparkle of pure glass, a speck of dirt */}
      {has("sparkle") && f >= at("sparkle") && Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-6 + i * 1.1, ((i * 37) % 13) / 13 * 1.6 - 0.8, 0.3]} material={glow("#ffffff", q(Math.max(0, Math.sin(f * 0.2 + i * 1.7)) * k("sparkle", 14), 10))}><octahedronGeometry args={[0.05]} /></mesh>)}
      {has("speck") && f >= at("speck") && <mesh position={[2, 0.15, 0.1]} scale={k("speck", 10) * (1 - hot("remove", 20))} material={mat("clay", "#2a1a10")}><dodecahedronGeometry args={[0.16]} /></mesh>}
      {has("hit") && f >= at("hit") && f < at("hit") + 14 && <pointLight position={[2, 0.2, 0.5]} intensity={4} color={TECH.amber} distance={2} />}
      {/* copper wire beside the fibre, its pulses fading fast (g_why) */}
      {has("wire") && f >= at("wire") && (
        <group position={[0, -RCL - 0.7, 0]}>
          <mesh position={[(X0 + X1) / 2, 0, 0]} rotation-z={Math.PI / 2} material={mat("copper")}><cylinderGeometry args={[0.18, 0.18, X1 - X0, 20]} /></mesh>
          {has("spark") && Array.from({ length: 12 }, (_, i) => {
            const x = X0 + 4 + ((((f - at("spark")) * 0.2 + i * 3) % 30) + 30) % 30;
            const fade = Math.max(0, 1 - (x - X0 - 4) / (has("wirefade") && f >= at("wirefade") ? 8 : 30));
            return fade > 0.05 ? <mesh key={i} position={[x, 0, 0.2]} material={glow("#4fc3ff", q(fade, 10))}><sphereGeometry args={[0.12, 10, 8]} /></mesh> : null;
          })}
        </group>
      )}
      {/* speed lines (tease3) */}
      {has("speed") && f >= at("speed") && Array.from({ length: 10 }, (_, i) => {
        const x = X1 - ((((f - at("speed")) * 0.9 + i * 4.3) % 40) + 40) % 40;
        return <mesh key={i} position={[x, -1.4 + (i % 5) * 0.7, 0.8]} material={glow("#bfeaff", 0.6)}><boxGeometry args={[1.6, 0.02, 0.02]} /></mesh>;
      })}
      <Ask b={b} at={[2.5, RCL + 0.8, 0.4]} px={140} />
      {has("bits") && f >= at("bits") && <pointLight position={[0, 0, 1]} intensity={3 + 2 * Math.sin(f * 0.5)} color="#4dff8a" distance={6} />}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Fibre;
