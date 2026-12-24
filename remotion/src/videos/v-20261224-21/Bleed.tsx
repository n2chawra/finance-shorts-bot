// Bleed: "As those nozzles swing down, a valve opens with them, and air bled off the engine rushes through pipes"
// The x-ray studio, the jet from above and the side. "nozzles": the skin fades to glass and the nozzles turn down on the
// engine's sides; "bled": a stream peels off the compressor; "swing": the linkage turns the disc in the valve on top of the engine; "valve" (close): the valve
// lights amber; "opens": its disc turns edge-on; "engine" (medium): the fan spins and glowing air peels off into the
// valve; "rushes": air dots stream out of it into the ducts; "pipes": the ducts light up, forward and back (first part).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import type { WordCam } from "../../three/index";
import { camKeys, IllTag, k01, pt, STUDIO, Studio3D, HS } from "./props";

/** The camera (also in script.json params.camera). */
const CAM: WordCam[] = [{sec: 0, size: "medium", on: "jet"}, {at: "valve", size: "close", on: "valve"}, {at: "engine", size: "medium", on: "jet"}, {at: "pipes", size: "medium", on: "ducts"}];

const Bleed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const noz = m.at("nozzles", 2);
  const swing = m.at("swing", 12);
  const valve = m.at("valve", 26);
  const opens = m.at("opens", 36);
  const bled = m.at("bled", 48);
  const eng = m.at("engine", 56);
  const rush = m.at("rushes", 68);
  const pipes = m.at("pipes", 84);
  const d = 0.2 * k01(f, rush, 14) + 0.15 * k01(f, pipes, 14);
  return (
    <Studio3D f={f} hit={[valve, opens, bled, pipes]} overlay={<IllTag />}
      jet={{ see: 0.2 + 0.8 * k01(f, noz, 12), nozzle: k01(f, swing - 6, 30), valve: k01(f, opens, 14), valveLit: k01(f, valve, 8),
        spin: f * 0.35, engineLit: 0.6 * k01(f, eng, 10), bleed: 0.5 * k01(f, bled, 8) + 0.5 * k01(f, eng, 10), ducts: { nose: d, tail: d, wingR: d, wingL: d }, air: k01(f, rush, 8),
        nozzleLit: 0.7 * k01(f, noz, 10) * (1 - k01(f, valve, 10)) }}>
      <Camera3D keys={camKeys(p, STUDIO, CAM)} seed="v2421-bleed" />
      <Focus at={pt("valve", HS)} range={12} />
      <Label3D at={pt("valve", HS)} offset={[0.6, 1.4, 0.8]} text="VALVE" start={valve} end={pipes + 20} px={58} color={TECH.amber} />
      <Label3D at={pt("engine", HS)} offset={[1.6, -1.6, 1.6]} text="ENGINE" start={eng} px={54} color={TECH.white} />
    </Studio3D>
  );
};
export default Bleed;
