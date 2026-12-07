import React, { useEffect, useState } from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/baloo-2/latin-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/baloo-2/latin-ext-700.css";
import "@fontsource/baloo-2/latin-ext-800.css";
import "@fontsource/onest/latin-500.css";
import "@fontsource/onest/latin-700.css";
import "@fontsource/onest/latin-800.css";
import "@fontsource/onest/latin-ext-500.css";
import "@fontsource/onest/latin-ext-700.css";
import "@fontsource/onest/latin-ext-800.css";
import { FPS, H, W } from "./theme";
import { Video, type VideoProps } from "./Video";
import { VIDEOS, estimateStarts } from "./videos";
import { ModelTest } from "./ModelTest";

// Every Czech letter (with caps) so the font subsets that carry them are fetched before the first frame.
const SAMPLE = "Aa Áá Čč Ďď Éé Ěě Íí Ňň Óó Řř Šš Ťť Úú Ůů Ýý Žž „“ – × ✓ 0123456789 Objev svět, kde učení baví";

const calc = async ({ props }: { props: VideoProps }) => {
  const spec = VIDEOS[props.id];
  let { starts, total } = estimateStarts(spec);
  try {
    const r = await fetch(staticFile(`${props.id}.json`));
    if (r.ok) {
      const j = (await r.json()) as { starts?: number[]; total?: number };
      if (Array.isArray(j.starts) && j.starts.length === spec.beats.length && typeof j.total === "number" && j.starts.every((x, i) => Number.isFinite(x) && (i === 0 || x > j.starts![i - 1]))) {
        starts = j.starts;
        total = j.total;
      } else {
        console.warn(`public/${props.id}.json does not match ${spec.beats.length} beats, using estimated timing.`);
      }
    }
  } catch {
    /* no timing file yet: estimated timing */
  }
  let voice = false;
  try {
    const r = await fetch(staticFile(`${props.id}.mp3`), { method: "HEAD" });
    voice = r.ok && (r.headers.get("content-type") ?? "").startsWith("audio");
  } catch {
    /* no voice file yet: silent preview */
  }
  return { durationInFrames: Math.max(1, Math.round(total * FPS)), props: { ...props, starts, total, voice } };
};

export const Root: React.FC = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(["700 80px 'Baloo 2'", "800 80px 'Baloo 2'", "500 40px Onest", "700 40px Onest", "800 40px Onest"].map((f) => document.fonts.load(f, SAMPLE)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return (
    <>
      <Composition id="modely-test" component={ModelTest} durationInFrames={150} fps={FPS} width={1920} height={1080} defaultProps={{ mood: "cheer" as const, amp: -1 }} />
      {Object.values(VIDEOS).map((v) => {
        const est = estimateStarts(v);
        return (
          <Composition
            key={v.id}
            id={v.id}
            component={Video}
            durationInFrames={Math.round(est.total * FPS)}
            fps={FPS}
            width={W}
            height={H}
            defaultProps={{ id: v.id, starts: est.starts, total: est.total, voice: false }}
            calculateMetadata={calc}
          />
        );
      })}
    </>
  );
};
