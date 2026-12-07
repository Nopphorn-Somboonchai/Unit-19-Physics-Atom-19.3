/**
 * @file worked-examples.js
 * @description Application Service for the 19.3.1 worked examples (de Broglie wavelength).
 * Orchestrates Physics Domain calls and returns structured, render-ready data. It contains no
 * DOM, Canvas, storage or KaTeX code (Architecture-Enforcement.md): every number shown to the
 * learner is computed from `src/physics/`, never hard-coded.
 *
 * Provenance of the examples (Physics Book 6, IPST, answer key for exercise 19.3):
 *   - proton        = exercise item 1      - racing car = exercise item 2
 *   - ball          = exercise item 4      (item 3, the mosquito mass problem, is asserted in
 *                                            tests/physics.test.js only and is not displayed)
 *   - electron-54v and electron-microscope-10kv are developer-added examples, NOT textbook
 *     exercises: the first leads into the Davisson–Germer introduction, the second is used in PART D.
 * The textbook's published answers are asserted in tests/physics.test.js.
 */

import {
  PLANCK_CONSTANT,
  ELEMENTARY_CHARGE,
  ELECTRON_MASS,
  PROTON_MASS
} from '../shared/constants.js';
import {
  calculateDeBroglieWavelength,
  calculateAcceleratedParticleWavelength,
  calculateSpeedFromKineticEnergy,
  assessNonRelativisticApproximation
} from '../physics/de-broglie.js';
import { kilometresPerHourToMetresPerSecond } from '../physics/units.js';
import { formatLatexSignificant, formatSignificant } from '../utils/format.js';

const H_TEXT = `${formatLatexSignificant(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`;
const UNIT_CHECK_MOMENTUM =
  '\\dfrac{\\text{J}\\cdot\\text{s}}{\\text{kg}\\cdot\\text{m/s}}' +
  '= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}';
const UNIT_CHECK_VOLTAGE =
  '\\dfrac{\\text{J}\\cdot\\text{s}}{\\sqrt{\\text{kg}\\cdot\\text{C}\\cdot\\text{V}}}' +
  '= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}';

/** Latex helper: value with unit, to `sigFigs` significant figures. */
function quantity(value, sigFigs, unitLatex) {
  return `${formatLatexSignificant(value, sigFigs)}\\ ${unitLatex}`;
}

/**
 * Thai explanation of how reliable p = mv is for a given speed.
 * @param {{ beta: number, relativeError: number, status: string }} assessment
 * @returns {{ kind: 'info' | 'warning', textTh: string }}
 */
export function describeApproximation(assessment) {
  const errorPct = assessment.relativeError * 100;
  const errorText = errorPct < 0.1 ? 'น้อยกว่า 0.1%' : `ประมาณ ${errorPct.toFixed(1)}%`;
  const ratio = `v/c ≈ ${formatSignificant(assessment.beta, 3)}`;

  if (assessment.status === 'valid') {
    return {
      kind: 'info',
      textTh: `${ratio} ซึ่งช้ากว่าแสงมาก จึงใช้ p = mv ได้แม่นยำ (คลาดเคลื่อน${errorText})`
    };
  }
  if (assessment.status === 'approximate') {
    return {
      kind: 'warning',
      textTh:
        `${ratio} เริ่มเร็วพอที่สูตรแบบไม่สัมพัทธภาพ p = mv จะคลาดเคลื่อน ${errorText} ` +
        'ซึ่งยังยอมรับได้ในระดับ ม.6 (ถ้าเร็วกว่านี้มาก ต้องใช้โมเมนตัมเชิงสัมพัทธภาพ ซึ่งอยู่นอกขอบเขตบทเรียนนี้)'
    };
  }
  return {
    kind: 'warning',
    textTh:
      `${ratio} เร็วเกินกว่าที่สูตร p = mv จะเชื่อถือได้ (คลาดเคลื่อน${errorText}) ` +
      'ต้องใช้โมเมนตัมเชิงสัมพัทธภาพ ซึ่งอยู่นอกขอบเขตบทเรียนนี้'
  };
}

/**
 * Build a "mass m moving at speed v" example (λ = h / mv).
 * @param {{ id: string, titleTh: string, problemTh: string, mass: number, massSigFigs: number,
 *           massText: string, speed: number, speedSigFigs: number, speedGivenLatex: string,
 *           convertFromKmH?: number, answerSigFigs: number, noteTh?: string }} def
 */
