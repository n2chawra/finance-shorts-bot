// Stone: "With no engine, a rotor should stop and drop it like a stone. So why is it still spinning?"
// An illustration on the same helicopter: on "rotor" the blades begin to slow; on "stop" they crawl almost to a halt,
// drooping (close on the rotor); on "drop" it tips and falls faster; on "stone" the picture freezes and runs back; on
// "why" the rewind stops and the picture plays on; on "spinning" the blades are at full speed over the sinking cabin.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type WordCam } from "../../three/index";
import { A, camKeys, FieldStage, Heli, IllTag, k01, lerp, spinAt } from "./props";

const Stone: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rotor = m.at("rotor", 14);
  const stop = m.at("stop", 24);
  const drop = m.at("drop", 34);
  const stone = m.at("stone", 50);
  const why = m.at("why", 66);
  const spinning = m.at("spinning", 84);
  // the what-if runs from "rotor" to "stone", then rewinds to where it began by "why"
  const back = k01(f, stone + 4, Math.max(8, why - stone - 4));
  const wf = f < stone ? f : lerp(stone, rotor, back);
  const slow = k01(wf, rotor, Math.max(8, stop - rotor + 8));
  const fallK = k01(wf, drop, 18);
  const spin = wf > rotor ? spinAt(rotor) + (wf - rotor) * 0.85 * (1 - 0.92 * slow) : spinAt(wf);
  const live = f >= why;
  // the what-if fall: the helicopter itself drops away below the camera (wide on "stone"), then rises back on the rewind
  const sink = live ? 0 : 12 * Math.pow(fallK, 1.6);
  const rewinding = f >= stone + 2 && f < why + 4 ? Math.min(k01(f, stone + 2, 6), 1 - k01(f, why, 6)) : 0;
  const overlay = (
    <>
      <IllTag />
      {/* the picture running backwards: a cool grey wash and faint horizontal tape lines while it rewinds */}
      {rewinding > 0.01 && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(12,47,85,0.38)", opacity: rewinding, mixBlendMode: "multiply" }}>
          <div style={{ position: "absolute", inset: 0, opacity: 0.5, background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.0) 0px, rgba(255,255,255,0.0) ${38 + ((f * 7) % 20)}px, rgba(255,255,255,0.35) ${40 + ((f * 7) % 20)}px, rgba(255,255,255,0.0) ${44 + ((f * 7) % 20)}px)` }} />
        </div>
      )}
    </>
  );
  return (
    <FieldStage f={f} alt={125 - f * 0.15 - (live ? 0 : 10 * fallK)} slide={f * 0.5} overlay={overlay}>
      {/* the director's sizes, but the wide on "stone" stays on the helicopter so its drop (and the rewind) is in frame */}
      <Camera3D keys={camKeys(p, { ...A, drop: { look: [0, -5, 0], dir: [0.5, 0.25, 0.83], d: 13 } }, ((p.beat.params as { camera?: WordCam[] }).camera ?? []).map((c) => (c.on === "field" ? { ...c, on: "drop" } : c)))} seed="v102-stone" />
      <Focus at={[0, 2.8, 0]} range={10} />
      <Heli f={f + 260} at={[0, -sink, 0]} roll={live ? 0 : 0.12 * fallK} spin={live ? spinAt(f + 260) + k01(f, spinning, 10) : spin} blur={live ? 0.6 : 0.6 * (1 - slow)} nose={-0.1 - (live ? 0 : 0.22 * fallK)}
        droop={live ? 0 : 0.6 * slow} collective={0} pitch={0} hit={[stop, why, spinning]} />
    </FieldStage>
  );
};
export default Stone;
