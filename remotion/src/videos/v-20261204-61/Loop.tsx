// "आप तेलंगाना से हैं या आंध्र से? कमेंट कीजिए। क्योंकि सच में," The camera pulls back over both states on "आप";
// Telangana bobs on its name, Andhra on its; a comment bubble pops over the sea on "कमेंट"; on "सच" the tags fade and the
// camera glides back to the hook's framing, Telangana pale again, so the loop meets frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AP, AP_C, AT, CommentBubble, F, MapView, OnMap, Star, TG, TG_C, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aap", 2), tg = m.at("telangana", 10), an = m.at("andhra", 22), cm = m.at("comment", 34), sc = m.at("sach", 52);
  const back = m.lerp([sc - 2, m.end], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.both, F.wide, m.lerp([ap, ap + 22], [0, 1])), F.both, back);
  const states: Record<string, StateFx> = {
    [TG]: { fill: TG_C, k: 1 - 0.7 * back, lift: 0.2 + 0.6 * m.pulse(tg + 4, 12) },
    [AP]: { fill: AP_C, lift: 0.2 + 0.6 * m.pulse(an + 4, 12) },
  };
  const fade = 1 - back;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.hyd!}>{(x, y) => <Star x={x} y={y} r={50 + 3 * m.wave(40, 1)} k={1} />}</OnMap>
          <StateTag state={TG} at={[79.2, 18.6]} k={m.pop(tg, 10) * fade} size={54} dy={-40} bg={TG_C} fg="#ffffff" />
          <StateTag state={AP} at={AT[AP]} k={Math.max(m.pop(an, 10), back)} size={56} dy={40} bg={AP_C} fg="#ffffff" />
          <OnMap at={AT.sea!}>{(x, y) => <CommentBubble x={x} y={y - 80} k={m.pop(cm, 10) * fade} text="आपका स्टेट?" />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Loop;
