// Slow: "and the strip is too slow: the cable would burn first."
// Back in the hallway panel, the cut breaker square on, its load cable running down out of it. "strip": the surge
// arrives up the cable and floods the breaker's copper path; the strip only stirs. "slow": a clock pops up in the
// corner beside the breaker, its hand crawling, the strip faintly orange and nowhere near the trip bar. "cable": below
// the breaker the cable's jacket starts to smoke. "burn": the camera moves down to it as small flames lick along the
// jacket and climb toward the panel, while the strip above has barely moved.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { WallClock } from "../../three/HomeWiring";
import { anchors, Breaker, camKeys, HallStage, IllTag, k01, LoadCable, mcbPoint, PathBead } from "./props";

const Slow: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const strip = m.at("strip", 3);
  const slow = m.at("slow", 20);
  const cable = m.at("cable", 45);
  const burn = m.at("burn", 62);
  const A = anchors();
  const clockK = k01(f, slow - 2, 8);
  const bend = 0.04 + 0.1 * k01(f, strip, 70, (t) => t);
  return (
    <HallStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-slow" />
      <Focus at={f < cable ? (f < strip ? A.inside!.look : mcbPoint("strip")) : A.cable!.look} range={f < cable ? 1.6 : 3.2} />
      <Breaker f={f} open={1} lever={1} bend={bend} heat={0.2 + 0.25 * k01(f, strip, 60)} current={0.9} hotPath={0} coilDim={0.3} stripLit={0.4 * k01(f, slow, 8)} hit={[strip, burn]} />
      <PathBead u={k01(f, strip - 8, 16, (t) => t)} from={1} to={0.5} size={0.1} />
      {/* the cable below the panel: the surge's glow fades, then its jacket chars black and smokes, small flames on "burn" */}
      <LoadCable flood={0.5 * (1 - k01(f, strip + 6, 14))} char={k01(f, cable - 2, Math.max(10, burn - cable + 14), (t) => t)} smoke={k01(f, cable - 2, 10)} smokeSize={0.3}
        flame={0.6 * k01(f, burn, 20, (t) => t)} burnAt={[0.05, 0.22]} f={f} seed="slow" hit={[cable]} />
      {clockK > 0.02 && (
        <group position={[-1.25, 1.0, 0.5]} scale={0.25 + 0.75 * clockK}>
          <WallClock r={0.42} minute={0.05 * k01(f, slow, 60, (t) => t)} hour={2.0} second={((f - slow) / 30) * 0.4} />
        </group>
      )}
      <Label3D at={mcbPoint("stripTip", { bend })} offset={[0.5, 0.2, 0.1]} text="STRIP: TOO SLOW" start={slow + 4} px={54} color={TECH.amber} dot={0.012} />
      <Label3D at={[-0.9, -4.3, 0.3]} offset={[0.9, -0.45, 0.1]} text="CABLE BURNS" start={burn + 2} px={54} color="#ff6b5e" dot={0.012} />
    </HallStage>
  );
};
export default Slow;
