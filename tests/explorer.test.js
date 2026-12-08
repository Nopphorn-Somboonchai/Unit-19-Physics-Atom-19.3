/**
 * @file explorer.test.js
 * @description Tests for SIM01 — De Broglie Explorer (no browser needed):
 *  - physics: the displayed m, v, p and λ follow p = mv and λ = h/p, and agree with the P01 path;
 *  - input validation: only speeds inside the non-relativistic range are accepted;
 *  - slider mapping: logarithmic, monotonic, rounded to 3 significant figures;
 *  - non-relativistic bounds: the range stays inside the project's 3% error band;
 *  - plotter: pure geometry helpers and a deterministic drawing run on a recording fake canvas.
 * Zero new dependencies: node:assert via tests/helpers/harness.js.
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import {
  PLANCK_CONSTANT,
  SPEED_OF_LIGHT,
  ELECTRON_MASS,
  ELEMENTARY_CHARGE,
  NON_RELATIVISTIC_ERROR_LIMITS
} from '../src/shared/constants.js';
import {
  calculateDeBroglieWavelength,
  calculateAcceleratedParticleWavelength,
  calculateSpeedFromKineticEnergy,
  assessNonRelativisticApproximation
} from '../src/physics/de-broglie.js';
import {
  DeBroglieExplorer,
  EXPLORER_PARTICLE,
  EXPLORER_SPEED_RANGE,
  EXPLORER_DEFAULT_SPEED,
  EXPLORER_UNITS,
  speedFromSliderFraction,
  sliderFractionFromSpeed,
  validateSpeedInput
} from '../src/application/de-broglie-explorer.js';
import { CanvasRenderer } from '../src/adapters/canvas/canvas-renderer.js';
import {
  DeBroglieExplorerPlotter,
  powerOfTenLabel,
  logFraction,
  visualWavelengthPx,
  decadeExponents
} from '../src/adapters/canvas/de-broglie-plotter.js';

const { min: V_MIN, max: V_MAX } = EXPLORER_SPEED_RANGE;
const plain = (text) => text.replace(/ /g, ' ');

const SUPERSCRIPT_TO_ASCII = { '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

/** "1.23 × 10⁶" → 1230000, "7.00 × 10⁷" → 70000000 (what a learner would read off the screen). */
function parseDisplayedNumber(text) {
  const [mantissa, exponent] = text.split(' × 10');
  return Number(`${mantissa}e${[...exponent].map((ch) => SUPERSCRIPT_TO_ASCII[ch]).join('')}`);
}

await run('SIM01 physics — m, v, p, λ (p = mv, λ = h/p)', {
  'the particle is the electron with the shared constant mass'() {
    assert.equal(EXPLORER_PARTICLE.mass, ELECTRON_MASS);
    assert.equal(EXPLORER_PARTICLE.id, 'electron');
  },
  'validation case: v = 1.00e6 m/s gives p = 9.109e-25 kg·m/s and λ = 7.274e-10 m'() {
    const { values } = new DeBroglieExplorer().getSnapshot();
    assert.equal(values.speed, EXPLORER_DEFAULT_SPEED);
    assertClose(values.mass, 9.109e-31, 1e-12);
    assertClose(values.momentum, 9.109e-25, 1e-9);
    assertClose(values.wavelength, 7.274e-10, 1e-3);
  },
  'validation case: λ = 1.000e-10 m at v = h / (m × 1e-10)'() {
    const explorer = new DeBroglieExplorer();
    explorer.setSpeed(PLANCK_CONSTANT / (ELECTRON_MASS * 1e-10));
    assertClose(explorer.getSnapshot().values.wavelength, 1e-10, 1e-9);
  },
  'λ and p agree with the Physics Domain for many speeds (no second implementation)'() {
    const explorer = new DeBroglieExplorer();
    for (const v of [1e5, 3.7e5, 1e6, 4.2e6, 1.5e7, 4e7, 7e7]) {
      explorer.setSpeed(v);
      const { values } = explorer.getSnapshot();
      assert.equal(values.momentum, ELECTRON_MASS * v);
      assert.equal(values.wavelength, calculateDeBroglieWavelength(ELECTRON_MASS, v));
      assertClose(values.wavelength * values.momentum, PLANCK_CONSTANT, 1e-12, 'λp = h');
    }
  },
  'agrees with the P01 energy-based path: electron accelerated through 54 V'() {
    const speed = calculateSpeedFromKineticEnergy(ELECTRON_MASS, ELEMENTARY_CHARGE * 54);
    const explorer = new DeBroglieExplorer();
    assert.equal(explorer.setSpeed(speed).ok, true);
    assertClose(
      explorer.getSnapshot().values.wavelength,
      calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 54),
      1e-9
    );
  },
  'λ ∝ 1/v: doubling the speed halves the wavelength'() {
    const explorer = new DeBroglieExplorer();
    for (const v of [1e6, 3e6, 3.5e7]) {
      explorer.setSpeed(v);
      const before = explorer.getSnapshot().values.wavelength;
      explorer.setSpeed(2 * v);
      assertClose(explorer.getSnapshot().values.wavelength, before / 2, 1e-12);
    }
  },
  'snapshot carries display text with units and a summary sentence'() {
    const s = new DeBroglieExplorer().getSnapshot();
    assert.deepEqual({ ...s.units }, { mass: 'kg', speed: 'm/s', momentum: 'kg·m/s', wavelength: 'm' });
    assert.deepEqual({ ...EXPLORER_UNITS }, { ...s.units });
    assert.equal(s.text.mass, '9.109 × 10⁻³¹');
    assert.equal(s.text.speed, '1.00 × 10⁶');
    assert.equal(s.text.momentum, '9.11 × 10⁻²⁵');
    assert.equal(s.text.wavelength, '7.27 × 10⁻¹⁰');
    const summary = plain(s.summaryTh);
    for (const part of ['9.109 × 10⁻³¹ kg', 'v = 1.00 × 10⁶ m/s', '9.11 × 10⁻²⁵ kg·m/s', 'λ = h/p = 7.27 × 10⁻¹⁰ m']) {
      assert.ok(summary.includes(part), `summary should contain "${part}"`);
    }
  },
  'the snapshot is read-only data'() {
    const s = new DeBroglieExplorer().getSnapshot();
    assert.ok(Object.isFrozen(s) && Object.isFrozen(s.values) && Object.isFrozen(s.text));
  }
});

