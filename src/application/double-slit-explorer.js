/**
 * @file double-slit-explorer.js
 * @description Application Service for SIM02 — Wave–Particle Duality Explorer (19.3: double-slit
 * experiment with single electrons). It owns the simulation state (run status, the detections so
 * far, the wave-animation phase), advances it by a time step, and produces a render-ready snapshot.
 * No DOM, Canvas, storage, timer or Math.random lives here (Architecture-Enforcement.md): the UI
 * adapter supplies the clock (it calls `advance(dt)`) and, optionally, the random-number source.
 *
 * Model (documented per Simulation-Standards.md)
 * ----------------------------------------------
 *  - Particle:   an electron with the shared mass m, speed v = 1.00 × 10^6 m/s (the SIM01
 *                default), so λ = h / (m v) ≈ 7.27 × 10^-10 m (de Broglie, Physics Domain).
 *  - Geometry:   slit separation d = 2.0 µm, slit width a = 0.40 µm, screen distance L = 1.00 m.
 *                The screen is far from the slits (L >> d²/λ ≈ 5.5 mm), so the far-field formula of
 *                `src/physics/double-slit.js` applies. Fringe spacing Δy = λL/d ≈ 0.364 mm.
 *  - Detection:  electrons are sent ONE AT A TIME. Each is detected exactly once, at a position
 *                drawn from the probability distribution I(y) (inverse-transform sampling). The
 *                interference pattern is therefore not present in any single detection; it appears
 *                only in the accumulated detections.
 *  - Time step:  fixed emission rate (DETECTION_RATE electrons per second of running time). The
 *                caller passes the elapsed time to `advance(dt)`; fractional electrons carry over,
 *                so the number emitted depends on the total running time, not on the frame rate.
 *                `dt` is limited to MAX_STEP seconds so a hidden browser tab does not release
 *                thousands of electrons at once. Nothing advances while paused or idle.
 *  - Limit:      at most MAX_DETECTIONS electrons (bounded memory and drawing time); the run then
 *                finishes and only Reset starts a new one.
 *  - Display:    only the electron count, the schematic wave animation and the dots are time
 *                dependent. The wave drawing is schematic (not to scale); all numbers are exact.
 *
 * Validation cases (also asserted in tests/double-slit.test.js)
 * -------------------------------------------------------------
 *  - λ = 7.27 × 10^-10 m and Δy = λL/d = 3.64 × 10^-4 m.
 *  - I(0) = 1 (central bright fringe) and I(Δy/2) ≈ 0 (dark fringe), I(Δy) ≈ bright again.
 *  - With many detections the histogram follows the I(y) curve (chi-square style bound).
 */

import { ELECTRON_MASS } from '../shared/constants.js';
import { calculateDeBroglieWavelength } from '../physics/de-broglie.js';
import {
  calculateFringeSpacing,
  calculateRelativeIntensity,
  buildDetectionTable,
  sampleDetectionPosition
} from '../physics/double-slit.js';
import { requireFiniteNumber } from '../physics/units.js';
import { formatSignificant } from '../utils/format.js';

/** The particle of SIM02 (same electron and default speed as SIM01). */
export const DOUBLE_SLIT_PARTICLE = Object.freeze({
  id: 'electron',
  nameTh: 'อิเล็กตรอน',
  symbol: 'e⁻',
  mass: ELECTRON_MASS,
  speed: 1.0e6
});

/** Fixed experiment geometry (m). Not adjustable: the learner watches, the Owner scope has no sliders. */
export const DOUBLE_SLIT_GEOMETRY = Object.freeze({
  slitSeparation: 2.0e-6,
  slitWidth: 0.4e-6,
  screenDistance: 1.0
});

export const DOUBLE_SLIT_UNITS = Object.freeze({
  count: 'ตัว',
  speed: 'm/s',
  wavelength: 'm',
  slitSeparation: 'm',
  slitWidth: 'm',
  screenDistance: 'm',
  fringeSpacing: 'm'
});

