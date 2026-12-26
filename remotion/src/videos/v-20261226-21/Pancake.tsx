// Pancake: "a pancake of molten metal, still flying at {fact2} metres a second, into a far stronger laser."
// From the droplet generator's nozzle to the crossing point (medium). "pancake": the flat disc from the last beat drops
// away past the crossing point while the next round drops leave the nozzle. "molten" (close on the tip): the nozzle's
// heater bands and tip glow orange-hot, a drop swelling and pinching off. "flying" (wide on the stream): the drops
// speed up and streak down the line. "metres": the speed readout on the generator counts up to the figure. "stronger":
// further down the line the thick main beam comes up to the crossing point and waits there under a "?".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, Label3D, TECH } from "../../three/index";
import { euvPoint, LASER_PATH, LaserPulse, TinDrop } from "../../three/EuvSource";
import { A, addV, camKeys, DDIR, IllTag, k01, onLine, SourceStage } from "./props";

type Params = { fig?: { speed?: string } };

/** Hook + squash frames: the flat disc carries on on that clock. */
const BEFORE = 119 + 106;

const Pancake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const pancake = m.at("pancake", 6);
  const molten = m.at("molten", 24);
  const flying = m.at("flying", 61);
  const metres = m.at("metres", 88);
  const stronger = m.at("stronger", 134);
  const F = f + BEFORE;
  // the disc: on the line where the squash left it, then falling away fast past the crossing point
  const away = Math.max(0, f - pancake);
  const disc = addV(onLine(0.0008 * (F - 70)), DDIR, 0.0009 * away * away);
  const speed = 0.012 + 0.02 * k01(f, flying, 14);
  const streak = 0.35 + 0.55 * k01(f, flying, 14);
  const nozzleGlow = 0.25 + 0.75 * k01(f, molten, 10);
  // a drop swelling on the tip and pinching off (on "molten"), then flying with the others
  const swell = k01(f, molten, 16);
  const off = Math.max(0, f - molten - 16);
  const tipDrop = addV(euvPoint("nozzle"), DDIR, 0.03 + 0.004 * off * (1 + off * 0.05));
  return (
    <SourceStage f={f} stream={{ speed, streak, clear: 0, k: 1 }}
      hit={[molten, metres]} vessel={{ nozzleGlow, mirrorLit: 0.12 }}
      overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2621-pancake" drift={0.006} />
      <Focus at={f < flying ? euvPoint("nozzle") : A.stream!.look} range={f < flying ? 1.2 : 4} />
      {away < 60 && <TinDrop state={1} size={0.05} at={disc} face={1.15} f={F} seed="v2621-a" light={false} />}
      {f >= molten && off < 70 && <TinDrop state={0} size={0.022 * (0.4 + 0.6 * swell)} at={tipDrop} f={F} seed="v2621-tip" light={false} />}
      <Label3D at={euvPoint("nozzle")} offset={[-0.12, 0.32, 0.25]} text="MOLTEN TIN" sub="droplet generator" start={molten + 4} end={flying + 30} px={56} color={TECH.amber} />
      {fig.speed && <FigLabel3D fig={fig.speed} caption="metres a second" at={addV(euvPoint("generator"), [0.15, 0.55, 0.3])} start={metres - 2} count={18} px={96} color={TECH.amber} />}
      <LaserPulse from={LASER_PATH.from} to={[0, 0, 0]} k={0.92 * k01(f, stronger, 14)} power={1} f={F} />
      <Label3D at={[0, -0.3, 0]} offset={[0.3, -0.25, 0.3]} text="?" sub="a far stronger laser" start={stronger + 8} px={70} color={TECH.amber} />
    </SourceStage>
  );
};
export default Pancake;
