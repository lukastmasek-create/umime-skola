import { Composition } from "remotion";
import { TeacherPromo, TOTAL } from "./Promo";
export const Root = () => (
  <Composition id="TeacherPromo" component={TeacherPromo} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
);
