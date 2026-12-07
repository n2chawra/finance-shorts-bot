// Patent: "बीरो ने {fact1} में कई देशों में पेटेंट माँगा।"
// Frame 0 (medium): back at the old editor's desk, his ballpoint on a patent application with its drawing; "कई": a
// second application slides in; "देशों": a third, each with another country's mark; "पेटेंट" (close): a stamp comes
// down on the top sheet with the year.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { BallPen } from "../../three/daylight/pen";
import { SealStamp, Sheet, paperTex } from "../../three/daylight/pin";
import { OldDesk, k01, drift } from "./props";

type Params = { fig?: { year?: string } };

const Patent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const year = (p.beat.params as Params).fig?.year ?? "";
  const ne = m.at("ने", 6);
  const kai = m.at("कई", 14);
  const lift = m.at("lift", 60);
  const desh = m.at("देशों", 26);
  const patent = m.at("पेटेंट", 40);
  const s2 = k01(f, kai - 4, 12);
  const s3 = k01(f, desh - 4, 12);
  const down = f < patent - 4 ? 0 : f < patent + 2 ? k01(f, patent - 4, 6) : 1 - k01(f, lift - 2, 10);
  const sealed = k01(f, patent + 1, 4);
  const t1 = paperTex("patent", ["PATENT APPLICATION", "L. BÍRÓ"], year);
  const t2 = paperTex("patent", ["PATENT APPLICATION · GB", "L. BÍRÓ"], year);
  const t3 = paperTex("patent", ["PATENT APPLICATION · CH", "L. BÍRÓ"], year);
  const pose = drift(camAt(f, [
    { at: 0, pos: [0, 42, 40], look: [0, 0, 2], fov: 38 },
    { at: ne, pos: [-3, 34, 34], look: [-4, 0, 0], fov: 38 },
    { at: kai, pos: [6, 44, 44], look: [6, 0, 2], fov: 38 },
    { at: desh, pos: [4, 46, 46], look: [4, 0, 2], fov: 38 },
    { at: patent, pos: [-2, 30, 30], look: [-2, 0, -4], fov: 36 },
    { at: lift, pos: [0, 32, 34], look: [0, 0, 0], fov: 36 },
  ], 16), f);
  return (
    <Freeze frame={f}>
      <OldDesk pose={pose}>
        <Sheet at={[24 - (1 - s3) * 60, 0.02, 8]} w={20} d={24} tex={t3} yaw={-0.12} />
        <Sheet at={[12 - (1 - s2) * 60, 0.04, 2]} w={20} d={24} tex={t2} yaw={0.08} />
        <Sheet at={[-4, 0.06, 4]} w={20} d={24} tex={t1} yaw={-0.05} />
        <group position={[-6, 0.5, 10]} rotation-z={Math.PI / 2} rotation-y={0.4}><BallPen /></group>
        <SealStamp at={[2, 0.08, 10]} down={down} sealed={sealed} />
      </OldDesk>
    </Freeze>
  );
};
export default Patent;
