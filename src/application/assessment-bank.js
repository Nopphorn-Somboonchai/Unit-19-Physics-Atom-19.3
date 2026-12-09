/**
 * @file assessment-bank.js
 * @description Question bank and question generator for P03: the 20 practice questions (PRA01) and
 * the questions the 5-question practice exam (EXAM01) is drawn from. Application layer: no DOM,
 * Canvas, storage or KaTeX code (Architecture-Enforcement.md). Every numeric answer, every worked
 * solution and every number printed in a question is CALCULATED from `src/physics/` and the shared
 * constants. There is no table of final answers (Dynamic-Quiz-System-Rules.md, "No Static Hardcoded
 * Answers"); the textbook answers appear only in tests/assessment.test.js as test fixtures.
 *
 * Bank (20 questions, 3 categories of 7 / 8 / 5, covering PART A–D)
 * ---------------------------------------------------------
 *   Category 1 "concept"      C1–C7  multiple choice   PART A, B, B, C, C + C6, C7 (A-Level 68, 69; 5 options)
 *   Category 2 "calculation"  N1–N8  numeric           PART B (textbook exercises 1–4) + electron at 54 V
 *                                                       + N6 electron vs hydrogen nucleus at 300 V (A-Level)
 *                                                       + N7 mass/energy ratio (A-Level 66), N8 neutron speeds (A-Level 67)
 *   Category 3 "application"  A1–A5  numeric ×4 + 1 multiple choice   PART B, B, C, D, D
 *   Provenance: C1–C5 follow the five conceptual questions of the Owner-accepted baseline (D07);
 *   N1–N4 use the data of exercises 1–4 of the verified answer key; N5 (electron at 54 V) is the
 *   developer-added example approved in D01/D02; A3 reuses the INFO01 row spacing D; A5 reuses the
 *   10 kV electron-microscope example of PART D (also developer-added, D02). N6, C6, C7, N7 and N8 are
 *   A-Level exam questions the Owner added on 2026-12-09.
 *
 * Two modes
 * ---------
 *   standard  the fixed values of the textbook / worked example, options in the authored order.
 *   random    the numbers are generated for one attempt from the student number R and an attempt
 *             seed B: for the k-th parameter with allowed values g[0..N-1],
 *                 index = (floor(u·N) + R·s_k) mod N,   u = seeded uniform(0,1) from B and the question id,
 *             s_k = 1, 2, 3, 5 for k = 0, 1, 2, 3. Multiple-choice options are shuffled with the same seed.
 *             The grids below are chosen so that no combination gives an answer within 6% of the
 *             textbook answer (different numbers can give the same product m·v, so avoiding the
 *             standard values alone is not enough): the textbook answer is never accepted in random
 *             mode. The generator also rejects such a candidate as a safety net. A2 has no numeric
 *             parameter: it picks one of its two variants and is exempt. N6 is exempt too: its answer
 *             λe/λH = √(mH/me) does not depend on the generated voltage.
 *   Both are reproducible: the same (mode, R, B) always builds the same paper, so the displayed
 *   question, the answer check and the worked solution can never disagree.
 *
 * Safety constraints are checked per question (v must keep p = mv within the ±3% band, a first-order
 * diffraction maximum must exist, a mass must stay in a plausible range). If a candidate fails,
 * generation retries with a new derived seed up to `maxGenerationRetries` times and then throws
 * `QuestionGenerationError`; a question is never shown half-generated and a generation failure is
 * never scored as a wrong answer.
 *
 * Numeric answers use a relative tolerance of ±3% (APP_CONFIG.numericAnswerTolerance). Multiple
 * choice questions are exact. The unit of a numeric answer is fixed by the question and printed next
 * to the answer box, so the learner types the number only.
 */

import { APP_CONFIG, ASSESSMENT_SETTINGS } from '../shared/config.js';
import {
  PLANCK_CONSTANT,
  ELEMENTARY_CHARGE,
  ELECTRON_MASS,
  PROTON_MASS
} from '../shared/constants.js';
import {
  calculateDeBroglieWavelength,
  calculateDeBroglieWavelengthFromKineticEnergy,
  calculateAcceleratedParticleWavelength,
  calculateMassFromWavelength,
  calculateSpeedFromKineticEnergy,
  assessNonRelativisticApproximation
} from '../physics/de-broglie.js';
import { calculateGratingMaximumAngle, radiansToDegrees } from '../physics/davisson-germer.js';
import { kilometresPerHourToMetresPerSecond } from '../physics/units.js';
import { DAVISSON_GERMER_SETUP } from './davisson-germer-explorer.js';
import { describeApproximation } from './worked-examples.js';
import { formatLatexSignificant, formatSignificant } from '../utils/format.js';
import { isWithinRelativeTolerance } from '../utils/numeric-answer.js';
import { createSeededRandom, hashSeed, randomIndex, seededShuffle } from '../utils/seeded-random.js';

/** The three categories of the practice bank, in display order. */
export const QUESTION_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'concept', shortTh: 'แนวคิด', titleTh: 'หมวด 1 · แนวคิดทวิภาวะและสมมติฐานของเดอบรอยล์' }),
  Object.freeze({ id: 'calculation', shortTh: 'การคำนวณ', titleTh: 'หมวด 2 · การคำนวณความยาวคลื่นเดอบรอยล์' }),
  Object.freeze({ id: 'application', shortTh: 'การประยุกต์', titleTh: 'หมวด 3 · การประยุกต์และการวิเคราะห์' })
]);

/** Which lesson part a question belongs to. */
export const PART_LABELS = Object.freeze({
  A: 'PART A',
  B: 'PART B',
  C: 'PART C',
  D: 'PART D'
});

/** Thrown when no safe parameter set could be generated (never counted as a wrong answer). */
export class QuestionGenerationError extends Error {
  /**
   * @param {string} templateId
   * @param {number} retries - Regenerations that were tried after the first candidate.
   */
  constructor(templateId, retries) {
    super(`Question ${templateId} could not be generated safely after ${retries} retries`);
    this.name = 'QuestionGenerationError';
    this.templateId = templateId;
    this.retries = retries;
    this.code = 'GENERATION_FAILED';
    this.messageTh = 'ไม่สามารถสร้างโจทย์ข้อนี้ได้อย่างปลอดภัย โปรดแจ้งครูผู้สอนหรือเริ่มใหม่อีกครั้ง';
  }
}

// ---------------------------------------------------------------------------------------------
// Small LaTeX helpers (presentation only)
// ---------------------------------------------------------------------------------------------

const H_LATEX = `${formatLatexSignificant(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`;
const UNIT_CHECK_MOMENTUM =
  '\\dfrac{\\text{J}\\cdot\\text{s}}{\\text{kg}\\cdot\\text{m/s}}' +
  '= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}';

/** A value with a unit as LaTeX, to `sig` significant figures. */
const qty = (value, sig, unit) => `${formatLatexSignificant(value, sig)}\\ ${unit}`;

/** Inline-math wrapper used inside Thai sentences (rendered by KaTeX in the page). */
const math = (latex) => `\\(${latex}\\)`;

const PROTON_LATEX = qty(PROTON_MASS, 3, '\\text{kg}');
const ELECTRON_LATEX = qty(ELECTRON_MASS, 4, '\\text{kg}');

/** Kinetic energy and speed of an electron accelerated from rest through `voltage` volts. */
function acceleratedElectron(voltage) {
  const kineticEnergy = ELEMENTARY_CHARGE * voltage;
  const speed = calculateSpeedFromKineticEnergy(ELECTRON_MASS, kineticEnergy);
  const wavelength = calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, voltage);
  return { kineticEnergy, speed, wavelength };
}

/**
 * Mass ratios m_B/m_A offered by N7, with the Thai wording and LaTeX used in the question.
 * The keys are the parameter values the generator picks.
 */
const MASS_RATIOS = Object.freeze({
  '1/2': Object.freeze({ value: 1 / 2, latex: '\\tfrac{1}{2}', textTh: 'มีมวลเป็นครึ่งหนึ่ง' }),
  '1/3': Object.freeze({ value: 1 / 3, latex: '\\tfrac{1}{3}', textTh: 'มีมวลเป็นหนึ่งในสาม' }),
  2: Object.freeze({ value: 2, latex: '2', textTh: 'มีมวลเป็น 2 เท่า' }),
  3: Object.freeze({ value: 3, latex: '3', textTh: 'มีมวลเป็น 3 เท่า' })
});

/**
 * Reference values for ratio questions (N7, N8). The question gives only ratios, so the absolute
 * mass and energy cancel; any positive value gives the same answer.
 */
const REFERENCE_MASS = 1.0e-27;
const REFERENCE_ENERGY = 1.0e-18;

