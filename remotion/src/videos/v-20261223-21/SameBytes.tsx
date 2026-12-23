// SameBytes: "Brighten it, and the {fact2} graphics cores change the very bytes the processor wrote."
// Down at the surface of the M5's memory lake (close), the photo lying in it as a grid of bytes, the M5 on the far shore.
// "Brighten": a brightness slider over the photo slides up; "graphics": a beam from the GPU block on the shore lands on
// the grid and its core count lands beside it; "change": the tiles brighten row after row where they lie; "bytes"
// (extreme, the grid): the tiles under the beam light up one by one, in place; "processor": an amber beam from the CPU
// block outlines the tiles it wrote; "wrote": the outlines sit on the very tiles that changed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Block, Camera3D, FigLabel3D, Focus, glow, Label3D, mat, PhotoTile, TECH, UNI, type V3 } from "../../three/index";
import { A_LAKE, ArcBeam, camKeys, GRID, IllTag, k01, LakeWorld, PHOTO_D, PHOTO_W, q, Studio, tileAt, wD, Punch } from "./props";

type Params = { fig?: { gpu?: string } };

/** The tiles the processor wrote (and the cores change): a block of the grid round the people. */
const WROTE: number[] = [];
for (let r = 3; r <= 6; r++) for (let c = 2; c <= 6; c++) WROTE.push(r * GRID[0] + c);

const SameBytes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const brighten = m.at("brighten", 9);
  const graphics = m.at("graphics", 44);
  const change = m.at("change", 67);
  const bytes = m.at("bytes", 90);
  const processor = m.at("processor", 103);
  const wrote = m.at("wrote", 118);
  const [n] = GRID;
  const slide = k01(f, brighten, 22);
  const rowLit = (i: number) => {
    const r = Math.floor(i / n);
    const byRow = k01(f, change + r * 3, 8);
    const under = WROTE.includes(i) ? k01(f, bytes + (WROTE.indexOf(i) % 7) * 2, 5) : 0;
    return Math.min(0.35, 0.12 * byRow + 0.26 * under);
  };
  const gpuAt = wD(UNI.pt.gpu), cpuAt = wD(UNI.pt.cpu);
  // the GPU beam's end walks across the tiles the processor wrote, tile by tile, from "change" to "wrote"
  const walk = Math.min(WROTE.length - 1, Math.floor(k01(f, change, Math.max(8, wrote - change), (x) => x) * (WROTE.length - 1)));
  const hit: V3 = tileAt(WROTE[walk]!);
  const sliderZ = PHOTO_D[2] - PHOTO_W / 3 - 0.35;
  const outline = f >= processor ? k01(f, processor + 6, 10) * (f >= wrote ? 0.75 + 0.25 * Math.sin((f - wrote) * 0.4) : 1) : 0;
  return (
    <Studio f={f} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, A_LAKE)} seed="v2321-same" />
      <Focus at={f < bytes ? PHOTO_D : hit} range={2} />
      <LakeWorld f={f} gpu={0.4 + 0.6 * k01(f, graphics, 8)} cpu={0.3 + 0.6 * k01(f, processor, 8)} ne={0.2} lit={0.75}>
        <group position={PHOTO_D}>
          <Punch f={f} hit={[change, bytes, wrote]}><PhotoTile w={PHOTO_W} grid={GRID} tileLit={rowLit} tint="#ffc861" bright={0.1 + 0.12 * k01(f, change, 30)} people /></Punch>
        </group>
        {/* the brightness slider over the photo */}
        <group position={[0, PHOTO_D[1] + 0.55, sliderZ]} rotation-x={-0.6}>
          <Block size={[2.0, 0.08, 0.08]} radius={0.03} preset="glossy" color="#1b1f2a" />
          <mesh position={[-1.0 + 1.0 * slide, 0, 0.04]} material={glow("#fff1c2", q(0.35 + 0.6 * slide))}><boxGeometry args={[2.0 * slide + 0.001, 0.04, 0.02]} /></mesh>
          <mesh position={[-0.85 + 1.7 * slide, 0, 0.06]} rotation-x={Math.PI / 2} material={mat("white", "#f4f2ec")}><cylinderGeometry args={[0.13, 0.13, 0.09, 28]} /></mesh>
          <mesh position={[-1.25, 0, 0.04]} material={glow("#ffd36b", q(0.4 + 0.6 * slide))}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
        </group>
        <Label3D at={[0, PHOTO_D[1] + 0.6, sliderZ]} offset={[0, 0.45, 0.1]} text="BRIGHTEN" start={brighten} end={change + 6} px={54} color="#ffe6a8" align="center" />
        {/* the GPU's beam onto the grid, the CPU's onto the tiles it wrote */}
        <ArcBeam a={gpuAt} b={hit} k={k01(f, graphics, 14)} color={TECH.lime} lift={1.2} />
        <ArcBeam a={cpuAt} b={tileAt(WROTE[12]!)} k={k01(f, processor, 12)} color={TECH.amber} lift={1.4} />
        {outline > 0.02 && WROTE.map((i) => {
          const c = tileAt(i);
          const w = (PHOTO_W / GRID[0]) * 0.9, d = (PHOTO_W / 1.5 / GRID[1]) * 0.9;
          return (
            <group key={i} position={[c[0], c[1] + 0.01, c[2]]}>
              {([[0, -d / 2, w, 0.012], [0, d / 2, w, 0.012], [-w / 2, 0, 0.012, d], [w / 2, 0, 0.012, d]] as const).map(([x, z, a, b], k) => (
                <mesh key={k} position={[x, 0, z]} material={glow(TECH.amber, q(outline))}><boxGeometry args={[a, 0.01, b]} /></mesh>
              ))}
            </group>
          );
        })}
      </LakeWorld>
      {fig.gpu && <FigLabel3D fig={fig.gpu} caption="graphics cores" at={[-0.75, PHOTO_D[1] + 1.25, PHOTO_D[2] - 0.6]} start={graphics + 4} count={12} px={120} color={TECH.lime} end={bytes - 2} />}
      <Label3D at={tileAt(WROTE[4]!)} offset={[0.35, 0.5, 0.2]} text="SAME BYTES" start={wrote - 4} px={72} color={TECH.amber} />
    </Studio>
  );
};
export default SameBytes;
