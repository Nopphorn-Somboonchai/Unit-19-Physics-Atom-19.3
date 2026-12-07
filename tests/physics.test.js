/**
 * @file physics.test.js
 * @description Tests for the Physics Domain (src/physics/) and the worked-example Application
 * Service. Textbook answers come from the Physics Book 6 (IPST) answer key for exercise 19.3:
 * item 1 (proton), item 2 (racing car), item 3 (mosquito, mass from λ), item 4 (ball).
 * Items 5–6 are not in the supplied answer key and are intentionally not invented.
 * The 54 V and 10 kV electron examples are developer-added (not textbook exercises).
 */

import { run, assert, assertClose, assertThrows } from './helpers/harness.js';
import {
  PLANCK_CONSTANT,
  SPEED_OF_LIGHT,
  ELEMENTARY_CHARGE,
  ELECTRON_MASS,
  PROTON_MASS,
  EV_TO_JOULES,
  JOULES_TO_EV,
  NON_RELATIVISTIC_ERROR_LIMITS
} from '../src/shared/constants.js';
import {
  calculateMomentum,
  calculateDeBroglieWavelengthFromMomentum,
  calculateDeBroglieWavelength,
  calculateMassFromWavelength,
  calculateSpeedFromKineticEnergy,
  calculateDeBroglieWavelengthFromKineticEnergy,
  calculateAcceleratedParticleWavelength,
  assessNonRelativisticApproximation
} from '../src/physics/de-broglie.js';
import {
  calculatePhotonEnergy,
  calculatePhotonEnergyFromWavelength,
  calculatePhotonMomentum,
  calculatePhotonMomentumFromEnergy
} from '../src/physics/photon.js';
import {
  electronvoltsToJoules,
  joulesToElectronvolts,
  kilometresPerHourToMetresPerSecond
} from '../src/physics/units.js';
import {
  buildWorkedExample,
  buildWavelengthScale,
  listWorkedExampleIds,
  describeApproximation
} from '../src/application/worked-examples.js';

const INVALID_NON_NUMBERS = [NaN, Infinity, -Infinity, '5', null, undefined, {}, true];

await run('Physics Domain — constants', {
  'IPST learning values are unchanged from the Unit 19.2 baseline'() {
    assert.equal(PLANCK_CONSTANT, 6.626e-34);
    assert.equal(SPEED_OF_LIGHT, 3.0e8);
    assert.equal(ELEMENTARY_CHARGE, 1.602e-19);
    assert.equal(ELECTRON_MASS, 9.109e-31);
    assert.equal(PROTON_MASS, 1.67e-27);
  },
  'eV conversion constants are consistent'() {
    assert.equal(EV_TO_JOULES, ELEMENTARY_CHARGE);
    assertClose(EV_TO_JOULES * JOULES_TO_EV, 1, 1e-12);
  },
  'non-relativistic error bands are 1% and 3% and frozen'() {
    assert.equal(NON_RELATIVISTIC_ERROR_LIMITS.valid, 0.01);
    assert.equal(NON_RELATIVISTIC_ERROR_LIMITS.approximate, 0.03);
    assert.ok(Object.isFrozen(NON_RELATIVISTIC_ERROR_LIMITS));
  }
});

