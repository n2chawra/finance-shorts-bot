// Spark: "At the top, the plug sparks, the fuel burns, and the piston is driven down."
// Close on the plug and the piston crown. "top": the piston stops at the top; "plug": it lights; "sparks": a spark
// jumps; "burns": orange fire fills the chamber; "driven" (medium): the piston is hammered down; "own": the crank
// spins on.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, KICK, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, camKeys, FOG, k01, RUN } from "./props";

const Spark: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const top = m.at("top", 4);
  const plug = m.at("plug", 14);
  const sparks = m.at("sparks", 20);
  const burns = m.at("burns", 30);
  const driven = m.at("driven", 46);
  const own = m.at("down", 62);
  // parked at the top until "burns", then driven down, then running
  const down = k01(f, burns + 2, 10, (t) => t * t);
  const ca = 2 * Math.PI * (1 - 0.06 * (1 - k01(f, top, 6))) + Math.PI * down + Math.max(0, f - burns - 12) * RUN * k01(f, own, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-spark" />
        <KickEngine f={f} hit={[sparks, burns, driven]} kick={0.9} crank={ca} clutch={ca * 0.4} squeeze={f < burns ? 1 : 0}
          spark={f >= sparks && f < sparks + 10 ? 1 : f >= plug && f < sparks ? 0.4 : 0} fire={f >= burns ? 1 - k01(f, burns + 10, 16) : 0}
          pistonLit={f >= driven ? 0.7 - 0.5 * k01(f, own, 12) : 0} crankLit={f >= own ? 0.6 : 0} />
        <Label3D at={[0.2, KICK.barrelY1 + 0.5, 0.2]} offset={[0.5, 0.5, 0.3]} text="spark plug" start={plug} end={driven} px={58} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Spark;
