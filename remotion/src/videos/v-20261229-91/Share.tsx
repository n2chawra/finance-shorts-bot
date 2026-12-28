// Share: "So when your brother calls your house cardboard, that hollow knock is a braced box."
// The living room with its drywall on: "brother" a man raps the wall with his knuckles; "cardboard" a CARDBOARD? tag
// pops over it; "hollow" rings spread from the knock; "knock" close: the drywall turns see-through, the sheathed frame
// behind it; "braced" the brace lines light and the tag flips away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FY, KnockRings, Room, WTOP, Wall, cam } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bro = m.at("brother", 6), card = m.at("cardboard", 24), hol = m.at("hollow", 44), kn = m.at("knock", 54), br = m.at("braced", 70);
  const see = m.lerp([kn, kn + 14], [0, 1]);
  const walk = 840 - 60 * m.lerp([0, bro + 10], [0, 1]);
  const rap = Math.max(m.pulse(hol, 4), m.pulse(hol + 9, 4));
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 900 }, { f: kn, z: 1.25, cx: 560, cy: 860 }], 22);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Alive x={540} y={FY} hit={br}><Wall t={f} sheath={1} nails={1} brace={m.lerp([br, br + 14], [0, 1])} /></Alive>
        <g opacity={1 - 0.75 * see}><Wall t={f} drywall={1} /></g>
        <KnockRings x={walk - 240} y={FY - 365} t={f} f0={hol} />
        <KnockRings x={walk - 240} y={FY - 365} t={f} f0={hol + 9} />
        <Char x={walk} y={FY} s={250} top="#3a8fd8" hair="side" face={f > br ? "shock" : f > card - 4 && f < hol ? "grin" : "smirk"} look={[-1, f > br ? -0.3 : 0]}
          talk={f > card - 6 && f < card + 16 ? 0.5 + 0.5 * Math.sin(f / 1.6) : 0}
          armL={[64 - 14 * rap, 118 - 40 * rap]} armR={[14 + 3 * Math.sin(f / 12), 8]} />
        {/* his "cardboard?" as a speech bubble from his mouth */}
        <Alive x={345} y={WTOP + 135} k={m.pop(card - 2)} out={br + 6}>
          <path d={`M150,${WTOP + 70} L540,${WTOP + 70} Q570,${WTOP + 70} 570,${WTOP + 100} L570,${WTOP + 170} Q570,${WTOP + 200} 540,${WTOP + 200} L520,${WTOP + 200} L${walk - 90},${WTOP + 255} L460,${WTOP + 200} L150,${WTOP + 200} Q120,${WTOP + 200} 120,${WTOP + 170} L120,${WTOP + 100} Q120,${WTOP + 70} 150,${WTOP + 70} Z`} fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Txt x={345} y={WTOP + 137} size={62} fill={INK} weight={800}>CARDBOARD?</Txt>
        </Alive>
      </View>
    </Stage>
  );
};
export default Share;