/** Steps shared by the "accelerated electron" questions (N5, A3, A5). */
function acceleratedElectronSteps(voltage, voltageLatex) {
  const root =
    `\\sqrt{2(${formatLatexSignificant(ELECTRON_MASS, 4)})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})` +
    `(${formatLatexSignificant(voltage, 3)})}`;
  return [
    {
      labelTh: 'พลังงานจลน์ที่ได้จากการเร่ง (เริ่มจากหยุดนิ่ง) และโมเมนตัม',
      latex: 'E_k = eV = \\dfrac{p^2}{2m_e} \\;\\Rightarrow\\; p = \\sqrt{2m_e eV}'
    },
    { labelTh: 'ความยาวคลื่นเดอบรอยล์', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2m_e eV}}' },
    {
      labelTh: `แทนค่า (V = ${voltageLatex})`,
      latex: `\\lambda = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${root}}`
    }
  ];
}

// ---------------------------------------------------------------------------------------------
// Template definitions
// ---------------------------------------------------------------------------------------------

/**
 * Multiple-choice template. `options` are listed in the standard order; their ids stay with the
 * option content when random mode shuffles the display order.
 */
function choiceTemplate(def) {
  return Object.freeze({ type: 'choice', kind: 'concept', ...def });
}

/** Numeric template. `grid` lists the allowed values of each random parameter. */
function numericTemplate(def) {
  return Object.freeze({ type: 'numeric', kind: 'calculation', ...def });
}

const BOOK = 'แบบฝึกหัด สสวท. 19.3';

