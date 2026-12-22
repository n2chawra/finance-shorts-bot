// Scale: "जामनगर, दुनिया की सबसे बड़ी रिफ़ाइनरी-साइट: रोज़ {fact1} मिलियन बैरल।"
// From the new road the camera lifts off over the refinery on "जामनगर"; "दुनिया": higher and wider, column after
// column standing in rows to the tank farms and the sea of the Gulf of Kutch; "बड़ी": the side pipes of every column
// across the site light up in a wave from ours outward; "रोज़": all of them running together; "मिलियन": the camera dives
// back to our column, where the daily figure paints itself big down the cladding.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import { SourceLine } from "../../flat/kit";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, CrudeColumn, FlowLine, k01, motion, PaintedFigure2, TarRoad, World } from "./props";

type Params = { fig?: { daily?: string } };

const Scale: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const daily = (p.beat.params as Params).fig?.daily ?? "";
  const jam = m.at("जामनगर", 9);
  const dun = m.at("दुनिया", 31);
  const badi = m.at("बड़ी", 52);
  const roz = m.at("रोज़", 82);
  const mil = m.at("मिलियन", 113);
  const pose = camPath(f, [
    { at: 0, pos: [34, 24, 46], look: [12, 4, 6], fov: 46 },
    { at: jam - 8, pos: [62, 70, 110], look: [-10, 8, -40], fov: 46, glide: 42 },
    { at: dun, pos: [70, 88, 125], look: [-20, 4, -90], fov: 48, glide: 44 },
    { at: mil - 34, pos: [7.5, 32.0, 20.5], look: [0, 31.0, 0], fov: 40, glide: 40 },
  ], 22, 0.02, 151);
  const lit = k01(f, badi - 4, 40);
  const run = k01(f, roz - 4, 14);
  return (
    <World f={f} look={pose.look} lit={lit} shadowBox={pose.pos[1] > 40 ? 160 : 30} overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <Punch f={f} hit={mil} at={[0, 30, 0]} amt={0.01}>
        <CrudeColumn t={f + 1400} cut={0} inside={false} flows={{ gas: 0.012, naphtha: 0.012, kero: 0.012, diesel: 0.012, residue: 0.012 }} />
      </Punch>
      <FlowLine run="gas" fluid="gas" t={f} k={0.3 + 0.7 * run} scale={1.4} />
      <FlowLine run="naphtha" fluid="naphtha" t={f} k={0.5 + 0.5 * lit} scale={1.6} />
      <FlowLine run="kero" fluid="kero" t={f} k={0.5 + 0.5 * lit} scale={1.6} />
      <FlowLine run="diesel" fluid="diesel" t={f} k={0.5 + 0.5 * lit} scale={1.6} />
      <FlowLine run="bottoms" fluid="bottoms" t={f} k={0.5 + 0.5 * run} scale={1.3} />
      <TarRoad t={f} pour={0} spread={1} lines={1} />
      <PaintedFigure2 y={31} h={6.2} text={daily} sub="मिलियन बैरल रोज़" k={k01(f, mil - 6, 16)} span={1.9} />
    </World>
  );
};
export default Scale;
