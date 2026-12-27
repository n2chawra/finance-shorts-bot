// Share: "so whoever in your house shuts every tap tight before a freeze closes that way out."
// At the kitchen sink in front of the cut-open wall: "whoever" a person reaches up to the dripping faucet; "house" the
// camera eases back so the pipe in the outside wall is in frame too; "shuts" the hand twists the handle down and a padlock
// snaps on; "tight" the last drop falls and the spout goes dry; "freeze" frost races along the pipe from the cold end and
// the ice plug grows; "out" the camera settles on the water boxed in between plug and faucet, glowing, the copper
// starting to swell.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { CopperPipe, Faucet, PY, Wall, cam } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whoever = m.at("whoever", 7), shuts = m.at("shuts", 42), tight = m.at("tight", 71), freeze = m.at("freeze", 93), out = m.at("out", 135);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 800, cy: 600 }, { f: freeze - 4, z: 1.08, cx: 540, cy: PY - 120 }], 44);
  const reach = m.lerp([whoever, whoever + 14], [0, 1]);
  const twist = m.lerp([shuts - 2, shuts + 8], [0, 1]);
  const closed = 0.6 + 0.4 * twist;
  const drop = 1 - m.lerp([tight, tight + 10], [0, 1]);
  const iceX = -140 + 530 * m.lerp([freeze, freeze + 36], [0, 1]);
  const a1 = 12 + 113 * reach - 6 * m.pulse(shuts + 3, 6), a2 = 8 + 147 * reach - 14 * twist;
  const down = m.lerp([tight + 6, tight + 24], [0, 1]);   // the arm comes back down once the tap is shut
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.4 + 0.55 * m.lerp([freeze, freeze + 20], [0, 1])}>
          <CopperPipe t={f} ice={iceX} seal={m.lerp([freeze, freeze + 30], [0.3, 1])} press={0.3 + 0.5 * m.lerp([freeze + 20, out], [0, 1])}
            rime={m.lerp([freeze, freeze + 30], [0, 1])} bulge={0.25 * m.lerp([freeze + 30, m.end], [0, 1])}
            glow={0.35 * m.lerp([freeze + 24, freeze + 34], [0, 1]) + 0.4 * m.pulse(out, 8)} flow={1 - m.lerp([shuts, shuts + 10], [0, 1])} />
          <Alive x={860} y={480} hit={shuts}><Faucet t={f} closed={closed} lock={m.pop(shuts + 6)} drip={drop} /></Alive>
          <Char x={1180} y={1120} s={370} outfit="shirt" face="neutral" look={[-1, -0.6]} blink={f % 96 < 4}
            armL={[a1 * (1 - down) + 14 * down, a2 * (1 - down) + 8 * down]} armR={[14, 10]} />
        </Wall>
      </View>
    </Stage>
  );
};
export default Share;
