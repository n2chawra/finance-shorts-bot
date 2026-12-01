// UK: "{fact6} में उत्तरांचल बना उत्तराखंड।" The camera rises north to the mountains and the year board drops on "में", the old
// name pops on "उत्तरांचल", is struck on "बना", and Uttarakhand paints in with its new name on "उत्तराखंड।".
import { FRAMES, renameBeat } from "./props";
export default renameBeat("uk", FRAMES.ka, ["up", "tn", "ka"], "uttaranchal", "uk");
