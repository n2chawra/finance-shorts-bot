// Outside: "came from the pole outside."
// Same bedroom: "came" the ringed electron keeps rocking on its spot, the hand waiting at the switch; "pole" the camera
// eases toward the window and a ghost electron sets off from the pole's can along a dotted arc toward the cable; on
// "outside" a red cross slams onto its path halfway, the ghost stops dead and fades: none of them came that way.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Limb, Stage, View, motion } from "../../flat/kit";
import { BSW, Bedroom, Hand, RING, cabDot, cam } from "./props";

const Outside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const came = m.at("came", 2), pole = m.at("pole", 16), out = m.at("outside", 28);
  const [rx, ry] = cabDot(RING);
  const c = cam(m, [{ f: 0, z: 1.04, cx: 530, cy: 800 }, { f: pole - 4, z: 1.14, cx: 400, cy: 640 }], 26);
  const from: [number, number] = [182, 560], ctl: [number, number] = [300, 330];
  const bez = (u: number): [number, number] => [(1 - u) ** 2 * from[0] + 2 * (1 - u) * u * ctl[0] + u * u * rx, (1 - u) ** 2 * from[1] + 2 * (1 - u) * u * ctl[1] + u * u * ry];
  const draw = m.lerp([pole - 2, pole + 10], [0, 1]);
  const go = Math.min(m.lerp([pole, out + 2], [0, 0.55]), 0.55);
  const fade = m.lerp([out + 6, out + 18], [1, 0]);
  const [gx, gy] = bez(go);
  const [xx, xy] = bez(0.6);
  return (
    <Stage p={p} bg="#36416a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Bedroom t={f} amp={7 + 4 * m.pulse(came + 4, 8)}>
          <Alive x={rx} y={ry} hit={came}><circle cx={rx} cy={ry} r={44} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.85} /></Alive>
          <Hand x={BSW[0] + 30} y={BSW[1]} k={0.8} />
          {draw > 0 ? <path d={`M${from[0]},${from[1]} Q${ctl[0]},${ctl[1]} ${rx},${ry}`} pathLength={1} fill="none" stroke="#ffd23a" strokeWidth={9} strokeLinecap="round" strokeDasharray="0.03 0.03" strokeDashoffset={1 - draw} opacity={0.4 + 0.6 * fade} /> : null}
          {f >= pole && fade > 0 ? (
            <g opacity={fade}>
              <Glow x={gx} y={gy} r={60} color="#ffd23a" o={0.6} />
              <circle cx={gx + (f > out ? 3 * Math.sin(f * 2) * fade : 0)} cy={gy} r={20} fill="#ffd23a" stroke={INK} strokeWidth={4} opacity={0.8} />
              <line x1={gx - 9} y1={gy} x2={gx + 9} y2={gy} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
          ) : null}
          <Alive x={xx} y={xy} k={m.pop(out)} ring="#e23b34" ringR={50}>
            <Limb a={[xx - 46, xy - 46]} b={[xx + 46, xy + 46]} w={22} color="#e23b34" />
            <Limb a={[xx + 46, xy - 46]} b={[xx - 46, xy + 46]} w={22} color="#e23b34" />
          </Alive>
        </Bedroom>
      </View>
    </Stage>
  );
};
export default Outside;
