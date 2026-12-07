// Hook: "Three crew could have stopped the Herald of Free Enterprise."
// Frame 0: high over the harbour mouth at Zeebrugge at dusk, the ship's name on screen, the ferry pulling out between the
// breakwater lights; three amber rings glow on it ("Three": the bow, the car deck, the bridge); the camera drifts down
// ("stopped"); the dated caption types on ("Herald"); push in on the bow, its two doors swung wide ("Enterprise").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, direct, Focus } from "../../three/index";
import { BOW, DateCaption, Ferry, Harbour, Sea, Shot3D } from "./World";

type Params = { fig?: { year?: string } };
export const X0 = -1.5, V = 0.006;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const three = m.at("three", 2), shut = m.at("stopped", 20), herald = m.at("herald", 40), doors = m.at("enterprise", 80);
  const x = X0 + V * f;
  const bow: [number, number, number] = [x + BOW[0], BOW[1], 0];
  const keys = direct({}, [
    { at: 0, move: "push", look: [x + 1, 0.4, 0], dir: [0.25, 0.9, 0.6], from: 27, to: 24, dur: Math.max(10, shut), fov: 40 },
    { at: shut, move: "push", look: [x + 1.6, 0.4, 0], dir: [0.45, 0.55, 0.75], from: 21, to: 16, dur: Math.max(10, doors - shut) },
    { at: doors, move: "push", look: bow, dir: [0.85, 0.25, 0.55], from: 8, to: 5.5, dur: Math.max(10, m.end - doors) },
  ]);
  return (
    <Shot3D f={f}
      overlay={
        <>
          <DateCaption t={f} title="HERALD OF FREE ENTERPRISE" titleAt={-60} line={`ZEEBRUGGE · MARCH ${fig.year ?? ""}`} lineAt={herald} top={260} />
          <SourceLine p={p} y={1290} />
        </>
      }>
      <Camera3D keys={keys} seed="hfe-hook" drift={0.01} />
      <Focus at={f < doors ? [x + 1, 0.4, 0] : bow} range={f < doors ? 8 : 2} />
      <Sea f={f} />
      <Harbour f={f} />
      <group position={[x, 0, 0]}>
        <Ferry f={f} rings={[m.lerp([three, three + 6], [0, 1]), m.lerp([three + 5, three + 11], [0, 1]), m.lerp([three + 10, three + 16], [0, 1])]} />
      </group>
    </Shot3D>
  );
};
export default Hook;
