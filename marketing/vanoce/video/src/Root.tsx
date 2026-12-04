import React, { useEffect, useState } from "react";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/nunito/latin-900.css";
import "@fontsource/nunito/latin-ext-800.css";
import "@fontsource/nunito/latin-ext-900.css";
import { Composition, continueRender, delayRender } from "remotion";
import { Vanoce } from "./Video";
import { FPS, TOTAL } from "./theme";

const SAMPLE = "Pozor! S Vánocemi do hry přichází spousta odměn. Adventní kalendář 24 okének Štědrý den skřítek Město +25 % Učíme PRO ✓";

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([800, 900].map((w) => document.fonts.load(`${w} 60px Nunito`, SAMPLE)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <Composition id="Vanoce" component={Vanoce} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />;
};