/** Electrons released per second of running time. */
export const DETECTION_RATE = 30;
/** Largest time step accepted by one `advance` call (seconds). */
export const MAX_STEP = 0.1;
/** Run ends after this many detections. */
export const MAX_DETECTIONS = 3000;
/** Detector half-width, in fringe spacings (the window shows 11 fringe spacings in total). */
export const SCREEN_HALF_WIDTH_FRINGES = 5.5;
/** Histogram bins across the detector (6 per fringe spacing). */
export const HISTOGRAM_BINS = 66;
/** Slices per histogram bin when integrating the expected probability. */
const BIN_SUB_SAMPLES = 16;
/** Samples of the drawn intensity profile. */
export const PROFILE_SAMPLES = 240;
/** Wave animation speed, in cycles of the schematic wavefront spacing per second. */
export const WAVE_CYCLES_PER_SECOND = 0.35;
/** Detection counts at which the description changes. */
export const STAGE_THRESHOLDS = Object.freeze({ scattered: 30, forming: 400 });

export const RUN_STATUS = Object.freeze({
  idle: 'idle',
  running: 'running',
  paused: 'paused',
  finished: 'finished'
});

const NO_BREAK_SPACE = ' ';
const quantity = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE);

const STATUS_LABELS_TH = Object.freeze({
  idle: 'พร้อมเริ่ม — ยังไม่ได้ยิงอิเล็กตรอน',
  running: 'กำลังยิงอิเล็กตรอนทีละตัว',
  paused: 'หยุดชั่วคราว',
  finished: `ครบ ${MAX_DETECTIONS} ตัวแล้ว — กดรีเซ็ตเพื่อเริ่มใหม่`
});

/**
 * Small deterministic random-number generator (mulberry32) so the simulation and its tests can
 * be repeated exactly. The UI adapter passes `Math.random` instead for varied runs.
 * @param {number} [seed=1]
 * @returns {() => number} Function returning uniform numbers in [0, 1).
 */
export function createSeededRandom(seed = 1) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Everything that never changes during a run, computed once through the Physics Domain. */
function buildExperiment() {
  const wavelength = calculateDeBroglieWavelength(DOUBLE_SLIT_PARTICLE.mass, DOUBLE_SLIT_PARTICLE.speed);
  const geometry = Object.freeze({ wavelength, ...DOUBLE_SLIT_GEOMETRY });
  const fringeSpacing = calculateFringeSpacing(wavelength, geometry.screenDistance, geometry.slitSeparation);
  const halfWidth = SCREEN_HALF_WIDTH_FRINGES * fringeSpacing;

  const binWidth = (2 * halfWidth) / HISTOGRAM_BINS;
  const binProbability = new Float64Array(HISTOGRAM_BINS);
  let total = 0;
  // Probability of each bin = integral of I(y) over the bin (midpoint rule on SUB_SAMPLES slices),
  // so the theory curve is the value the histogram is expected to reach, not just I at the centre.
  for (let i = 0; i < HISTOGRAM_BINS; i += 1) {
    for (let k = 0; k < BIN_SUB_SAMPLES; k += 1) {
      binProbability[i] += calculateRelativeIntensity(-halfWidth + (i + (k + 0.5) / BIN_SUB_SAMPLES) * binWidth, geometry);
    }
    total += binProbability[i];
  }
  for (let i = 0; i < HISTOGRAM_BINS; i += 1) binProbability[i] /= total;

  const profile = new Float64Array(PROFILE_SAMPLES);
  for (let i = 0; i < PROFILE_SAMPLES; i += 1) {
    const y = -halfWidth + ((i + 0.5) / PROFILE_SAMPLES) * 2 * halfWidth;
    profile[i] = calculateRelativeIntensity(y, geometry);
  }

  const text = Object.freeze({
    wavelength: formatSignificant(wavelength, 3),
    slitSeparation: formatSignificant(geometry.slitSeparation, 2),
    slitWidth: formatSignificant(geometry.slitWidth, 2),
    screenDistance: formatSignificant(geometry.screenDistance, 3),
    fringeSpacing: formatSignificant(fringeSpacing, 3),
    speed: formatSignificant(DOUBLE_SLIT_PARTICLE.speed, 3)
  });

  return Object.freeze({
    geometry,
    fringeSpacing,
    halfWidth,
    table: buildDetectionTable(geometry, halfWidth),
    binProbability,
    profile,
    text
  });
}

const EXPERIMENT = buildExperiment();

/** Which description applies: depends only on the run status and the number of detections. */
function stageFor(status, count) {
  if (status === RUN_STATUS.finished) return 'finished';
  if (count === 0) return 'idle';
  if (count < STAGE_THRESHOLDS.scattered) return 'scattered';
  if (count < STAGE_THRESHOLDS.forming) return 'forming';
  return 'clear';
}

