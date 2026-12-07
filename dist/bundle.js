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
     * Feature availability. P01 delivers learning content only. The other features stay visible
     * in the navigation but are presented as unavailable until their phase is implemented.
     */
    features: Object.freeze({
      learning: Object.freeze({ available: true, phase: "P01" }),
      simulations: Object.freeze({ available: false, phase: "P02" }),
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
