// Test: "सच में, तेलंगाना में दो इंजन दौड़ाए गए, और {fact3} मीटर दूर रुके।"
// Cut: the story's fog still hangs over a line. "सच": it lifts away to clear daylight on a real single line through dry
// Telangana scrub, the station's yellow name board by the track. "तेलंगाना": the camera settles by the board, one bare
// engine standing on the line. "इंजन": the two bare engines, far apart on the same rails, start toward each other.
// "दौड़ाए": both run fast, the camera riding beside the near one, the gap shrinking. "और": it slips past the near nose,
// the far engine rushing in. "दूर": both engines' brake blocks clamp by themselves, sparks flying. "रुके": both brake by themselves,
// sparks at their wheels, and stop; the camera rises: a yellow measuring tape runs along the rails across the gap
// between their noses and a sign over it shows the gap (from params.fig), the source line under it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FOG, k01, KavachWorld, KT, Measure, motion, NameBoard, SourceLine, Tag, WheelGlow } from "./props";
import { K, Line, rel, wheelsA, wheelsB } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { gap?: string }; board?: string };

/** the noses where the two engines start and where they stop (the gap between the stops is the trial's) */
const START = 270, END = 190;

const Test: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const prm = p.beat.params as Params;
  const sach = m.at("सच", 2);
  const telangana = Math.max(m.at("तेलंगाना", 16), sach + 8);
  const engine = Math.max(m.at("इंजन", 40), telangana + 12);
  const daudae = Math.max(m.at("दौड़ाए", 56), engine + 8);
  const aur = Math.max(m.at("और", 76), daudae + 10);
  const door = Math.max(m.at("दूर", 96), aur + 10);
  const ruke = Math.max(m.at("रुके", 110), door + 8);
  // each engine from rest to rest: speeding up, running, braking to its stop just after "रुके"
  const stopF = ruke + 6;
  const u = Math.min(1, Math.max(0, (f - engine) / Math.max(1, stopF - engine)));
  const s = (START - END) * (u * u * (3 - 2 * u));
  const a = -START + s, b = START - s;
  // "दूर": the brake blocks of both clamp by themselves, sparks until they stand
  const brake = f >= door ? 1 : 0;
  const sparks = f >= door && u < 1 ? 1 : 0;
  // the camera: by the board, then riding beside A (B ahead in a long lens), past A's nose, then a long-lens overview
  // from behind A that holds both engines and the gap between their stops
  const pose = camPath(f, [
    K(0, [-246, 8, 27], [-284, 3, 0], 48),
    K(telangana, [-258, 4.4, 11], [-279, 2.6, -1], 46, 26),
    // "इंजन": beside A's cab, looking up the line: A's flank along the bottom, B's nose far ahead on the same rails
    K(engine - 4, rel(a, [-12, 3.6, 2.6]), rel(a, [140, 2.0, -0.8]), 30, 14),
    // "और": slipping forward past A's nose, the long lens on B rushing in
    K(aur, rel(a, [3.5, 2.6, 2.9]), rel(a, [220, 2.4, 0]), 14, 20),
    // "दूर" .. "रुके": up over A's nose, the long lens on B braking to its stop face-on down the same rails; the tape
    // runs from under A's nose all the way to B, the gap's sign hanging over it
    K(door - 4, rel(a, [-3, 5.6, 1.2]), [END + 2, 2.4, 0], 6, 24),
  ], 22, 0, p.beat.frames);
  const y = KT.railTop + 0.05;
  const tagAt: V3 = [120, 4.4, -3.4];
  const ry = Math.atan2(pose.pos[0] - tagAt[0], pose.pos[2] - tagAt[2]);
  return (
    <KavachWorld f={f} look={pose.look} fog={FOG.line} clear={k01(f, sach, 24)} shadowBox={pose.pos[1] > 15 ? 60 : 18}
      overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <Line f={f} dry station={null}
        a={{ x: a, brake, sparks, beam: 0.6, lamp: 0.8, lampS: 3, coaches: 0 }}
        b={{ x: b, brake, sparks, beam: 0.8, lamp: 1, lampS: 7, coaches: 0, hit: engine }}
        track={{ x0: -290, x1: 290, stones: 6 }} sigHalo={0}>
        <WheelGlow id="twa" at={wheelsA(a)} k={sparks} f={f} s={1.6} />
        <WheelGlow id="twb" at={wheelsB(b)} k={sparks} f={f} s={3} />
        <NameBoard at={[-262, 0, -5.2]} yaw={0} name={prm.board ?? ""} />
        <Measure a={[-END, y, 0]} b={[END, y, 0]} k={k01(f, ruke, 18)} r={0.3} stop={7} f={f} hit={ruke + 22} />
        <Tag at={tagAt} w={6} ry={ry} text={`${prm.fig?.gap ?? ""} मीटर`} bg="#c4561a" f={f} hit={ruke + 10} />
      </Line>
    </KavachWorld>
  );
};
export default Test;