await run('SIM01 input validation — only speeds the equation supports', {
  'both range limits are accepted, values just outside are rejected with the right reason'() {
    assert.deepEqual(validateSpeedInput(V_MIN), { ok: true, speed: V_MIN });
    assert.deepEqual(validateSpeedInput(V_MAX), { ok: true, speed: V_MAX });
    assert.equal(validateSpeedInput(V_MIN * 0.999).reason, 'below-range');
    assert.equal(validateSpeedInput(V_MAX * 1.001).reason, 'above-range');
  },
  'zero, negative and absurdly large speeds are rejected'() {
    for (const bad of [0, -1, -V_MIN, -Infinity]) assert.equal(validateSpeedInput(bad).reason, 'below-range', String(bad));
    for (const bad of [1e8, SPEED_OF_LIGHT, 1e9, Infinity]) assert.equal(validateSpeedInput(bad).reason, 'above-range', String(bad));
  },
  'decimal and scientific-notation text is accepted'() {
    assert.equal(validateSpeedInput('2000000').speed, 2e6);
    assert.equal(validateSpeedInput('  2e6 ').speed, 2e6);
    assert.equal(validateSpeedInput('1.5E6').speed, 1.5e6);
    assert.equal(validateSpeedInput('.5e6').speed, 5e5);
    assert.equal(validateSpeedInput('+3e6').speed, 3e6);
    assert.equal(validateSpeedInput('1000000.').speed, 1e6);
  },
  'empty text is reported as empty, other non-numbers as not-a-number'() {
    for (const empty of ['', '   ']) assert.equal(validateSpeedInput(empty).reason, 'empty');
    for (const bad of ['abc', '0x10', '1,000,000', '2e', 'e6', '1e', 'Infinity', 'NaN', '1 000', '--5', NaN, null, undefined, true, {}, []]) {
      const checked = validateSpeedInput(bad);
      assert.equal(checked.ok, false, `${String(bad)} must be rejected`);
      assert.equal(checked.reason, 'not-a-number', `${String(bad)} reason`);
    }
  },
  'every rejection explains itself in Thai and names the limit that was broken'() {
    const low = validateSpeedInput(10).message;
    const high = validateSpeedInput(1e8).message;
    const light = validateSpeedInput(3e8).message;
    assert.match(low, /1\.00 × 10⁵ m\/s/);
    assert.match(high, /7\.00 × 10⁷ m\/s/);
    assert.match(high, /ไม่สัมพัทธภาพ/);
    assert.match(light, /ความเร็วแสง/);
    for (const message of [low, high, light, validateSpeedInput('abc').message, validateSpeedInput('').message]) {
      assert.match(message, /[ก-๙]/);
      assert.doesNotMatch(message, /[$\\]/, 'no TeX delimiters in text that is shown as plain text');
    }
  },
  'a rejected speed leaves the state, the snapshot and the listeners untouched'() {
    let updates = 0;
    let renders = 0;
    const explorer = new DeBroglieExplorer({
      onUpdate: () => (updates += 1),
      plotter: { render: () => (renders += 1) }
    });
    const before = explorer.getSnapshot();
    const [u, r] = [updates, renders];
    for (const bad of ['abc', '', 0, -5, 3e8, '1e9', NaN, null]) {
      const result = explorer.setSpeed(bad);
      assert.equal(result.ok, false);
    }
    assert.equal(explorer.getSnapshot(), before);
    assert.equal(explorer.state.speed, EXPLORER_DEFAULT_SPEED);
    assert.deepEqual([updates, renders], [u, r]);
  },
  'an accepted speed updates the snapshot, the plotter and the listener once each'() {
    let updates = 0;
    let renders = 0;
    const explorer = new DeBroglieExplorer({ onUpdate: () => (updates += 1), plotter: { render: () => (renders += 1) } });
    const [u, r] = [updates, renders];
    assert.deepEqual(explorer.setSpeed('5e6'), { ok: true, speed: 5e6 });
    assert.deepEqual([updates - u, renders - r], [1, 1]);
    assert.equal(explorer.getSnapshot().values.speed, 5e6);
    explorer.reset();
    assert.equal(explorer.getSnapshot().values.speed, EXPLORER_DEFAULT_SPEED);
  },
  'an invalid initial speed is a programming error and throws'() {
    assertThrows(() => new DeBroglieExplorer({ speed: 3e8 }), RangeError);
    assertThrows(() => new DeBroglieExplorer({ speed: 'fast' }), RangeError);
  }
});

