// Eave: "to the overhang, past the warm walls, where it's below {fact1} degrees,"
// The roof's edge where it hangs past the outside wall, cut open. "overhang" the drop slides out onto the overhang,
// over open cold air; "walls" the warm orange glow under the roof stops at the top of the wall and the overhang's
// boards beyond it go frosty blue, frost creeping out along them; "degrees" the camera goes down the porch post under
// the overhang to the outdoor thermometer, its column sinking under the freezing mark, the figure on its plate.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, Txt, motion } from "../../flat/kit";
import { I, IceRoom, roofAt } from "../../flat/home/icedam";
import { Shot, cam } from "./props";

type Params = { fig?: { freeze?: string } };

const Eave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fz = (p.beat.params as Params).fig?.freeze ?? "";
  const ov = m.at("overhang", 10), wa = m.at("walls", 54), de = m.at("degrees", 106);
  const drop = m.lerp([0, ov + 30], [0.86, 0.95]);
  const frost = m.lerp([wa - 4, wa + 24], [0, 1]);
  const tk = m.lerp([de - 14, de + 10], [0.5, 0.26]);
  const W = I.wall;
  const c = cam(m, [
    { f: 0, z: 2.2, cx: W + 20, cy: roofAt(W + 20) + 60 },
    { f: wa - 8, z: 1.55, cx: W + 40, cy: roofAt(W) + 200 },
    { f: de - 18, z: 2.1, cx: I.therm.x + 30, cy: I.therm.y + 140 },
  ], 40);
  const plateY = I.therm.y + 186;
  return (
    <Stage p={p} bg="#a9cdf0">
      <Shot c={c}>
        <IceRoom t={f} clear={1} heat={1} melt={0.7} drop={drop} dam={0.15} icicles={0.5} therm={tk} streak={1} freeze={0.4} />
        {/* the overhang's boards past the wall: frosty blue, frost creeping out to the edge */}
        <path d={`M${W + 40},${roofAt(W + 40) + 4} L${W + 40 + (I.eave.x - W - 40) * frost},${roofAt(W + 40 + (I.eave.x - W - 40) * frost) + 4} L${W + 40 + (I.eave.x - W - 40) * frost},${roofAt(W + 40 + (I.eave.x - W - 40) * frost) + 30} L${W + 40},${roofAt(W + 40) + 30} Z`} fill="#bfe0ff" opacity={0.85} />
        {Array.from({ length: 7 }, (_, i) => {
          const x = W + 60 + i * 26, g = Math.max(0, Math.min(1, frost * 8 - i));
          return <path key={i} d={`M${x},${roofAt(x) + 34} l${-8 * g},${22 * g} M${x},${roofAt(x) + 34} l${8 * g},${20 * g}`} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />;
        })}
        {/* the warm glow ends at the wall: its edge */}
        <Alive x={W + 30} y={roofAt(W) + 60} hit={wa} idle={0} punch={0.2}>
          <rect x={W + 34} y={roofAt(W + 34) + 30} width={10} height={140} fill="#ff9a3c" opacity={m.lerp([wa - 4, wa + 8], [0, 0.8])} rx={5} />
        </Alive>
        {/* the figure on the thermometer's plate, screwed to the post under it */}
        <Alive x={I.therm.x + 20} y={plateY + 36} hit={de} k={m.lerp([de - 4, de + 6], [0, 1])} idle={0}>
          <rect x={I.therm.x - 46} y={plateY} width={146} height={72} rx={10} fill="#fffbe9" stroke={INK} strokeWidth={5} />
          <circle cx={I.therm.x - 32} cy={plateY + 36} r={5} fill="#8a8f99" />
          <circle cx={I.therm.x + 86} cy={plateY + 36} r={5} fill="#8a8f99" />
          <Txt x={I.therm.x + 27} y={plateY + 52} size={46} fill={INK} anchor="middle" weight={800}>{`${fz}°F`}</Txt>
        </Alive>
      </Shot>
    </Stage>
  );
};
export default Eave;
