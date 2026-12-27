// Hook: "दार्जिलिंग की टॉय ट्रेन, उल्टी चलकर पहाड़ चढ़ती है।"
// Frame 0 (story.json first_ten.frame0, the reverse beat's moment): close and low beside the little blue engine at the
// zig-zag, its wheels already rolling backwards, the coaches ahead of it backing onto the higher track, steam puffing,
// the green hillside filling the frame above it; the pointsman by his lever beyond. To the middle of "दार्जिलिंग":
// cut (a flash) to the hook's own shot: the train puffing up past the points between the tea rows, close on the engine
// and its first coach of passengers. "ट्रेन": the camera eases out to a medium as the train slows and stops at the end of
// the ledge with a puff. "उल्टी": the train starts rolling backwards toward the points, the higher track waiting behind.
// "पहाड़": the camera rises to the wide: the steep green mountain above the little train, the upper leg of the Z
// still empty (first_ten.on_screen), the far bridge in the mist.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, clamp01, D_FLASH, D_HOOK, enginePoint, flashView, HillSet, HillWorld, HOOK_END_D, HOOK_WIDE, K, routeBack, routeUp,
  Chevrons, LegGlow, legPath, LUP, smooth, TrainOn, V_FLASH, view,
} from "./hillset";

const upper = legPath("upper");

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const dj = m.at("दार्जिलिंग", 12);
  const cut = Math.max(20, dj + 10);
  const tr = Math.max(m.at("ट्रेन", 42), cut + 10);
  const ul = Math.max(m.at("उल्टी", 52), tr + 6);
  const ph = Math.max(m.at("पहाड़", 72), ul + 10);

  if (f < cut) {
    // the flash-forward: the reverse already happening, the engine backing toward the points, coaches leading uphill
    const d = D_FLASH + V_FLASH * f;
    const cam = camPath(f, [K(0, flashView(D_FLASH)), K(1, flashView(D_FLASH + V_FLASH * cut), cut)], 20, 0, end);
    return (
      <HillWorld f={f} pose={cam} focus={cam.look}>
        <HillSet throw={1} t={f + 900} />
        <TrainOn route={routeBack} d={d} dir={-1} t={f + 900} work={0.7} />
      </HillWorld>
    );
  }

  // the hook's own shot: forward up past the points, slowing to a stop at the end of the ledge ("ट्रेन")
  const stopF = tr + 6;
  const run = clamp01((f - cut) / Math.max(1, stopF - cut));
  let d = D_HOOK - 4 * (1 - run) * (1 - run);
  // "उल्टी": it starts rolling back, slowly at first
  if (f > ul) d -= (D_HOOK - HOOK_END_D) * Math.pow(clamp01((f - ul) / Math.max(1, end - ul)), 1.6);
  const work = f < stopF ? 0.6 : f < ul ? 0.12 : 0.55;

  const at = (dd: number, local: [number, number, number]) => enginePoint(routeUp, dd, 1, local);
  const cam = camPath(f, [
    K(cut, view(at(D_HOOK - 2.5, [-4, 1.6, 0]), -24, 16, 21, 38)),
    K(tr, view(at(D_HOOK, [-8, 2, -1.5]), -28, 26, 40, 38), 18),
    K(ph, HOOK_WIDE, 28),
  ], 20, 0, end);
  const flash = f < cut + 4 ? 1 - (f - cut) / 4 : 0;
  // the stop's puff: a big one from the chimney as it halts
  const halt = smooth(stopF - 4, stopF + 2, f) * (1 - smooth(stopF + 10, stopF + 26, f));
  return (
    <HillWorld f={f} pose={cam} exposure={1.3 * (1 + 0.5 * flash)}>
      <HillSet throw={0} t={f} />
      {/* "उल्टी": the way back lights up: the upper leg, the higher track the train will back onto */}
      <LegGlow path={upper} len={LUP} k={smooth(ul, ul + 30, f)} o={1} id="hu" />
      <Chevrons path={upper} len={26} k={smooth(ul - 2, ul + 8, f)} t={f} scale={2.2} gap={4} lift={0.5} id="hk" />
      <TrainOn route={routeUp} d={d} dir={1} t={f} hit={ul} work={Math.max(work, halt)} drain={halt} />
    </HillWorld>
  );
};
export default Hook;

