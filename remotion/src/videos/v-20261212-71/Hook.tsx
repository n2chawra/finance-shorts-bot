// Hook: "चोर ने SIM नाली में फेंकी, फिर भी फ़ोन कैसे पकड़ा गया?"
// The wet night lane, seen from its side so the thief, his phone and the drain share one shot: on "चोर" the tray pops
// out of the phone's side; "SIM": his right hand lifts the SIM off the tray (the camera eases in); "फेंकी,": the hand
// flicks, the SIM spins along an arc and the camera follows it down into the drain, where it splashes and rings
// spread; "पकड़ा": push in on the phone still in his hands as its screen flickers.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bead, Phone, SimCard } from "../../three/daylight/imei";
import type { V3 } from "../../three/daylight/stage";
import { arc, camAt, FIRST, k01, Lane, lerp3, PHONE_AT, SPLASH, Thief } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const thief = m.at("चोर", 4);
  const sim = m.at("SIM", 16);
  const thrown = m.at("फेंकी,", 34);
  const how = m.at("पकड़ा", 70);
  const tray = k01(f, thief, 10);
  const lift = k01(f, sim, 12);
  const fly = k01(f, thrown + 3, 16);
  const trayTip: V3 = [PHONE_AT[0] + 0.09, PHONE_AT[1] + 0.063, PHONE_AT[2] + 0.003];
  const held: V3 = [trayTip[0] + 0.06, trayTip[1] + 0.1, trayTip[2] + 0.05];
  const simAt: V3 = f < thrown + 3 ? lerp3(trayTip, held, lift) : arc(held, SPLASH, fly, 0.3);
  // the right hand: rests under the phone, reaches up to the SIM, wind-up back on the word, flick out, settles back
  const rest: V3 = [PHONE_AT[0] + 0.075, PHONE_AT[1] - 0.11, PHONE_AT[2] - 0.03];
  // the hand sits under the SIM, pinching its lower edge, so the card stays in sight above the fingers
  const pinch: V3 = [held[0], held[1] - 0.065, held[2] - 0.01];
  const wind = k01(f, thrown - 2, 5), flick = k01(f, thrown + 3, 6), settle = k01(f, thrown + 14, 14);
  const back: V3 = [pinch[0] - 0.04, pinch[1] + 0.04, pinch[2] - 0.05];
  const out: V3 = [pinch[0] + 0.14, pinch[1] - 0.06, pinch[2] + 0.16];
  const right: V3 = f < thrown - 2 ? lerp3(rest, pinch, k01(f, sim - 6, 10)) : f < thrown + 3 ? lerp3(pinch, back, wind) : f < thrown + 14 ? lerp3(back, out, flick) : lerp3(out, rest, settle);
  const landed = thrown + 19;
  const flicker = f > how ? 0.75 + 0.25 * Math.sin((f - how) * 1.3) : 1;
  const pose = camAt(f, [
    FIRST,
    { at: sim, pos: [1.05, 1.32, 1.05], look: [0.12, 1.22, 0.25], fov: 38 },
    { at: thrown + 2, pos: [0.75, 0.62, 1.45], look: [SPLASH[0], SPLASH[1] + 0.1, SPLASH[2]], fov: 40 },
    { at: how, pos: [0.6, 1.22, 0.8], look: [0.08, 1.14, 0.25], fov: 36 },
  ], 18);
  return (
    <Lane f={f} pose={pose} ripple={f >= landed ? f - landed : -1} focus={f > how ? PHONE_AT : null}>
      <Thief hold={PHONE_AT} right={right} />
      <Punch f={f} hit={how} at={PHONE_AT} amt={0.08}><Phone at={PHONE_AT} s={1.4} rot={[0, -0.15, 0]} tray={f < thrown + 30 ? tray : Math.max(0, 1 - k01(f, thrown + 30, 10))} sim={f < sim ? "#e8e4dc" : null} screen={flicker} /></Punch>
      {f >= sim && fly < 1 && <SimCard at={simAt} rot={[fly * 9, fly * 6 + 0.6, 0.3]} s={5} />}
      {fly >= 1 && <SimCard at={[SPLASH[0], SPLASH[1] + 0.006, SPLASH[2]]} rot={[-Math.PI / 2, 0, 0.6]} s={5} />}
      {/* the splash: a few drops thrown up on arcs */}
      {f >= landed && f < landed + 14 && [0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        const k = (f - landed) / 14;
        const to: V3 = [SPLASH[0] + Math.cos(a) * 0.09, SPLASH[1], SPLASH[2] + Math.sin(a) * 0.06];
        return <Bead key={i} at={arc(SPLASH, to, k, 0.07 + 0.02 * (i % 2))} r={0.03} color="#d8ecff" k={1 - k} />;
      })}
    </Lane>
  );
};
export default Hook;
