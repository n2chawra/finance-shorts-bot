// Chain: "From the clutch, a chain carries the turn forward to the crankshaft."
// The opened primary case (wide, then medium). "clutch": the drum turns, labelled; "chain": the chain lights;
// "carries": a glow runs forward along it; "turn": the engine sprocket turns; "crankshaft": the flywheels spin up.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, glow, KICK, BikeTop, KickEngine, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, BootOnPedal, camKeys, FOG, k01 } from "./props";

const Chain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const clutch = m.at("clutch", 4);
  const chain = m.at("chain", 14);
  const carries = m.at("carries", 22);
  const turn = m.at("turn", 34);
  const crank = m.at("crankshaft", 46);
  const runs = clutch;
  const kick = 0.8 + 0.2 * k01(f, clutch, Math.max(20, crank - clutch));
  const speed = k01(f, runs, 20);
  const cl = Math.max(0, f - runs) * 0.08 * speed;
  const [cx, cy] = KICK.clutch;
  const pulse = k01(f, carries, Math.max(8, turn - carries));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0823-chain" />
        <BikeTop />
        <KickEngine f={f} hit={[clutch, chain, turn, crank]} kick={kick} crank={cl * (KICK.clutchR / KICK.engineR)} clutch={cl} ratchet={cl} pawl={1}
          ratchetLit={0} chainLit={f >= chain ? 0.9 : 0} crankLit={f >= crank ? 0.8 : 0} />
        <BootOnPedal kick={kick} />
        {pulse > 0.02 && pulse < 0.98 && (
          <mesh position={[cx * (1 - pulse), cy + KICK.clutchR + 0.04 + (KICK.engineR - KICK.clutchR - cy) * pulse, 0.7]} material={glow(TECH.cyan, 1)}>
            <sphereGeometry args={[0.12, 16, 12]} />
          </mesh>
        )}
        <Label3D at={[cx, cy + KICK.clutchR, 0.62]} offset={[-0.2, 0.8, 0.3]} text="clutch" start={clutch} px={58} color={TECH.white} />
        <Label3D at={[cx / 2, KICK.engineR + 0.1, 0.62]} offset={[0.3, 0.9, 0.3]} text="primary chain" start={chain} px={58} color={TECH.cyan} />
        <Label3D at={[0.3, -0.4, 0.6]} offset={[0.5, -0.8, 0.3]} text="crankshaft" start={crank} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Chain;
