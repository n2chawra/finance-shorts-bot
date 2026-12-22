// SubMirror: "It isn't alone: light slips through to a smaller mirror behind, bouncing down to the focus sensor. That
// little one is the catch."
// Mirror down, light up into the prism. "alone": the centre of the main mirror turns see-through. "slips": a share of the
// light passes through it. "smaller" (close): the small mirror on its back lights yellow (studied: color-glowing-focus).
// "down": the light bounces off it straight down. "sensor" (medium on the floor): the AF sensor lights where it lands.
// "little": the other light fades and the small mirror alone stays lit. "catch": it pulses amber and a "?" lands by it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, dslrPt, DSLR, Focus, Label3D, TECH } from "../../three/index";
import { A, camKeys, DslrStage, IllTag, k01, pulse } from "./props";

/** This beat's anchors: the close on the small mirror keeps the main mirror and the floor in frame. */
const MA = { ...A, sub: { look: dslrPt(14, 2, -4), dir: [0.5, 0.0, 1] as [number, number, number], d: 10.5 }, floor: { ...A.floor!, look: dslrPt(14, -8, -4), d: 8.5 } };

const SubMirror: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const alone = m.at("alone", 19);
  const slips = m.at("slips", 51);
  const smaller = m.at("smaller", 75);
  const down = m.at("down", 123);
  const sensor = m.at("sensor", 147);
  const little = m.at("little", 173);
  const catchW = m.at("catch", 192);
  const fade = 1 - 0.8 * k01(f, little, 12);
  const amber = k01(f, catchW, 6);
  // on the close, the light that meets the mirror is dimmed so the crossing never blooms into a white glare
  const calm = 1 - 0.55 * k01(f, smaller - 6, 10) * (1 - k01(f, sensor, 12));
  return (
    <DslrStage f={f} hit={[alone, smaller, catchW]} overlay={<IllTag />} cyan={1 - (1 - calm) / 0.55} bloom={0.75 - 0.5 * ((1 - calm) / 0.55)}
      cam={{
        mirror: 0, half: k01(f, alone, 8), finder: fade * calm, inBeam: 0.75 * calm * fade + 0.25 * fade, through: k01(f, slips, 12) * fade * (0.5 + 0.5 * calm), af: k01(f, down, 12) * fade,
        afLit: k01(f, sensor, 8) * fade, subLit: Math.min(0.6, 0.55 * k01(f, smaller, 8) + 0.6 * pulse(f, catchW + 8, 10) + 0.3 * pulse(f, little + 6, 10)), mirrorLit: 0.5 * pulse(f, alone + 6, 10),
        mirrorColor: TECH.cyan, press: 0,
        topAsk: true, topBars: 0.3,
      }}>
      <Camera3D keys={camKeys(p, MA)} seed="v2222-sub" />
      <Focus at={f < smaller ? A.box!.look : f < sensor ? MA.sub.look : MA.floor.look} range={8} />
      <Label3D at={dslrPt(DSLR.hitMain[0], 0, 0)} offset={[0.6, 0.75, 0.3]} text="SEE-THROUGH CENTRE" start={alone + 4} end={smaller} px={50} color={TECH.cyan} />
      <Label3D at={dslrPt(9, -1, 0)} offset={[-0.7, 0.6, 0.4]} text="SUB-MIRROR" start={smaller} end={sensor + 4} px={58} color={amber > 0.5 ? TECH.amber : "#ffe08a"} />
      <Label3D at={dslrPt(11, DSLR.afY, 0)} offset={[0.8, -0.5, 0.4]} text="AF SENSOR" start={sensor} end={little + 4} px={58} color={TECH.lime} />
      <Label3D at={dslrPt(10, -3, 0)} offset={[0.55, 0.35, 0.3]} text="THE CATCH" start={catchW} px={60} color={TECH.amber} />
    </DslrStage>
  );
};
export default SubMirror;
