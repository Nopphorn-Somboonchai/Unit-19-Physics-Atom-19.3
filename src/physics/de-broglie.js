/**
 * @file de-broglie.js
 * @description Pure Physics Domain for 19.3.1 — the de Broglie hypothesis.
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 *
 * Model and assumptions
 * ---------------------
 *  - de Broglie relation (general):          λ = h / p
 *  - Non-relativistic momentum (v << c):     p = m v      →  λ = h / (m v)
 *  - From kinetic energy (non-relativistic): p = sqrt(2 m E_k)  →  λ = h / sqrt(2 m E_k)
 *  - Particle accelerated from rest through potential difference V (charge q):
 *        E_k = q V  →  λ = h / sqrt(2 m q V)
 *
 * Limitations
 * -----------
 *  - p = m v is the non-relativistic approximation. It ignores the Lorentz factor
 *    γ = 1 / sqrt(1 − v²/c²). The relative error of p and λ is γ − 1.
 *    Use `assessNonRelativisticApproximation(speed)` to state that error; relativistic
 *    mechanics itself is outside the scope of this unit.
 *  - Inputs are magnitudes (SI units: kg, m/s, kg·m/s, J, V, m). Direction is not modelled.
 *  - Zero momentum (a particle at rest) has no finite wavelength: λ → ∞. Functions return
 *    `Infinity` for this physically meaningful case. Every genuinely invalid input
 *    (non-number, NaN, ±Infinity, negative, or a non-positive mass) throws.
 */

import {
  PLANCK_CONSTANT,
  SPEED_OF_LIGHT,
  NON_RELATIVISTIC_ERROR_LIMITS
} from '../shared/constants.js';
import { requirePositive, requireNonNegative } from './units.js';

/**
 * Linear momentum, non-relativistic approximation: p = m v.
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} speed - Speed v in m/s (≥ 0).
 * @returns {number} Momentum p in kg·m/s.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateMomentum(mass, speed) {
  requirePositive(mass, 'mass');
  requireNonNegative(speed, 'speed');
  return mass * speed;
}

/**
 * de Broglie wavelength from momentum: λ = h / p.
 * @param {number} momentum - Momentum magnitude p in kg·m/s (≥ 0).
 * @returns {number} Wavelength λ in m; `Infinity` when p = 0 (particle at rest).
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateDeBroglieWavelengthFromMomentum(momentum) {
  requireNonNegative(momentum, 'momentum');
  if (momentum === 0) return Infinity;
  return PLANCK_CONSTANT / momentum;
}

/**
 * de Broglie wavelength of a moving particle (non-relativistic): λ = h / (m v).
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} speed - Speed v in m/s (≥ 0).
 * @returns {number} Wavelength λ in m; `Infinity` when v = 0.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateDeBroglieWavelength(mass, speed) {
  return calculateDeBroglieWavelengthFromMomentum(calculateMomentum(mass, speed));
}

/**
 * Mass of a particle from its de Broglie wavelength and speed: m = h / (λ v).
 * @param {number} wavelength - λ in m (> 0).
 * @param {number} speed - Speed v in m/s (> 0; v = 0 leaves the mass undetermined).
 * @returns {number} Mass m in kg.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateMassFromWavelength(wavelength, speed) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(speed, 'speed');
  return PLANCK_CONSTANT / (wavelength * speed);
}

/**
 * Speed from kinetic energy, non-relativistic: v = sqrt(2 E_k / m).
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} kineticEnergy - E_k in J (≥ 0).
 * @returns {number} Speed v in m/s.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateSpeedFromKineticEnergy(mass, kineticEnergy) {
  requirePositive(mass, 'mass');
  requireNonNegative(kineticEnergy, 'kineticEnergy');
  return Math.sqrt((2 * kineticEnergy) / mass);
}

/**
 * de Broglie wavelength from kinetic energy (non-relativistic): λ = h / sqrt(2 m E_k).
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} kineticEnergy - E_k in J (≥ 0).
 * @returns {number} Wavelength λ in m; `Infinity` when E_k = 0.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateDeBroglieWavelengthFromKineticEnergy(mass, kineticEnergy) {
  requirePositive(mass, 'mass');
  requireNonNegative(kineticEnergy, 'kineticEnergy');
  return calculateDeBroglieWavelengthFromMomentum(Math.sqrt(2 * mass * kineticEnergy));
}

/**
 * de Broglie wavelength of a charged particle accelerated from rest through a potential
 * difference V (non-relativistic): λ = h / sqrt(2 m q V).
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} charge - Magnitude of charge q in C (> 0).
 * @param {number} voltage - Accelerating potential difference V in volts (≥ 0).
 * @returns {number} Wavelength λ in m; `Infinity` when V = 0.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateAcceleratedParticleWavelength(mass, charge, voltage) {
  requirePositive(mass, 'mass');
  requirePositive(charge, 'charge');
  requireNonNegative(voltage, 'voltage');
  return calculateDeBroglieWavelengthFromKineticEnergy(mass, charge * voltage);
}

/**
 * Assess how well the non-relativistic formula p = m v describes a particle of a given speed.
 * The relative error of p (and of λ) is γ − 1 with γ = 1 / sqrt(1 − β²), β = v / c.
 * Bands are defined in NON_RELATIVISTIC_ERROR_LIMITS.
 *
 * @param {number} speed - Speed v in m/s (0 ≤ v < c).
 * @returns {{ beta: number, gamma: number, relativeError: number,
 *             status: 'valid' | 'approximate' | 'invalid' }}
 * @throws {TypeError|RangeError} For invalid inputs, including v ≥ c.
 */
export function assessNonRelativisticApproximation(speed) {
  requireNonNegative(speed, 'speed');
  if (speed >= SPEED_OF_LIGHT) {
    throw new RangeError(`speed must be less than the speed of light (received: ${speed} m/s)`);
  }
  const beta = speed / SPEED_OF_LIGHT;
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const relativeError = gamma - 1;

  let status = 'invalid';
  if (relativeError <= NON_RELATIVISTIC_ERROR_LIMITS.valid) status = 'valid';
  else if (relativeError <= NON_RELATIVISTIC_ERROR_LIMITS.approximate) status = 'approximate';

  return { beta, gamma, relativeError, status };
}
