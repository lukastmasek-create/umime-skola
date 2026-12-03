import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import "@fontsource/fredoka/latin-500.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/fredoka/latin-ext-500.css";
import "@fontsource/fredoka/latin-ext-600.css";
import "@fontsource/fredoka/latin-ext-700.css";
import { Gamifikace } from "./Video";
import { FPS, TOTAL } from "./theme";

const SAMPLE = "Počkej. Proč tě hra drží u obrazovky hodiny? Není to tím, že jsi líný. Vůbec ne! Střední efekt úrovně série Zkus to ✓ Učíme";

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 60px Fredoka`, SAMPLE)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <Composition id="Gamifikace" component={Gamifikace} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />;
};
