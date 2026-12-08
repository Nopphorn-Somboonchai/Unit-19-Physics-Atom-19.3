/**
 * @file de-broglie-explorer.js
 * @description Application Service for SIM01 — De Broglie Explorer (19.3.1).
 * Coordinates the Physics Domain for one interactive question: "how does the de Broglie
 * wavelength of an electron change with its speed?". It owns the simulation state (the speed),
 * validates every speed that comes from the UI, and produces a render-ready snapshot.
 * No DOM, Canvas, storage or KaTeX code lives here (Architecture-Enforcement.md): every number in
 * the snapshot is computed by `src/physics/de-broglie.js` from the shared constants.
 *
 * Model (documented per Simulation-Standards.md)
 * ----------------------------------------------
 *  - Particle:   an electron, m = ELECTRON_MASS (shared constant, same value as Unit 19.2).
 *  - Momentum:   p = m v                (non-relativistic approximation)
 *  - Wavelength: λ = h / p = h / (m v)  (de Broglie relation)
 *  - Only the speed is a free variable. The mass is fixed, so the learner sees λ ∝ 1/v.
 *
 * Input range
 * -----------
 *  - 1.0 × 10^5 m/s ≤ v ≤ 7.0 × 10^7 m/s  (EXPLORER_SPEED_RANGE).
 *  - The upper limit is the largest round speed for which p = mv is still within the project's
 *    3% error band (NON_RELATIVISTIC_ERROR_LIMITS.approximate): 7.0 × 10^7 m/s ≈ 0.233c has an
 *    error of γ − 1 ≈ 2.8%. The 3% band itself ends near 7.19 × 10^7 m/s ≈ 0.240c. Between
 *    about 4.2 × 10^7 m/s (1% error) and the upper limit the snapshot reports the approximation
 *    as "approximate" and states the error, as the P01 worked examples do.
 *  - Speeds outside the range are REJECTED (state unchanged), never silently clamped.
 *  - The lower limit is only a practical bound for the display (v = 0 gives λ → ∞).
 *
 * The slider position is mapped logarithmically (equal slider steps = equal ratios of speed) so
 * that the whole 700-fold range stays usable; slider speeds are rounded to 3 significant figures
 * so the displayed speed is exactly the speed used in the calculation and can be checked by hand.
 *
 * Validation cases (also asserted in tests/explorer.test.js)
 * ---------------------------------------------------------
 *  - v = 1.00 × 10^6 m/s  →  p = 9.109 × 10^-25 kg·m/s,  λ = 7.274 × 10^-10 m.
 *  - λ(v = 7.274 × 10^6 m/s) = 1.000 × 10^-10 m.
 *  - Doubling v halves λ (λ ∝ 1/v).
 */

import { ELECTRON_MASS, SPEED_OF_LIGHT } from '../shared/constants.js';
import {
  calculateMomentum,
  calculateDeBroglieWavelengthFromMomentum,
  assessNonRelativisticApproximation
} from '../physics/de-broglie.js';
import { requireFiniteNumber } from '../physics/units.js';
import { formatSignificant } from '../utils/format.js';
import { describeApproximation } from './worked-examples.js';

/** The particle of SIM01. */
export const EXPLORER_PARTICLE = Object.freeze({
  id: 'electron',
  nameTh: 'อิเล็กตรอน',
  symbol: 'e⁻',
  mass: ELECTRON_MASS
});

/** Allowed speeds (m/s). See the file header for why the upper limit is 7.0 × 10^7 m/s. */
export const EXPLORER_SPEED_RANGE = Object.freeze({ min: 1.0e5, max: 7.0e7 });

/** Initial speed (m/s). */
export const EXPLORER_DEFAULT_SPEED = 1.0e6;

/** SI units shown next to each quantity. */
export const EXPLORER_UNITS = Object.freeze({
  mass: 'kg',
  speed: 'm/s',
  momentum: 'kg·m/s',
  wavelength: 'm'
});

const SPEED_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

const STATUS_LABELS_TH = Object.freeze({
  valid: 'ใช้ p = mv ได้แม่นยำ',
  approximate: 'ใช้ p = mv ได้โดยประมาณ (ระบุความคลาดเคลื่อน)',
  invalid: 'เร็วเกินกว่าที่ p = mv จะเชื่อถือได้'
});

