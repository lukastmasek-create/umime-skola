import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender } from "remotion";
import "@fontsource/fredoka/latin-500.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "@fontsource/fredoka/latin-ext-500.css";
import "@fontsource/fredoka/latin-ext-600.css";
import "@fontsource/fredoka/latin-ext-700.css";
import { Vanoce } from "./Video";
import { FPS, TOTAL } from "./theme";

const SAMPLE = "Pozor! S Vánocemi do hry přichází spousta odměn. Adventní kalendář 24 okének Štědrý den skřítek Město +25 % Učíme PRO ✓";

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 60px Fredoka`, SAMPLE)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <Composition id="Vanoce" component={Vanoce} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />;
};
