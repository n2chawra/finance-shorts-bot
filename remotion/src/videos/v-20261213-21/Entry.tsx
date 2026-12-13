// Entry: "About {fact6} minutes before touchdown, its capsule hit the thin Martian air at {fact1} miles an hour."
// High above Mars (wide): the planet's curve below, stars, the capsule falling toward it. "minutes": a clock tag on
// the capsule with the minutes; "before": the planet turns below; "capsule" (medium): it dives in toward the planet;
// "hit": its heat shield glows orange; "air": the capsule shudders as the glow brightens; "hour" (close on the shield): the
// speed tag lands with its figure.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Aeroshell, Atmosphere, Camera3D, FigLabel3D, Focus, MARS_HIGH, Planet, Stage3D, Starfield, TECH } from "../../three/index";
import { camKeys, k01, RecTag } from "./props";

type Params = { fig?: { minutes?: string; speed?: string } };

const Entry: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const minutes = m.at("minutes", 6);
  const before = m.at("before", 16);
  const touchdown = m.at("touchdown", 22);
  const capsule = m.at("capsule", 30);
  const martian = m.at("martian", 52);
  const hit = m.at("hit", 42);
  const air = m.at("air", 60);
  const hour = m.at("hour", 80);
  const miles = m.at("miles", 74);
  const atW = m.at("at", 64);
  const dive = k01(f, capsule, 30);
  const heat = k01(f, hit, 10);
  const shake = (heat + k01(f, air, 10)) * 0.02 * Math.sin(f * 2.7);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_HIGH} floor={false} bloom={0.6} dof={0.2} blur={1} light={0.8} threshold={0.95} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-entry" />
        <Focus at={[0, -2.5 * dive, 0]} range={10} />
        <directionalLight position={[-10, 8, 6]} intensity={1.8} color="#fff1dc" />
        <Starfield n={2500} radius={300} seed="mars-entry" t={f} />
        <Planet at={[0, -88 + 6 * dive, -10]} radius={80} spin={0.002 * f + 0.25 * k01(f, before, 40)} tilt={0.2} seed="mars" />
        <Atmosphere at={[0, -88 + 6 * dive, -10]} radius={80} thickness={0.03} color="#ff9a5a" k={0.3 + 0.4 * k01(f, martian, 10) + 0.3 * heat} />
        <group position={[shake, -2.5 * dive, shake]} rotation-z={0.35 + 0.12 * k01(f, touchdown, 12)} rotation-x={-0.15}>
          <group>
          <Aeroshell heat={heat} f={f} hit={[capsule, hit, hour]} />
          </group>
        </group>
        {fig.minutes && <FigLabel3D fig={fig.minutes} caption="minutes to touchdown" at={[2.6, 3.2, 1]} start={minutes} count={10} px={96} color={TECH.white} end={hit + 6} />}
        {fig.speed && <FigLabel3D fig={fig.speed} caption="miles an hour" at={[-2.2, 1.6 - 2.5 * dive, 0.6]} start={atW} count={Math.max(8, miles - atW)} px={100} color={TECH.amber} />}
      </Stage3D>
    </Freeze>
  );
};
export default Entry;
