/**
 * @file double-slit.js
 * @description Pure Physics Domain for SIM02 — the double-slit experiment with single particles.
 * Zero DOM/Canvas/Storage/Network/KaTeX dependencies (Architecture-Enforcement.md).
 *
 * Model and assumptions
 * ---------------------
 *  - Far-field (Fraunhofer) diffraction by two identical slits of width a, centre-to-centre
 *    separation d, and a screen at distance L (L >> d²/λ, so the screen is "far").
 *  - A point on the screen at height y (measured from the centre line) lies at angle θ with
 *        sin θ = y / sqrt(y² + L²)
 *  - Relative intensity (central maximum = 1):
 *        I(y) = cos²(β) · [ sin(α) / α ]²      β = π d sin θ / λ,   α = π a sin θ / λ
 *    The cos² factor is the two-slit interference; the sinc² factor is the diffraction of one
 *    slit and makes the bright fringes fade away from the centre.
 *  - Bright fringes:  d sin θ = m λ  (m = 0, ±1, ±2, …).  For small angles the fringes are
 *    evenly spaced:  Δy = λ L / d.
 *  - Quantum interpretation used by the simulation: I(y) is proportional to the PROBABILITY
 *    of detecting ONE particle at y. Each particle is detected once, at one place; the pattern
 *    appears only after many particles. The simulation draws positions from this distribution.
 *
 * Limitations
 * -----------
 *  - Inputs are magnitudes in SI units (m). Slits are idealised (no wall thickness, no
 *    particle–wall interaction, identical slits, monochromatic particles).
 *  - Only one direction (y) is modelled; the slits are long compared with their width.
 */

import { requirePositive, requireFiniteNumber } from './units.js';

/** Validate the geometry used by every function in this module. */
function requireGeometry({ wavelength, slitSeparation, slitWidth, screenDistance }) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(slitSeparation, 'slitSeparation');
  requirePositive(slitWidth, 'slitWidth');
  requirePositive(screenDistance, 'screenDistance');
  if (slitWidth > slitSeparation) {
    throw new RangeError('slitWidth must not exceed slitSeparation (the slits would overlap)');
  }
}

/**
 * Spacing between neighbouring bright fringes for small angles: Δy = λ L / d.
 * @param {number} wavelength - λ in m (> 0).
 * @param {number} screenDistance - L in m (> 0).
 * @param {number} slitSeparation - d in m (> 0).
 * @returns {number} Δy in m.
 */
export function calculateFringeSpacing(wavelength, screenDistance, slitSeparation) {
  requirePositive(wavelength, 'wavelength');
  requirePositive(screenDistance, 'screenDistance');
  requirePositive(slitSeparation, 'slitSeparation');
  return (wavelength * screenDistance) / slitSeparation;
}

/**
 * Height y of the m-th bright fringe on the screen from d sin θ = m λ (exact in θ).
 * @param {number} order - Integer m with |m| λ / d < 1.
 * @returns {number} y in m (signed).
 * @throws {RangeError} When the order does not exist (|m| λ / d ≥ 1).
 */
export function calculateBrightFringePosition(order, { wavelength, slitSeparation, screenDistance }) {
  requireFiniteNumber(order, 'order');
  requirePositive(wavelength, 'wavelength');
  requirePositive(slitSeparation, 'slitSeparation');
  requirePositive(screenDistance, 'screenDistance');
  const sinTheta = (order * wavelength) / slitSeparation;
  if (Math.abs(sinTheta) >= 1) throw new RangeError('this fringe order does not exist (|sin θ| ≥ 1)');
  return screenDistance * (sinTheta / Math.sqrt(1 - sinTheta * sinTheta));
}

/**
 * Relative intensity I(y) / I(0) of the double-slit pattern (see the file header).
 * @param {number} y - Height on the screen in m (any sign).
 * @param {{ wavelength: number, slitSeparation: number, slitWidth: number, screenDistance: number }} geometry
 * @returns {number} Value between 0 and 1.
 */
export function calculateRelativeIntensity(y, geometry) {
  requireFiniteNumber(y, 'y');
  requireGeometry(geometry);
  const { wavelength, slitSeparation, slitWidth, screenDistance } = geometry;
  const sinTheta = y / Math.sqrt(y * y + screenDistance * screenDistance);
  const beta = (Math.PI * slitSeparation * sinTheta) / wavelength;
  const alpha = (Math.PI * slitWidth * sinTheta) / wavelength;
  const diffraction = Math.abs(alpha) < 1e-12 ? 1 : (Math.sin(alpha) / alpha) ** 2;
  return Math.cos(beta) ** 2 * diffraction;
}

/**
 * Tabulate the detection probability over the screen window [−halfWidth, +halfWidth] so that
 * positions can be drawn from it by inverse-transform sampling.
 * @param {{ wavelength: number, slitSeparation: number, slitWidth: number, screenDistance: number }} geometry
 * @param {number} halfWidth - Half of the detector width in m (> 0).
 * @param {number} [cells=4000] - Number of cells of the table (≥ 2).
 * @returns {{ halfWidth: number, cells: number, cumulative: Float64Array }}
 *          `cumulative[i]` is the probability of a position left of the right edge of cell i
 *          (monotonic, last value = 1).
 */
export function buildDetectionTable(geometry, halfWidth, cells = 4000) {
  requireGeometry(geometry);
  requirePositive(halfWidth, 'halfWidth');
  if (!Number.isInteger(cells) || cells < 2) throw new RangeError('cells must be an integer ≥ 2');

  const cumulative = new Float64Array(cells);
  const width = (2 * halfWidth) / cells;
  let total = 0;
  for (let i = 0; i < cells; i += 1) {
    total += calculateRelativeIntensity(-halfWidth + (i + 0.5) * width, geometry);
    cumulative[i] = total;
  }
  for (let i = 0; i < cells; i += 1) cumulative[i] /= total;
  return { halfWidth, cells, cumulative };
}

/**
 * Convert a uniform random number into a detection height (inverse-transform sampling).
 * @param {{ halfWidth: number, cells: number, cumulative: Float64Array }} table - From `buildDetectionTable`.
 * @param {number} u - Uniform random number in [0, 1).
 * @returns {number} Height y in m inside [−halfWidth, +halfWidth].
 */
export function sampleDetectionPosition(table, u) {
  requireFiniteNumber(u, 'u');
  const { halfWidth, cells, cumulative } = table;
  const target = Math.min(Math.max(u, 0), 1 - Number.EPSILON);

  // First cell whose cumulative probability reaches the target (binary search).
  let low = 0;
  let high = cells - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (cumulative[mid] >= target) high = mid;
    else low = mid + 1;
  }
  const before = low === 0 ? 0 : cumulative[low - 1];
  const span = cumulative[low] - before;
  const inside = span > 0 ? (target - before) / span : 0.5;
  const width = (2 * halfWidth) / cells;
  return -halfWidth + (low + inside) * width;
}
