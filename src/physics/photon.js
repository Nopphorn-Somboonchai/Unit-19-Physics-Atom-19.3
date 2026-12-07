/**
 * @file photon.js
 * @description Pure Physics Domain: photon energy and momentum (recap from 19.2 and the bridge
 * to de Broglie's hypothesis in 19.3).
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 *
 *   E = h f = h c / λ          (photon energy, recapped from 19.2)
 *   p = h / λ = E / c          (photon momentum — the same λ = h/p form that de Broglie
 *                               proposed for matter)
 *
 * Units: Hz, m, J, kg·m/s. Photon momentum is supplementary enrichment for the 19.3 bridge
 * (Owner decision D04: retained; see PROJECT_STATE.md, Owner Decision Register).
 */

import { PLANCK_CONSTANT, SPEED_OF_LIGHT } from '../shared/constants.js';
import { requirePositive } from './units.js';

/**
 * Photon energy from frequency: E = h f.
 * @param {number} frequency - f in Hz (> 0).
 * @returns {number} E in J.
 * @throws {TypeError|RangeError}
 */
export function calculatePhotonEnergy(frequency) {
  requirePositive(frequency, 'frequency');
  return PLANCK_CONSTANT * frequency;
}

/**
 * Photon energy from wavelength in vacuum: E = h c / λ.
 * @param {number} wavelength - λ in m (> 0).
 * @returns {number} E in J.
 * @throws {TypeError|RangeError}
 */
export function calculatePhotonEnergyFromWavelength(wavelength) {
  requirePositive(wavelength, 'wavelength');
  return (PLANCK_CONSTANT * SPEED_OF_LIGHT) / wavelength;
}

/**
 * Photon momentum from wavelength in vacuum: p = h / λ.
 * @param {number} wavelength - λ in m (> 0).
 * @returns {number} p in kg·m/s.
 * @throws {TypeError|RangeError}
 */
export function calculatePhotonMomentum(wavelength) {
  requirePositive(wavelength, 'wavelength');
  return PLANCK_CONSTANT / wavelength;
}

/**
 * Photon momentum from energy: p = E / c.
 * @param {number} energy - E in J (> 0).
 * @returns {number} p in kg·m/s.
 * @throws {TypeError|RangeError}
 */
export function calculatePhotonMomentumFromEnergy(energy) {
  requirePositive(energy, 'energy');
  return energy / SPEED_OF_LIGHT;
}
