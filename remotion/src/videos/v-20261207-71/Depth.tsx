// Depth (payoff): "सबसे गहरा कुआँ {fact1} मीटर नीचे है, क़ुतुब मीनार जितना।"
// Pull far back: pier and girders above, the river, the finished well going all the way down; "गहरा": a depth
// staff runs down the well from the cap's top to its foot; "नीचे": ride down it, its board paints the figure;
// "क़ुतुब": Qutub Minar rises beside the well from the founding level up to the cap's top; "मीनार": rise up its
// balconies; then a flash back to the river where the next ring lurches down (the first frame: the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CapPier, DepthStaff, Girder, NM, QutubMinar, Section, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, Cutaway, FIRST, FutureTrain, HookSet, k01, River } from "./props";
import { TOP } from "./Plug";

type Params = { fig?: { depth?: string } };

const Depth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const sabse = m.at("सबसे", 4);
  const gahra = m.at("गहरा", 18);
  const meter = m.at("मीटर", 44);
  const neeche = m.at("नीचे", 52);
  const qutub = m.at("क़ुतुब", 76);
  const minar = m.at("मीनार", 92);
  const loop = Math.max(minar + 22, m.end - 26);
  const H = NM.hard;
  const capTop = TOP + NM.cap;
  if (f >= loop) {
    const g = f - loop;
    const pose = camAt(g, [FIRST], 1);
    return (
      <River f={g} look={pose.look}>
        <Cam pose={pose} />
        <HookSet f={g} second={999} />
        {g < 6 && <mesh position={pose.look}><sphereGeometry args={[60, 16, 8]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * (1 - g / 6)} side={1} depthTest={false} /></mesh>}
      </River>
    );
  }
  const pose = camAt(f, [
    { at: 0, pos: [14, 6, 70], look: [0, 4, 0], fov: 46 },
    { at: sabse, pos: [10, -26, 150], look: [-4, -28, 0], fov: 46 },
    { at: gahra, pos: [18, -12, 82], look: [8, -16, 0], fov: 46 },
    { at: Math.round((gahra + meter) / 2), pos: [22, -22, 80], look: [10, -26, 0], fov: 46 },
    { at: meter, pos: [6, -32, 78], look: [0, -36, 0], fov: 46 },
    { at: neeche, pos: [18, -50, 82], look: [8, -54, 0], fov: 46 },
    { at: qutub, pos: [-8, -28, 150], look: [-9, -30, 0], fov: 46 },
    { at: minar, pos: [-10, -18, 120], look: [-12, -22, 0], fov: 46 },
  ], 18);
  return (
    <Cutaway f={f} look={pose.look}>
      <Cam pose={pose} />
      <Section f={f} wellX={0} wellBottom={H} />
      <Well top={TOP} bottom={H} cut water={0} sand={H + 0.4} plug={H + 7} />
      <CapPier top={TOP} cut />
      {[-50, 50].map((x) => <CapPier key={x} x={x} top={TOP} />)}
      <Girder x0={-50} x1={0} />
      <Girder x0={0} x1={50} />
      <FutureTrain f={f} x0={60} v={-0.8} />
      <DepthStaff x={NM.R + 1.5} top={capTop} bottom={H} k={k01(f, gahra - 2, Math.max(20, neeche - gahra + 10))} text={`${depth} m`} board={k01(f, meter, 12)} boardAt={[0, -36, 1.6]} />
      <Punch f={f} hit={qutub} at={[-24, H, 9]} amt={0.035}><QutubMinar at={[-24, H, 9]} height={capTop - H} k={k01(f, qutub - 2, 22)} /></Punch>
    </Cutaway>
  );
};
export default Depth;