await run('Physics Domain — de Broglie relation λ = h/p', {
  'momentum p = m v'() {
    assertClose(calculateMomentum(650, 300 / 3.6), 650 * (300 / 3.6));
    assert.equal(calculateMomentum(2, 0), 0);
  },
  'λ = h/p'() {
    assertClose(calculateDeBroglieWavelengthFromMomentum(1e-24), PLANCK_CONSTANT / 1e-24);
  },
  'λ = h/(mv) equals λ = h/p with p = mv'() {
    const m = 3.2e-3;
    const v = 12.5;
    assertClose(
      calculateDeBroglieWavelength(m, v),
      calculateDeBroglieWavelengthFromMomentum(calculateMomentum(m, v))
    );
  },
  'textbook 19.3 item 1: proton 1.67e-27 kg at 5.00e7 m/s -> 7.94e-15 m'() {
    assertClose(calculateDeBroglieWavelength(PROTON_MASS, 5.0e7), 7.94e-15, 0.001);
  },
  'textbook 19.3 item 2: 650 kg car at 300 km/h -> 1.22e-38 m'() {
    const v = kilometresPerHourToMetresPerSecond(300);
    assertClose(v, 250 / 3, 1e-12);
    assertClose(calculateDeBroglieWavelength(650, v), 1.22e-38, 0.003);
  },
  'textbook 19.3 item 3: mosquito at 0.05 m/s with λ = 2.60e-27 m -> m = 5.1 mg (mass from wavelength)'() {
    const mass = calculateMassFromWavelength(2.60e-27, 0.05);
    assertClose(mass, 5.1e-6, 0.01); // textbook: 5.1 × 10^-6 kg
    assert.equal((mass * 1e6).toFixed(1), '5.1'); // milligrams
    assertClose(calculateDeBroglieWavelength(mass, 0.05), 2.60e-27, 1e-12); // forward check
  },
  'textbook 19.3 item 4: 0.40 kg ball at 10 m/s -> 1.7e-34 m'() {
    const lambda = calculateDeBroglieWavelength(0.40, 10);
    assertClose(lambda, PLANCK_CONSTANT / 4, 1e-12); // p = 0.40 × 10 = 4.0 kg·m/s
    assert.equal(lambda.toPrecision(2), '1.7e-34');
  },
  'developer example (not a textbook exercise): electron accelerated through 54 V -> 0.167 nm'() {
    const lambda = calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 54);
    assertClose(lambda, 1.669e-10, 0.001);
    assert.equal((lambda * 1e9).toFixed(3), '0.167');
  },
  'electron at 10 kV: λ ≈ 1.23e-11 m, far shorter than 500 nm green light'() {
    const lambda = calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 1.0e4);
    assertClose(lambda, 1.2265e-11, 0.001);
    assert.ok(500e-9 / lambda > 4e4);
  },
  'kinetic-energy route equals the speed route: h/sqrt(2mE) == h/(mv)'() {
    const m = ELECTRON_MASS;
    const ek = 3.0e-18;
    const v = calculateSpeedFromKineticEnergy(m, ek);
    assertClose(calculateDeBroglieWavelengthFromKineticEnergy(m, ek), calculateDeBroglieWavelength(m, v));
  },
  'accelerated-particle route equals eV kinetic energy route'() {
    assertClose(
      calculateAcceleratedParticleWavelength(PROTON_MASS, ELEMENTARY_CHARGE, 100),
      calculateDeBroglieWavelengthFromKineticEnergy(PROTON_MASS, ELEMENTARY_CHARGE * 100)
    );
  },
  'mass recovered from wavelength and speed (round trip)'() {
    const lambda = calculateDeBroglieWavelength(PROTON_MASS, 5.0e7);
    assertClose(calculateMassFromWavelength(lambda, 5.0e7), PROTON_MASS, 1e-12);
  }
});

await run('Physics Domain — scaling relations (PART B reasoning)', {
  'doubling the momentum halves the wavelength'() {
    const p = 4.2e-24;
    assertClose(
      calculateDeBroglieWavelengthFromMomentum(2 * p),
      calculateDeBroglieWavelengthFromMomentum(p) / 2
    );
  },
  'equal speed: λ_e / λ_p = m_p / m_e'() {
    const v = 1.0e5;
    assertClose(
      calculateDeBroglieWavelength(ELECTRON_MASS, v) / calculateDeBroglieWavelength(PROTON_MASS, v),
      PROTON_MASS / ELECTRON_MASS,
      1e-12
    );
  },
  'equal momentum: wavelengths are equal for any mass'() {
    const p = 5.0e-24;
    const lambdaElectron = calculateDeBroglieWavelengthFromMomentum(p);
    const lambdaProton = calculateDeBroglieWavelengthFromMomentum(p);
    assert.equal(lambdaElectron, lambdaProton);
  },
  'equal kinetic energy: λ_e / λ_p = sqrt(m_p / m_e) ≈ 43'() {
    const ek = 1.0e-17;
    const ratio =
      calculateDeBroglieWavelengthFromKineticEnergy(ELECTRON_MASS, ek) /
      calculateDeBroglieWavelengthFromKineticEnergy(PROTON_MASS, ek);
    assertClose(ratio, Math.sqrt(PROTON_MASS / ELECTRON_MASS), 1e-12);
    assert.equal(Math.round(ratio), 43);
  },
  'everyday objects have a wavelength far below the nucleus size; electrons near atomic spacing'() {
    assert.ok(calculateDeBroglieWavelength(0.40, 10) < 1e-15 * 1e-15);
    const lambdaElectron = calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 54);
    assert.ok(lambdaElectron > 1e-11 && lambdaElectron < 1e-9);
  }
});

