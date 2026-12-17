// Malaysia: "मलेशिया आया, अब {five_pct}। बस एक कोना बाक़ी, कौन भरेगा?" Malaysia's two halves fly in on its name and pour,
// the board jumps to the new share on "अब", the camera pushes north to the last white corner on "कोना" and a ring draws
// round it on "बाक़ी", a question badge on "भरेगा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Badge, Board, C, Ctry, F, LevelTag, MapView, OnMap, Pill, Tank, lerpFrame, share, surface, type Name } from "./props";

type Params = { fig?: { pct?: string; indo?: string; four?: string } };

const Malaysia: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const pct = f.pct ?? "";
  const ma = m.at("mal0", 0), ab = m.at("mal1", 16), ko = m.at("mal2", 40), ba = m.at("mal3", 52), bh = m.at("mal4", 70);
  const fly = m.lerp([ma - 6, ma + 14], [0, 1]);
  const pour = (n: Name) => (n === "Malaysia" ? m.lerp([ma + 12, ab + 10], [0, 1]) : n === "Vietnam" ? 0 : 1);
  // a slow, eased push north to the last white corner (starts on "कोना", lands before "भरेगा" and holds)
  const frame = lerpFrame(F.india, F.north, m.lerp([ko - 8, ko + 34], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(64, 0.012)}>
        <MapView frame={frame}>
          <Tank indo={share(f.indo)} four={share(f.four)} five={share(pct)} k={pour} t={m.t} splash={(n) => (n === "Malaysia" && m.t < ab + 12 ? m.lerp([ma + 10, ab + 12], [0, 1]) : 0)} />
          <LevelTag frac={share(pct)} text={pct} k={m.lerp([ab - 2, ab + 8], [0, 1]) * (1 - m.lerp([ko + 20, ko + 30], [0, 1]))} />
          <Ctry name="Malaysia" k={fly} to={surface(share(f.four))} melt={m.lerp([ma + 12, ab + 8], [0, 1])} o={1 - m.lerp([ab, ab + 8], [0, 1])} lift={1 - fly} />
          <OnMap at={[86, 26]}>{(x, y) => <Pill x={x} y={y} k={m.pop(ma, 8) * (1 - m.lerp([ab + 10, ab + 18], [0, 1]))} text={C.Malaysia.hi} bg={C.Malaysia.fill} />}</OnMap>
          <OnMap at={[77.2, 34.4]}>{(x, y) => (
            <g>
              <Ring x={x} y={y} r={190} ry={150} k={m.lerp([ba - 2, ba + 16], [0, 1])} hit={ba + 4} color="#ffd84a" width={10} seed="corner" />
              <Alive x={x + 230} y={y - 170} hit={bh + 4}><Badge x={x + 230} y={y - 170} k={m.pop(bh, 10)} text="?" r={70} /></Alive>
            </g>
          )}</OnMap>
        </MapView>
        <Alive x={540} y={330} hit={ab + 6}><Board x={540} y={330} k={m.pop(ab - 2, 12) * (1 - m.lerp([ko, ko + 10], [0, 1]))} title="अब भारत भरा" value={pct} bg={C.Malaysia.fill} hit={m.pulse(ab + 6, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default Malaysia;
