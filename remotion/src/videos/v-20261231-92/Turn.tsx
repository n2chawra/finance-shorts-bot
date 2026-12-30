// Turn: "Then how does concrete float? Empty, it's a hollow box in a bath, floating like a steel ship."
// "how" the camera drops from the rainy lawn through the wet ground to the tank; "Empty" its contents drain away to bare
// concrete while the groundwater outside stays high; "hollow" the empty shell rings, shivering in the wet ground; "bath"
// the water round it rolls in waves like a bath; "ship" water squeezes in under its floor and it jolts up off its bed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { septicGeo } from "../../flat/home/septic";
import { CUT, GroundCut, cam } from "./props";

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ho = m.at("how", 8), em = m.at("empty", 52), hl = m.at("hollow", 68), ba = m.at("bath", 92), sh = m.at("ship", 128);
  const g = septicGeo(CUT.x, CUT.y, CUT.w);
  const level = m.lerp([em - 4, em + 16], [0.93, 0]);
  const shiver = m.lerp([hl, hl + 4], [0, 1]) * m.lerp([hl + 14, hl + 34], [1, 0.25]);
  const waves = m.lerp([ba - 2, ba + 8], [0.3, 1.4]);
  // "bath": the empty shell starts to lift off its bed and bob; "floating": it rides up on the water pushing in under it
  const fl = ba + 14;
  const bob = m.lerp([ba, ba + 10], [0, 1]) * 5 * Math.sin((f - ba) / 6);
  const lift = Math.max(0, m.lerp([ba, fl + 10], [0, 30], (x) => 1 - Math.pow(1 - x, 2)) + m.lerp([fl + 10, sh + 6], [0, 70], (x) => x * x * (3 - 2 * x)) + bob);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 540, cy: 640 }, { f: 2, z: 1.12, cx: 540, cy: 1080 }, { f: ba, z: 1.22, cx: 540, cy: 1010 }], 44);
  return (
    <Stage p={p} bg="#5a3e2a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <GroundCut t={f} rain={0.6} section={{ table: 115, level, shiver, lift, squeeze: m.lerp([ba, fl + 6], [0, 1]), waves, press: m.lerp([hl, ba], [0.2, 1]) }}>
          {/* "floating": water bursts in under the floor at both ends as it rises */}
          {[-1, 1].map((s) => (
            <Alive key={s} x={CUT.x + s * (CUT.w / 2 - 20)} y={g.bottom + 10} hit={fl}>
              {[0, 1, 2, 3].map((i) => { const u = ((f - fl) / 18 + i * 0.25) % 1; return f >= fl ? <circle key={i} cx={CUT.x + s * (CUT.w / 2 - 10 - i * 40 * u)} cy={g.bottom + 6 - lift * 0.5} r={12 - i * 2} fill="#dff2ff" opacity={0.9 * (1 - u * 0.6)} /> : null; })}
            </Alive>
          ))}
        </GroundCut>
      </View>
    </Stage>
  );
};
export default Turn;
