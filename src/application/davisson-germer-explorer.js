/**
 * @file davisson-germer-explorer.js
 * @description Application Service for INFO01 — the Davisson–Germer infographic (19.3.1).
 * It answers one question: "how does the accelerating voltage decide the electron wavelength,
 * and where must the detector be to catch the electrons that the nickel crystal diffracts?".
 * It owns the two controls (accelerating voltage V and detector angle φ), validates every value
 * that comes from the UI, and produces a render-ready snapshot.
 * No DOM, Canvas, storage or KaTeX code lives here (Architecture-Enforcement.md): every physical
 * number comes from `src/physics/davisson-germer.js` (which composes `de-broglie.js`) and from
 * the shared constants.
 *
 * Model (documented per Simulation-Standards.md)
 * ----------------------------------------------
 *  - Beam:      electron accelerated from rest through V:  E_k = eV,  p = sqrt(2 m E_k),  λ = h / p.
 *  - Target:    top layer of a nickel crystal = parallel atom rows D apart (a reflection grating).
 *  - Maxima:    D sin φ = n λ   (n = 1, 2, …), φ measured from the incident beam line.
 *  - Case study approved in P01: V = 54 V  →  λ = 0.167 nm (the default state of this infographic).
 *
 * Values that are NOT derived from P01 (declared here so they can be reviewed in one place)
 * ----------------------------------------------------------------------------------------
 *  - `DAVISSON_GERMER_SETUP.rowSpacing` D = 0.215 nm: the spacing of the atom rows on the Ni (111)
 *    surface (textbook value for this experiment). With it, 54 V gives φ₁ ≈ 51°.
 *  - `HISTORICAL_RESULT`: the 1927 measurement — a strong peak at φ ≈ 50° for 54 V. It is shown as
 *    a comparison only when V = 54 V, never fed into the calculation.
 *  - `PEAK_WIDTH_DEG` and `BACKGROUND_LEVEL`: the SHAPE of the detector curve (a bell-shaped peak
 *    on a weak background) is an illustration. Only the peak POSITIONS follow from physics.
 *
 * Input ranges
 * ------------
 *  - 20 V ≤ V ≤ 100 V (whole volts). Above ~32.5 V the first maximum exists (λ ≤ D); below it
 *    there is none, which is useful to see. Over the whole range v < 0.02c, so the
 *    non-relativistic formulas are valid (asserted in tests/davisson-germer.test.js).
 *  - 20° ≤ φ ≤ 90° (whole degrees), the angular window of the movable detector.
 *  - Values outside the range, non-integers and non-numbers are REJECTED (state unchanged),
 *    never silently clamped.
 */

import { ELECTRON_MASS, ELEMENTARY_CHARGE } from '../shared/constants.js';
import {
  calculateBeamFromVoltage,
  listGratingMaxima,
  calculateWavelengthFromGratingAngle,
  radiansToDegrees,
  degreesToRadians
} from '../physics/davisson-germer.js';
import { joulesToElectronvolts } from '../physics/units.js';
import { formatSignificant } from '../utils/format.js';

/** The particle of INFO01. */
export const DAVISSON_GERMER_PARTICLE = Object.freeze({
  id: 'electron',
  nameTh: 'อิเล็กตรอน',
  symbol: 'e⁻',
  mass: ELECTRON_MASS,
  charge: ELEMENTARY_CHARGE
});

/** The nickel target. D is the spacing of the atom rows on the surface (m). See the file header. */
export const DAVISSON_GERMER_SETUP = Object.freeze({
  rowSpacing: 0.215e-9
});

/** Accelerating voltage (V). 54 V is the case study approved in P01. */
export const VOLTAGE_RANGE = Object.freeze({ min: 20, max: 100, step: 1, default: 54 });

/** Detector angle φ (degrees). */
export const ANGLE_RANGE = Object.freeze({ min: 20, max: 90, step: 1, default: 50 });

/** Davisson and Germer's 1927 result, for comparison only. */
export const HISTORICAL_RESULT = Object.freeze({ voltage: 54, peakAngleDeg: 50 });

/** Width (σ, degrees) and background of the illustrative detector curve. */
export const PEAK_WIDTH_DEG = 4;
export const BACKGROUND_LEVEL = 0.05;

/** Detector readings at or above these levels are described as "on" / "near" a peak. */
export const READING_THRESHOLDS = Object.freeze({ onPeak: 0.8, nearPeak: 0.3 });

/** Resolution of the curve in the snapshot (degrees between points). */
export const CURVE_STEP_DEG = 0.5;