function buildMovingMassExample(def) {
  const speed = def.convertFromKmH !== undefined
    ? kilometresPerHourToMetresPerSecond(def.convertFromKmH)
    : def.speed;
  const wavelength = calculateDeBroglieWavelength(def.mass, speed);
  const assessment = assessNonRelativisticApproximation(speed);

  const massLatex = quantity(def.mass, def.massSigFigs, '\\text{kg}');
  const speedLatex = quantity(speed, def.speedSigFigs, '\\text{m/s}');

  const given = [`m = ${massLatex}`, def.speedGivenLatex, `h = ${H_TEXT}`];
  const steps = [];
  if (def.convertFromKmH !== undefined) {
    steps.push({
      labelTh: 'แปลงหน่วยอัตราเร็วให้เป็น SI (÷ 3.6)',
      latex: `v = \\dfrac{${def.convertFromKmH}\\ \\text{km/h}}{3.6} = ${speedLatex}`
    });
  }
  steps.push(
    { labelTh: 'เลือกสมการ', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}' },
    {
      labelTh: 'แทนค่า',
      latex: `\\lambda = \\dfrac{${H_TEXT}}{(${massLatex})(${speedLatex})}`
    },
    { labelTh: 'ตรวจสอบหน่วย', latex: UNIT_CHECK_MOMENTUM }
  );

  const notes = [describeApproximation(assessment)];
  if (def.noteTh) notes.push({ kind: 'info', textTh: def.noteTh });

  return {
    id: def.id,
    titleTh: def.titleTh,
    problemTh: def.problemTh,
    given,
    steps,
    answer: {
      wavelength,
      latex: `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, '\\text{m}')}`
    },
    notes,
    assessment
  };
}

/**
 * Build an "electron accelerated from rest through V volts" example (λ = h / sqrt(2 m e V)).
 * @param {{ id: string, titleTh: string, problemTh: string, voltage: number,
 *           voltageText: string, answerSigFigs: number, extraNotesTh?: string[],
 *           showNanometres: boolean }} def
 */
function buildAcceleratedElectronExample(def) {
  const wavelength = calculateAcceleratedParticleWavelength(
    ELECTRON_MASS, ELEMENTARY_CHARGE, def.voltage
  );
  const speed = calculateSpeedFromKineticEnergy(ELECTRON_MASS, ELEMENTARY_CHARGE * def.voltage);
  const assessment = assessNonRelativisticApproximation(speed);

  const given = [
    def.voltageText,
    `m_e = ${quantity(ELECTRON_MASS, 4, '\\text{kg}')},\\ e = ${quantity(ELEMENTARY_CHARGE, 4, '\\text{C}')}`,
    `h = ${H_TEXT}`
  ];
  const root = `\\sqrt{2(${formatLatexSignificant(ELECTRON_MASS, 4)})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})(${formatLatexSignificant(def.voltage, 3)})}`;
  const steps = [
    {
      labelTh: 'พลังงานจลน์ที่ได้จากการเร่ง (เริ่มจากหยุดนิ่ง) และโมเมนตัม',
      latex: 'E_k = eV = \\dfrac{p^2}{2m_e} \\;\\Rightarrow\\; p = \\sqrt{2m_e eV}'
    },
    { labelTh: 'เลือกสมการ', latex: '\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2m_e eV}}' },
    { labelTh: 'แทนค่า', latex: `\\lambda = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${root}}` },
    { labelTh: 'ตรวจสอบหน่วย', latex: UNIT_CHECK_VOLTAGE }
  ];

  const answerLatex = def.showNanometres
    ? `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, '\\text{m}')} = ${quantity(wavelength * 1e9, def.answerSigFigs, '\\text{nm}')}`
    : `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, '\\text{m}')}`;

  const notes = [
    {
      kind: 'info',
      textTh: `อัตราเร็วของอิเล็กตรอนคือ v ≈ ${formatSignificant(speed, 3)} m/s`
    },
    describeApproximation(assessment),
    ...(def.extraNotesTh ?? []).map((textTh) => ({ kind: 'info', textTh }))
  ];

  return {
    id: def.id,
    titleTh: def.titleTh,
    problemTh: def.problemTh,
    given,
    steps,
    answer: { wavelength, latex: answerLatex },
    notes,
    assessment
  };
}

