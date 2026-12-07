// Ring: "इसलिए नदी में {fact3} मीटर चौड़ा, खोखला कुआँ ढाला जाता है।"
// Cut to a sand island at noon: the sharp steel cutting edge in its formwork, workers round it; "नदी": circle the
// island; "चौड़ा": a tape runs across the top and the width paints on; "खोखला": look down its hollow middle;
// "ढाला": concrete pours from a bucket and the wall rises in the formwork.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ConcreteBucket, CraneBarge, Grab, NM, NM_NOON, SandIsland, Tape, Well } from "../../three/daylight/narmada";
import { Punch } from "../../three/daylight/howrah";
import { Worker } from "../../three/daylight/viaduct";
import { aim, Cam, camAt, k01, River } from "./props";

type Params = { fig?: { dia?: string } };

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dia = (p.beat.params as Params).fig?.dia ?? "";
  const nadi = m.at("नदी", 16);
  const chauda = m.at("चौड़ा", 44);
  const khokhla = m.at("खोखला", 70);
  const dhala = m.at("ढाला", 96);
  const pose = camAt(f, [
    { at: 0, pos: [34, 20, 44], look: [0, 3, 0], fov: 44 },
    { at: nadi, pos: [-22, 18, 46], look: [0, 3, 0], fov: 44 },
    { at: chauda, pos: [2, 9, 23], look: [0, 4.5, 0], fov: 44 },
    { at: khokhla, pos: [1, 17, 5], look: [0, 1, 0], fov: 50 },
    { at: dhala, pos: [15, 11, 24], look: [0, 4.5, 0], fov: 44 },
  ], 18);
  const base = 1.0;
  const cast = k01(f, dhala - 2, 34);
  const tape = k01(f, chauda - 4, 14);
  const a = aim(-3, -24, 0, -2);
  const by = base + NM.lift + 5;
  return (
    <River f={f + 900} look={pose.look} sun={NM_NOON} fogColor="#e9e4d6" others={false} train={false}>
      <Cam pose={pose} />
      <SandIsland x={0} r={15} />
      <Punch f={f} hit={dhala} at={[0, base, 0]} amt={0.04}><Well top={base + NM.lift} bottom={base} sand={base} cast={cast > 0 ? Math.max(0.001, cast) : 0} paint={{ text: `${dia} m`, k: k01(f, chauda, 14) }} /></Punch>
      <Tape y={base + NM.lift + 0.4} k={tape} />
      <CraneBarge x={-3} z={-24} yaw={a.yaw} luff={a.luff} hook={[0, by, -2]} f={f} />
      <ConcreteBucket at={[0, by, -2]} to={[-NM.R + NM.wall / 2 + 0.2, base + NM.lift * cast, -2.5]} pour={cast} />
      <Grab at={[24, 6, -14]} open={0.6} />
      <Worker feet={[-8.5, base, 4]} yaw={0.6} wave={k01(f, dhala, 10) * 0.8} />
      <Worker feet={[7.5, base, 5.5]} yaw={-0.7} shirt="#2e7fc4" />
      <Worker feet={[9, base, -4]} yaw={-1.4} wave={0.5 * Math.max(0, Math.sin(f * 0.08))} />
    </River>
  );
};
export default Ring;
