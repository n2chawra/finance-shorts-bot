// Hook: "Ice lifted this porch step off the walk,"
// Frame 0 flashes forward to the harm: the steps high off the walk, the mailman's boot catching the edge.
// Then the porch that morning, close on the steps: "ice" the step unit shivers and creaks up off the shoveled walk, a
// dark gap of needle ice opening under it; "lifted" a boy's sled slides down the walk and thumps into the raised edge;
// "step" it jolts up again off the walk, frost dust puffing; "walk" the camera eases back to show the porch.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Flash, Stage, motion } from "../../flat/kit";
import { Actor } from "../../flat/home/acting";
import { F, Sled, WinterPorch } from "../../flat/home/frost";
import { Wash } from "../../flat/home/light";
import { HOOK_LIFT, cam, flash, Shot } from "./props";

const FLASH = 12;
const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ic = m.at("ice", 17), li = m.at("lifted", 25), wa = m.at("walk", 76), st = m.at("step", 60);
  const fwd = f < FLASH;
  // two jolts, each with a shiver before it and a small overshoot after
  const j1 = m.pop(ic, 9, 160), j2 = m.pop(st, 9, 160);
  const shiver = (m.pulse(ic - 3, 4) + m.pulse(st - 3, 4)) * 1.6 * Math.sin(f * 2.4);
  const lift = fwd ? 84 : 6 + 18 * j1 + (HOOK_LIFT - 24) * j2 + shiver;
  const sledX = m.lerp([li - 16, li + 3], [1260, F.steps.x1 + 128]);
  const thump = m.pulse(li + 3, 6);
  const dust = (c: number) => clamp(f - c, 0, 18) / 18;
  const c = fwd
    ? { zoom: 2.2, cx: 900, cy: 1080 }
    : cam(m, [{ f: FLASH, z: 2.9, cx: 850, cy: 1110 }, { f: li - 4, z: 2.6, cx: 890, cy: 1110 }, { f: wa - 16, z: 2.1, cx: 880, cy: 1080 }], 30);
  return (
    <Stage p={p} bg="#cfe0f2">
      <Shot c={{ zoom: c.zoom, cx: c.cx + 6 * thump, cy: c.cy }}>
        <Alive x={845} y={F.ground} idle={0} punch={0} hit={li}>
        <WinterPorch t={f} lift={lift} tilt={fwd ? -1.5 : -0.5 * j2 - 0.6 * thump} post={fwd ? 50 : 10 + 10 * j1 + 10 * j2} snow={0.5} therm={0.18} lamp={0.4} mailbox={false}
          top={<g>
            {fwd ? <Actor x={1130} y={F.ground + 40} s={150} pose="skid" p={0.2} t={f} dir={-1} face="shock" top="#3a5f9a" pants="#2f3d5c" /> : null}
            {!fwd ? <g>
              <Sled x={sledX} y={F.ground + 52} s={0.9} rot={-5 * thump} />
              {/* snow knocked off the step's edge by the sled */}
              {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={F.steps.x1 - 10 + i * 12 + 30 * thump * (i - 2)} cy={F.ground - 6 - 46 * Math.sin(Math.PI * dust(li + 3)) * (0.5 + i * 0.1)} r={6} fill="#ffffff" stroke="#c9d6ea" strokeWidth={2} opacity={f > li + 3 && f < li + 21 ? 1 - dust(li + 3) * 0.6 : 0} />)}
              {/* frost dust puffing out of the gap on each jolt */}
              {[ic, st].map((c0, k) => [0, 1, 2, 3, 4, 5, 6].map((i) => {
                const u = dust(c0 + 2);
                return u > 0 && u < 1 ? <circle key={`${k}${i}`} cx={F.steps.x0 + 10 + i * 26 + (i - 3) * 30 * u} cy={F.ground - 4 - 20 * u} r={4 + 6 * u} fill="#ffffff" opacity={0.85 * (1 - u)} /> : null;
              }))}
            </g> : null}
          </g>} />
        </Alive>
      </Shot>
      <Wash color="#ffd9b0" o={0.18} from="top" />
      <Flash k={0.55 * flash(f, FLASH, 3)} />
    </Stage>
  );
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export default Hook;
