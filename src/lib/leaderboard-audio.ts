/** Small original, synthesized cues. No audio is started until the user explicitly enables it. */
export function createArenaAudio() {
  let context: AudioContext | null = null;
  let output: GainNode | null = null;
  let wind: AudioBufferSourceNode | null = null;
  let enabled = false;
  let disposed = false;
  async function enable() {
    if (disposed) return false;
    try {
      context ??= new AudioContext();
      if (!output) {
        output = context.createGain();
        output.gain.value = 0;
        output.connect(context.destination);
        const length = context.sampleRate * 2;
        const buffer = context.createBuffer(1, length, context.sampleRate);
        const data = buffer.getChannelData(0);
        let noise = 0;
        for (let i = 0; i < length; i++) { noise = noise * .96 + (Math.random() * 2 - 1) * .04; data[i] = noise; }
        wind = context.createBufferSource(); wind.buffer = buffer; wind.loop = true;
        const low = context.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 340;
        const gain = context.createGain(); gain.gain.value = .055;
        wind.connect(low).connect(gain).connect(output); wind.start();
      }
      await context.resume();
      if (disposed || context.state !== "running") return false;
      enabled = true; output.gain.setTargetAtTime(.32, context.currentTime, .08);
      return true;
    } catch { return false; }
  }
  function mute() {
    enabled = false;
    if (context && output) output.gain.setTargetAtTime(0, context.currentTime, .04);
  }
  function cue(kind: "select" | "transform" | "rise" | "fall") {
    if (!enabled || !context || !output || context.state !== "running") return;
    const notes = kind === "rise" ? [392, 523.25, 659.25, 783.99] : kind === "fall" ? [392, 329.63] : kind === "transform" ? [196, 293.66, 440] : [523.25, 659.25];
    notes.forEach((frequency, i) => {
      const osc = context!.createOscillator(), gain = context!.createGain();
      const at = context!.currentTime + i * .085;
      osc.type = kind === "transform" ? "triangle" : "sine"; osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(.075, at + .028); gain.gain.exponentialRampToValueAtTime(.0001, at + .32);
      osc.connect(gain).connect(output!); osc.start(at); osc.stop(at + .33);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  }
  return { enable, mute, cue, dispose() {
    disposed = true; mute();
    try { wind?.stop(); } catch { /* already stopped */ }
    if (context) void context.close().catch(() => undefined);
    wind = null; output = null; context = null;
  } };
}
