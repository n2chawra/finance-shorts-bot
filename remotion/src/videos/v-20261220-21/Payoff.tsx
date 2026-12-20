// Payoff: "Its pixels are just {fact2} micrometres wide, far thinner than a hair, so a tremor you can't even feel smears
// light across them. The sensor slides to catch every one, and your night photo stays sharp." Close on the sensor's
// pixel grid from above. "pixels": the grid lights red, green and blue; "wide": a bracket on one pixel with its width;
// "hair" (medium): a hair rolls in across the grid, far wider than a pixel; "tremor"/"feel": the grid trembles and the
// light spot wanders off its pixel; "smears": it leaves a trail across several; "sensor" (wide): the whole sensor on
// its stage; "slides": the coils glow and the sensor slides under the spot; "catch": the spot sits on one pixel again,
// the trail fades; "photo": a night photo card slides in beside it; "stays": its lights snap sharp; "thinner": the hair settles on the grid.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, glow, Hair3D, LightSpot, mat, PhotoCard, PixelGrid, Stage3D, TECH, type V3 } from "../../three/index";
import { glide, k01, ScaleTag } from "./props";

type Params = { fig?: { pixel?: string } };
const G: V3 = [0, 0.7, 0];
const PX = 0.3;

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const pixels = m.at("pixels", 2);
  const wide = m.at("wide", 20);
  const hair = m.at("hair", 40);
  const tremor = m.at("tremor", 60);
  const feel = m.at("feel", 72);
  const smears = m.at("smears", 84);
  const sensor = m.at("sensor", 100);
  const slides = m.at("slides", 112);
  const catchF = m.at("catch", 124);
  const photo = m.at("photo", 150);
  const thinner = m.at("thinner", 50);
  const stays = m.at("stays", 160);
  const just = m.at("just", 10);
  const wander = k01(f, feel, 18) * (1 - k01(f, slides, 18));
  const spot: [number, number] = [PX * 0.5 + 0.95 * wander, PX * 0.5 - 0.35 * wander];
  const trailK = k01(f, smears - 6, 14) * (1 - k01(f, catchF, 14));
  const trail: [number, number][] = Array.from({ length: 8 }, (_, i) => [PX * 0.5 + 0.95 * wander * (i / 8), PX * 0.5 - 0.35 * wander * (i / 8)]);
  const gridShift = 0.95 * k01(f, slides, 18) * (1 - k01(f, photo + 20, 30));
  const tremble = 0.02 * Math.sin(f * 1.7) * k01(f, tremor, 6) * (1 - k01(f, slides, 10));
  const coils = k01(f, slides, 8) * (1 - 0.6 * k01(f, stays, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.85} overlay={<ScaleTag />}>
        <Camera3D keys={glide([
          { at: 0, look: [0.3, 0.75, 0.3], dir: [0.1, 1.4, 1], d: 4.3 },
          { at: hair - 6, look: [0.3, 0.8, 0], dir: [0.15, 1.2, 1], d: 5.0, dur: 30 },
          { at: sensor - 6, look: [0.5, 1.1, 0], dir: [0.2, 0.9, 1], d: 7.6, dur: 34 },
        ])} seed="v2021-payoff" />
        <Focus at={G} range={2.5} />
        {/* the stage under the sensor and its four coil motors */}
        <mesh position={[0, 0.3, 0]} material={mat("ceramic", "#2a2d36")}><BevelGeometry args={[4.2, 0.2, 4.2]} radius={0.04} /></mesh>
        {([[-1.85, 0], [1.85, 0], [0, -1.85], [0, 1.85]] as [number, number][]).map(([x, z], i) => (
          <group key={i} position={[x, 0.48, z]}>
            <mesh material={mat("copper")}><BevelGeometry args={i < 2 ? [0.3, 0.2, 1.4] : [1.4, 0.2, 0.3]} radius={0.03} /></mesh>
            <mesh position={[0, 0.11, 0]} material={glow(TECH.amber, Math.round((0.1 + 0.85 * coils) * 10) / 10)}><boxGeometry args={i < 2 ? [0.22, 0.01, 1.3] : [1.3, 0.01, 0.22]} /></mesh>
          </group>
        ))}
        <group position={[G[0] + gridShift + tremble, G[1], G[2]]}>
          <PixelGrid n={8} lit={0.3 + 0.5 * k01(f, pixels, 10)} f={f} hit={[pixels, catchF]} />
        </group>
        <group position={[G[0], G[1] + 0.13, G[2]]} rotation-x={-Math.PI / 2}>
          <LightSpot position={[spot[0], -spot[1], 0]} trail={trailK > 0.02 ? trail.map(([x, y]) => [x - spot[0], -(y - spot[1])] as [number, number]) : []} bright={k01(f, pixels + 6, 8)} r={0.09} />
        </group>
        {/* the one pixel singled out */}
        {f >= just && <mesh position={[PX * 0.5 + gridShift, G[1] + 0.1 + 0.08 * k01(f, just, 8) * (1 - k01(f, hair, 10)), PX * 0.5]} material={glow("#3bff6a", 0.8)}><boxGeometry args={[PX * 0.86, 0.04, PX * 0.86]} /></mesh>}
        {/* one pixel's width */}
        {f >= wide && (
          <group position={[PX * 0.5, G[1] + 0.2, PX * 0.5 - PX * 0.7]}>
            <mesh material={glow(TECH.white, 0.95)}><boxGeometry args={[PX * k01(f, wide, 8), 0.02, 0.02]} /></mesh>
            {[-PX / 2, PX / 2].map((x) => <mesh key={x} position={[x, 0, 0]} material={glow(TECH.white, 0.95)}><boxGeometry args={[0.02, 0.02, 0.12]} /></mesh>)}
          </group>
        )}
        {fig.pixel && <FigLabel3D fig={fig.pixel} caption="micrometres" at={[0.3, 1.25, 1.1]} start={wide} end={sensor} count={16} px={100} color={TECH.amber} />}
        <Hair3D position={[0, G[1] + 0.55 - 0.1 * k01(f, thinner, 10), -0.85]} len={5.6} r={0.42} k={k01(f, hair, 18)} scales={1} />
        <PhotoCard position={[1.3, 2.6, 0.5]} rotation-y={-0.2} rotation-x={-0.25} w={1.05} blur={0.6 * (1 - k01(f, stays, 8))} k={k01(f, photo, 12)} />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
