// Test: "इसलिए उतरने से पहले, हर ट्रेन रुककर अपने ब्रेक जाँचती है,"
// Cut to the small ghat halt at the top of the descent: a low platform with its shelter, bench and lamps under the
// cliff. "उतरने": the loaded train rolls in along the platform, brakes on, and stops. "रुककर": a railwayman with a green
// flag walks along the heaped wagons and crouches at one, his hand on its brake gear. "जाँचती": cut into the leading
// engine's cab: the driver's brake gauges on the desk, the needles swinging up and holding steady.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BANKER_LEN, CabGauge, DOWN_LOCOS, GAUGE_AT, GhatSet, GhatTrain, GhatWorld, HALT, Railwayman, beatCam, downhill, gw, k01, layout, smooth } from "./ghatset";

const VS = downhill(DOWN_LOCOS, 12);
/** the train's front when it has stopped, at the platform's downhill end */
const HSTOP = HALT.x0 + 10;

const Test: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const ut = m.at("उतरने", 11);
  const rk = Math.max(m.at("रुककर", 51), ut + 16);
  const jc = Math.max(m.at("जाँचती", 75), rk + 14);
  // rolling in and braking to a stop just before "रुककर"
  const stopF = rk - 6;
  const T = stopF / 30, v0 = 5;
  const left = Math.max(0, stopF - f) / 30;
  const head = HSTOP + (v0 / (2 * T)) * left * left;
  const head0 = HSTOP + (v0 * T) / 2;
  const moving = f < stopF ? 1 : 0;
  const vs = VS.map((v) => (v.k === "loco" ? { ...v, brake: 0.3 + 0.5 * moving, smoke: 0.15 } : v));
  const at = layout(head, vs, -1);
  const cab = HSTOP + BANKER_LEN / 2;
  // the railwayman: walks down the wagons from "रुककर", then crouches at one
  // he is already walking down the platform toward the engines as the train stops, and crouches at a bogie on "रुककर"
  const walk = smooth(ut + 6, rk + 4, f);
  const crouch = k01(f, rk + 2, 10);
  const manX = 238 - 12 * walk;
  const anchors = {
    // on the platform: the railwayman walking down to the engines as the loaded train brakes to a stand behind him
    // follows him down the platform
    halt: { look: gw([manX - 1, 1.8, 1.8]), dir: [-1, 0.12, 0.2] as [number, number, number], d: 5 },
    // pushed in on him crouched at the bogie, his hand on the brake gear, the engine whole above him
    man: { look: gw([238 - 12 - 1.5, 1.5, 2.4]), dir: [-0.3, 0.26, 1] as [number, number, number], d: 8 },
    // the whole gauge panel on the desk, both dials and their needles readable
    gauge: { look: gw([cab - GAUGE_AT[0], GAUGE_AT[1], -GAUGE_AT[2]]), dir: [0.3, 0.6, -0.05] as [number, number, number], d: 1.7 },
  };
  const pose = beatCam(p, ["halt", "halt", "gauge!"], anchors, [], 60);
  // the gauges: the brake pipe and cylinder needles swing up on the test and hold
  const pipe = 0.15 + 0.55 * k01(f, jc - 4, 12);
  const cyl = 0.1 + 0.4 * k01(f, jc, 12);
  // a jolt of the needles as the brakes are applied, then they hold
  const quiver = 0.03 * Math.sin(f * 1.3) * (1 - k01(f, jc + 12, 12)) * k01(f, jc, 6);
  return (
    <GhatWorld f={f} pose={pose} focus={f >= jc ? anchors.gauge.look : f > rk ? anchors.man.look : null}>
      <GhatSet t={t}>
        <GhatTrain vs={vs} at={at} dir={-1} travel={head - head0} t={t} hit={stopF} />
        <group position={[at[0]!, 0, 0]} rotation-y={Math.PI}>
          <CabGauge pipe={pipe + quiver} cyl={cyl - quiver} />
        </group>
        <Railwayman x={manX} z={HALT.z0 + 0.55} t={t} walk={walk * (1 - crouch)} crouch={crouch} yaw={crouch > 0.5 ? Math.PI / 2 : Math.PI}
          reach={crouch > 0.3 ? [manX, 1.05, 1.45] : undefined} />
      </GhatSet>
    </GhatWorld>
  );
};
export default Test;
