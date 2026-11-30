// "आपका स्टेट लाइन के ऊपर या नीचे? कमेंट कीजिए। और बताइए," The states fade back to paper on "आपका"; an up arrow pops over
// the north on "ऊपर", a down arrow over the south on "नीचे"; a comment bubble pops on "कमेंट"; on "बताइए" the line shrinks
// back to the sea, as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Bubble, CountBoard, F, atlas, MapView, ON_LINE, OnMap, TropicLine, UpDown, paint } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapka", 2), up = m.at("upar", 12), nc = m.at("neeche", 20), cm = m.at("comment", 30), bt = m.at("bataiye", 44);
  const fade = m.lerp([ap, ap + 14], [0, 1]);
  const s = fade >= 1 ? atlas(m.lerp([bt, bt + 12], [0, 1])) : paint(ON_LINE, Object.fromEntries(ON_LINE.map((n) => [n, { k: 1 - fade }])));
  const head = 97 - 29.5 * m.lerp([bt - 4, Math.max(bt + 6, m.end - 2)], [0, 1]);
  const gone = 1 - m.lerp([bt, bt + 8], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.02 * m.pulse(cm + 2, 7)}>
        <MapView frame={F.india} states={s} bd={1 - fade} names={m.t >= bt}>
          <TropicLine head={head} t={m.t} label={m.pop(bt, 10)} labelAt={64.5} />
          <g opacity={gone}>
            <OnMap at={[78.5, 29.0]}>{(x, y) => <UpDown x={x} y={y} k={m.pop(up, 10)} dir={1} color="#3d8bd9" />}</OnMap>
            <OnMap at={[77.5, 17.5]}>{(x, y) => <UpDown x={x} y={y} k={m.pop(nc, 10)} dir={-1} color="#e8743c" />}</OnMap>
          </g>
        </MapView>
      </View>
      <CountBoard x={720} y={300} k={m.pop(bt + 2, 10)} label="कितने स्टेट?" value="?" />
      {gone > 0 ? <g opacity={gone}><Bubble x={540} y={300} w={640} h={150} k={m.pop(cm, 10)} text="ऊपर या नीचे?" /></g> : null}
    </Stage>
  );
};

export default Loop;