/** Thai description of the stage (physically careful: one electron = one dot). */
function describeStage(stage, status) {
  const { text } = EXPERIMENT;
  const paused = status === RUN_STATUS.paused ? 'หยุดชั่วคราว — ' : '';
  switch (stage) {
    case 'idle':
      return (
        'กด Start เพื่อยิงอิเล็กตรอนทีละตัวผ่านสองช่องแคบ ' +
        'อิเล็กตรอนแต่ละตัวจะถูกตรวจพบเป็นจุดเดียวบนฉาก'
      );
    case 'scattered':
      return (
        `${paused}ตอนนี้จุดยังกระจายดูเหมือนสุ่ม — ตำแหน่งของอิเล็กตรอนตัวถัดไปทำนายไม่ได้ ` +
        'ทำนายได้เพียง "โอกาส" ที่จะตรวจพบในแต่ละตำแหน่ง'
      );
    case 'forming':
      return (
        `${paused}จุดเริ่มสะสมเป็นแนวสว่าง (จุดหนาแน่น) สลับแนวมืด (จุดบางมาก) — ` +
        'โอกาสตรวจพบสูงตรงที่คลื่นแทรกสอดแบบเสริม และต่ำตรงที่แทรกสอดแบบหักล้าง'
      );
    case 'clear':
      return (
        `${paused}เห็นริ้วสว่าง–มืดชัดเจน ระยะห่างริ้วประมาณ Δy = λL/d = ` +
        `${quantity(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)} ` +
        'แม้ส่งอิเล็กตรอนทีละตัว ผลรวมก็ยังเป็นรูปแบบการแทรกสอดของคลื่น'
      );
    default:
      return (
        'ครบจำนวนที่กำหนดแล้ว — ริ้วสว่าง–มืดตรงกับเส้นโค้งความเข้มของคลื่น ' +
        `(ระยะห่างริ้ว Δy = λL/d = ${quantity(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)})`
      );
  }
}

/**
 * SIM02 orchestrator: state + stepping + snapshot, with the plotter and an update callback
 * injected by the adapters (same shape as `DeBroglieExplorer`).
 */
export class DoubleSlitExplorer {
  /**
   * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null,
   *           random?: () => number,
   *           animateWave?: boolean }} [options]
   *   `random` returns uniform numbers in [0, 1) (default: a fixed-seed generator, repeatable).
   *   `animateWave: false` keeps the schematic wavefronts still (reduced-motion preference).
   */
  constructor({ plotter = null, onUpdate = null, random = createSeededRandom(1), animateWave = true } = {}) {
    if (typeof random !== 'function') throw new TypeError('random must be a function returning numbers in [0, 1)');
    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this.random = random;
    this.animateWave = animateWave;
    this._clear();
    this.snapshot = this._buildSnapshot();
    this.render();
    this._emitUpdate();
  }

  setPlotter(plotter) {
    this.plotter = plotter;
    this.render();
  }

  setOnUpdate(callback) {
    this.onUpdate = callback;
    this._emitUpdate();
  }

  /** Start, or resume after a pause. Does nothing when the run has finished. */
  start() {
    if (this.status === RUN_STATUS.idle || this.status === RUN_STATUS.paused) {
      this.status = RUN_STATUS.running;
      this._publish();
    }
  }

  /** Pause a running simulation (state is kept). Does nothing in any other status. */
  pause() {
    if (this.status === RUN_STATUS.running) {
      this.status = RUN_STATUS.paused;
      this._publish();
    }
  }

  /** Clear every detection and return to the initial, not-started state. */
  reset() {
    this._clear();
    this._publish();
  }

  /**
   * Advance the simulation by `dt` seconds of running time. Ignored unless running.
   * @param {number} dt - Elapsed seconds (≥ 0; larger values are limited to MAX_STEP).
   * @returns {number} Number of electrons detected during this step.
   * @throws {TypeError|RangeError} When `dt` is not a finite, non-negative number.
   */
  advance(dt) {
    requireFiniteNumber(dt, 'dt');
    if (dt < 0) throw new RangeError('dt must be ≥ 0');
    if (this.status !== RUN_STATUS.running) return 0;

    const step = Math.min(dt, MAX_STEP);
    if (this.animateWave) this.wavePhase = (this.wavePhase + step * WAVE_CYCLES_PER_SECOND) % 1;

    this.carry += step * DETECTION_RATE;
    const wanted = Math.floor(this.carry);
    this.carry -= wanted;
    const emitted = Math.min(wanted, MAX_DETECTIONS - this.count);
    for (let i = 0; i < emitted; i += 1) this._detectOne();
    if (this.count >= MAX_DETECTIONS) this.status = RUN_STATUS.finished;

    this._publish();
    return emitted;
  }

