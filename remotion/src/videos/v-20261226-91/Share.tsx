// Share: "If your kid jumps at the gurgle, it's just a straw letting go."
// A family bathroom: "kid" a kid brushing teeth at the sink, the cut-open toilet behind; "jumps" the kid jumps, eyes wide;
// "gurgle" sound rings pop from the bowl; "straw" a dashed ghost straw draws over the bend; "go" it breaks, the bowl
// starts to refill and the kid grins.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { SoundRings, ToiletCut, polyPath, toiletGeo } from "../../flat/house";
import { AirAlong, Bathroom, cam } from "./props";

const T = toiletGeo(760, 1300, 190);

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const kid = m.at("kid", 4), jumps = m.at("jumps", 12), gurgle = m.at("gurgle", 30), straw = m.at("straw", 50), go = m.at("go", 62);
  const c = cam(m, [{ f: 0, z: 1.05, cx: 540, cy: 920 }, { f: gurgle - 10, z: 1.22, cx: 590, cy: 1000 }, { f: go - 18, z: 1.05, cx: 560, cy: 930 }], 30);
  const hop = m.pulse(jumps + 8, 9);
  const [cx, cy] = T.crest;
  const broke = m.lerp([go, go + 10], [0, 1]);
  return (
    <Stage p={p} bg="#f3d9c4">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bathroom tint="#f3d9c4" />
        {/* the sink and mirror */}
        <Block x={120} y={780} w={240} h={200} fill="#bfe3ff" shadow={false} sw={6} />
        <Block x={100} y={1060} w={280} h={40} fill="#ffffff" r={12} shadow="bottom" sw={5} />
        <Block x={200} y={1100} w={80} h={200} fill="#ffffff" shadow="right" sw={5} />
        <Alive x={760} y={1300} hit={gurgle}>
        <ToiletCut x={760} y={1300} s={190} t={f} tank={0.3 + 0.4 * broke} bowl={0.08 + 0.3 * broke} trap={1} trapFrom={broke} flow={2} air={1 - broke} />
        </Alive>
        <SoundRings x={cx} y={cy - 40} r={80} p={m.lerp([gurgle, gurgle + 26], [0, 1.5], (x) => x)} color="#1f3b63" />
        <SoundRings x={cx} y={cy - 40} r={80} p={m.lerp([gurgle + 12, gurgle + 38], [0, 1.5], (x) => x)} color="#1f3b63" />
        <AirAlong pts={T.trap} k0={0} k={m.lerp([kid, gurgle], [0.1, 0.6]) * (1 - broke) + broke} t={f} n={6} r={20} />
        <g opacity={m.lerp([straw, straw + 6], [0, 1]) * (1 - broke)}>
          <path d={polyPath(T.trap, 30)} fill="none" stroke="#ffffff" strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
          <path d={polyPath(T.trap, 30)} fill="none" stroke="#e0352b" strokeWidth={64} strokeDasharray="18 22" strokeLinejoin="round" opacity={0.6} />
        </g>
        <Char x={330} y={1300 - 260 * hop} s={150} who="priya" face={f < jumps ? "neutral" : f < go ? "shock" : "grin"} look={[1, 0]}
          armR={f < jumps ? [28, 158 + 14 * Math.sin(f / 1.6)] : [150, 20]}
          holdR={f < jumps ? (h) => <g><rect x={h[0] - 6} y={h[1] - 46} width={12} height={52} rx={5} fill="#3fb8a0" stroke="#1d1a2b" strokeWidth={4} /><rect x={h[0] - 9} y={h[1] - 62} width={18} height={18} rx={4} fill="#ffffff" stroke="#1d1a2b" strokeWidth={4} /></g> : undefined} armL={f < jumps ? [20, 10] : [140, 30]} blink={m.wave(50) > 0.95} />
      </View>
    </Stage>
  );
};
export default Share;
