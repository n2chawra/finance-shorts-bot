// Share: "Anyone who's heard a sonic boom has heard the same kind of wave this bomber sat on."
// A suburban street under a clear sky, seen low from the lawn: a kid in the front yard, the house behind him, the
// white bomber far up in the sky crossing from right to left, its shock cone trailing behind it. "Anyone": the kid
// stops and looks up; "heard": the cone's pale edge sweeps down the sky toward the street; "boom" (close on the kid
// and the windows behind him): the edge reaches the ground, the house and the street jolt and the kid flinches;
// "wave": the cone glows amber from the ground up to the jet; "bomber" (a cut with a flash, wide on the sky): up at the
// bomber, tips down, sitting on the same glowing wave.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, PersonRig, Stage3D, Suburb, Valkyrie, type CamAnchor, type WordCam } from "../../three/index";
import { glideKeys, IllTag, k01, pulse } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const anyone = m.at("friend", 2);
  const heard = m.at("heard", 14);
  const boom = m.at("boom", 30);
  const wave = m.at("wave", 44);
  const bomber = m.at("bomber", 60);
  // the jet: high, behind the street, flying toward -x (nose -x), its cone opening back toward +x
  const alt = 24, pz = -46;
  const px = 14 - 0.18 * f;
  const half = 0.34; // the cone's half angle, about Mach 3
  const reach = k01(f, heard - 6, Math.max(14, boom - heard + 8)); // how far the cone has swept down (0..1)
  const L = 20 + 70 * reach;
  const jolt = f >= boom ? Math.exp(-(f - boom) / 7) : 0;
  const shake = 0.05 * jolt * Math.sin((f - boom) * 2.6);
  const look = k01(f, anyone, 10) * (1 - 0.6 * jolt);
  const hop = 0.12 * jolt * Math.abs(Math.sin((f - boom) * 0.9));
  const amber = k01(f, wave, 10);
  const anchors: Record<string, CamAnchor> = {
    // low on the lawn: the kid big in front, the house behind him, the sky and the jet above the roof
    yard: { look: [0.3, 3.0, 4], dir: [0.05, -0.12, 1], d: 11 },
    window: { look: [0.5, 1.8, 9.5], dir: [0.1, -0.05, 1], d: 10 },
    sky: { look: [px + 4, alt - 1, pz], dir: [0.12, -0.5, 1], d: 9 },
  };
  // the last move, from the yard up to the jet, is a cut on "bomber" with a flash, not a 60-unit swing
  const own = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const cams = { ...p, beat: { ...p.beat, params: { ...p.beat.params, camera: own.map((c) => (c.at === "bomber" ? { ...c, move: "cut" as const } : c)) } } } as SceneProps;
  const coneM = { color: amber > 0.05 ? "#ffb340" : "#cfe9ff", emissive: amber > 0.05 ? "#ffb340" : "#cfe9ff" };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#123a7a", bottom: "#8db6e2", glow: "rgba(255,240,210,0.08)" }} floor={false} bloom={0.55} dof={0.03} blur={0.8} light={1} threshold={0.95} fog={{ color: "#a9c4e2", near: 80, far: 320 }} overlay={<><IllTag /><div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.45 * Math.max(0, 1 - Math.abs(f - bomber) / 4)})` }} /></>}>
        <directionalLight position={[8, 16, 10]} intensity={2.3} color="#fff3e0" castShadow />
        <hemisphereLight args={["#a9c6ee", "#5d7a3d", 0.7]} />
        <group rotation-z={shake} position={[0, Math.abs(shake) * 2, 0]}><Suburb seed="xb70-yard" n={3} /></group>
        <group position={[0.7, hop, 11]} rotation-y={0.15} rotation-x={-0.12 * look + 0.06 * jolt}>
          <PersonRig scale={1.0} turn={0.5 * look} shirt="#c0392b" trousers="#2a3550" />
        </group>
        {/* the bomber and its cone: apex at the nose, opening back, its lower edge sweeping down to the street */}
        <group position={[px, alt, pz]} rotation-y={Math.PI}>
          <group scale={0.9}><Valkyrie f={f} droop={1} burn={0.9} trail={0.8} hit={[boom, bomber]} /></group>
          <mesh position={[-L / 2 + 6, 0, 0]} rotation-z={-Math.PI / 2}>
            <coneGeometry args={[L * Math.tan(half), L, 48, 1, true]} />
            <meshStandardMaterial {...coneM} emissiveIntensity={0.5 + 0.9 * amber + 0.8 * pulse(f, boom, 8)} transparent opacity={0.2 + 0.15 * amber + 0.2 * pulse(f, boom, 8)} side={2} depthWrite={false} />
          </mesh>
        </group>
        <Camera3D keys={glideKeys(cams, m.at, anchors, m.end, 30, 60)} seed="v0121-share" />
        <Focus at={f < bomber ? anchors.window!.look : anchors.sky!.look} range={30} />
      </Stage3D>
    </Freeze>
  );
};
export default Share;