const TEMPLATES = Object.freeze([
  // ============================== Category 1 — concept ==============================
  choiceTemplate({
    id: 'C1', category: 'concept', part: 'A',
    provenanceTh: 'PART A · ปรากฏการณ์โฟโตอิเล็กทริก',
    stemTh: 'ปรากฏการณ์โฟโตอิเล็กทริกแสดงให้เห็นว่าแสงมีสมบัติของอนุภาค เพราะเหตุผลข้อใด',
    options: [
      { id: 'a', textTh: 'แสงเกิดการเลี้ยวเบนและแทรกสอดเมื่อผ่านช่องแคบ' },
      { id: 'b', textTh: `แสงถ่ายโอนพลังงานให้อิเล็กตรอนเป็นก้อน (โฟตอน) ก้อนละ ${math('E = hf')}` },
      { id: 'c', textTh: 'แสงต้องอาศัยตัวกลางในการเคลื่อนที่' },
      { id: 'd', textTh: 'เมื่อเพิ่มความเข้มของแสง พลังงานของโฟตอนแต่ละก้อนจะเพิ่มขึ้นตามไปด้วย' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'แสงประกอบด้วยโฟตอน แต่ละก้อนมีพลังงาน E = hf และถ่ายโอนพลังงานให้อิเล็กตรอนทีละ 1 ตัว จึงแสดงสมบัติของอนุภาค ' +
      'ส่วนการเลี้ยวเบนและการแทรกสอดเป็นหลักฐานของสมบัติคลื่น แสงไม่ต้องอาศัยตัวกลาง และความเข้มแสงเปลี่ยนจำนวนโฟตอน ' +
      'ไม่ได้เปลี่ยนพลังงานต่อโฟตอน (พลังงานต่อโฟตอนขึ้นกับความถี่ f)'
  }),
  choiceTemplate({
    id: 'C2', category: 'concept', part: 'B',
    provenanceTh: 'PART B · สมมติฐานของเดอบรอยล์ (ข้อ 1 ของฐานคำถามเชิงแนวคิด)',
    stemTh: `ข้อใดอธิบายความสัมพันธ์ระหว่างความยาวคลื่นเดอบรอยล์ ${math('\\lambda')} กับโมเมนตัม ${math('p')} ของอนุภาคได้ถูกต้อง`,
    options: [
      { id: 'a', textTh: `${math('\\lambda = hp')} : โมเมนตัมมากขึ้น ความยาวคลื่นยาวขึ้น` },
      { id: 'b', textTh: 'ความยาวคลื่นเดอบรอยล์ไม่ขึ้นกับโมเมนตัม แต่ขึ้นกับขนาดของอนุภาคเท่านั้น' },
      { id: 'c', textTh: `${math('\\lambda = h/p')} : โมเมนตัมมากขึ้น ความยาวคลื่นสั้นลง` },
      { id: 'd', textTh: `${math('\\lambda = h/p')} : อนุภาคที่เคลื่อนที่เร็วกว่าย่อมมีความยาวคลื่นยาวกว่าเสมอ` }
    ],
    correctOptionId: 'c',
    explanationTh:
      'สมมติฐานของเดอบรอยล์คือ λ = h/p จึง λ แปรผกผันกับ p: โมเมนตัมมาก ความยาวคลื่นสั้น และอนุภาคสองชนิดที่มีโมเมนตัมเท่ากัน ' +
      'จะมีความยาวคลื่นเท่ากัน อนุภาคชนิดเดียวกันที่เคลื่อนที่เร็วขึ้นมีโมเมนตัมมากขึ้น ความยาวคลื่นจึง "สั้นลง" ไม่ใช่ยาวขึ้น'
  }),
  choiceTemplate({
    id: 'C3', category: 'concept', part: 'B',
    provenanceTh: 'PART B · วัตถุขนาดใหญ่ (ข้อ 2 ของฐานคำถามเชิงแนวคิด)',
    stemTh:
      'ในชีวิตประจำวันเราไม่เคยเห็นลูกบอลที่กำลังเคลื่อนที่แสดงสมบัติของคลื่น เช่น การเลี้ยวเบน ข้อใดอธิบายได้ถูกต้องที่สุด',
    options: [
      { id: 'a', textTh: `ลูกบอลมีโมเมนตัมมากเมื่อเทียบกับค่า ${math('h')} ความยาวคลื่นเดอบรอยล์จึงเล็กมากจนสังเกตหรือวัดไม่ได้` },
      { id: 'b', textTh: 'ลูกบอลเป็นวัตถุขนาดใหญ่ จึงไม่มีความยาวคลื่นเดอบรอยล์' },
      { id: 'c', textTh: 'ความยาวคลื่นเดอบรอยล์ของลูกบอลยาวมาก จึงเลี้ยวเบนผ่านช่องทุกขนาดไปหมดจนมองไม่เห็น' },
      { id: 'd', textTh: 'สมบัติคลื่นเกิดได้เฉพาะกับแสงเท่านั้น วัตถุที่มีมวลไม่มีสมบัติคลื่น' }
    ],
    correctOptionId: 'a',
    explanationTh:
      'วัตถุที่เคลื่อนที่ทุกชนิดมีความยาวคลื่นเดอบรอยล์ λ = h/p แต่ลูกบอลมีมวลมาก p จึงมากมายเมื่อเทียบกับ h ทำให้ λ เล็กมาก ' +
      '(ประมาณ 10⁻³⁴ m ในข้อ 4 ของแบบฝึกหัด) เล็กกว่าขนาดช่องหรือขนาดนิวเคลียสมาก จึงไม่มีเครื่องมือใดวัดสมบัติคลื่นได้ ' +
      'ไม่ใช่เพราะไม่มีความยาวคลื่น และทวิภาวะใช้กับทั้งแสงและสสารทุกชนิด'
  }),
  choiceTemplate({
    id: 'C4', category: 'concept', part: 'C',
    provenanceTh: 'PART C · อิเล็กตรอนและนิวตรอน (ข้อ 3 ของฐานคำถามเชิงแนวคิด)',
    stemTh: 'ข้อใดเป็นหลักฐานจากการทดลองที่แสดงว่าลำนิวตรอนหรือลำอิเล็กตรอนแสดงสมบัติของคลื่นได้',
    options: [
      { id: 'a', textTh: 'การวัดพบว่าอนุภาคแต่ละตัวมีมวลคงที่' },
      { id: 'b', textTh: 'การตรวจพบอนุภาคแต่ละตัวเป็นก้อนเดียวที่ตำแหน่งหนึ่ง' },
      { id: 'c', textTh: 'การที่อนุภาคเคลื่อนที่เร็วขึ้นแล้วมีโมเมนตัมมากขึ้น' },
      { id: 'd', textTh: 'ลำอนุภาคที่ผ่านผลึกให้รูปแบบการเลี้ยวเบนและแทรกสอด คือบริเวณที่ความเข้มสูงสลับกับต่ำ' }
    ],
    correctOptionId: 'd',
    explanationTh:
      'รูปแบบการเลี้ยวเบนและการแทรกสอด (บริเวณสว่างสลับมืด) เป็น "ลายเซ็นของคลื่น" ดังที่ลำอิเล็กตรอนผ่านผลึกนิกเกิลในการทดลอง ' +
      'ของเดวิสสัน–เจอร์เมอร์ และลำนิวตรอนผ่านผลึก ส่วนการมีมวลคงที่ การถูกตรวจพบเป็นก้อนเดียว และการมีโมเมนตัม ' +
      'เป็นสมบัติแบบอนุภาค'
  }),
  choiceTemplate({
    id: 'C5', category: 'concept', part: 'C',
    provenanceTh: 'PART C · ทวิภาวะของคลื่นและอนุภาค (ข้อ 4 ของฐานคำถามเชิงแนวคิด) · เชื่อมกับ SIM02',
    stemTh:
      'ยิงอิเล็กตรอนทีละตัวผ่านสองช่องแคบไปยังฉากตรวจจับ อิเล็กตรอนแต่ละตัวถูกตรวจพบเป็นจุดเดียวบนฉาก ' +
      'แต่เมื่อสะสมจุดจำนวนมากจะเกิดริ้วสว่างสลับมืด ข้อสรุปใดถูกต้องที่สุด',
    options: [
      { id: 'a', textTh: 'อิเล็กตรอนชนกันเองจึงเกิดริ้ว ถ้ายิงทีละตัวจริง ๆ จะไม่เกิดริ้ว' },
      { id: 'b', textTh: 'อิเล็กตรอนแสดงทั้งสมบัติแบบอนุภาค (ถูกตรวจพบเป็นจุดเดียว) และแบบคลื่น (เกิดรูปแบบการแทรกสอดเมื่อสะสมหลายตัว) ซึ่งเห็นเด่นชัดตามการทดลองที่ใช้สังเกต' },
      { id: 'c', textTh: 'อิเล็กตรอนแต่ละตัวแตกออกเป็นหลายส่วนแล้วกลับมารวมกันบนฉาก' },
      { id: 'd', textTh: 'อิเล็กตรอนเป็นคลื่นเท่านั้น ไม่ใช่อนุภาค เพราะเกิดริ้วแทรกสอด' }
    ],
    correctOptionId: 'b',
    explanationTh:
      'จุดแต่ละจุดบนฉากแสดงสมบัติของอนุภาค (ตรวจพบครั้งเดียว ณ ตำแหน่งเดียว) ส่วนการกระจายของจุดจำนวนมากเป็นไปตามความเข้ม ' +
      'ของคลื่นแทรกสอด จึงแสดงสมบัติของคลื่น การยิงทีละตัวยังเกิดริ้วได้ จึงไม่ใช่เพราะอิเล็กตรอนชนกันเอง อิเล็กตรอนเป็น ' +
      '"วัตถุควอนตัม" ชนิดเดียว ไม่ได้สลับร่างหรือแตกออกเป็นส่วน ๆ'
  }),

  choiceTemplate({
    id: 'C6', category: 'concept', part: 'B',
    provenanceTh: 'PART B · ความยาวคลื่นเดอบรอยล์กับพลังงานจลน์ (ข้อสอบจาก A-Level 68)',
    stemTh:
      `อนุภาคมวล ${math('m')} มีพลังงานจลน์ ${math('K')} มีความยาวคลื่นเดอบรอยล์ ${math('\\lambda')} ` +
      `ต่อมาอนุภาคมีพลังงานจลน์เพิ่มขึ้นเป็น ${math('3K')} ความยาวคลื่นเดอบรอยล์ของอนุภาคนี้จะเป็นเท่าใด`,
    options: [
      { id: 'a', textTh: math('3\\lambda') },
      { id: 'b', textTh: math('\\sqrt{3}\\,\\lambda') },
      { id: 'c', textTh: math('\\dfrac{\\lambda}{\\sqrt{3}}') },
      { id: 'd', textTh: math('\\dfrac{K\\lambda}{m}') },
      { id: 'e', textTh: math('\\dfrac{3K\\lambda}{m}') }
    ],
    correctOptionId: 'c',
    explanationTh:
      `จาก ${math('K = \\dfrac{p^2}{2m}')} ได้ ${math('p = \\sqrt{2mK}')} และ ${math('\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mK}}')} ` +
      `มวลคงเดิม ความยาวคลื่นจึงแปรผกผันกับรากที่สองของพลังงานจลน์ ${math('\\lambda \\propto \\dfrac{1}{\\sqrt{K}}')} ` +
      `เมื่อพลังงานจลน์เพิ่มเป็น 3 เท่า ${math("\\lambda' = \\dfrac{h}{\\sqrt{2m(3K)}} = \\dfrac{\\lambda}{\\sqrt{3}}")} ` +
      'ความยาวคลื่นสั้นลง ไม่ใช่ยาวขึ้น และไม่ได้แปรผันตรงกับพลังงานจลน์ (ถือว่าอนุภาคเคลื่อนที่ช้ากว่าแสงมาก)'
  }),
  choiceTemplate({
    id: 'C7', category: 'concept', part: 'B',
    provenanceTh: 'PART A–B · ปรากฏการณ์โฟโตอิเล็กทริกกับความยาวคลื่นเดอบรอยล์ (ข้อสอบจาก A-Level 69)',
    stemTh:
      `เมื่อฉายแสงความยาวคลื่น ${math('\\lambda_0')} ลงบนโลหะชนิดหนึ่งซึ่งมีค่าฟังก์ชันงาน ${math('W')} ` +
      'พบว่าเกิดโฟโตอิเล็กตรอนหลุดออกมาจากโลหะนี้ จงหาความยาวคลื่นเดอบรอยล์ของโฟโตอิเล็กตรอนที่มีพลังงานจลน์สูงสุด ' +
      `(กำหนดให้อิเล็กตรอนมีมวล ${math('m')} และเคลื่อนที่แบบไม่สัมพัทธภาพ)`,
    options: [
      { id: 'a', textTh: math('h\\sqrt{\\dfrac{\\lambda_0}{2mhc}}') },
      { id: 'b', textTh: math('h\\sqrt{\\dfrac{1}{2mW}}') },
      { id: 'c', textTh: math('h\\sqrt{\\dfrac{\\lambda_0}{2m(hc - \\lambda_0 W)}}') },
      { id: 'd', textTh: math('h\\sqrt{\\dfrac{\\lambda_0}{2m(hc + \\lambda_0 W)}}') },
      { id: 'e', textTh: math('\\lambda_0') }
    ],
    correctOptionId: 'c',
    explanationTh:
      `พลังงานของโฟตอนคือ ${math('E = hf = \\dfrac{hc}{\\lambda_0}')} ใช้ไปส่วนหนึ่งเท่ากับฟังก์ชันงาน ${math('W')} ส่วนที่เหลือเป็นพลังงานจลน์สูงสุด ` +
      `${math('E_{k,\\max} = \\dfrac{hc}{\\lambda_0} - W = \\dfrac{hc - \\lambda_0 W}{\\lambda_0}')} ` +
      `จากนั้นใช้ ${math('\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mE_{k,\\max}}}')} ได้ ` +
      `${math('\\lambda = \\dfrac{h}{\\sqrt{2m(hc - \\lambda_0 W)/\\lambda_0}} = h\\sqrt{\\dfrac{\\lambda_0}{2m(hc - \\lambda_0 W)}}')} ` +
      `ตัวเลือกที่มี ${math('hc + \\lambda_0 W')} ผิดเพราะบวกฟังก์ชันงานแทนการหักออก และความยาวคลื่นของอิเล็กตรอนไม่เท่ากับความยาวคลื่นของแสง ${math('\\lambda_0')}`
  }),

  // ============================== Category 2 — calculation ==============================
  numericTemplate({
    id: 'N1', category: 'calculation', part: 'B',
    standard: Object.freeze({ speed: 5.00e7 }),
    grid: Object.freeze({ speed: [2.0e7, 2.5e7, 3.0e7, 3.5e7, 4.0e7, 4.5e7, 5.5e7, 6.0e7] }),
    check: ({ speed }) => assessNonRelativisticApproximation(speed).status !== 'invalid',
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `${BOOK} ข้อ 1 · PART B ตัวอย่างที่ 1`
      : `ดัดแปลงจาก${BOOK} ข้อ 1 โดยเปลี่ยนอัตราเร็ว`),
    unitLabel: 'm',
    build: ({ speed }) => {
      const wavelength = calculateDeBroglieWavelength(PROTON_MASS, speed);
      const speedLatex = qty(speed, 3, '\\text{m/s}');
      return {
        stemTh:
          `โปรตอนมวล ${math(PROTON_LATEX)} เคลื่อนที่ด้วยอัตราเร็ว ${math(speedLatex)} ` +
          'มีความยาวคลื่นเดอบรอยล์เท่าใด (ตอบในหน่วยเมตร)',
        expected: wavelength,
        decimals: 3,
        solution: {
          given: [`m = ${PROTON_LATEX}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
          steps: [
            { labelTh: 'เลือกสมการ', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}' },
            { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${H_LATEX}}{(${PROTON_LATEX})(${speedLatex})}` },
            { labelTh: 'ตรวจสอบหน่วย', latex: UNIT_CHECK_MOMENTUM }
          ],
          answerLatex: `\\lambda \\approx ${qty(wavelength, 3, '\\text{m}')}`,
          notes: [describeApproximation(assessNonRelativisticApproximation(speed))]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N2', category: 'calculation', part: 'B',
    standard: Object.freeze({ mass: 650, speedKmH: 300 }),
    grid: Object.freeze({
      mass: [600, 620, 640, 660, 680, 700, 720, 740],
      speedKmH: [200, 220, 240, 360, 380, 400]
    }),
    check: ({ speedKmH }) => assessNonRelativisticApproximation(kilometresPerHourToMetresPerSecond(speedKmH)).status === 'valid',
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `${BOOK} ข้อ 2 · PART B ตัวอย่างที่ 2`
      : `ดัดแปลงจาก${BOOK} ข้อ 2 โดยเปลี่ยนมวลและอัตราเร็ว`),
    unitLabel: 'm',
    build: ({ mass, speedKmH }) => {
      const speed = kilometresPerHourToMetresPerSecond(speedKmH);
      const wavelength = calculateDeBroglieWavelength(mass, speed);
      const massLatex = qty(mass, 3, '\\text{kg}');
      const speedLatex = qty(speed, 3, '\\text{m/s}');
      return {
        stemTh:
          `รถแข่งมวล (รวมผู้ขับ) ${mass} kg แล่นด้วยอัตราเร็ว ${speedKmH} km/h ` +
          'มีความยาวคลื่นเดอบรอยล์เท่าใด (ตอบในหน่วยเมตร)',
        expected: wavelength,
        decimals: 3,
        solution: {
          given: [`m = ${massLatex}`, `v = ${speedKmH}\\ \\text{km/h}`, `h = ${H_LATEX}`],
          steps: [
            { labelTh: 'แปลงหน่วยอัตราเร็วให้เป็น SI (÷ 3.6)', latex: `v = \\dfrac{${speedKmH}\\ \\text{km/h}}{3.6} = ${speedLatex}` },
            { labelTh: 'เลือกสมการ', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}' },
            { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${H_LATEX}}{(${massLatex})(${speedLatex})}` },
            { labelTh: 'ตรวจสอบหน่วย', latex: UNIT_CHECK_MOMENTUM }
          ],
          answerLatex: `\\lambda \\approx ${qty(wavelength, 3, '\\text{m}')}`,
          notes: [describeApproximation(assessNonRelativisticApproximation(speed))]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N3', category: 'calculation', part: 'B',
    standard: Object.freeze({ wavelength: 2.60e-27, speed: 0.05 }),
    grid: Object.freeze({
      wavelength: [1.5e-27, 2.0e-27, 3.0e-27, 3.5e-27, 4.0e-27],
      speed: [0.03, 0.04, 0.06, 0.08, 0.10]
    }),
    // A mosquito of a few milligrams: keep the generated mass between 1 mg and 15 mg.
    check: ({ wavelength, speed }) => {
      const milligrams = calculateMassFromWavelength(wavelength, speed) * 1e6;
      return milligrams >= 1 && milligrams <= 15;
    },
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `ตัวเลขตาม${BOOK} ข้อ 3 (เรียบเรียงโจทย์ใหม่) · ใช้ λ = h/(mv) หามวล`
      : `ดัดแปลงจาก${BOOK} ข้อ 3 โดยเปลี่ยนความยาวคลื่นและอัตราเร็ว`),
    unitLabel: 'mg',
    build: ({ wavelength, speed }) => {
      const mass = calculateMassFromWavelength(wavelength, speed);
      const wavelengthLatex = qty(wavelength, 3, '\\text{m}');
      const speedLatex = qty(speed, 3, '\\text{m/s}');
      return {
        stemTh:
          `ยุงตัวหนึ่งบินด้วยอัตราเร็ว ${math(speedLatex)} และมีความยาวคลื่นเดอบรอยล์ ${math(wavelengthLatex)} ` +
          'ยุงตัวนี้มีมวลกี่มิลลิกรัม (1 mg = 10⁻⁶ kg)',
        expected: mass * 1e6,
        decimals: 3,
        solution: {
          given: [`\\lambda = ${wavelengthLatex}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
          steps: [
            { labelTh: 'จัดสมการ λ = h/(mv) เพื่อหามวล', latex: 'm = \\dfrac{h}{\\lambda v}' },
            { labelTh: 'แทนค่า', latex: `m = \\dfrac{${H_LATEX}}{(${wavelengthLatex})(${speedLatex})} = ${qty(mass, 3, '\\text{kg}')}` },
            { labelTh: 'แปลงหน่วยเป็นมิลลิกรัม (1 kg = 10⁶ mg)', latex: `m = ${qty(mass * 1e6, 3, '\\text{mg}')}` }
          ],
          answerLatex: `m \\approx ${qty(mass * 1e6, 3, '\\text{mg}')}`,
          notes: [
            { kind: 'info', textTh: 'ความยาวคลื่นเดอบรอยล์ของวัตถุที่มีมวลระดับมิลลิกรัมเล็กมาก (ระดับ 10⁻²⁷ m) จนวัดโดยตรงไม่ได้' }
          ]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N4', category: 'calculation', part: 'B',
    standard: Object.freeze({ mass: 0.40, speed: 10 }),
    grid: Object.freeze({
      mass: [0.10, 0.20, 0.30, 0.50, 0.60, 0.80],
      speed: [6, 9, 12, 15, 18, 25]
    }),
    check: ({ mass, speed }) => Number.isFinite(calculateDeBroglieWavelength(mass, speed)),
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? `${BOOK} ข้อ 4 ข้อย่อย ก · PART B ตัวอย่างที่ 3`
      : `ดัดแปลงจาก${BOOK} ข้อ 4 โดยเปลี่ยนมวลและอัตราเร็ว`),
    unitLabel: 'm',
    build: ({ mass, speed }) => {
      const wavelength = calculateDeBroglieWavelength(mass, speed);
      const massLatex = qty(mass, 2, '\\text{kg}');
      const speedLatex = qty(speed, 2, '\\text{m/s}');
      const nucleusRatio = 1e-15 / wavelength;
      return {
        stemTh:
          `ลูกบอลมวล ${mass.toFixed(2)} kg เคลื่อนที่ด้วยอัตราเร็ว ${speed} m/s ` +
          'มีความยาวคลื่นเดอบรอยล์เท่าใด (ตอบในหน่วยเมตร)',
        expected: wavelength,
        decimals: 3,
        solution: {
          given: [`m = ${massLatex}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
          steps: [
            { labelTh: 'เลือกสมการ', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}' },
            { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${H_LATEX}}{(${massLatex})(${speedLatex})}` },
            { labelTh: 'ตรวจสอบหน่วย', latex: UNIT_CHECK_MOMENTUM }
          ],
          answerLatex: `\\lambda \\approx ${qty(wavelength, 2, '\\text{m}')}`,
          notes: [
            describeApproximation(assessNonRelativisticApproximation(speed)),
            {
              kind: 'info',
              textTh:
                `ค่านี้เล็กกว่าขนาดนิวเคลียส (ประมาณ 10⁻¹⁵ m) ราว ${formatSignificant(nucleusRatio, 1)} เท่า ` +
                'จึงไม่มีเครื่องมือใดที่ทราบในปัจจุบันตรวจจับคลื่นเดอบรอยล์ของวัตถุขนาดนี้ได้ (ข้อย่อย ข ของแบบฝึกหัด)'
            }
          ]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N5', category: 'calculation', part: 'C',
    standard: Object.freeze({ voltage: 54 }),
    grid: Object.freeze({ voltage: [20, 25, 30, 35, 40, 45, 65, 70, 80, 90, 100] }),
    check: ({ voltage }) => voltage >= 20 && voltage <= 100,
    provenanceTh: () => 'ตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น (ไม่ได้มาจากแบบฝึกหัดในหนังสือเรียน) · PART B ตัวอย่างที่ 4',
    unitLabel: 'nm',
    build: ({ voltage }) => {
      const { speed, wavelength } = acceleratedElectron(voltage);
      const voltageLatex = qty(voltage, 3, '\\text{V}');
      return {
        stemTh:
          `อิเล็กตรอนเริ่มเคลื่อนที่จากหยุดนิ่ง แล้วถูกเร่งด้วยความต่างศักย์ ${voltage} V ` +
          'มีความยาวคลื่นเดอบรอยล์กี่นาโนเมตร (1 nm = 10⁻⁹ m)',
        expected: wavelength * 1e9,
        decimals: 3,
        solution: {
          given: [`V = ${voltageLatex}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, '\\text{C}')}`, `h = ${H_LATEX}`],
          steps: [
            ...acceleratedElectronSteps(voltage, voltageLatex),
            { labelTh: 'แปลงหน่วยเป็นนาโนเมตร', latex: `\\lambda = ${qty(wavelength, 3, '\\text{m}')} = ${qty(wavelength * 1e9, 3, '\\text{nm}')}` }
          ],
          answerLatex: `\\lambda \\approx ${qty(wavelength * 1e9, 3, '\\text{nm}')}`,
          notes: [
            { kind: 'info', textTh: `อัตราเร็วของอิเล็กตรอนคือ v ≈ ${formatSignificant(speed, 3)} m/s` },
            describeApproximation(assessNonRelativisticApproximation(speed))
          ]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N6', category: 'calculation', part: 'B',
    // λe/λH = √(mH/me) does not depend on V, so every voltage gives the same answer (Owner decision
    // 2026-12-09): random mode changes V only, and the question is exempt from the
    // "textbook answer is never accepted" rule, like A2.
    keepStandardAnswer: true,
    standard: Object.freeze({ voltage: 300 }),
    grid: Object.freeze({ voltage: [100, 150, 200, 250, 400, 500, 600, 750, 800, 1000] }),
    check: ({ voltage }) =>
      voltage >= 100 && voltage <= 1000 &&
      assessNonRelativisticApproximation(acceleratedElectron(voltage).speed).status !== 'invalid',
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? 'PART B · การเร่งอนุภาคด้วยความต่างศักย์ (ข้อสอบจาก A-Level)'
      : 'PART B · ดัดแปลงจากข้อสอบ A-Level โดยเปลี่ยนความต่างศักย์'),
    unitLabel: 'เท่า',
    build: ({ voltage }) => {
      const electron = acceleratedElectron(voltage);
      const hydrogenWavelength = calculateAcceleratedParticleWavelength(PROTON_MASS, ELEMENTARY_CHARGE, voltage);
      const hydrogenSpeed = calculateSpeedFromKineticEnergy(PROTON_MASS, ELEMENTARY_CHARGE * voltage);
      const ratio = electron.wavelength / hydrogenWavelength;
      const voltageLatex = qty(voltage, 3, '\\text{V}');
      const rootOf = (massLatex) =>
        `\\sqrt{2(${massLatex})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})(${formatLatexSignificant(voltage, 3)})}`;
      return {
        stemTh:
          'จงเปรียบเทียบความยาวคลื่นเดอบรอยล์ของอิเล็กตรอนและนิวเคลียสไฮโดรเจนที่ถูกเร่งด้วยความต่างศักย์ไฟฟ้า ' +
          `${voltage} โวลต์ เท่ากัน กำหนดให้มวลของนิวเคลียสไฮโดรเจนเท่ากับ ${math(`${formatLatexSignificant(PROTON_MASS, 3)}`)} กิโลกรัม ` +
          `(อนุภาคทั้งสองเริ่มจากหยุดนิ่ง) ความยาวคลื่นของอิเล็กตรอนยาวเป็นกี่เท่าของนิวเคลียสไฮโดรเจน ${math('(\\lambda_e / \\lambda_H)')}`,
        expected: ratio,
        decimals: 3,
        solution: {
          given: [
            `V = ${voltageLatex}`,
            `m_e = ${ELECTRON_LATEX},\\ m_H = ${PROTON_LATEX}`,
            `e = ${qty(ELEMENTARY_CHARGE, 4, '\\text{C}')},\\ h = ${H_LATEX}`
          ],
          steps: [
            {
              labelTh: 'อนุภาคทั้งสองมีประจุขนาด e เท่ากัน ถูกเร่งด้วย V เท่ากัน จึงได้พลังงานจลน์เท่ากัน',
              latex: 'E_k = eV = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; \\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2meV}}'
            },
            {
              labelTh: 'ความยาวคลื่นของอิเล็กตรอน',
              latex:
                `\\lambda_e = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${rootOf(formatLatexSignificant(ELECTRON_MASS, 4))}}` +
                ` \\approx ${qty(electron.wavelength, 3, '\\text{m}')}`
            },
            {
              labelTh: 'ความยาวคลื่นของนิวเคลียสไฮโดรเจน',
              latex:
                `\\lambda_H = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${rootOf(formatLatexSignificant(PROTON_MASS, 3))}}` +
                ` \\approx ${qty(hydrogenWavelength, 3, '\\text{m}')}`
            },
            {
              labelTh: 'เปรียบเทียบ (h, e และ V ตัดกันไป เหลือเฉพาะมวล)',
              latex:
                '\\dfrac{\\lambda_e}{\\lambda_H} = \\dfrac{h/\\sqrt{2m_e eV}}{h/\\sqrt{2m_H eV}} = \\sqrt{\\dfrac{m_H}{m_e}} = ' +
                `\\sqrt{\\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}}} \\approx ${formatLatexSignificant(ratio, 3)}`
            }
          ],
          answerLatex: `\\dfrac{\\lambda_e}{\\lambda_H} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [
            {
              kind: 'info',
              textTh:
                `อิเล็กตรอนมีความยาวคลื่นยาวกว่านิวเคลียสไฮโดรเจนประมาณ ${formatSignificant(ratio, 3)} เท่า เพราะมวลน้อยกว่า จึงมีโมเมนตัมน้อยกว่า ` +
                'อัตราส่วนนี้ไม่ขึ้นกับความต่างศักย์ ไม่ว่าเร่งด้วยกี่โวลต์ (ถ้าเท่ากัน) ก็ได้ค่าเท่าเดิม'
            },
            (() => {
              const note = describeApproximation(assessNonRelativisticApproximation(electron.speed));
              return { ...note, textTh: `อิเล็กตรอน: ${note.textTh}` };
            })(),
            { kind: 'info', textTh: `นิวเคลียสไฮโดรเจนเคลื่อนที่ช้ากว่ามาก (v ≈ ${formatSignificant(hydrogenSpeed, 3)} m/s)` }
          ]
        }
      };
    }
  }),

  numericTemplate({
    id: 'N7', category: 'calculation', part: 'B',
    standard: Object.freeze({ massRatio: '1/2', energyRatio: 8 }),
    // m_B/m_A × E_B/E_A never equals 4 (answer ½) or comes near it: products range over
    // 1–81 but skip 3.4–4.7, so the textbook answer 0.5 is never within 6%.
    grid: Object.freeze({ massRatio: ['1/2', '1/3', '2', '3'], energyRatio: [3, 6, 16, 18, 27] }),
    check: ({ massRatio, energyRatio }) => {
      const product = MASS_RATIOS[massRatio].value * energyRatio;
      return product < 3.4 || product > 4.7;
    },
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? 'PART B · ความยาวคลื่นจากมวลและพลังงานจลน์ (ข้อสอบจาก A-Level 66)'
      : 'PART B · ดัดแปลงจากข้อสอบ A-Level 66 โดยเปลี่ยนอัตราส่วนมวลและพลังงานจลน์'),
    unitLabel: 'เท่า',
    build: ({ massRatio, energyRatio }) => {
      const mass = MASS_RATIOS[massRatio];
      // Any reference mass and energy for particle A give the same ratio (they cancel).
      const ratio =
        calculateDeBroglieWavelengthFromKineticEnergy(REFERENCE_MASS * mass.value, REFERENCE_ENERGY * energyRatio) /
        calculateDeBroglieWavelengthFromKineticEnergy(REFERENCE_MASS, REFERENCE_ENERGY);
      const product = mass.value * energyRatio;
      return {
        stemTh:
          `อนุภาค A และ B กำลังเคลื่อนที่เป็นแนวตรง อนุภาค B ${mass.textTh}ของอนุภาค A ` +
          `และมีพลังงานจลน์เป็น ${energyRatio} เท่าของอนุภาค A อัตราส่วนระหว่างความยาวคลื่นเดอบรอยล์ ` +
          `ของอนุภาค B ต่ออนุภาค A ${math('(\\lambda_B / \\lambda_A)')} เป็นเท่าใด`,
        expected: ratio,
        decimals: 3,
        solution: {
          given: [`m_B = ${mass.latex}\\,m_A`, `E_B = ${energyRatio}\\,E_A`],
          steps: [
            {
              labelTh: 'ความยาวคลื่นจากพลังงานจลน์',
              latex: 'E_k = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; p = \\sqrt{2mE_k} \\;\\Rightarrow\\; \\lambda = \\dfrac{h}{\\sqrt{2mE_k}}'
            },
            {
              labelTh: 'อัตราส่วน (h และเลข 2 ตัดกันไป)',
              latex: '\\dfrac{\\lambda_B}{\\lambda_A} = \\sqrt{\\dfrac{m_A E_A}{m_B E_B}}'
            },
            {
              labelTh: 'แทนค่าอัตราส่วนมวลและพลังงานจลน์',
              latex:
                `\\dfrac{\\lambda_B}{\\lambda_A} = \\sqrt{\\dfrac{m_A E_A}{(${mass.latex}\\,m_A)(${energyRatio}\\,E_A)}} = ` +
                `\\sqrt{\\dfrac{1}{${formatLatexSignificant(product, 3)}}} \\approx ${formatLatexSignificant(ratio, 3)}`
            }
          ],
          answerLatex: `\\dfrac{\\lambda_B}{\\lambda_A} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [
            {
              kind: 'info',
              textTh:
                'ไม่ต้องรู้ค่ามวลหรือพลังงานจริง เพราะใช้เฉพาะอัตราส่วน ความยาวคลื่นแปรผกผันกับรากที่สองของผลคูณมวลกับพลังงานจลน์ ' +
                `(${math('\\lambda \\propto 1/\\sqrt{mE_k}')})`
            },
            { kind: 'info', textTh: 'ถือว่าอนุภาคทั้งสองเคลื่อนที่ช้ากว่าแสงมาก จึงใช้ E_k = p²/2m ได้ (โจทย์ไม่ได้บอกชนิดหรืออัตราเร็วของอนุภาค)' }
          ]
        }
      };
    }
  }),
  numericTemplate({
    id: 'N8', category: 'calculation', part: 'B',
    standard: Object.freeze({ speed: 3.0e5, referenceSpeed: 1.2e5 }),
    // v_ref / v ranges from 0.17 to 0.75 and never comes within 6% of the textbook answer 0.4.
    grid: Object.freeze({ speed: [2.0e5, 4.0e5, 4.5e5, 5.0e5, 6.0e5], referenceSpeed: [1.0e5, 1.2e5, 1.5e5] }),
    check: ({ speed, referenceSpeed }) => {
      const ratio = referenceSpeed / speed;
      return speed !== referenceSpeed && (ratio < 0.376 || ratio > 0.424);
    },
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? 'PART B · ความยาวคลื่นกับอัตราเร็วของอนุภาคเดียวกัน (แนวข้อสอบ A-Level 67)'
      : 'PART B · ดัดแปลงจากแนวข้อสอบ A-Level 67 โดยเปลี่ยนอัตราเร็ว'),
    unitLabel: 'เท่า',
    build: ({ speed, referenceSpeed }) => {
      // The neutron mass cancels in the ratio; any positive mass gives the same answer.
      const ratio =
        calculateDeBroglieWavelength(REFERENCE_MASS, speed) / calculateDeBroglieWavelength(REFERENCE_MASS, referenceSpeed);
      const v1 = formatLatexSignificant(speed, 2);
      const v2 = formatLatexSignificant(referenceSpeed, 2);
      return {
        stemTh:
          `อนุภาคนิวตรอนเคลื่อนที่ด้วยอัตราเร็ว ${math(v1)} เมตรต่อวินาที จะมีความยาวคลื่นเดอบรอยล์เป็นกี่เท่า ` +
          `เมื่อเทียบกับอนุภาคนิวตรอนเคลื่อนที่ด้วยอัตราเร็ว ${math(v2)} เมตรต่อวินาที`,
        expected: ratio,
        decimals: 3,
        solution: {
          given: [`v_1 = ${v1}\\ \\text{m/s}`, `v_2 = ${v2}\\ \\text{m/s}`, '\\text{อนุภาคเดียวกัน จึงมีมวล } m_n \\text{ เท่ากัน}'],
          steps: [
            { labelTh: 'ความยาวคลื่นเดอบรอยล์', latex: '\\lambda = \\dfrac{h}{mv}' },
            {
              labelTh: 'อัตราส่วน (h และมวลนิวตรอนตัดกันไป)',
              latex: '\\dfrac{\\lambda_1}{\\lambda_2} = \\dfrac{h/(m_n v_1)}{h/(m_n v_2)} = \\dfrac{v_2}{v_1}'
            },
            {
              labelTh: 'แทนค่า',
              latex: `\\dfrac{\\lambda_1}{\\lambda_2} = \\dfrac{${v2}}{${v1}} = ${formatLatexSignificant(ratio, 3)}`
            }
          ],
          answerLatex: `\\dfrac{\\lambda_1}{\\lambda_2} = ${formatLatexSignificant(ratio, 3)}`,
          notes: [
            {
              kind: 'info',
              textTh:
                'อนุภาคชนิดเดียวกัน ความยาวคลื่นแปรผกผันกับอัตราเร็ว (λ ∝ 1/v) ' +
                `อนุภาคที่เร็วกว่าจึงมีความยาวคลื่นสั้นกว่า ไม่ต้องใช้ค่ามวลของนิวตรอน`
            },
            describeApproximation(assessNonRelativisticApproximation(Math.max(speed, referenceSpeed)))
          ]
        }
      };
    }
  }),

  // ============================== Category 3 — application ==============================
  numericTemplate({
    id: 'A1', category: 'application', part: 'B',
    standard: Object.freeze({ factor: 2 }),
    grid: Object.freeze({ factor: [3, 4, 5, 6, 8, 10] }),
    check: ({ factor }) => Number.isInteger(factor) && factor >= 2,
    provenanceTh: () => 'PART B · ความสัมพันธ์ λ ∝ 1/p (ข้อวิเคราะห์ที่ผู้พัฒนาสร้างขึ้น)',
    unitLabel: 'เท่า',
    build: ({ factor }) => {
      // Reference particle (an electron at 1.00e6 m/s, v << c): only the ratio matters.
      const referenceSpeed = 1.00e6;
      const before = calculateDeBroglieWavelength(ELECTRON_MASS, referenceSpeed);
      const after = calculateDeBroglieWavelength(ELECTRON_MASS, referenceSpeed * factor);
      const ratio = after / before;
      return {
        stemTh:
          `อนุภาคชนิดหนึ่งเคลื่อนที่ด้วยอัตราเร็ว ${math('v')} ซึ่งน้อยกว่าอัตราเร็วแสงมาก (ใช้ ${math('p = mv')}) ` +
          `ถ้าเพิ่มอัตราเร็วเป็น ${factor} เท่าของเดิมโดยมวลเท่าเดิม ความยาวคลื่นเดอบรอยล์ใหม่เป็นกี่เท่าของค่าเดิม ` +
          '(ตอบเป็นทศนิยมหรือเศษส่วน)',
        expected: ratio,
        decimals: 3,
        expectedText: `1/${factor} ≈ ${formatSignificant(ratio, 3)} เท่า`,
        solution: {
          given: [`v' = ${factor}v`, "m' = m"],
          steps: [
            { labelTh: 'ความยาวคลื่นเดิมและใหม่', latex: `\\lambda = \\dfrac{h}{mv}, \\qquad \\lambda' = \\dfrac{h}{m(${factor}v)}` },
            { labelTh: 'หาอัตราส่วน', latex: `\\dfrac{\\lambda'}{\\lambda} = \\dfrac{h/(m\\cdot ${factor}v)}{h/(mv)} = \\dfrac{1}{${factor}}` }
          ],
          answerLatex: `\\dfrac{\\lambda'}{\\lambda} = \\dfrac{1}{${factor}} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [{ kind: 'info', textTh: 'อัตราเร็วเป็น k เท่า → โมเมนตัมเป็น k เท่า → ความยาวคลื่นเป็น 1/k เท่า (λ ∝ 1/p)' }]
        }
      };
    }
  }),
  numericTemplate({
    id: 'A2', category: 'application', part: 'B',
    keepStandardAnswer: true, // its two variants are different questions; the grid is the variant itself
    standard: Object.freeze({ variant: 'energy' }),
    grid: Object.freeze({ variant: ['energy', 'speed'] }),
    check: ({ variant }) => variant === 'energy' || variant === 'speed',
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? 'PART B · ชวนคิด ข้อ (ค) พลังงานจลน์เท่ากัน'
      : 'PART B · ชวนคิด ข้อ (ก) หรือ (ค)'),
    unitLabel: 'เท่า',
    build: ({ variant }) => {
      let ratio;
      let condition;
      let steps;
      let answerNote;
      if (variant === 'energy') {
        const kineticEnergy = 1.00e-18;
        ratio =
          calculateDeBroglieWavelengthFromKineticEnergy(ELECTRON_MASS, kineticEnergy) /
          calculateDeBroglieWavelengthFromKineticEnergy(PROTON_MASS, kineticEnergy);
        condition = 'มีพลังงานจลน์เท่ากัน';
        steps = [
          { labelTh: 'โมเมนตัมจากพลังงานจลน์', latex: 'E_k = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; p = \\sqrt{2mE_k},\\quad \\lambda = \\dfrac{h}{\\sqrt{2mE_k}}' },
          { labelTh: 'อัตราส่วน (E_k เท่ากัน จึงตัดกันไป)', latex: '\\dfrac{\\lambda_e}{\\lambda_p} = \\sqrt{\\dfrac{m_p}{m_e}}' },
          { labelTh: 'แทนค่า', latex: `\\dfrac{\\lambda_e}{\\lambda_p} = \\sqrt{\\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}}} \\approx ${formatLatexSignificant(ratio, 3)}` }
        ];
        answerNote = 'พลังงานจลน์เท่ากัน: อิเล็กตรอนมวลน้อยกว่า จึงมีโมเมนตัมน้อยกว่า ความยาวคลื่นจึงยาวกว่าโปรตอน';
      } else {
        const speed = 1.00e6;
        ratio =
          calculateDeBroglieWavelength(ELECTRON_MASS, speed) / calculateDeBroglieWavelength(PROTON_MASS, speed);
        condition = 'มีอัตราเร็วเท่ากัน (ทั้งคู่น้อยกว่าอัตราเร็วแสงมาก)';
        steps = [
          { labelTh: 'ความยาวคลื่นของแต่ละอนุภาค', latex: '\\lambda_e = \\dfrac{h}{m_e v},\\qquad \\lambda_p = \\dfrac{h}{m_p v}' },
          { labelTh: 'อัตราส่วน (v เท่ากัน จึงตัดกันไป)', latex: '\\dfrac{\\lambda_e}{\\lambda_p} = \\dfrac{m_p}{m_e}' },
          { labelTh: 'แทนค่า', latex: `\\dfrac{\\lambda_e}{\\lambda_p} = \\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
        ];
        answerNote = 'อัตราเร็วเท่ากัน: อิเล็กตรอนมวลน้อยกว่า โมเมนตัมน้อยกว่า ความยาวคลื่นจึงยาวกว่าโปรตอนมาก';
      }
      return {
        stemTh:
          `อิเล็กตรอน (${math(`m_e = ${ELECTRON_LATEX}`)}) และโปรตอน (${math(`m_p = ${PROTON_LATEX}`)}) ${condition} ` +
          `อัตราส่วนความยาวคลื่นเดอบรอยล์ ${math('\\lambda_e / \\lambda_p')} มีค่าเท่าใด`,
        expected: ratio,
        decimals: 3,
        solution: {
          given: [`m_e = ${ELECTRON_LATEX}`, `m_p = ${PROTON_LATEX}`],
          steps,
          answerLatex: `\\dfrac{\\lambda_e}{\\lambda_p} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [{ kind: 'info', textTh: answerNote }]
        }
      };
    }
  }),
  numericTemplate({
    id: 'A3', category: 'application', part: 'C',
    standard: Object.freeze({ voltage: 54 }),
    grid: Object.freeze({ voltage: [40, 44, 48, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100] }),
    check: ({ voltage }) => {
      const { speed, wavelength } = acceleratedElectron(voltage);
      return (
        assessNonRelativisticApproximation(speed).status === 'valid' &&
        calculateGratingMaximumAngle(1, wavelength, DAVISSON_GERMER_SETUP.rowSpacing) !== null
      );
    },
    provenanceTh: () => 'PART C · การทดลองเดวิสสัน–เจอร์เมอร์ (INFO01) · ข้อวิเคราะห์ที่ผู้พัฒนาสร้างขึ้น ไม่ได้มาจากหนังสือเรียน',
    unitLabel: 'องศา (°)',
    build: ({ voltage }) => {
      const spacing = DAVISSON_GERMER_SETUP.rowSpacing;
      const { wavelength } = acceleratedElectron(voltage);
      const angleRad = calculateGratingMaximumAngle(1, wavelength, spacing);
      const angle = radiansToDegrees(angleRad);
      const voltageLatex = qty(voltage, 3, '\\text{V}');
      const spacingLatex = qty(spacing * 1e9, 3, '\\text{nm}');
      const notes = [
        {
          kind: 'info',
          textTh:
            'ค่า D = 0.215 nm เป็นค่าที่ใช้ในอินโฟกราฟิก INFO01 (ระยะห่างแถวอะตอมบนผิวนิกเกิล) ไม่ได้มาจากแบบฝึกหัดในหนังสือเรียน ' +
            'ยอดอันดับที่ 1 เกิดได้เมื่อ λ ≤ D เท่านั้น (V ตั้งแต่ประมาณ 32.5 V ขึ้นไป)'
        }
      ];
      if (voltage === 54) {
        notes.push({
          kind: 'info',
          textTh: 'ที่ 54 V การทดลองจริงในปี ค.ศ. 1927 พบยอดใกล้ 50° ซึ่งใกล้เคียงกับค่าที่คำนวณได้ (ค่านี้ใช้เปรียบเทียบเท่านั้น ไม่ได้นำมาคำนวณ)'
        });
      }
      return {
        stemTh:
          `ลำอิเล็กตรอนถูกเร่งจากหยุดนิ่งด้วยความต่างศักย์ ${voltage} V แล้วตกตั้งฉากกับผิวผลึกนิกเกิลที่มีแถวอะตอมห่างกัน ` +
          `${math('D = 0.215\\ \\text{nm}')} ยอดการเลี้ยวเบนอันดับที่ 1 เกิดที่มุม ${math('\\varphi')} (วัดจากแนวลำอิเล็กตรอนที่ตกกระทบ) ` +
          `ตามสมการ ${math('D\\sin\\varphi = \\lambda')} มุม ${math('\\varphi')} มีค่ากี่องศา`,
        expected: angle,
        decimals: 3,
        solution: {
          given: [`V = ${voltageLatex}`, `D = ${spacingLatex}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, '\\text{C}')},\\ h = ${H_LATEX}`],
          steps: [
            ...acceleratedElectronSteps(voltage, voltageLatex),
            { labelTh: 'ผลการคำนวณความยาวคลื่น', latex: `\\lambda = ${qty(wavelength * 1e9, 3, '\\text{nm}')}` },
            { labelTh: 'ยอดอันดับที่ 1: D sin φ = λ', latex: `\\sin\\varphi = \\dfrac{\\lambda}{D} = \\dfrac{${formatLatexSignificant(wavelength * 1e9, 3)}}{${formatLatexSignificant(spacing * 1e9, 3)}} = ${formatLatexSignificant(wavelength / spacing, 3)}` },
            { labelTh: 'หามุม', latex: `\\varphi = \\sin^{-1}(${formatLatexSignificant(wavelength / spacing, 3)}) \\approx ${formatLatexSignificant(angle, 3)}^\\circ` }
          ],
          answerLatex: `\\varphi \\approx ${formatLatexSignificant(angle, 3)}^\\circ`,
          notes
        }
      };
    }
  }),
  choiceTemplate({
    id: 'A4', category: 'application', part: 'D',
    provenanceTh: 'PART D · ฟิสิกส์ในชีวิตประจำวัน (ข้อ 5 ของฐานคำถามเชิงแนวคิด)',
    stemTh: 'ข้อใดกล่าวถึงเทคโนโลยีที่ใช้หลักฟิสิกส์อะตอมและควอนตัมได้ถูกต้อง',
    options: [
      { id: 'a', textTh: 'เทคโนโลยีควอนตัมทั้ง 7 ตัวอย่างใน PART D ทำงานโดยใช้ความยาวคลื่นเดอบรอยล์เหมือนกันทั้งหมด' },
      { id: 'b', textTh: 'LED เปล่งแสงเพราะลำอิเล็กตรอนเลี้ยวเบนผ่านผลึกของสารกึ่งตัวนำ' },
      { id: 'c', textTh: 'กล้องจุลทรรศน์อิเล็กตรอนใช้ความยาวคลื่นเดอบรอยล์ของอิเล็กตรอน ยิ่งความยาวคลื่นสั้นยิ่งแยกรายละเอียดเล็กได้' },
      { id: 'd', textTh: 'เซลล์สุริยะผลิตไฟฟ้าได้จากโฟตอนทุกชนิด ไม่ว่าโฟตอนนั้นมีพลังงานเท่าใด' }
    ],
    correctOptionId: 'c',
    explanationTh:
      'มีเพียงกล้องจุลทรรศน์อิเล็กตรอนที่ใช้ความยาวคลื่นเดอบรอยล์ของอิเล็กตรอนโดยตรง ความยาวคลื่นสั้นจึงแยกรายละเอียดได้เล็กกว่า ' +
      'เทคโนโลยีอื่นใช้หลักควอนตัมคนละแบบ LED เปล่งโฟตอนเมื่ออิเล็กตรอนรวมตัวกับโฮล (hf ≈ E_g) ไม่เกี่ยวกับการเลี้ยวเบนผ่านผลึก ' +
      'และเซลล์สุริยะต้องใช้โฟตอนที่มีพลังงานอย่างน้อยเท่าช่องว่างพลังงาน (hf ≥ E_g)'
  }),
  numericTemplate({
    id: 'A5', category: 'application', part: 'D',
    standard: Object.freeze({ voltage: 1.00e4, lightNm: 500 }),
    grid: Object.freeze({
      voltage: [2.0e3, 3.0e3, 4.0e3, 5.0e3, 6.0e3, 7.0e3, 8.0e3, 9.0e3],
      lightNm: [400, 420, 440, 450, 460, 480]
    }),
    check: ({ voltage }) => assessNonRelativisticApproximation(acceleratedElectron(voltage).speed).status !== 'invalid',
    provenanceTh: ({ mode }) => (mode === 'standard'
      ? 'PART D · ตัวอย่างกล้องจุลทรรศน์อิเล็กตรอน 10 kV (ตัวอย่างเพิ่มเติมที่ผู้พัฒนาสร้างขึ้น ไม่ได้มาจากหนังสือเรียน)'
      : 'ดัดแปลงจากตัวอย่างกล้องจุลทรรศน์อิเล็กตรอนใน PART D (ตัวอย่างเพิ่มเติมของผู้พัฒนา) โดยเปลี่ยนตัวเลข'),
    unitLabel: 'เท่า',
    build: ({ voltage, lightNm }) => {
      const { speed, wavelength } = acceleratedElectron(voltage);
      const lightWavelength = lightNm * 1e-9;
      const ratio = lightWavelength / wavelength;
      const voltageLatex = qty(voltage, 3, '\\text{V}');
      return {
        stemTh:
          `อิเล็กตรอนในกล้องจุลทรรศน์อิเล็กตรอนถูกเร่งจากหยุดนิ่งด้วยความต่างศักย์ ${voltage / 1000} kV (${formatSignificant(voltage, 3)} V) ` +
          `ความยาวคลื่นของแสงที่ตามองเห็นที่ใช้เปรียบเทียบคือ ${lightNm} nm ` +
          'ความยาวคลื่นของแสงยาวเป็นกี่เท่าของความยาวคลื่นเดอบรอยล์ของอิเล็กตรอน',
        expected: ratio,
        decimals: 3,
        solution: {
          given: [`V = ${voltageLatex}`, `\\lambda_{L} = ${lightNm}\\ \\text{nm}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, '\\text{C}')},\\ h = ${H_LATEX}`],
          steps: [
            ...acceleratedElectronSteps(voltage, voltageLatex),
            { labelTh: 'ผลการคำนวณความยาวคลื่นของอิเล็กตรอน', latex: `\\lambda_e = ${qty(wavelength, 3, '\\text{m}')}` },
            { labelTh: 'เปรียบเทียบกับแสง (λ_L คือความยาวคลื่นของแสง)', latex: `\\dfrac{\\lambda_{L}}{\\lambda_e} =\\dfrac{${formatLatexSignificant(lightWavelength, 3)}}{${formatLatexSignificant(wavelength, 3)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
          ],
          answerLatex: `\\dfrac{\\lambda_{L}}{\\lambda_e} \\approx ${formatLatexSignificant(ratio, 3)}`,
          notes: [
            { kind: 'info', textTh: `อัตราเร็วของอิเล็กตรอนคือ v ≈ ${formatSignificant(speed, 3)} m/s` },
            describeApproximation(assessNonRelativisticApproximation(speed)),
            { kind: 'info', textTh: 'ความยาวคลื่นสั้นกว่ามาก จึงแยกรายละเอียดที่เล็กกว่าแสงที่ตามองเห็นได้' }
          ]
        }
      };
    }
  })
]);

// ---------------------------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------------------------

const TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));

/** Strides that make the student number R modify the k-th generated parameter. */
const STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);

