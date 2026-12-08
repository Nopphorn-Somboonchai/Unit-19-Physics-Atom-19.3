/**
 * @file davisson-germer.test.js
 * @description Tests for INFO01 — the Davisson–Germer infographic (no browser needed):
 *  - physics: E_k = eV, p = sqrt(2 m E_k), λ = h/p (54 V → 0.167 nm, the P01 case study) and the
 *    surface-grating condition D sin φ = n λ;
 *  - application: defaults, validation, the detector reading, the no-maximum case, the 1927
 *    comparison, change notifications;
 *  - plotter: pure geometry helpers and a drawing run on a recording fake canvas.
 * Zero new dependencies: node:assert via tests/helpers/harness.js.
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import { PLANCK_CONSTANT, ELECTRON_MASS, ELEMENTARY_CHARGE, SPEED_OF_LIGHT } from '../src/shared/constants.js';
import {
  calculateAcceleratedParticleWavelength,
  assessNonRelativisticApproximation
} from '../src/physics/de-broglie.js';
import {
  calculateAcceleratedKineticEnergy,
  calculateMomentumFromKineticEnergy,
  calculateBeamFromVoltage,
  calculateGratingMaximumAngle,
  listGratingMaxima,
  calculateWavelengthFromGratingAngle,
  radiansToDegrees,
  degreesToRadians
} from '../src/physics/davisson-germer.js';
import {
  DavissonGermerExplorer,
  DAVISSON_GERMER_PARTICLE,
  DAVISSON_GERMER_SETUP,
  VOLTAGE_RANGE,
  ANGLE_RANGE,
  HISTORICAL_RESULT,
  BACKGROUND_LEVEL,
  PEAK_WIDTH_DEG,
  READING_THRESHOLDS,
  relativeDetectorReading,
  validateVoltageInput,
  validateAngleInput
} from '../src/application/davisson-germer-explorer.js';
import { CanvasRenderer } from '../src/adapters/canvas/canvas-renderer.js';
import {
  DavissonGermerPlotter,
  splitLayout,
  detectorPosition,
  angleToX,
  readingToY,
  drawnWavelength,
  WIDE_LAYOUT_MIN_WIDTH
} from '../src/adapters/canvas/davisson-germer-plotter.js';

const M = ELECTRON_MASS;
const Q = ELEMENTARY_CHARGE;
const D = DAVISSON_GERMER_SETUP.rowSpacing; // 0.215 nm

// Hand-checked values for 54 V (P01 case study):
//   E_k = (1.602e-19)(54)                    = 8.6508e-18 J
//   p   = sqrt(2 (9.109e-31)(8.6508e-18))    = 3.9699e-24 kg·m/s
//   λ   = 6.626e-34 / 3.9699e-24             = 1.6691e-10 m = 0.167 nm
//   sin φ = λ / D = 1.6691e-10 / 2.15e-10    = 0.7763  →  φ = 50.9°
const EK_54 = 8.6508e-18;
const P_54 = 3.9699e-24;
const LAMBDA_54 = 1.6691e-10;
const PHI1_54_DEG = 50.92;

const plain = (text) => text.replace(/ /g, ' ');

await run('INFO01 physics — from the accelerating voltage to λ (54 V case study)', {
  'E_k = eV: 54 V gives 8.651e-18 J (= 54 eV)'() {
    assertClose(calculateAcceleratedKineticEnergy(Q, 54), EK_54, 1e-4);
    assertClose(calculateAcceleratedKineticEnergy(Q, 54) / Q, 54, 1e-12);
  },
  'p = sqrt(2 m E_k) = 3.970e-24 kg·m/s for 54 V (checked by hand)'() {
    assertClose(calculateMomentumFromKineticEnergy(M, EK_54), P_54, 1e-4);
    const ek = calculateAcceleratedKineticEnergy(Q, 54);
    assertClose(calculateMomentumFromKineticEnergy(M, ek), Math.sqrt(2 * M * ek), 1e-12);
  },
  'λ = h/p = 1.669e-10 m = 0.167 nm for 54 V — the value approved in P01'() {
    const beam = calculateBeamFromVoltage(M, Q, 54);
    assertClose(beam.wavelength, LAMBDA_54, 1e-4);
    assert.equal((beam.wavelength * 1e9).toFixed(3), '0.167');
    assertClose(beam.momentum, P_54, 1e-4);
    assertClose(beam.kineticEnergy, EK_54, 1e-4);
  },
  'the chain agrees with the existing Physics Domain function for an accelerated particle'() {
    for (const voltage of [20, 54, 100]) {
      assertClose(
        calculateBeamFromVoltage(M, Q, voltage).wavelength,
        calculateAcceleratedParticleWavelength(M, Q, voltage),
        1e-12
      );
    }
  },
  'λ and p scale with sqrt(V): four times the voltage halves λ and doubles p'() {
    const low = calculateBeamFromVoltage(M, Q, 25);
    const high = calculateBeamFromVoltage(M, Q, 100);
    assertClose(high.wavelength, low.wavelength / 2, 1e-12);
    assertClose(high.momentum, low.momentum * 2, 1e-12);
  },
  'a higher voltage always gives a larger p and a shorter λ'() {
    let previous = calculateBeamFromVoltage(M, Q, VOLTAGE_RANGE.min);
    for (let v = VOLTAGE_RANGE.min + 1; v <= VOLTAGE_RANGE.max; v += 1) {
      const beam = calculateBeamFromVoltage(M, Q, v);
      assert.ok(beam.momentum > previous.momentum && beam.wavelength < previous.wavelength, `at ${v} V`);
      previous = beam;
    }
  },
  'over the whole 20–100 V range the electron is far below the speed of light, so p = mv is valid'() {
    for (const voltage of [VOLTAGE_RANGE.min, 54, VOLTAGE_RANGE.max]) {
      const { speed } = calculateBeamFromVoltage(M, Q, voltage);
      assert.ok(speed / SPEED_OF_LIGHT < 0.02, `v/c at ${voltage} V`);
      assert.equal(assessNonRelativisticApproximation(speed).status, 'valid');
    }
  },
  'invalid inputs are rejected'() {
    assertThrows(() => calculateBeamFromVoltage(M, Q, 0), RangeError);
    assertThrows(() => calculateBeamFromVoltage(M, Q, -5), RangeError);
    assertThrows(() => calculateBeamFromVoltage(M, Q, NaN), TypeError);
    assertThrows(() => calculateBeamFromVoltage(M, Q, '54'), TypeError);
    assertThrows(() => calculateBeamFromVoltage(0, Q, 54), RangeError);
    assertThrows(() => calculateAcceleratedKineticEnergy(Q, -1), RangeError);
    assertThrows(() => calculateMomentumFromKineticEnergy(M, -1), RangeError);
  }
});

await run('INFO01 physics — the surface grating D sin φ = n λ', {
  'the first maximum for 54 V is at 50.9°: sin φ = λ/D = 0.776'() {
    const lambda = calculateBeamFromVoltage(M, Q, 54).wavelength;
    const angle = calculateGratingMaximumAngle(1, lambda, D);
    assertClose(Math.sin(angle), 0.7763, 1e-3);
    assertClose(radiansToDegrees(angle), PHI1_54_DEG, 1e-3);
  },
  'the predicted angle is within about 1° of the 1927 measurement (≈ 50°)'() {
    const lambda = calculateBeamFromVoltage(M, Q, 54).wavelength;
    const predicted = radiansToDegrees(calculateGratingMaximumAngle(1, lambda, D));
    assert.ok(Math.abs(predicted - HISTORICAL_RESULT.peakAngleDeg) < 1.5);
  },
  'a measured maximum at 50° implies λ = D sin 50° = 0.165 nm, within 2% of the de Broglie λ'() {
    const measured = calculateWavelengthFromGratingAngle(degreesToRadians(50), D);
    assertClose(measured, 1.647e-10, 1e-3);
    const deBroglie = calculateBeamFromVoltage(M, Q, 54).wavelength;
    assert.ok(Math.abs(measured - deBroglie) / deBroglie < 0.02);
  },
  'angle and wavelength functions are inverses of each other'() {
    for (const wavelength of [0.08e-9, 0.12e-9, 0.2e-9]) {
      const angle = calculateGratingMaximumAngle(1, wavelength, D);
      assertClose(calculateWavelengthFromGratingAngle(angle, D, 1), wavelength, 1e-12);
    }
    const second = calculateGratingMaximumAngle(2, 0.1e-9, D);
    assertClose(calculateWavelengthFromGratingAngle(second, D, 2), 0.1e-9, 1e-12);
  },
  'a longer wavelength diffracts to a larger angle; a higher voltage moves the maximum inwards'() {
    let previous = 91;
    for (let v = 33; v <= 100; v += 1) {
      const angle = radiansToDegrees(calculateGratingMaximumAngle(1, calculateBeamFromVoltage(M, Q, v).wavelength, D));
      assert.ok(angle < previous, `φ₁ falls as V rises (at ${v} V)`);
      previous = angle;
    }
  },
  'no maximum exists when n λ > D (and exactly 90° when n λ = D)'() {
    assert.equal(calculateGratingMaximumAngle(1, 0.3e-9, D), null);
    assert.equal(calculateGratingMaximumAngle(2, calculateBeamFromVoltage(M, Q, 54).wavelength, D), null);
    assertClose(calculateGratingMaximumAngle(1, D, D), Math.PI / 2, 1e-12);
  },
  'the first maximum appears at 32.5 V: absent at 32 V, present at 33 V'() {
    assert.equal(listGratingMaxima(calculateBeamFromVoltage(M, Q, 32).wavelength, D).length, 0);
    const at33 = listGratingMaxima(calculateBeamFromVoltage(M, Q, 33).wavelength, D);
    assert.equal(at33.length, 1);
    assertClose(radiansToDegrees(at33[0].angle), 83.2, 2e-3);
  },
  'listGratingMaxima lists every order that fits, from the first outwards'() {
    const maxima = listGratingMaxima(0.05e-9, D);
    assert.deepEqual(maxima.map((m) => m.order), [1, 2, 3, 4]);
    for (let i = 1; i < maxima.length; i += 1) assert.ok(maxima[i].angle > maxima[i - 1].angle);
    assert.deepEqual(listGratingMaxima(0.3e-9, D), []);
  },
  'invalid inputs are rejected'() {
    assertThrows(() => calculateGratingMaximumAngle(0, 1e-10, D), RangeError);
    assertThrows(() => calculateGratingMaximumAngle(1.5, 1e-10, D), RangeError);
    assertThrows(() => calculateGratingMaximumAngle(1, 0, D), RangeError);
    assertThrows(() => calculateGratingMaximumAngle(1, 1e-10, -D), RangeError);
    assertThrows(() => calculateGratingMaximumAngle(1, NaN, D), TypeError);
    assertThrows(() => calculateWavelengthFromGratingAngle(0, D), RangeError);
    assertThrows(() => calculateWavelengthFromGratingAngle(Math.PI, D), RangeError);
    assertThrows(() => calculateWavelengthFromGratingAngle(0.5, D, 0), RangeError);
    assertThrows(() => radiansToDegrees(Infinity), TypeError);
  },
  'degrees and radians convert both ways'() {
    assertClose(degreesToRadians(180), Math.PI, 1e-15);
    assertClose(radiansToDegrees(Math.PI / 2), 90, 1e-15);
    assertClose(radiansToDegrees(degreesToRadians(37.5)), 37.5, 1e-12);
  }
});

await run('INFO01 application — controls, readings and the snapshot', {
  'the default state is the P01 case study: 54 V with the detector at 50°'() {
    const snap = new DavissonGermerExplorer().getSnapshot();
    assert.equal(snap.values.voltage, 54);
    assert.equal(snap.values.detectorAngle, 50);
    assert.equal(snap.text.voltage, '54');
    assert.equal(snap.text.kineticEnergyEv, '54');
    assert.equal(snap.text.kineticEnergy, '8.65 × 10⁻¹⁸');
    assert.equal(snap.text.momentum, '3.97 × 10⁻²⁴');
    assert.equal(snap.text.wavelength, '0.167');
    assert.equal(snap.text.wavelengthMetres, '1.67 × 10⁻¹⁰');
    assert.equal(snap.text.rowSpacing, '0.215');
    assert.equal(snap.text.firstOrderAngle, '50.9');
    assert.equal(snap.units.wavelength, 'nm');
    assert.equal(snap.units.momentum, 'kg·m/s');
  },
  'the snapshot numbers come from the Physics Domain and agree with each other'() {
    const { values } = new DavissonGermerExplorer().getSnapshot();
    const beam = calculateBeamFromVoltage(M, Q, 54);
    assertClose(values.wavelength, beam.wavelength, 1e-12);
    assertClose(values.momentum, beam.momentum, 1e-12);
    assertClose(values.kineticEnergy, beam.kineticEnergy, 1e-12);
    assertClose(values.momentum ** 2 / (2 * M), values.kineticEnergy, 1e-9, 'p²/2m = E_k');
    assertClose(PLANCK_CONSTANT / values.momentum, values.wavelength, 1e-12, 'λ = h/p');
    assertClose(values.wavelengthNm, 0.16691, 1e-4);
    assertClose(values.wavelengthToSpacing, 0.7763, 1e-3);
  },
  'the particle is the electron with the shared constants'() {
    assert.equal(DAVISSON_GERMER_PARTICLE.mass, ELECTRON_MASS);
    assert.equal(DAVISSON_GERMER_PARTICLE.charge, ELEMENTARY_CHARGE);
    assertClose(D, 0.215e-9, 1e-12);
  },
  'at the default the detector sits on the peak: high reading, "on-peak"'() {
    const snap = new DavissonGermerExplorer().getSnapshot();
    assert.ok(snap.values.reading >= READING_THRESHOLDS.onPeak);
    assert.equal(snap.detector.status, 'on-peak');
    assert.equal(snap.maxima.length, 1);
    assert.equal(snap.maxima[0].order, 1);
    assert.ok(snap.maxima[0].inWindow);
  },
  'moving the detector away from the peak lowers the reading: near-peak, then off-peak'() {
    const explorer = new DavissonGermerExplorer();
    explorer.setDetectorAngle(46);
    const near = explorer.getSnapshot();
    assert.equal(near.detector.status, 'near-peak');
    assert.ok(near.values.reading < READING_THRESHOLDS.onPeak && near.values.reading >= READING_THRESHOLDS.nearPeak);
    assert.match(near.descriptionTh, /เพิ่มมุม/, 'tells the learner which way to move');
    explorer.setDetectorAngle(30);
    const far = explorer.getSnapshot();
    assert.equal(far.detector.status, 'off-peak');
    assertClose(far.values.reading, BACKGROUND_LEVEL, 1e-3);
    explorer.setDetectorAngle(70);
    assert.match(explorer.getSnapshot().descriptionTh, /ต่ำ/);
  },
  'when the detector is beyond the peak the hint says to decrease the angle'() {
    const explorer = new DavissonGermerExplorer({ detectorAngle: 56 });
    assert.equal(explorer.getSnapshot().detector.status, 'near-peak');
    assert.match(explorer.getSnapshot().descriptionTh, /ลดมุม/);
  },
  'the curve peaks at the predicted first-order angle (within one curve step) and stays between background and 1'() {
    for (const voltage of [40, 54, 70, 100]) {
      const explorer = new DavissonGermerExplorer({ voltage });
      const snap = explorer.getSnapshot();
      const { angles, readings } = snap.curve;
      assert.equal(angles.length, readings.length);
      assert.equal(angles[0], ANGLE_RANGE.min);
      assert.equal(angles[angles.length - 1], ANGLE_RANGE.max);
      const top = readings.indexOf(Math.max(...readings));
      assert.ok(Math.abs(angles[top] - snap.values.firstOrderAngle) <= 0.5, `peak position at ${voltage} V`);
      assertClose(Math.max(...readings), 1, 0.01);
      assert.ok(readings.every((r) => r >= BACKGROUND_LEVEL - 1e-12 && r <= 1 + 1e-12));
    }
  },
  'raising the voltage moves the predicted maximum inwards (smaller φ₁) and shortens λ'() {
    const explorer = new DavissonGermerExplorer();
    explorer.setVoltage(44);
    const low = explorer.getSnapshot();
    explorer.setVoltage(68);
    const high = explorer.getSnapshot();
    assert.ok(high.values.firstOrderAngle < low.values.firstOrderAngle);
    assert.ok(high.values.wavelength < low.values.wavelength);
    assert.ok(high.values.momentum > low.values.momentum);
    assertClose(low.values.firstOrderAngle, 59.3, 5e-3);
    assertClose(high.values.firstOrderAngle, 43.8, 5e-3);
  },
  'below about 32.5 V there is no maximum: no angle, a flat reading and a text that says why'() {
    const explorer = new DavissonGermerExplorer({ voltage: 20, detectorAngle: 60 });
    const snap = explorer.getSnapshot();
    assert.equal(snap.maxima.length, 0);
    assert.equal(snap.values.firstOrderAngle, null);
    assert.equal(snap.text.firstOrderAngle, '—');
    assert.equal(snap.detector.status, 'no-peak');
    assert.ok(snap.curve.readings.every((r) => Math.abs(r - BACKGROUND_LEVEL) < 1e-12));
    assert.match(snap.descriptionTh, /ไม่มียอดการเลี้ยวเบน/);
    assert.match(snap.descriptionTh, /D sin φ = λ/);
    assert.ok(snap.values.wavelength > D);
  },
  'the 1927 comparison is shown only at 54 V, and is never fed into the calculation'() {
    const explorer = new DavissonGermerExplorer();
    const at54 = explorer.getSnapshot();
    assert.equal(at54.historical.active, true);
    assert.equal(at54.historical.peakAngleDeg, 50);
    assertClose(at54.historical.measuredWavelengthNm, 0.1647, 1e-3);
    assert.match(at54.descriptionTh, /1927/);
    explorer.setVoltage(55);
    const at55 = explorer.getSnapshot();
    assert.equal(at55.historical.active, false);
    assert.doesNotMatch(at55.descriptionTh, /1927/);
    explorer.setVoltage(54);
    assert.deepEqual(explorer.getSnapshot().values, at54.values, 'same inputs, same numbers');
  },
  'the detector curve model: peak of 1 on a background, bell-shaped with σ = PEAK_WIDTH_DEG'() {
    assertClose(relativeDetectorReading(50, [50]), 1, 1e-12);
    assertClose(relativeDetectorReading(50 + PEAK_WIDTH_DEG, [50]), BACKGROUND_LEVEL + (1 - BACKGROUND_LEVEL) * Math.exp(-0.5), 1e-12);
    assertClose(relativeDetectorReading(20, [80]), BACKGROUND_LEVEL, 1e-6);
    assert.equal(relativeDetectorReading(50, []), BACKGROUND_LEVEL);
    assertClose(relativeDetectorReading(48, [50]), relativeDetectorReading(52, [50]), 1e-12, 'symmetric');
    assertClose(relativeDetectorReading(50, [30, 50]), 1, 1e-12, 'the nearest peak wins');
  },
  'controls reject out-of-range, non-integer and non-numeric values and keep the last valid state'() {
    const explorer = new DavissonGermerExplorer();
    const before = explorer.getSnapshot();
    for (const bad of [19, 101, 54.5, '54.5', 'abc', '', '  ', NaN, Infinity, null, undefined, true, {}, [60]]) {
      const result = explorer.setVoltage(bad);
      assert.equal(result.ok, false, `voltage ${String(bad)}`);
      assert.ok(result.message.length > 0 && /[฀-๿]/.test(result.message), 'a Thai message is returned');
    }
    for (const bad of [19, 91, 50.5, 'x', NaN, null]) {
      assert.equal(explorer.setDetectorAngle(bad).ok, false, `angle ${String(bad)}`);
    }
    assert.equal(explorer.getSnapshot(), before, 'rejected input does not change the state');
    assert.equal(validateVoltageInput(20).ok, true);
    assert.equal(validateVoltageInput(100).ok, true);
    assert.equal(validateAngleInput(20).ok, true);
    assert.equal(validateAngleInput(90).ok, true);
    assert.equal(validateVoltageInput('60').value, 60);
    assert.equal(validateAngleInput(' 45 ').value, 45);
  },
  'valid values are applied; Reset returns to 54 V and 50°'() {
    const explorer = new DavissonGermerExplorer();
    assert.equal(explorer.setVoltage(80).ok, true);
    assert.equal(explorer.setDetectorAngle(35).ok, true);
    assert.equal(explorer.getSnapshot().values.voltage, 80);
    assert.equal(explorer.getSnapshot().values.detectorAngle, 35);
    explorer.reset();
    assert.equal(explorer.getSnapshot().values.voltage, 54);
    assert.equal(explorer.getSnapshot().values.detectorAngle, 50);
  },
  'an invalid starting state is refused'() {
    assertThrows(() => new DavissonGermerExplorer({ voltage: 5 }), RangeError);
    assertThrows(() => new DavissonGermerExplorer({ detectorAngle: 120 }), RangeError);
  },
  'the update callback and the plotter are called once per valid change and not for rejected input'() {
    let updates = 0;
    let renders = 0;
    const explorer = new DavissonGermerExplorer({
      plotter: { render: () => { renders += 1; } },
      onUpdate: () => { updates += 1; }
    });
    const afterConstruct = updates;
    explorer.setVoltage(60);
    explorer.setDetectorAngle(45);
    explorer.reset();
    assert.equal(updates, afterConstruct + 3);
    explorer.setVoltage(999);
    explorer.setDetectorAngle('x');
    assert.equal(updates, afterConstruct + 3);
    assert.ok(renders >= 4);
  },
  'the text keeps each quantity on one line (no-break space before the unit) and snapshots are frozen'() {
    const snap = new DavissonGermerExplorer().getSnapshot();
    assert.match(plain(snap.summaryTh), /V = 54 V/);
    assert.ok(snap.summaryTh.includes('0.167' + String.fromCharCode(160) + 'nm'), 'a no-break space joins the number and its unit');
    assert.ok(plain(snap.summaryTh).includes('3.97 × 10⁻²⁴ kg·m/s'));
    assert.ok(Object.isFrozen(snap) && Object.isFrozen(snap.values) && Object.isFrozen(snap.text));
      },
  'the explanation never presents the model curve as measured data'() {
    for (const voltage of [20, 54, 100]) {
      const text = new DavissonGermerExplorer({ voltage }).getSnapshot().descriptionTh;
      assert.doesNotMatch(text, /วัดได้จริง|ข้อมูลจริง/);
    }
  }
});

/** A canvas 2D context that records every call (the real one needs a browser). */
function createFakeCanvas(width, height) {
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
  return { canvas, calls };
}

