// Game: "So who sets where the arm waits, and how hard it pushes? The game. A pistol: out of the way. A bowstring:
// tighter the further you draw." A living room: the DualSense held up before a big TV (medium), its right grip
// see-through. "sets": the arm starts to move; "waits": it parks; "hard": it nudges the trigger back; "pushes": the
// motor lights; "game": the TV brightens; "pistol" (close on the grip): orange screen, the arm swings away and the
// trigger runs all the way in on "way"; "bowstring" (close, from the side): green, the arm creeps in on "tighter" and
// the trigger slows and stops on "draw".
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DualSensePad, Focus, GameScreen, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, padUnit, PAD_Y } from "./props";

const Game: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sets = m.at("sets", 6);
  const waits = m.at("waits", 20);
  const hard = m.at("hard", 32);
  const pushes = m.at("pushes", 40);
  const game = m.at("game", 55);
  const pistol = m.at("pistol", 70);
  const way = m.at("way", 85);
  const bow = m.at("bowstring", 105);
  const tighter = m.at("tighter", 115);
  const draw = m.at("draw", 140);
  let block = 0.45 + 0.15 * k01(f, sets, 10) + 0.3 * k01(f, waits, 14);
  let pull = 0.3 - 0.25 * k01(f, hard, 10);
  if (f >= pistol) { block = 0.9 - 0.9 * k01(f, pistol, 10); pull = 0.05 + 1.0 * k01(f, way, 14); }
  if (f >= bow) { block = 0.45 * k01(f, tighter, Math.max(8, draw - tighter)); pull = 1.0 - 0.95 * k01(f, bow, 8) + 0.6 * k01(f, tighter, Math.max(8, draw - tighter)); }
  const tint = f >= bow ? "#2f9a52" : f >= pistol ? "#d0742a" : "#2a4a7a";
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-game" />
        <Focus at={padUnit("tail", block, pull)} range={2.5} />
        <pointLight position={[-0.3, 3.4, -2.6]} intensity={6} distance={8} color={tint} />
        <GameScreen position={[-0.6, 3.3, -3.6]} scale={1.9} on={0.3 + 0.7 * k01(f, game, 10)} tint={tint} />
        <DualSensePad position={[0, PAD_Y, 0]} rotation-x={-0.25} f={f} hit={[game, way, draw]} ghost={1} rFinger rPull={pull} rBlock={block}
          rMotorLit={f >= pushes && f < pistol ? 0.5 : 0} rArmLit={0.5} rContact={f >= draw ? 0.7 : 0} />
        <Label3D at={[-0.6, 4.3, -3.5]} offset={[0, 0.2, 0]} text="pistol: light" start={pistol + 2} end={bow} px={64} color="#ffb070" align="center" />
        <Label3D at={[-0.6, 4.3, -3.5]} offset={[0, 0.2, 0]} text="bowstring: tighter" start={bow + 2} px={64} color="#8dffa8" align="center" />
        <Label3D at={padUnit("arm", block)} offset={[0.1, 0.5, 0.4]} text="arm waits here" start={waits + 4} end={pistol} px={54} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Game;
