import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/nunito/latin-ext-600.css";
import "@fontsource/nunito/latin-ext-700.css";
import "@fontsource/nunito/latin-ext-800.css";
import { Gamifikace } from "./Video";
import { FPS, TOTAL } from "./theme";

const SAMPLE = "Počkej. Proč tě hra drží u obrazovky hodiny? Není to tím, že jsi líný. Vůbec ne! Střední efekt úrovně série Zkus to ✓ Učíme";

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Nunito`, SAMPLE)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <Composition id="Gamifikace" component={Gamifikace} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />;
};
