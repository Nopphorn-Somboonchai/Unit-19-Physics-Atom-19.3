/**
 * @file de-broglie-plotter.js
 * @description Canvas 2D plotter for SIM01 — De Broglie Explorer. It only DRAWS the snapshot built
 * by `src/application/de-broglie-explorer.js`; it never calculates physics (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels (`CanvasRenderer` already applies the device-pixel-ratio transform).
 *
 * What is drawn, top to bottom:
 *  1. The electron (a dot) with an arrow whose length follows the speed slider.
 *  2. A matter wave y = A·sin(2πx/λ_screen) with one wavelength marked and labelled with the true λ.
 *  3. A logarithmic axis that shows where the true λ lies between the shortest and longest λ of
 *     the simulation. This axis IS to scale.
 *
 * Visual scale (documented, as Simulation-Standards.md requires): real wavelengths span a factor
 * of about 700, which cannot be drawn to scale next to a fixed-size canvas. The wavelength drawn on
 * screen (`visualWavelengthPx`) therefore follows λ on a logarithmic rule. It always gets longer
 * when λ gets longer, but it is NOT proportional to λ, and the drawing says so. The arrow length,
 * the particle size and the wave amplitude are also illustrative. All numbers shown come from the
 * snapshot and are exact.
 */

const COLORS = Object.freeze({
  background: '#090D16',
  axis: '#cbd5e1',
  tick: '#94a3b8',
  faint: '#64748b',
  wave: '#38bdf8',
  waveGlow: 'rgba(56, 189, 248, 0.55)',
  particle: '#22d3ee',
  velocity: '#f472b6',
  marker: '#fbbf24',
  trackBackground: '#1e293b',
  labelBackground: 'rgba(15, 23, 42, 0.88)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

const SUPERSCRIPT_DIGITS = Object.freeze({
  '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
});

/** "10⁻¹¹" for exponent −11. */
export function powerOfTenLabel(exponent) {
  return `10${String(exponent).split('').map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch).join('')}`;
}

/**
 * Position of `value` between `min` and `max` on a logarithmic axis, clamped to 0…1.
 * @param {number} value - Positive.
 * @param {number} min - Positive, less than `max`.
 * @param {number} max - Positive.
 * @returns {number}
 */
export function logFraction(value, min, max) {
  const t = (Math.log(value) - Math.log(min)) / (Math.log(max) - Math.log(min));
  return Math.min(1, Math.max(0, t));
}

/**
 * Wavelength drawn on screen, in pixels. Logarithmic in λ (see the file header): the shortest
 * simulated λ is drawn `minPx` wide and the longest `maxPx` wide, with equal ratios of λ giving
 * equal ratios of drawn width in between. Illustrative, not to scale.
 * @param {number} wavelength - λ in m.
 * @param {{ min: number, max: number }} wavelengthRange - Shortest and longest λ of the simulation (m).
 * @param {number} regionWidth - Width in px of the area the wave is drawn in.
 * @returns {number} Drawn wavelength in px.
 */
export function visualWavelengthPx(wavelength, wavelengthRange, regionWidth) {
  const minPx = Math.max(8, regionWidth * 0.045);
  const maxPx = Math.max(minPx * 2, regionWidth * 0.32);
  const t = logFraction(wavelength, wavelengthRange.min, wavelengthRange.max);
  return minPx * Math.pow(maxPx / minPx, t);
}

/**
 * Decade tick exponents that cover [min, max] on the λ axis, e.g. −11 … −8 for 10.4 pm … 7.27 nm.
 * @returns {number[]}
 */
export function decadeExponents(min, max) {
  const first = Math.floor(Math.log10(min));
  const last = Math.ceil(Math.log10(max));
  const exponents = [];
  for (let e = first; e <= last; e += 1) exponents.push(e);
  return exponents;
}

export class DeBroglieExplorerPlotter {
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

    // Vertical layout (px): info row, wave area, caption, axis.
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
      align: 'left'
    });
    this.r.drawLabel(`v = ${text.speed} ${units.speed}`, w - padX, 18, {
      font: `${compact ? 10.5 : 12}px ${FONT_MONO}`,
      color: COLORS.velocity,
      align: 'right'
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

    // Velocity arrow: its length follows the slider (illustrative, not proportional to v).
    const arrowStart = particleX + radius + 4;
    const arrowMax = Math.max(18, waveX0 - arrowStart - 10);
    const arrowLength = 14 + (arrowMax - 14) * snapshot.sliderFraction;
    this.r.drawArrow(arrowStart, midY, arrowStart + arrowLength, midY, COLORS.velocity, 2.4, 7);
    this.r.drawLabel('v', arrowStart + arrowLength / 2, midY - 14, {
      font: `italic bold 12px ${FONT_UI}`,
      color: COLORS.velocity
    });
  }

  #drawWave(snapshot, waveX0, waveX1, midY, amplitude, compact) {
    const ctx = this.ctx;
    const regionWidth = waveX1 - waveX0;
    const lambdaPx = visualWavelengthPx(snapshot.values.wavelength, snapshot.wavelengthRange, regionWidth);

    // Axis through the wave.
    this.r.drawLine(waveX0 - 6, midY, waveX1, midY, COLORS.faint, 1, [4, 4]);

    // The wave.
    ctx.save();
    ctx.beginPath();
    for (let x = waveX0; x <= waveX1; x += 1) {
      const y = midY - amplitude * Math.sin((2 * Math.PI * (x - waveX0)) / lambdaPx);
      if (x === waveX0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = COLORS.wave;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.shadowColor = COLORS.waveGlow;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();

    // One wavelength, crest to crest, labelled with the true λ.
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
    this.r.drawLabel(`λ = ${snapshot.text.wavelength} ${snapshot.units.wavelength}`, labelX, dimensionY - 14, {
      font: `bold ${compact ? 10.5 : 12}px ${FONT_MONO}`,
      color: COLORS.marker,
      bgColor: COLORS.labelBackground,
      borderColor: 'rgba(251, 191, 36, 0.45)',
      padding: 4
    });
  }

  #drawCaption(x, y, short) {
    this.r.drawLabel(
      short ? 'ภาพประกอบ ไม่ตรงสเกลจริง' : 'ภาพประกอบ: ความยาวคลื่นที่วาดบนจอไม่ตรงสเกลจริง (ค่า λ ที่แสดงเป็นค่าจริง)',
      x,
      y,
      { font: `10.5px ${FONT_UI}`, color: COLORS.tick, align: 'left' }
    );
  }

  #drawWavelengthAxis(snapshot, x0, x1, y, compact) {
    const { min, max } = snapshot.wavelengthRange;
    const exponents = decadeExponents(min, max);
    const axisMin = Math.pow(10, exponents[0]);
    const axisMax = Math.pow(10, exponents[exponents.length - 1]);
    const xFor = (value) => x0 + logFraction(value, axisMin, axisMax) * (x1 - x0);

    this.r.drawLabel(
      compact ? 'ตำแหน่ง λ บนแกนลอการิทึม (m)' : 'ตำแหน่งของ λ บนแกนลอการิทึม (m) — แกนนี้เป็นสเกลจริง',
      x0,
      y - 20,
      { font: `10.5px ${FONT_UI}`, color: COLORS.tick, align: 'left' }
    );

    this.r.drawRoundedRect(x0, y - 3, x1 - x0, 6, 3, { fill: COLORS.trackBackground });

    // Range actually reachable with the speed slider.
    const rangeStart = xFor(min);
    const rangeEnd = xFor(max);
    this.r.drawRoundedRect(rangeStart, y - 3, Math.max(2, rangeEnd - rangeStart), 6, 3, { fill: 'rgba(56, 189, 248, 0.35)' });

    exponents.forEach((exponent, index) => {
      const x = xFor(Math.pow(10, exponent));
      this.r.drawLine(x, y - 7, x, y + 7, COLORS.tick, 1);
      const align = index === 0 ? 'left' : index === exponents.length - 1 ? 'right' : 'center';
      this.r.drawLabel(powerOfTenLabel(exponent), x, y + 18, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_MONO}`,
        color: COLORS.tick,
        align
      });
    });

    // Marker for the current λ.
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
}
