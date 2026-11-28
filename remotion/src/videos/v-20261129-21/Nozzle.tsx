// Nozzle: "Inside, a nozzle fires tiny tin drops across a vacuum chamber, and a laser hits each one twice."
// Wide: the camera glides along ASML's long white scanner to the round light source at its end, cut open;
// "nozzle" (close): the nozzle on the chamber's left wall, labelled; "fires": a stream of silver drops shoots out;
// "vacuum": a label; "chamber" (medium): the whole chamber, the stream crossing into the catcher; "laser" (close):
// a red pulse races up from the floor into the drop at the centre; "twice": a brighter pulse bursts it into violet.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Beam, C, Cabinet, Catcher, Chamber, Collector, Drop, k01, LaserPort, LightRings, NOZZLE_X, Nozzle, PlasmaBall, Pulse, Stream } from "./Parts";

const NozzleBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nozzle = m.at("nozzle", 12);
  const fires = m.at("fires", 20);
  const vacuum = m.at("vacuum", 40);
  const chamber = m.at("chamber", 52);
  const laser = m.at("laser", 66);
  const twice = m.at("twice", 82);
  const end = Math.max(m.end, twice + 20);
  const keys = direct({}, [
    { at: 0, move: "fly", path: [[7, 3.8, 8], [4, 3.4, 7.5], [1.2, 3.0, 7]], look: [2, 2, 0], dur: Math.max(10, nozzle), fov: 40 },
    { at: nozzle, move: "push", look: [NOZZLE_X + 0.4, C[1], 0], dir: [0.35, 0.2, 0.92], from: 3.0, to: 2.5, dur: Math.max(10, chamber - nozzle) },
    { at: chamber, move: "pullback", look: [0, C[1] - 0.3, 0], dir: [0.1, 0.22, 0.97], to: 7.0, dur: Math.max(8, laser - chamber) },
    { at: laser, move: "push", look: C, dir: [0.2, 0.15, 0.97], to: 3.0, dur: Math.max(10, end - laser) },
  ]);
  const shot = f >= fires ? (f - fires) * 0.12 : 0;
  const pre = f >= laser;
  const main = k01(f, twice, 6);
  const flat = pre ? Math.min(1, Math.max(0, (f - laser - 8) / 6)) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#05070f", near: 12, far: 38 }}>
        <Camera3D keys={keys} seed="v2921-nozzle" />
        <Cabinet />
        <Chamber lit={0.2 + 0.5 * k01(f, 0, 20)} />
        <Nozzle lit={k01(f, fires, 4)} />
        <Catcher />
        <Collector lit={0.15 + 0.8 * main} />
        <LaserPort lit={pre ? 1 : 0} />
        {f >= fires && <Stream phase={shot} from={Math.min(1, (f - fires) / 30)} r={0.07} hideCentre={f >= laser - 6} />}
        {f >= laser - 6 && f < twice + 3 && <Drop position={C} r={0.09} flat={flat * 0.8} />}
        <Beam o={pre ? 0.25 + 0.5 * main * (1 - k01(f, twice + 12, 10)) : 0} w={0.03 + 0.04 * main} />
        <Pulse k={(f - laser) / 8} />
        <Pulse k={(f - twice) / 6} w={0.14} color="#ffe0d0" />
        <PlasmaBall k={f >= twice + 4 ? k01(f, twice + 4, 10) : 0} beat={Math.sin(f * 0.5)} />
        <LightRings t={f - twice - 6} o={main} />
        <Label3D at={[6.5, 4.3, -0.8]} offset={[0, 0.5, 0.3]} text="ASML EUV scanner" start={2} end={nozzle} px={56} color={TECH.white} align="center" />
        <Label3D at={[NOZZLE_X - 0.3, C[1] + 0.2, 0]} offset={[0.1, 0.7, 0.3]} text="droplet nozzle" start={nozzle + 2} end={laser} px={56} color={TECH.amber} align="center" />
        <Label3D at={[0.6, C[1] + 1.2, 0]} offset={[0.2, 0.5, 0.3]} text="vacuum" start={vacuum} end={laser} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default NozzleBeat;
