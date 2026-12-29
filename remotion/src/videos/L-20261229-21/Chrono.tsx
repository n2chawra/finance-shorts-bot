// Chrono: a 1960s mission-control desk at night. The chronograph stands on the desk in a steel holder, dial toward us,
// its two buttons beside the crown; behind it the console's rows of lamps and round scopes. The chronograph moves from
// the beat's moments (acts.tsx: chronostart, chronostop, chronoreset, run, the parts by name): the top button starts
// and stops the long hand, the bottom one resets it. This place's own actions: flip (the watch turns round to show its
// works: the column wheel, the coupling lever and the heart cam over the running train), back (it turns to its dial
// again), scope (a trace sweeps across the round scopes), lamps (the console's lamps blink in a run), ask (a question
// mark), dial (the camera's watch tilts up off the holder toward us).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, NIGHT, q, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { Ask, bump, Ping, watchState } from "./acts";
import { Movement, P, STEELC, Watch } from "./watch";

const Y = 3.4;

const Chrono: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has, at } = b;
  const s = watchState(b, { coil: 0.8 });
  const flip = has("flip") ? k("flip", 30) * (1 - k("back", 30)) : 0;
  const top = Math.max(bump(b, "chronostart", 14), bump(b, "chronostop", 14));
  const bottom = bump(b, "chronoreset", 14);
  const scope = has("scope") ? Math.max(0, (f - at("scope")) / 40) : -1;
  const lamps = has("lamps") ? f - at("lamps") : -1;
  const ask = k("ask", 12), lift = k("dial", 20);
  const anchors: Record<string, Anchor> = {
    watch: { look: [0, Y, 0.4], dir: [0.12, 0.12, 1], d: 10 },
    buttons: { look: [3.4, Y, 0.3], dir: [0.6, 0.15, 1], d: 5.5 },
    hand: { look: [0, Y + 1.2, 0.4], dir: [-0.1, 0.1, 1], d: 6 },
    column: { look: [-P.column[0], Y + P.column[1], 1.3], dir: [0.15, 0.2, 1], d: 4.5 },
    heart: { look: [-P.chrono[0], Y + P.chrono[1], 1.4], dir: [-0.1, 0.25, 1], d: 4.5 },
    works: { look: [0, Y, 0.6], dir: [-0.12, 0.15, 1], d: 8 },
    desk: { look: [0, 3.6, -1.5], dir: [0.3, 0.3, 1], d: 17 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, Y, 0];
    return n === "buttons" ? [a[0] + 0.6, a[1] + 1.7, a[2] + 0.4] : [a[0] + 0.4, a[1] + 1.2, a[2] + 0.6];
  };
  const signP: V3 = [-7.2, 7.8, -4.1];
  return (
    <Shot p={p} b={b} anchors={anchors} seed="chrono" backdrop={NIGHT} bloom={1.2} fov={36}
      dust={{ c: [0, 3, 0], r0: 7, r1: 20, size: 0.05, color: "#c6dcff" }}>
      <Focus at={anchors.watch!.look} range={6} />
      <directionalLight position={[-6, 11, 10]} intensity={1.2} />
      <pointLight position={[2, 7, 7]} intensity={2.4} distance={24} color="#fff0dc" />
      <pointLight position={[-6, 3, 3]} intensity={1.1} distance={18} color="#8ff0c0" />
      {/* the desk and the console behind it */}
      <mesh position={[0, -0.3, 0]}><BevelGeometry args={[24, 0.6, 8]} /><Grain k="desk" c="#5b5f66" amp={30} /></mesh>
      <mesh position={[0, 2.6, -4.2]} rotation-x={-0.25} material={mat("white", "#46504a")}><BevelGeometry args={[22, 5.4, 1.2]} /></mesh>
      <mesh position={[0, 8.2, -6]}><BevelGeometry args={[30, 7, 0.3]} /><Grain k="cwall" c="#151a24" /></mesh>
      {Array.from({ length: 30 }, (_, i) => {
        const x = -9.5 + (i % 15) * 1.35, y = 3.7 - Math.floor(i / 15) * 1.0;
        const on = lamps >= 0 ? ((lamps / 3 - i) % 15 + 15) % 15 < 3 : (i * 7) % 5 === 0;
        return <mesh key={i} position={[x, y, -3.45 + 0.25 * (y - 2.6)]} material={on ? glow(i % 3 ? "#ffcf5a" : "#7dff9e", 0.95) : mat("glossy", "#20261f")}><circleGeometry args={[0.16, 14]} /></mesh>;
      })}
      {[-6.5, 6.5].map((x, i) => (
        <group key={i} position={[x, 1.6, -3.5]}>
          <mesh material={mat("glossy", "#0a140f")}><circleGeometry args={[1.0, 32]} /></mesh>
          <mesh material={mat("brushed", "#9aa1ad")}><ringGeometry args={[1.0, 1.12, 32]} /></mesh>
          {scope >= 0 && <mesh position={[-0.9 + 1.8 * (scope % 1), 0.25 * Math.sin(scope * 18 + i), 0.02]} material={glow("#7dff9e", 0.95)}><circleGeometry args={[0.08, 10]} /></mesh>}
          {Array.from({ length: 9 }, (_, j) => <mesh key={j} position={[-0.8 + j * 0.2, 0.25 * Math.sin(j * 1.1 + f * 0.05 + i), 0.01]} material={glow("#3fbf6a", 0.5)}><circleGeometry args={[0.035, 8]} /></mesh>)}
        </group>
      ))}
      {/* the steel holder */}
      <mesh position={[0, 0.2, 0]} material={mat("brushed", STEELC)}><cylinderGeometry args={[1.5, 1.8, 0.4, 36]} /></mesh>
      <mesh position={[0, Y - 3.3, -0.3]} material={mat("brushed", STEELC)}><BevelGeometry args={[0.6, 0.9, 0.5]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={[0, Y + 0.4 * lift, 0.6 * lift]} rotation-x={-0.25 * lift} rotation-y={Math.PI * flip}>
          <Watch s={s} push={[top, bottom]} strap={false} glass={1 - flip} />
          {flip > 0.02 && (
            <group rotation-y={Math.PI} position={[0, 0, -0.6]}>
              <Movement s={s} plate={false} />
            </group>
          )}
        </group>
      </Hit>
      {has("chronostart") && <Ping f={f} start={at("chronostart")} at={[3.2, Y + 1.95, 0.5]} r={0.5} />}
      {has("chronostop") && <Ping f={f} start={at("chronostop")} at={[3.2, Y + 1.95, 0.5]} r={0.5} color={TECH.pink} />}
      {has("chronoreset") && <Ping f={f} start={at("chronoreset")} at={[3.2, Y - 1.95, 0.5]} r={0.5} color={TECH.cyan} />}
      <Ask k={ask} at={[4.4, Y + 3.2, 1]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={5.2} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Chrono;