/** SI-style units shown next to each quantity. */
export const DAVISSON_GERMER_UNITS = Object.freeze({
  voltage: 'V',
  kineticEnergy: 'J',
  kineticEnergyEv: 'eV',
  momentum: 'kg·m/s',
  wavelength: 'nm',
  wavelengthMetres: 'm',
  rowSpacing: 'nm',
  firstOrderAngle: '°',
  detectorAngle: '°',
  reading: ''
});

const NO_BREAK_SPACE = ' ';
const NM = 1e-9;

/** Keep "7.27 × 10⁻¹⁰ m" on one line when a sentence wraps. */
const quantity = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE);

/** 54 → "54", 8.6508 → "8.6508" (no trailing zeros, no exponent). */
const plainNumber = (value) => String(Number(value.toPrecision(6)));

const INTEGER_PATTERN = /^[+-]?\d+$/;

/**
 * Check a whole-number control value.
 * @param {unknown} raw - A number, or a string of digits.
 * @param {{ min: number, max: number }} range
 * @param {string} nameTh - What the value is called in the message (Thai).
 * @param {string} unit - Unit written in the message.
 * @returns {{ ok: true, value: number } | { ok: false, reason: 'empty' | 'not-a-number' | 'not-an-integer' | 'out-of-range', message: string }}
 */
function validateWholeNumber(raw, range, nameTh, unit) {
  const reject = (reason, message) => ({ ok: false, reason, message });
  let value = raw;
  if (typeof raw === 'string') {
    const text = raw.trim();
    if (text === '') return reject('empty', `กรุณากรอก${nameTh}`);
    if (!INTEGER_PATTERN.test(text)) {
      return reject('not-a-number', `${nameTh}ต้องเป็นจำนวนเต็ม เช่น ${range.min} (หน่วย ${unit})`);
    }
    value = Number(text);
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return reject('not-a-number', `${nameTh}ต้องเป็นตัวเลข (หน่วย ${unit})`);
  }
  if (!Number.isInteger(value)) {
    return reject('not-an-integer', `${nameTh}ต้องเป็นจำนวนเต็ม (หน่วย ${unit})`);
  }
  if (value < range.min || value > range.max) {
    return reject('out-of-range', `${nameTh}ต้องอยู่ระหว่าง ${range.min} ถึง ${range.max} ${unit}`);
  }
  return { ok: true, value };
}

/**
 * Validate an accelerating voltage coming from the UI.
 * @param {unknown} raw
 * @returns {ReturnType<typeof validateWholeNumber>} On success `value` is the voltage in V.
 */
export function validateVoltageInput(raw) {
  return validateWholeNumber(raw, VOLTAGE_RANGE, 'ความต่างศักย์', 'V');
}

/**
 * Validate a detector angle coming from the UI.
 * @param {unknown} raw
 * @returns {ReturnType<typeof validateWholeNumber>} On success `value` is the angle in degrees.
 */
export function validateAngleInput(raw) {
  return validateWholeNumber(raw, ANGLE_RANGE, 'มุมของตัวตรวจจับ', '°');
}

/**
 * Relative detector reading (0 … 1) at one angle: a bell-shaped peak of width σ = PEAK_WIDTH_DEG
 * on every diffraction maximum, on a weak constant background. Illustrative shape; the peak
 * CENTRES are the physical part (see the file header).
 * @param {number} angleDeg - Detector angle in degrees.
 * @param {number[]} maximaDeg - Angles of the diffraction maxima in degrees (may be empty).
 * @returns {number} Reading between BACKGROUND_LEVEL and 1.
 */
export function relativeDetectorReading(angleDeg, maximaDeg) {
  let peak = 0;
  for (const centre of maximaDeg) {
    const z = (angleDeg - centre) / PEAK_WIDTH_DEG;
    peak = Math.max(peak, Math.exp(-0.5 * z * z));
  }
  return BACKGROUND_LEVEL + (1 - BACKGROUND_LEVEL) * peak;
}

/** Classify a reading for the explanation text. */
function classifyReading(reading, hasMaxima) {
  if (!hasMaxima) return { status: 'no-peak', labelTh: 'ไม่มียอดการเลี้ยวเบน' };
  if (reading >= READING_THRESHOLDS.onPeak) return { status: 'on-peak', labelTh: 'อยู่ที่ยอดการเลี้ยวเบน' };
  if (reading >= READING_THRESHOLDS.nearPeak) return { status: 'near-peak', labelTh: 'ใกล้ยอดการเลี้ยวเบน' };
  return { status: 'off-peak', labelTh: 'ห่างจากยอดการเลี้ยวเบน' };
}

/**
 * Build the render-ready snapshot for one voltage and one detector angle.
 * @param {number} voltage - A value that already passed `validateVoltageInput`.
 * @param {number} detectorAngle - A value that already passed `validateAngleInput`.
 */