/** The ids of all templates in practice order (C1…C7, N1…N8, A1…A5). */
export const PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));

/**
 * @param {string} id
 * @returns {{ id: string, category: string, kind: 'concept'|'calculation', type: 'choice'|'numeric', part: string }}
 * @throws {RangeError} For an unknown id.
 */
export function describeTemplate(id) {
  const template = TEMPLATE_BY_ID.get(id);
  if (!template) throw new RangeError(`Unknown question template: "${id}"`);
  return Object.freeze({
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part
  });
}

/** @returns {ReturnType<typeof describeTemplate>[]} All 20 templates, in practice order. */
export function listTemplates() {
  return TEMPLATES.map((template) => describeTemplate(template.id));
}

/** The textbook answers, calculated once per template (never stored as a table in the source). */
const STANDARD_ANSWERS = new Map();
function standardAnswerOf(template) {
  if (!STANDARD_ANSWERS.has(template.id)) {
    STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
  }
  return STANDARD_ANSWERS.get(template.id);
}

/** True when the textbook answer would be accepted for these random parameters (it could be passed by memory). */
function acceptsStandardAnswer(template, params) {
  if (template.keepStandardAnswer) return false;
  return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, APP_CONFIG.numericAnswerTolerance);
}

/**
 * Generate the random-mode parameters of one template for one attempt.
 * @param {typeof TEMPLATES[number]} template
 * @param {number} studentNumber - R, already validated.
 * @param {number} seed - Attempt seed B.
 * @returns {Record<string, number|string>}
 * @throws {QuestionGenerationError} When no candidate passes the safety check.
 */
