// Share: "दार्जिलिंग घूम आए दोस्त ने भी सोचा होगा, ट्रेन ख़राब हो गई।"
// Cut back to the first zig-zag on the tea-garden hillside. Wide: the train comes up the lower leg; "दार्जिलिंग": the
// tourists at the coach windows on the valley side lean out and wave. It runs into the headshunt and stops at the
// buffer; the pointsman throws the points; "ट्रेन": it starts rolling backwards and the camera closes in on the engine
// and its wheels as the coaches back onto the higher track, landing on the hook's first frame (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, Chevrons, D_BACK0, enginePoint, D_FLASH, D_STOP, flashView, hermite, HillSet, HillWorld, K, routeBack, routeUp, smooth, TAIL, TrainOn, V_FLASH, view,
} from "./hillset";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const dj = m.at("दार्जिलिंग", 9);
  const dost = Math.max(m.at("दोस्त", 30), dj + 10);
  const soch = Math.max(m.at("सोचा", 55), dost + 12);
  const tr = Math.max(m.at("ट्रेन", 89), soch + 14);

  // up the lower leg into the headshunt, stopping at the buffer just before "ट्रेन"; the points thrown; then backing out
  // "सोचा": it stops at the buffer; "ट्रेन": the points thrown and it backs out
  const stopF = soch;
  const thF = tr - 6;
  const backF = tr + 4;
  const forward = f < backF;
  const d = forward
    ? (f < stopF ? hermite(D_STOP - 22, 0.3, D_STOP, 0, stopF, f) : D_STOP)
    : hermite(D_BACK0, 0, D_FLASH, V_FLASH, end - backF, f - backF);
  const th = smooth(thF, thF + 10, f);
  const halt = smooth(stopF - 5, stopF + 1, f) * (1 - smooth(stopF + 10, stopF + 24, f));
  const wave = smooth(dost, dost + 10, f);

  const cam = camPath(f, [
    K(0, view([22, 6, -2], -12, 32, 50, 40)),
    K(dj, view(enginePoint(routeUp, D_STOP, 1, [-1, 1.3, 0]), 40, 24, 32, 38), 30),
    K(tr, flashView(D_FLASH), end - tr),
  ], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam} focus={f > tr + 10 ? cam.look : null}>
      <HillSet throw={th} t={f + 900 - end} />
      {!forward && <Chevrons path={(u) => routeBack(d + Math.abs(TAIL) + 0.4 + u)} len={10} scale={1.5} gap={2.4} k={smooth(backF, backF + 6, f)} t={f} id="sh" />}
      {forward
        ? <TrainOn route={routeUp} hit={soch + 900 - end} d={d} dir={1} t={f + 900 - end} work={f < stopF ? 0.6 : Math.max(0.12, halt)} drain={smooth(stopF - 5, stopF + 1, f) * (1 - smooth(thF, backF, f))} wave={wave} />
        : <TrainOn route={routeBack} hit={tr + 900 - end} d={d} dir={-1} t={f + 900 - end} work={0.7} wave={wave * (1 - smooth(tr + 10, end, f))} />}
    </HillWorld>
  );
};
export default Share;