function buildSnapshot(voltage, detectorAngle) {
  const { mass, charge, nameTh, symbol, id } = DAVISSON_GERMER_PARTICLE;
  const spacing = DAVISSON_GERMER_SETUP.rowSpacing;

  const beam = calculateBeamFromVoltage(mass, charge, voltage);
  const energyEv = joulesToElectronvolts(beam.kineticEnergy);
  const wavelengthNm = beam.wavelength / NM;
  const spacingNm = spacing / NM;

  const maxima = listGratingMaxima(beam.wavelength, spacing).map(({ order, angle }) => {
    const angleDeg = radiansToDegrees(angle);
    return Object.freeze({
      order,
      angleDeg,
      inWindow: angleDeg >= ANGLE_RANGE.min && angleDeg <= ANGLE_RANGE.max
    });
  });
  const visibleMaximaDeg = maxima.filter((m) => m.inWindow).map((m) => m.angleDeg);
  const first = maxima.find((m) => m.order === 1) ?? null;

  const angles = [];
  const readings = [];
  const steps = Math.round((ANGLE_RANGE.max - ANGLE_RANGE.min) / CURVE_STEP_DEG);
  for (let i = 0; i <= steps; i += 1) {
    const angle = ANGLE_RANGE.min + i * CURVE_STEP_DEG;
    angles.push(angle);
    readings.push(relativeDetectorReading(angle, visibleMaximaDeg));
  }

  const reading = relativeDetectorReading(detectorAngle, visibleMaximaDeg);
  const detector = classifyReading(reading, visibleMaximaDeg.length > 0);

  const historicalActive = voltage === HISTORICAL_RESULT.voltage;
  const measuredWavelengthNm =
    calculateWavelengthFromGratingAngle(degreesToRadians(HISTORICAL_RESULT.peakAngleDeg), spacing) / NM;

  const text = Object.freeze({
    voltage: plainNumber(voltage),
    kineticEnergy: formatSignificant(beam.kineticEnergy, 3),
    kineticEnergyEv: plainNumber(energyEv),
    momentum: formatSignificant(beam.momentum, 3),
    wavelength: formatSignificant(wavelengthNm, 3),
    wavelengthMetres: formatSignificant(beam.wavelength, 3),
    rowSpacing: formatSignificant(spacingNm, 3),
    firstOrderAngle: first ? first.angleDeg.toFixed(1) : '—',
    detectorAngle: String(detectorAngle),
    reading: reading.toFixed(2)
  });

  const beamSentence =
    `${nameTh}ถูกเร่งด้วยความต่างศักย์ V = ${quantity(text.voltage, 'V')} ` +
    `จึงมี E_k = eV = ${quantity(text.kineticEnergyEv, 'eV')}, ` +
    `p = √(2mE_k) = ${quantity(text.momentum, DAVISSON_GERMER_UNITS.momentum)} ` +
    `และ λ = h/p = ${quantity(text.wavelength, 'nm')}`;

  const gratingSentence = first
    ? `ผิวผลึกนิกเกิลมีระยะห่างแถวอะตอม D = ${quantity(text.rowSpacing, 'nm')} ` +
      `จาก D sin φ = nλ ยอดการเลี้ยวเบนอันดับที่ 1 อยู่ที่ φ ≈ ${text.firstOrderAngle}°`
    : `λ = ${quantity(text.wavelength, 'nm')} ยาวกว่าระยะห่างแถวอะตอม D = ${quantity(text.rowSpacing, 'nm')} ` +
      'จึงไม่มีมุม φ ที่ทำให้ D sin φ = λ (sin φ จะเกิน 1) แบบจำลองนี้จึงไม่มียอดการเลี้ยวเบน ' +
      'ลองเพิ่มความต่างศักย์เพื่อให้ λ สั้นลง';

  let detectorSentence = `ตัวตรวจจับอยู่ที่ φ = ${text.detectorAngle}° อ่านค่าสัมพัทธ์ ${text.reading}`;
  if (detector.status === 'on-peak') {
    detectorSentence += ' — สูง เพราะคลื่นที่สะท้อนจากแถวอะตอมเสริมกันที่มุมนี้';
  } else if (detector.status === 'near-peak') {
    const direction = first && first.angleDeg > detectorAngle ? 'เพิ่ม' : 'ลด';
    detectorSentence += ` — ใกล้ยอดแล้ว ลอง${direction}มุมเข้าหา ${text.firstOrderAngle}°`;
  } else if (detector.status === 'off-peak') {
    detectorSentence += ' — ต่ำ เพราะที่มุมนี้คลื่นไม่เสริมกัน (เหลือเพียงการกระเจิงพื้นหลัง)';
  } else {
    detectorSentence += ' — ต่ำทุกมุม เพราะไม่มียอดการเลี้ยวเบน';
  }

  let historicalSentence = '';
  if (historicalActive && first) {
    const difference = Math.abs(first.angleDeg - HISTORICAL_RESULT.peakAngleDeg);
    historicalSentence =
      `ผลการทดลองปี ค.ศ. 1927 ที่ ${HISTORICAL_RESULT.voltage} V พบยอดที่ φ ≈ ${HISTORICAL_RESULT.peakAngleDeg}° ` +
      `แบบจำลองทำนาย ${text.firstOrderAngle}° ต่างกันประมาณ ${difference.toFixed(1)}° จึงสอดคล้องกันโดยประมาณ`;
  }

  const summaryTh = `${beamSentence}. ${gratingSentence}`;
  const descriptionTh = [summaryTh, detectorSentence, historicalSentence].filter(Boolean).join('. ');

  return Object.freeze({
    particle: Object.freeze({ id, nameTh, symbol }),
    voltageRange: VOLTAGE_RANGE,
    angleRange: ANGLE_RANGE,
    values: Object.freeze({
      voltage,
      kineticEnergy: beam.kineticEnergy,
      kineticEnergyEv: energyEv,
      speed: beam.speed,
      momentum: beam.momentum,
      wavelength: beam.wavelength,
      wavelengthNm,
      rowSpacing: spacing,
      rowSpacingNm: spacingNm,
      wavelengthToSpacing: beam.wavelength / spacing,
      firstOrderAngle: first ? first.angleDeg : null,
      detectorAngle,
      reading
    }),
    text,
    units: DAVISSON_GERMER_UNITS,
    maxima: Object.freeze(maxima),
    curve: Object.freeze({ angles, readings }),
    detector: Object.freeze({ status: detector.status, labelTh: detector.labelTh }),
    historical: Object.freeze({
      active: historicalActive,
      voltage: HISTORICAL_RESULT.voltage,
      peakAngleDeg: HISTORICAL_RESULT.peakAngleDeg,
      measuredWavelengthNm
    }),
    summaryTh,
    descriptionTh
  });
}