await run('Physics Domain — boundary and invalid input', {
  'zero speed or zero momentum gives an infinite wavelength (not a crash, not 0)'() {
    assert.equal(calculateDeBroglieWavelength(1, 0), Infinity);
    assert.equal(calculateDeBroglieWavelengthFromMomentum(0), Infinity);
    assert.equal(calculateDeBroglieWavelengthFromKineticEnergy(ELECTRON_MASS, 0), Infinity);
    assert.equal(calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 0), Infinity);
  },
  'mass must be a positive number'() {
    assertThrows(() => calculateDeBroglieWavelength(0, 10), RangeError, 'mass 0');
    assertThrows(() => calculateDeBroglieWavelength(-1, 10), RangeError, 'negative mass');
    assertThrows(() => calculateMomentum(0, 10), RangeError, 'momentum mass 0');
  },
  'negative speed, momentum, energy or voltage are rejected'() {
    assertThrows(() => calculateDeBroglieWavelength(1, -5), RangeError, 'negative speed');
    assertThrows(() => calculateDeBroglieWavelengthFromMomentum(-1e-24), RangeError, 'negative p');
    assertThrows(() => calculateDeBroglieWavelengthFromKineticEnergy(1, -1), RangeError, 'negative E');
    assertThrows(() => calculateAcceleratedParticleWavelength(1, 1, -5), RangeError, 'negative V');
  },
  'non-numeric, NaN and non-finite inputs throw TypeError for every entry point'() {
    for (const bad of INVALID_NON_NUMBERS) {
      assertThrows(() => calculateDeBroglieWavelength(bad, 10), TypeError, `mass ${String(bad)}`);
      assertThrows(() => calculateDeBroglieWavelength(1, bad), TypeError, `speed ${String(bad)}`);
      assertThrows(() => calculateDeBroglieWavelengthFromMomentum(bad), TypeError, `p ${String(bad)}`);
      assertThrows(() => calculateAcceleratedParticleWavelength(1, 1, bad), TypeError, `V ${String(bad)}`);
      assertThrows(() => calculateMassFromWavelength(bad, 1), TypeError, `λ ${String(bad)}`);
      assertThrows(() => assessNonRelativisticApproximation(bad), TypeError, `assess ${String(bad)}`);
    }
  },
  'mass from wavelength requires positive wavelength and speed'() {
    assertThrows(() => calculateMassFromWavelength(0, 5), RangeError);
    assertThrows(() => calculateMassFromWavelength(1e-10, 0), RangeError);
  },
  'results are always finite, positive numbers for valid inputs'() {
    const lambda = calculateDeBroglieWavelength(1e-31, 1e3);
    assert.ok(Number.isFinite(lambda) && lambda > 0);
  }
});

