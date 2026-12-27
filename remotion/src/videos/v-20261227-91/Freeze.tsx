// Freeze: "The coldest stretch freezes first, and ice takes a little over {fact3} more room than water,"
// Inside the wall, the big pipe flowing: "coldest" frost creeps over the siding and a cold blue glow sits on the pipe's end
// by the outside; "freezes" the camera pushes in there as white ice grows out from the cold end, crystals and all, rime
// on the copper; "ice" a dashed outline holds the size that water had; "little" the ice swells on past the outline and the
// percent tag drops on the gap; "water" the water beside it stops flowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Glow, Stage, Tag, View, motion } from "../../flat/kit";
import { CopperPipe, Faucet, PW, PX0, PY, Wall, cam } from "./props";

type Params = { fig?: { more?: string } };

const Freeze: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const more = (p.beat.params as Params).fig?.more ?? "";
  const coldest = m.at("coldest", 15), freezes = m.at("freezes", 42), ice = m.at("ice", 79), little = m.at("little", 96), room = m.at("room", 142), water = m.at("water", 157);
  const c = cam(m, [{ f: 0, z: 1.02, cx: 470, cy: PY - 20 }, { f: freezes - 8, z: 1.26, cx: 240, cy: PY - 80 }], 32);
  const GHOST = 150;   // the x the frozen water reached, before it grew
  const iceX = -140 + (GHOST + 140) * m.lerp([freezes, ice], [0, 1]) + 110 * m.lerp([little, room + 10], [0, 1]);
  const flowing = 1 - m.lerp([water, water + 10], [0, 1]);
  const ghost = m.lerp([ice, ice + 8], [0, 1]);
  const r = PW / 2;
  return (
    <Stage p={p} bg="#2a3552">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Wall t={f} frost={0.2 + 0.75 * m.lerp([coldest, coldest + 20], [0, 1])}>
          <Glow x={60} y={PY} r={220} ry={150} color="#7fd0ff" o={0.5 * m.lerp([coldest, coldest + 14], [0, 1])} />
          <CopperPipe t={f} ice={iceX} seal={0.6 + 0.2 * m.lerp([ice, room], [0, 1])} press={0.1} flow={flowing} rime={m.lerp([freezes, ice], [0, 1])} />
          {ghost > 0 ? (
            <g opacity={ghost}>
              <rect x={PX0} y={PY - r * 0.62 - 10} width={GHOST - PX0 - 10} height={r * 1.24 + 20} rx={12} fill="none" stroke="#ffd84a" strokeWidth={9} strokeDasharray="24 14" />
              <line x1={GHOST} y1={PY - r - 40} x2={GHOST} y2={PY + r + 40} stroke="#ffd84a" strokeWidth={9} strokeDasharray="18 12" />
            </g>
          ) : null}
          {iceX > GHOST + 30 ? <FlowArrow from={[GHOST + 6, PY - r - 70]} to={[iceX - 6, PY - r - 70]} k={1} width={40} color="#ffd84a" /> : null}
          {/* fresh crystals flashing on the ice's face while it grows */}
          {f >= freezes && f < room + 10 ? [0, 1, 2].map((i) => <circle key={i} cx={iceX - 4} cy={PY - 36 + i * 36} r={9 + 8 * Math.abs(Math.sin(f / 4 + i))} fill="#ffffff" opacity={0.9} />) : null}
          <Faucet t={f} />
          <Tag x={GHOST - 60} y={PY - r - 250} w={250} h={110} text={more} k={m.pop(little + 14)} hit={room} bg="#eef9ff" />
        </Wall>
      </View>
    </Stage>
  );
};
export default Freeze;
