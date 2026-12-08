/**
 * @file main.js
 * @description Main application entry point for the Unit 19.3 Interactive Physics Learning Portal
 * (Wave–Particle Duality). Composition root: renders the worked examples, initialises section
 * navigation, sets up the global error boundary, initialises offline KaTeX formula rendering and
 * starts the SIM01 De Broglie Explorer, the SIM02 Wave–Particle Duality Explorer, the INFO01
 * Davisson–Germer infographic, the PRA01 practice and the EXAM01 timed practice exam.
 * Conforms to Physics Learning Standard (v1.13.0).
 */

import { APP_CONFIG } from './shared/config.js';
import { PLANCK_CONSTANT, SPEED_OF_LIGHT, ELEMENTARY_CHARGE, ELECTRON_MASS } from './shared/constants.js';

import { TabNavigatorAdapter } from './adapters/ui/tab-navigator.js';
import { WorkedExamplesUIAdapter } from './adapters/ui/worked-examples-ui.js';
import { ScrollRegionsAdapter } from './adapters/ui/scroll-regions.js';
import { DeBroglieExplorerUIAdapter } from './adapters/ui/de-broglie-explorer-ui.js';
import { DoubleSlitExplorerUIAdapter } from './adapters/ui/double-slit-explorer-ui.js';
import { DavissonGermerUIAdapter } from './adapters/ui/davisson-germer-ui.js';
import { PracticeUIAdapter } from './adapters/ui/practice-ui.js';
import { TimedAssessmentUIAdapter } from './adapters/ui/timed-assessment-ui.js';
import { KaTeXAdapter } from './adapters/formula/katex-adapter.js';

setupErrorBoundary();

document.addEventListener('DOMContentLoaded', () => {
  console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
  console.log(
    `[Physics Constants] h = ${PLANCK_CONSTANT.toExponential(3)} J·s, c = ${SPEED_OF_LIGHT.toExponential(2)} m/s, e = ${ELEMENTARY_CHARGE.toExponential(3)} C, me = ${ELECTRON_MASS.toExponential(3)} kg`
  );

  verifyKaTeXLoaded();

  try {
    // 1. Render worked examples and the wavelength comparison from the Physics Domain
    WorkedExamplesUIAdapter.renderAll(document);

    // 2. Initialize section & tab navigation (Home first)
    TabNavigatorAdapter.init();

    // 3. Render all offline KaTeX mathematical expressions
    renderAllMathFormulas();

    // 4. Keep sideways-scrolling equations and tables reachable by keyboard (only while they overflow)
    ScrollRegionsAdapter.init();

    // 5. SIM01 — De Broglie Explorer (last, so the learning content never depends on it)
    DeBroglieExplorerUIAdapter.init(document);

    // 6. SIM02 — Wave–Particle Duality Explorer (double slit; also independent of the learning content)
    DoubleSlitExplorerUIAdapter.init(document);

    // 7. INFO01 — Davisson–Germer infographic (also independent of the learning content)
    DavissonGermerUIAdapter.init(document);

    // 8. PRA01 — practice (15 questions) and 9. EXAM01 — timed practice exam. Each is independent,
    // so a failure in one cannot stop the other or anything above.
    initIsolated('PRA01 practice', () => PracticeUIAdapter.init(document));
    initIsolated('EXAM01 exam', () => TimedAssessmentUIAdapter.init(document));

    console.log('[Physics Portal] Unit 19.3 Wave–Particle Duality portal initialized successfully.');
  } catch (err) {
    console.error('[Physics Portal Error] Failed to initialize portal modules:', err);
  }
});

/** Run one optional feature; report its failure without letting it stop the rest of the portal. */
function initIsolated(label, init) {
  try {
    init();
  } catch (err) {
    console.error(`[Physics Portal Error] ${label} failed to start:`, err);
  }
}

function renderAllMathFormulas() {
  let attempts = 0;
  const maxAttempts = 20;

  const tryRender = () => {
    attempts++;
    if (typeof window.katex !== 'undefined') {
      KaTeXAdapter.renderAllMath(document.body);
    } else if (attempts < maxAttempts) {
      setTimeout(tryRender, 80);
    }
  };

  tryRender();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', () => {
      KaTeXAdapter.renderAllMath(document.body);
    });
  }
}

function verifyKaTeXLoaded() {
  if (typeof window.katex !== 'undefined') {
    console.log('[KaTeX Adapter] Local offline KaTeX engine loaded successfully.');
  } else {
    console.warn('[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...');
  }
}

function setupErrorBoundary() {
  window.addEventListener('error', (evt) => {
    console.error('[Global Error Boundary]', evt.message, evt.filename, evt.lineno);
  });

  window.addEventListener('unhandledrejection', (evt) => {
    console.error('[Unhandled Rejection Boundary]', evt.reason);
  });
}
