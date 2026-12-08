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
   * Feature availability. P01 delivers the learning content and P02 adds the simulations
   * (SIM01 and SIM02 are live; the Davisson–Germer infographic is still announced as coming
   * soon). Practice and Exam stay visible in the navigation but are presented as unavailable
   * until their phase (P03) is implemented.
   */
  features: Object.freeze({
    learning: Object.freeze({ available: true, phase: 'P01' }),
    simulations: Object.freeze({ available: true, phase: 'P02' }),
    practice: Object.freeze({ available: false, phase: 'P03' }),
    exam: Object.freeze({ available: false, phase: 'P03' })
  }),

  // --- Reserved for P03 (Practice / Timed Exam). Approved baseline values; not active in P01. ---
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
