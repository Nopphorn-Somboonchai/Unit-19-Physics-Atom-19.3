/**
 * @file units.js
 * @description Pure unit-conversion and input-guard helpers for the Unit 19.3 Physics Domain.
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 */

import { EV_TO_JOULES } from '../shared/constants.js';

/**
 * Require a finite number. NaN, ±Infinity, strings, null and undefined are rejected
 * rather than silently coerced.
 * @param {unknown} value
 * @param {string} name - Parameter name used in the error message.
 * @returns {number}
 * @throws {TypeError}
 */
export function requireFiniteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number (received: ${String(value)})`);
  }
  return value;
}

/**
 * Require a finite number strictly greater than zero.
 * @param {unknown} value
 * @param {string} name
 * @returns {number}
 * @throws {TypeError|RangeError}
 */
export function requirePositive(value, name) {
  requireFiniteNumber(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be greater than zero (received: ${value})`);
  }
  return value;
}

/**
 * Require a finite number greater than or equal to zero.
 * @param {unknown} value
 * @param {string} name
 * @returns {number}
 * @throws {TypeError|RangeError}
 */
export function requireNonNegative(value, name) {
  requireFiniteNumber(value, name);
  if (value < 0) {
    throw new RangeError(`${name} must not be negative (received: ${value})`);
  }
  return value;
}

/**
 * Convert energy from electron-volts to joules: E(J) = E(eV) × 1.602 × 10^-19.
 * @param {number} energyEV - Energy in eV (must be finite).
 * @returns {number} Energy in J.
 */
export function electronvoltsToJoules(energyEV) {
  requireFiniteNumber(energyEV, 'energyEV');
  return energyEV * EV_TO_JOULES;
}

/**
 * Convert energy from joules to electron-volts: E(eV) = E(J) / 1.602 × 10^-19.
 * @param {number} energyJ - Energy in J (must be finite).
 * @returns {number} Energy in eV.
 */
export function joulesToElectronvolts(energyJ) {
  requireFiniteNumber(energyJ, 'energyJ');
  return energyJ / EV_TO_JOULES;
}

/**
 * Convert speed from km/h to m/s: v(m/s) = v(km/h) ÷ 3.6.
 * @param {number} speedKmPerHour - Speed in km/h (must be finite).
 * @returns {number} Speed in m/s.
 */
export function kilometresPerHourToMetresPerSecond(speedKmPerHour) {
  requireFiniteNumber(speedKmPerHour, 'speedKmPerHour');
  return speedKmPerHour / 3.6;
}
