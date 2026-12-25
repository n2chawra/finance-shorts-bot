// Tower: "फिर कारीगर उसके सिर पर चढ़े, और {fact1} मीटर ऊपर सबसे पहले शिखर तराशा।"
// A cut in to the block's north edge in the morning sun. "कारीगर": two carvers climb a rope out of the north trench up
// the block's face; "सिर": close on its top edge, chisels already biting, chips flying; "चढ़े": the climbers step off
// the rope onto the top and swing their mallets; "और": beside them a red-and-white height pole starts rising out of the
// north trench from its floor (the future court floor); "मीटर": it reaches the block's top and its figure lands on a
// painted board there (from params.fig); "ऊपर": pulled out wide down the north trench, the whole pole from floor to top; "शिखर": the tower's stepped tiers and its crown come out of the top of the block while all of it
// below is still rough rock.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { blowsOf, CamNow, camPath, Carver, carveLevel, ChipBurst, Climber, hammerAt, HeightPole, HillDressing, K, KAILASA, KS, Kailasa, KailasaScale, KailasaWorld, k01, motion, Puff, Rope, SourceLine } from "./props";
import { H } from "./shots";
import type { V3 } from "../../three/daylight/stage";

type Params = { fig?: { pole?: string } };

const ROPE_X = 4, EDGE_Z = 18;
const ROPE_TOP: V3 = [ROPE_X, H(ROPE_X, EDGE_Z) + 0.1, EDGE_Z];
const ROPE_FOOT: V3 = [ROPE_X, 0, EDGE_Z + 0.3];
const POLE: V3 = [KAILASA.towerTop[0], 0, 20.5];
/** carvers on the top: where they kneel (x, z) and the way they face */
const CREW: [number, number, number][] = [[ROPE_X - 1.5, EDGE_Z - 1.2, -Math.PI / 2], [ROPE_X + 1.2, EDGE_Z - 1.8, Math.PI * 0.8], [ROPE_X + 2.8, EDGE_Z - 3.2, Math.PI * 0.7], [12, 6, 0.4], [20, -6, 2.6]];

const Tower: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const fig = (p.beat.params as Params).fig ?? {};
  const karigar = m.at("कारीगर", 11);
  const sir = Math.max(m.at("सिर", 27), karigar + 10);
  const chadhe = Math.max(m.at("चढ़े", 43), sir + 10);
  const aur = Math.max(m.at("और", 45), chadhe + 8);
  const meter = Math.max(m.at("मीटर", 83), aur + 14);
  const upar = Math.max(m.at("ऊपर", 91), meter + 4);
  const shikhar = Math.max(m.at("शिखर", 115), upar + 10);
  // the top comes away first: the crown, then the tiers, the rest still rough (carve 0..0.3)
  const carve = 0.16 * k01(f, sir - 4, upar - sir + 4) + 0.14 * k01(f, upar, Math.max(12, shikhar + 14 - upar));
  const L = carveLevel(carve);
  const topY = (x: number, z: number) => Math.min(H(x, z), L);
  const edge = topY(ROPE_X, EDGE_Z);
  const pose = camPath(f, [
    K(0, [-2, 22, 22.7], [ROPE_X, 21.5, 18.2], 48),
    K(karigar, [-2, 26, 22.7], [ROPE_X, 26.5, 18.2], 48, 24),
    K(sir, [ROPE_X - 4.5, edge + 2.4, EDGE_Z + 4.2], [ROPE_X - 0.5, edge - 0.2, EDGE_Z - 1], 42, 14),
    K(chadhe, [ROPE_X - 6.5, edge + 3.4, EDGE_Z + 4.4], [ROPE_X - 1, edge + 0.2, EDGE_Z - 3], 42, 16),
    // the pole and its board from down the north trench (the camera never near the pole), then pulled back along it
    K(aur + 2, [-12, 36, 21], [POLE[0], 26, 20.5], 44, 18),
    K(upar, [-50, 46, 21], [POLE[0], 15, 19.5], 48, 22),
    // up and over the north cliff: the crown and tiers coming out of the top
    K(shikhar - 4, [0, 52, 46], [KAILASA.towerTop[0] - 1, 28, 7], 46, 20),
  ], 22, 0.02, end);
  // they are already high on the rope when the beat opens: the last stretch to the top, hand over hand
  const climbed = 0.7 + 0.3 * k01(f, 0, chadhe + 2);
  const camM: V3 = [pose.pos[0] / KS, pose.pos[1] / KS, pose.pos[2] / KS];
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 9 ? 20 : 5} overlay={<SourceLine p={p} />}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={1} carve={carve} />
        <HillDressing x={ROPE_X + 1} z={EDGE_Z - 3.5} r={6} n={45} f={f} clear={0.6} seed="tw" trenches cap={L} />
        <Rope a={ROPE_TOP} b={ROPE_FOOT} sag={0.2} />
        {f < chadhe && [0, 1].map((i) => (
          <Climber key={i} a={ROPE_FOOT} b={ROPE_TOP} u={Math.max(0, climbed - i * 0.13)} wall={[0, 0, -1]} shirt={i ? "#d8c9a8" : "#efe5cf"} />
        ))}
        {CREW.map(([x, z, yaw], i) => {
          // the two climbers are on the top from "चढ़े"; the others are already at work when the camera comes in
          const from = i === 1 || i === 2 ? chadhe : sir - 8;
          if (f < from) return null;
          const y = topY(x, z);
          const tip: V3 = [x + Math.cos(yaw) * 0.75, y + 0.1, z - Math.sin(yaw) * 0.75];
          const per = 16 + i * 2, ph = i * 4 - Math.round(from);
          return (
            <group key={i}>
              <Carver feet={[x, y, z]} yaw={yaw} tip={tip} swing={hammerAt(f, per, ph)} crouch={0.9} tilt={1} shirt={["#e9dcc0", "#efe5cf", "#d8c9a8", "#cbb894", "#e2d5b9"][i]} cloth={["#a3361f", "#b5402a", "#d8a336", "#c76a2a", "#8f3a22"][i]} />
              <ChipBurst f={f} at={tip} hits={blowsOf(from, end, per, ph)} n={6} dir={[0, 1, 0.2]} spread={1.2} speed={2.4} floor={y} size={0.06} seed={`tw${i}`} />
            </group>
          );
        })}
        <Puff f={f} at={[ROPE_X - 1, edge, EDGE_Z - 0.5]} hit={sir} size={0.6} />
        <HeightPole base={POLE} h={KAILASA.towerTop[1]} k={k01(f, aur - 2, meter - aur)} text={`${fig.pole ?? ""} मीटर`} ry={Math.atan2(camM[0] - POLE[0], camM[2] - POLE[2])} f={f} hit={meter} plateW={8} r={0.3} out={shikhar - 8} />
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Tower;
