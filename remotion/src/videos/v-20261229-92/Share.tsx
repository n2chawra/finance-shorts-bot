// Share: "Next time your kid races to the switch to beat the dark, the push already won."
// The bedroom at night, dark: "kid" a kid in pyjamas runs in from the right, bobbing, arms pumping; "races" faster;
// "switch" the kid's hand hits the switch, the push zips up the cable in a blink and the lamp is on before the hand drops;
// "dark" the kid grins; "push" the camera eases in on the cable and lamp as the push replays slowly up the cable;
// "won" a ring punches round the lit lamp.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Ring, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { BF, BLAMP, Bedroom, CAB, Pulse, cam } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kid = m.at("kid", 6), ra = m.at("races", 18), sw = m.at("switch", 32), da = m.at("dark", 48), pu = m.at("push", 60), wo = m.at("won", 76);
  const arrive = sw - 3;
  const kx = 1180 - 640 * m.lerp([kid - 10, arrive], [0, 1]);
  const running = f > kid - 10 && f < arrive;
  const bob = running ? Math.abs(Math.sin(f / 2.2)) * 26 : 0;
  const zip = m.lerp([sw, sw + 4], [1, 0]);
  const on = m.lerp([sw + 3, sw + 6], [0, 1]);
  const slow = m.lerp([pu, wo], [1, 0]);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 600, cy: 900 }, { f: pu - 4, z: 1.18, cx: 600, cy: 640 }], 32);
  const reach = f >= arrive ? 1 : 0;
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} lamp={on} sw={m.lerp([sw - 1, sw + 2], [0, 1])} dark={1 - on} amp={7}>
          <Alive x={kx} y={BF} hit={sw} shadow={120}>
            <Char x={kx} y={BF - bob} s={150} top="#8fd0ff" pants="#8fd0ff" hair="spiky" face={f > da ? "grin" : "worried"} look={[-1, -0.2]}
              armL={reach ? [95, 85] : [40 + 50 * Math.sin(f / 2.2), 60]} armR={[40 - 50 * Math.sin(f / 2.2), 60]} tilt={running ? -10 : 0} />
          </Alive>
          {f >= sw && zip > 0 ? <Pulse x={CAB.x} y={CAB.y0 + CAB.len * zip} r={26} /> : null}
          {f >= pu && slow > 0 ? <Pulse x={CAB.x} y={CAB.y0 + CAB.len * slow} r={26} /> : null}
          <Ring x={BLAMP[0]} y={BLAMP[1] - 30} r={140} k={m.lerp([wo - 4, wo + 8], [0, 1])} hit={wo + 10} color="#ffffff" />
        </Bedroom>
      </View>
    </Stage>
  );
};
export default Share;