  getSnapshot() {
    return this.snapshot;
  }

  render() {
    if (this.plotter && typeof this.plotter.render === 'function') {
      this.plotter.render(this.snapshot);
    }
  }

  resize() {
    if (this.plotter && typeof this.plotter.resize === 'function') {
      this.plotter.resize();
    }
    this.render();
  }

  destroy() {
    if (this.plotter && typeof this.plotter.destroy === 'function') {
      this.plotter.destroy();
    }
  }

  _clear() {
    this.status = RUN_STATUS.idle;
    this.count = 0;
    this.carry = 0;
    this.wavePhase = 0;
    this.heights = new Float32Array(MAX_DETECTIONS);
    this.across = new Float32Array(MAX_DETECTIONS);
    this.bins = new Int32Array(HISTOGRAM_BINS);
  }

  /** Detect one electron: position from I(y); the across-the-slit coordinate is only for drawing. */
  _detectOne() {
    const { table, halfWidth } = EXPERIMENT;
    const y = sampleDetectionPosition(table, this.random());
    this.heights[this.count] = y;
    this.across[this.count] = this.random();
    this.count += 1;
    const bin = Math.min(
      HISTOGRAM_BINS - 1,
      Math.max(0, Math.floor(((y + halfWidth) / (2 * halfWidth)) * HISTOGRAM_BINS))
    );
    this.bins[bin] += 1;
  }

  _buildSnapshot() {
    const { geometry, fringeSpacing, halfWidth, binProbability, profile, text } = EXPERIMENT;
    const stage = stageFor(this.status, this.count);
    return Object.freeze({
      particle: Object.freeze({
        id: DOUBLE_SLIT_PARTICLE.id,
        nameTh: DOUBLE_SLIT_PARTICLE.nameTh,
        symbol: DOUBLE_SLIT_PARTICLE.symbol
      }),
      status: this.status,
      statusLabelTh: STATUS_LABELS_TH[this.status],
      stage,
      canStart: this.status === RUN_STATUS.idle || this.status === RUN_STATUS.paused,
      canPause: this.status === RUN_STATUS.running,
      count: this.count,
      maxCount: MAX_DETECTIONS,
      wavePhase: this.wavePhase,
      values: Object.freeze({
        wavelength: geometry.wavelength,
        slitSeparation: geometry.slitSeparation,
        slitWidth: geometry.slitWidth,
        screenDistance: geometry.screenDistance,
        fringeSpacing,
        halfWidth,
        speed: DOUBLE_SLIT_PARTICLE.speed
      }),
      text: Object.freeze({ ...text, count: String(this.count), maxCount: String(MAX_DETECTIONS) }),
      units: DOUBLE_SLIT_UNITS,
      /** Detections so far: heights y (m) and the across-position 0…1 (drawing only). */
      hits: Object.freeze({ heights: this.heights, across: this.across, count: this.count }),
      histogram: Object.freeze({
        counts: Int32Array.from(this.bins),
        expectedShare: binProbability,
        bins: HISTOGRAM_BINS
      }),
      profile,
      lastHeight: this.count > 0 ? this.heights[this.count - 1] : null,
      descriptionTh: describeStage(stage, this.status),
      summaryTh:
        `${STATUS_LABELS_TH[this.status]} — ` +
        `λ = ${quantity(text.wavelength, DOUBLE_SLIT_UNITS.wavelength)}, ` +
        `d = ${quantity(text.slitSeparation, DOUBLE_SLIT_UNITS.slitSeparation)}, ` +
        `L = ${quantity(text.screenDistance, DOUBLE_SLIT_UNITS.screenDistance)} ` +
        `จึงได้ระยะห่างริ้ว Δy = λL/d = ${quantity(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)}`
    });
  }

  _publish() {
    this.snapshot = this._buildSnapshot();
    this.render();
    this._emitUpdate();
  }

  _emitUpdate() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.snapshot);
    }
  }
}
