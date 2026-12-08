/**
 * @file double-slit.test.js
 * @description Tests for SIM02 — Wave–Particle Duality Explorer (no browser needed):
 *  - physics: fringe spacing Δy = λL/d, bright/dark fringe positions, relative intensity I(y);
 *  - sampling: inverse-transform sampling reproduces I(y) (histogram vs theory);
 *  - application: Start / Pause / Reset state machine, time stepping, limits, determinism;
 *  - plotter: pure geometry helpers and a drawing run on a recording fake canvas.
 * Zero new dependencies: node:assert via tests/helpers/harness.js.
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { PLANCK_CONSTANT, ELECTRON_MASS } from '../src/shared/constants.js';
import { calculateDeBroglieWavelength } from '../src/physics/de-broglie.js';
import {
  calculateFringeSpacing,
  calculateBrightFringePosition,
  calculateRelativeIntensity,
  buildDetectionTable,
  sampleDetectionPosition
} from '../src/physics/double-slit.js';
import {
  DoubleSlitExplorer,
  DOUBLE_SLIT_PARTICLE,
  DOUBLE_SLIT_GEOMETRY,
  DETECTION_RATE,
  MAX_STEP,
  MAX_DETECTIONS,
  HISTOGRAM_BINS,
  STAGE_THRESHOLDS,
  RUN_STATUS,
  createSeededRandom
} from '../src/application/double-slit-explorer.js';
import { CanvasRenderer } from '../src/adapters/canvas/canvas-renderer.js';
import {
  DoubleSlitPlotter,
  screenPositionToX,
  wavefrontRadii,
  fringeOrderTicks
} from '../src/adapters/canvas/double-slit-plotter.js';

const LAMBDA = PLANCK_CONSTANT / (ELECTRON_MASS * 1.0e6); // 7.274e-10 m, by hand
const GEOMETRY = { wavelength: LAMBDA, ...DOUBLE_SLIT_GEOMETRY };
const DY = (LAMBDA * 1.0) / 2.0e-6; // 3.637e-4 m, by hand
const plain = (text) => text.replace(/ /g, ' ');

await run('SIM02 physics — fringe spacing and intensity', {
  'the electron wavelength is h/(mv) = 7.27e-10 m (same as the SIM01 default)'() {
    assertClose(calculateDeBroglieWavelength(DOUBLE_SLIT_PARTICLE.mass, DOUBLE_SLIT_PARTICLE.speed), LAMBDA, 1e-12);
    assertClose(LAMBDA, 7.274e-10, 1e-3);
  },
  'fringe spacing Δy = λL/d = 3.64e-4 m for the SIM02 geometry (checked by hand)'() {
    assertClose(calculateFringeSpacing(LAMBDA, 1.0, 2.0e-6), 3.637e-4, 1e-3);
  },
  'fringe spacing is proportional to λ and L and inversely proportional to d'() {
    const base = calculateFringeSpacing(5e-10, 1, 1e-6);
    assertClose(calculateFringeSpacing(1e-9, 1, 1e-6), 2 * base, 1e-12);
    assertClose(calculateFringeSpacing(5e-10, 2, 1e-6), 2 * base, 1e-12);
    assertClose(calculateFringeSpacing(5e-10, 1, 2e-6), base / 2, 1e-12);
  },
  'invalid inputs are rejected'() {
    assertThrows(() => calculateFringeSpacing(0, 1, 1e-6), RangeError);
    assertThrows(() => calculateFringeSpacing(5e-10, -1, 1e-6), RangeError);
    assertThrows(() => calculateFringeSpacing(5e-10, 1, Number.NaN), TypeError);
    assertThrows(() => calculateRelativeIntensity(0, { ...GEOMETRY, slitWidth: 3e-6 }), RangeError, 'slit wider than separation');
    assertThrows(() => calculateRelativeIntensity(Number.NaN, GEOMETRY), TypeError);
    assertThrows(() => calculateBrightFringePosition(3000, GEOMETRY), RangeError, 'order that does not exist');
  },
  'I(0) = 1: the central maximum is bright'() {
    assertClose(calculateRelativeIntensity(0, GEOMETRY), 1, 1e-12);
  },
  'bright fringes at y = mΔy (I ≈ envelope), dark fringes halfway between (I ≈ 0)'() {
    for (const m of [1, 2, 3]) {
      const bright = calculateRelativeIntensity(m * DY, GEOMETRY);
      assert.ok(bright > 0.2, `m = ${m}: bright fringe has I = ${bright}`);
      const dark = calculateRelativeIntensity((m - 0.5) * DY, GEOMETRY);
      assert.ok(dark < 1e-3, `between fringes ${m - 1} and ${m}: I = ${dark}`);
    }
  },
  'bright-fringe positions follow d sinθ = mλ and match Δy for small angles'() {
    const y1 = calculateBrightFringePosition(1, GEOMETRY);
    assertClose(y1, DY, 1e-4);
    assertClose(calculateBrightFringePosition(-2, GEOMETRY), -2 * DY, 1e-4);
    assert.equal(calculateBrightFringePosition(0, GEOMETRY), 0);
  },
  'the pattern is symmetric about the centre and never above 1'() {
    for (const k of [0.1, 0.5, 1, 1.7, 3.3, 5.2]) {
      const left = calculateRelativeIntensity(-k * DY, GEOMETRY);
      const right = calculateRelativeIntensity(k * DY, GEOMETRY);
      assertClose(left, right, 1e-12);
      assert.ok(right >= 0 && right <= 1 + 1e-12);
    }
  },
  'the envelope is the single-slit pattern: the fringe at m = d/a = 5 is missing, the one at m = 2 is not'() {
    assert.ok(calculateRelativeIntensity(5 * DY, GEOMETRY) < 1e-3, 'order 5 coincides with the first single-slit minimum');
    assert.ok(calculateRelativeIntensity(2 * DY, GEOMETRY) > 0.3);
    // The bright fringes fade away from the centre.
    assert.ok(calculateRelativeIntensity(DY, GEOMETRY) > calculateRelativeIntensity(2 * DY, GEOMETRY));
    assert.ok(calculateRelativeIntensity(2 * DY, GEOMETRY) > calculateRelativeIntensity(4 * DY, GEOMETRY));
  },
  'shorter wavelength (faster electron) makes the fringes closer together'() {
    const faster = { ...GEOMETRY, wavelength: LAMBDA / 2 };
    // First dark fringe of the faster electron is at half the distance.
    assert.ok(calculateRelativeIntensity(DY / 4, faster) < 1e-3);
    assert.ok(calculateRelativeIntensity(DY / 4, GEOMETRY) > 0.4, 'a quarter spacing from the centre is still fairly bright');
  }
});

await run('SIM02 sampling — positions follow the intensity curve', {
  'the cumulative table is monotonic and ends at 1'() {
    const table = buildDetectionTable(GEOMETRY, 5.5 * DY, 1000);
    for (let i = 1; i < table.cells; i += 1) assert.ok(table.cumulative[i] >= table.cumulative[i - 1]);
    assertClose(table.cumulative[table.cells - 1], 1, 1e-12);
  },
  'sampled positions stay inside the detector and u = 0 / u → 1 map to the edges'() {
    const half = 5.5 * DY;
    const table = buildDetectionTable(GEOMETRY, half, 1000);
    const random = createSeededRandom(7);
    for (let i = 0; i < 2000; i += 1) {
      const y = sampleDetectionPosition(table, random());
      assert.ok(y >= -half && y <= half);
    }
    assert.ok(sampleDetectionPosition(table, 0) < -half * 0.9, 'u = 0 lands at the far left');
    assert.ok(sampleDetectionPosition(table, 1) > half * 0.9, 'u → 1 lands at the far right');
    assertThrows(() => sampleDetectionPosition(table, Number.NaN), TypeError);
  },
  'no electron lands in a dark fringe region; most land near bright fringes'() {
    const half = 5.5 * DY;
    const table = buildDetectionTable(GEOMETRY, half, 4000);
    const random = createSeededRandom(11);
    let nearDark = 0;
    const n = 20000;
    for (let i = 0; i < n; i += 1) {
      const y = sampleDetectionPosition(table, random());
      const phase = Math.abs(((y / DY) % 1 + 1) % 1 - 0.5); // 0 at a dark fringe, 0.5 at a bright one
      if (phase < 0.05) nearDark += 1;
    }
    // P(within ±0.05 Δy of a dark fringe) is about 1% of all detections for cos² fringes.
    assert.ok(nearDark / n < 0.02, `${nearDark} of ${n} landed within 0.05Δy of a dark fringe`);
  },
  'the histogram of 60000 samples agrees with I(y) (every bin within 5 standard deviations)'() {
    const half = 5.5 * DY;
    const bins = HISTOGRAM_BINS;
    const table = buildDetectionTable(GEOMETRY, half, 4000);
    const random = createSeededRandom(2024);
    const n = 60000;
    const counts = new Array(bins).fill(0);
    for (let i = 0; i < n; i += 1) {
      const y = sampleDetectionPosition(table, random());
      counts[Math.min(bins - 1, Math.floor(((y + half) / (2 * half)) * bins))] += 1;
    }
    const width = (2 * half) / bins;
    const slices = 200; // integrate I(y) over each bin (midpoint rule)
    const weights = counts.map((_, i) => {
      let integral = 0;
      for (let k = 0; k < slices; k += 1) integral += calculateRelativeIntensity(-half + (i + (k + 0.5) / slices) * width, GEOMETRY);
      return integral / slices;
    });
    const sum = weights.reduce((a, b) => a + b, 0);
    weights.forEach((weight, i) => {
      const expected = (weight / sum) * n;
      const sigma = Math.sqrt(expected * (1 - weight / sum)) + 1;
      assert.ok(Math.abs(counts[i] - expected) <= 5 * sigma, `bin ${i}: ${counts[i]} vs expected ${expected.toFixed(1)}`);
    });
  }
});

/** Run the explorer for `seconds` of running time in steps of `dt`. */
function runFor(explorer, seconds, dt = 1 / 60) {
  const steps = Math.round(seconds / dt);
  for (let i = 0; i < steps; i += 1) explorer.advance(dt);
}

