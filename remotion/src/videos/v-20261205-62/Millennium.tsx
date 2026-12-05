// "{fact15} में तीन और: छत्तीसगढ़, झारखंड, उत्तराखंड। बचा बस एक।" The calendar flips on "तीन"; Chhattisgarh, Jharkhand and
// Uttarakhand paint in in the middle of India; the camera pulls back on "बचा" and a question mark pulses on the one blank
// state on "एक".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { F, G00, Question } from "./props";
import { useAt } from "../../flat/map";

const Blank: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()([79.0, 18.0]);
  return xy ? <Question x={xy[0]} y={xy[1]} k={k} r={50} /> : null;
};

const Millennium: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} id="y2000" names={G00} events={["cg", "jh", "uk"]} hit={"teen"} tagsOut="bacha"
    keys={[["start", F.mid], ["bacha", F.india]]} years={[["y2000", "teen"]]}>
    {(m) => <Blank k={m.pop(m.at("ek", 200), 10)} />}
  </FillBeat>
);
export default Millennium;
