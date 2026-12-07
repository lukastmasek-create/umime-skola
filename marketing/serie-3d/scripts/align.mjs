// Aligns the beats of one video to its ElevenLabs voice track.
//   1. put the voice at public/<id>.mp3
//   2. npm run align -- <id>
// Beat boundaries are the (beats-1) longest silences in the audio, which is why every beat line in
// skripty/<id>.txt starts with [short pause]. If too few silences are found, the beats are split by text length.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const id = process.argv[2];
if (!id) {
  console.error("usage: npm run align -- <video-id>");
  process.exit(1);
}
const audio = join(root, "public", `${id}.mp3`);
const script = join(root, "skripty", `${id}.txt`);
for (const f of [audio, script]) {
  if (!existsSync(f)) {
    console.error(`missing ${f}`);
    process.exit(1);
  }
}

const lines = readFileSync(script, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
const n = lines.length;
const weight = lines.map((l) => l.replace(/\[[^\]]*\]/g, "").trim().length);

const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", audio], { encoding: "utf8" });
const duration = Number.parseFloat(probe.stdout);
if (!Number.isFinite(duration)) {
  console.error("ffprobe could not read the audio duration");
  process.exit(1);
}

const sd = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", audio, "-af", "silencedetect=noise=-38dB:d=0.22", "-f", "null", "-"], { encoding: "utf8" });
const silences = [];
let open = null;
for (const m of sd.stderr.matchAll(/silence_(start|end): ([\d.]+)/g)) {
  const v = Number.parseFloat(m[2]);
  if (m[1] === "start") open = v;
  else if (open !== null) {
    silences.push({ start: open, end: v, len: v - open });
    open = null;
  }
}
const inner = silences.filter((s) => s.start > 0.4 && s.end < duration - 0.3);

const LEAD = 0.1; // a beat's visuals start slightly before its first word
let starts;
let method;
if (inner.length >= n - 1) {
  const picked = [...inner].sort((a, b) => b.len - a.len).slice(0, n - 1).sort((a, b) => a.start - b.start);
  starts = [0, ...picked.map((s) => Math.max(0, s.end - LEAD))];
  method = `silence (${inner.length} found, longest ${n - 1} used)`;
} else {
  const sum = weight.reduce((a, b) => a + b, 0);
  let acc = 0;
  starts = weight.map((w) => {
    const t = (acc / sum) * duration;
    acc += w;
    return t;
  });
  method = `FALLBACK by text length (only ${inner.length} usable silences for ${n - 1} boundaries) - check by ear`;
}
const total = Math.round((duration + 0.9) * 100) / 100;
writeFileSync(join(root, "public", `${id}.json`), JSON.stringify({ starts: starts.map((s) => Math.round(s * 100) / 100), total }, null, 2) + "\n");

console.log(`${id}: ${n} beats, audio ${duration.toFixed(2)} s, method: ${method}`);
starts.forEach((s, i) => console.log(`  ${s.toFixed(2).padStart(6)} s  ${lines[i].replace(/\[[^\]]*\]/g, "").trim().slice(0, 60)}`));
