// Hook: "हिमाचल या उत्तर प्रदेश: आर्मी का असली जवान स्टेट कौन?" Frame 0: north India on the official map, small
// Himachal (green) and big Uttar Pradesh (saffron) both lit and tagged, a bareheaded jawan standing on each. "हिमाचल": Himachal traces and lifts in green with its tag. "उत्तर": UP paints
// saffron with its tag. "आर्मी": a jawan springs up out of each state, his helmet dropping onto his head, as the camera
// eases in on both. "कौन?": the camera leans in toward the medal and UP's tag clears. "असली": a medal on a tricolour ribbon drops in between them and swings. "जवान": both jawans
// salute. "कौन?": a question badge pops on the medal and both jawans turn to look at it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Badge, F, GREEN, HP, HP_AT, Jawan, Map, Medal, OnMap, SAFF, Tag, UP, UP_AT, lerpFrame, swing } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hi = m.at("himachal", 0), up = m.at("up", 16), ar = m.at("army", 40), as = m.at("asli", 56), ja = m.at("jawan", 70), ka = m.at("kaun", 86);
  const frame = lerpFrame(F.north, F.both, m.lerp([ar - 4, ar + 22], [0, 1]));
  const rise = (_f: number) => 1;
  const sal = (d: number) => m.lerp([ja + d, ja + d + 8], [0, 1]);
  const lookAt = (dx: number): [number, number] => [m.lerp([ka, ka + 8], [0, dx]), m.lerp([ka, ka + 8], [0, -0.4])];
  const mk = m.pop(as, 10, 140), drop = (1 - mk) * -420;
  // on "कौन?" the medal swings wide toward one jawan, then the other: which of them gets it?
  const ang = swing(m.t, as, 24, 28, 36) + 30 * Math.sin((m.t - ka) / 9) * m.lerp([ka, ka + 8], [0, 1]);
  const glint = m.lerp([as + 10, as + 26], [0, 1]);
  return (
    <Stage p={p} bg="#2a4a3a" vignette={0.3}>
      <View zoom={1.0 + 0.05 * m.lerp([0, ar], [0, 1]) + 0.04 * m.lerp([ka - 2, ka + 16], [0, 1]) + m.wave(90, 0.006)} cx={540 + 50 * m.lerp([ka - 2, ka + 16], [0, 1])} cy={960 - 90 * m.lerp([ka - 2, ka + 16], [0, 1])}>
        <Map frame={frame} states={{ [HP]: { fill: GREEN, trace: m.lerp([hi, hi + 22], [0, 1]), lift: m.lerp([hi, hi + 10], [0, 1]), k: 1 }, [UP]: { fill: SAFF, trace: m.lerp([up, up + 18], [0, 1]), lift: m.lerp([up + 2, up + 12], [0, 1]), k: 1 } }}>
          <OnMap at={HP_AT}>{(x, y) => (
            <g>
              <Alive x={x - 60} y={y - 380} k={1} hit={hi + 2} idle={0.6}><Tag x={x - 60} y={y - 380} k={1} text="हिमाचल" bg={GREEN} fg="#ffffff" /></Alive>
              <ImpactRing x={x} y={y + 40} r={70} p={m.lerp([ar, ar + 16], [0, 1])} color="#ffffff" flat={0.35} />
              <Jawan x={x} y={y + 40 + (1 - rise(ar)) * 60} s={104} k={rise(ar)} t={m.t} seed={1} hk={m.pop(ar + 6, 8)} salute={sal(0)} face={m.t > ja ? "grin" : "neutral"} look={lookAt(0.9)} />
            </g>
          )}</OnMap>
          <OnMap at={UP_AT}>{(x, y) => (
            <g>
              <Alive x={x + 40} y={y + 215} k={1} hit={up + 2} out={ka - 4} idle={0.6}><Tag x={x + 40} y={y + 215} k={1} text="उत्तर प्रदेश" bg={SAFF} /></Alive>
              <ImpactRing x={x} y={y + 70} r={80} p={m.lerp([ar + 3, ar + 19], [0, 1])} color="#ffffff" flat={0.35} />
              <Jawan x={x} y={y + 70 + (1 - rise(ar + 3)) * 60} s={124} k={rise(ar + 3)} t={m.t} seed={2} hk={m.pop(ar + 9, 8)} salute={sal(3)} face={m.t > ja + 3 ? "grin" : "neutral"} look={lookAt(0.6)} />
            </g>
          )}</OnMap>
        </Map>
        <ImpactRing x={800} y={300 + 241} r={120} p={m.lerp([as + 6, as + 22], [0, 1])} color="#ffd84a" />
        <g transform={`translate(0 ${drop})`}>
          <Medal x={800} y={300} r={115} k={mk} ang={ang} />
          {glint > 0 && glint < 1 ? <path data-probe="skip" d={`M ${800 - Math.sin((ang * Math.PI) / 180) * 241 - 70 + 140 * glint} ${300 + 241 - 60} l 26 0 l -60 120 l -26 0 Z`} fill="#ffffff" opacity={0.75 * Math.sin(glint * Math.PI)} /> : null}
          <Alive x={800 + Math.sin((-ang * Math.PI) / 180) * 241} y={300 + 241} hit={ka}><Badge x={800 + Math.sin((-ang * Math.PI) / 180) * 241} y={300 + 241} k={m.pop(ka, 9) * 0.78} t={m.t} /></Alive>
        </g>
      </View>
    </Stage>
  );
};

export default Hook;