const NO_BREAK_SPACE = ' ';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Keep "7.27 × 10⁻¹⁰ m" on one line when a sentence wraps (no-break spaces inside the quantity). */
const quantity = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE);

/**
 * Convert a slider position to a speed. The mapping is logarithmic and the result is rounded to
 * 3 significant figures; both ends of the slider return the exact range limits.
 * @param {number} fraction - Slider position from 0 (slowest) to 1 (fastest); values outside are clamped.
 * @returns {number} Speed in m/s.
 * @throws {TypeError} When `fraction` is not a finite number.
 */
export function speedFromSliderFraction(fraction) {
  requireFiniteNumber(fraction, 'fraction');
  const { min, max } = EXPLORER_SPEED_RANGE;
  const f = clamp(fraction, 0, 1);
  if (f === 0) return min;
  if (f === 1) return max;
  return clamp(Number((min * Math.pow(max / min, f)).toPrecision(3)), min, max);
}

/**
 * Inverse of `speedFromSliderFraction`: where a speed sits on the slider.
 * @param {number} speed - Speed in m/s inside the allowed range.
 * @returns {number} Slider position from 0 to 1.
 * @throws {TypeError|RangeError} For an invalid or out-of-range speed.
 */
export function sliderFractionFromSpeed(speed) {
  const checked = validateSpeedInput(speed);
  if (!checked.ok) throw new RangeError(checked.message);
  const { min, max } = EXPLORER_SPEED_RANGE;
  return clamp(Math.log(checked.speed / min) / Math.log(max / min), 0, 1);
}

/**
 * Validate a speed typed or computed by the UI.
 * Accepts a finite number, or a decimal / scientific-notation string such as "2000000" or "2e6".
 * Everything else (empty text, words, hex, NaN, ±Infinity, null, booleans) is rejected.
 *
 * @param {unknown} raw
 * @returns {{ ok: true, speed: number }
 *         | { ok: false, reason: 'empty' | 'not-a-number' | 'below-range' | 'above-range', message: string }}
 *          `message` is Thai text that is safe to show to the learner.
 */
export function validateSpeedInput(raw) {
  const { min, max } = EXPLORER_SPEED_RANGE;
  const reject = (reason, message) => ({ ok: false, reason, message });

  let speed;
  if (typeof raw === 'string') {
    const text = raw.trim();
    if (text === '') return reject('empty', 'กรุณากรอกความเร็วของอิเล็กตรอน');
    if (!SPEED_PATTERN.test(text)) {
      return reject('not-a-number', 'ความเร็วต้องเป็นตัวเลข เช่น 2000000 หรือ 2e6 (หน่วย m/s)');
    }
    speed = Number(text);
  } else {
    speed = raw;
  }

  if (typeof speed !== 'number' || Number.isNaN(speed)) {
    return reject('not-a-number', 'ความเร็วต้องเป็นตัวเลข เช่น 2000000 หรือ 2e6 (หน่วย m/s)');
  }
  if (speed < min) {
    return reject('below-range', `ความเร็วต้องเป็นค่าบวกและไม่ต่ำกว่า ${formatSignificant(min, 3)} m/s`);
  }
  if (speed >= SPEED_OF_LIGHT) {
    return reject(
      'above-range',
      `ความเร็วต้องน้อยกว่าความเร็วแสง (c = ${formatSignificant(SPEED_OF_LIGHT, 3)} m/s) และไม่เกิน ` +
        `${formatSignificant(max, 3)} m/s ในแบบจำลองนี้`
    );
  }
  if (speed > max) {
    return reject(
      'above-range',
      `ความเร็วต้องไม่เกิน ${formatSignificant(max, 3)} m/s (v/c ≈ ${formatSignificant(max / SPEED_OF_LIGHT, 2)}) ` +
        'เพื่อให้สูตร p = mv แบบไม่สัมพัทธภาพคลาดเคลื่อนไม่เกิน 3% ' +
        'ความเร็วที่สูงกว่านี้ต้องใช้โมเมนตัมเชิงสัมพัทธภาพ ซึ่งอยู่นอกขอบเขตบทเรียนนี้'
    );
  }
  return { ok: true, speed };
}

/** λ at a given speed for the SIM01 particle, via the Physics Domain (λ = h / p, p = m v). */
function wavelengthAt(speed) {
  return calculateDeBroglieWavelengthFromMomentum(calculateMomentum(EXPLORER_PARTICLE.mass, speed));
}