await run('SIM02 application — Start / Pause / Reset and time stepping', {
  'the initial state is idle: nothing detected, only Start is available'() {
    const snapshot = new DoubleSlitExplorer().getSnapshot();
    assert.equal(snapshot.status, RUN_STATUS.idle);
    assert.equal(snapshot.count, 0);
    assert.equal(snapshot.canStart, true);
    assert.equal(snapshot.canPause, false);
    assert.equal(snapshot.lastHeight, null);
    assert.equal(snapshot.stage, 'idle');
  },
  'the displayed values come from the Physics Domain'() {
    const snapshot = new DoubleSlitExplorer().getSnapshot();
    assertClose(snapshot.values.wavelength, LAMBDA, 1e-12);
    assertClose(snapshot.values.fringeSpacing, DY, 1e-12);
    assert.equal(plain(snapshot.text.wavelength), '7.27 × 10⁻¹⁰');
    assert.equal(plain(snapshot.text.fringeSpacing), '3.64 × 10⁻⁴');
    assert.equal(plain(snapshot.text.slitSeparation), '2.0 × 10⁻⁶');
    assert.equal(snapshot.units.wavelength, 'm');
    assert.equal(snapshot.units.count, 'ตัว');
    assert.equal(snapshot.histogram.bins, HISTOGRAM_BINS);
  },
  'advance does nothing until Start is pressed'() {
    const explorer = new DoubleSlitExplorer();
    assert.equal(explorer.advance(1), 0);
    assert.equal(explorer.getSnapshot().count, 0);
    assert.equal(explorer.getSnapshot().wavePhase, 0);
  },
  'Start runs; the count follows DETECTION_RATE × running time, whatever the frame rate'() {
    for (const dt of [1 / 30, 1 / 60, 1 / 144, 0.05]) {
      const explorer = new DoubleSlitExplorer();
      explorer.start();
      assert.equal(explorer.getSnapshot().status, RUN_STATUS.running);
      assert.equal(explorer.getSnapshot().canPause, true);
      assert.equal(explorer.getSnapshot().canStart, false);
      runFor(explorer, 4, dt);
      const expected = DETECTION_RATE * 4;
      assert.ok(Math.abs(explorer.getSnapshot().count - expected) <= 1, `dt = ${dt}: ${explorer.getSnapshot().count} vs ${expected}`);
    }
  },
  'every detection is inside the detector and counted in exactly one histogram bin'() {
    const explorer = new DoubleSlitExplorer();
    explorer.start();
    runFor(explorer, 10);
    const snapshot = explorer.getSnapshot();
    const half = snapshot.values.halfWidth;
    assert.ok(snapshot.count > 250);
    let inBins = 0;
    for (const c of snapshot.histogram.counts) inBins += c;
    assert.equal(inBins, snapshot.count);
    for (let i = 0; i < snapshot.count; i += 1) {
      const y = snapshot.hits.heights[i];
      assert.ok(y >= -half && y <= half, `detection ${i} at ${y}`);
      const z = snapshot.hits.across[i];
      assert.ok(z >= 0 && z < 1);
    }
    assert.equal(snapshot.lastHeight, snapshot.hits.heights[snapshot.count - 1]);
  },
  'Pause keeps the state and stops detections; Start resumes where it stopped'() {
    const explorer = new DoubleSlitExplorer();
    explorer.start();
    runFor(explorer, 2);
    explorer.pause();
    const paused = explorer.getSnapshot();
    assert.equal(paused.status, RUN_STATUS.paused);
    assert.equal(paused.canStart, true);
    assert.equal(paused.canPause, false);
    const countAtPause = paused.count;
    assert.ok(countAtPause > 0);
    assert.equal(explorer.advance(1), 0);
    assert.equal(explorer.getSnapshot().count, countAtPause, 'nothing is detected while paused');
    assert.equal(explorer.getSnapshot().wavePhase, paused.wavePhase, 'the wave is frozen while paused');
    explorer.start();
    runFor(explorer, 1);
    assert.ok(explorer.getSnapshot().count > countAtPause);
  },
  'Pause is ignored when not running; Start is ignored when already running'() {
    const explorer = new DoubleSlitExplorer();
    explorer.pause();
    assert.equal(explorer.getSnapshot().status, RUN_STATUS.idle);
    explorer.start();
    explorer.start();
    assert.equal(explorer.getSnapshot().status, RUN_STATUS.running);
  },
  'Reset clears all detections from any state and returns to idle'() {
    for (const stateBefore of ['running', 'paused']) {
      const explorer = new DoubleSlitExplorer();
      explorer.start();
      runFor(explorer, 3);
      if (stateBefore === 'paused') explorer.pause();
      assert.ok(explorer.getSnapshot().count > 0);
      explorer.reset();
      const snapshot = explorer.getSnapshot();
      assert.equal(snapshot.status, RUN_STATUS.idle);
      assert.equal(snapshot.count, 0);
      assert.equal(snapshot.lastHeight, null);
      assert.equal(snapshot.wavePhase, 0);
      assert.ok(snapshot.histogram.counts.every((c) => c === 0));
      assert.equal(explorer.advance(1), 0, 'idle again after reset');
      explorer.start();
      runFor(explorer, 1);
      assert.ok(explorer.getSnapshot().count > 0, 'can run again after reset');
    }
  },
  'a long time step is limited to MAX_STEP (a hidden tab does not release a flood)'() {
    const explorer = new DoubleSlitExplorer();
    explorer.start();
    explorer.advance(60);
    assert.ok(explorer.getSnapshot().count <= Math.ceil(MAX_STEP * DETECTION_RATE));
  },
  'invalid time steps are rejected'() {
    const explorer = new DoubleSlitExplorer();
    explorer.start();
    assertThrows(() => explorer.advance(-1), RangeError);
    assertThrows(() => explorer.advance(Number.NaN), TypeError);
    assertThrows(() => explorer.advance('1'), TypeError);
    assertThrows(() => new DoubleSlitExplorer({ random: 5 }), TypeError);
  },
  'the run finishes at MAX_DETECTIONS and then only Reset works'() {
    const explorer = new DoubleSlitExplorer();
    explorer.start();
    runFor(explorer, MAX_DETECTIONS / DETECTION_RATE + 5);
    const snapshot = explorer.getSnapshot();
    assert.equal(snapshot.status, RUN_STATUS.finished);
    assert.equal(snapshot.count, MAX_DETECTIONS);
    assert.equal(snapshot.canStart, false);
    assert.equal(snapshot.canPause, false);
    assert.equal(snapshot.stage, 'finished');
    explorer.start();
    explorer.pause();
    assert.equal(explorer.advance(1), 0);
    assert.equal(explorer.getSnapshot().count, MAX_DETECTIONS);
    explorer.reset();
    assert.equal(explorer.getSnapshot().count, 0);
    assert.equal(explorer.getSnapshot().canStart, true);
  },
  'with the same random source two runs are identical; different seeds differ'() {
    const make = (seed) => {
      const explorer = new DoubleSlitExplorer({ random: createSeededRandom(seed) });
      explorer.start();
      runFor(explorer, 3);
      return Array.from(explorer.getSnapshot().hits.heights.slice(0, 20));
    };
    assert.deepEqual(make(5), make(5));
    assert.notDeepEqual(make(5), make(6));
  },
  'the accumulated detections form the interference pattern (central bright, dark fringes sparse)'() {
    const explorer = new DoubleSlitExplorer({ random: createSeededRandom(99) });
    explorer.start();
    runFor(explorer, MAX_DETECTIONS / DETECTION_RATE);
    const { histogram, values } = explorer.getSnapshot();
    const perFringe = HISTOGRAM_BINS / 11;
    const centre = HISTOGRAM_BINS / 2;
    const at = (offsetFringes) => histogram.counts[Math.round(centre + offsetFringes * perFringe)];
    // Bright fringes (m = 0, ±1) versus the dark fringes half a spacing away (±0.5, ±1.5).
    const bright = [at(0), at(1), at(-1)].reduce((a, b) => a + b, 0) / 3;
    const dark = [at(0.5), at(-0.5), at(1.5), at(-1.5)].reduce((a, b) => a + b, 0) / 4;
    assert.ok(bright > 8 * dark + 5, `bright ${bright} vs dark ${dark}`);
    assert.ok(at(0) > at(3), 'the central fringe is stronger than the outer fringes');
    assert.equal(values.halfWidth, 5.5 * values.fringeSpacing);
  },
  'the theory curve in the snapshot is a probability distribution that sums to 1 and peaks at the centre fringe'() {
    const { histogram } = new DoubleSlitExplorer().getSnapshot();
    let sum = 0;
    for (const share of histogram.expectedShare) sum += share;
    assertClose(sum, 1, 1e-9);
    const centre = HISTOGRAM_BINS / 2;
    assert.ok(histogram.expectedShare[centre] > histogram.expectedShare[centre + 11]);
    assertClose(histogram.expectedShare[centre - 1], histogram.expectedShare[centre], 1e-9, 'symmetric about the centre');
  },
  'the description changes only with the stage and run status, never with every electron'() {
    const explorer = new DoubleSlitExplorer();
    const seen = new Set([explorer.getSnapshot().descriptionTh]);
    explorer.start();
    const texts = [];
    for (let i = 0; i < 400; i += 1) {
      explorer.advance(1 / 30);
      texts.push(explorer.getSnapshot().descriptionTh);
    }
    for (const text of texts) seen.add(text);
    assert.ok(seen.size <= 4, `${seen.size} different descriptions`);
    const stages = new Set();
    runFor(explorer, 20);
    stages.add(explorer.getSnapshot().stage);
    assert.ok(explorer.getSnapshot().count >= STAGE_THRESHOLDS.forming);
    assert.equal(explorer.getSnapshot().stage, 'clear');
    assert.match(explorer.getSnapshot().descriptionTh, /Δy = λL\/d/);
  },
  'the wave stays still when animateWave is false (reduced motion)'() {
    const explorer = new DoubleSlitExplorer({ animateWave: false });
    explorer.start();
    runFor(explorer, 2);
    assert.equal(explorer.getSnapshot().wavePhase, 0);
    assert.ok(explorer.getSnapshot().count > 0, 'electrons are still detected');
    const moving = new DoubleSlitExplorer();
    moving.start();
    runFor(moving, 0.5);
    const phase = moving.getSnapshot().wavePhase;
    assert.ok(phase > 0 && phase < 1);
  },
  'the update callback and plotter are called on every change'() {
    let updates = 0;
    let renders = 0;
    const explorer = new DoubleSlitExplorer({ onUpdate: () => (updates += 1), plotter: { render: () => (renders += 1) } });
    const afterConstruct = updates;
    explorer.start();
    explorer.advance(0.05);
    explorer.pause();
    explorer.reset();
    assert.equal(updates, afterConstruct + 4);
    assert.ok(renders >= 4);
  }
});

