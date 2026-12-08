/**
 * @file davisson-germer.js
 * @description Pure Physics Domain for the Davisson–Germer experiment (INFO01, 19.3.1).
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 * It COMPOSES the existing de Broglie module (`de-broglie.js`); no wavelength formula is repeated.
 *
 * Model and assumptions
 * ---------------------
 *  1. Electrons leave the gun at rest and are accelerated through a potential difference V:
 *         E_k = e V                       (kinetic energy gained)
 *  2. Non-relativistic momentum (v << c; v is below 2% of c for V <= 100 V):
 *         p = m v = sqrt(2 m E_k)
 *  3. de Broglie wavelength:
 *         λ = h / p = h / sqrt(2 m e V)
 *  4. The beam strikes the nickel crystal along the surface normal. The atoms of the top layer
 *     form parallel rows a distance D apart, which act as a reflection diffraction grating.
 *     Waves scattered from neighbouring rows reinforce each other in the direction φ (measured
 *     from the incident beam line, i.e. from the surface normal) when the path difference is a
 *     whole number of wavelengths:
 *         D sin φ = n λ          (n = 1, 2, 3, …)
 *     A maximum therefore exists only while n λ <= D (sin φ cannot exceed 1).
 *  5. Conversely, a measured maximum at φ gives λ = D sin φ / n.
 *
 * Limitations
 * -----------
 *  - This is the simplified surface-grating picture used in Grade 12 textbooks. It predicts
 *    WHERE the maxima are. It does not predict how strong they are: in the real experiment the
 *    electrons also penetrate a few atomic layers, so the height of a maximum changes with V
 *    (it is strongest near 54 V). Relativistic mechanics is outside the scope of the unit.
 *  - Inputs are magnitudes in SI units (kg, C, V, m, J, kg·m/s). Angles are in radians here;
 *    `radiansToDegrees` is provided for display. Every genuinely invalid input throws.
 */

import {
  calculateMomentum,
  calculateSpeedFromKineticEnergy,
  calculateDeBroglieWavelengthFromMomentum
} from './de-broglie.js';
import { requirePositive, requireNonNegative, requireFiniteNumber } from './units.js';

/**
 * @param {number} radians
 * @returns {number} Degrees.
 * @throws {TypeError} For a non-finite number.
 */
export function radiansToDegrees(radians) {
  requireFiniteNumber(radians, 'radians');
  return (radians * 180) / Math.PI;
}

/**
 * @param {number} degrees
 * @returns {number} Radians.
 * @throws {TypeError} For a non-finite number.
 */
export function degreesToRadians(degrees) {
  requireFiniteNumber(degrees, 'degrees');
  return (degrees * Math.PI) / 180;
}

/**
 * Kinetic energy gained by a charge accelerated from rest through a potential difference:
 * E_k = q V.
 * @param {number} charge - Magnitude of the charge q in C (> 0).
 * @param {number} voltage - Accelerating potential difference V in volts (≥ 0).
 * @returns {number} E_k in J.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateAcceleratedKineticEnergy(charge, voltage) {
  requirePositive(charge, 'charge');
  requireNonNegative(voltage, 'voltage');
  return charge * voltage;
}

/**
 * Momentum from kinetic energy (non-relativistic): p = sqrt(2 m E_k).
 * Computed through the existing speed and momentum functions: v = sqrt(2 E_k / m), p = m v.
 * @param {number} mass - Mass m in kg (> 0).
 * @param {number} kineticEnergy - E_k in J (≥ 0).
 * @returns {number} Momentum p in kg·m/s.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateMomentumFromKineticEnergy(mass, kineticEnergy) {
  const speed = calculateSpeedFromKineticEnergy(mass, kineticEnergy);
  return calculateMomentum(mass, speed);
}

/**
 * Everything that follows from the accelerating voltage, in the order a learner computes it:
 * V → E_k = eV → v → p = sqrt(2 m E_k) → λ = h/p.
 *
 * @param {number} mass - Particle mass m in kg (> 0).
 * @param {number} charge - Magnitude of the particle charge q in C (> 0).
 * @param {number} voltage - Accelerating potential difference V in volts (> 0; V = 0 gives λ → ∞).
 * @returns {{ voltage: number, kineticEnergy: number, speed: number, momentum: number, wavelength: number }}
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateBeamFromVoltage(mass, charge, voltage) {
  requirePositive(mass, 'mass');
  requirePositive(charge, 'charge');
  requirePositive(voltage, 'voltage');
  const kineticEnergy = calculateAcceleratedKineticEnergy(charge, voltage);
  const speed = calculateSpeedFromKineticEnergy(mass, kineticEnergy);
  const momentum = calculateMomentum(mass, speed);
  const wavelength = calculateDeBroglieWavelengthFromMomentum(momentum);
  return { voltage, kineticEnergy, speed, momentum, wavelength };
}

/**
 * Angle of the n-th diffraction maximum of the surface-row grating: D sin φ = n λ.
 * @param {number} order - n, an integer ≥ 1.
 * @param {number} wavelength - λ in m (> 0).
 * @param {number} spacing - Row spacing D in m (> 0).
 * @returns {number | null} φ in radians (0 < φ ≤ π/2), or `null` when n λ > D (no such maximum).
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateGratingMaximumAngle(order, wavelength, spacing) {
  requireFiniteNumber(order, 'order');
  if (!Number.isInteger(order) || order < 1) {
    throw new RangeError(`order must be an integer of at least 1 (received: ${order})`);
  }
  requirePositive(wavelength, 'wavelength');
  requirePositive(spacing, 'spacing');
  const sine = (order * wavelength) / spacing;
  if (sine > 1) return null;
  return Math.asin(sine);
}

/**
 * Every diffraction maximum that exists (n λ <= D), from the first order outwards.
 * @param {number} wavelength - λ in m (> 0).
 * @param {number} spacing - Row spacing D in m (> 0).
 * @returns {{ order: number, angle: number }[]} Angles in radians; empty when λ > D.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function listGratingMaxima(wavelength, spacing) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(spacing, 'spacing');
  const maxima = [];
  for (let order = 1; order * wavelength <= spacing; order += 1) {
    maxima.push({ order, angle: calculateGratingMaximumAngle(order, wavelength, spacing) });
  }
  return maxima;
}

/**
 * Wavelength implied by a measured maximum: λ = D sin φ / n.
 * @param {number} angle - φ in radians, 0 < φ ≤ π/2.
 * @param {number} spacing - Row spacing D in m (> 0).
 * @param {number} [order=1] - n, an integer ≥ 1.
 * @returns {number} λ in m.
 * @throws {TypeError|RangeError} For invalid inputs.
 */
export function calculateWavelengthFromGratingAngle(angle, spacing, order = 1) {
  requirePositive(angle, 'angle');
  if (angle > Math.PI / 2) {
    throw new RangeError(`angle must not exceed 90° (received: ${radiansToDegrees(angle)}°)`);
  }
  requirePositive(spacing, 'spacing');
  requireFiniteNumber(order, 'order');
  if (!Number.isInteger(order) || order < 1) {
    throw new RangeError(`order must be an integer of at least 1 (received: ${order})`);
  }
  return (spacing * Math.sin(angle)) / order;
}
