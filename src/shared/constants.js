/**
 * @file constants.js
 * @description Standard physical constants for Unit 19.3: Wave–Particle Duality
 * (ทวิภาวะของคลื่นและอนุภาค). Values follow the IPST (สสวท.) learning values used in
 * Physics Book 6 and in Unit 19.2, so that results match the textbook worked solutions.
 * Pure constants module - zero browser/DOM/rendering dependencies.
 *
 * Provenance: h, c, e and m_e are carried over unchanged from the Unit 19.2 baseline
 * (reference commit 8c2af22). PROTON_MASS is new in 19.3.
 */

/** Planck's constant h (J·s) — CODATA / IPST */
export const PLANCK_CONSTANT = 6.626e-34;

/** Speed of light in vacuum c (m/s) — CODATA / IPST (learning value 3.00 × 10^8) */
export const SPEED_OF_LIGHT = 3.00e8;

/** Elementary charge e (C) — CODATA / IPST */
export const ELEMENTARY_CHARGE = 1.602e-19;

/** Electron rest mass m_e (kg) — CODATA / IPST (Unit 19.2 learning value) */
export const ELECTRON_MASS = 9.109e-31;

/**
 * Proton rest mass m_p (kg) — IPST learning value 1.67 × 10^-27 kg
 * (CODATA 2018: 1.67262192 × 10^-27 kg; rounded to 3 significant figures as in Physics Book 6).
 */
export const PROTON_MASS = 1.67e-27;

/** 1 electron-volt in Joules (J/eV) */
export const EV_TO_JOULES = ELEMENTARY_CHARGE; // 1.602e-19 J

/** 1 Joule in electron-volts (eV/J) */
export const JOULES_TO_EV = 1 / ELEMENTARY_CHARGE;

/**
 * Accuracy bands for the non-relativistic approximation p = mv.
 * The value is the relative error of p (and of λ = h/p) caused by ignoring the Lorentz factor:
 * error = γ − 1, where γ = 1 / sqrt(1 − (v/c)^2).
 *  - up to `valid`: the approximation is accurate enough to use without comment.
 *  - up to `approximate`: usable for Grade 12 work but the error must be stated
 *    (3% matches the ±3% numerical tolerance planned for later assessment phases).
 *  - above `approximate`: the non-relativistic formula is not reliable.
 */
export const NON_RELATIVISTIC_ERROR_LIMITS = Object.freeze({
  valid: 0.01,
  approximate: 0.03
});
