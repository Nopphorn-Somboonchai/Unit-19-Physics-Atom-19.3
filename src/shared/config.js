/**
 * @file config.js
 * @description Application Configuration for Unit 19.3 Interactive Physics Learning Portal
 * (Wave–Particle Duality). Conforms to Physics Learning Standard (v1.13.0).
 */

/**
 * localStorage namespace for this project. GitHub Pages projects served from the same origin
 * share localStorage, so every key MUST start with this prefix and MUST NOT collide with the
 * Unit 19.2 keys (`u19_2_*`).
 */
export const STORAGE_NAMESPACE = 'u19_3_';

export const APP_CONFIG = {
  appName: 'Physics Unit 19.3: Wave–Particle Duality',
  projectName: 'Unit-19-Physics-Atom-19.3',
  version: '0.1.0',
  standardVersion: 'v1.13.0',
  courseCode: 'ว33206',
  courseName: 'ฟิสิกส์ 6 (ม.6)',
  chapterNumber: 19,
  sectionNumber: '19.3',
  chapterTitleTh: 'ฟิสิกส์อะตอม (19.3 ทวิภาวะของคลื่นและอนุภาค)',
  chapterTitleEn: 'Atomic Physics: 19.3 Wave–Particle Duality',
  schoolName: 'โรงเรียนห้องสอนศึกษา ในพระอุปถัมภ์ฯ',
  author: 'Nopphorn Somboonchai',

  /**
   * Feature availability. P01 delivers the learning content, P02 adds the simulations (SIM01,
   * SIM02 and the INFO01 Davisson–Germer infographic) and P03 adds PRA01 (16-question practice)
   * and EXAM01 (5-question timed practice exam).
   */
  features: Object.freeze({
    learning: Object.freeze({ available: true, phase: 'P01' }),
    simulations: Object.freeze({ available: true, phase: 'P02' }),
    practice: Object.freeze({ available: true, phase: 'P03' }),
    exam: Object.freeze({ available: true, phase: 'P03' })
  }),

  // --- P03 baseline values (Practice / Timed Exam), Owner-approved in P01 and used since P03. ---
  minRollNumber: 1,
  maxRollNumber: 40,
  numericAnswerTolerance: 0.03, // ±3% tolerance

  exam: {
    durationMinutes: 15,
    totalQuestions: 5,
    maxScore: 10,
    scorePerQuestion: 2,
    passingScore: 6, // 60%
    tolerancePercent: 3.0 // ±3% tolerance for numeric responses
  },

  storageKeys: {
    examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
    examSession: `${STORAGE_NAMESPACE}exam_active_session`,
    userPreferences: `${STORAGE_NAMESPACE}user_prefs`
  }
};

/**
 * P03 assessment settings that are not part of the approved baseline above. The student-number
 * range is derived from that baseline so there is a single source of truth.
 *
 *  - Practice (PRA01): 16 questions in 3 categories (5 concept, 6 calculation, 5 application).
 *  - Practice exam (EXAM01): 5 questions made of 3 concept + 2 calculation questions, i.e. 60% / 40%
 *    of the 10 points (the point values themselves live in `APP_CONFIG.exam`).
 *  - Generated questions: at most `maxGenerationRetries` regenerations before a question is refused
 *    (Dynamic-Quiz-System-Rules.md, recommended default 3).
 */
export const ASSESSMENT_SETTINGS = Object.freeze({
  practiceQuestionCount: 16,
  practiceCategories: 3,
  examConceptQuestions: 3,
  examCalculationQuestions: 2,
  studentNumberRange: Object.freeze({
    min: APP_CONFIG.minRollNumber,
    max: APP_CONFIG.maxRollNumber
  }),
  maxGenerationRetries: 3,
  maxAnswerLength: 40,
  fullNameLength: Object.freeze({ min: 2, max: 60 }),
  classroomLength: Object.freeze({ min: 1, max: 20 })
});
