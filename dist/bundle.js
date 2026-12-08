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
     * Feature availability. P01 delivers the learning content and P02 adds the simulations
     * (SIM01, SIM02 and the INFO01 Davisson–Germer infographic are live). Practice and Exam stay
     * visible in the navigation but are presented as unavailable until their phase (P03) is
     * implemented.
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "P01" }),
      simulations: Object.freeze({ available: true, phase: "P02" }),
      practice: Object.freeze({ available: false, phase: "P03" }),
      exam: Object.freeze({ available: false, phase: "P03" })
    }),
    // --- Reserved for P03 (Practice / Timed Exam). Approved baseline values; not active in P01. ---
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
      const el2 = typeof elementOrId === "string" ? document.getElementById(elementOrId) : elementOrId;
      if (!el2) {
        console.warn(`[KaTeXAdapter] Target element "${elementOrId}" not found in DOM`);
        return false;
      }
      if (typeof window.katex === "undefined") {
        el2.textContent = latex;
        return false;
      }
      try {
        window.katex.render(latex, el2, {
          displayMode,
          throwOnError: false,
          strict: false,
          output: "htmlAndMathml"
        });
        return true;
      } catch (err) {
        console.error("[KaTeXAdapter] KaTeX render error:", err);
        el2.textContent = latex;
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
        const el2 = document.getElementById(`sec-${sec}`);
        if (el2) el2.classList.toggle("hidden", sec !== targetSection);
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
        const icon = el("i", `${style.icon} mt-0.5`);
        icon.setAttribute("aria-hidden", "true");
        box.append(icon, el("span", "", note.textTh));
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
      const noteBox = host.querySelector("#sim01-note");
      const noteIcon = host.querySelector("#sim01-note-icon");
      const noteText = host.querySelector("#sim01-note-text");
      const summary = host.querySelector("#sim01-summary");
      const rangeText = {
        "speed-min": `${formatSignificant(EXPLORER_SPEED_RANGE.min, 3)} ${EXPLORER_UNITS.speed}`,
        "speed-max": `${formatSignificant(EXPLORER_SPEED_RANGE.max, 3)} ${EXPLORER_UNITS.speed}`
      };
      host.querySelectorAll("[data-sim01]").forEach((el2) => {
        if (rangeText[el2.dataset.sim01]) el2.textContent = rangeText[el2.dataset.sim01];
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
        host.querySelectorAll("[data-sim01-value]").forEach((el2) => {
          el2.textContent = noBreak(snapshot.text[el2.dataset.sim01Value]);
        });
        host.querySelectorAll("[data-sim01-unit]").forEach((el2) => {
          el2.textContent = snapshot.units[el2.dataset.sim01Unit];
        });
        const speedText = `${snapshot.text.speed} ${snapshot.units.speed}`;
        speedLabel.textContent = noBreak(speedText);
        slider.setAttribute("aria-valuetext", speedText);
        if (source !== "slider") slider.value = String(Math.round(snapshot.sliderFraction * Number(slider.max)));
        if (source !== "input") field.value = String(snapshot.values.speed);
        const style = NOTE_STYLES2[snapshot.approximation.noteKind] ?? NOTE_STYLES2.info;
        statusLabel.textContent = snapshot.approximation.statusLabelTh;
        noteBox.className = `${NOTE_BOX_BASE} ${style.box}`;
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
        host.querySelectorAll("[data-sim02-value]").forEach((el2) => {
          const next = noBreak2(snapshot.text[el2.dataset.sim02Value]);
          if (el2.textContent !== next) el2.textContent = next;
        });
        host.querySelectorAll("[data-sim02-unit]").forEach((el2) => {
          const next = snapshot.units[el2.dataset.sim02Unit];
          if (el2.textContent !== next) el2.textContent = next;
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
      host.querySelectorAll("[data-info01-range]").forEach((el2) => {
        const [which, edge] = el2.dataset.info01Range.split("-");
        const range = which === "voltage" ? VOLTAGE_RANGE : ANGLE_RANGE;
        el2.textContent = `${range[edge]} ${which === "voltage" ? "V" : "\xB0"}`;
      });
      let source = "init";
      const showSnapshot = (snapshot) => {
        host.querySelectorAll("[data-info01-value]").forEach((el2) => {
          const next = noBreak3(snapshot.text[el2.dataset.info01Value]);
          if (el2.textContent !== next) el2.textContent = next;
        });
        host.querySelectorAll("[data-info01-unit]").forEach((el2) => {
          const next = snapshot.units[el2.dataset.info01Unit];
          if (el2.textContent !== next) el2.textContent = next;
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
      console.log("[Physics Portal] Unit 19.3 Wave\u2013Particle Duality portal initialized successfully.");
    } catch (err) {
      console.error("[Physics Portal Error] Failed to initialize portal modules:", err);
    }
  });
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
