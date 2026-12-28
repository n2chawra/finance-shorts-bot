// Skin: "Builders nail a thin skin of plywood across the outside,"
// The bare frame. "Builders" a builder walks in from the right carrying a plywood sheet upright beside him; "nail" he
// stands it against the left end of the frame, still leaning, and the gun pins its top corner with a spark; "skin" the
// sheet swings flat onto the studs and lands with a thud and dust; "plywood" a second sheet slides in edge to edge;
// "outside" the last ones follow until the whole frame is covered, the builder stepping along with them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion, shade } from "../../flat/kit";
import { PLY } from "../../flat/frame";
import { Builder, FY, Room, STUD_GAP, WH, WW, WX, Wall, cam } from "./props";

const SHEET = STUD_GAP * 2;

/** a plywood sheet standing on the floor line at x, `lean` degrees off the wall about its foot */
const Sheet: React.FC<{ x: number; w: number; lean: number; tone?: number }> = ({ x, w, lean, tone = 0 }) => {
  const sy = Math.cos((lean * Math.PI) / 180);
  return (
    <g transform={`translate(${x} ${FY}) skewX(${-lean * 0.35}) scale(1 ${sy}) translate(${-x} ${-FY})`}>
      <rect x={x} y={FY - WH} width={w} height={WH} fill={shade(PLY, tone)} stroke={INK} strokeWidth={5} />
      {Array.from({ length: 5 }, (_, j) => {
        const yy = FY - WH * (0.12 + j * 0.19);
        return <path key={j} d={`M${x + 10},${yy} Q${x + w / 2},${yy - 8} ${x + w - 10},${yy + 3}`} fill="none" stroke={shade(PLY, -0.2)} strokeWidth={3} opacity={0.7} />;
      })}
    </g>
  );
};

const Skin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const bu = m.at("builders", 4), nail = m.at("nail", 18), skin = m.at("skin", 30), ply = m.at("plywood", 40), out = m.at("outside", 60);
  // sheet 0: carried in, stood leaning, pinned, swung flat
  const carry = m.lerp([0, nail - 2], [0, 1]);
  const s0x = WX - 6 + 900 * (1 - carry);
  const lean0 = 18 * (1 - m.lerp([skin, skin + 10], [0, 1], (x) => x * x));
  const land0 = skin + 10;
  // the next sheets slide in from the right, each landing edge to edge
  const lands = [land0, ply + 8, out + 2, out + 14];
  const slide = (i: number) => m.lerp([lands[i]! - 14, lands[i]!], [0, 1]);
  const landed = lands.filter((l) => f >= l).length;
  const sheath = Math.min(1, (landed * SHEET) / WW);
  const fire = Math.max(...lands.map((l) => m.pulse(l + 2, 4)), m.pulse(nail, 4));
  const thud = Math.max(...lands.map((l) => m.pulse(l + 1, 6)));
  // the builder walks in behind the sheet, then steps along with each new sheet
  const bx = f < nail ? s0x + SHEET + 150 : WX + SHEET * Math.min(3, Math.max(1, landed)) + 200;
  const bxs = Math.min(960, bx);
  const c = cam(m, [{ f: 0, z: 1.04, cx: 600, cy: 860 }, { f: skin - 4, z: 1.16, cx: 420, cy: 880 }, { f: out - 6, z: 1.0, cx: 560, cy: 840 }], 40);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <g transform={`translate(${thud * 2} 0)`}>
          <Wall t={f} rack={1.5 * Math.sin(f / 10)} sheath={sheath} nails={sheath * 0.35} />
          {f < land0 ? <Sheet x={s0x} w={SHEET} lean={lean0} /> : null}
          {[1, 2, 3].map((i) => {
            const k = slide(i);
            if (k <= 0 || f >= lands[i]!) return null;
            const w = Math.min(SHEET, WX + WW + 6 - (WX - 6 + i * SHEET));
            return <Sheet key={i} x={WX - 6 + i * SHEET + 700 * (1 - k)} w={w} lean={6 * (1 - k)} tone={i % 2 ? -0.05 : 0} />;
          })}
        </g>
        {thud > 0 ? Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={WX + Math.max(0, landed - 1) * SHEET + (i + 0.5) * (SHEET / 6)} cy={FY - 20 - 30 * (1 - thud)} r={18 + 24 * (1 - thud)} fill="#e9e1d2" opacity={0.7 * thud} />
        )) : null}
        <Alive x={bxs} y={FY} hit={nail}>
          <Builder x={bxs + 10 * Math.sin(f / 4) * (f < nail ? 1 : 0)} y={FY} s={250} aim={-80} fire={fire} face="happy" />
        </Alive>
      </View>
    </Stage>
  );
};
export default Skin;
