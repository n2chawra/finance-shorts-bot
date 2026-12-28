// Strip: "Two guards sit inside, and nothing switches them on:"
// Inside the cut breaker, square on. "guards": the camera pushes in on the strip as its "?" gives way to a STRIP tag
// and it lights; the coil above keeps its "?". "inside": the strip's two layers part a little: one copper-coloured, one
// grey steel. "nothing": a ghost control wire with a switch reaches in from outside toward the strip and is struck out,
// and the layers press back together into one blade. "switches": the camera turns along the strip's edge: two metals
// bonded into one blade, nothing wired to it but the current's own path.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type WordCam } from "../../three/index";
import { anchors, Ask, Breaker, camKeys, Dashed, HallStage, IllTag, k01, mcbPoint, Strike } from "./props";

/** the whole inside while both guards light on "guards", in close on the strip on "nothing" for the wire nobody fitted */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "inside" }, { at: "nothing", size: "close", on: "strip" }];

const Strip: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const guards = m.at("guards", 8);
  const inside = m.at("inside", 25);
  const nothing = m.at("nothing", 45);
  const switches = m.at("switches", 65);
  const A = anchors();
  const apart = k01(f, inside - 2, 10) * (1 - k01(f, nothing + 2, 10));
  const ghost = k01(f, nothing - 4, 10);
  const st = mcbPoint("strip"), tip = mcbPoint("stripTip");
  // the ghost control wire: from beyond the case's front, a little switch on it, toward the strip's middle
  const wx0 = 0.92, wy = st[1] + 0.05;
  return (
    <HallStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2821-strip" />
      <Focus at={f < nothing ? A.inside!.look : st} range={f < nothing ? 2.4 : 1.0} />
      <Breaker f={f} open={1} lever={1} bend={0} heat={0.15} stripLit={0.25 + 0.55 * k01(f, guards, 8)} stripApart={apart} coilDim={0.8 * (1 - k01(f, guards + 6, 8)) + 0.3 * k01(f, nothing, 10)} coilLit={0.6 * k01(f, guards + 6, 8) * (1 - k01(f, nothing, 10))}
        current={0.2} hit={[guards, nothing]} />
      <Ask at={mcbPoint("coil")} start={-30} end={guards + 6} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.45, 0.42, 0.1]} text="COIL" start={guards + 8} end={nothing} px={56} color={TECH.cyan} dot={0.012} />
      <Ask at={st} start={-30} end={guards} offset={[0.18, 0.05, 0.1]} />
      <Label3D at={tip} offset={[0.5, 0.35, 0.1]} text="STRIP" sub="two metals" start={guards + 2} px={56} color={TECH.amber} dot={0.012} />
      {/* the control wire nobody fitted */}
      <group>
        <Dashed k={ghost * 0.9} z={0.25} pts={[[wx0, wy], [st[0] + 0.12, wy]]} dash={0.05} />
        <Dashed k={ghost * 0.9} z={0.25} pts={[[wx0 - 0.35, wy - 0.09], [wx0 - 0.15, wy - 0.09], [wx0 - 0.15, wy + 0.09], [wx0 - 0.35, wy + 0.09]]} dash={0.03} />
        <Strike a={[wx0 + 0.05, wy - 0.18]} b={[st[0] + 0.15, wy + 0.18]} k={k01(f, nothing + 6, 8) * (1 - k01(f, switches + 10, 10))} />
      </group>
      <Label3D at={[wx0 - 0.25, wy, 0.25]} offset={[-0.1, -0.3, 0.1]} text="NO SWITCH" start={nothing + 8} end={switches + 14} px={50} color="#ff6b5e" dot={0.01} />
    </HallStage>
  );
};
export default Strip;
