// Patent: "इसका पेटेंट मिला, नंबर {fact2}।"
// Frame 0 (medium): the patent sheet with the pin's drawing on a clerk's green desk; "पेटेंट": a wax-seal stamp
// comes down on it; "मिला": the sheet slides across the desk toward us; "नंबर" (close): in on the number at its top.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { DayStage } from "../../three/daylight/stage";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import { ClerkDesk, InkPot, PIN_FOG, PIN_SUN_MORNING, SealStamp, Sheet, paperTex } from "../../three/daylight/pin";
import { bump } from "./props";

type Params = { fig?: { number?: string } };

const Patent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const num = (p.beat.params as Params).fig?.number ?? "";
  const patent = m.at("पेटेंट", 12);
  const mila = m.at("मिला", 30);
  const number = m.at("नंबर", 45);
  const seal = m.at("seal", 70);
  const stamp = bump(f, patent - 4, 6, 12);
  const sealed = k01(f, patent + 1, 4);
  const slide = k01(f, mila, 16);
  const tex = paperTex("patent", ["UNITED STATES PATENT OFFICE", "W. HUNT"], `No. ${num}`);
  const sx = 0, sz = 2 + slide * 8;
  const pose = camAt(f, [
    { at: 0, pos: [8, 46, 42], look: [0, 0, 2], fov: 38 },
    { at: patent, pos: [6, 40, 40], look: [0, 0, 4], fov: 37 },
    { at: mila, pos: [2, 36, 40], look: [0, 0, 8], fov: 37 },
    { at: number, pos: [0, 40, sz + 22], look: [0, 0, sz - 7], fov: 36 },
    { at: seal, pos: [3, 38, sz + 24], look: [2, 0, sz - 4], fov: 36 },
  ], 18);
  return (
    <Freeze frame={f}>
      <DayStage sun={PIN_SUN_MORNING} fog={PIN_FOG} shadowBox={40} shadowAt={[0, 0, 0]}>
        <Cam pose={pose} />
        <ClerkDesk />
        <group position={[sx, 0, sz]}>
          <Sheet at={[0, 0, 0]} w={26} d={30} tex={tex} />
          <SealStamp at={[8, 0.05, 9]} down={stamp} sealed={sealed} />
        </group>
        <InkPot at={[-24, 0, -6]} />
      </DayStage>
    </Freeze>
  );
};
export default Patent;
