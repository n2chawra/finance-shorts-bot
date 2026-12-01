// Payoff: "A newer cable there, Google's Dunant, packs {fact6} fibre pairs and carries {fact5} terabits a second."
// A modern cable's cut end in a dark studio (medium). "newer": it slides in; "Google's": Google's logo above it;
// "Dunant": its name writes on; "packs": the outer layers slide back; "pairs" (close): the pairs light one by one, the
// count on a tag; "carries": light pours out of every fibre; "terabits" (wide): the speed plate counts up beside the
// old cable's plate; "second": both plates side by side.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Camera3D, direct, FibreBundle, FigLabel3D, Label3D, Stage3D, TECH } from "../../three/index";
import { DARK_BACK, k01, SourcePill } from "./props";

type Params = { fig?: { pairs?: string; tbps?: string; old?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const newer = m.at("newer", 2);
  const google = m.at("google's", 14);
  const dunant = m.at("dunant", 22);
  const packs = m.at("packs", 32);
  const pairs = m.at("pairs", 50);
  const carries = m.at("carries", 62);
  const tb = m.at("terabits", 90);
  const end = Math.max(m.end, tb + 30);
  const slideIn = k01(f, newer, 14);
  const pairLit = k01(f, pairs - 10, 16) * 12;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.9, 0], dir: [0.7, 0.25, 0.67], from: 6.0, to: 5.4, dur: Math.max(10, pairs), fov: 40 },
    { at: pairs, move: "push", look: [0.6, 0, 0], dir: [0.9, 0.2, 0.39], to: 3.0, dur: Math.max(10, tb - pairs) },
    { at: tb, move: "pullback", look: [0.2, 1.6, 0], dir: [0.75, 0.2, 0.63], to: 7.2, dur: 14 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DARK_BACK} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={6} fog={{ color: "#05070f", near: 9, far: 26 }}
        overlay={f >= google ? (
          <div>
            <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: Math.min(1, (f - google) / 6) * (1 - k01(f, pairs, 8)) }}>
              <g transform="translate(560, 330)"><Photo name="google" s={130} t={f / 30} /></g>
            </svg>
            {f >= pairs && <SourcePill text="Data: Google Cloud blog · Feb 2021" top={1150} />}
            {f >= tb + 6 && <SourcePill text="Data: IEEE Milestone · Dec 1988" top={1235} />}
          </div>
        ) : null}>
        <Camera3D keys={keys} seed="v120122-payoff" />
        <group position={[-3 + 3 * slideIn, 1.2, 0]}>
          <FibreBundle open={k01(f, packs, 14)} lit={(i) => (i < pairLit ? (f >= carries ? 1 : 0.7) : 0)} />
        </group>
        <Label3D at={[-1.5, 2.2, 0]} offset={[-0.2, 0.7, 0.3]} text="Dunant" start={dunant} end={pairs} px={62} color={TECH.white} align="center" />
        {f >= pairs && <FigLabel3D fig={fig.pairs ?? ""} caption="fibre pairs" at={[-0.4, 2.8, 0.6]} start={pairs + 2} count={12} px={100} end={tb} />}
        {f >= tb && <FigLabel3D fig={fig.tbps ?? ""} caption="terabits a second" at={[0.6, 3.1, 0.4]} start={tb + 2} count={Math.max(12, end - tb - 20)} px={110} />}
        {f >= tb + 6 && <FigLabel3D fig={fig.old ?? ""} caption="megabits a second per repeater, TAT-Eight" at={[0.6, 0.35, 0.6]} start={tb + 8} count={0} px={70} />}
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