function generateRandomParams(template, studentNumber, seed) {
  const keys = Object.keys(template.grid);
  const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const random = createSeededRandom(hashSeed(seed, template.id, attempt));
    const params = {};
    keys.forEach((key, k) => {
      const values = template.grid[key];
      const base = randomIndex(random, values.length);
      params[key] = values[(base + studentNumber * STUDENT_STRIDES[k]) % values.length];
    });
    if (template.check(params) && !acceptsStandardAnswer(template, params)) return params;
  }
  throw new QuestionGenerationError(template.id, retries);
}

/** @returns {string} Accepted answer range, such as "7.70 × 10⁻¹⁵ – 8.18 × 10⁻¹⁵". */
function acceptedRangeText(expected, tolerance, unitLabel) {
  const low = formatSignificant(expected * (1 - tolerance), 3);
  const high = formatSignificant(expected * (1 + tolerance), 3);
  return `${low} – ${high} ${unitLabel}`;
}

/**
 * Build one question.
 * @param {string} templateId - One of PRACTICE_TEMPLATE_IDS.
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 *   `studentNumber` (1–40) and `seed` are required in random mode and ignored in standard mode.
 * @returns {Readonly<object>} A question, see the file header; numeric ones carry `expected`,
 *   `tolerance`, `unitLabel`, `expectedText`, `acceptedRangeText` and `solution`; choice ones carry
 *   `options` (display order), `correctOptionId` and `explanationTh`.
 * @throws {RangeError|TypeError|QuestionGenerationError}
 */
