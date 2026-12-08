// Hook: "The GoldenPass Express rides two track widths."
// Zweisimmen at dusk: a dark blue panoramic coach rolling toward us on the metre-gauge track, the wider standard-gauge
// track beside it (medium). "GoldenPass": its name writes on; "rides": the wide track lights; "track" (close): the
// camera comes down onto both pairs of rails ahead of the coach, the narrow track's plaque; "widths": the wide one's.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, GAUGE, GaugeTrack, Label3D, PanoramaCoach, Platform, Stage3D, TECH } from "../../three/index";
import { DUSK, FOG, k01, Over, StationDressing } from "./props";

type Params = { fig?: { narrow?: string; wide?: string } };
export const WIDE_Z = -3.2;
export const HOOK_LOOK: [number, number, number] = [-1.5, 1.6, -1.2];
export const HOOK_DIR: [number, number, number] = [0.8, 0.3, 0.52];
export const HOOK_D = 19;
/** the coach's centre x at frame f of the hook (the loop ends on the same) */
export const hookX = (f: number) => -8 + f * 0.05;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const gp = m.at("goldenpass", 2);
  const rides = m.at("rides", 30);
  const track = m.at("track", 50);
  const widths = m.at("widths", 62);
  const x = hookX(f);
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: HOOK_D, to: HOOK_D - 0.5, dur: 20, fov: 40 },
    { at: track, move: "push", look: [4.5, 0.3, -1.6], dir: [0.62, 0.5, 0.6], from: HOOK_D - 0.5, to: 8.5, dur: 20 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-hook" />
        <StationDressing />
        <GaugeTrack half={GAUGE.narrow} x0={-30} x1={26} lit={0.4 * k01(f, track, 10)} f={f} hit={[track]} />
        <GaugeTrack half={GAUGE.wide} x0={-30} x1={26} position={[0, 0, WIDE_Z]} lit={k01(f, rides, 10) * 0.8} color={GAUGE.cyan} f={f} hit={[rides, widths]} />
        <Platform len={40} height={0.35} z={1.9} position={[-8, 0, 0]} />
        <PanoramaCoach position={[x, 0, 0]} spin={x * 2.6} lit={0.9} f={f} hit={[gp]} />
        <Label3D at={[x + 3, 3.9, 1.4]} offset={[0.6, 1.0, 0.4]} text="GoldenPass Express" start={gp} end={track + 4} px={60} color={TECH.white} />
        {fig.narrow && <FigLabel3D fig={fig.narrow} caption="metre gauge" at={[5.5, 0.9, 0.2]} start={track + 6} count={0} px={64} color={TECH.amber} />}
        {fig.wide && <FigLabel3D fig={fig.wide} caption="standard gauge" at={[5.5, 0.9, WIDE_Z]} start={widths} count={0} px={64} color={GAUGE.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