await run('SIM01 slider mapping — logarithmic, monotonic, 3 significant figures', {
  'the ends of the slider are exactly the range limits and out-of-range positions are clamped'() {
    assert.equal(speedFromSliderFraction(0), V_MIN);
    assert.equal(speedFromSliderFraction(1), V_MAX);
    assert.equal(speedFromSliderFraction(-3), V_MIN);
    assert.equal(speedFromSliderFraction(7), V_MAX);
  },
  'non-numeric slider positions throw'() {
    for (const bad of [NaN, Infinity, '0.5', null, undefined]) assertThrows(() => speedFromSliderFraction(bad), TypeError, String(bad));
  },
  'all 1001 slider positions give a speed inside the range, never decreasing, with 3 significant figures'() {
    let previous = 0;
    for (let step = 0; step <= 1000; step += 1) {
      const v = speedFromSliderFraction(step / 1000);
      assert.ok(v >= V_MIN && v <= V_MAX, `step ${step}: ${v} outside range`);
      assert.ok(v >= previous, `step ${step}: speed decreased`);
      assert.equal(Number(v.toPrecision(3)), v, `step ${step}: ${v} has more than 3 significant figures`);
      previous = v;
    }
  },
  'equal slider steps are equal ratios of speed (logarithmic)'() {
    const ratio = (a, b) => speedFromSliderFraction(b) / speedFromSliderFraction(a);
    assertClose(ratio(0.1, 0.2), ratio(0.6, 0.7), 0.01);
    assertClose(speedFromSliderFraction(0.5), Math.sqrt(V_MIN * V_MAX), 0.005);
  },
  'slider position and speed are inverse (within the 3-significant-figure rounding)'() {
    for (let step = 0; step <= 1000; step += 1) {
      const f = step / 1000;
      assert.ok(Math.abs(sliderFractionFromSpeed(speedFromSliderFraction(f)) - f) < 1e-3, `step ${step}`);
    }
    assert.equal(sliderFractionFromSpeed(V_MIN), 0);
    assert.equal(sliderFractionFromSpeed(V_MAX), 1);
    assert.equal(Math.round(sliderFractionFromSpeed(EXPLORER_DEFAULT_SPEED) * 1000), 351, 'markup value="351" must match the default');
    assertThrows(() => sliderFractionFromSpeed(1), RangeError);
    assertThrows(() => sliderFractionFromSpeed('abc'), RangeError);
  },
  'the speed shown is exactly the speed used (hand-checkable)'() {
    const explorer = new DeBroglieExplorer();
    for (const f of [0.123, 0.4, 0.777, 0.95]) {
      explorer.setSpeedFromSlider(f);
      const { values, text } = explorer.getSnapshot();
      assert.equal(parseDisplayedNumber(text.speed), values.speed, `slider ${f}: displayed speed differs from the one used`);
    }
  }
});

