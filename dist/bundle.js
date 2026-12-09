(() => {
  // src/shared/config.js
  var STORAGE_NAMESPACE = "u19_3_";
  var APP_CONFIG = {
    appName: "Physics Unit 19.3: Wave\u2013Particle Duality",
    projectName: "Unit-19-Physics-Atom-19.3",
    version: "0.1.0",
    standardVersion: "v1.13.0",
    courseCode: "\u0E2733206",
    courseName: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C 6 (\u0E21.6)",
    chapterNumber: 19,
    sectionNumber: "19.3",
    chapterTitleTh: "\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E30\u0E15\u0E2D\u0E21 (19.3 \u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04)",
    chapterTitleEn: "Atomic Physics: 19.3 Wave\u2013Particle Duality",
    schoolName: "\u0E42\u0E23\u0E07\u0E40\u0E23\u0E35\u0E22\u0E19\u0E2B\u0E49\u0E2D\u0E07\u0E2A\u0E2D\u0E19\u0E28\u0E36\u0E01\u0E29\u0E32 \u0E43\u0E19\u0E1E\u0E23\u0E30\u0E2D\u0E38\u0E1B\u0E16\u0E31\u0E21\u0E20\u0E4C\u0E2F",
    author: "Nopphorn Somboonchai",
    /**
     * Feature availability. P01 delivers the learning content, P02 adds the simulations (SIM01,
     * SIM02 and the INFO01 Davisson–Germer infographic) and P03 adds PRA01 (20-question practice)
     * and EXAM01 (5-question timed practice exam).
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "P01" }),
      simulations: Object.freeze({ available: true, phase: "P02" }),
      practice: Object.freeze({ available: true, phase: "P03" }),
      exam: Object.freeze({ available: true, phase: "P03" })
    }),
    // --- P03 baseline values (Practice / Timed Exam), Owner-approved in P01 and used since P03. ---
    minRollNumber: 1,
    maxRollNumber: 40,
    numericAnswerTolerance: 0.03,
    // ±3% tolerance
    exam: {
      durationMinutes: 15,
      totalQuestions: 5,
      maxScore: 10,
      scorePerQuestion: 2,
      passingScore: 6,
      // 60%
      tolerancePercent: 3
      // ±3% tolerance for numeric responses
    },
    storageKeys: {
      examResult: `${STORAGE_NAMESPACE}exam_latest_result`,
      examSession: `${STORAGE_NAMESPACE}exam_active_session`,
      userPreferences: `${STORAGE_NAMESPACE}user_prefs`
    }
  };
  var ASSESSMENT_SETTINGS = Object.freeze({
    practiceQuestionCount: 20,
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

  // src/shared/constants.js
  var PLANCK_CONSTANT = 6626e-37;
  var SPEED_OF_LIGHT = 3e8;
  var ELEMENTARY_CHARGE = 1602e-22;
  var ELECTRON_MASS = 9109e-34;
  var PROTON_MASS = 167e-29;
  var EV_TO_JOULES = ELEMENTARY_CHARGE;
  var JOULES_TO_EV = 1 / ELEMENTARY_CHARGE;
  var NON_RELATIVISTIC_ERROR_LIMITS = Object.freeze({
    valid: 0.01,
    approximate: 0.03
  });

  // src/adapters/formula/katex-adapter.js
  var KaTeXAdapter = class {
    /**
     * Render LaTeX string into a target DOM element
     * @param {string} latex
     * @param {HTMLElement|string} elementOrId
     * @param {boolean} [displayMode=false]
     * @returns {boolean}
     */
    static render(latex, elementOrId, displayMode = false) {
      if (typeof document === "undefined") return false;
      const el3 = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
      if (!el3) {
        console.warn(`[KaTeXAdapter] Target element "${elementOrId}" not found in DOM`);
        return false;
      }
      if (typeof window.katex === "undefined") {
        el3.textContent = latex;
        return false;
      }
      try {
        window.katex.render(latex, el3, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
        return true;
      } catch (err) {
        console.error("[KaTeXAdapter] KaTeX render error:", err);
        el3.textContent = latex;
        return false;
      }
    }
    /**
     * Render LaTeX string to HTML string
     * @param {string} latex
     * @param {boolean} [displayMode=false]
     * @returns {string}
     */
    static renderToString(latex, displayMode = false) {
      if (typeof window === "undefined" || typeof window.katex === "undefined") {
        return latex;
      }
      try {
        return window.katex.renderToString(latex, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
      } catch {
        return latex;
      }
    }
    /**
     * Safely scan and render all mathematical formulas in a container element
     * @param {HTMLElement|string} [container=document.body]
     */
    static renderAllMath(container = document.body) {
      if (typeof document === "undefined") return;
      const targetEl = typeof container === "string" ? document.getElementById(container) : container;
      if (!targetEl) return;
      if (typeof window !== "undefined" && typeof window.renderMathInElement === "function") {
        try {
          window.renderMathInElement(targetEl, {
            delimiters: [
              { left: "$$", right: "$$", display: true },
              { left: "\\[", right: "\\]", display: true },
              { left: "\\(", right: "\\)", display: false },
              { left: "$", right: "$", display: false }
            ],
            ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input", "select", "option"],
            throwOnError: false,
            strict: false,
            errorColor: "#ef4444"
          });
        } catch (err) {
          console.warn("[KaTeXAdapter] renderMathInElement failed:", err);
        }
      }
    }
  };

  // src/adapters/ui/tab-navigator.js
  var SECTION_IDS = Object.freeze(["home", "learn", "simulations", "practice", "exam"]);
  var LEARN_TAB_IDS = Object.freeze(["part-a", "part-b", "part-c", "part-d"]);
  var TAB_ACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 bg-white text-blue-600 shadow-sm cursor-pointer";
  var TAB_INACTIVE_CLASS = "flex-1 min-w-[160px] text-center py-2.5 text-xs md:text-sm font-bold rounded-lg transition-all duration-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200/50 cursor-pointer";
  var TabNavigatorAdapter = class {
    static currentSection = "home";
    static currentLearnTab = "part-a";
    /**
     * Switch between primary sections.
     * @param {'home'|'learn'|'simulations'|'practice'|'exam'} targetSection
     * @param {{ focus?: boolean }} [options] - Move focus to the section heading (default true).
     * @throws {RangeError} For an unknown section id.
     */
    static showSection(targetSection, { focus = true } = {}) {
      if (!SECTION_IDS.includes(targetSection)) {
        throw new RangeError(`Unknown section: "${targetSection}"`);
      }
      this.currentSection = targetSection;
      if (typeof document === "undefined") return;
      SECTION_IDS.forEach((sec) => {
        const el3 = document.getElementById(`sec-${sec}`);
        if (el3) el3.classList.toggle("hidden", sec !== targetSection);
      });
      document.querySelectorAll("[data-nav-target]").forEach((btn) => {
        if (btn.dataset.navTarget === targetSection) {
          btn.setAttribute("aria-current", "page");
        } else {
          btn.removeAttribute("aria-current");
        }
      });
      this.setMobileMenuOpen(false);
      if (targetSection === "learn") {
        this.switchLearnTab(this.currentLearnTab);
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const activeContainer = document.getElementById(`sec-${targetSection}`);
          if (activeContainer) KaTeXAdapter.renderAllMath(activeContainer);
        });
      }
      if (focus) {
        window.scrollTo({ top: 0, behavior: "auto" });
        const heading = document.querySelector(`#sec-${targetSection} h2`);
        if (heading) heading.focus({ preventScroll: true });
      }
    }
    /**
     * Switch between the 4 Learn sub-tabs (PART A–D).
     * @param {'part-a'|'part-b'|'part-c'|'part-d'} tabId
     * @throws {RangeError} For an unknown tab id.
     */
    static switchLearnTab(tabId) {
      if (!LEARN_TAB_IDS.includes(tabId)) {
        throw new RangeError(`Unknown learn tab: "${tabId}"`);
      }
      this.currentLearnTab = tabId;
      if (typeof document === "undefined") return;
      LEARN_TAB_IDS.forEach((key) => {
        const btn = document.getElementById(`btn-tab-${key}`);
        const content = document.getElementById(`learn-tab-${key}`);
        const isActive = key === tabId;
        if (btn) {
          btn.className = isActive ? TAB_ACTIVE_CLASS : TAB_INACTIVE_CLASS;
          btn.setAttribute("aria-selected", String(isActive));
        }
        if (content) content.classList.toggle("hidden", !isActive);
      });
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          const content = document.getElementById(`learn-tab-${tabId}`);
          if (content) KaTeXAdapter.renderAllMath(content);
        });
      }
    }
    /** Open a specific PART of the Learn section from anywhere (e.g. a Home card). */
    static openLearnPart(tabId) {
      this.switchLearnTab(tabId);
      this.showSection("learn");
    }
    static setMobileMenuOpen(isOpen) {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) mobileMenu.classList.toggle("hidden", !isOpen);
      const toggle = document.getElementById("btn-mobile-menu");
      if (toggle) toggle.setAttribute("aria-expanded", String(Boolean(isOpen)));
    }
    static toggleMobileMenu() {
      if (typeof document === "undefined") return;
      const mobileMenu = document.getElementById("mobile-menu");
      if (mobileMenu) this.setMobileMenuOpen(mobileMenu.classList.contains("hidden"));
    }
    static init() {
      if (typeof window !== "undefined") {
        window.showSection = (sectionId) => this.showSection(sectionId);
        window.switchLearnTab = (tabId) => this.switchLearnTab(tabId);
        window.openLearnPart = (tabId) => this.openLearnPart(tabId);
        window.toggleMobileMenu = () => this.toggleMobileMenu();
      }
      this.showSection("home", { focus: false });
    }
  };

  // src/physics/units.js
  function requireFiniteNumber(value, name) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError(`${name} must be a finite number (received: ${String(value)})`);
    }
    return value;
  }
  function requirePositive(value, name) {
    requireFiniteNumber(value, name);
    if (value <= 0) {
      throw new RangeError(`${name} must be greater than zero (received: ${value})`);
    }
    return value;
  }
  function requireNonNegative(value, name) {
    requireFiniteNumber(value, name);
    if (value < 0) {
      throw new RangeError(`${name} must not be negative (received: ${value})`);
    }
    return value;
  }
  function joulesToElectronvolts(energyJ) {
    requireFiniteNumber(energyJ, "energyJ");
    return energyJ / EV_TO_JOULES;
  }
  function kilometresPerHourToMetresPerSecond(speedKmPerHour) {
    requireFiniteNumber(speedKmPerHour, "speedKmPerHour");
    return speedKmPerHour / 3.6;
  }

  // src/physics/de-broglie.js
  function calculateMomentum(mass, speed) {
    requirePositive(mass, "mass");
    requireNonNegative(speed, "speed");
    return mass * speed;
  }
  function calculateDeBroglieWavelengthFromMomentum(momentum) {
    requireNonNegative(momentum, "momentum");
    if (momentum === 0) return Infinity;
    return PLANCK_CONSTANT / momentum;
  }
  function calculateDeBroglieWavelength(mass, speed) {
    return calculateDeBroglieWavelengthFromMomentum(calculateMomentum(mass, speed));
  }
  function calculateMassFromWavelength(wavelength, speed) {
    requirePositive(wavelength, "wavelength");
    requirePositive(speed, "speed");
    return PLANCK_CONSTANT / (wavelength * speed);
  }
  function calculateSpeedFromKineticEnergy(mass, kineticEnergy) {
    requirePositive(mass, "mass");
    requireNonNegative(kineticEnergy, "kineticEnergy");
    return Math.sqrt(2 * kineticEnergy / mass);
  }
  function calculateDeBroglieWavelengthFromKineticEnergy(mass, kineticEnergy) {
    requirePositive(mass, "mass");
    requireNonNegative(kineticEnergy, "kineticEnergy");
    return calculateDeBroglieWavelengthFromMomentum(Math.sqrt(2 * mass * kineticEnergy));
  }
  function calculateAcceleratedParticleWavelength(mass, charge, voltage) {
    requirePositive(mass, "mass");
    requirePositive(charge, "charge");
    requireNonNegative(voltage, "voltage");
    return calculateDeBroglieWavelengthFromKineticEnergy(mass, charge * voltage);
  }
  function assessNonRelativisticApproximation(speed) {
    requireNonNegative(speed, "speed");
    if (speed >= SPEED_OF_LIGHT) {
      throw new RangeError(`speed must be less than the speed of light (received: ${speed} m/s)`);
    }
    const beta = speed / SPEED_OF_LIGHT;
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    const relativeError = gamma - 1;
    let status = "invalid";
    if (relativeError <= NON_RELATIVISTIC_ERROR_LIMITS.valid) status = "valid";
    else if (relativeError <= NON_RELATIVISTIC_ERROR_LIMITS.approximate) status = "approximate";
    return { beta, gamma, relativeError, status };
  }

  // src/utils/format.js
  function toSuperscriptExponent(exp) {
    const map = {
      "-": "\u207B",
      "0": "\u2070",
      "1": "\xB9",
      "2": "\xB2",
      "3": "\xB3",
      "4": "\u2074",
      "5": "\u2075",
      "6": "\u2076",
      "7": "\u2077",
      "8": "\u2078",
      "9": "\u2079"
    };
    return String(exp).split("").map((ch) => map[ch] || ch).join("");
  }
  function splitScientific(val, decimals) {
    const [mantissa, exponent] = val.toExponential(decimals).split("e");
    return { mantissa, exponent: Number(exponent) };
  }
  function requireNumber(num) {
    const val = Number(num);
    if (typeof num === "boolean" || num === null || num === void 0 || Number.isNaN(val)) {
      throw new TypeError(`Cannot format a non-numeric value: ${String(num)}`);
    }
    return val;
  }
  function formatSignificantWith(num, sigFigs, scientific, infinityText) {
    const val = requireNumber(num);
    if (!Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 15) {
      throw new RangeError(`sigFigs must be an integer from 1 to 15 (received: ${sigFigs})`);
    }
    if (val === 0) return "0";
    if (!Number.isFinite(val)) return val > 0 ? infinityText : `-${infinityText}`;
    const absVal = Math.abs(val);
    if (absVal >= 0.01 && absVal < 1e4) {
      const fixed = val.toPrecision(sigFigs);
      return fixed.includes("e") ? String(Math.round(Number(fixed))) : fixed;
    }
    const { mantissa, exponent } = splitScientific(val, sigFigs - 1);
    return scientific(mantissa, exponent);
  }
  function formatLatexSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \\times 10^{${e}}`,
      "\\infty"
    );
  }
  function formatSignificant(num, sigFigs = 3) {
    return formatSignificantWith(
      num,
      sigFigs,
      (m, e) => `${m} \xD7 10${toSuperscriptExponent(e)}`,
      "\u221E"
    );
  }

  // src/application/worked-examples.js
  var H_TEXT = `${formatLatexSignificant(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`;
  var UNIT_CHECK_MOMENTUM = "\\dfrac{\\text{J}\\cdot\\text{s}}{\\text{kg}\\cdot\\text{m/s}}= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}";
  var UNIT_CHECK_VOLTAGE = "\\dfrac{\\text{J}\\cdot\\text{s}}{\\sqrt{\\text{kg}\\cdot\\text{C}\\cdot\\text{V}}}= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}";
  function quantity(value, sigFigs, unitLatex) {
    return `${formatLatexSignificant(value, sigFigs)}\\ ${unitLatex}`;
  }
  function describeApproximation(assessment) {
    const errorPct = assessment.relativeError * 100;
    const errorText = errorPct < 0.1 ? "\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 0.1%" : `\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${errorPct.toFixed(1)}%`;
    const ratio = `v/c \u2248 ${formatSignificant(assessment.beta, 3)}`;
    if (assessment.status === "valid") {
      return {
        kind: "info",
        textTh: `${ratio} \u0E0B\u0E36\u0E48\u0E07\u0E0A\u0E49\u0E32\u0E01\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49 p = mv \u0E44\u0E14\u0E49\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33 (\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19${errorText})`
      };
    }
    if (assessment.status === "approximate") {
      return {
        kind: "warning",
        textTh: `${ratio} \u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E23\u0E47\u0E27\u0E1E\u0E2D\u0E17\u0E35\u0E48\u0E2A\u0E39\u0E15\u0E23\u0E41\u0E1A\u0E1A\u0E44\u0E21\u0E48\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E p = mv \u0E08\u0E30\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19 ${errorText} \u0E0B\u0E36\u0E48\u0E07\u0E22\u0E31\u0E07\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E44\u0E14\u0E49\u0E43\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A \u0E21.6 (\u0E16\u0E49\u0E32\u0E40\u0E23\u0E47\u0E27\u0E01\u0E27\u0E48\u0E32\u0E19\u0E35\u0E49\u0E21\u0E32\u0E01 \u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E \u0E0B\u0E36\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E19\u0E2D\u0E01\u0E02\u0E2D\u0E1A\u0E40\u0E02\u0E15\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19\u0E19\u0E35\u0E49)`
      };
    }
    return {
      kind: "warning",
      textTh: `${ratio} \u0E40\u0E23\u0E47\u0E27\u0E40\u0E01\u0E34\u0E19\u0E01\u0E27\u0E48\u0E32\u0E17\u0E35\u0E48\u0E2A\u0E39\u0E15\u0E23 p = mv \u0E08\u0E30\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E16\u0E37\u0E2D\u0E44\u0E14\u0E49 (\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19${errorText}) \u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E \u0E0B\u0E36\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E19\u0E2D\u0E01\u0E02\u0E2D\u0E1A\u0E40\u0E02\u0E15\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19\u0E19\u0E35\u0E49`
    };
  }
  function buildMovingMassExample(def) {
    const speed = def.convertFromKmH !== void 0 ? kilometresPerHourToMetresPerSecond(def.convertFromKmH) : def.speed;
    const wavelength = calculateDeBroglieWavelength(def.mass, speed);
    const assessment = assessNonRelativisticApproximation(speed);
    const massLatex = quantity(def.mass, def.massSigFigs, "\\text{kg}");
    const speedLatex = quantity(speed, def.speedSigFigs, "\\text{m/s}");
    const given = [`m = ${massLatex}`, def.speedGivenLatex, `h = ${H_TEXT}`];
    const steps = [];
    if (def.convertFromKmH !== void 0) {
      steps.push({
        labelTh: "\u0E41\u0E1B\u0E25\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E47\u0E19 SI (\xF7 3.6)",
        latex: `v = \\dfrac{${def.convertFromKmH}\\ \\text{km/h}}{3.6} = ${speedLatex}`
      });
    }
    steps.push(
      { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}" },
      {
        labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32",
        latex: `\\lambda = \\dfrac{${H_TEXT}}{(${massLatex})(${speedLatex})}`
      },
      { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: UNIT_CHECK_MOMENTUM }
    );
    const notes = [describeApproximation(assessment)];
    if (def.noteTh) notes.push({ kind: "info", textTh: def.noteTh });
    return {
      id: def.id,
      titleTh: def.titleTh,
      problemTh: def.problemTh,
      given,
      steps,
      answer: {
        wavelength,
        latex: `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, "\\text{m}")}`
      },
      notes,
      assessment
    };
  }
  function buildAcceleratedElectronExample(def) {
    const wavelength = calculateAcceleratedParticleWavelength(
      ELECTRON_MASS,
      ELEMENTARY_CHARGE,
      def.voltage
    );
    const speed = calculateSpeedFromKineticEnergy(ELECTRON_MASS, ELEMENTARY_CHARGE * def.voltage);
    const assessment = assessNonRelativisticApproximation(speed);
    const given = [
      def.voltageText,
      `m_e = ${quantity(ELECTRON_MASS, 4, "\\text{kg}")},\\ e = ${quantity(ELEMENTARY_CHARGE, 4, "\\text{C}")}`,
      `h = ${H_TEXT}`
    ];
    const root = `\\sqrt{2(${formatLatexSignificant(ELECTRON_MASS, 4)})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})(${formatLatexSignificant(def.voltage, 3)})}`;
    const steps = [
      {
        labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E40\u0E23\u0E48\u0E07 (\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07) \u0E41\u0E25\u0E30\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21",
        latex: "E_k = eV = \\dfrac{p^2}{2m_e} \\;\\Rightarrow\\; p = \\sqrt{2m_e eV}"
      },
      { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2m_e eV}}" },
      { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${root}}` },
      { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: UNIT_CHECK_VOLTAGE }
    ];
    const answerLatex = def.showNanometres ? `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, "\\text{m}")} = ${quantity(wavelength * 1e9, def.answerSigFigs, "\\text{nm}")}` : `\\lambda \\approx ${quantity(wavelength, def.answerSigFigs, "\\text{m}")}`;
    const notes = [
      {
        kind: "info",
        textTh: `\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E04\u0E37\u0E2D v \u2248 ${formatSignificant(speed, 3)} m/s`
      },
      describeApproximation(assessment),
      ...(def.extraNotesTh ?? []).map((textTh) => ({ kind: "info", textTh }))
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
  var EXAMPLE_BUILDERS = Object.freeze({
    proton: () => buildMovingMassExample({
      id: "proton",
      titleTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E23\u0E47\u0E27",
      problemTh: "\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E27\u0E25 1.67 \xD7 10\u207B\xB2\u2077 kg \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 5.00 \xD7 10\u2077 m/s \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      mass: PROTON_MASS,
      massSigFigs: 3,
      speed: 5e7,
      speedSigFigs: 3,
      speedGivenLatex: "v = 5.00 \\times 10^{7}\\ \\text{m/s}",
      answerSigFigs: 3
    }),
    "race-car": () => buildMovingMassExample({
      id: "race-car",
      titleTh: "\u0E23\u0E16\u0E41\u0E02\u0E48\u0E07\u0E17\u0E35\u0E48\u0E41\u0E25\u0E48\u0E19\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E2A\u0E39\u0E07",
      problemTh: "\u0E23\u0E16\u0E41\u0E02\u0E48\u0E07\u0E21\u0E27\u0E25 (\u0E23\u0E27\u0E21\u0E1C\u0E39\u0E49\u0E02\u0E31\u0E1A) 650 kg \u0E41\u0E25\u0E48\u0E19\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 300 km/h \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      mass: 650,
      massSigFigs: 3,
      speed: 0,
      convertFromKmH: 300,
      speedSigFigs: 3,
      speedGivenLatex: "v = 300\\ \\text{km/h}",
      answerSigFigs: 3
    }),
    ball: () => buildMovingMassExample({
      id: "ball",
      titleTh: "\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48",
      problemTh: "\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E21\u0E27\u0E25 0.40 kg \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 10 m/s \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      mass: 0.4,
      massSigFigs: 2,
      speed: 10,
      speedSigFigs: 2,
      speedGivenLatex: "v = 10\\ \\text{m/s}",
      answerSigFigs: 2,
      noteTh: "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E19\u0E32\u0E14\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 10\u207B\xB9\u2075 m) \u0E23\u0E32\u0E27 10\xB9\u2079 \u0E40\u0E17\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E21\u0E37\u0E2D\u0E27\u0E31\u0E14\u0E43\u0E14 \u0E46 \u0E17\u0E35\u0E48\u0E17\u0E23\u0E32\u0E1A\u0E43\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19 \u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E15\u0E16\u0E38\u0E02\u0E19\u0E32\u0E14\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49"
    }),
    "electron-54v": () => buildAcceleratedElectronExample({
      id: "electron-54v",
      titleTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C 54 V",
      problemTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07 \u0E41\u0E25\u0E49\u0E27\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C 54 V \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14",
      voltage: 54,
      voltageText: "V = 54\\ \\text{V}",
      answerSigFigs: 3,
      showNanometres: true,
      extraNotesTh: [
        "\u03BB \u2248 0.167 nm \u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E43\u0E19\u0E1C\u0E25\u0E36\u0E01 (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 10\u207B\xB9\u2070 m) \u0E08\u0E36\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E19\u0E35\u0E49\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E08\u0E32\u0E01\u0E1C\u0E25\u0E36\u0E01\u0E44\u0E14\u0E49 (\u0E14\u0E39\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07 Davisson\u2013Germer)"
      ]
    }),
    "electron-microscope-10kv": () => buildAcceleratedElectronExample({
      id: "electron-microscope-10kv",
      titleTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
      problemTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C 10 kV (1.00 \xD7 10\u2074 V) \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E41\u0E2A\u0E07\u0E2A\u0E35\u0E40\u0E02\u0E35\u0E22\u0E27 500 nm",
      voltage: 1e4,
      voltageText: "V = 1.00 \\times 10^{4}\\ \\text{V}",
      answerSigFigs: 3,
      showNanometres: false,
      extraNotesTh: [
        `\u03BB \u0E2A\u0E31\u0E49\u0E19\u0E01\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E2A\u0E35\u0E40\u0E02\u0E35\u0E22\u0E27 (500 nm) \u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${formatSignificant(5e-7 / calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, 1e4), 2)} \u0E40\u0E17\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E41\u0E22\u0E01\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E17\u0E35\u0E48\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E21\u0E32\u0E01\u0E44\u0E14\u0E49`
      ]
    })
  });
  function buildWorkedExample(id) {
    const builder = Object.hasOwn(EXAMPLE_BUILDERS, id) ? EXAMPLE_BUILDERS[id] : void 0;
    if (!builder) {
      throw new RangeError(`Unknown worked example id: "${id}"`);
    }
    return builder();
  }
  var REFERENCE_SCALES = Object.freeze([
    { id: "atom", labelTh: "\u0E02\u0E19\u0E32\u0E14\u0E2D\u0E30\u0E15\u0E2D\u0E21 (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13)", length: 1e-10 },
    { id: "nucleus", labelTh: "\u0E02\u0E19\u0E32\u0E14\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13)", length: 1e-15 }
  ]);
  function buildWavelengthScale() {
    const wavelengthItems = ["electron-54v", "proton", "ball", "race-car"].map((id) => {
      const example = buildWorkedExample(id);
      return { id, labelTh: example.titleTh, length: example.answer.wavelength, kind: "wavelength" };
    });
    const referenceItems = REFERENCE_SCALES.map((ref) => ({ ...ref, kind: "reference" }));
    return [...wavelengthItems, ...referenceItems].map((item) => ({ ...item, exponent: Math.log10(item.length) })).sort((a, b) => b.length - a.length);
  }

  // src/adapters/ui/worked-examples-ui.js
  var SCALE_MIN_EXPONENT = -40;
  var SCALE_MAX_EXPONENT = -8;
  var NOTE_STYLES = Object.freeze({
    info: {
      box: "bg-sky-50 border-sky-200 text-sky-900",
      icon: "fa-solid fa-circle-info text-sky-600"
    },
    warning: {
      box: "bg-amber-50 border-amber-300 text-amber-900",
      icon: "fa-solid fa-triangle-exclamation text-amber-600"
    }
  });
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var WorkedExamplesUIAdapter = class {
    /** Render every worked example and chart placeholder found under `root`. */
    static renderAll(root = document) {
      root.querySelectorAll("[data-worked-example]").forEach((host) => this.renderExample(host));
      root.querySelectorAll("[data-wavelength-scale]").forEach((host) => this.renderScale(host));
    }
    /** @param {HTMLElement} host */
    static renderExample(host) {
      const id = host.dataset.workedExample;
      const label = host.dataset.exampleLabel || "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07";
      let example;
      try {
        example = buildWorkedExample(id);
      } catch (err) {
        console.error("[WorkedExamplesUIAdapter]", err);
        host.replaceChildren(el("p", "text-sm text-red-700", `\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07 "${id}" \u0E44\u0E14\u0E49`));
        return;
      }
      const title = el("h4", "text-base font-bold text-slate-900", `${label}: ${example.titleTh}`);
      const problem = el("p", "text-sm text-slate-700 leading-relaxed", example.problemTh);
      const givenList = el("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
      example.given.forEach((latex) => givenList.append(el("li", "", `\\(${latex}\\)`)));
      const givenBlock = el("div", "space-y-1");
      givenBlock.append(el("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), givenList);
      const stepList = el("ol", "space-y-2");
      example.steps.forEach((step, index) => {
        const item = el("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
        item.append(
          el("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
          el("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
        );
        stepList.append(item);
      });
      const answer = el("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer.append(
        el("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
        el("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${example.answer.latex}\\]`)
      );
      const noteNodes = example.notes.map((note) => {
        const style = NOTE_STYLES[note.kind] ?? NOTE_STYLES.info;
        const box = el("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
        const icon2 = el("i", `${style.icon} mt-0.5`);
        icon2.setAttribute("aria-hidden", "true");
        box.append(icon2, el("span", "", note.textTh));
        return box;
      });
      host.replaceChildren(title, problem, givenBlock, stepList, answer, ...noteNodes);
    }
    /** @param {HTMLElement} host */
    static renderScale(host) {
      const items = buildWavelengthScale();
      const span = SCALE_MAX_EXPONENT - SCALE_MIN_EXPONENT;
      const list = el("ul", "space-y-3");
      list.setAttribute("aria-label", "\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E25\u0E30\u0E27\u0E31\u0E15\u0E16\u0E38 \u0E40\u0E23\u0E35\u0E22\u0E07\u0E08\u0E32\u0E01\u0E22\u0E32\u0E27\u0E44\u0E1B\u0E2A\u0E31\u0E49\u0E19");
      items.forEach((item) => {
        const percent = Math.min(100, Math.max(0, (item.exponent - SCALE_MIN_EXPONENT) / span * 100));
        const isReference = item.kind === "reference";
        const row = el("li", "grid grid-cols-1 sm:grid-cols-[14rem_1fr] gap-1 sm:gap-3 items-center");
        const caption = el("div", "text-xs");
        caption.append(
          el("div", `font-bold ${isReference ? "text-amber-800" : "text-slate-800"}`, item.labelTh),
          el("div", "font-mono text-slate-600", `${isReference ? "\u2248" : "\u03BB \u2248"} ${formatSignificant(item.length, 3)} m`)
        );
        const track = el("div", "h-4 rounded-full bg-slate-100 border border-slate-200 overflow-hidden");
        track.setAttribute("aria-hidden", "true");
        const bar = el(
          "div",
          isReference ? "h-full rounded-full border-2 border-dashed border-amber-500 bg-amber-100" : "h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500"
        );
        bar.style.width = `${percent.toFixed(1)}%`;
        track.append(bar);
        row.append(caption, track);
        list.append(row);
      });
      const axis = el(
        "p",
        "text-[11px] text-slate-500 leading-relaxed",
        "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E41\u0E17\u0E48\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E25\u0E2D\u0E01\u0E32\u0E23\u0E34\u0E17\u0E36\u0E21: \u0E1B\u0E25\u0E32\u0E22\u0E0B\u0E49\u0E32\u0E22\u0E04\u0E37\u0E2D 10\u207B\u2074\u2070 m \u0E1B\u0E25\u0E32\u0E22\u0E02\u0E27\u0E32\u0E04\u0E37\u0E2D 10\u207B\u2078 m (\u0E41\u0E17\u0E48\u0E07\u0E17\u0E35\u0E48\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E04\u0E37\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E17\u0E35\u0E48\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32 \u0E41\u0E25\u0E30\u0E17\u0E38\u0E01 1/32 \u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E41\u0E17\u0E48\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E16\u0E36\u0E07\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 10 \u0E40\u0E17\u0E48\u0E32) \u0E41\u0E17\u0E48\u0E07\u0E17\u0E35\u0E48\u0E21\u0E35\u0E40\u0E2A\u0E49\u0E19\u0E02\u0E2D\u0E1A\u0E1B\u0E23\u0E30\u0E2A\u0E35\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E07\u0E04\u0E37\u0E2D\u0E02\u0E19\u0E32\u0E14\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07\u0E42\u0E14\u0E22\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19"
      );
      host.replaceChildren(list, axis);
    }
  };

  // src/adapters/ui/scroll-regions.js
  var CANDIDATE_SELECTOR = ".overflow-x-auto, .katex-display";
  var FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "summary",
    '[tabindex]:not([tabindex="-1"])'
  ].join(",");
  var MANAGED_ATTRIBUTE = "data-scroll-region";
  var OVERFLOW_TOLERANCE_PX = 1;
  var EQUATION_REGION_LABEL = "\u0E2A\u0E21\u0E01\u0E32\u0E23 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var GENERIC_REGION_LABEL = "\u0E40\u0E19\u0E37\u0E49\u0E2D\u0E2B\u0E32 \u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E14\u0E39\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07\u0E44\u0E14\u0E49";
  var initialised = false;
  var refreshScheduled = false;
  function isOverflowing(element) {
    return element.scrollWidth - element.clientWidth > OVERFLOW_TOLERANCE_PX;
  }
  function hasKeyboardAccess(element) {
    return element.matches(FOCUSABLE_SELECTOR) || element.querySelector(FOCUSABLE_SELECTOR) !== null;
  }
  function describeRegion(element) {
    const caption = element.querySelector("table > caption");
    const captionText = caption ? caption.textContent.trim() : "";
    if (captionText) return { role: "region", label: captionText };
    if (element.classList.contains("katex-display")) return { role: "group", label: EQUATION_REGION_LABEL };
    return { role: "group", label: GENERIC_REGION_LABEL };
  }
  function enable(element) {
    const { role, label } = describeRegion(element);
    element.setAttribute("tabindex", "0");
    element.setAttribute("role", role);
    element.setAttribute("aria-label", label);
    element.setAttribute(MANAGED_ATTRIBUTE, "");
  }
  function disable(element) {
    element.removeAttribute("tabindex");
    element.removeAttribute("role");
    element.removeAttribute("aria-label");
    element.removeAttribute(MANAGED_ATTRIBUTE);
  }
  function update(element) {
    const managed = element.hasAttribute(MANAGED_ATTRIBUTE);
    if (isOverflowing(element)) {
      if (!managed && !hasKeyboardAccess(element) && !element.hasAttribute("role")) enable(element);
    } else if (managed && document.activeElement !== element) {
      disable(element);
    }
  }
  var ScrollRegionsAdapter = class {
    /**
     * Evaluate every scroll container under `root` and add or remove its keyboard access.
     * @param {ParentNode} [root=document]
     */
    static refresh(root = document) {
      if (typeof document === "undefined") return;
      root.querySelectorAll(CANDIDATE_SELECTOR).forEach(update);
    }
    /** Coalesce bursts of layout changes into one refresh per animation frame. */
    static scheduleRefresh() {
      if (refreshScheduled || typeof requestAnimationFrame !== "function") return;
      refreshScheduled = true;
      requestAnimationFrame(() => {
        refreshScheduled = false;
        this.refresh();
      });
    }
    /** Start keeping scroll containers keyboard-accessible. Safe to call more than once. */
    static init() {
      if (typeof document === "undefined" || initialised) return;
      initialised = true;
      window.addEventListener("resize", () => this.scheduleRefresh());
      window.addEventListener("load", () => this.scheduleRefresh());
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => this.scheduleRefresh());
      }
      if (typeof MutationObserver === "function") {
        new MutationObserver(() => this.scheduleRefresh()).observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "hidden"]
        });
      }
      this.scheduleRefresh();
    }
  };

  // src/adapters/canvas/canvas-renderer.js
  var CanvasRenderer = class {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
        throw new Error("[CanvasRenderer] Valid HTMLCanvasElement is required");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.dpr = typeof window !== "undefined" && window.devicePixelRatio || 1;
      this.onResize = null;
      this.resize();
      this._handleResize = () => {
        this.resize();
        if (typeof this.onResize === "function") {
          this.onResize();
        }
      };
      if (typeof window !== "undefined") {
        window.addEventListener("resize", this._handleResize);
      }
      if (typeof ResizeObserver !== "undefined") {
        this._resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              if (Math.abs(width - this.width) > 1 || Math.abs(height - this.height) > 1) {
                this.resize();
                if (typeof this.onResize === "function") {
                  this.onResize();
                }
              }
            }
          }
        });
        this._resizeObserver.observe(this.canvas);
      }
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.round(rect.width) || this.canvas.clientWidth || 800;
      const height = Math.round(rect.height) || this.canvas.clientHeight || 380;
      this.width = width;
      this.height = height;
      const targetWidth = Math.floor(width * this.dpr);
      const targetHeight = Math.floor(height * this.dpr);
      if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
        this.canvas.width = targetWidth;
        this.canvas.height = targetHeight;
      }
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clear(bgColor = "#090D16") {
      this.ctx.fillStyle = bgColor;
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    drawLine(x1, y1, x2, y2, color = "#FFFFFF", lineWidth = 1, dash = []) {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = lineWidth;
      if (dash.length > 0) this.ctx.setLineDash(dash);
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.restore();
    }
    drawArrow(x1, y1, x2, y2, color = "#3B82F6", lineWidth = 2, headSize = 7) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.strokeStyle = color;
      this.ctx.fillStyle = color;
      this.ctx.lineWidth = lineWidth;
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.moveTo(x2, y2);
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle - Math.PI / 6),
        y2 - headSize * Math.sin(angle - Math.PI / 6)
      );
      this.ctx.lineTo(
        x2 - headSize * Math.cos(angle + Math.PI / 6),
        y2 - headSize * Math.sin(angle + Math.PI / 6)
      );
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    }
    drawRoundedRect(x, y, w, h, r = 8, { fill = null, stroke = null, lineWidth = 1 } = {}) {
      const radius = Math.min(r, w / 2, h / 2);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
      ctx.restore();
    }
    drawLabel(text, x, y, {
      font = "12px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      bgColor = null,
      borderColor = null,
      padding = 4
    } = {}) {
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      if (bgColor || borderColor) {
        const metrics = ctx.measureText(text);
        const textWidth = metrics.width;
        const textHeight = 14;
        let rectX = x - textWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - textWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - textHeight / 2 - padding / 2,
          textWidth + padding * 2,
          textHeight + padding,
          5,
          { fill: bgColor, stroke: borderColor, lineWidth: 1 }
        );
      }
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    drawStackedLabel(lines, x, y, {
      font = "11px Prompt, Sarabun, sans-serif",
      color = "#F8FAFC",
      align = "center",
      lineHeight = 15,
      bgColor = null,
      padding = 4
    } = {}) {
      if (!lines || lines.length === 0) return;
      const ctx = this.ctx;
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = "middle";
      const totalHeight = lines.length * lineHeight;
      const startY = y - totalHeight / 2 + lineHeight / 2;
      if (bgColor) {
        let maxWidth = 0;
        for (const line of lines) {
          const w = ctx.measureText(line).width;
          if (w > maxWidth) maxWidth = w;
        }
        let rectX = x - maxWidth / 2 - padding;
        if (align === "left") rectX = x - padding;
        if (align === "right") rectX = x - maxWidth - padding;
        this.drawRoundedRect(
          rectX,
          y - totalHeight / 2 - padding / 2,
          maxWidth + padding * 2,
          totalHeight + padding,
          6,
          { fill: bgColor }
        );
      }
      ctx.fillStyle = color;
      lines.forEach((line, idx) => {
        ctx.fillText(line, x, startY + idx * lineHeight);
      });
      ctx.restore();
    }
    destroy() {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", this._handleResize);
      }
      if (this._resizeObserver) {
        this._resizeObserver.disconnect();
      }
    }
  };

  // src/adapters/canvas/de-broglie-plotter.js
  var COLORS = Object.freeze({
    background: "#090D16",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    faint: "#64748b",
    wave: "#38bdf8",
    waveGlow: "rgba(56, 189, 248, 0.55)",
    particle: "#22d3ee",
    velocity: "#f472b6",
    marker: "#fbbf24",
    trackBackground: "#1e293b",
    labelBackground: "rgba(15, 23, 42, 0.88)"
  });
  var FONT_UI = "Prompt, Sarabun, sans-serif";
  var FONT_MONO = "Fira Code, monospace";
  var SUPERSCRIPT_DIGITS = Object.freeze({
    "-": "\u207B",
    "0": "\u2070",
    "1": "\xB9",
    "2": "\xB2",
    "3": "\xB3",
    "4": "\u2074",
    "5": "\u2075",
    "6": "\u2076",
    "7": "\u2077",
    "8": "\u2078",
    "9": "\u2079"
  });
  function powerOfTenLabel(exponent) {
    return `10${String(exponent).split("").map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch).join("")}`;
  }
  function logFraction(value, min, max) {
    const t = (Math.log(value) - Math.log(min)) / (Math.log(max) - Math.log(min));
    return Math.min(1, Math.max(0, t));
  }
  function visualWavelengthPx(wavelength, wavelengthRange, regionWidth) {
    const minPx = Math.max(8, regionWidth * 0.045);
    const maxPx = Math.max(minPx * 2, regionWidth * 0.32);
    const t = logFraction(wavelength, wavelengthRange.min, wavelengthRange.max);
    return minPx * Math.pow(maxPx / minPx, t);
  }
  function decadeExponents(min, max) {
    const first = Math.floor(Math.log10(min));
    const last = Math.ceil(Math.log10(max));
    const exponents = [];
    for (let e = first; e <= last; e += 1) exponents.push(e);
    return exponents;
  }
  var DeBroglieExplorerPlotter = class {
    /**
     * @param {import('./canvas-renderer.js').CanvasRenderer} renderer
     */
    constructor(renderer) {
      this.r = renderer;
      this.ctx = renderer.ctx;
    }
    resize() {
      this.r.resize();
    }
    destroy() {
      this.r.destroy();
    }
    /**
     * @param {{ values: { wavelength: number }, text: { speed: string, wavelength: string },
     *           units: { speed: string, wavelength: string }, particle: { symbol: string, nameTh: string },
     *           sliderFraction: number, wavelengthRange: { min: number, max: number } }} snapshot
     */
    render(snapshot) {
      const w = this.r.width;
      const h = this.r.height;
      const compact = w < 520;
      const padX = compact ? 14 : 24;
      this.r.clear(COLORS.background);
      const waveTop = 54;
      const waveBottom = h - 92;
      const midY = (waveTop + waveBottom) / 2;
      const amplitude = Math.max(14, Math.min(56, (waveBottom - waveTop) / 2 - 26));
      const particleX = padX + 12;
      const waveX0 = padX + (compact ? 58 : 124);
      const waveX1 = w - padX;
      this.#drawInfoRow(snapshot, padX, w, compact);
      this.#drawParticle(snapshot, particleX, midY, waveX0, compact);
      this.#drawWave(snapshot, waveX0, waveX1, midY, amplitude, compact);
      this.#drawCaption(w - waveX0 < 560 ? padX : waveX0 - 6, midY + amplitude + 18, w - waveX0 < 560);
      this.#drawWavelengthAxis(snapshot, padX, w - padX, h - 54, compact);
    }
    #drawInfoRow(snapshot, padX, w, compact) {
      const { text, units, particle } = snapshot;
      this.r.drawLabel(`${particle.symbol} ${particle.nameTh}`, padX, 18, {
        font: `bold ${compact ? 11 : 12}px ${FONT_UI}`,
        color: COLORS.particle,
        align: "left"
      });
      this.r.drawLabel(`v = ${text.speed} ${units.speed}`, w - padX, 18, {
        font: `${compact ? 10.5 : 12}px ${FONT_MONO}`,
        color: COLORS.velocity,
        align: "right"
      });
    }
    #drawParticle(snapshot, particleX, midY, waveX0, compact) {
      const ctx = this.ctx;
      const radius = compact ? 8 : 10;
      ctx.save();
      ctx.shadowColor = COLORS.particle;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(particleX, midY, radius, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.particle;
      ctx.fill();
      ctx.restore();
      const arrowStart = particleX + radius + 4;
      const arrowMax = Math.max(18, waveX0 - arrowStart - 10);
      const arrowLength = 14 + (arrowMax - 14) * snapshot.sliderFraction;
      this.r.drawArrow(arrowStart, midY, arrowStart + arrowLength, midY, COLORS.velocity, 2.4, 7);
      this.r.drawLabel("v", arrowStart + arrowLength / 2, midY - 14, {
        font: `italic bold 12px ${FONT_UI}`,
        color: COLORS.velocity
      });
    }
    #drawWave(snapshot, waveX0, waveX1, midY, amplitude, compact) {
      const ctx = this.ctx;
      const regionWidth = waveX1 - waveX0;
      const lambdaPx = visualWavelengthPx(snapshot.values.wavelength, snapshot.wavelengthRange, regionWidth);
      this.r.drawLine(waveX0 - 6, midY, waveX1, midY, COLORS.faint, 1, [4, 4]);
      ctx.save();
      ctx.beginPath();
      for (let x = waveX0; x <= waveX1; x += 1) {
        const y = midY - amplitude * Math.sin(2 * Math.PI * (x - waveX0) / lambdaPx);
        if (x === waveX0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = COLORS.wave;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.shadowColor = COLORS.waveGlow;
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
      const crestA = waveX0 + lambdaPx / 4;
      const crestB = crestA + lambdaPx;
      const crestY = midY - amplitude;
      const dimensionY = crestY - 22;
      const head = Math.min(7, lambdaPx / 4);
      this.r.drawLine(crestA, crestY - 4, crestA, dimensionY - 5, COLORS.marker, 1, [3, 3]);
      this.r.drawLine(crestB, crestY - 4, crestB, dimensionY - 5, COLORS.marker, 1, [3, 3]);
      this.r.drawArrow(crestA, dimensionY, crestB, dimensionY, COLORS.marker, 1.8, head);
      this.r.drawArrow(crestB, dimensionY, crestA, dimensionY, COLORS.marker, 1.8, head);
      ctx.save();
      for (const x of [crestA, crestB]) {
        ctx.beginPath();
        ctx.arc(x, crestY, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = COLORS.marker;
        ctx.fill();
      }
      ctx.restore();
      const labelX = Math.min(waveX1 - 62, Math.max(waveX0 + 62, (crestA + crestB) / 2));
      this.r.drawLabel(`\u03BB = ${snapshot.text.wavelength} ${snapshot.units.wavelength}`, labelX, dimensionY - 14, {
        font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`,
        color: COLORS.marker,
        bgColor: COLORS.labelBackground,
        borderColor: "rgba(251, 191, 36, 0.45)",
        padding: 4
      });
    }
    #drawCaption(x, y, short) {
      this.r.drawLabel(
        short ? "\u0E20\u0E32\u0E1E\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A \u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07" : "\u0E20\u0E32\u0E1E\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A: \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E17\u0E35\u0E48\u0E27\u0E32\u0E14\u0E1A\u0E19\u0E08\u0E2D\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07 (\u0E04\u0E48\u0E32 \u03BB \u0E17\u0E35\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E08\u0E23\u0E34\u0E07)",
        x,
        y,
        { font: `10.5px ${FONT_UI}`, color: COLORS.tick, align: "left" }
      );
    }
    #drawWavelengthAxis(snapshot, x0, x1, y, compact) {
      const { min, max } = snapshot.wavelengthRange;
      const exponents = decadeExponents(min, max);
      const axisMin = Math.pow(10, exponents[0]);
      const axisMax = Math.pow(10, exponents[exponents.length - 1]);
      const xFor = (value) => x0 + logFraction(value, axisMin, axisMax) * (x1 - x0);
      this.r.drawLabel(
        compact ? "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07 \u03BB \u0E1A\u0E19\u0E41\u0E01\u0E19\u0E25\u0E2D\u0E01\u0E32\u0E23\u0E34\u0E17\u0E36\u0E21 (m)" : "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E02\u0E2D\u0E07 \u03BB \u0E1A\u0E19\u0E41\u0E01\u0E19\u0E25\u0E2D\u0E01\u0E32\u0E23\u0E34\u0E17\u0E36\u0E21 (m) \u2014 \u0E41\u0E01\u0E19\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07",
        x0,
        y - 20,
        { font: `10.5px ${FONT_UI}`, color: COLORS.tick, align: "left" }
      );
      this.r.drawRoundedRect(x0, y - 3, x1 - x0, 6, 3, { fill: COLORS.trackBackground });
      const rangeStart = xFor(min);
      const rangeEnd = xFor(max);
      this.r.drawRoundedRect(rangeStart, y - 3, Math.max(2, rangeEnd - rangeStart), 6, 3, { fill: "rgba(56, 189, 248, 0.35)" });
      exponents.forEach((exponent, index) => {
        const x = xFor(Math.pow(10, exponent));
        this.r.drawLine(x, y - 7, x, y + 7, COLORS.tick, 1);
        const align = index === 0 ? "left" : index === exponents.length - 1 ? "right" : "center";
        this.r.drawLabel(powerOfTenLabel(exponent), x, y + 18, {
          font: `${compact ? 9.5 : 10.5}px ${FONT_MONO}`,
          color: COLORS.tick,
          align
        });
      });
      const markerX = xFor(snapshot.values.wavelength);
      this.r.drawLine(markerX, y - 11, markerX, y + 11, COLORS.marker, 2.2);
      const ctx = this.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.arc(markerX, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.marker;
      ctx.fill();
      ctx.restore();
    }
  };

  // src/application/de-broglie-explorer.js
  var EXPLORER_PARTICLE = Object.freeze({
    id: "electron",
    nameTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
    symbol: "e\u207B",
    mass: ELECTRON_MASS
  });
  var EXPLORER_SPEED_RANGE = Object.freeze({ min: 1e5, max: 7e7 });
  var EXPLORER_DEFAULT_SPEED = 1e6;
  var EXPLORER_UNITS = Object.freeze({
    mass: "kg",
    speed: "m/s",
    momentum: "kg\xB7m/s",
    wavelength: "m"
  });
  var SPEED_PATTERN = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
  var STATUS_LABELS_TH = Object.freeze({
    valid: "\u0E43\u0E0A\u0E49 p = mv \u0E44\u0E14\u0E49\u0E41\u0E21\u0E48\u0E19\u0E22\u0E33",
    approximate: "\u0E43\u0E0A\u0E49 p = mv \u0E44\u0E14\u0E49\u0E42\u0E14\u0E22\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 (\u0E23\u0E30\u0E1A\u0E38\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19)",
    invalid: "\u0E40\u0E23\u0E47\u0E27\u0E40\u0E01\u0E34\u0E19\u0E01\u0E27\u0E48\u0E32\u0E17\u0E35\u0E48 p = mv \u0E08\u0E30\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E16\u0E37\u0E2D\u0E44\u0E14\u0E49"
  });
  var NO_BREAK_SPACE = "\xA0";
  var clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  var quantity2 = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE);
  function speedFromSliderFraction(fraction) {
    requireFiniteNumber(fraction, "fraction");
    const { min, max } = EXPLORER_SPEED_RANGE;
    const f = clamp(fraction, 0, 1);
    if (f === 0) return min;
    if (f === 1) return max;
    return clamp(Number((min * Math.pow(max / min, f)).toPrecision(3)), min, max);
  }
  function sliderFractionFromSpeed(speed) {
    const checked = validateSpeedInput(speed);
    if (!checked.ok) throw new RangeError(checked.message);
    const { min, max } = EXPLORER_SPEED_RANGE;
    return clamp(Math.log(checked.speed / min) / Math.log(max / min), 0, 1);
  }
  function validateSpeedInput(raw) {
    const { min, max } = EXPLORER_SPEED_RANGE;
    const reject = (reason, message) => ({ ok: false, reason, message });
    let speed;
    if (typeof raw === "string") {
      const text = raw.trim();
      if (text === "") return reject("empty", "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19");
      if (!SPEED_PATTERN.test(text)) {
        return reject("not-a-number", "\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 2000000 \u0E2B\u0E23\u0E37\u0E2D 2e6 (\u0E2B\u0E19\u0E48\u0E27\u0E22 m/s)");
      }
      speed = Number(text);
    } else {
      speed = raw;
    }
    if (typeof speed !== "number" || Number.isNaN(speed)) {
      return reject("not-a-number", "\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 2000000 \u0E2B\u0E23\u0E37\u0E2D 2e6 (\u0E2B\u0E19\u0E48\u0E27\u0E22 m/s)");
    }
    if (speed < min) {
      return reject("below-range", `\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E1A\u0E27\u0E01\u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32 ${formatSignificant(min, 3)} m/s`);
    }
    if (speed >= SPEED_OF_LIGHT) {
      return reject(
        "above-range",
        `\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07 (c = ${formatSignificant(SPEED_OF_LIGHT, 3)} m/s) \u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${formatSignificant(max, 3)} m/s \u0E43\u0E19\u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E19\u0E35\u0E49`
      );
    }
    if (speed > max) {
      return reject(
        "above-range",
        `\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E15\u0E49\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${formatSignificant(max, 3)} m/s (v/c \u2248 ${formatSignificant(max / SPEED_OF_LIGHT, 2)}) \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49\u0E2A\u0E39\u0E15\u0E23 p = mv \u0E41\u0E1A\u0E1A\u0E44\u0E21\u0E48\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 3% \u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E17\u0E35\u0E48\u0E2A\u0E39\u0E07\u0E01\u0E27\u0E48\u0E32\u0E19\u0E35\u0E49\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E \u0E0B\u0E36\u0E48\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E19\u0E2D\u0E01\u0E02\u0E2D\u0E1A\u0E40\u0E02\u0E15\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19\u0E19\u0E35\u0E49`
      );
    }
    return { ok: true, speed };
  }
  function wavelengthAt(speed) {
    return calculateDeBroglieWavelengthFromMomentum(calculateMomentum(EXPLORER_PARTICLE.mass, speed));
  }
  var WAVELENGTH_RANGE = Object.freeze({
    min: wavelengthAt(EXPLORER_SPEED_RANGE.max),
    max: wavelengthAt(EXPLORER_SPEED_RANGE.min)
  });
  function buildSnapshot(speed) {
    const mass = EXPLORER_PARTICLE.mass;
    const momentum = calculateMomentum(mass, speed);
    const wavelength = calculateDeBroglieWavelengthFromMomentum(momentum);
    const assessment = assessNonRelativisticApproximation(speed);
    const note = describeApproximation(assessment);
    const text = Object.freeze({
      mass: formatSignificant(mass, 4),
      speed: formatSignificant(speed, 3),
      momentum: formatSignificant(momentum, 3),
      wavelength: formatSignificant(wavelength, 3)
    });
    return Object.freeze({
      particle: Object.freeze({
        id: EXPLORER_PARTICLE.id,
        nameTh: EXPLORER_PARTICLE.nameTh,
        symbol: EXPLORER_PARTICLE.symbol
      }),
      speedRange: EXPLORER_SPEED_RANGE,
      wavelengthRange: WAVELENGTH_RANGE,
      sliderFraction: sliderFractionFromSpeed(speed),
      values: Object.freeze({ mass, speed, momentum, wavelength }),
      text,
      units: EXPLORER_UNITS,
      approximation: Object.freeze({
        status: assessment.status,
        statusLabelTh: STATUS_LABELS_TH[assessment.status],
        noteKind: note.kind,
        noteTh: note.textTh,
        beta: assessment.beta,
        relativeError: assessment.relativeError
      }),
      summaryTh: `${EXPLORER_PARTICLE.nameTh} (m = ${quantity2(text.mass, EXPLORER_UNITS.mass)}) \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27 v = ${quantity2(text.speed, EXPLORER_UNITS.speed)} \u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 p = mv = ${quantity2(text.momentum, EXPLORER_UNITS.momentum)} \u0E08\u0E36\u0E07\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C \u03BB = h/p = ${quantity2(text.wavelength, EXPLORER_UNITS.wavelength)}`
    });
  }
  var DeBroglieExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null,
     *           speed?: number }} [options]
     * @throws {RangeError|TypeError} When the initial speed is not a valid speed.
     */
    constructor({ plotter = null, onUpdate = null, speed = EXPLORER_DEFAULT_SPEED } = {}) {
      const checked = validateSpeedInput(speed);
      if (!checked.ok) throw new RangeError(`Invalid initial speed: ${checked.message}`);
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this.state = { speed: checked.speed };
      this.snapshot = buildSnapshot(this.state.speed);
      this.render();
      this._emitUpdate();
    }
    setPlotter(plotter) {
      this.plotter = plotter;
      this.render();
    }
    setOnUpdate(callback) {
      this.onUpdate = callback;
      this._emitUpdate();
    }
    /**
     * Set the speed from typed input. An invalid or out-of-range speed is rejected and the
     * current state is kept.
     * @param {unknown} raw - Number or numeric string (m/s).
     * @returns {ReturnType<typeof validateSpeedInput>}
     */
    setSpeed(raw) {
      const checked = validateSpeedInput(raw);
      if (checked.ok) this._apply(checked.speed);
      return checked;
    }
    /**
     * Set the speed from a slider position (always valid).
     * @param {number} fraction - 0 (slowest) … 1 (fastest).
     * @returns {{ ok: true, speed: number }}
     */
    setSpeedFromSlider(fraction) {
      const speed = speedFromSliderFraction(fraction);
      this._apply(speed);
      return { ok: true, speed };
    }
    reset() {
      this._apply(EXPLORER_DEFAULT_SPEED);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (this.plotter && typeof this.plotter.render === "function") {
        this.plotter.render(this.snapshot);
      }
    }
    resize() {
      if (this.plotter && typeof this.plotter.resize === "function") {
        this.plotter.resize();
      }
      this.render();
    }
    destroy() {
      if (this.plotter && typeof this.plotter.destroy === "function") {
        this.plotter.destroy();
      }
    }
    _apply(speed) {
      this.state.speed = speed;
      this.snapshot = buildSnapshot(speed);
      this.render();
      this._emitUpdate();
    }
    _emitUpdate() {
      if (typeof this.onUpdate === "function") {
        this.onUpdate(this.snapshot);
      }
    }
  };

  // src/adapters/ui/de-broglie-explorer-ui.js
  var NOTE_BOX_BASE = "flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed";
  var NOTE_STYLES2 = Object.freeze({
    info: {
      box: "bg-sky-50 border-sky-200 text-sky-900",
      icon: "fa-solid fa-circle-info text-sky-600"
    },
    warning: {
      box: "bg-amber-50 border-amber-300 text-amber-900",
      icon: "fa-solid fa-triangle-exclamation text-amber-600"
    }
  });
  var noBreak = (text) => text.replace(/ /g, "\xA0");
  var INPUT_NORMAL_CLASSES = ["border-slate-300", "focus:border-cyan-500"];
  var INPUT_INVALID_CLASSES = ["border-red-500", "focus:border-red-500"];
  var DeBroglieExplorerUIAdapter = class {
    /**
     * Wire SIM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {DeBroglieExplorer | null} The running explorer, or null when `#sim01` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sim01");
      if (!host) return null;
      const canvas = host.querySelector("#sim01-canvas");
      const slider = host.querySelector("#sim01-speed-slider");
      const field = host.querySelector("#sim01-speed-input");
      const errorBox = host.querySelector("#sim01-speed-error");
      const resetButton = host.querySelector("#sim01-reset");
      const speedLabel = host.querySelector("#sim01-speed-label");
      const statusLabel = host.querySelector("#sim01-status-label");
      const noteBox2 = host.querySelector("#sim01-note");
      const noteIcon = host.querySelector("#sim01-note-icon");
      const noteText = host.querySelector("#sim01-note-text");
      const summary = host.querySelector("#sim01-summary");
      const rangeText = {
        "speed-min": `${formatSignificant(EXPLORER_SPEED_RANGE.min, 3)} ${EXPLORER_UNITS.speed}`,
        "speed-max": `${formatSignificant(EXPLORER_SPEED_RANGE.max, 3)} ${EXPLORER_UNITS.speed}`
      };
      host.querySelectorAll("[data-sim01]").forEach((el3) => {
        if (rangeText[el3.dataset.sim01]) el3.textContent = rangeText[el3.dataset.sim01];
      });
      let source = "init";
      const clearError = () => {
        errorBox.textContent = "";
        errorBox.classList.add("hidden");
        field.removeAttribute("aria-invalid");
        field.classList.remove(...INPUT_INVALID_CLASSES);
        field.classList.add(...INPUT_NORMAL_CLASSES);
      };
      const showError = (message, snapshot) => {
        errorBox.textContent = `${message} \u2014 \u0E22\u0E31\u0E07\u0E04\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E1C\u0E25\u0E17\u0E35\u0E48 v = ${noBreak(`${snapshot.text.speed} ${snapshot.units.speed}`)} (\u0E04\u0E48\u0E32\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49)`;
        errorBox.classList.remove("hidden");
        field.setAttribute("aria-invalid", "true");
        field.classList.remove(...INPUT_NORMAL_CLASSES);
        field.classList.add(...INPUT_INVALID_CLASSES);
      };
      const showSnapshot = (snapshot) => {
        host.querySelectorAll("[data-sim01-value]").forEach((el3) => {
          el3.textContent = noBreak(snapshot.text[el3.dataset.sim01Value]);
        });
        host.querySelectorAll("[data-sim01-unit]").forEach((el3) => {
          el3.textContent = snapshot.units[el3.dataset.sim01Unit];
        });
        const speedText = `${snapshot.text.speed} ${snapshot.units.speed}`;
        speedLabel.textContent = noBreak(speedText);
        slider.setAttribute("aria-valuetext", speedText);
        if (source !== "slider") slider.value = String(Math.round(snapshot.sliderFraction * Number(slider.max)));
        if (source !== "input") field.value = String(snapshot.values.speed);
        const style = NOTE_STYLES2[snapshot.approximation.noteKind] ?? NOTE_STYLES2.info;
        statusLabel.textContent = snapshot.approximation.statusLabelTh;
        noteBox2.className = `${NOTE_BOX_BASE} ${style.box}`;
        noteIcon.className = `${style.icon} mt-0.5`;
        noteText.textContent = snapshot.approximation.noteTh;
        summary.textContent = snapshot.summaryTh;
        canvas.setAttribute("aria-label", `\u0E20\u0E32\u0E1E\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E2A\u0E32\u0E23: ${snapshot.summaryTh}`);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new DeBroglieExplorerPlotter(renderer);
      } catch (err) {
        console.warn("[DeBroglieExplorer] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new DeBroglieExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      source = "user";
      slider.addEventListener("input", () => {
        source = "slider";
        explorer.setSpeedFromSlider(Number(slider.value) / Number(slider.max));
        clearError();
        source = "user";
      });
      field.addEventListener("input", () => {
        const checked = validateSpeedInput(field.value);
        if (!checked.ok) return;
        source = "input";
        explorer.setSpeed(checked.speed);
        clearError();
        source = "user";
      });
      field.addEventListener("change", () => {
        const checked = validateSpeedInput(field.value);
        if (checked.ok) return;
        showError(checked.message, explorer.getSnapshot());
      });
      resetButton.addEventListener("click", () => {
        source = "reset";
        explorer.reset();
        clearError();
        source = "user";
      });
      return explorer;
    }
  };

  // src/adapters/canvas/double-slit-plotter.js
  var COLORS2 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    faint: "#64748b",
    wave: "rgba(56, 189, 248, 0.5)",
    incoming: "rgba(56, 189, 248, 0.32)",
    barrier: "#64748b",
    source: "#22d3ee",
    screen: "#e2e8f0",
    profile: "#fbbf24",
    profileFill: "rgba(251, 191, 36, 0.18)",
    dot: "rgba(34, 211, 238, 0.9)",
    latest: "#f472b6",
    bar: "rgba(56, 189, 248, 0.55)",
    curve: "#fbbf24",
    labelBackground: "rgba(15, 23, 42, 0.88)"
  });
  var FONT_UI2 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO2 = "Fira Code, monospace";
  function screenPositionToX(y, halfWidth, x0, x1) {
    const t = Math.min(1, Math.max(0, (y + halfWidth) / (2 * halfWidth)));
    return x0 + t * (x1 - x0);
  }
  function wavefrontRadii(phase, spacing, maxRadius) {
    const radii = [];
    for (let r = phase * spacing; r <= maxRadius; r += spacing) {
      if (r > 0.5) radii.push(r);
    }
    return radii;
  }
  function fringeOrderTicks(halfWidthInFringes, step) {
    const ticks = [];
    const limit = Math.floor(halfWidthInFringes);
    for (let m = -limit; m <= limit; m += 1) {
      if (m % step === 0) ticks.push(m);
    }
    return ticks;
  }
  var DoubleSlitPlotter = class {
    /**
     * @param {import('./canvas-renderer.js').CanvasRenderer} renderer
     */
    constructor(renderer) {
      this.r = renderer;
      this.ctx = renderer.ctx;
    }
    resize() {
      this.r.resize();
    }
    destroy() {
      this.r.destroy();
    }
    /**
     * @param {object} snapshot - Snapshot of `DoubleSlitExplorer` (see its `_buildSnapshot`).
     */
    render(snapshot) {
      const w = this.r.width;
      const h = this.r.height;
      const compact = w < 520;
      const padX = compact ? 12 : 24;
      this.r.clear(COLORS2.background);
      const panelA = { top: 30, bottom: Math.round(h * 0.38) };
      this.#drawSchematic(snapshot, panelA, w, padX, compact);
      const panelB = { top: panelA.bottom + 56, bottom: h - 8 };
      this.#drawDetector(snapshot, panelB, w, padX, compact);
    }
    // ---------------------------------------------------------------- panel A: schematic side view
    #drawSchematic(snapshot, panel, w, padX, compact) {
      const ctx = this.ctx;
      const { top, bottom } = panel;
      const midY = (top + bottom) / 2;
      const profileWidth = compact ? 30 : 56;
      const sourceX = padX + (compact ? 14 : 22);
      const barrierX = padX + (w - 2 * padX) * (compact ? 0.3 : 0.26);
      const screenX = w - padX - profileWidth - 8;
      const slitGap = Math.min(compact ? 30 : 44, (bottom - top) * 0.36);
      const slitHalf = 3.5;
      const spacing = compact ? 11 : 14;
      this.r.drawLabel(
        compact ? "\u0E20\u0E32\u0E1E\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07)" : "\u0E20\u0E32\u0E1E\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E32\u0E19\u0E02\u0E49\u0E32\u0E07 \u2014 \u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07",
        padX,
        14,
        { font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI2}`, color: COLORS2.tick, align: "left" }
      );
      ctx.save();
      ctx.shadowColor = COLORS2.source;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sourceX, midY, compact ? 7 : 9, 0, Math.PI * 2);
      ctx.fillStyle = COLORS2.source;
      ctx.fill();
      ctx.restore();
      this.r.drawLabel(compact ? "e\u207B" : "\u0E41\u0E2B\u0E25\u0E48\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19", sourceX - (compact ? 6 : 14), bottom + 14, {
        font: `${compact ? 10 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.source,
        align: "left"
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(sourceX + 12, top, barrierX - sourceX - 12, bottom - top);
      ctx.clip();
      ctx.strokeStyle = COLORS2.incoming;
      ctx.lineWidth = 1.4;
      for (let x = barrierX - (1 - snapshot.wavePhase) * spacing; x > sourceX + 12; x -= spacing) {
        ctx.beginPath();
        ctx.moveTo(x, top + 4);
        ctx.lineTo(x, bottom - 4);
        ctx.stroke();
      }
      ctx.restore();
      const slitYs = [midY - slitGap / 2, midY + slitGap / 2];
      const maxRadius = Math.hypot(screenX - barrierX, bottom - top);
      ctx.save();
      ctx.beginPath();
      ctx.rect(barrierX + 2, top, screenX - barrierX - 2, bottom - top);
      ctx.clip();
      ctx.strokeStyle = COLORS2.wave;
      ctx.lineWidth = 1.2;
      for (const slitY of slitYs) {
        for (const radius of wavefrontRadii(snapshot.wavePhase, spacing, maxRadius)) {
          ctx.beginPath();
          ctx.arc(barrierX, slitY, radius, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
        }
      }
      ctx.restore();
      const barrierWidth = 5;
      ctx.save();
      ctx.fillStyle = COLORS2.barrier;
      const gaps = slitYs.map((y) => [y - slitHalf, y + slitHalf]);
      let cursor = top;
      for (const [gapTop, gapBottom] of gaps) {
        ctx.fillRect(barrierX - barrierWidth / 2, cursor, barrierWidth, gapTop - cursor);
        cursor = gapBottom;
      }
      ctx.fillRect(barrierX - barrierWidth / 2, cursor, barrierWidth, bottom - cursor);
      ctx.restore();
      this.r.drawLabel(compact ? "2 \u0E0A\u0E48\u0E2D\u0E07" : "\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E1A", barrierX, bottom + 14, {
        font: `${compact ? 10 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.tick
      });
      this.r.drawLine(screenX, top, screenX, bottom, COLORS2.screen, 3);
      this.r.drawLabel("\u0E09\u0E32\u0E01", screenX, bottom + 14, {
        font: `${compact ? 10 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.tick
      });
      const half = snapshot.values.halfWidth;
      const yToPx = (y) => midY + y / half * (bottom - top - 8) / 2;
      const profile = snapshot.profile;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(screenX + 4, yToPx(-half));
      for (let i = 0; i < profile.length; i += 1) {
        const y = -half + (i + 0.5) / profile.length * 2 * half;
        ctx.lineTo(screenX + 4 + profile[i] * profileWidth, yToPx(y));
      }
      ctx.lineTo(screenX + 4, yToPx(half));
      ctx.closePath();
      ctx.fillStyle = COLORS2.profileFill;
      ctx.fill();
      ctx.strokeStyle = COLORS2.profile;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      this.r.drawLabel("I(y)", screenX + 4 + profileWidth / 2, bottom + 14, {
        font: `italic ${compact ? 10 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.profile
      });
      if (snapshot.lastHeight !== null) {
        const y = yToPx(snapshot.lastHeight);
        ctx.save();
        ctx.shadowColor = COLORS2.latest;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(screenX, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = COLORS2.latest;
        ctx.fill();
        ctx.restore();
      }
    }
    // ------------------------------------------------------------ panel B: detector, dots, histogram
    #drawDetector(snapshot, panel, w, padX, compact) {
      const ctx = this.ctx;
      const { top, bottom } = panel;
      const x0 = padX;
      const x1 = w - padX;
      const half = snapshot.values.halfWidth;
      const spacingM = snapshot.values.fringeSpacing;
      const xFor = (y) => screenPositionToX(y, half, x0, x1);
      this.r.drawLabel(
        compact ? `\u0E08\u0E38\u0E14 1 \u0E08\u0E38\u0E14 = e\u207B 1 \u0E15\u0E31\u0E27 \xB7 \u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A ${snapshot.count} \u0E15\u0E31\u0E27` : `\u0E09\u0E32\u0E01\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A (\u0E21\u0E2D\u0E07\u0E15\u0E23\u0E07\u0E2B\u0E19\u0E49\u0E32): \u0E08\u0E38\u0E14 1 \u0E08\u0E38\u0E14 = \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 1 \u0E15\u0E31\u0E27 \xB7 \u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E41\u0E25\u0E49\u0E27 ${snapshot.count} \u0E15\u0E31\u0E27`,
        padX,
        top - 14,
        { font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI2}`, color: COLORS2.axis, align: "left" }
      );
      const available = bottom - top;
      const stripHeight = Math.max(46, Math.round(available * 0.34));
      const axisHeight = compact ? 34 : 38;
      const histTop = top + stripHeight + 10;
      const histBottom = bottom - axisHeight;
      this.r.drawRoundedRect(x0, top, x1 - x0, stripHeight, 4, { fill: COLORS2.panel, stroke: COLORS2.panelBorder });
      const { heights, across, count } = snapshot.hits;
      const size = compact ? 2 : 2.4;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < count; i += 1) {
        const x = xFor(heights[i]);
        const y = top + 4 + across[i] * (stripHeight - 8);
        ctx.rect(x - size / 2, y - size / 2, size, size);
      }
      ctx.fillStyle = COLORS2.dot;
      ctx.fill();
      ctx.restore();
      if (snapshot.lastHeight !== null) {
        const latestY = top + 4 + across[count - 1] * (stripHeight - 8);
        ctx.save();
        ctx.beginPath();
        ctx.arc(xFor(snapshot.lastHeight), latestY, 5, 0, Math.PI * 2);
        ctx.strokeStyle = COLORS2.latest;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
      const { counts, expectedShare, bins } = snapshot.histogram;
      const total = snapshot.count;
      let peak = 5;
      for (let i = 0; i < bins; i += 1) peak = Math.max(peak, counts[i], expectedShare[i] * total);
      const yFor = (value) => histBottom - value / peak * (histBottom - histTop - 4);
      const binWidthPx = (x1 - x0) / bins;
      this.r.drawLine(x0, histBottom, x1, histBottom, COLORS2.faint, 1);
      ctx.save();
      ctx.fillStyle = COLORS2.bar;
      for (let i = 0; i < bins; i += 1) {
        if (counts[i] === 0) continue;
        const barTop = yFor(counts[i]);
        ctx.fillRect(x0 + i * binWidthPx + 0.5, barTop, Math.max(1, binWidthPx - 1), histBottom - barTop);
      }
      ctx.restore();
      if (total > 0) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < bins; i += 1) {
          const x = x0 + (i + 0.5) * binWidthPx;
          const y = yFor(expectedShare[i] * total);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = COLORS2.curve;
        ctx.lineWidth = 1.8;
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.restore();
      }
      const step = compact ? 2 : 1;
      for (const m of fringeOrderTicks(half / spacingM, step)) {
        const x = xFor(m * spacingM);
        this.r.drawLine(x, histBottom, x, histBottom + 5, COLORS2.tick, 1);
        this.r.drawLabel(m === 0 ? "0" : String(m), x, histBottom + 14, {
          font: `${compact ? 9.5 : 10.5}px ${FONT_MONO2}`,
          color: COLORS2.tick
        });
      }
      this.r.drawLabel(
        compact ? "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E1A\u0E19\u0E09\u0E32\u0E01 (\u0E2B\u0E19\u0E48\u0E27\u0E22 \u0394y)" : "\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E1A\u0E19\u0E09\u0E32\u0E01 \u0E27\u0E31\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E23\u0E34\u0E49\u0E27 \u0394y (0 = \u0E01\u0E36\u0E48\u0E07\u0E01\u0E25\u0E32\u0E07) \u2014 \u0E41\u0E01\u0E19\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07",
        x0,
        histBottom + 29,
        { font: `${compact ? 10 : 10.5}px ${FONT_UI2}`, color: COLORS2.tick, align: "left" }
      );
      const legendX = x1;
      this.r.drawLabel("\u2014 \u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E32\u0E14\u0E08\u0E32\u0E01\u0E17\u0E24\u0E29\u0E0E\u0E35", legendX, histTop + 6, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.curve,
        align: "right"
      });
      this.r.drawLabel("\u25AE \u0E08\u0E33\u0E19\u0E27\u0E19\u0E17\u0E35\u0E48\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A", legendX, histTop + 21, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_UI2}`,
        color: COLORS2.bar,
        align: "right"
      });
    }
  };

  // src/physics/double-slit.js
  function requireGeometry({ wavelength, slitSeparation, slitWidth, screenDistance }) {
    requirePositive(wavelength, "wavelength");
    requirePositive(slitSeparation, "slitSeparation");
    requirePositive(slitWidth, "slitWidth");
    requirePositive(screenDistance, "screenDistance");
    if (slitWidth > slitSeparation) {
      throw new RangeError("slitWidth must not exceed slitSeparation (the slits would overlap)");
    }
  }
  function calculateFringeSpacing(wavelength, screenDistance, slitSeparation) {
    requirePositive(wavelength, "wavelength");
    requirePositive(screenDistance, "screenDistance");
    requirePositive(slitSeparation, "slitSeparation");
    return wavelength * screenDistance / slitSeparation;
  }
  function calculateRelativeIntensity(y, geometry) {
    requireFiniteNumber(y, "y");
    requireGeometry(geometry);
    const { wavelength, slitSeparation, slitWidth, screenDistance } = geometry;
    const sinTheta = y / Math.sqrt(y * y + screenDistance * screenDistance);
    const beta = Math.PI * slitSeparation * sinTheta / wavelength;
    const alpha = Math.PI * slitWidth * sinTheta / wavelength;
    const diffraction = Math.abs(alpha) < 1e-12 ? 1 : (Math.sin(alpha) / alpha) ** 2;
    return Math.cos(beta) ** 2 * diffraction;
  }
  function buildDetectionTable(geometry, halfWidth, cells = 4e3) {
    requireGeometry(geometry);
    requirePositive(halfWidth, "halfWidth");
    if (!Number.isInteger(cells) || cells < 2) throw new RangeError("cells must be an integer \u2265 2");
    const cumulative = new Float64Array(cells);
    const width = 2 * halfWidth / cells;
    let total = 0;
    for (let i = 0; i < cells; i += 1) {
      total += calculateRelativeIntensity(-halfWidth + (i + 0.5) * width, geometry);
      cumulative[i] = total;
    }
    for (let i = 0; i < cells; i += 1) cumulative[i] /= total;
    return { halfWidth, cells, cumulative };
  }
  function sampleDetectionPosition(table, u) {
    requireFiniteNumber(u, "u");
    const { halfWidth, cells, cumulative } = table;
    const target = Math.min(Math.max(u, 0), 1 - Number.EPSILON);
    let low = 0;
    let high = cells - 1;
    while (low < high) {
      const mid = low + high >> 1;
      if (cumulative[mid] >= target) high = mid;
      else low = mid + 1;
    }
    const before = low === 0 ? 0 : cumulative[low - 1];
    const span = cumulative[low] - before;
    const inside = span > 0 ? (target - before) / span : 0.5;
    const width = 2 * halfWidth / cells;
    return -halfWidth + (low + inside) * width;
  }

  // src/application/double-slit-explorer.js
  var DOUBLE_SLIT_PARTICLE = Object.freeze({
    id: "electron",
    nameTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
    symbol: "e\u207B",
    mass: ELECTRON_MASS,
    speed: 1e6
  });
  var DOUBLE_SLIT_GEOMETRY = Object.freeze({
    slitSeparation: 2e-6,
    slitWidth: 4e-7,
    screenDistance: 1
  });
  var DOUBLE_SLIT_UNITS = Object.freeze({
    count: "\u0E15\u0E31\u0E27",
    speed: "m/s",
    wavelength: "m",
    slitSeparation: "m",
    slitWidth: "m",
    screenDistance: "m",
    fringeSpacing: "m"
  });
  var DETECTION_RATE = 30;
  var MAX_STEP = 0.1;
  var MAX_DETECTIONS = 3e3;
  var SCREEN_HALF_WIDTH_FRINGES = 5.5;
  var HISTOGRAM_BINS = 66;
  var BIN_SUB_SAMPLES = 16;
  var PROFILE_SAMPLES = 240;
  var WAVE_CYCLES_PER_SECOND = 0.35;
  var STAGE_THRESHOLDS = Object.freeze({ scattered: 30, forming: 400 });
  var RUN_STATUS = Object.freeze({
    idle: "idle",
    running: "running",
    paused: "paused",
    finished: "finished"
  });
  var NO_BREAK_SPACE2 = "\xA0";
  var quantity3 = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE2);
  var STATUS_LABELS_TH2 = Object.freeze({
    idle: "\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E40\u0E23\u0E34\u0E48\u0E21 \u2014 \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E22\u0E34\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
    running: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E22\u0E34\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27",
    paused: "\u0E2B\u0E22\u0E38\u0E14\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27",
    finished: `\u0E04\u0E23\u0E1A ${MAX_DETECTIONS} \u0E15\u0E31\u0E27\u0E41\u0E25\u0E49\u0E27 \u2014 \u0E01\u0E14\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48`
  });
  function createSeededRandom(seed = 1) {
    let state = seed >>> 0;
    return () => {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function buildExperiment() {
    const wavelength = calculateDeBroglieWavelength(DOUBLE_SLIT_PARTICLE.mass, DOUBLE_SLIT_PARTICLE.speed);
    const geometry = Object.freeze({ wavelength, ...DOUBLE_SLIT_GEOMETRY });
    const fringeSpacing = calculateFringeSpacing(wavelength, geometry.screenDistance, geometry.slitSeparation);
    const halfWidth = SCREEN_HALF_WIDTH_FRINGES * fringeSpacing;
    const binWidth = 2 * halfWidth / HISTOGRAM_BINS;
    const binProbability = new Float64Array(HISTOGRAM_BINS);
    let total = 0;
    for (let i = 0; i < HISTOGRAM_BINS; i += 1) {
      for (let k = 0; k < BIN_SUB_SAMPLES; k += 1) {
        binProbability[i] += calculateRelativeIntensity(-halfWidth + (i + (k + 0.5) / BIN_SUB_SAMPLES) * binWidth, geometry);
      }
      total += binProbability[i];
    }
    for (let i = 0; i < HISTOGRAM_BINS; i += 1) binProbability[i] /= total;
    const profile = new Float64Array(PROFILE_SAMPLES);
    for (let i = 0; i < PROFILE_SAMPLES; i += 1) {
      const y = -halfWidth + (i + 0.5) / PROFILE_SAMPLES * 2 * halfWidth;
      profile[i] = calculateRelativeIntensity(y, geometry);
    }
    const text = Object.freeze({
      wavelength: formatSignificant(wavelength, 3),
      slitSeparation: formatSignificant(geometry.slitSeparation, 2),
      slitWidth: formatSignificant(geometry.slitWidth, 2),
      screenDistance: formatSignificant(geometry.screenDistance, 3),
      fringeSpacing: formatSignificant(fringeSpacing, 3),
      speed: formatSignificant(DOUBLE_SLIT_PARTICLE.speed, 3)
    });
    return Object.freeze({
      geometry,
      fringeSpacing,
      halfWidth,
      table: buildDetectionTable(geometry, halfWidth),
      binProbability,
      profile,
      text
    });
  }
  var EXPERIMENT = buildExperiment();
  function stageFor(status, count) {
    if (status === RUN_STATUS.finished) return "finished";
    if (count === 0) return "idle";
    if (count < STAGE_THRESHOLDS.scattered) return "scattered";
    if (count < STAGE_THRESHOLDS.forming) return "forming";
    return "clear";
  }
  function describeStage(stage, status) {
    const { text } = EXPERIMENT;
    const paused = status === RUN_STATUS.paused ? "\u0E2B\u0E22\u0E38\u0E14\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27 \u2014 " : "";
    switch (stage) {
      case "idle":
        return "\u0E01\u0E14 Start \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E22\u0E34\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27\u0E1C\u0E48\u0E32\u0E19\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E1A \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E08\u0E30\u0E16\u0E39\u0E01\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E1A\u0E19\u0E09\u0E32\u0E01";
      case "scattered":
        return `${paused}\u0E15\u0E2D\u0E19\u0E19\u0E35\u0E49\u0E08\u0E38\u0E14\u0E22\u0E31\u0E07\u0E01\u0E23\u0E30\u0E08\u0E32\u0E22\u0E14\u0E39\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E2A\u0E38\u0E48\u0E21 \u2014 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E15\u0E31\u0E27\u0E16\u0E31\u0E14\u0E44\u0E1B\u0E17\u0E33\u0E19\u0E32\u0E22\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49 \u0E17\u0E33\u0E19\u0E32\u0E22\u0E44\u0E14\u0E49\u0E40\u0E1E\u0E35\u0E22\u0E07 "\u0E42\u0E2D\u0E01\u0E32\u0E2A" \u0E17\u0E35\u0E48\u0E08\u0E30\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E43\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07`;
      case "forming":
        return `${paused}\u0E08\u0E38\u0E14\u0E40\u0E23\u0E34\u0E48\u0E21\u0E2A\u0E30\u0E2A\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E2A\u0E27\u0E48\u0E32\u0E07 (\u0E08\u0E38\u0E14\u0E2B\u0E19\u0E32\u0E41\u0E19\u0E48\u0E19) \u0E2A\u0E25\u0E31\u0E1A\u0E41\u0E19\u0E27\u0E21\u0E37\u0E14 (\u0E08\u0E38\u0E14\u0E1A\u0E32\u0E07\u0E21\u0E32\u0E01) \u2014 \u0E42\u0E2D\u0E01\u0E32\u0E2A\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E2A\u0E39\u0E07\u0E15\u0E23\u0E07\u0E17\u0E35\u0E48\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E41\u0E1A\u0E1A\u0E40\u0E2A\u0E23\u0E34\u0E21 \u0E41\u0E25\u0E30\u0E15\u0E48\u0E33\u0E15\u0E23\u0E07\u0E17\u0E35\u0E48\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E41\u0E1A\u0E1A\u0E2B\u0E31\u0E01\u0E25\u0E49\u0E32\u0E07`;
      case "clear":
        return `${paused}\u0E40\u0E2B\u0E47\u0E19\u0E23\u0E34\u0E49\u0E27\u0E2A\u0E27\u0E48\u0E32\u0E07\u2013\u0E21\u0E37\u0E14\u0E0A\u0E31\u0E14\u0E40\u0E08\u0E19 \u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E23\u0E34\u0E49\u0E27\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 \u0394y = \u03BBL/d = ${quantity3(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)} \u0E41\u0E21\u0E49\u0E2A\u0E48\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27 \u0E1C\u0E25\u0E23\u0E27\u0E21\u0E01\u0E47\u0E22\u0E31\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E01\u0E32\u0E23\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19`;
      default:
        return `\u0E04\u0E23\u0E1A\u0E08\u0E33\u0E19\u0E27\u0E19\u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E41\u0E25\u0E49\u0E27 \u2014 \u0E23\u0E34\u0E49\u0E27\u0E2A\u0E27\u0E48\u0E32\u0E07\u2013\u0E21\u0E37\u0E14\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E40\u0E2A\u0E49\u0E19\u0E42\u0E04\u0E49\u0E07\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19 (\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E23\u0E34\u0E49\u0E27 \u0394y = \u03BBL/d = ${quantity3(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)})`;
    }
  }
  var DoubleSlitExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null,
     *           random?: () => number,
     *           animateWave?: boolean }} [options]
     *   `random` returns uniform numbers in [0, 1) (default: a fixed-seed generator, repeatable).
     *   `animateWave: false` keeps the schematic wavefronts still (reduced-motion preference).
     */
    constructor({ plotter = null, onUpdate = null, random = createSeededRandom(1), animateWave = true } = {}) {
      if (typeof random !== "function") throw new TypeError("random must be a function returning numbers in [0, 1)");
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this.random = random;
      this.animateWave = animateWave;
      this._clear();
      this.snapshot = this._buildSnapshot();
      this.render();
      this._emitUpdate();
    }
    setPlotter(plotter) {
      this.plotter = plotter;
      this.render();
    }
    setOnUpdate(callback) {
      this.onUpdate = callback;
      this._emitUpdate();
    }
    /** Start, or resume after a pause. Does nothing when the run has finished. */
    start() {
      if (this.status === RUN_STATUS.idle || this.status === RUN_STATUS.paused) {
        this.status = RUN_STATUS.running;
        this._publish();
      }
    }
    /** Pause a running simulation (state is kept). Does nothing in any other status. */
    pause() {
      if (this.status === RUN_STATUS.running) {
        this.status = RUN_STATUS.paused;
        this._publish();
      }
    }
    /** Clear every detection and return to the initial, not-started state. */
    reset() {
      this._clear();
      this._publish();
    }
    /**
     * Advance the simulation by `dt` seconds of running time. Ignored unless running.
     * @param {number} dt - Elapsed seconds (≥ 0; larger values are limited to MAX_STEP).
     * @returns {number} Number of electrons detected during this step.
     * @throws {TypeError|RangeError} When `dt` is not a finite, non-negative number.
     */
    advance(dt) {
      requireFiniteNumber(dt, "dt");
      if (dt < 0) throw new RangeError("dt must be \u2265 0");
      if (this.status !== RUN_STATUS.running) return 0;
      const step = Math.min(dt, MAX_STEP);
      if (this.animateWave) this.wavePhase = (this.wavePhase + step * WAVE_CYCLES_PER_SECOND) % 1;
      this.carry += step * DETECTION_RATE;
      const wanted = Math.floor(this.carry);
      this.carry -= wanted;
      const emitted = Math.min(wanted, MAX_DETECTIONS - this.count);
      for (let i = 0; i < emitted; i += 1) this._detectOne();
      if (this.count >= MAX_DETECTIONS) this.status = RUN_STATUS.finished;
      this._publish();
      return emitted;
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (this.plotter && typeof this.plotter.render === "function") {
        this.plotter.render(this.snapshot);
      }
    }
    resize() {
      if (this.plotter && typeof this.plotter.resize === "function") {
        this.plotter.resize();
      }
      this.render();
    }
    destroy() {
      if (this.plotter && typeof this.plotter.destroy === "function") {
        this.plotter.destroy();
      }
    }
    _clear() {
      this.status = RUN_STATUS.idle;
      this.count = 0;
      this.carry = 0;
      this.wavePhase = 0;
      this.heights = new Float32Array(MAX_DETECTIONS);
      this.across = new Float32Array(MAX_DETECTIONS);
      this.bins = new Int32Array(HISTOGRAM_BINS);
    }
    /** Detect one electron: position from I(y); the across-the-slit coordinate is only for drawing. */
    _detectOne() {
      const { table, halfWidth } = EXPERIMENT;
      const y = sampleDetectionPosition(table, this.random());
      this.heights[this.count] = y;
      this.across[this.count] = this.random();
      this.count += 1;
      const bin = Math.min(
        HISTOGRAM_BINS - 1,
        Math.max(0, Math.floor((y + halfWidth) / (2 * halfWidth) * HISTOGRAM_BINS))
      );
      this.bins[bin] += 1;
    }
    _buildSnapshot() {
      const { geometry, fringeSpacing, halfWidth, binProbability, profile, text } = EXPERIMENT;
      const stage = stageFor(this.status, this.count);
      return Object.freeze({
        particle: Object.freeze({
          id: DOUBLE_SLIT_PARTICLE.id,
          nameTh: DOUBLE_SLIT_PARTICLE.nameTh,
          symbol: DOUBLE_SLIT_PARTICLE.symbol
        }),
        status: this.status,
        statusLabelTh: STATUS_LABELS_TH2[this.status],
        stage,
        canStart: this.status === RUN_STATUS.idle || this.status === RUN_STATUS.paused,
        canPause: this.status === RUN_STATUS.running,
        count: this.count,
        maxCount: MAX_DETECTIONS,
        wavePhase: this.wavePhase,
        values: Object.freeze({
          wavelength: geometry.wavelength,
          slitSeparation: geometry.slitSeparation,
          slitWidth: geometry.slitWidth,
          screenDistance: geometry.screenDistance,
          fringeSpacing,
          halfWidth,
          speed: DOUBLE_SLIT_PARTICLE.speed
        }),
        text: Object.freeze({ ...text, count: String(this.count), maxCount: String(MAX_DETECTIONS) }),
        units: DOUBLE_SLIT_UNITS,
        /** Detections so far: heights y (m) and the across-position 0…1 (drawing only). */
        hits: Object.freeze({ heights: this.heights, across: this.across, count: this.count }),
        histogram: Object.freeze({
          counts: Int32Array.from(this.bins),
          expectedShare: binProbability,
          bins: HISTOGRAM_BINS
        }),
        profile,
        lastHeight: this.count > 0 ? this.heights[this.count - 1] : null,
        descriptionTh: describeStage(stage, this.status),
        summaryTh: `${STATUS_LABELS_TH2[this.status]} \u2014 \u03BB = ${quantity3(text.wavelength, DOUBLE_SLIT_UNITS.wavelength)}, d = ${quantity3(text.slitSeparation, DOUBLE_SLIT_UNITS.slitSeparation)}, L = ${quantity3(text.screenDistance, DOUBLE_SLIT_UNITS.screenDistance)} \u0E08\u0E36\u0E07\u0E44\u0E14\u0E49\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E23\u0E34\u0E49\u0E27 \u0394y = \u03BBL/d = ${quantity3(text.fringeSpacing, DOUBLE_SLIT_UNITS.fringeSpacing)}`
      });
    }
    _publish() {
      this.snapshot = this._buildSnapshot();
      this.render();
      this._emitUpdate();
    }
    _emitUpdate() {
      if (typeof this.onUpdate === "function") {
        this.onUpdate(this.snapshot);
      }
    }
  };

  // src/adapters/ui/double-slit-explorer-ui.js
  var noBreak2 = (text) => text.replace(/ /g, "\xA0");
  var DoubleSlitExplorerUIAdapter = class {
    /**
     * Wire SIM02 if its markup is present.
     * @param {Document} [root=document]
     * @returns {DoubleSlitExplorer | null} The explorer, or null when `#sim02` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sim02");
      if (!host) return null;
      const canvas = host.querySelector("#sim02-canvas");
      const startButton = host.querySelector("#sim02-start");
      const pauseButton = host.querySelector("#sim02-pause");
      const resetButton = host.querySelector("#sim02-reset");
      const statusLabel = host.querySelector("#sim02-status");
      const description = host.querySelector("#sim02-description");
      const showSnapshot = (snapshot) => {
        host.querySelectorAll("[data-sim02-value]").forEach((el3) => {
          const next = noBreak2(snapshot.text[el3.dataset.sim02Value]);
          if (el3.textContent !== next) el3.textContent = next;
        });
        host.querySelectorAll("[data-sim02-unit]").forEach((el3) => {
          const next = snapshot.units[el3.dataset.sim02Unit];
          if (el3.textContent !== next) el3.textContent = next;
        });
        startButton.disabled = !snapshot.canStart;
        pauseButton.disabled = !snapshot.canPause;
        host.dataset.runStatus = snapshot.status;
        if (statusLabel.textContent !== snapshot.statusLabelTh) statusLabel.textContent = snapshot.statusLabelTh;
        if (description.textContent !== snapshot.descriptionTh) description.textContent = snapshot.descriptionTh;
        const label = `\u0E20\u0E32\u0E1E\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E1A: ${snapshot.summaryTh}. \u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E49\u0E27 ${snapshot.count} \u0E15\u0E31\u0E27`;
        if (canvas.getAttribute("aria-label") !== label) canvas.setAttribute("aria-label", label);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new DoubleSlitPlotter(renderer);
      } catch (err) {
        console.warn("[DoubleSlitExplorer] Canvas is not available; showing numbers only.", err);
      }
      const reducedMotion = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const explorer = new DoubleSlitExplorer({
        plotter,
        onUpdate: showSnapshot,
        random: Math.random,
        animateWave: !reducedMotion
      });
      if (renderer) renderer.onResize = () => explorer.render();
      let frameId = null;
      let lastTime = null;
      const isOnScreen = () => host.offsetParent !== null;
      const frame = (now) => {
        frameId = null;
        if (!explorer.getSnapshot().canPause) {
          lastTime = null;
          return;
        }
        if (!isOnScreen()) {
          lastTime = null;
          explorer.pause();
          return;
        }
        const dt = lastTime === null ? 0 : Math.max(0, (now - lastTime) / 1e3);
        lastTime = now;
        explorer.advance(dt);
        if (explorer.getSnapshot().canPause) frameId = window.requestAnimationFrame(frame);
      };
      const startLoop = () => {
        if (frameId !== null) return;
        lastTime = null;
        frameId = window.requestAnimationFrame(frame);
      };
      const stopLoop = () => {
        if (frameId !== null) window.cancelAnimationFrame(frameId);
        frameId = null;
        lastTime = null;
      };
      startButton.addEventListener("click", () => {
        explorer.start();
        if (explorer.getSnapshot().canPause) {
          startLoop();
          pauseButton.focus();
        }
      });
      pauseButton.addEventListener("click", () => {
        stopLoop();
        explorer.pause();
        startButton.focus();
      });
      resetButton.addEventListener("click", () => {
        stopLoop();
        explorer.reset();
      });
      return explorer;
    }
  };

  // src/adapters/canvas/davisson-germer-plotter.js
  var COLORS3 = Object.freeze({
    background: "#090D16",
    panel: "#0f172a",
    panelBorder: "#1e293b",
    axis: "#cbd5e1",
    tick: "#94a3b8",
    faint: "#64748b",
    gun: "#475569",
    gunEdge: "#94a3b8",
    crystal: "#334155",
    crystalEdge: "#64748b",
    atom: "#fbbf24",
    atomEdge: "#b45309",
    beam: "#38bdf8",
    beamGlow: "rgba(56, 189, 248, 0.55)",
    prediction: "#f472b6",
    detector: "#fbbf24",
    curve: "#22d3ee",
    curveFill: "rgba(34, 211, 238, 0.14)",
    title: "#67e8f9",
    historical: "#a7f3d0",
    labelBackground: "rgba(15, 23, 42, 0.92)"
  });
  var FONT_UI3 = "Prompt, Sarabun, sans-serif";
  var FONT_MONO3 = "Fira Code, monospace";
  var clamp2 = (value, low, high) => Math.min(high, Math.max(low, value));
  var toRadians = (degrees) => degrees * Math.PI / 180;
  var WIDE_LAYOUT_MIN_WIDTH = 760;
  function splitLayout(width, height) {
    const pad = width < 420 ? 8 : 14;
    const gap = 10;
    if (width >= WIDE_LAYOUT_MIN_WIDTH) {
      const panelWidth2 = (width - 2 * pad - gap) / 2;
      return {
        wide: true,
        apparatus: { x0: pad, y0: pad, x1: pad + panelWidth2, y1: height - pad },
        graph: { x0: pad + panelWidth2 + gap, y0: pad, x1: width - pad, y1: height - pad }
      };
    }
    const panelWidth = width - 2 * pad;
    const radius = Math.min(172, panelWidth / 2 - 50);
    const apparatusHeight = clamp2(radius + 128, 220, height * 0.62);
    return {
      wide: false,
      apparatus: { x0: pad, y0: pad, x1: width - pad, y1: pad + apparatusHeight },
      graph: { x0: pad, y0: pad + apparatusHeight + gap, x1: width - pad, y1: height - pad }
    };
  }
  function detectorPosition(originX, originY, radius, angleDeg) {
    const phi = toRadians(angleDeg);
    return { x: originX + radius * Math.sin(phi), y: originY - radius * Math.cos(phi) };
  }
  function angleToX(angleDeg, minDeg, maxDeg, x0, x1) {
    const t = clamp2((angleDeg - minDeg) / (maxDeg - minDeg), 0, 1);
    return x0 + t * (x1 - x0);
  }
  function readingToY(reading, yBottom, yTop) {
    const t = clamp2(reading / 1.1, 0, 1);
    return yBottom - t * (yBottom - yTop);
  }
  function drawnWavelength(wavelengthToSpacing, spacingPx) {
    return wavelengthToSpacing * spacingPx;
  }
  var DavissonGermerPlotter = class {
    /**
     * @param {import('./canvas-renderer.js').CanvasRenderer} renderer
     */
    constructor(renderer) {
      this.r = renderer;
      this.ctx = renderer.ctx;
    }
    resize() {
      this.r.resize();
    }
    destroy() {
      this.r.destroy();
    }
    /**
     * @param {object} snapshot - From `DavissonGermerExplorer.getSnapshot()`.
     */
    render(snapshot) {
      const w = this.r.width;
      const h = this.r.height;
      this.r.clear(COLORS3.background);
      const layout = splitLayout(w, h);
      this.#drawApparatus(snapshot, layout.apparatus);
      this.#drawGraph(snapshot, layout.graph);
    }
    #panel(box, title) {
      const { x0, y0, x1, y1 } = box;
      this.r.drawRoundedRect(x0, y0, x1 - x0, y1 - y0, 10, { fill: COLORS3.panel, stroke: COLORS3.panelBorder });
      this.r.drawLabel(title, x0 + 10, y0 + 15, {
        font: `bold ${x1 - x0 < 360 ? 11 : 12}px ${FONT_UI3}`,
        color: COLORS3.title,
        align: "left"
      });
    }
    // ---------------------------------------------------------------------------------------------
    // Panel A — apparatus
    // ---------------------------------------------------------------------------------------------
    #drawApparatus(snapshot, box) {
      const { x0, y0, x1, y1 } = box;
      const pw = x1 - x0;
      const compact = pw < 360;
      const { values, text, units, maxima } = snapshot;
      this.#panel(box, compact ? "\u0E20\u0E32\u0E1E\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07 (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07)" : "\u0E20\u0E32\u0E1E\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07 (\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E2A\u0E40\u0E01\u0E25\u0E08\u0E23\u0E34\u0E07 \u0E22\u0E01\u0E40\u0E27\u0E49\u0E19 \u03BB \u0E01\u0E31\u0E1A D)");
      const cx = x0 + pw / 2;
      const crystalHeight = 30;
      const surfaceY = y1 - crystalHeight - 14;
      const gunHeight = 30;
      const gunGap = 8;
      const spacingPx = clamp2(pw * 0.085, 18, 34);
      const atomRadius = Math.min(7, spacingPx * 0.3);
      const originX = cx;
      const originY = surfaceY - atomRadius;
      const radiusByWidth = pw / 2 - (compact ? 46 : 54);
      const radiusByHeight = originY - (y0 + 30) - gunHeight - gunGap;
      const radius = clamp2(Math.min(radiusByWidth, radiusByHeight, 230), 60, 230);
      const gunBottom = originY - radius - gunGap;
      const gunTop = gunBottom - gunHeight;
      this.#drawCrystal(x0, x1, cx, surfaceY, crystalHeight, spacingPx, atomRadius, text, units, compact);
      this.#drawTrack(originX, originY, radius, snapshot);
      this.#drawBeam(cx, gunBottom, originY - atomRadius * 0.4, values.wavelengthToSpacing, spacingPx, text, units, compact);
      this.#drawGun(cx, gunTop, gunHeight, text, compact);
      this.#drawPrediction(originX, originY, radius, maxima);
      this.#drawDetector(originX, originY, radius, snapshot, { x0, x1 }, compact);
    }
    #drawCrystal(x0, x1, cx, surfaceY, height, spacingPx, atomRadius, text, units, compact) {
      const ctx = this.ctx;
      const left = x0 + 8;
      const right = x1 - 8;
      this.r.drawRoundedRect(left, surfaceY, right - left, height, 4, { fill: COLORS3.crystal, stroke: COLORS3.crystalEdge });
      ctx.save();
      ctx.fillStyle = COLORS3.atom;
      ctx.strokeStyle = COLORS3.atomEdge;
      ctx.lineWidth = 1;
      const firstK = Math.ceil((left + atomRadius + 2 - cx) / spacingPx - 0.5);
      for (let k = firstK; ; k += 1) {
        const x = cx + (k + 0.5) * spacingPx;
        if (x > right - atomRadius - 2) break;
        ctx.beginPath();
        ctx.arc(x, surfaceY, atomRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      const rowB = compact ? -3 : -2;
      const xA = cx + (rowB - 1 + 0.5) * spacingPx;
      const xB = cx + (rowB + 0.5) * spacingPx;
      const dimensionY = surfaceY - atomRadius - 11;
      this.r.drawLine(xA, surfaceY - atomRadius - 2, xA, dimensionY - 4, COLORS3.atom, 1, [2, 2]);
      this.r.drawLine(xB, surfaceY - atomRadius - 2, xB, dimensionY - 4, COLORS3.atom, 1, [2, 2]);
      this.r.drawArrow(xA + 1, dimensionY, xB - 1, dimensionY, COLORS3.atom, 1.4, 4);
      this.r.drawArrow(xB - 1, dimensionY, xA + 1, dimensionY, COLORS3.atom, 1.4, 4);
      this.r.drawLabel(`D = ${text.rowSpacing} ${units.rowSpacing}`, (xA + xB) / 2, dimensionY - 12, {
        font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`,
        color: COLORS3.atom,
        bgColor: COLORS3.labelBackground,
        padding: 2
      });
      this.r.drawLabel(compact ? "\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25 (Ni)" : "\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25 (Nickel crystal)", cx, surfaceY + height / 2 + 5, {
        font: `bold ${compact ? 11 : 12}px ${FONT_UI3}`,
        color: "#e2e8f0"
      });
    }
    #drawTrack(originX, originY, radius, snapshot) {
      const ctx = this.ctx;
      const { min, max } = snapshot.angleRange;
      ctx.save();
      ctx.beginPath();
      ctx.arc(originX, originY, radius, -Math.PI / 2 + toRadians(min), -Math.PI / 2 + toRadians(max));
      ctx.strokeStyle = COLORS3.faint;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.restore();
      for (let angle = min; angle <= max; angle += 10) {
        const inner = detectorPosition(originX, originY, radius - 4, angle);
        const outer = detectorPosition(originX, originY, radius + 4, angle);
        this.r.drawLine(inner.x, inner.y, outer.x, outer.y, COLORS3.faint, 1);
      }
    }
    #drawGun(cx, gunTop, gunHeight, text, compact) {
      const ctx = this.ctx;
      const bodyWidth = compact ? 34 : 40;
      this.r.drawRoundedRect(cx - bodyWidth / 2, gunTop, bodyWidth, gunHeight, 5, { fill: COLORS3.gun, stroke: COLORS3.gunEdge });
      ctx.save();
      ctx.beginPath();
      const fy = gunTop + 9;
      ctx.moveTo(cx - 9, fy);
      for (let i = 0; i < 6; i += 1) ctx.lineTo(cx - 9 + (i + 1) * 3, fy + (i % 2 === 0 ? -4 : 4));
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "#fb923c";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
      this.r.drawLine(cx - 12, gunTop + gunHeight - 8, cx + 12, gunTop + gunHeight - 8, COLORS3.gunEdge, 1.5);
      this.r.drawLine(cx - 12, gunTop + gunHeight - 3, cx - 3, gunTop + gunHeight - 3, COLORS3.gunEdge, 1.5);
      this.r.drawLine(cx + 3, gunTop + gunHeight - 3, cx + 12, gunTop + gunHeight - 3, COLORS3.gunEdge, 1.5);
      const labelX = cx - bodyWidth / 2 - 8;
      this.r.drawLabel(compact ? "\u0E1B\u0E37\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19" : "\u0E1B\u0E37\u0E19\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 (Electron gun)", labelX, gunTop + 8, {
        font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI3}`,
        color: "#e2e8f0",
        align: "right"
      });
      this.r.drawLabel(`\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22 V = ${text.voltage} V`, labelX, gunTop + 24, {
        font: `bold ${compact ? 10.5 : 11.5}px ${FONT_MONO3}`,
        color: COLORS3.detector,
        align: "right"
      });
    }
    #drawBeam(cx, beamTop, beamBottom, wavelengthToSpacing, spacingPx, text, units, compact) {
      const ctx = this.ctx;
      const length = Math.max(10, beamBottom - beamTop);
      const lambdaPx = Math.max(6, drawnWavelength(wavelengthToSpacing, spacingPx));
      const amplitude = 5.5;
      ctx.save();
      ctx.beginPath();
      for (let s = 0; s <= length; s += 1) {
        const x = cx + amplitude * Math.sin(2 * Math.PI * s / lambdaPx);
        const y = beamTop + s;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = COLORS3.beam;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.shadowColor = COLORS3.beamGlow;
      ctx.shadowBlur = 6;
      ctx.stroke();
      ctx.restore();
      this.r.drawArrow(cx, beamBottom - 8, cx, beamBottom, COLORS3.beam, 2, 7);
      const wavesFit = Math.floor((length - 8) / lambdaPx);
      if (wavesFit >= 1) {
        const startS = 0.75 * lambdaPx + Math.floor(wavesFit * 0.3) * lambdaPx;
        const endS = startS + lambdaPx;
        if (endS < length - 4) {
          const xGuide = cx - amplitude - 10;
          const y1 = beamTop + startS;
          const y2 = beamTop + endS;
          this.r.drawLine(cx - amplitude - 1, y1, xGuide - 4, y1, COLORS3.title, 1, [2, 2]);
          this.r.drawLine(cx - amplitude - 1, y2, xGuide - 4, y2, COLORS3.title, 1, [2, 2]);
          this.r.drawArrow(xGuide, y1 + 1, xGuide, y2 - 1, COLORS3.title, 1.4, Math.min(5, lambdaPx / 4));
          this.r.drawArrow(xGuide, y2 - 1, xGuide, y1 + 1, COLORS3.title, 1.4, Math.min(5, lambdaPx / 4));
          this.r.drawLabel(`\u03BB = ${text.wavelength} ${units.wavelength}`, xGuide - 7, (y1 + y2) / 2, {
            font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`,
            color: COLORS3.title,
            align: "right",
            bgColor: COLORS3.labelBackground,
            padding: 2
          });
        }
      }
    }
    #drawPrediction(originX, originY, radius, maxima) {
      for (const maximum of maxima) {
        if (!maximum.inWindow) continue;
        const end = detectorPosition(originX, originY, radius, maximum.angleDeg);
        this.r.drawLine(originX, originY, end.x, end.y, COLORS3.prediction, 1.6, [6, 4]);
        const label = detectorPosition(originX, originY, radius * 0.8, maximum.angleDeg);
        this.r.drawLabel(`\u0E17\u0E33\u0E19\u0E32\u0E22 ${maximum.angleDeg.toFixed(1)}\xB0`, label.x, label.y, {
          font: `bold 10.5px ${FONT_MONO3}`,
          color: COLORS3.prediction,
          bgColor: COLORS3.labelBackground,
          padding: 2
        });
      }
    }
    #drawDetector(originX, originY, radius, snapshot, bounds, compact) {
      const ctx = this.ctx;
      const { values, text } = snapshot;
      const angle = values.detectorAngle;
      const reading = values.reading;
      const position = detectorPosition(originX, originY, radius, angle);
      this.r.drawLine(originX, originY, position.x, position.y, COLORS3.detector, 1, [2, 3]);
      const arcRadius = Math.min(34, radius * 0.3);
      ctx.save();
      ctx.beginPath();
      ctx.arc(originX, originY, arcRadius, -Math.PI / 2, -Math.PI / 2 + toRadians(angle));
      ctx.strokeStyle = COLORS3.detector;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      const phiLabel = detectorPosition(originX, originY, arcRadius + 9, angle / 2);
      this.r.drawLabel("\u03C6", phiLabel.x, phiLabel.y, {
        font: `italic bold ${compact ? 11 : 12}px ${FONT_UI3}`,
        color: COLORS3.detector
      });
      ctx.save();
      ctx.translate(position.x, position.y);
      ctx.rotate(toRadians(angle));
      ctx.shadowColor = COLORS3.detector;
      ctx.shadowBlur = 3 + 20 * reading;
      ctx.fillStyle = COLORS3.detector;
      ctx.fillRect(-8, -13, 16, 26);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-5, 6, 10, 5);
      ctx.restore();
      const out = detectorPosition(originX, originY, radius + 30, angle);
      const half = compact ? 48 : 54;
      const wanted = Math.max(out.x, originX + 26 + half);
      const labelX = clamp2(wanted, bounds.x0 + half + 4, bounds.x1 - half - 4);
      const labelY = labelX < out.x - 1 ? out.y - 26 : out.y;
      this.r.drawLabel(`\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A \u03C6 = ${text.detectorAngle}\xB0`, labelX, labelY, {
        font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI3}`,
        color: COLORS3.detector,
        bgColor: COLORS3.labelBackground,
        padding: 2
      });
    }
    // ---------------------------------------------------------------------------------------------
    // Panel B — detector reading against angle
    // ---------------------------------------------------------------------------------------------
    #drawGraph(snapshot, box) {
      const ctx = this.ctx;
      const { x0, y0, x1, y1 } = box;
      const pw = x1 - x0;
      const compact = pw < 360;
      const { values, text, curve, maxima, historical, angleRange } = snapshot;
      this.#panel(box, compact ? "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E17\u0E35\u0E48\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E14\u0E49 \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E21\u0E38\u0E21 \u03C6" : "\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E17\u0E35\u0E48\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E2D\u0E48\u0E32\u0E19\u0E44\u0E14\u0E49 (\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E4C) \u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E21\u0E38\u0E21 \u03C6");
      const left = x0 + 54;
      const right = x1 - 14;
      const top = y0 + 64;
      const bottom = y1 - 64;
      const xOf = (angle) => angleToX(angle, angleRange.min, angleRange.max, left, right);
      const yOf = (reading) => readingToY(reading, bottom, top);
      this.r.drawLine(left, bottom, right, bottom, COLORS3.axis, 1.2);
      this.r.drawLine(left, bottom, left, top - 4, COLORS3.axis, 1.2);
      for (const level of [0, 0.5, 1]) {
        const y = yOf(level);
        this.r.drawLine(left - 4, y, left, y, COLORS3.tick, 1);
        if (level > 0) this.r.drawLine(left, y, right, y, "rgba(148, 163, 184, 0.18)", 1);
        this.r.drawLabel(String(level), left - 8, y, {
          font: `${compact ? 9.5 : 10.5}px ${FONT_MONO3}`,
          color: COLORS3.tick,
          align: "right"
        });
      }
      for (let angle = angleRange.min; angle <= angleRange.max; angle += 10) {
        const x = xOf(angle);
        this.r.drawLine(x, bottom, x, bottom + 4, COLORS3.tick, 1);
        this.r.drawLabel(String(angle), x, bottom + 15, {
          font: `${compact ? 9.5 : 10.5}px ${FONT_MONO3}`,
          color: COLORS3.tick
        });
      }
      this.r.drawLabel("\u0E21\u0E38\u0E21\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A \u03C6 (\u0E2D\u0E07\u0E28\u0E32)", (left + right) / 2, bottom + 31, {
        font: `${compact ? 10.5 : 11}px ${FONT_UI3}`,
        color: COLORS3.tick
      });
      ctx.save();
      ctx.translate(x0 + 13, (top + bottom) / 2);
      ctx.rotate(-Math.PI / 2);
      this.r.drawLabel("\u0E01\u0E23\u0E30\u0E41\u0E2A\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E4C", 0, 0, { font: `${compact ? 10 : 11}px ${FONT_UI3}`, color: COLORS3.tick });
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      curve.angles.forEach((angle, i) => {
        const x = xOf(angle);
        const y = yOf(curve.readings[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(xOf(curve.angles[curve.angles.length - 1]), bottom);
      ctx.lineTo(xOf(curve.angles[0]), bottom);
      ctx.closePath();
      ctx.fillStyle = COLORS3.curveFill;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      curve.angles.forEach((angle, i) => {
        const x = xOf(angle);
        const y = yOf(curve.readings[i]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = COLORS3.curve;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
      for (const maximum of maxima) {
        if (!maximum.inWindow) continue;
        const x = xOf(maximum.angleDeg);
        this.r.drawLine(x, bottom, x, top - 4, COLORS3.prediction, 1.4, [5, 4]);
        this.r.drawLabel(`\u0E17\u0E33\u0E19\u0E32\u0E22 ${maximum.angleDeg.toFixed(1)}\xB0`, clamp2(x, left + 34, right - 34), top - 12, {
          font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`,
          color: COLORS3.prediction
        });
      }
      const detectorX = xOf(values.detectorAngle);
      const detectorY = yOf(values.reading);
      this.r.drawLine(detectorX, bottom, detectorX, top - 4, COLORS3.detector, 1.6);
      ctx.save();
      ctx.beginPath();
      ctx.arc(detectorX, detectorY, 5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS3.detector;
      ctx.shadowColor = COLORS3.detector;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
      this.r.drawLabel(`\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A \u03C6 = ${text.detectorAngle}\xB0 \xB7 \u0E2D\u0E48\u0E32\u0E19\u0E44\u0E14\u0E49 ${text.reading}`, x1 - 10, y0 + 36, {
        font: `bold ${compact ? 10 : 11}px ${FONT_MONO3}`,
        color: COLORS3.detector,
        align: "right",
        bgColor: COLORS3.labelBackground,
        padding: 3
      });
      if (historical.active) {
        const x = xOf(historical.peakAngleDeg);
        const y = bottom;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x, y - 6);
        ctx.lineTo(x + 6, y);
        ctx.lineTo(x, y + 6);
        ctx.lineTo(x - 6, y);
        ctx.closePath();
        ctx.fillStyle = COLORS3.panel;
        ctx.fill();
        ctx.strokeStyle = COLORS3.historical;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
        this.r.drawLabel(`\u25C7 \u0E1C\u0E25\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E1B\u0E35 1927 \u2248 ${historical.peakAngleDeg}\xB0`, clamp2(x, left + 80, right - 80), bottom + 49, {
          font: `bold ${compact ? 10 : 11}px ${FONT_UI3}`,
          color: COLORS3.historical
        });
      }
      if (maxima.every((m) => !m.inWindow)) {
        this.r.drawLabel("\u0E44\u0E21\u0E48\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19 (\u03BB > D)", (left + right) / 2, (top + bottom) / 2 - 10, {
          font: `bold ${compact ? 11 : 12}px ${FONT_UI3}`,
          color: COLORS3.prediction,
          bgColor: COLORS3.labelBackground,
          padding: 4
        });
      }
    }
  };

  // src/physics/davisson-germer.js
  function radiansToDegrees(radians) {
    requireFiniteNumber(radians, "radians");
    return radians * 180 / Math.PI;
  }
  function degreesToRadians(degrees) {
    requireFiniteNumber(degrees, "degrees");
    return degrees * Math.PI / 180;
  }
  function calculateAcceleratedKineticEnergy(charge, voltage) {
    requirePositive(charge, "charge");
    requireNonNegative(voltage, "voltage");
    return charge * voltage;
  }
  function calculateBeamFromVoltage(mass, charge, voltage) {
    requirePositive(mass, "mass");
    requirePositive(charge, "charge");
    requirePositive(voltage, "voltage");
    const kineticEnergy = calculateAcceleratedKineticEnergy(charge, voltage);
    const speed = calculateSpeedFromKineticEnergy(mass, kineticEnergy);
    const momentum = calculateMomentum(mass, speed);
    const wavelength = calculateDeBroglieWavelengthFromMomentum(momentum);
    return { voltage, kineticEnergy, speed, momentum, wavelength };
  }
  function calculateGratingMaximumAngle(order, wavelength, spacing) {
    requireFiniteNumber(order, "order");
    if (!Number.isInteger(order) || order < 1) {
      throw new RangeError(`order must be an integer of at least 1 (received: ${order})`);
    }
    requirePositive(wavelength, "wavelength");
    requirePositive(spacing, "spacing");
    const sine = order * wavelength / spacing;
    if (sine > 1) return null;
    return Math.asin(sine);
  }
  function listGratingMaxima(wavelength, spacing) {
    requirePositive(wavelength, "wavelength");
    requirePositive(spacing, "spacing");
    const maxima = [];
    for (let order = 1; order * wavelength <= spacing; order += 1) {
      maxima.push({ order, angle: calculateGratingMaximumAngle(order, wavelength, spacing) });
    }
    return maxima;
  }
  function calculateWavelengthFromGratingAngle(angle, spacing, order = 1) {
    requirePositive(angle, "angle");
    if (angle > Math.PI / 2) {
      throw new RangeError(`angle must not exceed 90\xB0 (received: ${radiansToDegrees(angle)}\xB0)`);
    }
    requirePositive(spacing, "spacing");
    requireFiniteNumber(order, "order");
    if (!Number.isInteger(order) || order < 1) {
      throw new RangeError(`order must be an integer of at least 1 (received: ${order})`);
    }
    return spacing * Math.sin(angle) / order;
  }

  // src/application/davisson-germer-explorer.js
  var DAVISSON_GERMER_PARTICLE = Object.freeze({
    id: "electron",
    nameTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
    symbol: "e\u207B",
    mass: ELECTRON_MASS,
    charge: ELEMENTARY_CHARGE
  });
  var DAVISSON_GERMER_SETUP = Object.freeze({
    rowSpacing: 215e-12
  });
  var VOLTAGE_RANGE = Object.freeze({ min: 20, max: 100, step: 1, default: 54 });
  var ANGLE_RANGE = Object.freeze({ min: 20, max: 90, step: 1, default: 50 });
  var HISTORICAL_RESULT = Object.freeze({ voltage: 54, peakAngleDeg: 50 });
  var PEAK_WIDTH_DEG = 4;
  var BACKGROUND_LEVEL = 0.05;
  var READING_THRESHOLDS = Object.freeze({ onPeak: 0.8, nearPeak: 0.3 });
  var CURVE_STEP_DEG = 0.5;
  var DAVISSON_GERMER_UNITS = Object.freeze({
    voltage: "V",
    kineticEnergy: "J",
    kineticEnergyEv: "eV",
    momentum: "kg\xB7m/s",
    wavelength: "nm",
    wavelengthMetres: "m",
    rowSpacing: "nm",
    firstOrderAngle: "\xB0",
    detectorAngle: "\xB0",
    reading: ""
  });
  var NO_BREAK_SPACE3 = "\xA0";
  var NM = 1e-9;
  var quantity4 = (valueText, unit) => `${valueText} ${unit}`.replace(/ /g, NO_BREAK_SPACE3);
  var plainNumber = (value) => String(Number(value.toPrecision(6)));
  var INTEGER_PATTERN = /^[+-]?\d+$/;
  function validateWholeNumber(raw, range, nameTh, unit) {
    const reject = (reason, message) => ({ ok: false, reason, message });
    let value = raw;
    if (typeof raw === "string") {
      const text = raw.trim();
      if (text === "") return reject("empty", `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E23\u0E2D\u0E01${nameTh}`);
      if (!INTEGER_PATTERN.test(text)) {
        return reject("not-a-number", `${nameTh}\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21 \u0E40\u0E0A\u0E48\u0E19 ${range.min} (\u0E2B\u0E19\u0E48\u0E27\u0E22 ${unit})`);
      }
      value = Number(text);
    }
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return reject("not-a-number", `${nameTh}\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 (\u0E2B\u0E19\u0E48\u0E27\u0E22 ${unit})`);
    }
    if (!Number.isInteger(value)) {
      return reject("not-an-integer", `${nameTh}\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21 (\u0E2B\u0E19\u0E48\u0E27\u0E22 ${unit})`);
    }
    if (value < range.min || value > range.max) {
      return reject("out-of-range", `${nameTh}\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E22\u0E39\u0E48\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07 ${range.min} \u0E16\u0E36\u0E07 ${range.max} ${unit}`);
    }
    return { ok: true, value };
  }
  function validateVoltageInput(raw) {
    return validateWholeNumber(raw, VOLTAGE_RANGE, "\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C", "V");
  }
  function validateAngleInput(raw) {
    return validateWholeNumber(raw, ANGLE_RANGE, "\u0E21\u0E38\u0E21\u0E02\u0E2D\u0E07\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A", "\xB0");
  }
  function relativeDetectorReading(angleDeg, maximaDeg) {
    let peak = 0;
    for (const centre of maximaDeg) {
      const z = (angleDeg - centre) / PEAK_WIDTH_DEG;
      peak = Math.max(peak, Math.exp(-0.5 * z * z));
    }
    return BACKGROUND_LEVEL + (1 - BACKGROUND_LEVEL) * peak;
  }
  function classifyReading(reading, hasMaxima) {
    if (!hasMaxima) return { status: "no-peak", labelTh: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19" };
    if (reading >= READING_THRESHOLDS.onPeak) return { status: "on-peak", labelTh: "\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19" };
    if (reading >= READING_THRESHOLDS.nearPeak) return { status: "near-peak", labelTh: "\u0E43\u0E01\u0E25\u0E49\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19" };
    return { status: "off-peak", labelTh: "\u0E2B\u0E48\u0E32\u0E07\u0E08\u0E32\u0E01\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19" };
  }
  function buildSnapshot2(voltage, detectorAngle) {
    const { mass, charge, nameTh, symbol, id } = DAVISSON_GERMER_PARTICLE;
    const spacing = DAVISSON_GERMER_SETUP.rowSpacing;
    const beam = calculateBeamFromVoltage(mass, charge, voltage);
    const energyEv = joulesToElectronvolts(beam.kineticEnergy);
    const wavelengthNm = beam.wavelength / NM;
    const spacingNm = spacing / NM;
    const maxima = listGratingMaxima(beam.wavelength, spacing).map(({ order, angle }) => {
      const angleDeg = radiansToDegrees(angle);
      return Object.freeze({
        order,
        angleDeg,
        inWindow: angleDeg >= ANGLE_RANGE.min && angleDeg <= ANGLE_RANGE.max
      });
    });
    const visibleMaximaDeg = maxima.filter((m) => m.inWindow).map((m) => m.angleDeg);
    const first = maxima.find((m) => m.order === 1) ?? null;
    const angles = [];
    const readings = [];
    const steps = Math.round((ANGLE_RANGE.max - ANGLE_RANGE.min) / CURVE_STEP_DEG);
    for (let i = 0; i <= steps; i += 1) {
      const angle = ANGLE_RANGE.min + i * CURVE_STEP_DEG;
      angles.push(angle);
      readings.push(relativeDetectorReading(angle, visibleMaximaDeg));
    }
    const reading = relativeDetectorReading(detectorAngle, visibleMaximaDeg);
    const detector = classifyReading(reading, visibleMaximaDeg.length > 0);
    const historicalActive = voltage === HISTORICAL_RESULT.voltage;
    const measuredWavelengthNm = calculateWavelengthFromGratingAngle(degreesToRadians(HISTORICAL_RESULT.peakAngleDeg), spacing) / NM;
    const text = Object.freeze({
      voltage: plainNumber(voltage),
      kineticEnergy: formatSignificant(beam.kineticEnergy, 3),
      kineticEnergyEv: plainNumber(energyEv),
      momentum: formatSignificant(beam.momentum, 3),
      wavelength: formatSignificant(wavelengthNm, 3),
      wavelengthMetres: formatSignificant(beam.wavelength, 3),
      rowSpacing: formatSignificant(spacingNm, 3),
      firstOrderAngle: first ? first.angleDeg.toFixed(1) : "\u2014",
      detectorAngle: String(detectorAngle),
      reading: reading.toFixed(2)
    });
    const beamSentence = `${nameTh}\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C V = ${quantity4(text.voltage, "V")} \u0E08\u0E36\u0E07\u0E21\u0E35 E_k = eV = ${quantity4(text.kineticEnergyEv, "eV")}, p = \u221A(2mE_k) = ${quantity4(text.momentum, DAVISSON_GERMER_UNITS.momentum)} \u0E41\u0E25\u0E30 \u03BB = h/p = ${quantity4(text.wavelength, "nm")}`;
    const gratingSentence = first ? `\u0E1C\u0E34\u0E27\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25\u0E21\u0E35\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E41\u0E16\u0E27\u0E2D\u0E30\u0E15\u0E2D\u0E21 D = ${quantity4(text.rowSpacing, "nm")} \u0E08\u0E32\u0E01 D sin \u03C6 = n\u03BB \u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48 1 \u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 \u03C6 \u2248 ${text.firstOrderAngle}\xB0` : `\u03BB = ${quantity4(text.wavelength, "nm")} \u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E41\u0E16\u0E27\u0E2D\u0E30\u0E15\u0E2D\u0E21 D = ${quantity4(text.rowSpacing, "nm")} \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E21\u0E38\u0E21 \u03C6 \u0E17\u0E35\u0E48\u0E17\u0E33\u0E43\u0E2B\u0E49 D sin \u03C6 = \u03BB (sin \u03C6 \u0E08\u0E30\u0E40\u0E01\u0E34\u0E19 1) \u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E19\u0E35\u0E49\u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19 \u0E25\u0E2D\u0E07\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E43\u0E2B\u0E49 \u03BB \u0E2A\u0E31\u0E49\u0E19\u0E25\u0E07`;
    let detectorSentence = `\u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E2D\u0E22\u0E39\u0E48\u0E17\u0E35\u0E48 \u03C6 = ${text.detectorAngle}\xB0 \u0E2D\u0E48\u0E32\u0E19\u0E04\u0E48\u0E32\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E4C ${text.reading}`;
    if (detector.status === "on-peak") {
      detectorSentence += " \u2014 \u0E2A\u0E39\u0E07 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E04\u0E25\u0E37\u0E48\u0E19\u0E17\u0E35\u0E48\u0E2A\u0E30\u0E17\u0E49\u0E2D\u0E19\u0E08\u0E32\u0E01\u0E41\u0E16\u0E27\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E38\u0E21\u0E19\u0E35\u0E49";
    } else if (detector.status === "near-peak") {
      const direction = first && first.angleDeg > detectorAngle ? "\u0E40\u0E1E\u0E34\u0E48\u0E21" : "\u0E25\u0E14";
      detectorSentence += ` \u2014 \u0E43\u0E01\u0E25\u0E49\u0E22\u0E2D\u0E14\u0E41\u0E25\u0E49\u0E27 \u0E25\u0E2D\u0E07${direction}\u0E21\u0E38\u0E21\u0E40\u0E02\u0E49\u0E32\u0E2B\u0E32 ${text.firstOrderAngle}\xB0`;
    } else if (detector.status === "off-peak") {
      detectorSentence += " \u2014 \u0E15\u0E48\u0E33 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E17\u0E35\u0E48\u0E21\u0E38\u0E21\u0E19\u0E35\u0E49\u0E04\u0E25\u0E37\u0E48\u0E19\u0E44\u0E21\u0E48\u0E40\u0E2A\u0E23\u0E34\u0E21\u0E01\u0E31\u0E19 (\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E40\u0E08\u0E34\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07)";
    } else {
      detectorSentence += " \u2014 \u0E15\u0E48\u0E33\u0E17\u0E38\u0E01\u0E21\u0E38\u0E21 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E44\u0E21\u0E48\u0E21\u0E35\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19";
    }
    let historicalSentence = "";
    if (historicalActive && first) {
      const difference = Math.abs(first.angleDeg - HISTORICAL_RESULT.peakAngleDeg);
      historicalSentence = `\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E1B\u0E35 \u0E04.\u0E28. 1927 \u0E17\u0E35\u0E48 ${HISTORICAL_RESULT.voltage} V \u0E1E\u0E1A\u0E22\u0E2D\u0E14\u0E17\u0E35\u0E48 \u03C6 \u2248 ${HISTORICAL_RESULT.peakAngleDeg}\xB0 \u0E41\u0E1A\u0E1A\u0E08\u0E33\u0E25\u0E2D\u0E07\u0E17\u0E33\u0E19\u0E32\u0E22 ${text.firstOrderAngle}\xB0 \u0E15\u0E48\u0E32\u0E07\u0E01\u0E31\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${difference.toFixed(1)}\xB0 \u0E08\u0E36\u0E07\u0E2A\u0E2D\u0E14\u0E04\u0E25\u0E49\u0E2D\u0E07\u0E01\u0E31\u0E19\u0E42\u0E14\u0E22\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13`;
    }
    const summaryTh = `${beamSentence}. ${gratingSentence}`;
    const descriptionTh = [summaryTh, detectorSentence, historicalSentence].filter(Boolean).join(". ");
    return Object.freeze({
      particle: Object.freeze({ id, nameTh, symbol }),
      voltageRange: VOLTAGE_RANGE,
      angleRange: ANGLE_RANGE,
      values: Object.freeze({
        voltage,
        kineticEnergy: beam.kineticEnergy,
        kineticEnergyEv: energyEv,
        speed: beam.speed,
        momentum: beam.momentum,
        wavelength: beam.wavelength,
        wavelengthNm,
        rowSpacing: spacing,
        rowSpacingNm: spacingNm,
        wavelengthToSpacing: beam.wavelength / spacing,
        firstOrderAngle: first ? first.angleDeg : null,
        detectorAngle,
        reading
      }),
      text,
      units: DAVISSON_GERMER_UNITS,
      maxima: Object.freeze(maxima),
      curve: Object.freeze({ angles, readings }),
      detector: Object.freeze({ status: detector.status, labelTh: detector.labelTh }),
      historical: Object.freeze({
        active: historicalActive,
        voltage: HISTORICAL_RESULT.voltage,
        peakAngleDeg: HISTORICAL_RESULT.peakAngleDeg,
        measuredWavelengthNm
      }),
      summaryTh,
      descriptionTh
    });
  }
  var DavissonGermerExplorer = class {
    /**
     * @param {{ plotter?: { render?: Function, resize?: Function, destroy?: Function } | null,
     *           onUpdate?: ((snapshot: object) => void) | null,
     *           voltage?: number, detectorAngle?: number }} [options]
     * @throws {RangeError} When an initial value is not valid.
     */
    constructor({
      plotter = null,
      onUpdate = null,
      voltage = VOLTAGE_RANGE.default,
      detectorAngle = ANGLE_RANGE.default
    } = {}) {
      const checkedVoltage = validateVoltageInput(voltage);
      if (!checkedVoltage.ok) throw new RangeError(`Invalid initial voltage: ${checkedVoltage.message}`);
      const checkedAngle = validateAngleInput(detectorAngle);
      if (!checkedAngle.ok) throw new RangeError(`Invalid initial detector angle: ${checkedAngle.message}`);
      this.plotter = plotter;
      this.onUpdate = onUpdate;
      this.state = { voltage: checkedVoltage.value, detectorAngle: checkedAngle.value };
      this.snapshot = buildSnapshot2(this.state.voltage, this.state.detectorAngle);
      this.render();
      this._emitUpdate();
    }
    setPlotter(plotter) {
      this.plotter = plotter;
      this.render();
    }
    setOnUpdate(callback) {
      this.onUpdate = callback;
      this._emitUpdate();
    }
    /**
     * Set the accelerating voltage. An invalid or out-of-range value is rejected and the
     * current state is kept.
     * @param {unknown} raw - Whole number of volts (a number or a string of digits).
     * @returns {ReturnType<typeof validateVoltageInput>}
     */
    setVoltage(raw) {
      const checked = validateVoltageInput(raw);
      if (checked.ok) this._apply(checked.value, this.state.detectorAngle);
      return checked;
    }
    /**
     * Set the detector angle φ. An invalid or out-of-range value is rejected and the current state kept.
     * @param {unknown} raw - Whole number of degrees (a number or a string of digits).
     * @returns {ReturnType<typeof validateAngleInput>}
     */
    setDetectorAngle(raw) {
      const checked = validateAngleInput(raw);
      if (checked.ok) this._apply(this.state.voltage, checked.value);
      return checked;
    }
    /** Back to the P01 case study: 54 V, detector at 50°. */
    reset() {
      this._apply(VOLTAGE_RANGE.default, ANGLE_RANGE.default);
    }
    getSnapshot() {
      return this.snapshot;
    }
    render() {
      if (this.plotter && typeof this.plotter.render === "function") {
        this.plotter.render(this.snapshot);
      }
    }
    resize() {
      if (this.plotter && typeof this.plotter.resize === "function") {
        this.plotter.resize();
      }
      this.render();
    }
    destroy() {
      if (this.plotter && typeof this.plotter.destroy === "function") {
        this.plotter.destroy();
      }
    }
    _apply(voltage, detectorAngle) {
      this.state = { voltage, detectorAngle };
      this.snapshot = buildSnapshot2(voltage, detectorAngle);
      this.render();
      this._emitUpdate();
    }
    _emitUpdate() {
      if (typeof this.onUpdate === "function") {
        this.onUpdate(this.snapshot);
      }
    }
  };

  // src/adapters/ui/davisson-germer-ui.js
  var noBreak3 = (text) => text.replace(/ /g, "\xA0");
  var DavissonGermerUIAdapter = class {
    /**
     * Wire INFO01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {DavissonGermerExplorer | null} The explorer, or null when `#info01` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("info01");
      if (!host) return null;
      const canvas = host.querySelector("#info01-canvas");
      const voltageSlider = host.querySelector("#info01-voltage");
      const angleSlider = host.querySelector("#info01-angle");
      const resetButton = host.querySelector("#info01-reset");
      const voltageLabel = host.querySelector("#info01-voltage-label");
      const angleLabel = host.querySelector("#info01-angle-label");
      const description = host.querySelector("#info01-description");
      for (const [slider, range] of [[voltageSlider, VOLTAGE_RANGE], [angleSlider, ANGLE_RANGE]]) {
        slider.min = String(range.min);
        slider.max = String(range.max);
        slider.step = String(range.step);
      }
      host.querySelectorAll("[data-info01-range]").forEach((el3) => {
        const [which, edge] = el3.dataset.info01Range.split("-");
        const range = which === "voltage" ? VOLTAGE_RANGE : ANGLE_RANGE;
        el3.textContent = `${range[edge]} ${which === "voltage" ? "V" : "\xB0"}`;
      });
      let source = "init";
      const showSnapshot = (snapshot) => {
        host.querySelectorAll("[data-info01-value]").forEach((el3) => {
          const next = noBreak3(snapshot.text[el3.dataset.info01Value]);
          if (el3.textContent !== next) el3.textContent = next;
        });
        host.querySelectorAll("[data-info01-unit]").forEach((el3) => {
          const next = snapshot.units[el3.dataset.info01Unit];
          if (el3.textContent !== next) el3.textContent = next;
        });
        const voltageText = `${snapshot.text.voltage} V`;
        const angleText = `${snapshot.text.detectorAngle}\xB0`;
        voltageLabel.textContent = noBreak3(voltageText);
        angleLabel.textContent = noBreak3(angleText);
        voltageSlider.setAttribute("aria-valuetext", `${snapshot.text.voltage} \u0E42\u0E27\u0E25\u0E15\u0E4C`);
        angleSlider.setAttribute("aria-valuetext", `${snapshot.text.detectorAngle} \u0E2D\u0E07\u0E28\u0E32`);
        if (source !== "voltage") voltageSlider.value = String(snapshot.values.voltage);
        if (source !== "angle") angleSlider.value = String(snapshot.values.detectorAngle);
        if (description.textContent !== snapshot.descriptionTh) description.textContent = snapshot.descriptionTh;
        host.dataset.detectorStatus = snapshot.detector.status;
        const label = `\u0E20\u0E32\u0E1E\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E27\u0E34\u0E2A\u0E2A\u0E31\u0E19\u2013\u0E40\u0E08\u0E2D\u0E23\u0E4C\u0E40\u0E21\u0E2D\u0E23\u0E4C: ${snapshot.summaryTh}. \u0E15\u0E31\u0E27\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E17\u0E35\u0E48 \u03C6 = ${snapshot.text.detectorAngle}\xB0 \u0E2D\u0E48\u0E32\u0E19\u0E04\u0E48\u0E32\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E4C ${snapshot.text.reading}`;
        if (canvas.getAttribute("aria-label") !== label) canvas.setAttribute("aria-label", label);
      };
      let renderer = null;
      let plotter = null;
      try {
        renderer = new CanvasRenderer(canvas);
        plotter = new DavissonGermerPlotter(renderer);
      } catch (err) {
        console.warn("[DavissonGermer] Canvas is not available; showing numbers only.", err);
      }
      const explorer = new DavissonGermerExplorer({ plotter, onUpdate: showSnapshot });
      if (renderer) renderer.onResize = () => explorer.render();
      source = "user";
      voltageSlider.addEventListener("input", () => {
        source = "voltage";
        explorer.setVoltage(voltageSlider.value);
        source = "user";
      });
      angleSlider.addEventListener("input", () => {
        source = "angle";
        explorer.setDetectorAngle(angleSlider.value);
        source = "user";
      });
      resetButton.addEventListener("click", () => {
        source = "reset";
        explorer.reset();
        source = "user";
      });
      return explorer;
    }
  };

  // src/utils/numeric-answer.js
  var THAI_DIGIT_ZERO = 3664;
  var SUPERSCRIPT_MAP = Object.freeze({
    "\u2070": "0",
    "\xB9": "1",
    "\xB2": "2",
    "\xB3": "3",
    "\u2074": "4",
    "\u2075": "5",
    "\u2076": "6",
    "\u2077": "7",
    "\u2078": "8",
    "\u2079": "9",
    "\u207B": "-",
    "\u207A": "+"
  });
  var DECIMAL = "(?:\\d+\\.?\\d*|\\.\\d+)";
  var PLAIN = new RegExp(`^[+-]?${DECIMAL}(?:[eE][+-]?\\d+)?$`);
  var TIMES_TEN = new RegExp(`^([+-]?${DECIMAL})[\xD7xX*\xB7\u22C5]10\\^?\\(?([+-]?\\d+)\\)?$`);
  var FRACTION = new RegExp(`^([+-]?${DECIMAL})/(${DECIMAL})$`);
  var MAX_EXPONENT = 400;
  function normalise(text) {
    let out = "";
    for (const ch of text) {
      const code = ch.codePointAt(0);
      if (code >= THAI_DIGIT_ZERO && code <= THAI_DIGIT_ZERO + 9) {
        out += String(code - THAI_DIGIT_ZERO);
      } else if (Object.hasOwn(SUPERSCRIPT_MAP, ch)) {
        out += SUPERSCRIPT_MAP[ch];
      } else if (ch === "\u2212" || ch === "\u2013" || ch === "\u2014") {
        out += "-";
      } else if (/\s/u.test(ch)) {
      } else {
        out += ch;
      }
    }
    return out;
  }
  function parseNumericAnswer(input) {
    if (typeof input !== "string") return { ok: false, reason: "empty" };
    const text = normalise(input);
    if (text === "") return { ok: false, reason: "empty" };
    let value;
    let match;
    if (PLAIN.test(text)) {
      value = Number(text);
    } else if ((match = TIMES_TEN.exec(text)) !== null) {
      const exponent = Number(match[2]);
      if (Math.abs(exponent) > MAX_EXPONENT) return { ok: false, reason: "range" };
      value = Number(match[1]) * 10 ** exponent;
    } else if ((match = FRACTION.exec(text)) !== null) {
      const denominator = Number(match[2]);
      if (denominator === 0) return { ok: false, reason: "range" };
      value = Number(match[1]) / denominator;
    } else {
      return { ok: false, reason: "format" };
    }
    if (!Number.isFinite(value)) return { ok: false, reason: "range" };
    return { ok: true, value };
  }
  var BOUNDARY_SLACK = 1e-9;
  function isWithinRelativeTolerance(actual, expected, tolerance) {
    if (!Number.isFinite(expected) || expected === 0) {
      throw new RangeError(`expected must be a non-zero finite number (received: ${String(expected)})`);
    }
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new RangeError(`tolerance must be a non-negative number (received: ${String(tolerance)})`);
    }
    if (!Number.isFinite(actual)) return false;
    return Math.abs(actual - expected) <= Math.abs(expected) * tolerance * (1 + BOUNDARY_SLACK);
  }

  // src/utils/seeded-random.js
  function hashSeed(...parts) {
    let hash = 2166136261;
    const text = parts.map((part) => String(part)).join("");
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash >>> 0;
  }
  function createSeededRandom2(seed) {
    if (typeof seed !== "number" || !Number.isInteger(seed)) {
      throw new TypeError(`seed must be an integer (received: ${String(seed)})`);
    }
    let state = seed >>> 0;
    return function next() {
      state = state + 1831565813 >>> 0;
      let t = state;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function randomIndex(random, size) {
    if (!Number.isInteger(size) || size < 1) {
      throw new RangeError(`size must be a positive integer (received: ${String(size)})`);
    }
    return Math.min(size - 1, Math.floor(random() * size));
  }
  function seededShuffle(items, random) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = randomIndex(random, i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // src/application/assessment-bank.js
  var QUESTION_CATEGORIES = Object.freeze([
    Object.freeze({ id: "concept", shortTh: "\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14", titleTh: "\u0E2B\u0E21\u0E27\u0E14 1 \xB7 \u0E41\u0E19\u0E27\u0E04\u0E34\u0E14\u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E41\u0E25\u0E30\u0E2A\u0E21\u0E21\u0E15\u0E34\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C" }),
    Object.freeze({ id: "calculation", shortTh: "\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13", titleTh: "\u0E2B\u0E21\u0E27\u0E14 2 \xB7 \u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C" }),
    Object.freeze({ id: "application", shortTh: "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C", titleTh: "\u0E2B\u0E21\u0E27\u0E14 3 \xB7 \u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C" })
  ]);
  var PART_LABELS = Object.freeze({
    A: "PART A",
    B: "PART B",
    C: "PART C",
    D: "PART D"
  });
  var QuestionGenerationError = class extends Error {
    /**
     * @param {string} templateId
     * @param {number} retries - Regenerations that were tried after the first candidate.
     */
    constructor(templateId, retries) {
      super(`Question ${templateId} could not be generated safely after ${retries} retries`);
      this.name = "QuestionGenerationError";
      this.templateId = templateId;
      this.retries = retries;
      this.code = "GENERATION_FAILED";
      this.messageTh = "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E02\u0E49\u0E2D\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22 \u0E42\u0E1B\u0E23\u0E14\u0E41\u0E08\u0E49\u0E07\u0E04\u0E23\u0E39\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E23\u0E34\u0E48\u0E21\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
    }
  };
  var H_LATEX = `${formatLatexSignificant(PLANCK_CONSTANT, 4)}\\ \\text{J}\\cdot\\text{s}`;
  var UNIT_CHECK_MOMENTUM2 = "\\dfrac{\\text{J}\\cdot\\text{s}}{\\text{kg}\\cdot\\text{m/s}}= \\dfrac{\\text{kg}\\cdot\\text{m}^2/\\text{s}}{\\text{kg}\\cdot\\text{m/s}} = \\text{m}";
  var qty = (value, sig, unit) => `${formatLatexSignificant(value, sig)}\\ ${unit}`;
  var math = (latex) => `\\(${latex}\\)`;
  var PROTON_LATEX = qty(PROTON_MASS, 3, "\\text{kg}");
  var ELECTRON_LATEX = qty(ELECTRON_MASS, 4, "\\text{kg}");
  function acceleratedElectron(voltage) {
    const kineticEnergy = ELEMENTARY_CHARGE * voltage;
    const speed = calculateSpeedFromKineticEnergy(ELECTRON_MASS, kineticEnergy);
    const wavelength = calculateAcceleratedParticleWavelength(ELECTRON_MASS, ELEMENTARY_CHARGE, voltage);
    return { kineticEnergy, speed, wavelength };
  }
  var MASS_RATIOS = Object.freeze({
    "1/2": Object.freeze({ value: 1 / 2, latex: "\\tfrac{1}{2}", textTh: "\u0E21\u0E35\u0E21\u0E27\u0E25\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E23\u0E36\u0E48\u0E07\u0E2B\u0E19\u0E36\u0E48\u0E07" }),
    "1/3": Object.freeze({ value: 1 / 3, latex: "\\tfrac{1}{3}", textTh: "\u0E21\u0E35\u0E21\u0E27\u0E25\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E43\u0E19\u0E2A\u0E32\u0E21" }),
    2: Object.freeze({ value: 2, latex: "2", textTh: "\u0E21\u0E35\u0E21\u0E27\u0E25\u0E40\u0E1B\u0E47\u0E19 2 \u0E40\u0E17\u0E48\u0E32" }),
    3: Object.freeze({ value: 3, latex: "3", textTh: "\u0E21\u0E35\u0E21\u0E27\u0E25\u0E40\u0E1B\u0E47\u0E19 3 \u0E40\u0E17\u0E48\u0E32" })
  });
  var REFERENCE_MASS = 1e-27;
  var REFERENCE_ENERGY = 1e-18;
  function acceleratedElectronSteps(voltage, voltageLatex) {
    const root = `\\sqrt{2(${formatLatexSignificant(ELECTRON_MASS, 4)})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})(${formatLatexSignificant(voltage, 3)})}`;
    return [
      {
        labelTh: "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E17\u0E35\u0E48\u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E40\u0E23\u0E48\u0E07 (\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07) \u0E41\u0E25\u0E30\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21",
        latex: "E_k = eV = \\dfrac{p^2}{2m_e} \\;\\Rightarrow\\; p = \\sqrt{2m_e eV}"
      },
      { labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2m_e eV}}" },
      {
        labelTh: `\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32 (V = ${voltageLatex})`,
        latex: `\\lambda = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${root}}`
      }
    ];
  }
  function choiceTemplate(def) {
    return Object.freeze({ type: "choice", kind: "concept", ...def });
  }
  function numericTemplate(def) {
    return Object.freeze({ type: "numeric", kind: "calculation", ...def });
  }
  var BOOK = "\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14 \u0E2A\u0E2A\u0E27\u0E17. 19.3";
  var TEMPLATES = Object.freeze([
    // ============================== Category 1 — concept ==============================
    choiceTemplate({
      id: "C1",
      category: "concept",
      part: "A",
      provenanceTh: "PART A \xB7 \u0E1B\u0E23\u0E32\u0E01\u0E0F\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E42\u0E1F\u0E42\u0E15\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E17\u0E23\u0E34\u0E01",
      stemTh: "\u0E1B\u0E23\u0E32\u0E01\u0E0F\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E42\u0E1F\u0E42\u0E15\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E17\u0E23\u0E34\u0E01\u0E41\u0E2A\u0E14\u0E07\u0E43\u0E2B\u0E49\u0E40\u0E2B\u0E47\u0E19\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E21\u0E35\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25\u0E02\u0E49\u0E2D\u0E43\u0E14",
      options: [
        { id: "a", textTh: "\u0E41\u0E2A\u0E07\u0E40\u0E01\u0E34\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E41\u0E25\u0E30\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1C\u0E48\u0E32\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E1A" },
        { id: "b", textTh: `\u0E41\u0E2A\u0E07\u0E16\u0E48\u0E32\u0E22\u0E42\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E43\u0E2B\u0E49\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E49\u0E2D\u0E19 (\u0E42\u0E1F\u0E15\u0E2D\u0E19) \u0E01\u0E49\u0E2D\u0E19\u0E25\u0E30 ${math("E = hf")}` },
        { id: "c", textTh: "\u0E41\u0E2A\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E32\u0E28\u0E31\u0E22\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07\u0E43\u0E19\u0E01\u0E32\u0E23\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48" },
        { id: "d", textTh: "\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E02\u0E2D\u0E07\u0E41\u0E2A\u0E07 \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E01\u0E49\u0E2D\u0E19\u0E08\u0E30\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E15\u0E32\u0E21\u0E44\u0E1B\u0E14\u0E49\u0E27\u0E22" }
      ],
      correctOptionId: "b",
      explanationTh: "\u0E41\u0E2A\u0E07\u0E1B\u0E23\u0E30\u0E01\u0E2D\u0E1A\u0E14\u0E49\u0E27\u0E22\u0E42\u0E1F\u0E15\u0E2D\u0E19 \u0E41\u0E15\u0E48\u0E25\u0E30\u0E01\u0E49\u0E2D\u0E19\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 E = hf \u0E41\u0E25\u0E30\u0E16\u0E48\u0E32\u0E22\u0E42\u0E2D\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E43\u0E2B\u0E49\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E25\u0E30 1 \u0E15\u0E31\u0E27 \u0E08\u0E36\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E04\u0E25\u0E37\u0E48\u0E19 \u0E41\u0E2A\u0E07\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E2D\u0E32\u0E28\u0E31\u0E22\u0E15\u0E31\u0E27\u0E01\u0E25\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E41\u0E2A\u0E07\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E42\u0E1F\u0E15\u0E2D\u0E19 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E42\u0E1F\u0E15\u0E2D\u0E19 (\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E15\u0E48\u0E2D\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E16\u0E35\u0E48 f)"
    }),
    choiceTemplate({
      id: "C2",
      category: "concept",
      part: "B",
      provenanceTh: "PART B \xB7 \u0E2A\u0E21\u0E21\u0E15\u0E34\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C (\u0E02\u0E49\u0E2D 1 \u0E02\u0E2D\u0E07\u0E10\u0E32\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14)",
      stemTh: `\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C ${math("\\lambda")} \u0E01\u0E31\u0E1A\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 ${math("p")} \u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07`,
      options: [
        { id: "a", textTh: `${math("\\lambda = hp")} : \u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E22\u0E32\u0E27\u0E02\u0E36\u0E49\u0E19` },
        { id: "b", textTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E44\u0E21\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 \u0E41\u0E15\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E02\u0E19\u0E32\u0E14\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19" },
        { id: "c", textTh: `${math("\\lambda = h/p")} : \u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E25\u0E07` },
        { id: "d", textTh: `${math("\\lambda = h/p")} : \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E23\u0E47\u0E27\u0E01\u0E27\u0E48\u0E32\u0E22\u0E48\u0E2D\u0E21\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E40\u0E2A\u0E21\u0E2D` }
      ],
      correctOptionId: "c",
      explanationTh: '\u0E2A\u0E21\u0E21\u0E15\u0E34\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E04\u0E37\u0E2D \u03BB = h/p \u0E08\u0E36\u0E07 \u03BB \u0E41\u0E1B\u0E23\u0E1C\u0E01\u0E1C\u0E31\u0E19\u0E01\u0E31\u0E1A p: \u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19 \u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E2A\u0E2D\u0E07\u0E0A\u0E19\u0E34\u0E14\u0E17\u0E35\u0E48\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E08\u0E30\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E0A\u0E19\u0E34\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19\u0E17\u0E35\u0E48\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E23\u0E47\u0E27\u0E02\u0E36\u0E49\u0E19\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E36\u0E07 "\u0E2A\u0E31\u0E49\u0E19\u0E25\u0E07" \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E22\u0E32\u0E27\u0E02\u0E36\u0E49\u0E19'
    }),
    choiceTemplate({
      id: "C3",
      category: "concept",
      part: "B",
      provenanceTh: "PART B \xB7 \u0E27\u0E31\u0E15\u0E16\u0E38\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 (\u0E02\u0E49\u0E2D 2 \u0E02\u0E2D\u0E07\u0E10\u0E32\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14)",
      stemTh: "\u0E43\u0E19\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19\u0E40\u0E23\u0E32\u0E44\u0E21\u0E48\u0E40\u0E04\u0E22\u0E40\u0E2B\u0E47\u0E19\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E17\u0E35\u0E48\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19 \u0E40\u0E0A\u0E48\u0E19 \u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19 \u0E02\u0E49\u0E2D\u0E43\u0E14\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14",
      options: [
        { id: "a", textTh: `\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E04\u0E48\u0E32 ${math("h")} \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E08\u0E36\u0E07\u0E40\u0E25\u0E47\u0E01\u0E21\u0E32\u0E01\u0E08\u0E19\u0E2A\u0E31\u0E07\u0E40\u0E01\u0E15\u0E2B\u0E23\u0E37\u0E2D\u0E27\u0E31\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49` },
        { id: "b", textTh: "\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E40\u0E1B\u0E47\u0E19\u0E27\u0E31\u0E15\u0E16\u0E38\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C" },
        { id: "c", textTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E22\u0E32\u0E27\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E0A\u0E48\u0E2D\u0E07\u0E17\u0E38\u0E01\u0E02\u0E19\u0E32\u0E14\u0E44\u0E1B\u0E2B\u0E21\u0E14\u0E08\u0E19\u0E21\u0E2D\u0E07\u0E44\u0E21\u0E48\u0E40\u0E2B\u0E47\u0E19" },
        { id: "d", textTh: "\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E01\u0E34\u0E14\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E01\u0E31\u0E1A\u0E41\u0E2A\u0E07\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E27\u0E31\u0E15\u0E16\u0E38\u0E17\u0E35\u0E48\u0E21\u0E35\u0E21\u0E27\u0E25\u0E44\u0E21\u0E48\u0E21\u0E35\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E04\u0E25\u0E37\u0E48\u0E19" }
      ],
      correctOptionId: "a",
      explanationTh: "\u0E27\u0E31\u0E15\u0E16\u0E38\u0E17\u0E35\u0E48\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E17\u0E38\u0E01\u0E0A\u0E19\u0E34\u0E14\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C \u03BB = h/p \u0E41\u0E15\u0E48\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E21\u0E35\u0E21\u0E27\u0E25\u0E21\u0E32\u0E01 p \u0E08\u0E36\u0E07\u0E21\u0E32\u0E01\u0E21\u0E32\u0E22\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A h \u0E17\u0E33\u0E43\u0E2B\u0E49 \u03BB \u0E40\u0E25\u0E47\u0E01\u0E21\u0E32\u0E01 (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 10\u207B\xB3\u2074 m \u0E43\u0E19\u0E02\u0E49\u0E2D 4 \u0E02\u0E2D\u0E07\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14) \u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E19\u0E32\u0E14\u0E0A\u0E48\u0E2D\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E02\u0E19\u0E32\u0E14\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E21\u0E37\u0E2D\u0E43\u0E14\u0E27\u0E31\u0E14\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E04\u0E25\u0E37\u0E48\u0E19\u0E44\u0E14\u0E49 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E44\u0E21\u0E48\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19 \u0E41\u0E25\u0E30\u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E43\u0E0A\u0E49\u0E01\u0E31\u0E1A\u0E17\u0E31\u0E49\u0E07\u0E41\u0E2A\u0E07\u0E41\u0E25\u0E30\u0E2A\u0E2A\u0E32\u0E23\u0E17\u0E38\u0E01\u0E0A\u0E19\u0E34\u0E14"
    }),
    choiceTemplate({
      id: "C4",
      category: "concept",
      part: "C",
      provenanceTh: "PART C \xB7 \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19 (\u0E02\u0E49\u0E2D 3 \u0E02\u0E2D\u0E07\u0E10\u0E32\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14)",
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E31\u0E01\u0E10\u0E32\u0E19\u0E08\u0E32\u0E01\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E27\u0E48\u0E32\u0E25\u0E33\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E44\u0E14\u0E49",
      options: [
        { id: "a", textTh: "\u0E01\u0E32\u0E23\u0E27\u0E31\u0E14\u0E1E\u0E1A\u0E27\u0E48\u0E32\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E21\u0E35\u0E21\u0E27\u0E25\u0E04\u0E07\u0E17\u0E35\u0E48" },
        { id: "b", textTh: "\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E49\u0E2D\u0E19\u0E40\u0E14\u0E35\u0E22\u0E27\u0E17\u0E35\u0E48\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E2B\u0E19\u0E36\u0E48\u0E07" },
        { id: "c", textTh: "\u0E01\u0E32\u0E23\u0E17\u0E35\u0E48\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E23\u0E47\u0E27\u0E02\u0E36\u0E49\u0E19\u0E41\u0E25\u0E49\u0E27\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E21\u0E32\u0E01\u0E02\u0E36\u0E49\u0E19" },
        { id: "d", textTh: "\u0E25\u0E33\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E25\u0E36\u0E01\u0E43\u0E2B\u0E49\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E41\u0E25\u0E30\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14 \u0E04\u0E37\u0E2D\u0E1A\u0E23\u0E34\u0E40\u0E27\u0E13\u0E17\u0E35\u0E48\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21\u0E2A\u0E39\u0E07\u0E2A\u0E25\u0E31\u0E1A\u0E01\u0E31\u0E1A\u0E15\u0E48\u0E33" }
      ],
      correctOptionId: "d",
      explanationTh: '\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14 (\u0E1A\u0E23\u0E34\u0E40\u0E27\u0E13\u0E2A\u0E27\u0E48\u0E32\u0E07\u0E2A\u0E25\u0E31\u0E1A\u0E21\u0E37\u0E14) \u0E40\u0E1B\u0E47\u0E19 "\u0E25\u0E32\u0E22\u0E40\u0E0B\u0E47\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19" \u0E14\u0E31\u0E07\u0E17\u0E35\u0E48\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25\u0E43\u0E19\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07 \u0E02\u0E2D\u0E07\u0E40\u0E14\u0E27\u0E34\u0E2A\u0E2A\u0E31\u0E19\u2013\u0E40\u0E08\u0E2D\u0E23\u0E4C\u0E40\u0E21\u0E2D\u0E23\u0E4C \u0E41\u0E25\u0E30\u0E25\u0E33\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E25\u0E36\u0E01 \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E21\u0E35\u0E21\u0E27\u0E25\u0E04\u0E07\u0E17\u0E35\u0E48 \u0E01\u0E32\u0E23\u0E16\u0E39\u0E01\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E49\u0E2D\u0E19\u0E40\u0E14\u0E35\u0E22\u0E27 \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21 \u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E41\u0E1A\u0E1A\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04'
    }),
    choiceTemplate({
      id: "C5",
      category: "concept",
      part: "C",
      provenanceTh: "PART C \xB7 \u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 (\u0E02\u0E49\u0E2D 4 \u0E02\u0E2D\u0E07\u0E10\u0E32\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14) \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E01\u0E31\u0E1A SIM02",
      stemTh: "\u0E22\u0E34\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27\u0E1C\u0E48\u0E32\u0E19\u0E2A\u0E2D\u0E07\u0E0A\u0E48\u0E2D\u0E07\u0E41\u0E04\u0E1A\u0E44\u0E1B\u0E22\u0E31\u0E07\u0E09\u0E32\u0E01\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E16\u0E39\u0E01\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E1A\u0E19\u0E09\u0E32\u0E01 \u0E41\u0E15\u0E48\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2A\u0E30\u0E2A\u0E21\u0E08\u0E38\u0E14\u0E08\u0E33\u0E19\u0E27\u0E19\u0E21\u0E32\u0E01\u0E08\u0E30\u0E40\u0E01\u0E34\u0E14\u0E23\u0E34\u0E49\u0E27\u0E2A\u0E27\u0E48\u0E32\u0E07\u0E2A\u0E25\u0E31\u0E1A\u0E21\u0E37\u0E14 \u0E02\u0E49\u0E2D\u0E2A\u0E23\u0E38\u0E1B\u0E43\u0E14\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E2A\u0E38\u0E14",
      options: [
        { id: "a", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E0A\u0E19\u0E01\u0E31\u0E19\u0E40\u0E2D\u0E07\u0E08\u0E36\u0E07\u0E40\u0E01\u0E34\u0E14\u0E23\u0E34\u0E49\u0E27 \u0E16\u0E49\u0E32\u0E22\u0E34\u0E07\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27\u0E08\u0E23\u0E34\u0E07 \u0E46 \u0E08\u0E30\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E14\u0E23\u0E34\u0E49\u0E27" },
        { id: "b", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E2A\u0E14\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E41\u0E1A\u0E1A\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 (\u0E16\u0E39\u0E01\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27) \u0E41\u0E25\u0E30\u0E41\u0E1A\u0E1A\u0E04\u0E25\u0E37\u0E48\u0E19 (\u0E40\u0E01\u0E34\u0E14\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E01\u0E32\u0E23\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2A\u0E30\u0E2A\u0E21\u0E2B\u0E25\u0E32\u0E22\u0E15\u0E31\u0E27) \u0E0B\u0E36\u0E48\u0E07\u0E40\u0E2B\u0E47\u0E19\u0E40\u0E14\u0E48\u0E19\u0E0A\u0E31\u0E14\u0E15\u0E32\u0E21\u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E2A\u0E31\u0E07\u0E40\u0E01\u0E15" },
        { id: "c", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E15\u0E31\u0E27\u0E41\u0E15\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E2B\u0E25\u0E32\u0E22\u0E2A\u0E48\u0E27\u0E19\u0E41\u0E25\u0E49\u0E27\u0E01\u0E25\u0E31\u0E1A\u0E21\u0E32\u0E23\u0E27\u0E21\u0E01\u0E31\u0E19\u0E1A\u0E19\u0E09\u0E32\u0E01" },
        { id: "d", textTh: "\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E40\u0E01\u0E34\u0E14\u0E23\u0E34\u0E49\u0E27\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14" }
      ],
      correctOptionId: "b",
      explanationTh: '\u0E08\u0E38\u0E14\u0E41\u0E15\u0E48\u0E25\u0E30\u0E08\u0E38\u0E14\u0E1A\u0E19\u0E09\u0E32\u0E01\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 (\u0E15\u0E23\u0E27\u0E08\u0E1E\u0E1A\u0E04\u0E23\u0E31\u0E49\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27 \u0E13 \u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E40\u0E14\u0E35\u0E22\u0E27) \u0E2A\u0E48\u0E27\u0E19\u0E01\u0E32\u0E23\u0E01\u0E23\u0E30\u0E08\u0E32\u0E22\u0E02\u0E2D\u0E07\u0E08\u0E38\u0E14\u0E08\u0E33\u0E19\u0E27\u0E19\u0E21\u0E32\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E44\u0E1B\u0E15\u0E32\u0E21\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E21 \u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E17\u0E23\u0E01\u0E2A\u0E2D\u0E14 \u0E08\u0E36\u0E07\u0E41\u0E2A\u0E14\u0E07\u0E2A\u0E21\u0E1A\u0E31\u0E15\u0E34\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19 \u0E01\u0E32\u0E23\u0E22\u0E34\u0E07\u0E17\u0E35\u0E25\u0E30\u0E15\u0E31\u0E27\u0E22\u0E31\u0E07\u0E40\u0E01\u0E34\u0E14\u0E23\u0E34\u0E49\u0E27\u0E44\u0E14\u0E49 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E0A\u0E19\u0E01\u0E31\u0E19\u0E40\u0E2D\u0E07 \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19 "\u0E27\u0E31\u0E15\u0E16\u0E38\u0E04\u0E27\u0E2D\u0E19\u0E15\u0E31\u0E21" \u0E0A\u0E19\u0E34\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2A\u0E25\u0E31\u0E1A\u0E23\u0E48\u0E32\u0E07\u0E2B\u0E23\u0E37\u0E2D\u0E41\u0E15\u0E01\u0E2D\u0E2D\u0E01\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E48\u0E27\u0E19 \u0E46'
    }),
    choiceTemplate({
      id: "C6",
      category: "concept",
      part: "B",
      provenanceTh: "PART B \xB7 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C (\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E32\u0E01 A-Level 68)",
      stemTh: `\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E27\u0E25 ${math("m")} \u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C ${math("K")} \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C ${math("\\lambda")} \u0E15\u0E48\u0E2D\u0E21\u0E32\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E02\u0E36\u0E49\u0E19\u0E40\u0E1B\u0E47\u0E19 ${math("3K")} \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E19\u0E35\u0E49\u0E08\u0E30\u0E40\u0E1B\u0E47\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14`,
      options: [
        { id: "a", textTh: math("3\\lambda") },
        { id: "b", textTh: math("\\sqrt{3}\\,\\lambda") },
        { id: "c", textTh: math("\\dfrac{\\lambda}{\\sqrt{3}}") },
        { id: "d", textTh: math("\\dfrac{K\\lambda}{m}") },
        { id: "e", textTh: math("\\dfrac{3K\\lambda}{m}") }
      ],
      correctOptionId: "c",
      explanationTh: `\u0E08\u0E32\u0E01 ${math("K = \\dfrac{p^2}{2m}")} \u0E44\u0E14\u0E49 ${math("p = \\sqrt{2mK}")} \u0E41\u0E25\u0E30 ${math("\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mK}}")} \u0E21\u0E27\u0E25\u0E04\u0E07\u0E40\u0E14\u0E34\u0E21 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E36\u0E07\u0E41\u0E1B\u0E23\u0E1C\u0E01\u0E1C\u0E31\u0E19\u0E01\u0E31\u0E1A\u0E23\u0E32\u0E01\u0E17\u0E35\u0E48\u0E2A\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C ${math("\\lambda \\propto \\dfrac{1}{\\sqrt{K}}")} \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E1B\u0E47\u0E19 3 \u0E40\u0E17\u0E48\u0E32 ${math("\\lambda' = \\dfrac{h}{\\sqrt{2m(3K)}} = \\dfrac{\\lambda}{\\sqrt{3}}")} \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E25\u0E07 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E22\u0E32\u0E27\u0E02\u0E36\u0E49\u0E19 \u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E1B\u0E23\u0E1C\u0E31\u0E19\u0E15\u0E23\u0E07\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C (\u0E16\u0E37\u0E2D\u0E27\u0E48\u0E32\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E0A\u0E49\u0E32\u0E01\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E21\u0E32\u0E01)`
    }),
    choiceTemplate({
      id: "C7",
      category: "concept",
      part: "B",
      provenanceTh: "PART A\u2013B \xB7 \u0E1B\u0E23\u0E32\u0E01\u0E0F\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E42\u0E1F\u0E42\u0E15\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E17\u0E23\u0E34\u0E01\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C (\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E32\u0E01 A-Level 69)",
      stemTh: `\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E09\u0E32\u0E22\u0E41\u0E2A\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19 ${math("\\lambda_0")} \u0E25\u0E07\u0E1A\u0E19\u0E42\u0E25\u0E2B\u0E30\u0E0A\u0E19\u0E34\u0E14\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E0B\u0E36\u0E48\u0E07\u0E21\u0E35\u0E04\u0E48\u0E32\u0E1F\u0E31\u0E07\u0E01\u0E4C\u0E0A\u0E31\u0E19\u0E07\u0E32\u0E19 ${math("W")} \u0E1E\u0E1A\u0E27\u0E48\u0E32\u0E40\u0E01\u0E34\u0E14\u0E42\u0E1F\u0E42\u0E15\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E2B\u0E25\u0E38\u0E14\u0E2D\u0E2D\u0E01\u0E21\u0E32\u0E08\u0E32\u0E01\u0E42\u0E25\u0E2B\u0E30\u0E19\u0E35\u0E49 \u0E08\u0E07\u0E2B\u0E32\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E42\u0E1F\u0E42\u0E15\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 (\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E35\u0E21\u0E27\u0E25 ${math("m")} \u0E41\u0E25\u0E30\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E41\u0E1A\u0E1A\u0E44\u0E21\u0E48\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E17\u0E18\u0E20\u0E32\u0E1E)`,
      options: [
        { id: "a", textTh: math("h\\sqrt{\\dfrac{\\lambda_0}{2mhc}}") },
        { id: "b", textTh: math("h\\sqrt{\\dfrac{1}{2mW}}") },
        { id: "c", textTh: math("h\\sqrt{\\dfrac{\\lambda_0}{2m(hc - \\lambda_0 W)}}") },
        { id: "d", textTh: math("h\\sqrt{\\dfrac{\\lambda_0}{2m(hc + \\lambda_0 W)}}") },
        { id: "e", textTh: math("\\lambda_0") }
      ],
      correctOptionId: "c",
      explanationTh: `\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E04\u0E37\u0E2D ${math("E = hf = \\dfrac{hc}{\\lambda_0}")} \u0E43\u0E0A\u0E49\u0E44\u0E1B\u0E2A\u0E48\u0E27\u0E19\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E1F\u0E31\u0E07\u0E01\u0E4C\u0E0A\u0E31\u0E19\u0E07\u0E32\u0E19 ${math("W")} \u0E2A\u0E48\u0E27\u0E19\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E2A\u0E39\u0E07\u0E2A\u0E38\u0E14 ${math("E_{k,\\max} = \\dfrac{hc}{\\lambda_0} - W = \\dfrac{hc - \\lambda_0 W}{\\lambda_0}")} \u0E08\u0E32\u0E01\u0E19\u0E31\u0E49\u0E19\u0E43\u0E0A\u0E49 ${math("\\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2mE_{k,\\max}}}")} \u0E44\u0E14\u0E49 ${math("\\lambda = \\dfrac{h}{\\sqrt{2m(hc - \\lambda_0 W)/\\lambda_0}} = h\\sqrt{\\dfrac{\\lambda_0}{2m(hc - \\lambda_0 W)}}")} \u0E15\u0E31\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E21\u0E35 ${math("hc + \\lambda_0 W")} \u0E1C\u0E34\u0E14\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E1A\u0E27\u0E01\u0E1F\u0E31\u0E07\u0E01\u0E4C\u0E0A\u0E31\u0E19\u0E07\u0E32\u0E19\u0E41\u0E17\u0E19\u0E01\u0E32\u0E23\u0E2B\u0E31\u0E01\u0E2D\u0E2D\u0E01 \u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E2A\u0E07 ${math("\\lambda_0")}`
    }),
    // ============================== Category 2 — calculation ==============================
    numericTemplate({
      id: "N1",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ speed: 5e7 }),
      grid: Object.freeze({ speed: [2e7, 25e6, 3e7, 35e6, 4e7, 45e6, 55e6, 6e7] }),
      check: ({ speed }) => assessNonRelativisticApproximation(speed).status !== "invalid",
      provenanceTh: ({ mode }) => mode === "standard" ? `${BOOK} \u0E02\u0E49\u0E2D 1 \xB7 PART B \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48 1` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E02\u0E49\u0E2D 1 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27`,
      unitLabel: "m",
      build: ({ speed }) => {
        const wavelength = calculateDeBroglieWavelength(PROTON_MASS, speed);
        const speedLatex = qty(speed, 3, "\\text{m/s}");
        return {
          stemTh: `\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E27\u0E25 ${math(PROTON_LATEX)} \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${math(speedLatex)} \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 (\u0E15\u0E2D\u0E1A\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E21\u0E15\u0E23)`,
          expected: wavelength,
          decimals: 3,
          solution: {
            given: [`m = ${PROTON_LATEX}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
            steps: [
              { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${H_LATEX}}{(${PROTON_LATEX})(${speedLatex})}` },
              { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: UNIT_CHECK_MOMENTUM2 }
            ],
            answerLatex: `\\lambda \\approx ${qty(wavelength, 3, "\\text{m}")}`,
            notes: [describeApproximation(assessNonRelativisticApproximation(speed))]
          }
        };
      }
    }),
    numericTemplate({
      id: "N2",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ mass: 650, speedKmH: 300 }),
      grid: Object.freeze({
        mass: [600, 620, 640, 660, 680, 700, 720, 740],
        speedKmH: [200, 220, 240, 360, 380, 400]
      }),
      check: ({ speedKmH }) => assessNonRelativisticApproximation(kilometresPerHourToMetresPerSecond(speedKmH)).status === "valid",
      provenanceTh: ({ mode }) => mode === "standard" ? `${BOOK} \u0E02\u0E49\u0E2D 2 \xB7 PART B \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48 2` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E02\u0E49\u0E2D 2 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27`,
      unitLabel: "m",
      build: ({ mass, speedKmH }) => {
        const speed = kilometresPerHourToMetresPerSecond(speedKmH);
        const wavelength = calculateDeBroglieWavelength(mass, speed);
        const massLatex = qty(mass, 3, "\\text{kg}");
        const speedLatex = qty(speed, 3, "\\text{m/s}");
        return {
          stemTh: `\u0E23\u0E16\u0E41\u0E02\u0E48\u0E07\u0E21\u0E27\u0E25 (\u0E23\u0E27\u0E21\u0E1C\u0E39\u0E49\u0E02\u0E31\u0E1A) ${mass} kg \u0E41\u0E25\u0E48\u0E19\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${speedKmH} km/h \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 (\u0E15\u0E2D\u0E1A\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E21\u0E15\u0E23)`,
          expected: wavelength,
          decimals: 3,
          solution: {
            given: [`m = ${massLatex}`, `v = ${speedKmH}\\ \\text{km/h}`, `h = ${H_LATEX}`],
            steps: [
              { labelTh: "\u0E41\u0E1B\u0E25\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E43\u0E2B\u0E49\u0E40\u0E1B\u0E47\u0E19 SI (\xF7 3.6)", latex: `v = \\dfrac{${speedKmH}\\ \\text{km/h}}{3.6} = ${speedLatex}` },
              { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${H_LATEX}}{(${massLatex})(${speedLatex})}` },
              { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: UNIT_CHECK_MOMENTUM2 }
            ],
            answerLatex: `\\lambda \\approx ${qty(wavelength, 3, "\\text{m}")}`,
            notes: [describeApproximation(assessNonRelativisticApproximation(speed))]
          }
        };
      }
    }),
    numericTemplate({
      id: "N3",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ wavelength: 26e-28, speed: 0.05 }),
      grid: Object.freeze({
        wavelength: [15e-28, 2e-27, 3e-27, 35e-28, 4e-27],
        speed: [0.03, 0.04, 0.06, 0.08, 0.1]
      }),
      // A mosquito of a few milligrams: keep the generated mass between 1 mg and 15 mg.
      check: ({ wavelength, speed }) => {
        const milligrams = calculateMassFromWavelength(wavelength, speed) * 1e6;
        return milligrams >= 1 && milligrams <= 15;
      },
      provenanceTh: ({ mode }) => mode === "standard" ? `\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21${BOOK} \u0E02\u0E49\u0E2D 3 (\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E23\u0E35\u0E22\u0E07\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E43\u0E2B\u0E21\u0E48) \xB7 \u0E43\u0E0A\u0E49 \u03BB = h/(mv) \u0E2B\u0E32\u0E21\u0E27\u0E25` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E02\u0E49\u0E2D 3 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27`,
      unitLabel: "mg",
      build: ({ wavelength, speed }) => {
        const mass = calculateMassFromWavelength(wavelength, speed);
        const wavelengthLatex = qty(wavelength, 3, "\\text{m}");
        const speedLatex = qty(speed, 3, "\\text{m/s}");
        return {
          stemTh: `\u0E22\u0E38\u0E07\u0E15\u0E31\u0E27\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E1A\u0E34\u0E19\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${math(speedLatex)} \u0E41\u0E25\u0E30\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C ${math(wavelengthLatex)} \u0E22\u0E38\u0E07\u0E15\u0E31\u0E27\u0E19\u0E35\u0E49\u0E21\u0E35\u0E21\u0E27\u0E25\u0E01\u0E35\u0E48\u0E21\u0E34\u0E25\u0E25\u0E34\u0E01\u0E23\u0E31\u0E21 (1 mg = 10\u207B\u2076 kg)`,
          expected: mass * 1e6,
          decimals: 3,
          solution: {
            given: [`\\lambda = ${wavelengthLatex}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
            steps: [
              { labelTh: "\u0E08\u0E31\u0E14\u0E2A\u0E21\u0E01\u0E32\u0E23 \u03BB = h/(mv) \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E2B\u0E32\u0E21\u0E27\u0E25", latex: "m = \\dfrac{h}{\\lambda v}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `m = \\dfrac{${H_LATEX}}{(${wavelengthLatex})(${speedLatex})} = ${qty(mass, 3, "\\text{kg}")}` },
              { labelTh: "\u0E41\u0E1B\u0E25\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E21\u0E34\u0E25\u0E25\u0E34\u0E01\u0E23\u0E31\u0E21 (1 kg = 10\u2076 mg)", latex: `m = ${qty(mass * 1e6, 3, "\\text{mg}")}` }
            ],
            answerLatex: `m \\approx ${qty(mass * 1e6, 3, "\\text{mg}")}`,
            notes: [
              { kind: "info", textTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E15\u0E16\u0E38\u0E17\u0E35\u0E48\u0E21\u0E35\u0E21\u0E27\u0E25\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E21\u0E34\u0E25\u0E25\u0E34\u0E01\u0E23\u0E31\u0E21\u0E40\u0E25\u0E47\u0E01\u0E21\u0E32\u0E01 (\u0E23\u0E30\u0E14\u0E31\u0E1A 10\u207B\xB2\u2077 m) \u0E08\u0E19\u0E27\u0E31\u0E14\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49" }
            ]
          }
        };
      }
    }),
    numericTemplate({
      id: "N4",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ mass: 0.4, speed: 10 }),
      grid: Object.freeze({
        mass: [0.1, 0.2, 0.3, 0.5, 0.6, 0.8],
        speed: [6, 9, 12, 15, 18, 25]
      }),
      check: ({ mass, speed }) => Number.isFinite(calculateDeBroglieWavelength(mass, speed)),
      provenanceTh: ({ mode }) => mode === "standard" ? `${BOOK} \u0E02\u0E49\u0E2D 4 \u0E02\u0E49\u0E2D\u0E22\u0E48\u0E2D\u0E22 \u0E01 \xB7 PART B \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48 3` : `\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01${BOOK} \u0E02\u0E49\u0E2D 4 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27`,
      unitLabel: "m",
      build: ({ mass, speed }) => {
        const wavelength = calculateDeBroglieWavelength(mass, speed);
        const massLatex = qty(mass, 2, "\\text{kg}");
        const speedLatex = qty(speed, 2, "\\text{m/s}");
        const nucleusRatio = 1e-15 / wavelength;
        return {
          stemTh: `\u0E25\u0E39\u0E01\u0E1A\u0E2D\u0E25\u0E21\u0E27\u0E25 ${mass.toFixed(2)} kg \u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${speed} m/s \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14 (\u0E15\u0E2D\u0E1A\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E21\u0E15\u0E23)`,
          expected: wavelength,
          decimals: 3,
          solution: {
            given: [`m = ${massLatex}`, `v = ${speedLatex}`, `h = ${H_LATEX}`],
            steps: [
              { labelTh: "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E2A\u0E21\u0E01\u0E32\u0E23", latex: "\\lambda = \\dfrac{h}{p} = \\dfrac{h}{mv}" },
              { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\lambda = \\dfrac{${H_LATEX}}{(${massLatex})(${speedLatex})}` },
              { labelTh: "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E19\u0E48\u0E27\u0E22", latex: UNIT_CHECK_MOMENTUM2 }
            ],
            answerLatex: `\\lambda \\approx ${qty(wavelength, 2, "\\text{m}")}`,
            notes: [
              describeApproximation(assessNonRelativisticApproximation(speed)),
              {
                kind: "info",
                textTh: `\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E02\u0E19\u0E32\u0E14\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A (\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 10\u207B\xB9\u2075 m) \u0E23\u0E32\u0E27 ${formatSignificant(nucleusRatio, 1)} \u0E40\u0E17\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E21\u0E37\u0E2D\u0E43\u0E14\u0E17\u0E35\u0E48\u0E17\u0E23\u0E32\u0E1A\u0E43\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19\u0E15\u0E23\u0E27\u0E08\u0E08\u0E31\u0E1A\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E27\u0E31\u0E15\u0E16\u0E38\u0E02\u0E19\u0E32\u0E14\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49 (\u0E02\u0E49\u0E2D\u0E22\u0E48\u0E2D\u0E22 \u0E02 \u0E02\u0E2D\u0E07\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14)`
              }
            ]
          }
        };
      }
    }),
    numericTemplate({
      id: "N5",
      category: "calculation",
      part: "C",
      standard: Object.freeze({ voltage: 54 }),
      grid: Object.freeze({ voltage: [20, 25, 30, 35, 40, 45, 65, 70, 80, 90, 100] }),
      check: ({ voltage }) => voltage >= 20 && voltage <= 100,
      provenanceTh: () => "\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E02\u0E36\u0E49\u0E19 (\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E21\u0E32\u0E08\u0E32\u0E01\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14\u0E43\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19) \xB7 PART B \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48 4",
      unitLabel: "nm",
      build: ({ voltage }) => {
        const { speed, wavelength } = acceleratedElectron(voltage);
        const voltageLatex = qty(voltage, 3, "\\text{V}");
        return {
          stemTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E23\u0E34\u0E48\u0E21\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07 \u0E41\u0E25\u0E49\u0E27\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C ${voltage} V \u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E01\u0E35\u0E48\u0E19\u0E32\u0E42\u0E19\u0E40\u0E21\u0E15\u0E23 (1 nm = 10\u207B\u2079 m)`,
          expected: wavelength * 1e9,
          decimals: 3,
          solution: {
            given: [`V = ${voltageLatex}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, "\\text{C}")}`, `h = ${H_LATEX}`],
            steps: [
              ...acceleratedElectronSteps(voltage, voltageLatex),
              { labelTh: "\u0E41\u0E1B\u0E25\u0E07\u0E2B\u0E19\u0E48\u0E27\u0E22\u0E40\u0E1B\u0E47\u0E19\u0E19\u0E32\u0E42\u0E19\u0E40\u0E21\u0E15\u0E23", latex: `\\lambda = ${qty(wavelength, 3, "\\text{m}")} = ${qty(wavelength * 1e9, 3, "\\text{nm}")}` }
            ],
            answerLatex: `\\lambda \\approx ${qty(wavelength * 1e9, 3, "\\text{nm}")}`,
            notes: [
              { kind: "info", textTh: `\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E04\u0E37\u0E2D v \u2248 ${formatSignificant(speed, 3)} m/s` },
              describeApproximation(assessNonRelativisticApproximation(speed))
            ]
          }
        };
      }
    }),
    numericTemplate({
      id: "N6",
      category: "calculation",
      part: "B",
      // λe/λH = √(mH/me) does not depend on V, so every voltage gives the same answer (Owner decision
      // 2026-12-09): random mode changes V only, and the question is exempt from the
      // "textbook answer is never accepted" rule, like A2.
      keepStandardAnswer: true,
      standard: Object.freeze({ voltage: 300 }),
      grid: Object.freeze({ voltage: [100, 150, 200, 250, 400, 500, 600, 750, 800, 1e3] }),
      check: ({ voltage }) => voltage >= 100 && voltage <= 1e3 && assessNonRelativisticApproximation(acceleratedElectron(voltage).speed).status !== "invalid",
      provenanceTh: ({ mode }) => mode === "standard" ? "PART B \xB7 \u0E01\u0E32\u0E23\u0E40\u0E23\u0E48\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C (\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E32\u0E01 A-Level)" : "PART B \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A A-Level \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ voltage }) => {
        const electron = acceleratedElectron(voltage);
        const hydrogenWavelength = calculateAcceleratedParticleWavelength(PROTON_MASS, ELEMENTARY_CHARGE, voltage);
        const hydrogenSpeed = calculateSpeedFromKineticEnergy(PROTON_MASS, ELEMENTARY_CHARGE * voltage);
        const ratio = electron.wavelength / hydrogenWavelength;
        const voltageLatex = qty(voltage, 3, "\\text{V}");
        const rootOf = (massLatex) => `\\sqrt{2(${massLatex})(${formatLatexSignificant(ELEMENTARY_CHARGE, 4)})(${formatLatexSignificant(voltage, 3)})}`;
        return {
          stemTh: `\u0E08\u0E07\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E41\u0E25\u0E30\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C\u0E44\u0E1F\u0E1F\u0E49\u0E32 ${voltage} \u0E42\u0E27\u0E25\u0E15\u0E4C \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E1A ${math(`${formatLatexSignificant(PROTON_MASS, 3)}`)} \u0E01\u0E34\u0E42\u0E25\u0E01\u0E23\u0E31\u0E21 (\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07) \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E22\u0E32\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19 ${math("(\\lambda_e / \\lambda_H)")}`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [
              `V = ${voltageLatex}`,
              `m_e = ${ELECTRON_LATEX},\\ m_H = ${PROTON_LATEX}`,
              `e = ${qty(ELEMENTARY_CHARGE, 4, "\\text{C}")},\\ h = ${H_LATEX}`
            ],
            steps: [
              {
                labelTh: "\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E21\u0E35\u0E1B\u0E23\u0E30\u0E08\u0E38\u0E02\u0E19\u0E32\u0E14 e \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22 V \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E44\u0E14\u0E49\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19",
                latex: "E_k = eV = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; \\lambda = \\dfrac{h}{p} = \\dfrac{h}{\\sqrt{2meV}}"
              },
              {
                labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19",
                latex: `\\lambda_e = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${rootOf(formatLatexSignificant(ELECTRON_MASS, 4))}} \\approx ${qty(electron.wavelength, 3, "\\text{m}")}`
              },
              {
                labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19",
                latex: `\\lambda_H = \\dfrac{${formatLatexSignificant(PLANCK_CONSTANT, 4)}}{${rootOf(formatLatexSignificant(PROTON_MASS, 3))}} \\approx ${qty(hydrogenWavelength, 3, "\\text{m}")}`
              },
              {
                labelTh: "\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A (h, e \u0E41\u0E25\u0E30 V \u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E44\u0E1B \u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E21\u0E27\u0E25)",
                latex: `\\dfrac{\\lambda_e}{\\lambda_H} = \\dfrac{h/\\sqrt{2m_e eV}}{h/\\sqrt{2m_H eV}} = \\sqrt{\\dfrac{m_H}{m_e}} = \\sqrt{\\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}}} \\approx ${formatLatexSignificant(ratio, 3)}`
              }
            ],
            answerLatex: `\\dfrac{\\lambda_e}{\\lambda_H} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [
              {
                kind: "info",
                textTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 ${formatSignificant(ratio, 3)} \u0E40\u0E17\u0E48\u0E32 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E02\u0E36\u0E49\u0E19\u0E01\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C \u0E44\u0E21\u0E48\u0E27\u0E48\u0E32\u0E40\u0E23\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E01\u0E35\u0E48\u0E42\u0E27\u0E25\u0E15\u0E4C (\u0E16\u0E49\u0E32\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19) \u0E01\u0E47\u0E44\u0E14\u0E49\u0E04\u0E48\u0E32\u0E40\u0E17\u0E48\u0E32\u0E40\u0E14\u0E34\u0E21`
              },
              (() => {
                const note = describeApproximation(assessNonRelativisticApproximation(electron.speed));
                return { ...note, textTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19: ${note.textTh}` };
              })(),
              { kind: "info", textTh: `\u0E19\u0E34\u0E27\u0E40\u0E04\u0E25\u0E35\u0E22\u0E2A\u0E44\u0E2E\u0E42\u0E14\u0E23\u0E40\u0E08\u0E19\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E0A\u0E49\u0E32\u0E01\u0E27\u0E48\u0E32\u0E21\u0E32\u0E01 (v \u2248 ${formatSignificant(hydrogenSpeed, 3)} m/s)` }
            ]
          }
        };
      }
    }),
    numericTemplate({
      id: "N7",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ massRatio: "1/2", energyRatio: 8 }),
      // m_B/m_A × E_B/E_A never equals 4 (answer ½) or comes near it: products range over
      // 1–81 but skip 3.4–4.7, so the textbook answer 0.5 is never within 6%.
      grid: Object.freeze({ massRatio: ["1/2", "1/3", "2", "3"], energyRatio: [3, 6, 16, 18, 27] }),
      check: ({ massRatio, energyRatio }) => {
        const product = MASS_RATIOS[massRatio].value * energyRatio;
        return product < 3.4 || product > 4.7;
      },
      provenanceTh: ({ mode }) => mode === "standard" ? "PART B \xB7 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E32\u0E01\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C (\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E32\u0E01 A-Level 66)" : "PART B \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A A-Level 66 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ massRatio, energyRatio }) => {
        const mass = MASS_RATIOS[massRatio];
        const ratio = calculateDeBroglieWavelengthFromKineticEnergy(REFERENCE_MASS * mass.value, REFERENCE_ENERGY * energyRatio) / calculateDeBroglieWavelengthFromKineticEnergy(REFERENCE_MASS, REFERENCE_ENERGY);
        const product = mass.value * energyRatio;
        return {
          stemTh: `\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 A \u0E41\u0E25\u0E30 B \u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E41\u0E19\u0E27\u0E15\u0E23\u0E07 \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 B ${mass.textTh}\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 A \u0E41\u0E25\u0E30\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E1B\u0E47\u0E19 ${energyRatio} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 A \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C \u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 B \u0E15\u0E48\u0E2D\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04 A ${math("(\\lambda_B / \\lambda_A)")} \u0E40\u0E1B\u0E47\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [`m_B = ${mass.latex}\\,m_A`, `E_B = ${energyRatio}\\,E_A`],
            steps: [
              {
                labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E32\u0E01\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C",
                latex: "E_k = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; p = \\sqrt{2mE_k} \\;\\Rightarrow\\; \\lambda = \\dfrac{h}{\\sqrt{2mE_k}}"
              },
              {
                labelTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 (h \u0E41\u0E25\u0E30\u0E40\u0E25\u0E02 2 \u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E44\u0E1B)",
                latex: "\\dfrac{\\lambda_B}{\\lambda_A} = \\sqrt{\\dfrac{m_A E_A}{m_B E_B}}"
              },
              {
                labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E21\u0E27\u0E25\u0E41\u0E25\u0E30\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C",
                latex: `\\dfrac{\\lambda_B}{\\lambda_A} = \\sqrt{\\dfrac{m_A E_A}{(${mass.latex}\\,m_A)(${energyRatio}\\,E_A)}} = \\sqrt{\\dfrac{1}{${formatLatexSignificant(product, 3)}}} \\approx ${formatLatexSignificant(ratio, 3)}`
              }
            ],
            answerLatex: `\\dfrac{\\lambda_B}{\\lambda_A} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [
              {
                kind: "info",
                textTh: `\u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E23\u0E39\u0E49\u0E04\u0E48\u0E32\u0E21\u0E27\u0E25\u0E2B\u0E23\u0E37\u0E2D\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E23\u0E34\u0E07 \u0E40\u0E1E\u0E23\u0E32\u0E30\u0E43\u0E0A\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E1B\u0E23\u0E1C\u0E01\u0E1C\u0E31\u0E19\u0E01\u0E31\u0E1A\u0E23\u0E32\u0E01\u0E17\u0E35\u0E48\u0E2A\u0E2D\u0E07\u0E02\u0E2D\u0E07\u0E1C\u0E25\u0E04\u0E39\u0E13\u0E21\u0E27\u0E25\u0E01\u0E31\u0E1A\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C (${math("\\lambda \\propto 1/\\sqrt{mE_k}")})`
              },
              { kind: "info", textTh: "\u0E16\u0E37\u0E2D\u0E27\u0E48\u0E32\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E31\u0E49\u0E07\u0E2A\u0E2D\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E0A\u0E49\u0E32\u0E01\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E43\u0E0A\u0E49 E_k = p\xB2/2m \u0E44\u0E14\u0E49 (\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E1A\u0E2D\u0E01\u0E0A\u0E19\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04)" }
            ]
          }
        };
      }
    }),
    numericTemplate({
      id: "N8",
      category: "calculation",
      part: "B",
      standard: Object.freeze({ speed: 3e5, referenceSpeed: 12e4 }),
      // v_ref / v ranges from 0.17 to 0.75 and never comes within 6% of the textbook answer 0.4.
      grid: Object.freeze({ speed: [2e5, 4e5, 45e4, 5e5, 6e5], referenceSpeed: [1e5, 12e4, 15e4] }),
      check: ({ speed, referenceSpeed }) => {
        const ratio = referenceSpeed / speed;
        return speed !== referenceSpeed && (ratio < 0.376 || ratio > 0.424);
      },
      provenanceTh: ({ mode }) => mode === "standard" ? "PART B \xB7 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E01\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 (\u0E41\u0E19\u0E27\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A A-Level 67)" : "PART B \xB7 \u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01\u0E41\u0E19\u0E27\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A A-Level 67 \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ speed, referenceSpeed }) => {
        const ratio = calculateDeBroglieWavelength(REFERENCE_MASS, speed) / calculateDeBroglieWavelength(REFERENCE_MASS, referenceSpeed);
        const v1 = formatLatexSignificant(speed, 2);
        const v2 = formatLatexSignificant(referenceSpeed, 2);
        return {
          stemTh: `\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${math(v1)} \u0E40\u0E21\u0E15\u0E23\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35 \u0E08\u0E30\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32 \u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${math(v2)} \u0E40\u0E21\u0E15\u0E23\u0E15\u0E48\u0E2D\u0E27\u0E34\u0E19\u0E32\u0E17\u0E35`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [`v_1 = ${v1}\\ \\text{m/s}`, `v_2 = ${v2}\\ \\text{m/s}`, "\\text{\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E21\u0E35\u0E21\u0E27\u0E25 } m_n \\text{ \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19}"],
            steps: [
              { labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C", latex: "\\lambda = \\dfrac{h}{mv}" },
              {
                labelTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 (h \u0E41\u0E25\u0E30\u0E21\u0E27\u0E25\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19\u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E44\u0E1B)",
                latex: "\\dfrac{\\lambda_1}{\\lambda_2} = \\dfrac{h/(m_n v_1)}{h/(m_n v_2)} = \\dfrac{v_2}{v_1}"
              },
              {
                labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32",
                latex: `\\dfrac{\\lambda_1}{\\lambda_2} = \\dfrac{${v2}}{${v1}} = ${formatLatexSignificant(ratio, 3)}`
              }
            ],
            answerLatex: `\\dfrac{\\lambda_1}{\\lambda_2} = ${formatLatexSignificant(ratio, 3)}`,
            notes: [
              {
                kind: "info",
                textTh: `\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E0A\u0E19\u0E34\u0E14\u0E40\u0E14\u0E35\u0E22\u0E27\u0E01\u0E31\u0E19 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E1B\u0E23\u0E1C\u0E01\u0E1C\u0E31\u0E19\u0E01\u0E31\u0E1A\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 (\u03BB \u221D 1/v) \u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E17\u0E35\u0E48\u0E40\u0E23\u0E47\u0E27\u0E01\u0E27\u0E48\u0E32\u0E08\u0E36\u0E07\u0E21\u0E35\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E01\u0E27\u0E48\u0E32 \u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E04\u0E48\u0E32\u0E21\u0E27\u0E25\u0E02\u0E2D\u0E07\u0E19\u0E34\u0E27\u0E15\u0E23\u0E2D\u0E19`
              },
              describeApproximation(assessNonRelativisticApproximation(Math.max(speed, referenceSpeed)))
            ]
          }
        };
      }
    }),
    // ============================== Category 3 — application ==============================
    numericTemplate({
      id: "A1",
      category: "application",
      part: "B",
      standard: Object.freeze({ factor: 2 }),
      grid: Object.freeze({ factor: [3, 4, 5, 6, 8, 10] }),
      check: ({ factor }) => Number.isInteger(factor) && factor >= 2,
      provenanceTh: () => "PART B \xB7 \u0E04\u0E27\u0E32\u0E21\u0E2A\u0E31\u0E21\u0E1E\u0E31\u0E19\u0E18\u0E4C \u03BB \u221D 1/p (\u0E02\u0E49\u0E2D\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E02\u0E36\u0E49\u0E19)",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ factor }) => {
        const referenceSpeed = 1e6;
        const before = calculateDeBroglieWavelength(ELECTRON_MASS, referenceSpeed);
        const after = calculateDeBroglieWavelength(ELECTRON_MASS, referenceSpeed * factor);
        const ratio = after / before;
        return {
          stemTh: `\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E0A\u0E19\u0E34\u0E14\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E14\u0E49\u0E27\u0E22\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27 ${math("v")} \u0E0B\u0E36\u0E48\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07\u0E21\u0E32\u0E01 (\u0E43\u0E0A\u0E49 ${math("p = mv")}) \u0E16\u0E49\u0E32\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E40\u0E1B\u0E47\u0E19 ${factor} \u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E34\u0E21\u0E42\u0E14\u0E22\u0E21\u0E27\u0E25\u0E40\u0E17\u0E48\u0E32\u0E40\u0E14\u0E34\u0E21 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E43\u0E2B\u0E21\u0E48\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E04\u0E48\u0E32\u0E40\u0E14\u0E34\u0E21 (\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E28\u0E29\u0E2A\u0E48\u0E27\u0E19)`,
          expected: ratio,
          decimals: 3,
          expectedText: `1/${factor} \u2248 ${formatSignificant(ratio, 3)} \u0E40\u0E17\u0E48\u0E32`,
          solution: {
            given: [`v' = ${factor}v`, "m' = m"],
            steps: [
              { labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E34\u0E21\u0E41\u0E25\u0E30\u0E43\u0E2B\u0E21\u0E48", latex: `\\lambda = \\dfrac{h}{mv}, \\qquad \\lambda' = \\dfrac{h}{m(${factor}v)}` },
              { labelTh: "\u0E2B\u0E32\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19", latex: `\\dfrac{\\lambda'}{\\lambda} = \\dfrac{h/(m\\cdot ${factor}v)}{h/(mv)} = \\dfrac{1}{${factor}}` }
            ],
            answerLatex: `\\dfrac{\\lambda'}{\\lambda} = \\dfrac{1}{${factor}} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [{ kind: "info", textTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E40\u0E1B\u0E47\u0E19 k \u0E40\u0E17\u0E48\u0E32 \u2192 \u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E40\u0E1B\u0E47\u0E19 k \u0E40\u0E17\u0E48\u0E32 \u2192 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E1B\u0E47\u0E19 1/k \u0E40\u0E17\u0E48\u0E32 (\u03BB \u221D 1/p)" }]
          }
        };
      }
    }),
    numericTemplate({
      id: "A2",
      category: "application",
      part: "B",
      keepStandardAnswer: true,
      // its two variants are different questions; the grid is the variant itself
      standard: Object.freeze({ variant: "energy" }),
      grid: Object.freeze({ variant: ["energy", "speed"] }),
      check: ({ variant }) => variant === "energy" || variant === "speed",
      provenanceTh: ({ mode }) => mode === "standard" ? "PART B \xB7 \u0E0A\u0E27\u0E19\u0E04\u0E34\u0E14 \u0E02\u0E49\u0E2D (\u0E04) \u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19" : "PART B \xB7 \u0E0A\u0E27\u0E19\u0E04\u0E34\u0E14 \u0E02\u0E49\u0E2D (\u0E01) \u0E2B\u0E23\u0E37\u0E2D (\u0E04)",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ variant }) => {
        let ratio;
        let condition;
        let steps;
        let answerNote;
        if (variant === "energy") {
          const kineticEnergy = 1e-18;
          ratio = calculateDeBroglieWavelengthFromKineticEnergy(ELECTRON_MASS, kineticEnergy) / calculateDeBroglieWavelengthFromKineticEnergy(PROTON_MASS, kineticEnergy);
          condition = "\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19";
          steps = [
            { labelTh: "\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E08\u0E32\u0E01\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C", latex: "E_k = \\dfrac{p^2}{2m} \\;\\Rightarrow\\; p = \\sqrt{2mE_k},\\quad \\lambda = \\dfrac{h}{\\sqrt{2mE_k}}" },
            { labelTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 (E_k \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E44\u0E1B)", latex: "\\dfrac{\\lambda_e}{\\lambda_p} = \\sqrt{\\dfrac{m_p}{m_e}}" },
            { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\dfrac{\\lambda_e}{\\lambda_p} = \\sqrt{\\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}}} \\approx ${formatLatexSignificant(ratio, 3)}` }
          ];
          answerNote = "\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E08\u0E25\u0E19\u0E4C\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19: \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E08\u0E36\u0E07\u0E21\u0E35\u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E36\u0E07\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19";
        } else {
          const speed = 1e6;
          ratio = calculateDeBroglieWavelength(ELECTRON_MASS, speed) / calculateDeBroglieWavelength(PROTON_MASS, speed);
          condition = "\u0E21\u0E35\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 (\u0E17\u0E31\u0E49\u0E07\u0E04\u0E39\u0E48\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E41\u0E2A\u0E07\u0E21\u0E32\u0E01)";
          steps = [
            { labelTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E15\u0E48\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04", latex: "\\lambda_e = \\dfrac{h}{m_e v},\\qquad \\lambda_p = \\dfrac{h}{m_p v}" },
            { labelTh: "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19 (v \u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19 \u0E08\u0E36\u0E07\u0E15\u0E31\u0E14\u0E01\u0E31\u0E19\u0E44\u0E1B)", latex: "\\dfrac{\\lambda_e}{\\lambda_p} = \\dfrac{m_p}{m_e}" },
            { labelTh: "\u0E41\u0E17\u0E19\u0E04\u0E48\u0E32", latex: `\\dfrac{\\lambda_e}{\\lambda_p} = \\dfrac{${formatLatexSignificant(PROTON_MASS, 3)}}{${formatLatexSignificant(ELECTRON_MASS, 4)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
          ];
          answerNote = "\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E40\u0E17\u0E48\u0E32\u0E01\u0E31\u0E19: \u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E21\u0E27\u0E25\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E42\u0E21\u0E40\u0E21\u0E19\u0E15\u0E31\u0E21\u0E19\u0E49\u0E2D\u0E22\u0E01\u0E27\u0E48\u0E32 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E08\u0E36\u0E07\u0E22\u0E32\u0E27\u0E01\u0E27\u0E48\u0E32\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19\u0E21\u0E32\u0E01";
        }
        return {
          stemTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 (${math(`m_e = ${ELECTRON_LATEX}`)}) \u0E41\u0E25\u0E30\u0E42\u0E1B\u0E23\u0E15\u0E2D\u0E19 (${math(`m_p = ${PROTON_LATEX}`)}) ${condition} \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E2A\u0E48\u0E27\u0E19\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C ${math("\\lambda_e / \\lambda_p")} \u0E21\u0E35\u0E04\u0E48\u0E32\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [`m_e = ${ELECTRON_LATEX}`, `m_p = ${PROTON_LATEX}`],
            steps,
            answerLatex: `\\dfrac{\\lambda_e}{\\lambda_p} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [{ kind: "info", textTh: answerNote }]
          }
        };
      }
    }),
    numericTemplate({
      id: "A3",
      category: "application",
      part: "C",
      standard: Object.freeze({ voltage: 54 }),
      grid: Object.freeze({ voltage: [40, 44, 48, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100] }),
      check: ({ voltage }) => {
        const { speed, wavelength } = acceleratedElectron(voltage);
        return assessNonRelativisticApproximation(speed).status === "valid" && calculateGratingMaximumAngle(1, wavelength, DAVISSON_GERMER_SETUP.rowSpacing) !== null;
      },
      provenanceTh: () => "PART C \xB7 \u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E40\u0E14\u0E27\u0E34\u0E2A\u0E2A\u0E31\u0E19\u2013\u0E40\u0E08\u0E2D\u0E23\u0E4C\u0E40\u0E21\u0E2D\u0E23\u0E4C (INFO01) \xB7 \u0E02\u0E49\u0E2D\u0E27\u0E34\u0E40\u0E04\u0E23\u0E32\u0E30\u0E2B\u0E4C\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E02\u0E36\u0E49\u0E19 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E21\u0E32\u0E08\u0E32\u0E01\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19",
      unitLabel: "\u0E2D\u0E07\u0E28\u0E32 (\xB0)",
      build: ({ voltage }) => {
        const spacing = DAVISSON_GERMER_SETUP.rowSpacing;
        const { wavelength } = acceleratedElectron(voltage);
        const angleRad = calculateGratingMaximumAngle(1, wavelength, spacing);
        const angle = radiansToDegrees(angleRad);
        const voltageLatex = qty(voltage, 3, "\\text{V}");
        const spacingLatex = qty(spacing * 1e9, 3, "\\text{nm}");
        const notes = [
          {
            kind: "info",
            textTh: "\u0E04\u0E48\u0E32 D = 0.215 nm \u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E43\u0E19\u0E2D\u0E34\u0E19\u0E42\u0E1F\u0E01\u0E23\u0E32\u0E1F\u0E34\u0E01 INFO01 (\u0E23\u0E30\u0E22\u0E30\u0E2B\u0E48\u0E32\u0E07\u0E41\u0E16\u0E27\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E1A\u0E19\u0E1C\u0E34\u0E27\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E21\u0E32\u0E08\u0E32\u0E01\u0E41\u0E1A\u0E1A\u0E1D\u0E36\u0E01\u0E2B\u0E31\u0E14\u0E43\u0E19\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19 \u0E22\u0E2D\u0E14\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48 1 \u0E40\u0E01\u0E34\u0E14\u0E44\u0E14\u0E49\u0E40\u0E21\u0E37\u0E48\u0E2D \u03BB \u2264 D \u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 (V \u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13 32.5 V \u0E02\u0E36\u0E49\u0E19\u0E44\u0E1B)"
          }
        ];
        if (voltage === 54) {
          notes.push({
            kind: "info",
            textTh: "\u0E17\u0E35\u0E48 54 V \u0E01\u0E32\u0E23\u0E17\u0E14\u0E25\u0E2D\u0E07\u0E08\u0E23\u0E34\u0E07\u0E43\u0E19\u0E1B\u0E35 \u0E04.\u0E28. 1927 \u0E1E\u0E1A\u0E22\u0E2D\u0E14\u0E43\u0E01\u0E25\u0E49 50\xB0 \u0E0B\u0E36\u0E48\u0E07\u0E43\u0E01\u0E25\u0E49\u0E40\u0E04\u0E35\u0E22\u0E07\u0E01\u0E31\u0E1A\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E14\u0E49 (\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E0A\u0E49\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E19\u0E33\u0E21\u0E32\u0E04\u0E33\u0E19\u0E27\u0E13)"
          });
        }
        return {
          stemTh: `\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C ${voltage} V \u0E41\u0E25\u0E49\u0E27\u0E15\u0E01\u0E15\u0E31\u0E49\u0E07\u0E09\u0E32\u0E01\u0E01\u0E31\u0E1A\u0E1C\u0E34\u0E27\u0E1C\u0E25\u0E36\u0E01\u0E19\u0E34\u0E01\u0E40\u0E01\u0E34\u0E25\u0E17\u0E35\u0E48\u0E21\u0E35\u0E41\u0E16\u0E27\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E2B\u0E48\u0E32\u0E07\u0E01\u0E31\u0E19 ${math("D = 0.215\\ \\text{nm}")} \u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48 1 \u0E40\u0E01\u0E34\u0E14\u0E17\u0E35\u0E48\u0E21\u0E38\u0E21 ${math("\\varphi")} (\u0E27\u0E31\u0E14\u0E08\u0E32\u0E01\u0E41\u0E19\u0E27\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E15\u0E01\u0E01\u0E23\u0E30\u0E17\u0E1A) \u0E15\u0E32\u0E21\u0E2A\u0E21\u0E01\u0E32\u0E23 ${math("D\\sin\\varphi = \\lambda")} \u0E21\u0E38\u0E21 ${math("\\varphi")} \u0E21\u0E35\u0E04\u0E48\u0E32\u0E01\u0E35\u0E48\u0E2D\u0E07\u0E28\u0E32`,
          expected: angle,
          decimals: 3,
          solution: {
            given: [`V = ${voltageLatex}`, `D = ${spacingLatex}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, "\\text{C}")},\\ h = ${H_LATEX}`],
            steps: [
              ...acceleratedElectronSteps(voltage, voltageLatex),
              { labelTh: "\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19", latex: `\\lambda = ${qty(wavelength * 1e9, 3, "\\text{nm}")}` },
              { labelTh: "\u0E22\u0E2D\u0E14\u0E2D\u0E31\u0E19\u0E14\u0E31\u0E1A\u0E17\u0E35\u0E48 1: D sin \u03C6 = \u03BB", latex: `\\sin\\varphi = \\dfrac{\\lambda}{D} = \\dfrac{${formatLatexSignificant(wavelength * 1e9, 3)}}{${formatLatexSignificant(spacing * 1e9, 3)}} = ${formatLatexSignificant(wavelength / spacing, 3)}` },
              { labelTh: "\u0E2B\u0E32\u0E21\u0E38\u0E21", latex: `\\varphi = \\sin^{-1}(${formatLatexSignificant(wavelength / spacing, 3)}) \\approx ${formatLatexSignificant(angle, 3)}^\\circ` }
            ],
            answerLatex: `\\varphi \\approx ${formatLatexSignificant(angle, 3)}^\\circ`,
            notes
          }
        };
      }
    }),
    choiceTemplate({
      id: "A4",
      category: "application",
      part: "D",
      provenanceTh: "PART D \xB7 \u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E43\u0E19\u0E0A\u0E35\u0E27\u0E34\u0E15\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 (\u0E02\u0E49\u0E2D 5 \u0E02\u0E2D\u0E07\u0E10\u0E32\u0E19\u0E04\u0E33\u0E16\u0E32\u0E21\u0E40\u0E0A\u0E34\u0E07\u0E41\u0E19\u0E27\u0E04\u0E34\u0E14)",
      stemTh: "\u0E02\u0E49\u0E2D\u0E43\u0E14\u0E01\u0E25\u0E48\u0E32\u0E27\u0E16\u0E36\u0E07\u0E40\u0E17\u0E04\u0E42\u0E19\u0E42\u0E25\u0E22\u0E35\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E2B\u0E25\u0E31\u0E01\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E2D\u0E30\u0E15\u0E2D\u0E21\u0E41\u0E25\u0E30\u0E04\u0E27\u0E2D\u0E19\u0E15\u0E31\u0E21\u0E44\u0E14\u0E49\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07",
      options: [
        { id: "a", textTh: "\u0E40\u0E17\u0E04\u0E42\u0E19\u0E42\u0E25\u0E22\u0E35\u0E04\u0E27\u0E2D\u0E19\u0E15\u0E31\u0E21\u0E17\u0E31\u0E49\u0E07 7 \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19 PART D \u0E17\u0E33\u0E07\u0E32\u0E19\u0E42\u0E14\u0E22\u0E43\u0E0A\u0E49\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E40\u0E2B\u0E21\u0E37\u0E2D\u0E19\u0E01\u0E31\u0E19\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14" },
        { id: "b", textTh: "LED \u0E40\u0E1B\u0E25\u0E48\u0E07\u0E41\u0E2A\u0E07\u0E40\u0E1E\u0E23\u0E32\u0E30\u0E25\u0E33\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E25\u0E36\u0E01\u0E02\u0E2D\u0E07\u0E2A\u0E32\u0E23\u0E01\u0E36\u0E48\u0E07\u0E15\u0E31\u0E27\u0E19\u0E33" },
        { id: "c", textTh: "\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E0A\u0E49\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 \u0E22\u0E34\u0E48\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E22\u0E34\u0E48\u0E07\u0E41\u0E22\u0E01\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E40\u0E25\u0E47\u0E01\u0E44\u0E14\u0E49" },
        { id: "d", textTh: "\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E1C\u0E25\u0E34\u0E15\u0E44\u0E1F\u0E1F\u0E49\u0E32\u0E44\u0E14\u0E49\u0E08\u0E32\u0E01\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E17\u0E38\u0E01\u0E0A\u0E19\u0E34\u0E14 \u0E44\u0E21\u0E48\u0E27\u0E48\u0E32\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E19\u0E31\u0E49\u0E19\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E40\u0E17\u0E48\u0E32\u0E43\u0E14" }
      ],
      correctOptionId: "c",
      explanationTh: "\u0E21\u0E35\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E42\u0E14\u0E22\u0E15\u0E23\u0E07 \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E08\u0E36\u0E07\u0E41\u0E22\u0E01\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E44\u0E14\u0E49\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32 \u0E40\u0E17\u0E04\u0E42\u0E19\u0E42\u0E25\u0E22\u0E35\u0E2D\u0E37\u0E48\u0E19\u0E43\u0E0A\u0E49\u0E2B\u0E25\u0E31\u0E01\u0E04\u0E27\u0E2D\u0E19\u0E15\u0E31\u0E21\u0E04\u0E19\u0E25\u0E30\u0E41\u0E1A\u0E1A LED \u0E40\u0E1B\u0E25\u0E48\u0E07\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E23\u0E27\u0E21\u0E15\u0E31\u0E27\u0E01\u0E31\u0E1A\u0E42\u0E2E\u0E25 (hf \u2248 E_g) \u0E44\u0E21\u0E48\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E1C\u0E48\u0E32\u0E19\u0E1C\u0E25\u0E36\u0E01 \u0E41\u0E25\u0E30\u0E40\u0E0B\u0E25\u0E25\u0E4C\u0E2A\u0E38\u0E23\u0E34\u0E22\u0E30\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E42\u0E1F\u0E15\u0E2D\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E40\u0E17\u0E48\u0E32\u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07\u0E1E\u0E25\u0E31\u0E07\u0E07\u0E32\u0E19 (hf \u2265 E_g)"
    }),
    numericTemplate({
      id: "A5",
      category: "application",
      part: "D",
      standard: Object.freeze({ voltage: 1e4, lightNm: 500 }),
      grid: Object.freeze({
        voltage: [2e3, 3e3, 4e3, 5e3, 6e3, 7e3, 8e3, 9e3],
        lightNm: [400, 420, 440, 450, 460, 480]
      }),
      check: ({ voltage }) => assessNonRelativisticApproximation(acceleratedElectron(voltage).speed).status !== "invalid",
      provenanceTh: ({ mode }) => mode === "standard" ? "PART D \xB7 \u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 10 kV (\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E02\u0E36\u0E49\u0E19 \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E21\u0E32\u0E08\u0E32\u0E01\u0E2B\u0E19\u0E31\u0E07\u0E2A\u0E37\u0E2D\u0E40\u0E23\u0E35\u0E22\u0E19)" : "\u0E14\u0E31\u0E14\u0E41\u0E1B\u0E25\u0E07\u0E08\u0E32\u0E01\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19 PART D (\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E1E\u0E31\u0E12\u0E19\u0E32) \u0E42\u0E14\u0E22\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02",
      unitLabel: "\u0E40\u0E17\u0E48\u0E32",
      build: ({ voltage, lightNm }) => {
        const { speed, wavelength } = acceleratedElectron(voltage);
        const lightWavelength = lightNm * 1e-9;
        const ratio = lightWavelength / wavelength;
        const voltageLatex = qty(voltage, 3, "\\text{V}");
        return {
          stemTh: `\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E43\u0E19\u0E01\u0E25\u0E49\u0E2D\u0E07\u0E08\u0E38\u0E25\u0E17\u0E23\u0E23\u0E28\u0E19\u0E4C\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E16\u0E39\u0E01\u0E40\u0E23\u0E48\u0E07\u0E08\u0E32\u0E01\u0E2B\u0E22\u0E38\u0E14\u0E19\u0E34\u0E48\u0E07\u0E14\u0E49\u0E27\u0E22\u0E04\u0E27\u0E32\u0E21\u0E15\u0E48\u0E32\u0E07\u0E28\u0E31\u0E01\u0E22\u0E4C ${voltage / 1e3} kV (${formatSignificant(voltage, 3)} V) \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E17\u0E35\u0E48\u0E15\u0E32\u0E21\u0E2D\u0E07\u0E40\u0E2B\u0E47\u0E19\u0E17\u0E35\u0E48\u0E43\u0E0A\u0E49\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E04\u0E37\u0E2D ${lightNm} nm \u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E2A\u0E07\u0E22\u0E32\u0E27\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E35\u0E48\u0E40\u0E17\u0E48\u0E32\u0E02\u0E2D\u0E07\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19`,
          expected: ratio,
          decimals: 3,
          solution: {
            given: [`V = ${voltageLatex}`, `\\lambda_{L} = ${lightNm}\\ \\text{nm}`, `m_e = ${ELECTRON_LATEX},\\ e = ${qty(ELEMENTARY_CHARGE, 4, "\\text{C}")},\\ h = ${H_LATEX}`],
            steps: [
              ...acceleratedElectronSteps(voltage, voltageLatex),
              { labelTh: "\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19", latex: `\\lambda_e = ${qty(wavelength, 3, "\\text{m}")}` },
              { labelTh: "\u0E40\u0E1B\u0E23\u0E35\u0E22\u0E1A\u0E40\u0E17\u0E35\u0E22\u0E1A\u0E01\u0E31\u0E1A\u0E41\u0E2A\u0E07 (\u03BB_L \u0E04\u0E37\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E41\u0E2A\u0E07)", latex: `\\dfrac{\\lambda_{L}}{\\lambda_e} =\\dfrac{${formatLatexSignificant(lightWavelength, 3)}}{${formatLatexSignificant(wavelength, 3)}} \\approx ${formatLatexSignificant(ratio, 3)}` }
            ],
            answerLatex: `\\dfrac{\\lambda_{L}}{\\lambda_e} \\approx ${formatLatexSignificant(ratio, 3)}`,
            notes: [
              { kind: "info", textTh: `\u0E2D\u0E31\u0E15\u0E23\u0E32\u0E40\u0E23\u0E47\u0E27\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19\u0E04\u0E37\u0E2D v \u2248 ${formatSignificant(speed, 3)} m/s` },
              describeApproximation(assessNonRelativisticApproximation(speed)),
              { kind: "info", textTh: "\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E2A\u0E31\u0E49\u0E19\u0E01\u0E27\u0E48\u0E32\u0E21\u0E32\u0E01 \u0E08\u0E36\u0E07\u0E41\u0E22\u0E01\u0E23\u0E32\u0E22\u0E25\u0E30\u0E40\u0E2D\u0E35\u0E22\u0E14\u0E17\u0E35\u0E48\u0E40\u0E25\u0E47\u0E01\u0E01\u0E27\u0E48\u0E32\u0E41\u0E2A\u0E07\u0E17\u0E35\u0E48\u0E15\u0E32\u0E21\u0E2D\u0E07\u0E40\u0E2B\u0E47\u0E19\u0E44\u0E14\u0E49" }
            ]
          }
        };
      }
    })
  ]);
  var TEMPLATE_BY_ID = new Map(TEMPLATES.map((template) => [template.id, template]));
  var STUDENT_STRIDES = Object.freeze([1, 2, 3, 5]);
  var PRACTICE_TEMPLATE_IDS = Object.freeze(TEMPLATES.map((template) => template.id));
  var STANDARD_ANSWERS = /* @__PURE__ */ new Map();
  function standardAnswerOf(template) {
    if (!STANDARD_ANSWERS.has(template.id)) {
      STANDARD_ANSWERS.set(template.id, template.build({ ...template.standard }).expected);
    }
    return STANDARD_ANSWERS.get(template.id);
  }
  function acceptsStandardAnswer(template, params) {
    if (template.keepStandardAnswer) return false;
    return isWithinRelativeTolerance(standardAnswerOf(template), template.build(params).expected, APP_CONFIG.numericAnswerTolerance);
  }
  function generateRandomParams(template, studentNumber, seed) {
    const keys = Object.keys(template.grid);
    const retries = ASSESSMENT_SETTINGS.maxGenerationRetries;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const random = createSeededRandom2(hashSeed(seed, template.id, attempt));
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
  function acceptedRangeText(expected, tolerance, unitLabel) {
    const low = formatSignificant(expected * (1 - tolerance), 3);
    const high = formatSignificant(expected * (1 + tolerance), 3);
    return `${low} \u2013 ${high} ${unitLabel}`;
  }
  function buildQuestion(templateId, { mode, studentNumber, seed } = {}) {
    const template = TEMPLATE_BY_ID.get(templateId);
    if (!template) throw new RangeError(`Unknown question template: "${templateId}"`);
    if (mode !== "standard" && mode !== "random") {
      throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
    }
    if (mode === "random") {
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
    if (template.type === "choice") {
      const options = mode === "random" ? seededShuffle(template.options, createSeededRandom2(hashSeed(seed, template.id, "options"))) : [...template.options];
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
    const params = mode === "standard" ? { ...template.standard } : generateRandomParams(template, studentNumber, seed);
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
  function buildPracticePaper(context) {
    return PRACTICE_TEMPLATE_IDS.map((id) => buildQuestion(id, context));
  }
  function buildExamPaper({ studentNumber, seed }) {
    const concept = TEMPLATES.filter((template) => template.kind === "concept").map((template) => template.id);
    const calculation = TEMPLATES.filter((template) => template.kind === "calculation").map((template) => template.id);
    const pick = (pool, label, count) => seededShuffle(pool, createSeededRandom2(hashSeed(seed, "exam", label))).slice(0, count);
    const ids = [
      ...pick(concept, "concept", ASSESSMENT_SETTINGS.examConceptQuestions),
      ...pick(calculation, "calculation", ASSESSMENT_SETTINGS.examCalculationQuestions)
    ];
    return ids.map((id) => buildQuestion(id, { mode: "random", studentNumber, seed }));
  }

  // src/application/assessment-rules.js
  var THAI_DIGIT_ZERO2 = 3664;
  function formatAttemptCode(seed) {
    return seed.toString(16).toUpperCase().padStart(8, "0");
  }
  function toAsciiDigits(text) {
    let out = "";
    for (const ch of text) {
      const code = ch.codePointAt(0);
      out += code >= THAI_DIGIT_ZERO2 && code <= THAI_DIGIT_ZERO2 + 9 ? String(code - THAI_DIGIT_ZERO2) : ch;
    }
    return out;
  }
  function validateStudentNumber(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.studentNumberRange;
    const rangeMessage = `\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E33\u0E19\u0E27\u0E19\u0E40\u0E15\u0E47\u0E21\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48 ${min} \u0E16\u0E36\u0E07 ${max}`;
    let value;
    if (typeof raw === "number") {
      value = raw;
    } else if (typeof raw === "string") {
      const text = toAsciiDigits(raw.trim());
      if (text === "") return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
      if (!/^\d{1,3}$/.test(text)) return { ok: false, messageTh: rangeMessage };
      value = Number(text);
    } else {
      return { ok: false, messageTh: `\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 (${min}\u2013${max})` };
    }
    if (!Number.isInteger(value) || value < min || value > max) {
      return { ok: false, messageTh: rangeMessage };
    }
    return { ok: true, value };
  }
  function validateFullName(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.fullNameLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M} .'-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E40\u0E04\u0E23\u0E37\u0E48\u0E2D\u0E07\u0E2B\u0E21\u0E32\u0E22\u0E2D\u0E31\u0E0D\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E40\u0E14\u0E35\u0E48\u0E22\u0E27" };
    }
    return { ok: true, value };
  }
  function validateClassroom(raw) {
    const { min, max } = ASSESSMENT_SETTINGS.classroomLength;
    if (typeof raw !== "string" || raw.trim() === "") {
      return { ok: false, messageTh: "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E23\u0E30\u0E1A\u0E38\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07 \u0E40\u0E0A\u0E48\u0E19 \u0E21.6/1" };
    }
    const value = raw.trim().replace(/\s+/gu, " ");
    if (value.length < min || value.length > max) {
      return { ok: false, messageTh: `\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E15\u0E49\u0E2D\u0E07\u0E22\u0E32\u0E27 ${min}\u2013${max} \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23` };
    }
    if (!/^[\p{L}\p{M}\p{N} ./-]+$/u.test(value)) {
      return { ok: false, messageTh: "\u0E0A\u0E31\u0E49\u0E19/\u0E2B\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49\u0E44\u0E14\u0E49\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E0A\u0E48\u0E2D\u0E07\u0E27\u0E48\u0E32\u0E07 \u0E08\u0E38\u0E14 \u0E02\u0E35\u0E14\u0E40\u0E09\u0E35\u0E22\u0E07 \u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E01\u0E25\u0E32\u0E07" };
    }
    return { ok: true, value };
  }
  function validateLearner(input = {}) {
    const name = validateFullName(input.fullName);
    const classroom = validateClassroom(input.classroom);
    const number = validateStudentNumber(input.studentNumber);
    if (name.ok && classroom.ok && number.ok) {
      return { ok: true, value: { fullName: name.value, classroom: classroom.value, studentNumber: number.value } };
    }
    const errors = {};
    if (!name.ok) errors.fullName = name.messageTh;
    if (!classroom.ok) errors.classroom = classroom.messageTh;
    if (!number.ok) errors.studentNumber = number.messageTh;
    return { ok: false, errors };
  }
  var NUMERIC_FORMAT_HELP = "\u0E1B\u0E49\u0E2D\u0E19\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \u0E40\u0E0A\u0E48\u0E19 0.167 \u0E2B\u0E23\u0E37\u0E2D 7.94e-15 \u0E2B\u0E23\u0E37\u0E2D 7.94\xD710^-15 (\u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E44\u0E21\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E2A\u0E48\u0E2B\u0E19\u0E48\u0E27\u0E22)";
  function gradeAnswer(question, rawAnswer) {
    if (typeof rawAnswer !== "string" || rawAnswer.trim() === "") {
      return { status: "blank", isCorrect: false, messageTh: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" };
    }
    if (rawAnswer.length > ASSESSMENT_SETTINGS.maxAnswerLength) {
      return { status: "invalid", isCorrect: false, messageTh: "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E22\u0E32\u0E27\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B" };
    }
    if (question.type === "choice") {
      const known = question.options.some((option) => option.id === rawAnswer);
      if (!known) return { status: "invalid", isCorrect: false, messageTh: "\u0E15\u0E31\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" };
      const isCorrect2 = rawAnswer === question.correctOptionId;
      return { status: isCorrect2 ? "correct" : "incorrect", isCorrect: isCorrect2 };
    }
    const parsed = parseNumericAnswer(rawAnswer);
    if (!parsed.ok) {
      return {
        status: "invalid",
        isCorrect: false,
        messageTh: parsed.reason === "range" ? "\u0E04\u0E48\u0E32\u0E19\u0E35\u0E49\u0E43\u0E2B\u0E0D\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E25\u0E47\u0E01\u0E40\u0E01\u0E34\u0E19\u0E44\u0E1B \u0E2B\u0E23\u0E37\u0E2D\u0E2B\u0E32\u0E23\u0E14\u0E49\u0E27\u0E22\u0E28\u0E39\u0E19\u0E22\u0E4C" : NUMERIC_FORMAT_HELP
      };
    }
    const isCorrect = isWithinRelativeTolerance(parsed.value, question.expected, question.tolerance);
    return { status: isCorrect ? "correct" : "incorrect", isCorrect, value: parsed.value };
  }
  function scorePaper(questions, answers) {
    const perQuestion = APP_CONFIG.exam.scorePerQuestion;
    const items = questions.map((question) => {
      const graded = gradeAnswer(question, answers[question.id]);
      return {
        questionId: question.id,
        status: graded.status,
        isCorrect: graded.isCorrect,
        score: graded.isCorrect ? perQuestion : 0,
        maxScore: perQuestion
      };
    });
    const score = items.reduce((sum, item) => sum + item.score, 0);
    const maxScore = items.length * perQuestion;
    return {
      items,
      score,
      maxScore,
      correctCount: items.filter((item) => item.isCorrect).length,
      percent: maxScore === 0 ? 0 : score / maxScore * 100,
      passed: score >= APP_CONFIG.exam.passingScore
    };
  }

  // src/application/practice-session.js
  var PracticeSession = class {
    /**
     * @param {{ mode?: 'standard'|'random', studentNumber?: unknown, seed?: number }} [options]
     *   Random mode needs a valid student number (1–40) and an integer seed.
     * @throws {RangeError|TypeError} For an unknown mode, a bad student number or a missing seed.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    constructor({ mode = "standard", studentNumber, seed } = {}) {
      if (mode !== "standard" && mode !== "random") {
        throw new RangeError(`mode must be "standard" or "random" (received: ${String(mode)})`);
      }
      this.mode = mode;
      this.studentNumber = null;
      this.seed = null;
      if (mode === "random") {
        const checked = validateStudentNumber(studentNumber);
        if (!checked.ok) throw new RangeError(checked.messageTh);
        if (!Number.isInteger(seed)) throw new TypeError("seed must be an integer in random mode");
        this.studentNumber = checked.value;
        this.seed = seed;
      }
      this.questions = Object.freeze(
        buildPracticePaper(mode === "random" ? { mode, studentNumber: this.studentNumber, seed } : { mode })
      );
      this.results = /* @__PURE__ */ new Map();
    }
    /**
     * @param {string} questionId
     * @returns {Readonly<object>}
     * @throws {RangeError} For an unknown id.
     */
    getQuestion(questionId) {
      const question = this.questions.find((item) => item.id === questionId);
      if (!question) throw new RangeError(`Unknown question: "${questionId}"`);
      return question;
    }
    /**
     * Check an answer. A blank or unreadable answer is returned as such and is NOT recorded, so a typo
     * never counts as a wrong attempt.
     * @param {string} questionId
     * @param {string} rawAnswer
     * @returns {ReturnType<typeof gradeAnswer>}
     */
    check(questionId, rawAnswer) {
      const question = this.getQuestion(questionId);
      const graded = gradeAnswer(question, rawAnswer);
      if (graded.status === "correct" || graded.status === "incorrect") {
        this.results.set(questionId, { status: graded.status, answer: rawAnswer });
      }
      return graded;
    }
    /** Forget the result of one question so it can be answered again (the numbers stay the same). */
    retry(questionId) {
      this.getQuestion(questionId);
      this.results.delete(questionId);
    }
    /**
     * @param {string} questionId
     * @returns {{ status: QuestionStatus, answer: string }}
     */
    getState(questionId) {
      this.getQuestion(questionId);
      const result = this.results.get(questionId);
      return result ? { status: result.status, answer: result.answer } : { status: "unanswered", answer: "" };
    }
    /**
     * @returns {{ total: number, answered: number, correct: number,
     *             categories: { id: string, shortTh: string, titleTh: string, total: number, answered: number, correct: number }[] }}
     */
    getProgress() {
      const categories = QUESTION_CATEGORIES.map((category) => {
        const members = this.questions.filter((question) => question.category === category.id);
        const answered = members.filter((question) => this.results.has(question.id)).length;
        const correct = members.filter((question) => this.results.get(question.id)?.status === "correct").length;
        return { ...category, total: members.length, answered, correct };
      });
      return {
        total: this.questions.length,
        answered: categories.reduce((sum, item) => sum + item.answered, 0),
        correct: categories.reduce((sum, item) => sum + item.correct, 0),
        categories
      };
    }
  };

  // src/adapters/ui/assessment-view.js
  var OPTION_LETTERS = Object.freeze(["\u0E01", "\u0E02", "\u0E04", "\u0E07", "\u0E08"]);
  var NOTE_STYLES3 = Object.freeze({
    info: { box: "bg-sky-50 border-sky-200 text-sky-900", icon: "fa-solid fa-circle-info text-sky-600" },
    warning: { box: "bg-amber-50 border-amber-300 text-amber-900", icon: "fa-solid fa-triangle-exclamation text-amber-600" }
  });
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  function icon(classes) {
    const node = el2("i", classes);
    node.setAttribute("aria-hidden", "true");
    return node;
  }
  function createAttemptSeed() {
    const cryptoApi = globalThis.crypto;
    if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
      return cryptoApi.getRandomValues(new Uint32Array(1))[0];
    }
    return Math.floor(Math.random() * 4294967296) >>> 0;
  }
  function renderMath(container) {
    KaTeXAdapter.renderAllMath(container);
  }
  function categoryLabel(question) {
    const category = QUESTION_CATEGORIES.find((item) => item.id === question.category);
    return category ? category.shortTh : question.category;
  }
  function createQuestionForm(question, { idPrefix, number, value = "", disabled = false, onChange, onEnter }) {
    const root = el2("div", "space-y-3");
    const heading = el2("h4", "text-base md:text-lg font-bold text-slate-900 focus:outline-none", `\u0E02\u0E49\u0E2D ${number}`);
    heading.id = `${idPrefix}-heading`;
    heading.tabIndex = -1;
    const chips = el2("div", "flex flex-wrap items-center gap-1.5");
    chips.append(
      el2("span", "text-[11px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300 rounded-full px-2 py-0.5", categoryLabel(question)),
      el2("span", "text-[11px] font-bold bg-cyan-100 text-cyan-900 border border-cyan-300 rounded-full px-2 py-0.5", PART_LABELS[question.part]),
      el2(
        "span",
        "text-[11px] font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded-full px-2 py-0.5",
        question.type === "choice" ? "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A" : "\u0E04\u0E33\u0E19\u0E27\u0E13"
      )
    );
    const headRow = el2("div", "flex flex-wrap items-center justify-between gap-2");
    headRow.append(heading, chips);
    const provenance = el2("p", "text-[11px] text-slate-600 leading-relaxed", `\u0E17\u0E35\u0E48\u0E21\u0E32: ${question.provenanceTh}`);
    const stem = el2("p", "text-sm md:text-base text-slate-900 leading-relaxed", question.stemTh);
    stem.id = `${idPrefix}-stem`;
    root.append(headRow, provenance, stem);
    const error = el2("p", "hidden text-xs font-bold text-red-700 flex items-start gap-1");
    error.id = `${idPrefix}-error`;
    error.setAttribute("role", "alert");
    let getValue;
    let setValue;
    let setDisabled;
    let focus;
    if (question.type === "choice") {
      const fieldset = el2("fieldset", "space-y-2");
      fieldset.setAttribute("aria-describedby", stem.id);
      fieldset.append(el2("legend", "sr-only", `\u0E02\u0E49\u0E2D ${number} \u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E40\u0E1E\u0E35\u0E22\u0E07\u0E02\u0E49\u0E2D\u0E40\u0E14\u0E35\u0E22\u0E27`));
      const radios = [];
      question.options.forEach((option, index) => {
        const label = el2(
          "label",
          "flex items-start gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2.5 min-h-[44px] cursor-pointer hover:bg-slate-50 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:disabled]:cursor-default"
        );
        const radio = el2("input", "mt-1 h-5 w-5 shrink-0 accent-blue-600");
        radio.type = "radio";
        radio.name = `${idPrefix}-choice`;
        radio.value = option.id;
        radio.id = `${idPrefix}-option-${option.id}`;
        radio.addEventListener("change", () => {
          error.classList.add("hidden");
          if (onChange) onChange(option.id);
        });
        radios.push(radio);
        label.append(
          radio,
          el2("span", "font-bold text-slate-700 shrink-0", `${OPTION_LETTERS[index]}.`),
          el2("span", "text-sm md:text-base text-slate-900 leading-relaxed min-w-0", option.textTh)
        );
        fieldset.append(label);
      });
      root.append(fieldset);
      getValue = () => radios.find((radio) => radio.checked)?.value ?? "";
      setValue = (next) => radios.forEach((radio) => {
        radio.checked = radio.value === next;
      });
      setDisabled = (state) => radios.forEach((radio) => {
        radio.disabled = state;
      });
      focus = () => (radios.find((radio) => radio.checked) ?? radios[0]).focus();
    } else {
      const field = el2("div", "space-y-1.5");
      const label = el2("label", "text-sm font-bold text-slate-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13");
      label.htmlFor = `${idPrefix}-answer`;
      const row = el2("div", "flex items-center gap-2 flex-wrap");
      const input = el2(
        "input",
        "w-full max-w-xs rounded-lg border-2 border-slate-300 bg-white px-3 py-2 min-h-[44px] font-mono text-base text-slate-900 focus:border-blue-600 disabled:bg-slate-100"
      );
      input.type = "text";
      input.id = `${idPrefix}-answer`;
      input.inputMode = "decimal";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("autocapitalize", "off");
      input.maxLength = ASSESSMENT_SETTINGS.maxAnswerLength;
      input.setAttribute("aria-describedby", `${idPrefix}-hint ${error.id}`);
      input.addEventListener("input", () => {
        error.classList.add("hidden");
        if (onChange) onChange(input.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && onEnter) {
          event.preventDefault();
          onEnter();
        }
      });
      const unit = el2("span", "font-mono font-bold text-slate-800", question.unitLabel);
      unit.id = `${idPrefix}-unit`;
      row.append(input, unit);
      const hint = el2(
        "p",
        "text-xs text-slate-600 leading-relaxed",
        `\u0E15\u0E2D\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E43\u0E19\u0E2B\u0E19\u0E48\u0E27\u0E22 ${question.unitLabel} \u0E43\u0E0A\u0E49\u0E08\u0E38\u0E14\u0E40\u0E1B\u0E47\u0E19\u0E08\u0E38\u0E14\u0E17\u0E28\u0E19\u0E34\u0E22\u0E21 \u0E40\u0E0A\u0E48\u0E19 0.167 \u0E2B\u0E23\u0E37\u0E2D 7.94e-15 \u0E2B\u0E23\u0E37\u0E2D 7.94\xD710^-15 (\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A\u0E04\u0E27\u0E32\u0E21\u0E04\u0E25\u0E32\u0E14\u0E40\u0E04\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 \xB1${Math.round(question.tolerance * 100)}% \u0E08\u0E32\u0E01\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E04\u0E33\u0E19\u0E27\u0E13\u0E44\u0E14\u0E49)`
      );
      hint.id = `${idPrefix}-hint`;
      field.append(label, row, hint);
      root.append(field);
      getValue = () => input.value;
      setValue = (next) => {
        input.value = next;
      };
      setDisabled = (state) => {
        input.disabled = state;
      };
      focus = () => input.focus();
    }
    root.append(error);
    setValue(value);
    setDisabled(disabled);
    const showError = (message) => {
      error.replaceChildren(icon("fa-solid fa-circle-exclamation mt-0.5"), el2("span", "", message));
      error.classList.remove("hidden");
    };
    const clearError = () => error.classList.add("hidden");
    return { root, heading, getValue, setValue, setDisabled, showError, clearError, focus };
  }
  function noteBox(note) {
    const style = NOTE_STYLES3[note.kind] ?? NOTE_STYLES3.info;
    const box = el2("div", `flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${style.box}`);
    box.append(icon(`${style.icon} mt-0.5`), el2("span", "", note.textTh));
    return box;
  }
  function createSolution(question) {
    const box = el2("div", "space-y-3");
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      const correct = question.options[position];
      const answer2 = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
      answer2.append(
        el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"),
        el2("div", "text-sm text-emerald-950", `${OPTION_LETTERS[position]}. ${correct.textTh}`)
      );
      const why = el2("div", "rounded-xl bg-slate-50 border border-slate-200 px-4 py-2");
      why.append(el2("div", "text-xs font-bold text-slate-600", "\u0E40\u0E2B\u0E15\u0E38\u0E1C\u0E25"), el2("p", "text-sm text-slate-900 leading-relaxed", question.explanationTh));
      box.append(answer2, why);
      return box;
    }
    const { solution } = question;
    const given = el2("ul", "flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-800");
    solution.given.forEach((latex) => given.append(el2("li", "", `\\(${latex}\\)`)));
    const givenBlock = el2("div", "space-y-1");
    givenBlock.append(el2("div", "text-xs font-bold text-slate-500 uppercase tracking-wide", "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E43\u0E2B\u0E49"), given);
    const steps = el2("ol", "space-y-2");
    solution.steps.forEach((step, index) => {
      const item = el2("li", "rounded-xl bg-slate-50 border border-slate-200 px-3 py-2");
      item.append(
        el2("div", "text-xs font-bold text-slate-600", `${index + 1}. ${step.labelTh}`),
        el2("div", "text-sm text-slate-900 overflow-x-auto", `\\[${step.latex}\\]`)
      );
      steps.append(item);
    });
    const answer = el2("div", "rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2");
    answer.append(
      el2("div", "text-xs font-bold text-emerald-800", "\u0E04\u0E33\u0E15\u0E2D\u0E1A"),
      el2("div", "text-sm text-emerald-950 overflow-x-auto", `\\[${solution.answerLatex}\\]`),
      el2("div", "text-xs text-emerald-900", `\u0E04\u0E48\u0E32\u0E17\u0E35\u0E48\u0E22\u0E2D\u0E21\u0E23\u0E31\u0E1A (\xB1${Math.round(question.tolerance * 100)}%): ${question.acceptedRangeText}`)
    );
    box.append(givenBlock, steps, answer, ...solution.notes.map(noteBox));
    return box;
  }
  function correctAnswerText(question) {
    if (question.type === "choice") {
      const position = question.options.findIndex((option) => option.id === question.correctOptionId);
      return `${OPTION_LETTERS[position]}.`;
    }
    return question.expectedText;
  }

  // src/adapters/ui/practice-ui.js
  var CHIP_BASE = "relative min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var CHIP_STATE = Object.freeze({
    unanswered: "bg-white border-slate-300 text-slate-800 hover:bg-slate-50",
    correct: "bg-emerald-100 border-emerald-600 text-emerald-950",
    incorrect: "bg-rose-100 border-rose-600 text-rose-950"
  });
  var CHIP_CURRENT = "ring-2 ring-offset-2 ring-blue-600";
  var STATUS_TEXT = Object.freeze({ unanswered: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A", correct: "\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01", incorrect: "\u0E15\u0E2D\u0E1A\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01" });
  var BUTTON_PRIMARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 border border-blue-700 cursor-pointer flex items-center justify-center gap-1.5";
  var BUTTON_SECONDARY = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  var PracticeUIAdapter = class {
    /**
     * Wire PRA01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getSession: () => PracticeSession | null } | null} null when `#practice-setup` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-practice");
      const setup = host?.querySelector("#practice-setup");
      if (!host || !setup) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`PracticeUIAdapter: missing ${selector}`);
        return node;
      };
      const workspace = q("#practice-workspace");
      const modeRadios = [...host.querySelectorAll('input[name="practice-mode"]')];
      const numberField = q("#practice-number-field");
      const numberInput = q("#practice-number");
      const numberError = q("#practice-number-error");
      const startButton = q("#practice-start");
      const scoreText = q("#practice-score");
      const modeLabel = q("#practice-mode-label");
      const newSetButton = q("#practice-new-set");
      const changeButton = q("#practice-change");
      const navigator = q("#practice-navigator");
      const panel = q("#practice-question");
      const liveStatus = q("#practice-status");
      let session = null;
      let index = 0;
      let form = null;
      const selectedMode = () => modeRadios.find((radio) => radio.checked)?.value ?? "standard";
      const syncModeFields = () => {
        numberField.classList.toggle("hidden", selectedMode() !== "random");
        numberError.classList.add("hidden");
      };
      modeRadios.forEach((radio) => radio.addEventListener("change", syncModeFields));
      numberInput.addEventListener("input", () => numberError.classList.add("hidden"));
      numberInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          start();
        }
      });
      syncModeFields();
      function announce(message) {
        liveStatus.textContent = message;
      }
      function updateSummary() {
        const progress = session.getProgress();
        scoreText.textContent = `\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D (\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${progress.answered} \u0E02\u0E49\u0E2D)`;
        const base = session.mode === "random" ? `\u0E42\u0E2B\u0E21\u0E14\u0E2A\u0E38\u0E48\u0E21\u0E15\u0E31\u0E27\u0E40\u0E25\u0E02 \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${session.studentNumber} \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E0A\u0E38\u0E14 ${formatAttemptCode(session.seed)}` : "\u0E42\u0E2B\u0E21\u0E14\u0E21\u0E32\u0E15\u0E23\u0E10\u0E32\u0E19 \xB7 \u0E15\u0E31\u0E27\u0E40\u0E25\u0E02\u0E15\u0E32\u0E21\u0E15\u0E33\u0E23\u0E32\u0E41\u0E25\u0E30\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E43\u0E19\u0E1A\u0E17\u0E40\u0E23\u0E35\u0E22\u0E19";
        modeLabel.textContent = base;
        newSetButton.classList.toggle("hidden", session.mode !== "random");
      }
      function renderNavigator() {
        const progress = session.getProgress();
        const groups = QUESTION_CATEGORIES.map((category) => {
          const info = progress.categories.find((item) => item.id === category.id);
          const group = el2("div", "space-y-1.5");
          group.setAttribute("role", "group");
          group.setAttribute("aria-label", category.titleTh);
          group.append(
            el2("div", "text-xs font-bold text-slate-700", `${category.titleTh} (\u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${info.correct}/${info.total})`)
          );
          const chips = el2("div", "flex flex-wrap gap-2");
          session.questions.forEach((question, position) => {
            if (question.category !== category.id) return;
            const state = session.getState(question.id).status;
            const chip = el2("button", `${CHIP_BASE} ${CHIP_STATE[state]} ${position === index ? CHIP_CURRENT : ""}`);
            chip.type = "button";
            chip.dataset.questionId = question.id;
            chip.dataset.state = state;
            chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${STATUS_TEXT[state]}`);
            if (position === index) chip.setAttribute("aria-current", "step");
            chip.append(el2("span", "", String(position + 1)));
            if (state !== "unanswered") {
              chip.append(icon(state === "correct" ? "fa-solid fa-check text-xs" : "fa-solid fa-xmark text-xs"));
            }
            chip.addEventListener("click", () => goTo(position));
            chips.append(chip);
          });
          group.append(chips);
          return group;
        });
        navigator.replaceChildren(...groups);
      }
      function feedbackNode(question, graded, answer) {
        const correct = graded.status === "correct";
        const box = el2(
          "div",
          `space-y-3 rounded-2xl border-2 p-4 ${correct ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        box.dataset.feedback = graded.status;
        if (question.type === "numeric") box.dataset.expected = String(question.expected);
        box.tabIndex = -1;
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", `\u0E1C\u0E25\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E02\u0E49\u0E2D ${index + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`);
        const title = el2("div", `flex items-center gap-2 text-base font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
        title.append(
          icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07")
        );
        box.append(title);
        if (question.type === "numeric") {
          box.append(
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${answer} ${question.unitLabel}`),
            el2("p", "text-sm text-slate-900", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${correctAnswerText(question)}`)
          );
        }
        const details = el2("details", "rounded-xl bg-white border border-slate-200 p-3");
        details.open = true;
        const body = el2("div", "mt-3");
        body.append(createSolution(question));
        details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
        box.append(details);
        return box;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = session.questions[index];
        const state = session.getState(question.id);
        const answered = state.status !== "unanswered";
        const feedbackHost = el2("div", "space-y-3");
        form = createQuestionForm(question, {
          idPrefix: "practice-q",
          number: index + 1,
          value: state.answer,
          disabled: answered,
          onEnter: () => check()
        });
        const checkButton = el2("button", BUTTON_PRIMARY);
        checkButton.type = "button";
        checkButton.id = "practice-check";
        checkButton.append(icon("fa-solid fa-circle-check"), el2("span", "", "\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A"));
        checkButton.addEventListener("click", () => check());
        checkButton.classList.toggle("hidden", answered);
        const retryButton = el2("button", BUTTON_SECONDARY);
        retryButton.type = "button";
        retryButton.id = "practice-retry";
        retryButton.append(icon("fa-solid fa-rotate-left"), el2("span", "", "\u0E25\u0E2D\u0E07\u0E15\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48"));
        retryButton.addEventListener("click", () => {
          session.retry(question.id);
          refresh({ focusForm: true });
        });
        retryButton.classList.toggle("hidden", !answered);
        const prev = el2("button", BUTTON_SECONDARY);
        prev.type = "button";
        prev.id = "practice-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY);
        next.type = "button";
        next.id = "practice-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === session.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(checkButton, retryButton, prev, next);
        if (answered) {
          feedbackHost.append(feedbackNode(question, { status: state.status }, state.answer));
        }
        panel.replaceChildren(form.root, actions, feedbackHost);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refresh({ focusForm = false, focusHeading = false } = {}) {
        updateSummary();
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        if (focusForm) form.focus();
      }
      function goTo(position) {
        if (position < 0 || position >= session.questions.length) return;
        index = position;
        refresh({ focusHeading: true });
      }
      function check() {
        const question = session.questions[index];
        if (session.getState(question.id).status !== "unanswered") return;
        const graded = session.check(question.id, form.getValue());
        if (graded.status === "blank") {
          form.showError(question.type === "choice" ? "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08" : "\u0E01\u0E23\u0E38\u0E13\u0E32\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E01\u0E48\u0E2D\u0E19\u0E15\u0E23\u0E27\u0E08");
          return;
        }
        if (graded.status === "invalid") {
          form.showError(graded.messageTh);
          return;
        }
        refresh();
        const progress = session.getProgress();
        announce(`\u0E02\u0E49\u0E2D ${index + 1} ${STATUS_TEXT[graded.status]} \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01\u0E2A\u0E30\u0E2A\u0E21 ${progress.correct} \u0E08\u0E32\u0E01 ${progress.total} \u0E02\u0E49\u0E2D`);
        panel.querySelector("[data-feedback]")?.focus();
      }
      function begin(options) {
        try {
          session = new PracticeSession(options);
        } catch (err) {
          console.error("[PracticeUIAdapter]", err);
          numberError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07";
          numberError.classList.remove("hidden");
          return;
        }
        index = 0;
        setup.classList.add("hidden");
        workspace.classList.remove("hidden");
        refresh({ focusHeading: true });
        announce(`\u0E40\u0E23\u0E34\u0E48\u0E21\u0E0A\u0E38\u0E14\u0E42\u0E08\u0E17\u0E22\u0E4C ${session.questions.length} \u0E02\u0E49\u0E2D`);
      }
      function start() {
        const mode = selectedMode();
        if (mode === "random") {
          const checked = validateStudentNumber(numberInput.value);
          if (!checked.ok) {
            numberError.textContent = checked.messageTh;
            numberError.classList.remove("hidden");
            numberInput.focus();
            return;
          }
          begin({ mode, studentNumber: checked.value, seed: createAttemptSeed() });
        } else {
          begin({ mode });
        }
      }
      startButton.addEventListener("click", start);
      newSetButton.addEventListener("click", () => {
        begin({ mode: "random", studentNumber: session.studentNumber, seed: createAttemptSeed() });
      });
      changeButton.addEventListener("click", () => {
        workspace.classList.add("hidden");
        setup.classList.remove("hidden");
        announce("\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E42\u0E2B\u0E21\u0E14");
        (selectedMode() === "random" ? numberInput : startButton).focus();
      });
      return { getSession: () => session };
    }
  };

  // src/adapters/storage/local-storage.js
  var LocalStorageAdapter = class {
    /**
     * Stores the result record exactly as given. Nothing is added: the record carries its own times
     * (startedAt / submittedAt) and assessment-session.schema.json allows no extra properties.
     */
    static saveExamResult(result) {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        localStorage.setItem(key, JSON.stringify(result));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam result:", err);
        return false;
      }
    }
    static loadExamResult() {
      try {
        const key = APP_CONFIG.storageKeys.examResult;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam result:", err);
        return null;
      }
    }
    static clearExamResult() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examResult);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam result:", err);
        return false;
      }
    }
    static saveExamSession(sessionData) {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        localStorage.setItem(key, JSON.stringify(sessionData));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save exam session:", err);
        return false;
      }
    }
    static loadExamSession() {
      try {
        const key = APP_CONFIG.storageKeys.examSession;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load exam session:", err);
        return null;
      }
    }
    static clearExamSession() {
      try {
        localStorage.removeItem(APP_CONFIG.storageKeys.examSession);
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to clear exam session:", err);
        return false;
      }
    }
    static saveUserPreferences(prefs) {
      try {
        localStorage.setItem(APP_CONFIG.storageKeys.userPreferences, JSON.stringify(prefs));
        return true;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to save user preferences:", err);
        return false;
      }
    }
    static loadUserPreferences() {
      try {
        const item = localStorage.getItem(APP_CONFIG.storageKeys.userPreferences);
        return item ? JSON.parse(item) : null;
      } catch (err) {
        console.warn("[LocalStorageAdapter] Failed to load user preferences:", err);
        return null;
      }
    }
  };

  // src/application/timed-assessment.js
  var EXAM = APP_CONFIG.exam;
  var SECONDS = 1e3;
  var SESSION_VERSION = 1;
  var MAX_DATE_MS = 864e13;
  var EXAM_RULES = Object.freeze({
    id: "EXAM01",
    titleTh: "\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32 (Practice Exam)",
    subtitleTh: "\u0E1A\u0E17\u0E17\u0E35\u0E48 19.3 \u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04",
    gradeTh: "\u0E21.6",
    unitTh: "19.3",
    topicTh: "\u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04",
    contentScopeTh: Object.freeze([
      "\u0E2A\u0E21\u0E21\u0E15\u0E34\u0E10\u0E32\u0E19\u0E02\u0E2D\u0E07\u0E40\u0E14\u0E2D\u0E1A\u0E23\u0E2D\u0E22\u0E25\u0E4C \u03BB = h/p",
      "\u0E01\u0E32\u0E23\u0E04\u0E33\u0E19\u0E27\u0E13\u0E04\u0E27\u0E32\u0E21\u0E22\u0E32\u0E27\u0E04\u0E25\u0E37\u0E48\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04\u0E41\u0E25\u0E30\u0E27\u0E31\u0E15\u0E16\u0E38",
      "\u0E01\u0E32\u0E23\u0E40\u0E25\u0E35\u0E49\u0E22\u0E27\u0E40\u0E1A\u0E19\u0E02\u0E2D\u0E07\u0E2D\u0E34\u0E40\u0E25\u0E47\u0E01\u0E15\u0E23\u0E2D\u0E19 (Davisson\u2013Germer)",
      "\u0E17\u0E27\u0E34\u0E20\u0E32\u0E27\u0E30\u0E02\u0E2D\u0E07\u0E04\u0E25\u0E37\u0E48\u0E19\u0E41\u0E25\u0E30\u0E2D\u0E19\u0E38\u0E20\u0E32\u0E04",
      "\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E22\u0E38\u0E01\u0E15\u0E4C\u0E1F\u0E34\u0E2A\u0E34\u0E01\u0E2A\u0E4C\u0E04\u0E27\u0E2D\u0E19\u0E15\u0E31\u0E21"
    ]),
    questionCount: EXAM.totalQuestions,
    pointsPerQuestion: EXAM.scorePerQuestion,
    totalScore: EXAM.maxScore,
    passingScore: EXAM.passingScore,
    passingPercent: EXAM.passingScore / EXAM.maxScore * 100,
    durationMinutes: EXAM.durationMinutes,
    timeLimitSeconds: EXAM.durationMinutes * 60,
    conceptQuestions: ASSESSMENT_SETTINGS.examConceptQuestions,
    calculationQuestions: ASSESSMENT_SETTINGS.examCalculationQuestions,
    conceptPercent: ASSESSMENT_SETTINGS.examConceptQuestions / EXAM.totalQuestions * 100,
    calculationPercent: ASSESSMENT_SETTINGS.examCalculationQuestions / EXAM.totalQuestions * 100,
    tolerancePercent: EXAM.tolerancePercent
  });
  var ASSESSMENT_STATUS = Object.freeze({
    IN_PROGRESS: "in-progress",
    SUBMITTED: "submitted",
    AUTO_SUBMITTED: "auto-submitted"
  });
  var AssessmentInputError = class extends Error {
    /** @param {Record<string, string>} errors - Thai message per invalid field. */
    constructor(errors) {
      super("Invalid learner details");
      this.name = "AssessmentInputError";
      this.errors = errors;
    }
  };
  function makeAttemptId(seed, startedAt) {
    return `exam01-${formatAttemptCode(seed)}-${startedAt.toString(36)}`;
  }
  function isoFromMs(ms) {
    return new Date(ms).toISOString();
  }
  var isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  var isUint32 = (value) => Number.isInteger(value) && value >= 0 && value <= 4294967295;
  var isValidTime = (value) => Number.isFinite(value) && value > 0 && value < MAX_DATE_MS;
  function readSessionRecord(record) {
    const bad = (reasonTh = "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E23\u0E38\u0E48\u0E19\u0E40\u0E01\u0E48\u0E32") => ({ ok: false, reasonTh });
    if (!isPlainObject(record)) return bad();
    if (record.version !== SESSION_VERSION || record.examId !== EXAM_RULES.id) return bad();
    if (!isUint32(record.seed) || !isValidTime(record.startedAt)) return bad();
    if (record.timeLimitSeconds !== EXAM_RULES.timeLimitSeconds) return bad();
    if (record.attemptId !== makeAttemptId(record.seed, record.startedAt)) return bad();
    if (!Array.isArray(record.questionIds) || !isPlainObject(record.answers) || !isPlainObject(record.learner)) return bad();
    const learner = validateLearner({
      fullName: record.learner.fullName,
      classroom: record.learner.classroom,
      studentNumber: record.studentNumber
    });
    if (!learner.ok) return bad();
    let questions;
    try {
      questions = buildExamPaper({ studentNumber: learner.value.studentNumber, seed: record.seed });
    } catch {
      return bad();
    }
    const ids = questions.map((question) => question.id);
    if (ids.length !== record.questionIds.length || ids.some((id, i) => id !== record.questionIds[i])) return bad();
    const answers = {};
    for (const id of ids) {
      const value = record.answers[id];
      if (typeof value === "string") answers[id] = value.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength);
    }
    return {
      ok: true,
      state: { learner: learner.value, seed: record.seed, startedAt: record.startedAt, questions, answers }
    };
  }
  var TimedAssessment = class _TimedAssessment {
    /** @private Use `TimedAssessment.start` or `TimedAssessment.restore`. */
    constructor({ learner, seed, startedAt, questions, answers = {} }) {
      this.learner = Object.freeze({ ...learner });
      this.seed = seed;
      this.startedAt = startedAt;
      this.questions = Object.freeze([...questions]);
      this.attemptId = makeAttemptId(seed, startedAt);
      this.timeLimitSeconds = EXAM_RULES.timeLimitSeconds;
      this.deadline = startedAt + this.timeLimitSeconds * SECONDS;
      this.status = ASSESSMENT_STATUS.IN_PROGRESS;
      this.lockReason = "not-applicable";
      this.recoveryAction = "not-applicable";
      this.recoveredAt = null;
      this.submittedAt = null;
      this.answers = { ...answers };
      this.result = null;
    }
    /**
     * Start a new attempt. Questions are generated BEFORE the clock starts, so a generation failure is
     * a setup error and costs the learner no time.
     * @param {{ learner: { fullName: unknown, classroom: unknown, studentNumber: unknown }, seed: number, now: number }} options
     * @returns {TimedAssessment}
     * @throws {AssessmentInputError} For invalid identity input.
     * @throws {TypeError} For a bad seed or clock value.
     * @throws {import('./assessment-bank.js').QuestionGenerationError} When a question cannot be generated safely.
     */
    static start({ learner, seed, now }) {
      const checked = validateLearner(learner);
      if (!checked.ok) throw new AssessmentInputError(checked.errors);
      if (!isUint32(seed)) throw new TypeError("seed must be an unsigned 32-bit integer");
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const questions = buildExamPaper({ studentNumber: checked.value.studentNumber, seed });
      return new _TimedAssessment({ learner: checked.value, seed, startedAt: now, questions });
    }
    /**
     * Resume an attempt from its saved session record.
     * @param {unknown} record - Value read from storage (never trusted).
     * @param {number} now
     * @returns {{ ok: true, assessment: TimedAssessment, expired: boolean } | { ok: false, reasonTh: string }}
     *   When the time ran out while the learner was away, `assessment` is already submitted as a timeout.
     */
    static restore(record, now) {
      if (!isValidTime(now)) throw new TypeError("now must be a valid time in milliseconds");
      const read = readSessionRecord(record);
      if (!read.ok) return read;
      const assessment = new _TimedAssessment(read.state);
      assessment.recoveredAt = now;
      assessment.recoveryAction = "resume";
      if (now >= assessment.deadline) {
        assessment.finalize(assessment.deadline, "timeout");
        assessment.recoveryAction = "submit-expired";
      }
      return { ok: true, assessment, expired: assessment.status !== ASSESSMENT_STATUS.IN_PROGRESS };
    }
    get isInProgress() {
      return this.status === ASSESSMENT_STATUS.IN_PROGRESS;
    }
    /** @returns {string} The exam code shown to the learner. */
    get examCode() {
      return formatAttemptCode(this.seed);
    }
    /**
     * Whole seconds left, never negative and never above the limit (a clock that moved backwards cannot
     * give extra time). Zero once the attempt is submitted.
     */
    remainingSeconds(now) {
      if (!this.isInProgress) return 0;
      const left = Math.ceil((this.deadline - now) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, left));
    }
    /** True when the attempt is still open but its time is up. */
    isExpired(now) {
      return this.isInProgress && now >= this.deadline;
    }
    /**
     * Record (or change) an answer. Ignored once the attempt is over; an answer sent after the deadline
     * triggers the timeout submission instead of being accepted.
     * @param {string} questionId
     * @param {string} rawAnswer - Option id or typed text.
     * @param {number} now
     * @returns {boolean} true when the answer was stored.
     * @throws {RangeError} For a question that is not part of this exam.
     */
    setAnswer(questionId, rawAnswer, now) {
      if (!this.questions.some((question) => question.id === questionId)) {
        throw new RangeError(`Unknown question: "${questionId}"`);
      }
      if (!this.isInProgress) return false;
      if (this.isExpired(now)) {
        this.finalize(this.deadline, "timeout");
        return false;
      }
      this.answers[questionId] = typeof rawAnswer === "string" ? rawAnswer.slice(0, ASSESSMENT_SETTINGS.maxAnswerLength) : "";
      return true;
    }
    /**
     * Submit automatically if the time is up.
     * @returns {boolean} true when this call submitted the attempt.
     */
    autoSubmitIfExpired(now) {
      if (!this.isExpired(now)) return false;
      this.finalize(this.deadline, "timeout");
      return true;
    }
    /**
     * Submit the attempt (the learner pressed the button). If the deadline has already passed the
     * attempt is recorded as a timeout instead.
     * @returns {ReturnType<TimedAssessment['getResult']>}
     */
    submit(now) {
      if (this.isInProgress) {
        this.finalize(Math.min(now, this.deadline), now >= this.deadline ? "timeout" : "manual");
      }
      return this.getResult();
    }
    /** @private */
    finalize(at, reason) {
      const submittedAt = Math.max(this.startedAt, at);
      this.submittedAt = submittedAt;
      this.status = reason === "timeout" ? ASSESSMENT_STATUS.AUTO_SUBMITTED : ASSESSMENT_STATUS.SUBMITTED;
      this.lockReason = reason === "timeout" ? "timeout" : "not-applicable";
      this.result = scorePaper(this.questions, this.answers);
    }
    /**
     * The score and a per-question review, or null while the attempt is in progress.
     * @returns {null | { status: string, lockReason: string, recoveryAction: string, startedAt: number, submittedAt: number,
     *   durationSeconds: number, score: number, maxScore: number, percent: number, passed: boolean, correctCount: number,
     *   items: { question: object, answer: string, status: string, isCorrect: boolean, score: number, maxScore: number }[] }}
     */
    getResult() {
      if (this.isInProgress || !this.result) return null;
      const { items, ...totals } = this.result;
      return {
        status: this.status,
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        startedAt: this.startedAt,
        submittedAt: this.submittedAt,
        durationSeconds: this.durationSeconds(),
        ...totals,
        items: items.map((item, index) => ({
          ...item,
          question: this.questions[index],
          answer: this.answers[item.questionId] ?? ""
        }))
      };
    }
    /** @private */
    durationSeconds() {
      const seconds = Math.round((this.submittedAt - this.startedAt) / SECONDS);
      return Math.max(0, Math.min(this.timeLimitSeconds, seconds));
    }
    /**
     * The record the adapter saves while the attempt is open.
     * @param {number} now - Time of saving.
     */
    toSessionRecord(now) {
      return {
        version: SESSION_VERSION,
        attemptId: this.attemptId,
        examId: EXAM_RULES.id,
        seed: this.seed,
        studentNumber: this.learner.studentNumber,
        learner: { fullName: this.learner.fullName, classroom: this.learner.classroom },
        questionIds: this.questions.map((question) => question.id),
        startedAt: this.startedAt,
        timeLimitSeconds: this.timeLimitSeconds,
        answers: { ...this.answers },
        savedAt: now
      };
    }
    /**
     * The finished attempt as an `assessment-session` record (schema 1.0.0, local-only).
     * @returns {object}
     * @throws {Error} While the attempt is still in progress.
     */
    toResultRecord() {
      const result = this.getResult();
      if (!result) throw new Error("The attempt has not been submitted yet");
      const record = {
        schemaVersion: "1.0.0",
        exam: {
          id: EXAM_RULES.id,
          title: `${EXAM_RULES.titleTh} ${EXAM_RULES.subtitleTh}`,
          grade: EXAM_RULES.gradeTh,
          unit: EXAM_RULES.unitTh,
          topic: EXAM_RULES.topicTh,
          contentScope: [...EXAM_RULES.contentScopeTh],
          questionCount: EXAM_RULES.questionCount,
          pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
          totalScore: EXAM_RULES.totalScore,
          timeLimitSeconds: EXAM_RULES.timeLimitSeconds,
          numericalAnswerRule: { tolerance: APP_CONFIG.numericAnswerTolerance, unitRequired: false }
        },
        learner: {
          fullName: this.learner.fullName,
          classroom: this.learner.classroom,
          studentNumber: this.learner.studentNumber
        },
        startedAt: isoFromMs(this.startedAt),
        submittedAt: isoFromMs(this.submittedAt),
        answers: result.items.map((item) => {
          const entry = {
            questionId: item.questionId,
            value: item.answer.trim() === "" ? null : item.answer,
            score: item.score,
            maxScore: item.maxScore,
            isCorrect: item.isCorrect
          };
          if (item.question.type === "numeric") entry.unit = item.question.unitLabel;
          return entry;
        }),
        score: result.score,
        maxScore: result.maxScore,
        status: this.status,
        syncStatus: "local-only",
        lockReason: this.lockReason,
        recoveryAction: this.recoveryAction,
        durationSeconds: result.durationSeconds
      };
      if (this.recoveredAt !== null) record.recoveredAt = isoFromMs(this.recoveredAt);
      return record;
    }
  };

  // src/adapters/ui/timed-assessment-ui.js
  var TIMER_TICK_MS = 500;
  var URGENT_SECONDS = 60;
  var ANNOUNCE_AT_SECONDS = Object.freeze([300, 60, 30]);
  var CHIP_BASE2 = "min-w-[44px] min-h-[44px] px-2 rounded-lg border-2 text-sm font-bold flex items-center justify-center gap-1 cursor-pointer transition";
  var BUTTON_SECONDARY2 = "min-h-[44px] px-5 py-2 rounded-lg text-sm font-bold bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed";
  function formatClock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
  }
  var LOCK_TEXT = Object.freeze({
    timeout: "\u0E2A\u0E48\u0E07\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32",
    "not-applicable": "\u0E2A\u0E48\u0E07\u0E42\u0E14\u0E22\u0E1C\u0E39\u0E49\u0E2A\u0E2D\u0E1A"
  });
  var TimedAssessmentUIAdapter = class {
    /**
     * Wire EXAM01 if its markup is present.
     * @param {Document} [root=document]
     * @returns {{ getAssessment: () => TimedAssessment | null } | null} null when `#exam-start-view` is absent.
     */
    static init(root = document) {
      const host = root.getElementById("sec-exam");
      const startView = host?.querySelector("#exam-start-view");
      if (!host || !startView) return null;
      const q = (selector) => {
        const node = host.querySelector(selector);
        if (!node) throw new Error(`TimedAssessmentUIAdapter: missing ${selector}`);
        return node;
      };
      const runningView = q("#exam-running-view");
      const resultView = q("#exam-result-view");
      const recoveryBox = q("#exam-recovery");
      const recoveryText = q("#exam-recovery-text");
      const resumeButton = q("#exam-resume");
      const lastResultBox = q("#exam-last-result");
      const lastResultText = q("#exam-last-result-text");
      const clearResultButton = q("#exam-clear-result");
      const storageWarning = q("#exam-storage-warning");
      const nameInput = q("#exam-name");
      const classInput = q("#exam-class");
      const numberInput = q("#exam-number");
      const fieldErrors = {
        fullName: q("#exam-name-error"),
        classroom: q("#exam-class-error"),
        studentNumber: q("#exam-number-error")
      };
      const startError = q("#exam-start-error");
      const startButton = q("#exam-start");
      const timerText = q("#exam-timer");
      const timerBox = q("#exam-timer-box");
      const timerUrgent = q("#exam-timer-urgent");
      const progressText = q("#exam-progress");
      const codeText = q("#exam-code");
      const navigator = q("#exam-navigator");
      const panel = q("#exam-question");
      const submitButton = q("#exam-submit");
      const confirmBox = q("#exam-confirm");
      const confirmText = q("#exam-confirm-text");
      const confirmYes = q("#exam-confirm-yes");
      const confirmNo = q("#exam-confirm-no");
      const liveStatus = q("#exam-status");
      const runningStorageWarning = q("#exam-running-storage-warning");
      const resultSummary = q("#exam-result-summary");
      const resultReview = q("#exam-result-review");
      const resultAgain = q("#exam-again");
      const resultNotice = q("#exam-result-notice");
      fillRuleSlots(host);
      let assessment = null;
      let index = 0;
      let form = null;
      let timerId = null;
      let announced = /* @__PURE__ */ new Set();
      const now = () => Date.now();
      function show(view) {
        startView.classList.toggle("hidden", view !== "start");
        runningView.classList.toggle("hidden", view !== "running");
        resultView.classList.toggle("hidden", view !== "result");
      }
      function announce(message) {
        liveStatus.textContent = message;
      }
      function saveSession() {
        if (!assessment || !assessment.isInProgress) return;
        const ok = LocalStorageAdapter.saveExamSession(assessment.toSessionRecord(now()));
        runningStorageWarning.classList.toggle("hidden", ok);
      }
      function refreshStartView() {
        recoveryBox.classList.add("hidden");
        const saved = LocalStorageAdapter.loadExamSession();
        if (saved) {
          const restored = TimedAssessment.restore(saved, now());
          if (restored.ok && restored.expired) {
            finishRecoveredAttempt(restored.assessment);
            return;
          }
          recoveryBox.classList.remove("hidden");
          if (restored.ok) {
            const left = formatClock(restored.assessment.remainingSeconds(now()));
            recoveryText.textContent = `\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49\u0E02\u0E2D\u0E07 ${restored.assessment.learner.fullName} \u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E40\u0E2B\u0E25\u0E37\u0E2D ${left} \u0E19\u0E32\u0E17\u0E35 (\u0E40\u0E27\u0E25\u0E32\u0E22\u0E31\u0E07\u0E40\u0E14\u0E34\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E21\u0E49\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49)`;
            resumeButton.disabled = false;
            resumeButton.onclick = () => {
              assessment = restored.assessment;
              saveSession();
              enterRunning();
            };
          } else {
            recoveryText.textContent = `${restored.reasonTh} \u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E17\u0E33\u0E15\u0E48\u0E2D\u0E44\u0E14\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E30\u0E44\u0E21\u0E48\u0E25\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E35\u0E49\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E04\u0E38\u0E13\u0E08\u0E30\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48`;
            resumeButton.disabled = true;
            resumeButton.onclick = null;
          }
        }
        const last = LocalStorageAdapter.loadExamResult();
        lastResultBox.classList.toggle("hidden", !last);
        if (last) {
          const passed = last.score >= EXAM_RULES.passingScore;
          lastResultText.textContent = `\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49: ${last.score}/${last.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 (${passed ? "\u0E1C\u0E48\u0E32\u0E19" : "\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19"}) \u0E42\u0E14\u0E22 ${last.learner?.fullName ?? "-"} \xB7 ${formatDateTime(last.submittedAt)}`;
        }
      }
      function clearFieldErrors() {
        Object.values(fieldErrors).forEach((node) => node.classList.add("hidden"));
        startError.classList.add("hidden");
      }
      function showFieldErrors(errors) {
        let firstInvalid = null;
        const order = [["fullName", nameInput], ["classroom", classInput], ["studentNumber", numberInput]];
        for (const [field, input] of order) {
          const message = errors[field];
          const node = fieldErrors[field];
          input.setAttribute("aria-invalid", String(Boolean(message)));
          if (message) {
            node.textContent = message;
            node.classList.remove("hidden");
            firstInvalid ??= input;
          }
        }
        firstInvalid?.focus();
      }
      function start() {
        clearFieldErrors();
        [nameInput, classInput, numberInput].forEach((input) => input.setAttribute("aria-invalid", "false"));
        if (LocalStorageAdapter.loadExamSession()) {
          startError.textContent = '\u0E21\u0E35\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E17\u0E33\u0E04\u0E49\u0E32\u0E07\u0E44\u0E27\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E01\u0E14 "\u0E17\u0E33\u0E15\u0E48\u0E2D" \u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E01\u0E48\u0E2D\u0E19 (\u0E2B\u0E23\u0E37\u0E2D\u0E23\u0E2D\u0E08\u0E19\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32) \u0E41\u0E25\u0E49\u0E27\u0E08\u0E36\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E21\u0E48\u0E44\u0E14\u0E49';
          startError.classList.remove("hidden");
          const restorable = TimedAssessment.restore(LocalStorageAdapter.loadExamSession(), now());
          if (restorable.ok) return;
          LocalStorageAdapter.clearExamSession();
          startError.classList.add("hidden");
        }
        try {
          assessment = TimedAssessment.start({
            learner: { fullName: nameInput.value, classroom: classInput.value, studentNumber: numberInput.value },
            seed: createAttemptSeed(),
            now: now()
          });
        } catch (err) {
          if (err instanceof AssessmentInputError) {
            showFieldErrors(err.errors);
          } else {
            console.error("[TimedAssessmentUIAdapter]", err);
            startError.textContent = err.messageTh ?? "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E23\u0E34\u0E48\u0E21\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E44\u0E14\u0E49 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E43\u0E2B\u0E21\u0E48\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07 (\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E40\u0E23\u0E34\u0E48\u0E21\u0E08\u0E31\u0E1A\u0E40\u0E27\u0E25\u0E32)";
            startError.classList.remove("hidden");
          }
          assessment = null;
          return;
        }
        saveSession();
        enterRunning();
      }
      function enterRunning() {
        index = 0;
        announced = /* @__PURE__ */ new Set();
        confirmBox.classList.add("hidden");
        show("running");
        codeText.textContent = `\u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${assessment.examCode} \xB7 \u0E40\u0E25\u0E02\u0E17\u0E35\u0E48 ${assessment.learner.studentNumber}`;
        refreshRunning({ focusHeading: true });
        startTimer();
      }
      function startTimer() {
        stopTimer();
        tick();
        timerId = setInterval(tick, TIMER_TICK_MS);
      }
      function stopTimer() {
        if (timerId !== null) clearInterval(timerId);
        timerId = null;
      }
      function tick() {
        if (!assessment || !assessment.isInProgress) {
          stopTimer();
          return;
        }
        const current = now();
        if (assessment.autoSubmitIfExpired(current)) {
          concludeAttempt();
          return;
        }
        const left = assessment.remainingSeconds(current);
        timerText.textContent = formatClock(left);
        const urgent = left <= URGENT_SECONDS;
        timerBox.classList.toggle("border-rose-600", urgent);
        timerBox.classList.toggle("bg-rose-50", urgent);
        timerBox.classList.toggle("border-slate-300", !urgent);
        timerBox.classList.toggle("bg-slate-50", !urgent);
        timerUrgent.classList.toggle("hidden", !urgent);
        for (const mark of ANNOUNCE_AT_SECONDS) {
          if (left <= mark && !announced.has(mark)) {
            announced.add(mark);
            announce(mark >= 60 ? `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark / 60} \u0E19\u0E32\u0E17\u0E35` : `\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E40\u0E27\u0E25\u0E32\u0E44\u0E21\u0E48\u0E40\u0E01\u0E34\u0E19 ${mark} \u0E27\u0E34\u0E19\u0E32\u0E17\u0E35`);
          }
        }
      }
      function answeredCount() {
        return assessment.questions.filter((question) => (assessment.answers[question.id] ?? "").trim() !== "").length;
      }
      function renderNavigator() {
        const chips = assessment.questions.map((question, position) => {
          const answered = (assessment.answers[question.id] ?? "").trim() !== "";
          const chip = el2(
            "button",
            `${CHIP_BASE2} ${answered ? "bg-blue-100 border-blue-600 text-blue-950" : "bg-white border-slate-300 text-slate-800"} ${position === index ? "ring-2 ring-offset-2 ring-blue-600" : ""}`
          );
          chip.type = "button";
          chip.dataset.questionId = question.id;
          chip.dataset.answered = String(answered);
          chip.setAttribute("aria-label", `\u0E02\u0E49\u0E2D ${position + 1} ${answered ? "\u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A"}`);
          if (position === index) chip.setAttribute("aria-current", "step");
          chip.append(el2("span", "", String(position + 1)));
          if (answered) chip.append(icon("fa-solid fa-pen text-[10px]"));
          chip.addEventListener("click", () => goTo(position));
          return chip;
        });
        navigator.replaceChildren(...chips);
        progressText.textContent = `\u0E02\u0E49\u0E2D ${index + 1} \u0E08\u0E32\u0E01 ${assessment.questions.length} \xB7 \u0E15\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 ${answeredCount()} \u0E02\u0E49\u0E2D`;
      }
      function renderQuestion({ focus = false } = {}) {
        const question = assessment.questions[index];
        form = createQuestionForm(question, {
          idPrefix: "exam-q",
          number: index + 1,
          value: assessment.answers[question.id] ?? "",
          onChange: (value) => {
            if (!assessment.setAnswer(question.id, value, now())) {
              if (!assessment.isInProgress) concludeAttempt();
              return;
            }
            saveSession();
            renderNavigator();
          }
        });
        const prev = el2("button", BUTTON_SECONDARY2);
        prev.type = "button";
        prev.id = "exam-prev";
        prev.append(icon("fa-solid fa-chevron-left"), el2("span", "", "\u0E02\u0E49\u0E2D\u0E01\u0E48\u0E2D\u0E19\u0E2B\u0E19\u0E49\u0E32"));
        prev.disabled = index === 0;
        prev.addEventListener("click", () => goTo(index - 1));
        const next = el2("button", BUTTON_SECONDARY2);
        next.type = "button";
        next.id = "exam-next";
        next.append(el2("span", "", "\u0E02\u0E49\u0E2D\u0E16\u0E31\u0E14\u0E44\u0E1B"), icon("fa-solid fa-chevron-right"));
        next.disabled = index === assessment.questions.length - 1;
        next.addEventListener("click", () => goTo(index + 1));
        const actions = el2("div", "flex flex-wrap items-center gap-2");
        actions.append(prev, next);
        panel.replaceChildren(form.root, actions);
        renderMath(panel);
        if (focus) form.heading.focus();
      }
      function refreshRunning({ focusHeading = false } = {}) {
        renderNavigator();
        renderQuestion({ focus: focusHeading });
        tick();
      }
      function goTo(position) {
        if (!assessment.isInProgress || position < 0 || position >= assessment.questions.length) return;
        index = position;
        refreshRunning({ focusHeading: true });
      }
      function openConfirm() {
        const blank = assessment.questions.length - answeredCount();
        confirmText.textContent = blank > 0 ? `\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A ${blank} \u0E02\u0E49\u0E2D \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E08\u0E30\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19 \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)` : "\u0E15\u0E2D\u0E1A\u0E04\u0E23\u0E1A\u0E17\u0E38\u0E01\u0E02\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27 \u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48 (\u0E2A\u0E48\u0E07\u0E41\u0E25\u0E49\u0E27\u0E41\u0E01\u0E49\u0E44\u0E02\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49)";
        confirmBox.classList.remove("hidden");
        confirmYes.focus();
      }
      function closeConfirm() {
        confirmBox.classList.add("hidden");
        submitButton.focus();
      }
      function submitNow() {
        if (!assessment.isInProgress) return;
        assessment.submit(now());
        concludeAttempt();
      }
      function concludeAttempt() {
        stopTimer();
        const record = assessment.toResultRecord();
        const saved = LocalStorageAdapter.saveExamResult(record);
        LocalStorageAdapter.clearExamSession();
        renderResult(saved);
      }
      function finishRecoveredAttempt(recovered) {
        assessment = recovered;
        concludeAttempt();
        resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32\u0E23\u0E30\u0E2B\u0E27\u0E48\u0E32\u0E07\u0E17\u0E35\u0E48\u0E04\u0E38\u0E13\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2D\u0E22\u0E39\u0E48\u0E43\u0E19\u0E2B\u0E19\u0E49\u0E32\u0E19\u0E35\u0E49 \u0E23\u0E30\u0E1A\u0E1A\u0E08\u0E36\u0E07\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E14\u0E49\u0E27\u0E22\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49";
        resultNotice.classList.remove("hidden");
      }
      function renderResult(saved) {
        const result = assessment.getResult();
        show("result");
        resultNotice.classList.toggle("hidden", result.status !== ASSESSMENT_STATUS.AUTO_SUBMITTED);
        if (result.status === ASSESSMENT_STATUS.AUTO_SUBMITTED) {
          resultNotice.textContent = "\u0E2B\u0E21\u0E14\u0E40\u0E27\u0E25\u0E32 15 \u0E19\u0E32\u0E17\u0E35 \u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E43\u0E2B\u0E49\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E02\u0E49\u0E2D\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A\u0E44\u0E14\u0E49 0 \u0E04\u0E30\u0E41\u0E19\u0E19";
        }
        const card = el2(
          "div",
          `rounded-2xl border-2 p-5 space-y-2 ${result.passed ? "border-emerald-500 bg-emerald-50" : "border-rose-400 bg-rose-50"}`
        );
        card.dataset.passed = String(result.passed);
        const verdict = el2("div", `flex items-center gap-2 text-lg font-extrabold ${result.passed ? "text-emerald-900" : "text-rose-900"}`);
        verdict.append(
          icon(result.passed ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
          el2("span", "", result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C")
        );
        const score = el2("div", "text-3xl font-extrabold text-slate-900");
        score.id = "exam-score";
        score.textContent = `${result.score} / ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`;
        card.append(
          verdict,
          score,
          el2("p", "text-sm text-slate-800", `\u0E04\u0E34\u0E14\u0E40\u0E1B\u0E47\u0E19 ${Math.round(result.percent)}% (\u0E40\u0E01\u0E13\u0E11\u0E4C\u0E1C\u0E48\u0E32\u0E19 ${EXAM_RULES.passingScore} \u0E04\u0E30\u0E41\u0E19\u0E19 = ${EXAM_RULES.passingPercent}%) \xB7 \u0E15\u0E2D\u0E1A\u0E16\u0E39\u0E01 ${result.correctCount} \u0E08\u0E32\u0E01 ${EXAM_RULES.questionCount} \u0E02\u0E49\u0E2D`),
          el2("p", "text-xs text-slate-700", `${LOCK_TEXT[result.lockReason]} \xB7 \u0E43\u0E0A\u0E49\u0E40\u0E27\u0E25\u0E32 ${formatClock(result.durationSeconds)} \u0E19\u0E32\u0E17\u0E35 \xB7 \u0E23\u0E2B\u0E31\u0E2A\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A ${formatAttemptCode(assessment.seed)}`),
          el2(
            "p",
            "text-xs text-slate-700",
            saved ? "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E25\u0E48\u0E32\u0E2A\u0E38\u0E14\u0E44\u0E27\u0E49\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E40\u0E17\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19 (Local Storage) \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E17\u0E35\u0E48\u0E43\u0E14" : "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E1C\u0E25\u0E43\u0E19\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49 (\u0E1E\u0E37\u0E49\u0E19\u0E17\u0E35\u0E48\u0E40\u0E01\u0E47\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E40\u0E15\u0E47\u0E21) \u0E42\u0E1B\u0E23\u0E14\u0E08\u0E14\u0E04\u0E30\u0E41\u0E19\u0E19\u0E19\u0E35\u0E49\u0E44\u0E27\u0E49"
          )
        );
        resultSummary.replaceChildren(card);
        const items = result.items.map((item, position) => {
          const correct = item.isCorrect;
          const entry = el2("li", `rounded-2xl border-2 p-4 space-y-3 ${correct ? "border-emerald-400 bg-white" : "border-rose-300 bg-white"}`);
          entry.dataset.result = correct ? "correct" : "incorrect";
          const head = el2("div", "flex flex-wrap items-center justify-between gap-2");
          const label = el2("div", `flex items-center gap-2 font-extrabold ${correct ? "text-emerald-900" : "text-rose-900"}`);
          label.append(
            icon(correct ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"),
            el2("span", "", `\u0E02\u0E49\u0E2D ${position + 1}: ${correct ? "\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07" : item.status === "blank" ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : "\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07"}`)
          );
          head.append(label, el2("span", "text-sm font-bold text-slate-800", `${item.score}/${item.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19`));
          const stem = el2("p", "text-sm text-slate-900 leading-relaxed", item.question.stemTh);
          const given = el2("p", "text-sm text-slate-800");
          given.textContent = `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13: ${describeAnswer(item.question, item.answer)}`;
          const right = el2("p", "text-sm text-slate-900 font-semibold", `\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E17\u0E35\u0E48\u0E16\u0E39\u0E01\u0E15\u0E49\u0E2D\u0E07: ${describeCorrect(item.question)}`);
          const details = el2("details", "rounded-xl bg-slate-50 border border-slate-200 p-3");
          const body = el2("div", "mt-3");
          body.append(createSolution(item.question));
          details.append(el2("summary", "cursor-pointer text-sm font-bold text-blue-700", "\u0E04\u0E33\u0E2D\u0E18\u0E34\u0E1A\u0E32\u0E22\u0E41\u0E25\u0E30\u0E27\u0E34\u0E18\u0E35\u0E04\u0E34\u0E14"), body);
          entry.append(head, stem, given, right, details);
          return entry;
        });
        resultReview.replaceChildren(...items);
        renderMath(resultView);
        q("#exam-result-heading").focus();
        announce(`\u0E2A\u0E48\u0E07\u0E02\u0E49\u0E2D\u0E2A\u0E2D\u0E1A\u0E41\u0E25\u0E49\u0E27 \u0E44\u0E14\u0E49 ${result.score} \u0E08\u0E32\u0E01 ${result.maxScore} \u0E04\u0E30\u0E41\u0E19\u0E19 ${result.passed ? "\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C" : "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E01\u0E13\u0E11\u0E4C"}`);
      }
      function describeAnswer(question, answer) {
        if (answer.trim() === "") return "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A";
        if (question.type === "choice") {
          const position = question.options.findIndex((option) => option.id === answer);
          return position < 0 ? "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E15\u0E2D\u0E1A" : `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
        }
        return `${answer} ${question.unitLabel}`;
      }
      function describeCorrect(question) {
        if (question.type === "numeric") return correctAnswerText(question);
        const position = question.options.findIndex((option) => option.id === question.correctOptionId);
        return `${OPTION_LETTERS[position]}. ${question.options[position].textTh}`;
      }
      startButton.addEventListener("click", start);
      [nameInput, classInput, numberInput].forEach((input) => {
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            start();
          }
        });
      });
      submitButton.addEventListener("click", openConfirm);
      confirmYes.addEventListener("click", submitNow);
      confirmNo.addEventListener("click", closeConfirm);
      clearResultButton.addEventListener("click", () => {
        LocalStorageAdapter.clearExamResult();
        refreshStartView();
        announce("\u0E25\u0E1A\u0E1C\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27");
      });
      resultAgain.addEventListener("click", () => {
        assessment = null;
        show("start");
        refreshStartView();
        nameInput.focus();
      });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") tick();
      });
      storageWarning.classList.toggle("hidden", storageUsable());
      show("start");
      refreshStartView();
      return { getAssessment: () => assessment };
    }
  };
  function fillRuleSlots(host) {
    const values = {
      questionCount: EXAM_RULES.questionCount,
      pointsPerQuestion: EXAM_RULES.pointsPerQuestion,
      totalScore: EXAM_RULES.totalScore,
      durationMinutes: EXAM_RULES.durationMinutes,
      passingScore: EXAM_RULES.passingScore,
      passingPercent: EXAM_RULES.passingPercent,
      conceptQuestions: EXAM_RULES.conceptQuestions,
      calculationQuestions: EXAM_RULES.calculationQuestions,
      conceptPercent: EXAM_RULES.conceptPercent,
      calculationPercent: EXAM_RULES.calculationPercent,
      tolerancePercent: EXAM_RULES.tolerancePercent
    };
    host.querySelectorAll("[data-exam-rule]").forEach((node) => {
      const key = node.dataset.examRule;
      if (Object.hasOwn(values, key)) node.textContent = String(values[key]);
    });
  }
  function storageUsable() {
    try {
      const key = `${APP_CONFIG.storageKeys.userPreferences}_probe`;
      localStorage.setItem(key, "1");
      localStorage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  // src/main.js
  setupErrorBoundary();
  document.addEventListener("DOMContentLoaded", () => {
    console.log(`[Physics Portal] Initializing ${APP_CONFIG.appName} v${APP_CONFIG.version} (${APP_CONFIG.standardVersion})`);
    console.log(
      `[Physics Constants] h = ${PLANCK_CONSTANT.toExponential(3)} J\xB7s, c = ${SPEED_OF_LIGHT.toExponential(2)} m/s, e = ${ELEMENTARY_CHARGE.toExponential(3)} C, me = ${ELECTRON_MASS.toExponential(3)} kg`
    );
    verifyKaTeXLoaded();
    try {
      WorkedExamplesUIAdapter.renderAll(document);
      TabNavigatorAdapter.init();
      renderAllMathFormulas();
      ScrollRegionsAdapter.init();
      DeBroglieExplorerUIAdapter.init(document);
      DoubleSlitExplorerUIAdapter.init(document);
      DavissonGermerUIAdapter.init(document);
      initIsolated("PRA01 practice", () => PracticeUIAdapter.init(document));
      initIsolated("EXAM01 exam", () => TimedAssessmentUIAdapter.init(document));
      console.log("[Physics Portal] Unit 19.3 Wave\u2013Particle Duality portal initialized successfully.");
    } catch (err) {
      console.error("[Physics Portal Error] Failed to initialize portal modules:", err);
    }
  });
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
      if (typeof window.katex !== "undefined") {
        KaTeXAdapter.renderAllMath(document.body);
      } else if (attempts < maxAttempts) {
        setTimeout(tryRender, 80);
      }
    };
    tryRender();
    if (document.readyState !== "complete") {
      window.addEventListener("load", () => {
        KaTeXAdapter.renderAllMath(document.body);
      });
    }
  }
  function verifyKaTeXLoaded() {
    if (typeof window.katex !== "undefined") {
      console.log("[KaTeX Adapter] Local offline KaTeX engine loaded successfully.");
    } else {
      console.warn("[KaTeX Adapter] KaTeX not yet ready in global context. Retrying...");
    }
  }
  function setupErrorBoundary() {
    window.addEventListener("error", (evt) => {
      console.error("[Global Error Boundary]", evt.message, evt.filename, evt.lineno);
    });
    window.addEventListener("unhandledrejection", (evt) => {
      console.error("[Unhandled Rejection Boundary]", evt.reason);
    });
  }
})();
