// "Old cargo ships from space, and Russia's Mir station, already lie in this stretch of ocean." Through the water
// round Point Nemo: on "cargo" a wrecked cargo capsule sinks into place; on "ships" more settle; on "space" a burnt
// solar panel drifts down; on "Mir" the long Mir wreck lands farther out with Russia's flag as the camera closes on it;
// on "already" bubbles rise; on "ocean" the camera pulls back over the whole stretch.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { Bubbles, Wreck } from "../../flat/space";
import { MID, NEMO, NIGHT, NMap, NemoPin, On, camMix, type LL } from "./props";

const MIR: LL = [-150, -44];

const Seabed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("cargo", 6), sh = m.at("ships", 16), sp = m.at("space", 30), mi = m.at("mir", 55), al = m.at("already", 75), oc = m.at("waters", 100);
  const zoomIn = m.lerp([mi - 6, mi + 14], [0, 1]), back = m.lerp([oc, m.end], [0, 1]);
  const cam = camMix(camMix(MID, { center: [-138, -46], scale: 1500 }, zoomIn), { center: [-136, -47], scale: 1150 }, back);
  const mk = m.lerp([mi, mi + 14], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.5}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <rect x={-1200} y={-1200} width={4000} height={5000} fill="#0e2c40" opacity={0.32} />
          <On at={NEMO} draw={(x, y) => (
            <g>
              <Wreck x={x - 160} y={y + 120} s={240} k={m.lerp([ca, ca + 14], [0, 1])} kind="capsule" rot={-10} t={m.t} />
              <Wreck x={x + 170} y={y + 60} s={220} k={m.lerp([sh, sh + 14], [0, 1])} kind="capsule" rot={18} t={m.t} />
              <Wreck x={x + 20} y={y + 260} s={200} k={m.lerp([sh + 6, sh + 20], [0, 1])} kind="capsule" rot={-28} t={m.t} />
              <Wreck x={x - 40} y={y - 160} s={240} k={m.lerp([sp, sp + 16], [0, 1])} kind="panel" rot={12} t={m.t} />
              <Bubbles x={x - 160} y={y + 100} t={m.t} k={m.lerp([al, al + 8], [0, 1])} seed={1} />
              <Bubbles x={x + 170} y={y + 40} t={m.t} k={m.lerp([al, al + 8], [0, 1])} seed={2} />
              <NemoPin x={x} y={y} k={1} t={m.t} />
            </g>
          )} />
          <On at={MIR} draw={(x, y) => (
            <g>
              <Wreck x={x} y={y} s={420} k={mk} kind="module" rot={-6} t={m.t} />
              {mk > 0 ? <FlagArt name="Russia" x={x - 90} y={y - 250} w={180} h={120} k={mk} /> : null}
              <Bubbles x={x} y={y - 20} t={m.t} k={m.lerp([al, al + 8], [0, 1])} seed={3} />
            </g>
          )} />
          <MapLabel at={[-150, -40.5]} text="MIR" size={58} type={m.lerp([mi, mi + 10], [0, 1])} hit={al} />
        </NMap>
      </View>
    </Stage>
  );
};
export default Seabed;
