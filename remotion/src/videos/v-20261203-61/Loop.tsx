// Loop: "आपके स्टेट का नृत्य कौन-सा है? शुरुआत फिर तमिलनाडु से।" The camera pulls back to all of India on "आपके", seven states lit
// with their stages; question pins pulse on the unlit states on "कौन-सा"; on "शुरुआत" the others dim and the camera glides
// to Tamil Nadu, where the dancer strikes her opening pose on "तमिलनाडु", as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, COL, DanceStage, F, KL, MapWith, QPin, SIX, TN, type DanceKind, lerpF, zoomF } from "./props";

const KINDS: DanceKind[] = ["bharat", "kathak", "odissi", "manipuri", "sattriya", "kuchipudi"];
const UNLIT = ["Rajasthan", "Madhya Pradesh", "Maharashtra", "Gujarat", "Bihar", "Karnataka", "Punjab"];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapke", 2), ks = m.at("kaunsa", 18), sh = m.at("shuruat", 34), tn = m.at("tamil2", 48);
  const f0 = lerpF(zoomF(F.kl, 1.0, 0.9, 0.4), F.all, m.lerp([ap, ap + 20], [0, 1]));
  const f = lerpF(f0, F.tn, m.lerp([sh - 4, tn + 6], [0, 1]));
  const dimOthers = m.lerp([sh, sh + 14], [0, 1]);
  const done = SIX.filter((s) => s !== TN);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={dimOthers > 0.6 ? [] : [...done, KL]} cur={{ [TN]: { fill: COL[TN]!, lift: 0.35 } }}>
          {dimOthers < 0.6 ? SIX.map((s, i) => (s === TN ? null : (
            <AtState key={s} state={s}>{(x, y) => <DanceStage x={x} y={y + 30} k={1 - dimOthers} s={0.42} name="" kind={KINDS[i]!} t={m.t + i * 7} sign={false} lights={0.9} />}</AtState>
          ))) : null}
          {dimOthers < 0.6 ? <AtState state={KL}>{(x, y) => <DanceStage x={x} y={y + 30} k={1 - dimOthers} s={0.42} name="" kind="kathakali" t={m.t} sign={false} lights={0.9} />}</AtState> : null}
          {UNLIT.map((s, i) => (
            <AtState key={s} state={s}>{(x, y) => <QPin x={x} y={y} k={m.pop(ks + i * 3, 10) * (1 - m.lerp([sh - 6, sh], [0, 1]))} pulse={m.pulse(ks + 12 + i * 3, 8)} />}</AtState>
          ))}
          <AtState state={TN}>{(x, y) => {
            const pull = 1 - m.lerp([sh - 4, tn + 6], [0, 1]);
            return <DanceStage x={x} y={y + 60 - 30 * pull} k={1} s={0.42 + 0.88 * (1 - pull)} name="भरतनाट्यम" kind="bharat" t={m.t} sign={pull < 0.5} signDy={-20 + 140 * pull}
              pose={m.lerp([tn, tn + 12], [1, 0.3])} lights={0.6} />;
          }}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Loop;
