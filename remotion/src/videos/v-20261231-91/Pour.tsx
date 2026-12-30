// Pour: "That spot was picked yesterday, by the crew pouring it, before it was hard."
// Yesterday afternoon at the same walk, inside its wooden forms on the gravel bed: "spot" a foreman in a hard hat
// kneels at the form and drives an orange marker flag in at the line's spot; "picked" the flag snaps up and waves;
// "crew" the mixer truck at the curb turns its drum as a worker wheels a loaded barrow up the bed; "pouring" he lifts
// the handles and the wet grey concrete slides out into the forms, the wet front running on along the walk; "hard" a
// second worker drags a straight board across the wet top behind it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Glow, INK, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, W, jointAt } from "../../flat/home/street";
import { Actor, actorHand, actorHead } from "../../flat/home/acting";
import { Barrow, HardHat, cam, lp } from "./props";

const Pour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sp = m.at("spot", 22), pk = m.at("picked", 37), cr = m.at("crew", 74), po = m.at("pouring", 81), hd = m.at("hard", 118);
  const fill = lp(m, [0, po + 4, m.end], [120, 200, 470]);
  const sun = m.lerp([0, pk + 20], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.0, cx: 560, cy: 1080 }, { f: cr - 8, z: 1.2, cx: 500, cy: 1130 }], 30);
  // the foreman and his flag at the cut line's spot (joint 2, on the back form)
  const [fx] = jointAt(2, 0);
  const flagUp = lp(m, [sp, pk - 4, pk + 4], [0, 0.2, 1]);
  const fore = { x: fx - 120, y: W.walk.top - 8, s: 100, pose: "kneel" as const, p: m.lerp([0, sp], [0.4, 1]), t: f, top: "#e36b2c", pants: "#4a5a70", face: "neutral" as const };
  const [fhx, fhy] = actorHead(fore);
  // the barrow man: wheels in from the right along the bed, stops at the wet front, lifts the handles and pours
  const tip = lp(m, [po - 6, po + 8, po + 30], [0, 1, 0.8]);
  const ax = lp(m, [0, cr, po - 6, m.end], [1110, 820, 640, 560 + (fill - 200) * 0.9]) ;
  const pusher = tip > 0.02
    ? { x: ax, y: 1250, s: 118, pose: "reach" as const, p: 0.05 + 0.3 * tip, t: f, dir: -1 as const, top: "#f2a23a", pants: "#4a5a70", face: "neutral" as const }
    : { x: ax, y: 1250, s: 118, pose: "carry" as const, t: f, dir: -1 as const, top: "#f2a23a", pants: "#4a5a70", face: "neutral" as const, hold: "none" as const };
  const hand = actorHand(pusher);
  const [phx, phy] = actorHead(pusher);
  const wheelX = hand[0] - 225, wheelY = 1222;
  const out = lp(m, [po, po + 10, m.end], [0, 1, 0.6]);
  // the screed board, dragged across the wet top behind the pour
  const scr = m.lerp([hd - 6, m.end], [0, 1]);
  const bx = 150 + 120 * scr;
  const screeder = { x: bx + 40, y: 1310, s: 112, pose: "reach" as const, p: 0.2, t: f, top: "#4f86c6", pants: "#3a3f4a", face: "neutral" as const };
  const [shx, shy] = actorHead(screeder);
  return (
    <Stage p={p} bg="#f6e0b8">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} wet={1} joints={0} forms={1} truck={{ x: 900, y: 1520, s: 0.8, t: f, drum: m.lerp([cr - 10, cr + 10], [0.6, 1.6]), chute: 0, pour: 0 }} over={(
          <g>
            {/* the empty form ahead of the wet front: the gravel bed */}
            <rect x={fill} y={W.walk.top} width={1500} height={W.walk.bot - W.walk.top} fill="#9a9488" />
            {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={fill + 10 + ((i * 41) % 1000)} cy={W.walk.top + 14 + ((i * 29) % 180)} r={6 + (i % 4) * 2} fill={i % 2 ? "#b3ad9f" : "#7f796e"} stroke={INK} strokeWidth={2} />)}
            <path d={`M${fill - 40},${W.walk.top} Q${fill + 40 + 6 * Math.sin(f / 6)},${W.walk.top + 100} ${fill - 30},${W.walk.bot}`} fill="#8d8a84" stroke={INK} strokeWidth={5} />
            <path d={`M${fill - 80},${W.walk.top + 30} q30,10 50,40`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.35} />
            {/* the marker flag at the line's spot */}
            <Alive x={fx} y={W.walk.top - 30} hit={pk} idle={0}>
              <g transform={`translate(${fx} ${W.walk.top - 26 + 90 * (1 - flagUp)})`}>
                <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={8} />
                <line x1={0} y1={0} x2={0} y2={-150} stroke="#e9e4d4" strokeWidth={4} />
                <path d={`M0,-150 Q${40},${-150 + 10 * Math.sin(f / 4)} ${90},${-128 + 8 * Math.sin(f / 4 + 1)} L0,-100 Z`} fill="#ff7a1a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </g>
            </Alive>
            <Actor {...fore} />
            <HardHat x={fhx} y={fhy - 20} s={100} />
            {/* the screed */}
            {scr > 0.01 ? (
              <g>
                <line x1={bx - 30} y1={W.walk.top - 14} x2={bx + 10} y2={W.walk.bot + 14} stroke="#b8874f" strokeWidth={24} strokeLinecap="round" />
                <line x1={bx - 30} y1={W.walk.top - 14} x2={bx + 10} y2={W.walk.bot + 14} stroke={INK} strokeWidth={3} opacity={0.6} />
                <path d={`M${bx - 44},${W.walk.top} L${bx - 4},${W.walk.bot} L${bx - 40},${W.walk.bot} L${bx - 74},${W.walk.top} Z`} fill="#7c7973" opacity={0.6} />
                <Actor {...screeder} />
                <HardHat x={shx} y={shy - 22} s={112} color="#f2f2ee" />
              </g>
            ) : null}
            {/* the barrow and its man */}
            <Alive x={wheelX} y={wheelY} hit={po} idle={0}><Barrow x={wheelX} y={wheelY} hand={hand} dir={-1} load={1 - 0.7 * out} out={out} /></Alive>
            {out > 0.05 ? <ellipse cx={wheelX + 40} cy={1210} rx={60 + 60 * out} ry={30} fill="#8d8a84" stroke={INK} strokeWidth={4} /> : null}
            <Actor {...pusher} />
            <HardHat x={phx} y={phy - 22} s={118} />
          </g>
        )} />
        <StreetLight dusk={1} />
        <Glow x={980 - 300 * sun} y={140 + 120 * sun} r={220} color="#ffe3a0" o={0.7} />
      </View>
    </Stage>
  );
};
export default Pour;