await run('INFO01 plotter — geometry helpers and drawing', {
  'splitLayout: side by side on a wide canvas, stacked on a phone, always inside the canvas'() {
    for (const [width, height] of [[900, 430], [WIDE_LAYOUT_MIN_WIDTH, 430], [668, 560], [390, 560], [320, 560]]) {
      const layout = splitLayout(width, height);
      assert.equal(layout.wide, width >= WIDE_LAYOUT_MIN_WIDTH, `${width}px`);
      for (const box of [layout.apparatus, layout.graph]) {
        assert.ok(box.x0 >= 0 && box.y0 >= 0 && box.x1 <= width && box.y1 <= height, `${width}px: panel inside the canvas`);
        assert.ok(box.x1 - box.x0 > 150 && box.y1 - box.y0 > 150, `${width}px: panel big enough`);
      }
      if (layout.wide) assert.ok(layout.apparatus.x1 <= layout.graph.x0, 'side by side without overlap');
      else assert.ok(layout.apparatus.y1 <= layout.graph.y0, 'stacked without overlap');
    }
  },
  'detectorPosition: φ = 0 is straight up the beam line, φ = 90° is level with the crystal, the radius is kept'() {
    const up = detectorPosition(100, 200, 80, 0);
    assertClose(up.x, 100, 1e-12);
    assertClose(up.y, 120, 1e-12);
    const side = detectorPosition(100, 200, 80, 90);
    assertClose(side.x, 180, 1e-12);
    assertClose(side.y, 200, 1e-9);
    const mid = detectorPosition(100, 200, 80, 50);
    assertClose(Math.hypot(mid.x - 100, mid.y - 200), 80, 1e-12);
    assert.ok(mid.x > 100 && mid.y < 200);
  },
  'angleToX and readingToY map linearly and clamp'() {
    assert.equal(angleToX(20, 20, 90, 10, 80), 10);
    assert.equal(angleToX(90, 20, 90, 10, 80), 80);
    assert.equal(angleToX(55, 20, 90, 10, 80), 45);
    assert.equal(angleToX(5, 20, 90, 10, 80), 10);
    assert.equal(angleToX(120, 20, 90, 10, 80), 80);
    assert.equal(readingToY(0, 100, 10), 100);
    assert.equal(readingToY(1.1, 100, 10), 10);
    assert.equal(readingToY(9, 100, 10), 10);
    assertClose(readingToY(0.55, 100, 10), 55, 1e-12);
  },
  'drawnWavelength shares one scale with the row spacing: λ/D is drawn true'() {
    assertClose(drawnWavelength(0.7763, 30), 23.289, 1e-9);
    assertClose(drawnWavelength(1, 30), 30, 1e-12);
    assert.ok(drawnWavelength(1.27, 30) > drawnWavelength(0.57, 30));
  },
  'rendering several states at desktop and phone sizes draws without errors and without NaN coordinates'() {
    // CanvasRenderer insists on a real HTMLCanvasElement, so fake the class for this Node test.
    const previous = globalThis.HTMLCanvasElement;
    globalThis.HTMLCanvasElement = class {};
    try {
      for (const [width, height] of [[900, 430], [668, 560], [390, 560], [320, 560]]) {
        const { canvas, calls } = createFakeCanvas(width, height);
        Object.setPrototypeOf(canvas, globalThis.HTMLCanvasElement.prototype);
        const renderer = new CanvasRenderer(canvas);
        const plotter = new DavissonGermerPlotter(renderer);
        const explorer = new DavissonGermerExplorer({ plotter });
        assert.ok(calls.length > 100, `${width}px: the default state is drawn`);

        const labelsOf = () => calls.filter((call) => call[0] === 'fillText').map((call) => String(call[1]));
        const defaultLabels = labelsOf();
        for (const word of ['ปืนอิเล็กตรอน', 'ผลึกนิกเกิล', 'ตัวตรวจจับ', 'ไม่ตรงสเกลจริง', 'ผลทดลอง', 'ทำนาย']) {
          assert.ok(defaultLabels.some((text) => text.includes(word)), `${width}px: "${word}" is on the picture at 54 V`);
        }
        assert.ok(defaultLabels.some((text) => text.includes('54 V')), 'the voltage is written at the gun');
        assert.ok(defaultLabels.some((text) => text.includes('0.167 nm')), 'λ is written on the beam');
        assert.ok(defaultLabels.some((text) => text.includes('D = 0.215 nm')), 'D is written at the crystal');

        calls.length = 0;
        explorer.setVoltage(55);
        assert.ok(!labelsOf().some((text) => text.includes('ผลทดลอง')), `${width}px: the 1927 marker is only for 54 V`);

        calls.length = 0;
        explorer.setVoltage(20);
        assert.ok(labelsOf().some((text) => text.includes('ไม่มียอดการเลี้ยวเบน')), `${width}px: the no-maximum state is explained`);
        assert.ok(!labelsOf().some((text) => text.includes('ทำนาย')), `${width}px: no predicted direction without a maximum`);

        for (const [voltage, angle] of [[100, 20], [100, 90], [33, 90], [54, 20], [54, 90], [76, 63]]) {
          calls.length = 0;
          explorer.setVoltage(voltage);
          explorer.setDetectorAngle(angle);
          assert.ok(calls.length > 100, `${width}px ${voltage} V ${angle}°: drawn`);
          for (const call of calls) {
            for (const arg of call.slice(1)) {
              if (typeof arg === 'number') assert.ok(Number.isFinite(arg), `${call[0]} got ${arg} (${width}px, ${voltage} V, ${angle}°)`);
            }
          }
        }
        renderer.destroy();
      }
    } finally {
      if (previous === undefined) delete globalThis.HTMLCanvasElement;
      else globalThis.HTMLCanvasElement = previous;
    }
  }
});
