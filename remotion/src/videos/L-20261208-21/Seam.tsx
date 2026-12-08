// Seam: the edge where the two dies meet, seen very close: two slabs of silicon with a narrow gap, a dense row of tiny
// connections across it (the die-to-die link), data beads crossing both ways. Far off to the side (a cut on its word)
// the whole GPU from above with its outward NVLink lane and two glowing bars that compare the two links.
// Actions: edge, seam, wires, flow, fast, fig, inside, narrow, dim, wait, go, one, dive, wide, lane, figlane, pipes, figp.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, mat, TECH, Top, type V3 } from "../../three/index";
import { Beam, Dots, LAB, Outline, q, Shot, SignBoard, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { dieFloorTexture, dieX, GREEN, Package, PKG } from "./chip";

const NW = 28, GAP = 0.3, GX = 30;
const wireZ = (i: number) => (i - (NW - 1) / 2) * 0.26;

const Seam: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  const wires = Math.max(k("wires", 30), has("flow") || has("fast") || has("one") || has("narrow") ? 1 : 0, has("edge") && !has("wires") ? 0 : 0);
  const fast = Math.max(k("fast", 14), 0) * (on("dim") && !on("fast") ? 0 : 1);
  const stalled = on("wait") && !on("go");
  const narrow = on("narrow") && !on("fast");
  const flowing = (on("flow") || on("fast") || on("go") || on("narrow") || (has("one") && !has("wires"))) && !stalled;
  const speed = 0.02 + 0.06 * fast;
  const nb = narrow ? 3 : 2 + Math.round(4 * fast);
  const beads: V3[] = flowing ? Array.from({ length: NW }, (_, i) => i).flatMap((i) => Array.from({ length: nb }, (_, j): V3 => {
    const dir = (i + j) % 2 ? 1 : -1;
    const u = ((f * speed) + j / nb + i * 0.137) % 1;
    return [dir * (u - 0.5) * 2.6, 0.06, wireZ(i)];
  })).filter((_, n) => !narrow || n % 9 === 0) : [];
  // beads racing round inside one die (k_hard)
  const inside: V3[] = on("inside") ? Array.from({ length: 40 }, (_, i): V3 => {
    const t = f * 0.02 + i * 0.61;
    return [-2.6 + 1.8 * Math.sin(t * 1.3 + i), 0.06, 2.8 * Math.sin(t * 0.9 + i * 2.1)];
  }) : [];
  const dimL = stalled ? 0.15 : 1;
  const ratio = Number((b.prm as { ratio?: number }).ratio ?? 0) / 100;
  const pipes = k("pipes", 26);
  const anchors: Record<string, Anchor> = {
    seam: { look: [0, 0, 0], dir: [0.5, 0.95, 1], d: 6.2 },
    wires: { look: [0, 0, 1.2], dir: [0.25, 0.85, 1], d: 3.0 },
    die: { look: [-2.6, 0, 0], dir: [0.05, 1.3, 0.35], d: 2.0 },
    gpu: { look: [GX - 0.6, 0.3, 0.3], dir: [0.1, 1.45, 0.75], d: 6.4 },
  };
  const pos = (on2: string): V3 => on2 === "plate" ? [0, 1.25, 2.2] : on2 === "lane" ? [GX - 3.4, 0.6, -0.9] : on2 === "pipe" ? [GX - 0.4, 0.8, 1.95] : on2 === "one" ? [0, 0.9, -1.8] : [0, 0.9, 0];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="seam" backdrop={LAB} floor={false} bloom={1.25} light={0.95}
      dust={{ c: [0, 0.5, 0], r0: 4, r1: 14, size: 0.05, color: "#a8ffd0" }} fog={{ color: "#020609", near: 9, far: 28 }}>
      {/* the two dies' edges, and the bridge under the gap */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (GAP / 2 + 2.5), -0.25, 0]}>
          <mesh material={mat("silicon", "#2a3150")}><boxGeometry args={[5, 0.5, 8]} /></mesh>
          <Top w={4.96} d={7.96} y={0.251} map={dieFloorTexture(s < 0 ? "right" : "left", s < 0 ? (stalled ? 0 : 0.5) * dimL : 0.5)} emissive="#ffffff" emissiveIntensity={q((s < 0 ? dimL : 1) * 0.35 * (1 + k("seam", 10)), 10)} metal={0.5} />
        </group>
      ))}
      <mesh material={mat("silicon", "#3a4050")} position={[0, -0.75, 0]}><boxGeometry args={[2.4, 0.4, 8.2]} /></mesh>
      {/* the tiny connections across the gap */}
      {Array.from({ length: NW }, (_, i) => (
        <Beam key={i} a={[-1.2, 0.02, wireZ(i)]} b={[-1.2 + 2.4 * q(wires), 0.02, wireZ(i)]} r={0.025} color={stalled ? "#8a6a3a" : on("dim") && !on("fast") ? "#7a5a30" : TECH.amber} o={q(0.55 + 0.45 * fast, 10)} />
      ))}
      {k("seam", 10) > 0.02 && <Beam a={[0, 0.03, -4]} b={[0, 0.03, 4]} r={0.05} color={GREEN} o={q(0.6 * k("seam", 10) * (1 - wires * 0.6))} />}
      <Dots pts={beads} color={GREEN} size={0.12} o={0.95} />
      <Dots pts={inside} color={TECH.cyan} size={0.1} o={0.9} />
      <Outline c={[0, 0.02, 0]} s={[10.4, 0.1, 8.1]} k={q(k("one", 14))} color={GREEN} r={0.03} />
      {/* the whole GPU from above, far to the side */}
      <group position={[GX, 0, 0]}>
        <Hit f={f} hit={hitFrames(b)}><Package f={f} lit={0.5} seam={0.6} beads={1} one={k("one", 12)} base /></Hit>
        {(on("lane") || has("pipes")) && <Dots pts={Array.from({ length: 6 }, (_, i): V3 => [dieX(-1) - PKG.dw / 2 - ((f * 0.02 + i / 6) % 1) * 2.4, 0.3, 0.2])} color={TECH.cyan} size={0.09} o={0.95} />}
        {(on("lane") || has("pipes")) && <Beam a={[dieX(-1) - PKG.dw / 2, 0.3, 0.2]} b={[dieX(-1) - PKG.dw / 2 - 2.4 * Math.max(k("lane", 18), has("pipes") ? 1 : 0), 0.3, 0.2]} r={0.02} color={TECH.cyan} o={0.6} />}
        {/* two bars: the seam's link and the outward lane, lengths in proportion */}
        {pipes > 0.02 && <group position={[-2.0, 0.35, 2.4]}>
          <Beam a={[0, 0, 0]} b={[4 * pipes, 0, 0]} r={0.16} color={GREEN} o={0.85} />
          <Beam a={[0, 0, -0.55]} b={[Math.max(0.01, 4 * ratio * pipes), 0, -0.55]} r={0.16} color={TECH.cyan} o={0.85} />
        </group>}
      </group>
      <SignBoard b={b} at={[-3.2, 1.1, -3.4]} />
      <Words b={b} pos={pos} px={44} signAt={() => [-3.2, 1.1, -3.34]} />
    </Shot>
  );
};
export default Seam;