export function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
  const template = TEMPLATE_BY_ID.get(templateId);
  if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
  if (mode !== 'standard' && mode !== 'random') {
    throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
  }
  if (mode === 'random') {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    if (!Number.isInteger(studentNumber) || studentNumber < min || studentNumber > max) {
      throw new RangeError(`studentNumber must be an integer from ${min} to ${max} (received: ${String(studentNumber)})`);
    }
    if (!Number.isInteger(seed)) throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
  }

  const base = {
    id: template.id,
    category: template.category,
    kind: template.kind,
    type: template.type,
    part: template.part,
    mode
  };

  if (template.type === 'choice') {
    const options = mode === 'random'
      ? seededShuffle(template.options, createSeededRandom(hashSeed(seed, template.id, 'options')))
      : [...template.options];
    return Object.freeze({
      ...base,
      provenanceTh: template.provenanceTh,
      stemTh: template.stemTh,
      options: Object.freeze(options.map((option) => Object.freeze({ ...option }))),
      correctOptionId: template.correctOptionId,
      explanationTh: template.explanationTh,
      params: Object.freeze({})
    });
  }

  const params = mode === 'standard' ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
  const built = template.build(params);
  const tolerance = APP_CONFIG.numericAnswerTolerance;
  const decimals = built.decimals;
  return Object.freeze({
    ...base,
    provenanceTh: template.provenanceTh({ mode }),
    stemTh: built.stemTh,
    unitLabel: template.unitLabel,
    expected: built.expected,
    tolerance,
    expectedText: built.expectedText ?? `${formatSignificant(built.expected, decimals)} ${template.unitLabel}`,
    acceptedRangeText: acceptedRangeText(built.expected, tolerance, template.unitLabel),
    solution: Object.freeze(built.solution),
    params: Object.freeze({ ...params })
  });
}

