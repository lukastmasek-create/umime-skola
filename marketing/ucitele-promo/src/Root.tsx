import { Composition } from "remotion";
import { Part1, Part2, TOTAL1, TOTAL2 } from "./Promo";
import { Courses, V3_TOTAL } from "./v3";
import { Price, V4_TOTAL } from "./v4";
export const Root = () => (
  <>
    <Composition id="Part1" component={Part1} durationInFrames={TOTAL1} fps={30} width={1080} height={1920} />
    <Composition id="Part2" component={Part2} durationInFrames={TOTAL2} fps={30} width={1080} height={1920} />
    <Composition id="Courses" component={Courses} durationInFrames={V3_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Price" component={Price} durationInFrames={V4_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