const EXAMPLE_BUILDERS = Object.freeze({
  proton: () => buildMovingMassExample({
    id: 'proton',
    titleTh: 'โปรตอนที่เคลื่อนที่เร็ว',
    problemTh:
      'โปรตอนมวล 1.67 × 10⁻²⁷ kg เคลื่อนที่ด้วยอัตราเร็ว 5.00 × 10⁷ m/s ' +
      'มีความยาวคลื่นเดอบรอยล์เท่าใด',
    mass: PROTON_MASS, massSigFigs: 3,
    speed: 5.00e7, speedSigFigs: 3,
    speedGivenLatex: 'v = 5.00 \\times 10^{7}\\ \\text{m/s}',
    answerSigFigs: 3
  }),
  'race-car': () => buildMovingMassExample({
    id: 'race-car',
    titleTh: 'รถแข่งที่แล่นด้วยอัตราเร็วสูง',
    problemTh:
      'รถแข่งมวล (รวมผู้ขับ) 650 kg แล่นด้วยอัตราเร็ว 300 km/h มีความยาวคลื่นเดอบรอยล์เท่าใด',
    mass: 650, massSigFigs: 3,
    speed: 0, convertFromKmH: 300, speedSigFigs: 3,
    speedGivenLatex: 'v = 300\\ \\text{km/h}',
    answerSigFigs: 3
  }),
  ball: () => buildMovingMassExample({
    id: 'ball',
    titleTh: 'ลูกบอลที่กำลังเคลื่อนที่',
    problemTh: 'ลูกบอลมวล 0.40 kg เคลื่อนที่ด้วยอัตราเร็ว 10 m/s มีความยาวคลื่นเดอบรอยล์เท่าใด',
    mass: 0.40, massSigFigs: 2,
    speed: 10, speedSigFigs: 2,
    speedGivenLatex: 'v = 10\\ \\text{m/s}',
    answerSigFigs: 2,
    noteTh:
      'ค่านี้เล็กกว่าขนาดนิวเคลียส (ประมาณ 10⁻¹⁵ m) ราว 10¹⁹ เท่า จึงไม่มีเครื่องมือวัดใด ๆ ที่ทราบในปัจจุบัน ' +
      'ตรวจจับคลื่นเดอบรอยล์ของวัตถุขนาดนี้ได้'
  }),
  'electron-54v': () => buildAcceleratedElectronExample({
    id: 'electron-54v',
    titleTh: 'อิเล็กตรอนที่ถูกเร่งด้วยความต่างศักย์ 54 V',
    problemTh:
      'อิเล็กตรอนเริ่มเคลื่อนที่จากหยุดนิ่ง แล้วถูกเร่งด้วยความต่างศักย์ 54 V ' +
      'มีความยาวคลื่นเดอบรอยล์เท่าใด',
    voltage: 54, voltageText: 'V = 54\\ \\text{V}',
    answerSigFigs: 3, showNanometres: true,
    extraNotesTh: [
      'λ ≈ 0.167 nm อยู่ในระดับเดียวกับระยะห่างระหว่างอะตอมในผลึก (ประมาณ 10⁻¹⁰ m) ' +
      'จึงเป็นเหตุผลที่ลำอิเล็กตรอนพลังงานระดับนี้เลี้ยวเบนจากผลึกได้ (ดูการทดลอง Davisson–Germer)'
    ]
  }),
  'electron-microscope-10kv': () => buildAcceleratedElectronExample({
    id: 'electron-microscope-10kv',
    titleTh: 'อิเล็กตรอนในกล้องจุลทรรศน์อิเล็กตรอน',
    problemTh:
      'อิเล็กตรอนถูกเร่งจากหยุดนิ่งด้วยความต่างศักย์ 10 kV (1.00 × 10⁴ V) ' +
      'มีความยาวคลื่นเดอบรอยล์เท่าใด เมื่อเทียบกับแสงสีเขียว 500 nm',
    voltage: 1.00e4, voltageText: 'V = 1.00 \\times 10^{4}\\ \\text{V}',
    answerSigFigs: 3, showNanometres: false,
    extraNotesTh: [
      `λ สั้นกว่าแสงสีเขียว (500 nm) ประมาณ ${formatSignificant(500e-9 / calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 1.00e4), 2)} เท่า ` +
      'จึงแยกรายละเอียดที่เล็กกว่ามากได้'
    ]
  })
});

/** @returns {string[]} Ids of all available worked examples. */
export function listWorkedExampleIds() {
  return Object.keys(EXAMPLE_BUILDERS);
}

/**
 * Build one worked example by id.
 * @param {string} id
 * @returns {{ id: string, titleTh: string, problemTh: string, given: string[],
 *             steps: { labelTh: string, latex: string }[],
 *             answer: { wavelength: number, latex: string },
 *             notes: { kind: 'info' | 'warning', textTh: string }[],
 *             assessment: ReturnType<typeof assessNonRelativisticApproximation> }}
 * @throws {RangeError} For an unknown id (no silent fallback).
 */
export function buildWorkedExample(id) {
  const builder = Object.hasOwn(EXAMPLE_BUILDERS, id) ? EXAMPLE_BUILDERS[id] : undefined;
  if (!builder) {
    throw new RangeError(`Unknown worked example id: "${id}"`);
  }
  return builder();
}

/**
 * Reference length scales (order of magnitude) used by the wavelength comparison.
 * These are approximate teaching values, not measured data.
 */
const REFERENCE_SCALES = Object.freeze([
  { id: 'atom', labelTh: 'ขนาดอะตอม (ประมาณ)', length: 1e-10 },
  { id: 'nucleus', labelTh: 'ขนาดนิวเคลียส (ประมาณ)', length: 1e-15 }
]);

/**
 * Build the λ comparison used by the log-scale chart. Wavelengths come from the worked examples,
 * so the chart and the examples can never disagree.
 * @returns {{ id: string, labelTh: string, length: number, exponent: number,
 *             kind: 'wavelength' | 'reference' }[]} Sorted from longest to shortest length.
 */
export function buildWavelengthScale() {
  const wavelengthItems = ['electron-54v', 'proton', 'ball', 'race-car'].map((id) => {
    const example = buildWorkedExample(id);
    return { id, labelTh: example.titleTh, length: example.answer.wavelength, kind: 'wavelength' };
  });
  const referenceItems = REFERENCE_SCALES.map((ref) => ({ ...ref, kind: 'reference' }));

  return [...wavelengthItems, ...referenceItems]
    .map((item) => ({ ...item, exponent: Math.log10(item.length) }))
    .sort((a, b) => b.length - a.length);
}