/** Wavelengths at the fastest and slowest allowed speeds; the plotter's logarithmic axis uses them. */
const WAVELENGTH_RANGE = Object.freeze({
  min: wavelengthAt(EXPLORER_SPEED_RANGE.max),
  max: wavelengthAt(EXPLORER_SPEED_RANGE.min)
});

/**
 * Build the render-ready snapshot for one speed.
 * @param {number} speed - A speed that already passed `validateSpeedInput`.
 */
function buildSnapshot(speed) {
  const mass = EXPLORER_PARTICLE.mass;
  const momentum = calculateMomentum(mass, speed);
  const wavelength = calculateDeBroglieWavelengthFromMomentum(momentum);
  const assessment = assessNonRelativisticApproximation(speed);
  const note = describeApproximation(assessment);

  const text = Object.freeze({
    mass: formatSignificant(mass, 4),
    speed: formatSignificant(speed, 3),
    momentum: formatSignificant(momentum, 3),
    wavelength: formatSignificant(wavelength, 3)
  });

  return Object.freeze({
    particle: Object.freeze({
      id: EXPLORER_PARTICLE.id,
      nameTh: EXPLORER_PARTICLE.nameTh,
      symbol: EXPLORER_PARTICLE.symbol
    }),
    speedRange: EXPLORER_SPEED_RANGE,
    wavelengthRange: WAVELENGTH_RANGE,
    sliderFraction: sliderFractionFromSpeed(speed),
    values: Object.freeze({ mass, speed, momentum, wavelength }),
    text,
    units: EXPLORER_UNITS,
    approximation: Object.freeze({
      status: assessment.status,
      statusLabelTh: STATUS_LABELS_TH[assessment.status],
      noteKind: note.kind,
      noteTh: note.textTh,
      beta: assessment.beta,
      relativeError: assessment.relativeError
    }),
    summaryTh:
      `${EXPLORER_PARTICLE.nameTh} (m = ${quantity(text.mass, EXPLORER_UNITS.mass)}) เคลื่อนที่ด้วยความเร็ว ` +
      `v = ${quantity(text.speed, EXPLORER_UNITS.speed)} ` +
      `มีโมเมนตัม p = mv = ${quantity(text.momentum, EXPLORER_UNITS.momentum)} ` +
      `จึงมีความยาวคลื่นเดอบรอยล์ λ = h/p = ${quantity(text.wavelength, EXPLORER_UNITS.wavelength)}`
  });
}

/**
 * SIM01 orchestrator: state + validation + snapshot, with the plotter and an update callback
 * injected by the adapters (same shape as the Unit 19.2 orchestrators).
 */
export class DeBroglieExplorer {
  /**
   * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null,
   *           speed?: number }} [options]
   * @throws {RangeError|TypeError} When the initial speed is not a valid speed.
   */
  constructor({ plotter = null, onUpdate = null, speed = EXPLORER_DEFAULT_SPEED } = {}) {
    const checked = validateSpeedInput(speed);
    if (!checked.ok) throw new RangeError(`Invalid initial speed: ${checked.message}`);

    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this.state = { speed: checked.speed };
    this.snapshot = buildSnapshot(this.state.speed);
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

  /**
   * Set the speed from typed input. An invalid or out-of-range speed is rejected and the
   * current state is kept.
   * @param {unknown} raw - Number or numeric string (m/s).
   * @returns {ReturnType<typeof validateSpeedInput>}
   */
  setSpeed(raw) {
    const checked = validateSpeedInput(raw);
    if (checked.ok) this._apply(checked.speed);
    return checked;
  }

  /**
   * Set the speed from a slider position (always valid).
   * @param {number} fraction - 0 (slowest) … 1 (fastest).
   * @returns {{ ok: true, speed: number }}
   */
  setSpeedFromSlider(fraction) {
    const speed = speedFromSliderFraction(fraction);
    this._apply(speed);
    return { ok: true, speed };
  }

  reset() {
    this._apply(EXPLORER_DEFAULT_SPEED);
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

  _apply(speed) {
    this.state.speed = speed;
    this.snapshot = buildSnapshot(speed);
    this.render();
    this._emitUpdate();
  }

  _emitUpdate() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.snapshot);
    }
  }
}
