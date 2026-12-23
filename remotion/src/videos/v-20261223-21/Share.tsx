// Share: "Then the {fact3}-core Neural Engine finds the faces in that same photo. Still no copy."
// The memory lake (medium on the far shore): the brightened photo lies in it, the M5 on the shore. "Then": the Neural
// Engine block lights, its cores lighting one after another; "Neural": its core count lands over it; "Engine": a third
// beam, violet, arcs from it into the lake onto the photo; "faces" (close, the photo): square outlines snap onto the two
// faces; "same": the GPU's and the CPU's beams come back onto the same photo, three beams on one photo; "photo": the photo
// glows under all three; "Still": a copies counter stays on a dash; "copy" (medium): an empty copy pipe drifts in and fades.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CopyPipe, FigLabel3D, Focus, glow, Label3D, PHOTO_FACES, PhotoTile, TECH, UNI, type V3 } from "../../three/index";
import { A_LAKE, ArcBeam, camKeys, GRID, IllTag, k01, LakeWorld, PHOTO_D, PHOTO_W, q, Studio, wD, Punch } from "./props";

type Params = { fig?: { ne?: string } };

/** A face in the lake's photo, in world (u, v of the picture → x, z on the lake). */
const faceAt = (i: number): V3 => {
  const [u, v] = PHOTO_FACES[i]!;
  const h = PHOTO_W / 1.5;
  return [PHOTO_D[0] - PHOTO_W / 2 + u * PHOTO_W, PHOTO_D[1] + 0.02, PHOTO_D[2] - h / 2 + v * h];
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const then = m.at("then", 9);
  const neural = m.at("neural", 38);
  const engine = m.at("engine", 50);
  const faces = m.at("faces", 75);
  const same = m.at("same", 93);
  const photo = m.at("photo", 103);
  const still = m.at("still", 126);
  const copy = m.at("copy", 141);
  const neAt = wD(UNI.pt.ne), gpuAt = wD(UNI.pt.gpu), cpuAt = wD(UNI.pt.cpu);
  const box = (i: number) => {
    const c = faceAt(i);
    const s = PHOTO_FACES[i]![2] * (PHOTO_W / 1.5) * 2.3 * (1.6 - 0.6 * k01(f, faces + i * 4, 8, (x) => 1 - (1 - x) ** 3));
    const k = k01(f, faces + i * 4, 6);
    if (k <= 0.01) return null;
    return (
      <group key={i} position={c}>
        {([[0, -s / 2, s, 0.03], [0, s / 2, s, 0.03], [-s / 2, 0, 0.03, s], [s / 2, 0, 0.03, s]] as const).map(([x, z, a, b], j) => (
          <mesh key={j} position={[x, 0.01, z]} material={glow(TECH.violet, q(k))}><boxGeometry args={[a * 1.6, 0.02, b * 1.6]} /></mesh>
        ))}
      </group>
    );
  };
  const drift = k01(f, copy, 14);
  return (
    <Studio f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A_LAKE)} seed="v2321-share" />
      <Focus at={f < faces ? neAt : f < copy ? PHOTO_D : A_LAKE.pool!.look} range={2.5} />
      <LakeWorld f={f + 136} gpu={0.5 + 0.4 * k01(f, same, 8)} cpu={0.4 + 0.4 * k01(f, same, 8)} ne={0.15 + 0.85 * k01(f, then, 10)} lit={0.75 + 0.2 * k01(f, photo, 10)}
        coreLit={(b, i) => (b === "ne" ? k01(f, then + i * 1.5, 5) : 1)}>
        <group position={PHOTO_D}>
          <Punch f={f} hit={[faces, photo]}><PhotoTile w={PHOTO_W} grid={GRID} tileLit={() => 0.35 * k01(f, photo, 12)} tint={TECH.violet} bright={0.6 + 0.4 * k01(f, photo, 12)} people /></Punch>
        </group>
        <ArcBeam a={neAt} b={faceAt(0)} k={k01(f, engine, 16)} color={TECH.violet} lift={1.3} r={0.026} />
        <ArcBeam a={gpuAt} b={[PHOTO_D[0] + 0.6, PHOTO_D[1], PHOTO_D[2]]} k={k01(f, same, 10)} color={TECH.lime} lift={1.2} r={0.022} opacity={0.75} />
        <ArcBeam a={cpuAt} b={[PHOTO_D[0] - 0.2, PHOTO_D[1], PHOTO_D[2] + 0.5]} k={k01(f, same + 3, 10)} color={TECH.amber} lift={1.4} r={0.022} opacity={0.75} />
        {box(0)}{box(1)}
        {f >= copy - 2 && drift < 1 && (
          <CopyPipe from={[-1.75 - 2 * (1 - drift), 0.75, 1.35]} to={[-0.15 - 2 * (1 - drift), 0.75, 2.35]} flow={0} n={0} opacity={0.7 * Math.min(1, drift * 3) * (1 - k01(f, copy + 12, 12))} />
        )}
      </LakeWorld>
      {fig.ne && <FigLabel3D fig={fig.ne} caption="Neural Engine cores" at={[neAt[0] - 0.4, 1.35, neAt[2] + 0.9]} start={neural} count={12} px={120} color={TECH.violet} end={faces} />}
      <Label3D at={faceAt(1)} offset={[0.6, 0.55, 0.2]} text="FACES FOUND" start={faces + 6} end={still - 4} px={56} color={TECH.violet} />
      <Label3D at={[0.9, PHOTO_D[1] + 0.05, PHOTO_D[2] + 0.75]} offset={[0.1, 0.6, 0.2]} text="COPIES: —" start={still} px={80} color={TECH.white} align="center" />
    </Studio>
  );
};
export default Share;