await run('Physics Domain — non-relativistic approximation (p = mv)', {
  'at rest the error is zero and the formula is valid'() {
    const r = assessNonRelativisticApproximation(0);
    assert.equal(r.beta, 0);
    assert.equal(r.gamma, 1);
    assert.equal(r.relativeError, 0);
    assert.equal(r.status, 'valid');
  },
  'v = 0.1c: error ≈ 0.50%, valid'() {
    const r = assessNonRelativisticApproximation(0.1 * SPEED_OF_LIGHT);
    assertClose(r.relativeError, 1 / Math.sqrt(0.99) - 1, 1e-9);
    assert.equal((r.relativeError * 100).toFixed(2), '0.50');
    assert.equal(r.status, 'valid');
  },
  'v = 0.2c: error ≈ 2.06%, approximate'() {
    const r = assessNonRelativisticApproximation(0.2 * SPEED_OF_LIGHT);
    assert.equal((r.relativeError * 100).toFixed(2), '2.06');
    assert.equal(r.status, 'approximate');
  },
  'v = 0.5c: error ≈ 15.5%, invalid'() {
    const r = assessNonRelativisticApproximation(0.5 * SPEED_OF_LIGHT);
    assert.equal((r.relativeError * 100).toFixed(1), '15.5');
    assert.equal(r.status, 'invalid');
  },
  'band boundaries sit at 1% and 3% of relative error'() {
    const betaAt = (error) => Math.sqrt(1 - 1 / (1 + error) ** 2);
    assert.equal(assessNonRelativisticApproximation(betaAt(0.0099) * SPEED_OF_LIGHT).status, 'valid');
    assert.equal(assessNonRelativisticApproximation(betaAt(0.0101) * SPEED_OF_LIGHT).status, 'approximate');
    assert.equal(assessNonRelativisticApproximation(betaAt(0.0299) * SPEED_OF_LIGHT).status, 'approximate');
    assert.equal(assessNonRelativisticApproximation(betaAt(0.0301) * SPEED_OF_LIGHT).status, 'invalid');
  },
  'speed at or above c is rejected rather than computed'() {
    assertThrows(() => assessNonRelativisticApproximation(SPEED_OF_LIGHT), RangeError, 'v = c');
    assertThrows(() => assessNonRelativisticApproximation(2 * SPEED_OF_LIGHT), RangeError, 'v > c');
    assertThrows(() => assessNonRelativisticApproximation(-1), RangeError, 'v < 0');
  },
  'relative error of λ equals relative error of p (γ − 1)'() {
    const v = 0.2 * SPEED_OF_LIGHT;
    const { gamma, relativeError } = assessNonRelativisticApproximation(v);
    const nonRelativistic = calculateDeBroglieWavelength(ELECTRON_MASS, v);
    const relativistic = PLANCK_CONSTANT / (gamma * ELECTRON_MASS * v);
    assertClose((nonRelativistic - relativistic) / relativistic, relativeError, 1e-9);
  }
});

await run('Physics Domain — photon bridge (E = hf, p = h/λ)', {
  'E = hf and E = hc/λ agree'() {
    const f = 5.0e14;
    const lambda = SPEED_OF_LIGHT / f;
    assertClose(calculatePhotonEnergy(f), calculatePhotonEnergyFromWavelength(lambda), 1e-12);
  },
  'p = h/λ equals E/c (same λ = h/p form as de Broglie)'() {
    const lambda = 500e-9;
    const p = calculatePhotonMomentum(lambda);
    assertClose(p, PLANCK_CONSTANT / lambda);
    assertClose(p, calculatePhotonMomentumFromEnergy(calculatePhotonEnergyFromWavelength(lambda)), 1e-12);
    assertClose(calculateDeBroglieWavelengthFromMomentum(p), lambda, 1e-12);
  },
  'invalid photon inputs throw'() {
    assertThrows(() => calculatePhotonEnergy(0), RangeError);
    assertThrows(() => calculatePhotonEnergy(NaN), TypeError);
    assertThrows(() => calculatePhotonMomentum(-1e-9), RangeError);
    assertThrows(() => calculatePhotonMomentumFromEnergy('x'), TypeError);
  }
});

await run('Physics Domain — unit helpers', {
  'eV <-> J round trip'() {
    assertClose(electronvoltsToJoules(54), 54 * 1.602e-19);
    assertClose(joulesToElectronvolts(electronvoltsToJoules(54)), 54, 1e-12);
  },
  'km/h to m/s divides by 3.6'() {
    assertClose(kilometresPerHourToMetresPerSecond(36), 10);
  },
  'helpers reject non-finite input'() {
    assertThrows(() => electronvoltsToJoules(NaN), TypeError);
    assertThrows(() => kilometresPerHourToMetresPerSecond('300'), TypeError);
  }
});

