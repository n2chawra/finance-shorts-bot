// Harm: "So the step rides higher every night, until the mailman's boot catches its edge."
// The front walk at bright noon. "step" the step unit jolts up again, the rail post cracking at its base; "boot" the
// mailman's boot catches the raised edge, he stumbles and grabs the rail, letters flying; "edge" he steadies himself.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, motion, rng } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { F, WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { cam, Shot } from "./props";

const Harm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const st = m.at("step", 6), ni = m.at("night", 24), un = m.at("until", 30), bo = m.at("boot", 40), ed = m.at("edge", 64);
  const lift = 92 + m.lerp([st, st + 8], [0, 12]) + m.lerp([ni, ni + 6], [0, 8]) + 4 * m.pulse(st + 4, 4) + 4 * m.pulse(ni + 3, 4);
  const walkP = m.lerp([0, bo], [0, 1]);
  const mx = m.lerp([un - 6, bo], [1240, F.steps.x1 + 60]);
  const fall = m.lerp([bo, bo + 10], [0, 1]) * m.lerp([ed, ed + 14], [1, 0.3]);
  const fly = m.lerp([bo, bo + 30], [0, 1]);
  const R = rng("letters");
  const c = cam(m, [{ f: 0, z: 2.1, cx: 870, cy: 1100 }, { f: un - 4, z: 1.6, cx: 950, cy: 1080 }, { f: ed, z: 1.5, cx: 930, cy: 1075 }], 28);
  // "every night": the noon sky dips to night for a moment as the step jolts again
  const nightK = Math.max(0, 1 - Math.abs(f - (ni + 2)) / 12);
  const puff = (c0: number) => Math.max(0, Math.min(1, (f - c0) / 16));
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx + 10 * m.pulse(bo + 2, 5), cy: c.cy }}>
        <Alive x={845} y={1180} idle={0} punch={0} hit={st}>
        <WinterPorch mailbox={false} t={f} lift={lift} tilt={-1.6} post={60} therm={0.25}
          top={<g>
            {[st, ni].map((c0, k) => [0, 1, 2, 3, 4, 5].map((i) => { const u = puff(c0 + 1); return u > 0 && u < 1 ? <circle key={`${k}${i}`} cx={F.steps.x0 + 14 + i * 30 + (i - 2.5) * 34 * u} cy={F.ground - 6 - 24 * u} r={5 + 7 * u} fill="#ffffff" opacity={0.85 * (1 - u)} /> : null; }))}
            <g transform={`rotate(${-24 * fall} ${mx} ${F.ground + 60})`}>
              <Actor x={mx} y={F.ground + 60} s={150} pose={f < bo ? "walk" : fall > 0.5 ? "reach" : "skid"} p={f < bo ? walkP * 3 % 1 : 0.6} t={f} dir={-1} face={f < bo ? "neutral" : "shock"} top="#3a5f9a" pants="#2f3d5c" hair="cap" hairColor="#2f3d5c" outfit="shirt" />
            </g>
            {fly > 0 ? Array.from({ length: 7 }, (_, i) => {
              const a = R() * Math.PI - Math.PI, sp = 120 + R() * 200;
              const x = mx - 40 + Math.cos(a) * sp * fly, y = F.ground - 120 + Math.sin(a) * sp * fly + 260 * fly * fly;
              return <rect key={i} x={x} y={Math.min(y, F.ground + 70)} width={44} height={30} fill="#fbf7ee" stroke={INK} strokeWidth={4} transform={`rotate(${(R() - 0.5) * 120 * fly} ${x} ${y})`} />;
            }) : null}
          </g>} />
              </Alive>
      </Shot>
      <Wash color="#fff4d6" o={0.15 * (1 - nightK)} from="top" />
      <rect x={0} y={0} width={1080} height={1920} fill="#0b1838" opacity={0.45 * nightK} />
    </Stage>
  );
};
export default Harm;