/** A canvas 2D context that records every call (the real one needs a browser). */
function createFakeCanvas(width = 700, height = 480) {
  const calls = [];
  const ctx = new Proxy(
    { measureText: (text) => ({ width: text.length * 6 }) },
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        return (...args) => calls.push([String(prop), ...args]);
      },
      set(target, prop, value) {
        target[prop] = value;
        return true;
      }
    }
  );
  const canvas = Object.create(globalThis.HTMLCanvasElement?.prototype ?? {});
  canvas.getContext = () => ctx;
  canvas.getBoundingClientRect = () => ({ width, height });
  canvas.width = 0;
  canvas.height = 0;
  return { canvas, calls, ctx };
}

await run('SIM02 plotter — geometry helpers and drawing', {
  'screenPositionToX maps the detector window linearly and clamps'() {
    assert.equal(screenPositionToX(0, 2, 10, 110), 60);
    assert.equal(screenPositionToX(-2, 2, 10, 110), 10);
    assert.equal(screenPositionToX(2, 2, 10, 110), 110);
    assert.equal(screenPositionToX(-9, 2, 10, 110), 10);
    assert.equal(screenPositionToX(9, 2, 10, 110), 110);
  },
  'wavefrontRadii are evenly spaced, positive, within the maximum, and move with the phase'() {
    const radii = wavefrontRadii(0.25, 10, 45);
    assert.deepEqual(radii, [2.5, 12.5, 22.5, 32.5, 42.5]);
    const later = wavefrontRadii(0.5, 10, 45);
    assert.ok(later[0] > radii[0], 'the fronts move outwards as the phase grows');
    assert.deepEqual(wavefrontRadii(0, 10, 25), [10, 20]);
  },
  'fringeOrderTicks lists the whole orders inside the window'() {
    assert.deepEqual(fringeOrderTicks(5.5, 1), [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    assert.deepEqual(fringeOrderTicks(5.5, 2), [-4, -2, 0, 2, 4]);
  },
  'rendering a snapshot (empty and with detections) draws without errors and without NaN coordinates'() {
    // CanvasRenderer insists on a real HTMLCanvasElement, so fake the class for this Node test.
    const previous = globalThis.HTMLCanvasElement;
    globalThis.HTMLCanvasElement = class {};
    try {
      for (const [width, height] of [[900, 480], [320, 440]]) {
        const { canvas, calls } = createFakeCanvas(width, height);
        Object.setPrototypeOf(canvas, globalThis.HTMLCanvasElement.prototype);
        const renderer = new CanvasRenderer(canvas);
        const plotter = new DoubleSlitPlotter(renderer);
        const explorer = new DoubleSlitExplorer({ plotter });
        const emptyCalls = calls.length;
        assert.ok(emptyCalls > 20, 'the empty experiment is drawn');
        explorer.start();
        runFor(explorer, 12);
        assert.ok(calls.length > emptyCalls);
        for (const call of calls) {
          for (const arg of call.slice(1)) {
            if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `${call[0]} got ${arg}`);
          }
        }
        const labels = calls.filter((call) => call[0] === 'fillText').map((call) => String(call[1]));
        assert.ok(labels.some((text) => text.includes('ตรวจพบ')), 'the detection count is written on the picture');
        assert.ok(labels.some((text) => text.includes('ไม่ตรงสเกลจริง')), 'the schematic is labelled not to scale');
        renderer.destroy();
      }
    } finally {
      if (previous === undefined) delete globalThis.HTMLCanvasElement;
      else globalThis.HTMLCanvasElement = previous;
    }
  }
});
