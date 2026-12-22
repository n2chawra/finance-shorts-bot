// "It got that land free, from King Charles the Second, in {fact3}."
// Close on the bay: on "got" the track's knob jumps far left and the year rolls back two centuries; on "free" a FREE tag
// flips onto the orange land; on "King" a crowned king steps in big at the map's east edge; on "Charles" he holds out
// a rolled charter with a red seal; on "Second" it flies onto the bay and unrolls over Rupert's Land.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, Tag, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Realm } from "../../flat/history";
import { At, BAY, CA, EAST, GHOST, Charter, Crown, GrowMap, ORANGE, PriceTag, RUPERT_ONLY, SEA, Track, U, camMix } from "./props";

type Params = { fig?: { year?: string } };

const King: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const go = m.at("got", 2), fr = m.at("free", 10), ki = m.at("king", 26), ch = m.at("charles", 34), se = m.at("second", 50);
  const cam = camMix({ center: [-88, 58], scale: 1500 }, { center: [-86, 57], scale: 1900 }, m.lerp([ki - 6, ki + 12], [0, 1]));
  const enter = m.pop(ki - 4);
  const kx = 1220 - 400 * enter, ky = 1460;
  const fly = m.lerp([se - 4, se + 16], [0, 1]);
  const hand = m.pop(ch);
  // the charter starts in the king's raised hand and arcs onto the bay
  const hx = kx + 170, hy = ky - 2.0 * 205;
  const cx = hx + (560 - hx) * fly, cy = hy + (900 - hy) * fly - 220 * Math.sin(fly * Math.PI);
  // the last beat's camera (zoomed in a little, looking a little higher) eases out to this one's
  const ease = m.lerp([0, 16], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.28}>
      <View zoom={1.14 - 0.1 * ease + m.wave(80, 0.006)} cy={900 + 60 * ease}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{}}>
          {/* before Confederation: the four provinces ghost out as the slider runs back to the charter year */}
          <Realm names={[CA]} within={EAST} fill={GHOST} edge="#9a927f" opacity={m.lerp([go, go + 14], [0, 1])} />
          <Realm names={[CA]} within={RUPERT_ONLY} fill={ORANGE} opacity={0.75} edge="#7a3a00" hit={se + 10} from={BAY} />
          <At at={[-104, 54.0]}>{(x, y) => <Sign x={x} y={y} text="OWNER: ?" h={110} pole={170} k={1} tilt={-5} color="#ffd84a" seed="owner" out={go} />}</At>
        </GrowMap>
      </View>
      <PriceTag x={800} y={1150} s={0.95} swing={12 * Math.sin(m.t / 10)} k={1} out={go + 4} />
      <Tag x={300} y={720} w={280} h={110} text="FREE" rot={-8} k={m.pop(fr)} hit={se + 16} bg="#7ee081" />
      {enter > 0.01 ? (
        <g>
          <Char x={kx} y={ky + m.wave(50, 4)} s={205} photo="charles2" outfit="suit" top="#8a1424" pants="#2a1d30" armR={[60 + 100 * hand * (1 - fly), 40 + 100 * hand * (1 - fly)]} armL={[14, 24]} tilt={-4 * hand * (1 - fly)} />
          <Crown x={kx} y={ky - 2.85 * 205 + m.wave(50, 4) - 14 * m.pulse(ki + 4, 6)} s={150} />
        </g>
      ) : null}
      {m.t >= ch - 2 ? <Charter x={cx} y={cy} w={220} open={m.lerp([se + 14, se + 30], [0, 1])} rot={-20 + 380 * fly} /> : null}
      <Track u={m.lerp([go, go + 18], [U.conf, U.charter])} steps={[{ at: go, value: year }]} hit={go + 18} />
    </Stage>
  );
};
export default King;
