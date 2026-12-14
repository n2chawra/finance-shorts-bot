// "और सबसे सूखे हफ़्तों में? मार्च से मई तक, बारी-बारी, दोनों को पक्का {fact6} क्यूसेक।" The fork below Farakka: the river and
// both arms run thin and the banks dry on "सूखे"; the month strip drops on "मार्च" and lights March to May; on "बारी-बारी" the
// streams take turns, India's arm swelling while Bangladesh's thins, then the other way, each turn lighting its month; both
// stream equal on "दोनों"; a guarantee stamp with the figure slams onto each arm on "पक्का" and both punch on "क्यूसेक".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ArmFlow, BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, IN_C, MapView, Months, OnMap, PADMA, River } from "./props";

type Params = { fig?: { floor?: string } };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const floor = (p.beat.params as Params).fig?.floor ?? "";
  const su = m.at("sukhe", 27), ma = m.at("march", 60), bb = m.at("bari", 96), dn = m.at("dono", 124), pk = m.at("pakka", 138), cu = m.at("cusec", 169);
  const thin = m.lerp([su, su + 18], [0, 1]);
  // the turns: a smooth swing between the arms from "bari" until "dono" (+1 India's turn, -1 Bangladesh's)
  const on = m.lerp([bb - 2, bb + 6], [0, 1]) * (1 - m.lerp([dn - 4, dn + 6], [0, 1]));
  const swing = Math.sin(((m.t - bb) / 14) * Math.PI) * on;
  const both = m.lerp([dn - 2, dn + 10], [0, 1]);
  const wIn = 8 + 22 * Math.max(0, swing) + 14 * both, wBd = 8 + 22 * Math.max(0, -swing) + 14 * both;
  const turnMonth = swing > 0.2 ? 2 + (Math.floor((m.t - bb) / 14) % 3) : swing < -0.2 ? 2 + (Math.floor((m.t - bb) / 14) % 3) : -1;
  return (
    <Stage p={p} bg="#2b3a48" vignette={0.3}>
      <View zoom={1.1 + 0.05 * m.lerp([bb - 4, bb + 20], [0, 1]) - 0.05 * m.lerp([pk - 4, pk + 20], [0, 1]) + m.wave(90, 0.006)} cx={560} cy={880}>
        <MapView frame={F.close} flagK={1}>
          <River via={GANGA} w={100} color="#b98b4b" t={m.t} flow={0} o={0.4 * thin} />
          <River via={GANGA} w={20 - 12 * thin} color={thin > 0.5 ? "#8fc3e6" : undefined} t={m.t} flow={1 - 0.5 * thin} />
          <River via={FEEDER} w={wIn} color={IN_C} t={m.t} />
          <River via={PADMA} w={wBd} color={BD_C} t={m.t} />
          <OnMap at={FARAKKA}>{(x, y) => <Alive x={x} y={y} hit={bb}><Barrage x={x} y={y} t={m.t} s={1.1} open={0.4 + 0.6 * on + 0.6 * both} /></Alive>}</OnMap>
          <ArmFlow from={[88.0, 24.62]} to={[88.27, 23.95]} k={m.pop(bb, 12) * Math.max(0.05, Math.max(0, swing), both)} width={30 + 40 * Math.max(Math.max(0, swing), both)} color={IN_C} hit={pk} />
          <ArmFlow from={[88.1, 24.64]} to={[88.85, 24.3]} k={m.pop(bb + 14, 12) * Math.max(0.05, Math.max(0, -swing), both)} width={30 + 40 * Math.max(Math.max(0, -swing), both)} color={BD_C} hit={pk} />
          <OnMap at={[88.3, 23.62]}>{(x, y) => <Stamp x={x - 150} y={y} text={floor} size={64} color={IN_C} k={m.pop(pk, 8)} hit={cu} rot={-6} />}</OnMap>
          <OnMap at={[89.05, 24.25]}>{(x, y) => <Stamp x={x} y={y + 150} text={floor} size={64} color={BD_C} k={m.pop(pk + 5, 8)} hit={cu + 3} rot={5} />}</OnMap>
        </MapView>
      </View>
      <Alive x={540} y={310} hit={bb}>
        <Months x={540} y={250} k={m.pop(ma - 4, 10)} lit={(i) => (i >= 2 ? m.lerp([ma + (i - 2) * 8, ma + (i - 2) * 8 + 8], [0, 1]) : 0)} hot={turnMonth >= 0 ? [turnMonth] : []} />
      </Alive>
    </Stage>
  );
};

export default Turn;