await run('Application Service — worked examples', {
  'five examples are registered'() {
    assert.deepEqual(
      [...listWorkedExampleIds()].sort(),
      ['ball', 'electron-54v', 'electron-microscope-10kv', 'proton', 'race-car']
    );
  },
  'every example has given values, steps with units check, answer and notes'() {
    for (const id of listWorkedExampleIds()) {
      const ex = buildWorkedExample(id);
      assert.equal(ex.id, id);
      assert.ok(ex.titleTh.length > 0 && ex.problemTh.length > 0, `${id} text`);
      assert.ok(ex.given.length >= 3, `${id} given`);
      assert.ok(ex.steps.length >= 3, `${id} steps`);
      assert.ok(ex.steps.some((s) => s.labelTh === 'ตรวจสอบหน่วย'), `${id} unit check`);
      assert.ok(Number.isFinite(ex.answer.wavelength) && ex.answer.wavelength > 0, `${id} wavelength`);
      assert.match(ex.answer.latex, /\\text\{m\}/, `${id} answer carries a unit`);
      assert.ok(ex.notes.length >= 1, `${id} notes`);
    }
  },
  'worked-example answers match the physics module and the textbook'() {
    assertClose(buildWorkedExample('proton').answer.wavelength, 7.94e-15, 0.001);
    assertClose(buildWorkedExample('race-car').answer.wavelength, 1.22e-38, 0.003);
    assertClose(buildWorkedExample('ball').answer.wavelength, PLANCK_CONSTANT / 4, 1e-12);
    assertClose(buildWorkedExample('electron-54v').answer.wavelength, 1.669e-10, 0.001);
    assertClose(buildWorkedExample('electron-microscope-10kv').answer.wavelength, 1.2265e-11, 0.001);
  },
  'rendered answer text uses the stated significant figures'() {
    assert.match(buildWorkedExample('proton').answer.latex, /7\.94 \\times 10\^\{-15\}/);
    assert.match(buildWorkedExample('race-car').answer.latex, /1\.22 \\times 10\^\{-38\}/);
    assert.match(buildWorkedExample('ball').answer.latex, /1\.7 \\times 10\^\{-34\}/);
    assert.match(buildWorkedExample('electron-54v').answer.latex, /0\.167\\ \\text\{nm\}/);
  },
  'the proton example warns that p = mv is only approximate (β ≈ 0.167)'() {
    const ex = buildWorkedExample('proton');
    assertClose(ex.assessment.beta, 5.0e7 / SPEED_OF_LIGHT, 1e-12);
    assert.equal(ex.assessment.status, 'approximate');
    assert.ok(ex.notes.some((n) => n.kind === 'warning'));
  },
  'everyday-object examples are valid non-relativistic cases'() {
    assert.equal(buildWorkedExample('ball').assessment.status, 'valid');
    assert.equal(buildWorkedExample('race-car').assessment.status, 'valid');
  },
  'unknown ids throw instead of falling back'() {
    assertThrows(() => buildWorkedExample('nope'), RangeError);
    assertThrows(() => buildWorkedExample(undefined), RangeError);
    assertThrows(() => buildWorkedExample('toString'), RangeError, 'prototype property name');
    assertThrows(() => buildWorkedExample('__proto__'), RangeError);
  },
  'approximation text covers all three bands without NaN or undefined'() {
    for (const speed of [0, 0.1 * SPEED_OF_LIGHT, 0.2 * SPEED_OF_LIGHT, 0.5 * SPEED_OF_LIGHT]) {
      const note = describeApproximation(assessNonRelativisticApproximation(speed));
      assert.ok(['info', 'warning'].includes(note.kind));
      assert.doesNotMatch(note.textTh, /NaN|undefined|Infinity/);
    }
  },
  'wavelength scale is sorted longest first and shares values with the examples'() {
    const scale = buildWavelengthScale();
    for (let i = 1; i < scale.length; i += 1) {
      assert.ok(scale[i - 1].length >= scale[i].length, 'sorted descending');
    }
    const byId = Object.fromEntries(scale.map((item) => [item.id, item]));
    assert.equal(byId['proton'].length, buildWorkedExample('proton').answer.wavelength);
    assert.equal(byId['race-car'].length, buildWorkedExample('race-car').answer.wavelength);
    assert.equal(byId['atom'].kind, 'reference');
    assert.equal(byId['nucleus'].kind, 'reference');
    assert.ok(byId['race-car'].length < byId['nucleus'].length, 'car wavelength below nucleus size');
    assert.ok(scale.every((item) => Number.isFinite(item.exponent)));
  }
});
