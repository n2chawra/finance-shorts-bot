// Loop: "अगला नंबर आपका: आपके स्टेट का सबसे अमीर कौन? और महाराष्ट्र के मुकेश अंबानी?" The head pins bounce in turn on
// "अगला", the camera pulls back to all of India on "स्टेट", a question tag drops on the grey middle on "कौन", and the
// camera pushes back into Maharashtra with Ambani rising again on "महाराष्ट्र" (frame 0 of the hook).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { StateTag } from "../../flat/india";
import { At, C, CITY, Crown, MapBeat, Person, lit, paramsOf } from "./props";

const PINS: [string, string][] = [["Mumbai", "ambani"], ["Bengaluru", "premji"], ["Delhi", "roshni-nadar"], ["Ahmedabad", "adani"]];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const ag = m.at("aapke", 2), st = m.at("state", 30), ka = m.at("kaun", 50), mh = m.at("maha3", 70);
  return (
    <MapBeat p={p} keys={[[0, C.delhiClose], [18, { c: [77.6, 21.2], ppd: 50 }, 40], [60, C.hook0, 56]]}
      states={() => ({ Maharashtra: { ...lit("Maharashtra"), lift: 0.3 * m.pulse(mh + 8, 14), trace: m.lerp([mh, mh + 22], [0, 1]) }, Karnataka: lit("Karnataka"), "NCT of Delhi": lit("NCT of Delhi"), Delhi: lit("Delhi"), Gujarat: lit("Gujarat") })}>
      {() => (
        <g>
          {PINS.map(([city, photo], i) => (
            <At key={city} at={CITY[city]!}>{(x, y) => (
              <g>
                <Person photo={photo} x={x} y={y} s={city === "Mumbai" ? m.lerp([mh - 8, mh + 30], [150, 400]) : 150} k={1} hit={ag + i * 6} t={m.t} head={photo === "roshni-nadar"} dx={city === "Mumbai" ? m.lerp([mh - 8, mh + 30], [0, 40]) : 0} />
                {city === "Ahmedabad" ? <Crown x={x} y={y - 160} s={90} k={1} t={m.t} /> : null}
              </g>
            )}</At>
          ))}
          <StateTag state="Madhya Pradesh" text={labels.ask} k={m.lerp([ka - 2, ka + 10], [0, 1]) * (1 - m.lerp([mh, mh + 10], [0, 1]))} size={52} />
        </g>
      )}
    </MapBeat>
  );
};
export default Loop;