/**
 * The 20 practice questions in order (category 1, then 2, then 3).
 * @param {{ mode: 'standard'|'random', studentNumber?: number, seed?: number }} context
 * @returns {Readonly<object>[]}
 */
export function buildPracticePaper(context) {
  return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
}

/**
 * The questions of one practice exam: 3 concept + 2 calculation questions drawn from the bank with a
 * seeded shuffle, concept questions first. The numbers are generated in random mode.
 * @param {{ studentNumber: number, seed: number }} context
 * @returns {Readonly<object>[]} Exactly `examConceptQuestions + examCalculationQuestions` questions.
 */
export function buildExamPaper({ studentNumber, seed }) {
  const concept = TEMPLATES.filter((template) => template.kind === 'concept').map((template) => template.id);
  const calculation = TEMPLATES.filter((template) => template.kind === 'calculation').map((template) => template.id);
  const pick = (pool, label, count) =>
    seededShuffle(pool, createSeededRandom(hashSeed(seed, 'exam', label))).slice(0, count);

  const ids = [
    ...pick(concept, 'concept', ASSESSMENT_SETTINGS.examConceptQuestions),
    ...pick(calculation, 'calculation', ASSESSMENT_SETTINGS.examCalculationQuestions)
  ];
  return ids.map((id) => buildQuestion(id, { mode: 'random', studentNumber, seed }));
}
