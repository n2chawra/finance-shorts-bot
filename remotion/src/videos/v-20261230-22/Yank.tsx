// Yank: "Then what locks it? The arm on top yanks the loop back up, pulling both threads together in the middle of the cloth."
// "locks": under the plate the red loop hangs slack round the still case. "arm": the camera rises out of the plate to the
// take-up arm on top, the red thread through its eye, the needle and the cut-open bed below it. "yanks": the arm jerks
// up and the whole red thread snaps tight and glows. "back": below, the loop shrinks off the case and up into the cloth.
// "both": cut (flash) to a slice through the seam: red and white threads hooked through each other under the cloth.
// "middle": the crossing slides up into the middle of the cloth's thickness. "cloth": the camera eases back; the stitch
// lies flat and neat on both faces.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor, type WordCam } from "../../three/index";
import { StitchSection } from "../../three/Sewing";
import { A_UNDER, camKeys, CaseRing, cutAt, Flash, HC, k01, keys, Machine, poseAtLoop, pulse, S, SpotStage, TableStage } from "./props";

/** The slice through the seam (its own stage), centred here. */
const SL: [number, number, number] = [0, 1, 0];
const A: Record<string, CamAnchor> = {
  plate: A_UNDER.plate!,
  /** the take-up arm on top, the needle bar and the plate below it */
  arm: { look: [-1.15, 1.32, 0.25], dir: [-0.45, 0.16, 1], d: 4.4 },
  slice: { look: [SL[0] - 0.1, SL[1] - 0.01, SL[2]], dir: [0.12, 0.22, 1], d: 1.5 },
};

const Yank: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arm = m.at("arm", 41);
  const yanks = m.at("yanks", 65);
  const back = m.at("back", 88);
  const both = m.at("both", 111);
  const middle = m.at("middle", 149);
  const cloth = m.at("cloth", 172);
  // the slice holds close to the end (no pull-back on "cloth": a third size change read as restless); the rise to the arm glides
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []).filter((c) => c.at !== "cloth");
  const cam = cutAt(camKeys(p, A, 30, 40, cams), both);
  if (f < both) {
    const l = keys(f, [[yanks, 0.9], [back + 14, 1]]);
    const lever = keys(f, [[0, 0.3], [yanks, 0.3], [yanks + 7, 1]], (t) => 1 - (1 - t) * (1 - t));
    const tight = k01(f, yanks, 5);
    return (
      <TableStage f={f}>
        <Camera3D keys={cam} seed="v3022-yank" drift={f < arm ? 0.004 : 0.012} />
        <Focus at={f < arm + 10 ? HC : [-1.15, 1.4, 0.2]} range={f < arm + 10 ? 0.35 : 2.2} />
        <Machine pose={poseAtLoop(l)} lever={lever} glow={tight * (0.55 + 0.45 * pulse(f, yanks + 4, 8))} hook={{ finger: 0.8, bobbinGlow: 0.3 }} f={f} hit={[yanks, back]} />
        <CaseRing k={0.3 * (1 - k01(f, arm, 10))} />
        <Label3D at={[-1.08, 2.08, 0.4]} offset={[0.35, 0.35, 0.1]} text="TAKE-UP ARM" start={arm + 6} end={both} px={52} color={TECH.white} dot={0.02} />
      </TableStage>
    );
  }
  const k = keys(f, [[both, 0], [middle, 0.25], [middle + 16, 1]]);
  return (
    <SpotStage f={f} at={SL} overlay={<Flash k={pulse(f, both, 5)} />}>
      <Camera3D keys={cam} seed="v3022-yank-slice" drift={0.003} />
      <Focus at={SL} range={0.5} />
      <group position={SL} scale={S}>
        <StitchSection k={k} glow={0.3 + 0.5 * k01(f, cloth, 10)} />
      </group>
      <Label3D at={[SL[0] - 0.12, SL[1] + 0.05, SL[2] + 0.02]} offset={[-0.05, 0.2, 0.05]} text="TOP THREAD" start={both + 6} end={cloth} px={50} color="#ff6b5b" dot={0.006} />
      <Label3D at={[SL[0] - 0.12, SL[1] - 0.06, SL[2] + 0.02]} offset={[0.05, -0.2, 0.05]} text="BOBBIN THREAD" start={both + 10} end={cloth} px={50} color={TECH.white} dot={0.006} />
    </SpotStage>
  );
};
export default Yank;
