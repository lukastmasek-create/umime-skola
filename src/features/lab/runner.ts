import { clamp, fixedSteps } from "./integrator";
import { defaults, resolve } from "./types";
import type { BaseState, LabExperiment, Sample, Values } from "./types";

export const SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
const MAX_FRAME = 0.1;
const MAX_STEPS = 4000;
const MAX_HIST = 6000;
const KEEP_HIST = 4000;

/**
 * Běh jednoho pokusu mimo React: drží stav, parametry, historii a splněné úkoly.
 * Je to obyčejná třída bez závislosti na prohlížeči, takže ji lze testovat v Node.
 */
export class Runner {
  readonly exp: LabExperiment;
  params: Values;
  state: BaseState;
  hist: Sample[] = [];
  speed = 1;
  playing = false;
  touched = new Set<string>();
  done = new Set<string>();
  notes = new Map<string, string>();
  private acc = 0;
  private nextSample = 0;

  constructor(exp: LabExperiment, params?: Values) {
    this.exp = exp;
    this.params = { ...defaults(exp.params), ...params };
    this.state = exp.init(this.params);
    this.recordSample();
  }

  setPlaying(on: boolean) {
    this.playing = on;
  }

  setSpeed(v: number) {
    this.speed = v;
  }

  get dt() {
    return resolve(this.exp.dt, this.params);
  }

  get timeScale() {
    return resolve(this.exp.timeScale ?? 1, this.params);
  }

  get isFinished() {
    return this.exp.finished ? this.exp.finished(this.state, this.params) : false;
  }

  reset() {
    this.state = this.exp.init(this.params);
    this.hist = [];
    this.acc = 0;
    this.nextSample = 0;
    this.recordSample();
    this.evaluate();
  }

  resetObjectives() {
    this.done.clear();
    this.notes.clear();
    this.touched.clear();
    this.evaluate();
  }

  /** Nastaví parametr (ořízne na rozsah). Neživé parametry restartují pokus. */
  setParam(id: string, value: number) {
    const def = this.exp.params.find((d) => d.id === id);
    if (!def || !Number.isFinite(value)) return;
    const v = def.choices ? value : clamp(value, def.min, def.max);
    if (this.params[id] === v) return;
    this.params = { ...this.params, [id]: v };
    this.touched.add(id);
    if (!def.live) this.reset();
    else this.evaluate();
  }

  setParams(values: Values) {
    for (const [k, v] of Object.entries(values)) this.setParam(k, v);
  }

  /** Posune simulaci o reálný čas snímku (s). Vrací počet provedených kroků. */
  advance(frameSeconds: number): number {
    if (this.isFinished) return 0;
    const dt = this.dt;
    const simFrame = clamp(frameSeconds, 0, MAX_FRAME) * this.speed * this.timeScale;
    const { steps, acc } = fixedSteps(this.acc, simFrame, dt, MAX_STEPS);
    this.acc = acc;
    this.run(steps, dt);
    return steps;
  }

  /** Jeden krok (tlačítko Krok i testy). */
  stepOnce() {
    this.run(1, this.dt);
  }

  /** Provede n kroků pevné délky. */
  run(n: number, dt = this.dt) {
    for (let i = 0; i < n; i++) {
      if (this.isFinished) break;
      this.state = this.exp.step(this.state, this.params, dt);
      if (this.state.t + 1e-12 >= this.nextSample || this.isFinished) this.recordSample();
    }
    if (n > 0) this.evaluate();
    if (this.isFinished) this.playing = false;
  }

  private recordSample() {
    const every = resolve(this.exp.sampleEvery ?? 0.02, this.params);
    this.hist.push({ t: this.state.t, ...this.exp.sample(this.state, this.params) });
    this.nextSample = this.state.t + every;
    if (this.hist.length > MAX_HIST) this.hist.splice(0, this.hist.length - KEEP_HIST);
  }

  /** Vyhodnotí úkoly ze skutečného stavu simulace. Splněný úkol zůstane splněný. */
  evaluate() {
    for (const o of this.exp.objectives) {
      if (this.done.has(o.id)) continue;
      const r = o.check({ s: this.state, p: this.params, hist: this.hist, touched: this.touched });
      if (r.note) this.notes.set(o.id, r.note);
      if (r.done) this.done.add(o.id);
    }
  }

  measures() {
    return this.exp.measures(this.state, this.params);
  }
}
