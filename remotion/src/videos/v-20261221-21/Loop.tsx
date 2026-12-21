// Loop: "So which is the real motor, the spike or the engine? Climb back to Mach {fact2}, and the cone slides back once
// more." Back over the dusk clouds. "spike": the cone lights cyan; "engine": the core lights amber; "motor": the camera
// turns a little round the pod; "climb": the nose lifts and the jet surges; "cone" (close on the mouth): the cone starts
// sliding back, landing on the hook's first frame; "once": the air splits round the core again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH } from "../../three/index";
import { glideKeys, HERO, IllTag, k01, podAt, pulse, Sky, WHOLE } from "./props";
import type { CamAnchor } from "../../three/index";

/** "close" on HERO lands at d 17, the hook's first frame, so the loop closes */
const LOOP_MOUTH: CamAnchor = HERO;

type Params = { fig?: { mach?: string } };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const real = m.at("real", 16);
  const spikeW = m.at("spike", 30);
  const engine = m.at("engine", 40);
  const climb = m.at("climb", 60);
  const back = m.at("back", 70);
  const mach = m.at("mach", 76);
  const cone = m.at("cone", 90);
  const slides = m.at("slides", 96);
  const once = m.at("once", 110);
  // the cone forward for the slow end of the line, then sliding back toward the hook's first frame (0.3)
  const spike = 0.3 * k01(f, cone, Math.max(12, m.end - cone));
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[spikeW, climb, slides]} roll={0.05 * Math.sin(Math.max(0, f - real) / 8) * (1 - k01(f, climb, 20))} pitch={0.02 + 0.05 * k01(f, climb, 20) * (1 - k01(f, cone + 10, 20))} speed={0.9 + 0.4 * k01(f, climb, 20) + 1.2 * k01(f, mach, 16)}
        plane={{ cut: 1, spike, burn: 0.4 + 0.3 * k01(f, climb, 10) + 0.3 * k01(f, slides, 10), air: 1, airProps: { slow: 0.4 + 0.2 * k01(f, cone, 10), hot: 1, bypass: 0.2 + 0.15 * k01(f, once, 12) },
          pod: { spikeLit: 0.3 + 0.7 * pulse(f, spikeW + 6, 20), coreLit: pulse(f, engine + 6, 20) } }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { plane: WHOLE, mouth: LOOP_MOUTH }, m.end, 36)} seed="v2121-loop" />
        <Focus at={f < cone ? WHOLE.look : HERO.look} range={10} />
        {fig.mach && <FigLabel3D fig={fig.mach} caption="Mach" at={[podAt(1)[0], 1.4, podAt(1)[2] + 1.2]} start={back} count={16} end={cone + 6} px={96} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Loop;