await run('SIM01 non-relativistic bounds — why the range ends at 7.0e7 m/s', {
  'the fastest allowed speed is inside the project 3% error band, below the speed of light'() {
    const assessment = assessNonRelativisticApproximation(V_MAX);
    assert.ok(assessment.relativeError <= NON_RELATIVISTIC_ERROR_LIMITS.approximate);
    assert.notEqual(assessment.status, 'invalid');
    assert.ok(V_MAX < SPEED_OF_LIGHT);
  },
  'the limit is the largest round speed: within 5% of the speed where the error reaches exactly 3%'() {
    const gamma = 1 + NON_RELATIVISTIC_ERROR_LIMITS.approximate;
    const exact = SPEED_OF_LIGHT * Math.sqrt(1 - 1 / (gamma * gamma));
    assert.ok(V_MAX <= exact, 'the limit must not exceed the 3% speed');
    assert.ok(V_MAX >= 0.95 * exact, `limit ${V_MAX} is much lower than needed (3% speed ${exact})`);
  },
  'every slider position is "valid" or "approximate", never "invalid"'() {
    const seen = new Set();
    const explorer = new DeBroglieExplorer();
    for (let step = 0; step <= 1000; step += 1) {
      explorer.setSpeedFromSlider(step / 1000);
      seen.add(explorer.getSnapshot().approximation.status);
    }
    assert.deepEqual([...seen].sort(), ['approximate', 'valid']);
  },
  'slow speeds report "valid" with an info note, the fastest reports "approximate" with a warning and the error'() {
    const explorer = new DeBroglieExplorer();
    explorer.setSpeed(V_MIN);
    assert.equal(explorer.getSnapshot().approximation.status, 'valid');
    assert.equal(explorer.getSnapshot().approximation.noteKind, 'info');
    explorer.setSpeed(4.0e7);
    assert.equal(explorer.getSnapshot().approximation.status, 'valid');
    explorer.setSpeed(4.5e7);
    assert.equal(explorer.getSnapshot().approximation.status, 'approximate');
    explorer.setSpeed(V_MAX);
    const a = explorer.getSnapshot().approximation;
    assert.equal(a.status, 'approximate');
    assert.equal(a.noteKind, 'warning');
    assert.match(a.noteTh, /2\.8%/);
    assert.match(a.statusLabelTh, /โดยประมาณ/);
  },
  'the reported error and v/c come from the Physics Domain'() {
    const explorer = new DeBroglieExplorer();
    explorer.setSpeed(5e7);
    const expected = assessNonRelativisticApproximation(5e7);
    assert.equal(explorer.getSnapshot().approximation.relativeError, expected.relativeError);
    assert.equal(explorer.getSnapshot().approximation.beta, expected.beta);
  }
});

/** A canvas context that records every call and every drawn point, for deterministic drawing tests. */
function createRecordingRenderer(width, height) {
  const calls = [];
  const target = { measureText: (text) => ({ width: String(text).length * 6 }) };
  const ctx = new Proxy(target, {
    get(t, prop) {
      if (prop in t) return t[prop];
      return (...args) => calls.push({ op: String(prop), args });
    },
    set(t, prop, value) {
      t[prop] = value;
      return true;
    }
  });
  const renderer = Object.assign(Object.create(CanvasRenderer.prototype), { ctx, width, height });
  return { renderer, calls };
}

