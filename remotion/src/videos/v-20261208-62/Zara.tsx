// "यानी ब्रिटेन ज़रा सा बड़ा। अब बारी पोलैंड की।" A magnifier slides over the UK's edge on "यानी"; the UK pulses on
// "ब्रिटेन"; a बड़ा stamp lands on it on "ज़रा"; the camera pans south-west on "बारी"; Poland swoops in on "पोलैंड".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { AT, F, Laid, MP, MP_C, MapView, Magnifier, OnMap, PL_C, UK_C, UP, UP_C, lerpFrame, mix } from "./props";

const Zara: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ya = m.at("yaani", 2), br = m.at("britain", 10), za = m.at("zara", 20), ba = m.at("baari", 34), pl = m.at("poland", 44);
  const frame = lerpFrame(F.up, F.north, m.lerp([ba, ba + 20], [0, 1]));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={{ [UP]: { fill: UP_C, lift: 0.5 }, [MP]: { fill: MP_C, k: m.lerp([ba, ba + 14], [0, 1]) } }}>
          <Laid name="United Kingdom" to={AT.up} fill={UK_C} o={0.9 - 0.4 * m.lerp([ba, ba + 14], [0, 1])} up={14 * m.pulse(br + 4, 8)} flagK={0.85} />
          <Laid name="Poland" to={mix(AT.plHover, AT.mp, m.lerp([pl - 6, m.end], [0.1, 0.7]))} fill={PL_C} o={m.lerp([pl - 8, pl], [0, 1])} up={40} />
          <OnMap at={AT.up}>{(x, y) => (
            <>
              <g opacity={1 - m.lerp([ba, ba + 10], [0, 1])}><Magnifier x={Math.min(x + 120, 800) - 160 * (1 - m.lerp([ya, ya + 14], [0, 1]))} y={y - 160} k={m.pop(ya, 12)} /></g>
              <Stamp x={Math.max(260, x - 160)} y={y + 140} text="ब्रिटेन बड़ा" size={54} k={m.pop(za, 10)} hit={za + 6} out={ba + 8} />
            </>
          )}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Zara;