/**
 * INFO01 orchestrator: state + validation + snapshot, with the plotter and an update callback
 * injected by the adapters (same shape as the SIM01 / SIM02 orchestrators).
 */
export class DavissonGermerExplorer {
  /**
   * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
   *           onUpdate?: ((snapshot: object) => void) | null,
   *           voltage?: number, detectorAngle?: number }} [options]
   * @throws {RangeError} When an initial value is not valid.
   */
  constructor({
    plotter = null,
    onUpdate = null,
    voltage = VOLTAGE_RANGE.default,
    detectorAngle = ANGLE_RANGE.default
  } = {}) {
    const checkedVoltage = validateVoltageInput(voltage);
    if (!checkedVoltage.ok) throw new RangeError(`Invalid initial voltage: ${checkedVoltage.message}`);
    const checkedAngle = validateAngleInput(detectorAngle);
    if (!checkedAngle.ok) throw new RangeError(`Invalid initial detector angle: ${checkedAngle.message}`);

    this.plotter = plotter;
    this.onUpdate = onUpdate;
    this.state = { voltage: checkedVoltage.value, detectorAngle: checkedAngle.value };
    this.snapshot = buildSnapshot(this.state.voltage, this.state.detectorAngle);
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
   * Set the accelerating voltage. An invalid or out-of-range value is rejected and the
   * current state is kept.
   * @param {unknown} raw - Whole number of volts (a number or a string of digits).
   * @returns {ReturnType<typeof validateVoltageInput>}
   */
  setVoltage(raw) {
    const checked = validateVoltageInput(raw);
    if (checked.ok) this._apply(checked.value, this.state.detectorAngle);
    return checked;
  }

  /**
   * Set the detector angle φ. An invalid or out-of-range value is rejected and the current state kept.
   * @param {unknown} raw - Whole number of degrees (a number or a string of digits).
   * @returns {ReturnType<typeof validateAngleInput>}
   */
  setDetectorAngle(raw) {
    const checked = validateAngleInput(raw);
    if (checked.ok) this._apply(this.state.voltage, checked.value);
    return checked;
  }

  /** Back to the P01 case study: 54 V, detector at 50°. */
  reset() {
    this._apply(VOLTAGE_RANGE.default, ANGLE_RANGE.default);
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

  _apply(voltage, detectorAngle) {
    this.state = { voltage, detectorAngle };
    this.snapshot = buildSnapshot(voltage, detectorAngle);
    this.render();
    this._emitUpdate();
  }

  _emitUpdate() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate(this.snapshot);
    }
  }
}