await run('SIM01 plotter — geometry helpers and drawing', {
  'powers of ten are written with Unicode superscripts'() {
    assert.equal(powerOfTenLabel(-11), '10⁻¹¹');
    assert.equal(powerOfTenLabel(6), '10⁶');
    assert.equal(powerOfTenLabel(0), '10⁰');
  },
  'logFraction is 0 at min, 1 at max, 0.5 at the geometric mean and clamps outside'() {
    assert.equal(logFraction(1e-11, 1e-11, 1e-8), 0);
    assert.equal(logFraction(1e-8, 1e-11, 1e-8), 1);
    assertClose(logFraction(Math.sqrt(1e-11 * 1e-8), 1e-11, 1e-8), 0.5, 1e-12);
    assert.equal(logFraction(1e-20, 1e-11, 1e-8), 0);
    assert.equal(logFraction(1, 1e-11, 1e-8), 1);
  },
  'decade ticks cover the wavelength range'() {
    const { wavelengthRange } = new DeBroglieExplorer().getSnapshot();
    assert.deepEqual(decadeExponents(wavelengthRange.min, wavelengthRange.max), [-11, -10, -9, -8]);
    assert.deepEqual(decadeExponents(1e-10, 1e-8), [-10, -9, -8]);
  },
  'the wavelength range is h/(m·vmax) … h/(m·vmin)'() {
    const { wavelengthRange } = new DeBroglieExplorer().getSnapshot();
    assertClose(wavelengthRange.min, PLANCK_CONSTANT / (ELECTRON_MASS * V_MAX), 1e-12);
    assertClose(wavelengthRange.max, PLANCK_CONSTANT / (ELECTRON_MASS * V_MIN), 1e-12);
  },
  'drawn wavelength grows with λ and stays inside the wave region (phone and desktop widths)'() {
    const { wavelengthRange: range } = new DeBroglieExplorer().getSnapshot();
    for (const region of [172, 234, 560, 944]) {
      let previous = 0;
      for (let i = 0; i <= 50; i += 1) {
        const lambda = range.min * Math.pow(range.max / range.min, i / 50);
        const px = visualWavelengthPx(lambda, range, region);
        assert.ok(px >= 8 - 1e-9 && px <= region * 0.32 + 1e-9, `region ${region}: ${px}px`);
        assert.ok(px > previous, 'must increase with λ');
        previous = px;
      }
      assertClose(visualWavelengthPx(range.min, range, region), Math.max(8, region * 0.045), 1e-12);
      assertClose(visualWavelengthPx(range.max, range, region), Math.max(region * 0.32, Math.max(8, region * 0.045) * 2), 1e-12);
    }
  },
  'drawing never leaves the canvas, labels the true λ and is deterministic'() {
    const explorer = new DeBroglieExplorer();
    for (const [w, h] of [[244, 300], [314, 300], [520, 300], [1068, 340]]) {
      for (const step of [0, 351, 700, 1000]) {
        explorer.setSpeedFromSlider(step / 1000);
        const snapshot = explorer.getSnapshot();

        const first = createRecordingRenderer(w, h);
        new DeBroglieExplorerPlotter(first.renderer).render(snapshot);
        const second = createRecordingRenderer(w, h);
        new DeBroglieExplorerPlotter(second.renderer).render(snapshot);
        assert.deepEqual(first.calls, second.calls, `${w}x${h} step ${step}: drawing must be deterministic`);

        const texts = first.calls.filter((c) => c.op === 'fillText').map((c) => c.args[0]);
        assert.ok(texts.includes(`λ = ${snapshot.text.wavelength} m`), `${w}x${h}: true λ label missing`);
        assert.ok(texts.includes(`v = ${snapshot.text.speed} m/s`), `${w}x${h}: speed label missing`);
        assert.ok(texts.some((t) => t.includes('ไม่ตรงสเกลจริง')), `${w}x${h}: scale disclaimer missing`);

        for (const c of first.calls.filter((call) => call.op === 'lineTo' || call.op === 'moveTo')) {
          const [x, y] = c.args;
          assert.ok(Number.isFinite(x) && Number.isFinite(y), `${w}x${h}: non-finite point`);
          assert.ok(x >= 0 && x <= w && y >= 0 && y <= h, `${w}x${h} step ${step}: point (${x}, ${y}) is outside the canvas`);
        }
      }
    }
  },
  'the wave has more crests at higher speed (the picture follows the variable)'() {
    const explorer = new DeBroglieExplorer();
    const crests = (speed) => {
      explorer.setSpeed(speed);
      const { renderer, calls } = createRecordingRenderer(1068, 340);
      new DeBroglieExplorerPlotter(renderer).render(explorer.getSnapshot());
      const wave = calls.filter((c) => c.op === 'lineTo').map((c) => c.args);
      // Count local minima of y (crests point up on screen) along the longest polyline.
      let count = 0;
      for (let i = 1; i < wave.length - 1; i += 1) {
        if (wave[i][1] < wave[i - 1][1] && wave[i][1] <= wave[i + 1][1] && wave[i][1] < 130) count += 1;
      }
      return count;
    };
    assert.ok(crests(V_MAX) > crests(1e6) && crests(1e6) > crests(V_MIN), 'crest count must increase with speed');
  },
  'plotter resize and destroy delegate to the renderer'() {
    const calls = [];
    const plotter = new DeBroglieExplorerPlotter({ ctx: {}, width: 1, height: 1, resize: () => calls.push('resize'), destroy: () => calls.push('destroy') });
    plotter.resize();
    plotter.destroy();
    assert.deepEqual(calls, ['resize', 'destroy']);
  }
});
