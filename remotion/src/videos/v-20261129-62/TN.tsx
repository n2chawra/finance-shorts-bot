// TN: "{fact3} में मद्रास स्टेट बना तमिलनाडु।" The camera glides south and the year board drops on "में", the old name pops on
// "मद्रास", pulses on "स्टेट", is struck on "बना", and Tamil Nadu paints in with its new name on "तमिलनाडु।".
import { FRAMES, renameBeat } from "./props";
export default renameBeat("tn", FRAMES.up, ["up"], "madras", "tn");
