// Package: the Blackwell package on a dark glass plinth, lit from above. The cold plate lifts off, two dies light,
// the memory stacks round them glow and feed them, the package's wiring glows, the layers lift apart (exploded view:
// straight up along their axes, linear over 1.5 s), a ghost of one big die swells and is crossed out, a printing window
// drops round one die, pulses race across the seam, a green ring closes round both as one GPU.
// Actions: turn, ring, sw, lid, two, gap, sep, ask, frame, beam, flash, shine, wafer, hbm, rise, feed, sub, lift, pins,
// explode, settle, merge, grow, cross, link, one, count, dim.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, Wafer, type V3 } from "../../three/index";
import { BWPackage, DIE, dieX, GREEN, HBM_AT } from "./chip";
import { Ask, Beam, Cone, FloorGrid, q, Hit, Shot, useBeat, Words, WARM, type Anchor } from "./kit";

const Package: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  // the exploded view: linear, 45 frames (1.5 s), straight up along each layer's axis
  const lin = (n: string) => (has(n) ? Math.max(0, Math.min(1, (f - at(n)) / 45)) : 0);
  const explode = Math.max(0.25 * lin("lift"), lin("explode"));
  const lid = has("lid") ? 1 - hot("lid", 20) : 0;
  const two = Math.max(hot("two"), has("two") ? 0 : 0.35);
  const dim = hot("dim", 20);
  const lit = (0.35 + 0.6 * two + 0.25 * hot("shine")) * (1 - 0.6 * dim);
  const sep = 0.18 * hot("sep", 18);
  const seam = Math.max(hot("gap"), hot("link"), hot("one") * 0.6);
  const hbm = Math.max(hot("hbm"), hot("feed") * 0.6);
  const sub = Math.max(hot("sub"), hot("pins") * 0.5);
  const turnY = has("turn") ? 0.18 * Math.sin((f - 0) * 0.012) : 0.05 * Math.sin(f * 0.01);
  const yDie = 0.1 + 0.05 + explode * 0.5 + 0.05 + explode * 0.55;
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.35 + explode * 0.6, 0], dir: [0.15, 0.85, 1], d: 7.4 },
    dies: { look: [0, yDie, 0], dir: [0.1, 1.2, 0.85], d: 4.6 },
    seam: { look: [0, yDie, 0], dir: [0.05, 1.3, 0.7], d: 3.4 },
    hbm: { look: [0.9, yDie, 0.6], dir: [0.4, 0.9, 1], d: 4.2 },
    stack: { look: [0, 0.9, 0], dir: [0.35, 0.45, 1], d: 7.8 },
    left: { look: [-1.2, 0.6, 0], dir: [0.1, 0.6, 1], d: 7.4 },
  };
  const pos = (on: string): V3 => ({
    dies: [0.2, yDie + 0.3, 0.75], hbm: [1.4, yDie + 0.9 * explode + 0.4, 1.0], sub: [-1.5, 0.15 + explode * 0.5, 1.2],
    left: [-2.9, 1.3, 0.2], seam: [0, yDie + 0.2, 0.7], all: [0, 1.4, 0],
  } as Record<string, V3>)[on] ?? [0, 1.2, 0];
  // feed pulses: memory → nearest die
  const feedK = hot("feed");
  const feedPulses = feedK > 0.02 ? HBM_AT.map((h, i) => {
    const u = ((f * 0.03 + i * 0.13) % 1);
    const a: V3 = [h[0], yDie + 0.9 * explode + 0.2, h[2]];
    const d: V3 = [dieX(h[0] < 0 ? -1 : 1), yDie + 0.05, 0];
    return <mesh key={i} position={[a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u, a[2] + (d[2] - a[2]) * u]} material={glow("#5ad1ff", q(feedK, 10))}><sphereGeometry args={[0.06, 10, 8]} /></mesh>;
  }) : null;
  // link pulses across the seam, both ways
  const linkK = hot("link");
  const linkPulses = linkK > 0.02 ? Array.from({ length: 8 }, (_, i) => {
    const u = ((f * 0.05 + i / 8) % 1), dir = i % 2 ? 1 : -1;
    const x = dir * (-0.6 + 1.2 * u);
    return <mesh key={i} position={[x, yDie + 0.06, -0.5 + (i * 1.0) / 7]} material={glow(TECH.white, q(linkK, 10))}><sphereGeometry args={[0.045, 10, 8]} /></mesh>;
  }) : null;
  // the ghost of one big die (twice as big), crossed out
  const merge = hot("merge"), grow = hot("grow", 20), cross = hot("cross", 8);
  const ghostW = (DIE.w * 2 + DIE.gap) * (1 + grow);
  // the printing window round the left die
  const frame = hot("frame", 16);
  const flash = has("flash") ? Math.max(0, 1 - (f - at("flash")) / 12) * (f >= at("flash") ? 1 : 0) : 0;
  const beam = hot("beam", 16);
  // the code window: lines of code that say "one GPU"
  const sw = hot("sw");
  return (
    <Shot p={p} b={b} anchors={anchors} seed="package" backdrop={WARM} floor="reflect" bloom={1.15} light={1.0}
      dust={{ c: [0, 1.5, 0], r0: 3, r1: 9, size: 0.05, color: "#ffd6a0" }} fog={{ color: "#070403", near: 12, far: 34 }}>
      {/* the plinth */}
      <mesh position={[0, -0.12, 0]} material={mat("glossy", "#14110e")} receiveShadow><cylinderGeometry args={[2.6, 2.75, 0.22, 64]} /></mesh>
      <mesh position={[0, 0.0, 0]} rotation-x={-Math.PI / 2} material={glow("#ffb340", 0.18)}><ringGeometry args={[2.55, 2.62, 64]} /></mesh>
      <FloorGrid x0={-8} x1={8} z0={-6} z1={6} y={-0.22} step={0.8} color="#3a2c1c" o={0.45} />
      <Hit f={f} hit={b.hit0}><group rotation-y={turnY}>
        <BWPackage lit={q(lit)} seam={q(seam)} hbm={q(hbm)} sub={q(sub)} explode={explode} sep={sep} one={q(Math.max(hot("one"), hot("ring")))} lid={q(lid)} f={f} />
        {feedPulses}
        {linkPulses}
        {/* hbm layers fanning up: a faint second ghost layer stack */}
        {has("rise") && HBM_AT.map((h, i) => (
          <mesh key={i} position={[h[0], yDie + 0.35 + 0.25 * hot("rise"), h[2]]} material={glow("#5ad1ff", q(0.25 * hot("rise"), 10))}><boxGeometry args={[0.46, 0.01, 0.52]} /></mesh>
        ))}
        {/* ghost big die */}
        {merge > 0.02 && (
          <group position={[0, yDie + 0.12, 0]}>
            <mesh material={glow(cross > 0.5 ? "#ff5a4a" : "#bfe6ff", q(0.22 * merge, 10))}><boxGeometry args={[ghostW, 0.05, DIE.d * (1 + grow)]} /></mesh>
            {cross > 0.02 && [1, -1].map((s) => (
              <mesh key={s} position={[0, 0.1, 0]} rotation-y={s * 0.6} scale={[cross, 1, 1]} material={glow("#ff5a4a", 1)}><boxGeometry args={[ghostW * 1.1, 0.04, 0.12]} /></mesh>
            ))}
          </group>
        )}
        {/* the printing window, dropping onto the left die */}
        {frame > 0.02 && (
          <group position={[dieX(-1, sep), yDie + 0.05 + (1 - frame) * 2.5, 0]}>
            {[[0, DIE.d / 2 + 0.03, DIE.w + 0.1, 0.04], [0, -DIE.d / 2 - 0.03, DIE.w + 0.1, 0.04]].map((r, i) => (
              <mesh key={i} position={[0, 0, r[1]!]} material={glow(TECH.white, q(0.6 + 0.4 * flash, 10))}><boxGeometry args={[r[2]!, 0.03, r[3]!]} /></mesh>
            ))}
            {[-1, 1].map((s) => <mesh key={s} position={[s * (DIE.w / 2 + 0.03), 0, 0]} material={glow(TECH.white, q(0.6 + 0.4 * flash, 10))}><boxGeometry args={[0.04, 0.03, DIE.d + 0.1]} /></mesh>)}
            {flash > 0.02 && <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} material={glow("#fff2d0", q(0.5 * flash, 10))}><planeGeometry args={[DIE.w, DIE.d]} /></mesh>}
          </group>
        )}
        {beam > 0.02 && <Cone a={[dieX(-1, sep), 6, 0]} b={[dieX(-1, sep), yDie + 0.1, 0]} r={0.75} color="#fff0c8" o={q(0.18 * beam, 10)} />}
        {beam > 0.02 && <Beam a={[dieX(-1, sep), 6, 0]} b={[dieX(-1, sep), yDie + 0.1, 0]} r={0.05} color="#fff6e0" o={q(0.6 * beam, 10)} />}
        {/* gold pads flash */}
        {has("pins") && <mesh position={[0, 0.12 + explode * 0.0, 0]} rotation-x={-Math.PI / 2} material={glow("#ffd27a", q(0.5 * Math.max(0, 1 - (f - at("pins")) / 20) * (f >= at("pins") ? 1 : 0), 10))}><ringGeometry args={[1.15, 1.5, 64]} /></mesh>}
        {/* a wafer drifting behind (where the dies were cut from) */}
        {has("wafer") && <Wafer r={1.6} position={[0, 2.2, -3.2]} rotation-x={Math.PI / 2 - 0.2} scale={q(hot("wafer", 20), 10) * 1 + 0.001} />}
        {/* settle: thin guide lines between the exploded layers */}
        {explode > 0.3 && [-1.4, 1.4].map((x) => <Beam key={x} a={[x, 0.12, 1.1]} b={[x, yDie + 1.0 * explode, 1.1]} r={0.008} color="#ffb340" o={q(0.4 * explode * (1 + hot("settle")) / 2, 10)} />)}
      </group></Hit>
      {/* the code window: what the software sees */}
      {sw > 0.02 && (
        <group position={[-3.3, 1.1 + (1 - sw) * 0.4, 0.4]} rotation-y={0.35}>
          <Block size={[1.9, 1.2, 0.06]} radius={0.05} material={mat("glossy", "#0c1018", { transparent: true, opacity: q(0.9 * sw, 10) })} />
          {Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[-0.75 + (0.55 + 0.35 * ((i * 7) % 3)) / 2, 0.38 - i * 0.18, 0.04]} material={glow(i === 2 ? GREEN : "#8fb8ff", q(sw * (f - at("sw") > i * 4 ? 0.9 : 0), 10))}>
              <planeGeometry args={[0.55 + 0.35 * ((i * 7) % 3), 0.05]} />
            </mesh>
          ))}
        </group>
      )}
      <Ask b={b} at={[0, yDie + 1.3, 0]} />
      <Words b={b} pos={pos} signAt={() => [0, 2.6, -1.6]} px={44} off={[0.5, 0.5, 0]} signH={0.45} />
    </Shot>
  );
};
export default Package;
