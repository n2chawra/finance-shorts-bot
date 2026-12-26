// Bead: "Tin glows that light as plasma, but each drop is about {fact1} microns, thinner than a hair."
// A black measuring stage (medium): a glass plate with a scale bar etched along it, one silver tin drop over it.
// "glows": the drop flares into violet-white tin plasma. "plasma": the glow fades to specks and a fresh silver drop
// forms in its place. "drop" (close on the drop): a dimension callout pops across it with the figure. "thinner"
// (medium): a human hair slides in beside the drop, about three times wider than it (true relative size). "hair": the
// hair's label and its own bracket write on.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BevelGeometry, Bracket3D, Camera3D, Focus, glow, Label3D, mat, Motes, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { TinDrop } from "../../three/EuvSource";
import { camKeys, IllTag, k01, Punch } from "./props";

type Params = { fig?: { size?: string } };

/** The drop (radius R) and the hair (radius HR, about 70 microns across against the drop's 25: true relative size). */
const R = 0.125;
const HR = 0.35;
const DPOS: V3 = [-0.3, 0.06, 0];
const HX = DPOS[0] + R + 0.09 + HR;
const PLATE_Y = -0.36;

const B: Record<string, CamAnchor> = {
  // stands back far enough that the whole hair's width is in the frame beside the drop
  compare: { look: [0.12, 0.2, 0], dir: [0.08, 0.12, 1], d: 4.1 },
  drop: { look: DPOS, dir: [0.1, 0.12, 1], d: 2.3 },
};

/** A human hair standing up from the plate: a dark keratin shaft with the overlapping cuticle scales round it. */
const Hair: React.FC<{ x: number }> = ({ x }) => {
  const shaft = mat("clay", "#4a3324", { roughness: 0.55 });
  const scale = mat("clay", "#5a3f2c", { roughness: 0.5 });
  const H = 3.4;
  return (
    <group position={[x, PLATE_Y + H / 2, 0]}>
      <mesh material={shaft} castShadow><cylinderGeometry args={[HR, HR, H, 48]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[0, -H / 2 + 0.12 + i * 0.21, 0]} rotation-x={0.12 * Math.sin(i * 1.7)} material={scale}>
          <cylinderGeometry args={[HR + 0.012, HR + 0.004, 0.06, 48, 1, true]} />
        </mesh>
      ))}
    </group>
  );
};

const Bead: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const glows = m.at("glows", 19);
  const plasma = m.at("plasma", 54);
  const drop = m.at("drop", 80);
  const thinner = m.at("thinner", 133);
  const hair = m.at("hair", 159);
  // the first drop bursts into plasma on "glows" and fades on "plasma"; a fresh drop forms there
  const burst = f < glows ? 0 : 1.15 + 0.85 * k01(f, glows, 14, Easing.out(Easing.cubic)) + k01(f, plasma, 16);
  const fresh = k01(f, plasma + 6, 14, Easing.out(Easing.back(1.6)));
  const hx = HX + 2.4 * (1 - k01(f, thinner, 16, Easing.out(Easing.back(1.2))));
  const bob = 0.006 * Math.sin(f * 0.11);
  const at: V3 = [DPOS[0], DPOS[1] + bob, 0];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={{ y: PLATE_Y - 0.06, reflect: true }} bloom={0.6} dof={0.4} blur={0.5} light={0.9} threshold={0.95}
        overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
        <directionalLight position={[3, 6, 5]} intensity={2.0} color="#eef2ff" castShadow />
        <pointLight position={[-1.4, 0.9, 1.4]} intensity={6} distance={6} color="#9fb6ff" />
        <pointLight position={[1.6, 0.6, 1.2]} intensity={4} distance={6} color="#ffd9b0" />
        <hemisphereLight args={["#5d6c96", "#121316", 0.5]} />
        <Motes f={f} spec={{ c: [0, 0.5, -1.5], r0: 2, r1: 6, size: 0.04, n: 50, color: "#8fa8ff" }} />
        <Camera3D keys={camKeys(p, B)} seed="v2621-bead" drift={0.006} />
        <Focus at={f < thinner ? DPOS : [0.05, 0.1, 0]} range={1.4} />
        {/* the measuring plate with its etched scale bar (fine marks only: no numbers) */}
        <mesh position={[0, PLATE_Y - 0.03, 0]} material={mat("glossy", "#0b0e16")} receiveShadow><BevelGeometry args={[3.6, 0.06, 1.6]} radius={0.02} /></mesh>
        <mesh position={[0, PLATE_Y + 0.003, 0.45]} material={glow(TECH.white, 0.55)}><boxGeometry args={[2.0, 0.006, 0.02]} /></mesh>
        {Array.from({ length: 21 }, (_, i) => (
          <mesh key={i} position={[-1 + i * 0.1, PLATE_Y + 0.004, 0.45 - (i % 5 === 0 ? 0.05 : 0.03)]} material={glow(TECH.white, 0.5)}>
            <boxGeometry args={[0.008, 0.006, i % 5 === 0 ? 0.1 : 0.06]} />
          </mesh>
        ))}
        <Punch f={f} hit={[drop]} at={at} amt={0.12}>
        {/* the plasma flare drawn at half the drop's size: a bright bead with a glow, not a sun filling the frame */}
        {burst > 0 && burst < 2.99 && <TinDrop state={burst} size={R * 0.5} at={at} f={f} seed="v2621-bead0" />}
        {(f < glows || fresh > 0.01) && (
          <group position={at} scale={f < glows ? 1 : Math.max(0.001, fresh)}>
            <TinDrop state={0} size={R} f={f} seed="v2621-bead1" light={false} />
          </group>
        )}
        </Punch>
        <Label3D at={[DPOS[0], DPOS[1] + R * 0.6, R * 0.6]} offset={[-0.28, 0.48, 0.2]} text="TIN PLASMA" start={glows + 2} end={plasma + 10} px={58} color="#d8c2ff" />
        {fig.size && f >= drop && (
          <Bracket3D from={[DPOS[0] - R, DPOS[1] + R + 0.05, R]} to={[DPOS[0] + R, DPOS[1] + R + 0.05, R]} side={[0, -1, 0]} fig={fig.size} caption="microns" start={drop} px={84} color={TECH.amber} />
        )}
        <Label3D at={[DPOS[0], DPOS[1] - R, R * 0.5]} offset={[-0.12, -0.3, 0.2]} text="ONE TIN DROP" start={drop + 8} px={50} color={TECH.white} />
        {f >= thinner && <Punch f={f} hit={[hair]} at={[HX, 0.3, 0]} amt={0.04}><Hair x={hx} /></Punch>}
        {f >= hair && <Bracket3D from={[HX - HR, 0.55, HR]} to={[HX + HR, 0.55, HR]} side={[0, -1, 0]} start={hair} color={TECH.white} />}
        <Label3D at={[HX, 0.95, HR]} offset={[0, 0.02, 0.2]} text="A HUMAN HAIR" start={hair} px={54} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Bead;
