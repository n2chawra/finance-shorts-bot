// "ऐसा क्यों? संविधान कहता है: कई स्टेट्स का एक हाई कोर्ट हो सकता है।" A question mark flips over Goa on "ऐसा"; the
// Constitution book drops open over central India on "संविधान" and its stamp lands on "कहता"; the camera pulls back on
// "कई" and Maharashtra and Goa pulse together; arrows from both bend into one court on "एक"; a tick stamps on "हो".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { type StateFx } from "../../flat/india";
import { AT, Arrow, BOM_C, Book, Court, F, GOA, MH, MapView, OnMap, Question, lerpFrame } from "./props";

const Rule: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ai = m.at("aisa", 2), sm = m.at("samvidhan", 18), kh = m.at("kehta", 30), ka = m.at("kai", 44), ek = m.at("ek", 56), ho = m.at("ho", 70);
  const frame = lerpFrame(F.goa, F.konkan, m.lerp([ka - 4, ka + 24], [0, 1]));
  const pulse = 0.3 + 0.5 * m.pulse(ka + 2, 14);
  const states: Record<string, StateFx> = { [MH]: { fill: BOM_C, lift: pulse }, [GOA]: { fill: BOM_C, lift: pulse } };
  return (
    <Stage p={p} bg="#1b2e48" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.goa!}>{(x, y) => <Question x={x - 120} y={y - 120} k={m.pop(ai, 10) * (1 - m.lerp([sm, sm + 10], [0, 1]))} r={64} />}</OnMap>
          <OnMap at={AT.goa!}>{(gx, gy) => (
            <OnMap at={[76.5, 19.4]}>{(hx, hy) => <>
              <Arrow x1={gx + 20} y1={gy - 30} x2={hx - 40} y2={hy + 120} k={m.lerp([ek, ek + 12], [0, 0.85])} color="#ffffff" />
              <Arrow x1={hx + 160} y1={hy + 160} x2={hx + 40} y2={hy + 120} k={m.lerp([ek + 4, ek + 16], [0, 0.85])} color="#ffffff" />
              <Court x={hx} y={hy + 60} k={m.pop(ek - 2, 12)} s={0.85} lit={m.lerp([ho, ho + 8], [0, 1])} sign="एक हाई कोर्ट" />
            </>}</OnMap>
          )}</OnMap>
        </MapView>
      </View>
      <Book x={540} y={420} k={m.pop(sm, 12)} stamp={m.lerp([ho, ho + 6], [0, 1])} t={m.t} s={0.95} />
      <g opacity={m.lerp([kh, kh + 8], [0, 1])} data-probe="skip">
        <rect x={330} y={356} width={170} height={14} rx={7} fill="#ffd84a" opacity={0.8} />
      </g>
    </Stage>
  );
};

export default Rule;
