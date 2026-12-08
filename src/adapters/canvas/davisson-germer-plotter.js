/**
 * @file davisson-germer-plotter.js
 * @description Canvas 2D plotter for INFO01 — the Davisson–Germer infographic. It only DRAWS the
 * snapshot built by `src/application/davisson-germer-explorer.js`; it never calculates physics
 * (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels (`CanvasRenderer` already applies the device-pixel-ratio transform).
 *
 * What is drawn
 * -------------
 *  Panel A — the apparatus (side view):
 *    - the electron gun (top) with the accelerating voltage V,
 *    - the electron beam drawn as a wave travelling down the surface normal to the crystal,
 *    - the nickel crystal with its top layer of atom rows, the row spacing D marked,
 *    - the circular track of the movable detector (20° … 90°), the detector itself at φ,
 *    - the direction of the predicted first-order maximum (dashed).
 *  Panel B — a graph of the relative detector reading against φ, the detector position, the
 *    predicted maxima and, only at 54 V, the angle of the 1927 measurement.
 *  Layout: side by side when the canvas is wide, one above the other on a phone.
 *
 * Visual scale (documented, as Simulation-Standards.md requires): the wavelength of the drawn beam
 * and the spacing D of the drawn atom rows share ONE scale (λ/D is drawn true), so the learner can
 * see whether λ is shorter or longer than D. Everything else — the size of the gun, the crystal,
 * the atoms, the track radius and the beam length — is illustrative, and the drawing says so.
 * The curve's shape is illustrative as well; only the peak positions are computed.
 */

const COLORS = Object.freeze({
  background: '#090D16',
  panel: '#0f172a',
  panelBorder: '#1e293b',
  axis: '#cbd5e1',
  tick: '#94a3b8',
  faint: '#64748b',
  gun: '#475569',
  gunEdge: '#94a3b8',
  crystal: '#334155',
  crystalEdge: '#64748b',
  atom: '#fbbf24',
  atomEdge: '#b45309',
  beam: '#38bdf8',
  beamGlow: 'rgba(56, 189, 248, 0.55)',
  prediction: '#f472b6',
  detector: '#fbbf24',
  curve: '#22d3ee',
  curveFill: 'rgba(34, 211, 238, 0.14)',
  title: '#67e8f9',
  historical: '#a7f3d0',
  labelBackground: 'rgba(15, 23, 42, 0.92)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Canvases at least this wide (CSS px) use the side-by-side layout. */
export const WIDE_LAYOUT_MIN_WIDTH = 760;

/**
 * Split the canvas into the apparatus panel (A) and the graph panel (B).
 * @param {number} width - Canvas width in CSS px.
 * @param {number} height - Canvas height in CSS px.
 * @returns {{ wide: boolean,
 *             apparatus: { x0: number, y0: number, x1: number, y1: number },
 *             graph: { x0: number, y0: number, x1: number, y1: number } }}
 */
export function splitLayout(width, height) {
  const pad = width < 420 ? 8 : 14;
  const gap = 10;
  if (width >= WIDE_LAYOUT_MIN_WIDTH) {
    const panelWidth = (width - 2 * pad - gap) / 2;
    return {
      wide: true,
      apparatus: { x0: pad, y0: pad, x1: pad + panelWidth, y1: height - pad },
      graph: { x0: pad + panelWidth + gap, y0: pad, x1: width - pad, y1: height - pad }
    };
  }
  // Stacked: the apparatus is as tall as its drawing needs (radius from the width), the graph gets the rest.
  const panelWidth = width - 2 * pad;
  const radius = Math.min(172, panelWidth / 2 - 50);
  const apparatusHeight = clamp(radius + 128, 220, height * 0.62);
  return {
    wide: false,
    apparatus: { x0: pad, y0: pad, x1: width - pad, y1: pad + apparatusHeight },
    graph: { x0: pad, y0: pad + apparatusHeight + gap, x1: width - pad, y1: height - pad }
  };
}

/**
 * Where the detector sits on its circular track.
 * @param {number} originX - x of the point where the beam meets the crystal.
 * @param {number} originY - y of that point.
 * @param {number} radius - Track radius in px.
 * @param {number} angleDeg - φ, measured from the beam line (straight up) towards the right.
 * @returns {{ x: number, y: number }}
 */
export function detectorPosition(originX, originY, radius, angleDeg) {
  const phi = toRadians(angleDeg);
  return { x: originX + radius * Math.sin(phi), y: originY - radius * Math.cos(phi) };
}

/**
 * Map an angle to an x coordinate on the graph (linear, clamped to the window).
 * @returns {number}
 */
export function angleToX(angleDeg, minDeg, maxDeg, x0, x1) {
  const t = clamp((angleDeg - minDeg) / (maxDeg - minDeg), 0, 1);
  return x0 + t * (x1 - x0);
}

/**
 * Map a relative reading (0 … 1.1) to a y coordinate on the graph.
 * @returns {number}
 */
export function readingToY(reading, yBottom, yTop) {
  const t = clamp(reading / 1.1, 0, 1);
  return yBottom - t * (yBottom - yTop);
}

/**
 * Drawn wavelength in px. λ and the row spacing D share one scale, so this is
 * (λ / D) × (drawn spacing). Not clamped: a longer λ is drawn longer.
 * @param {number} wavelengthToSpacing - λ / D.
 * @param {number} spacingPx - Drawn row spacing in px.
 * @returns {number}
 */
export function drawnWavelength(wavelengthToSpacing, spacingPx) {
  return wavelengthToSpacing * spacingPx;
}

export class DavissonGermerPlotter {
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
    this.r.clear(COLORS.background);
    const layout = splitLayout(w, h);
    this.#drawApparatus(snapshot, layout.apparatus);
    this.#drawGraph(snapshot, layout.graph);
  }

  #panel(box, title) {
    const { x0, y0, x1, y1 } = box;
    this.r.drawRoundedRect(x0, y0, x1 - x0, y1 - y0, 10, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    this.r.drawLabel(title, x0 + 10, y0 + 15, {
      font: `bold ${x1 - x0 < 360 ? 11 : 12}px ${FONT_UI}`,
      color: COLORS.title,
      align: 'left'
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

    this.#panel(box, compact ? 'ภาพการทดลอง (ไม่ตรงสเกลจริง)' : 'ภาพการทดลอง (ไม่ตรงสเกลจริง ยกเว้น λ กับ D)');

    const cx = x0 + pw / 2;
    const crystalHeight = 30;
    const surfaceY = y1 - crystalHeight - 14;
    const gunHeight = 30;
    const gunGap = 8;
    const spacingPx = clamp(pw * 0.085, 18, 34);
    const atomRadius = Math.min(7, spacingPx * 0.3);
    const originX = cx;
    const originY = surfaceY - atomRadius;

    const radiusByWidth = pw / 2 - (compact ? 46 : 54);
    const radiusByHeight = originY - (y0 + 30) - gunHeight - gunGap;
    const radius = clamp(Math.min(radiusByWidth, radiusByHeight, 230), 60, 230);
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

    this.r.drawRoundedRect(left, surfaceY, right - left, height, 4, { fill: COLORS.crystal, stroke: COLORS.crystalEdge });

    // Top layer of atoms: parallel rows seen end-on, D apart.
    ctx.save();
    ctx.fillStyle = COLORS.atom;
    ctx.strokeStyle = COLORS.atomEdge;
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

    // The row spacing D, measured between two neighbouring rows to the left of the beam.
    // (Further left on a narrow panel, so the label never touches the beam.)
    const rowB = compact ? -3 : -2;
    const xA = cx + (rowB - 1 + 0.5) * spacingPx;
    const xB = cx + (rowB + 0.5) * spacingPx;
    const dimensionY = surfaceY - atomRadius - 11;
    this.r.drawLine(xA, surfaceY - atomRadius - 2, xA, dimensionY - 4, COLORS.atom, 1, [2, 2]);
    this.r.drawLine(xB, surfaceY - atomRadius - 2, xB, dimensionY - 4, COLORS.atom, 1, [2, 2]);
    this.r.drawArrow(xA + 1, dimensionY, xB - 1, dimensionY, COLORS.atom, 1.4, 4);
    this.r.drawArrow(xB - 1, dimensionY, xA + 1, dimensionY, COLORS.atom, 1.4, 4);
    this.r.drawLabel(`D = ${text.rowSpacing} ${units.rowSpacing}`, (xA + xB) / 2, dimensionY - 12, {
      font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
      color: COLORS.atom,
      bgColor: COLORS.labelBackground,
      padding: 2
    });

    this.r.drawLabel(compact ? 'ผลึกนิกเกิล (Ni)' : 'ผลึกนิกเกิล (Nickel crystal)', cx, surfaceY + height / 2 + 5, {
      font: `bold ${compact ? 11 : 12}px ${FONT_UI}`,
      color: '#e2e8f0'
    });
  }

  #drawTrack(originX, originY, radius, snapshot) {
    const ctx = this.ctx;
    const { min, max } = snapshot.angleRange;

    ctx.save();
    ctx.beginPath();
    ctx.arc(originX, originY, radius, -Math.PI / 2 + toRadians(min), -Math.PI / 2 + toRadians(max));
    ctx.strokeStyle = COLORS.faint;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();

    for (let angle = min; angle <= max; angle += 10) {
      const inner = detectorPosition(originX, originY, radius - 4, angle);
      const outer = detectorPosition(originX, originY, radius + 4, angle);
      this.r.drawLine(inner.x, inner.y, outer.x, outer.y, COLORS.faint, 1);
    }
  }

  #drawGun(cx, gunTop, gunHeight, text, compact) {
    const ctx = this.ctx;
    const bodyWidth = compact ? 34 : 40;
    this.r.drawRoundedRect(cx - bodyWidth / 2, gunTop, bodyWidth, gunHeight, 5, { fill: COLORS.gun, stroke: COLORS.gunEdge });

    // Heated filament (the source of the electrons) inside the gun.
    ctx.save();
    ctx.beginPath();
    const fy = gunTop + 9;
    ctx.moveTo(cx - 9, fy);
    for (let i = 0; i < 6; i += 1) ctx.lineTo(cx - 9 + (i + 1) * 3, fy + (i % 2 === 0 ? -4 : 4));
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 1.6;
    ctx.shadowColor = '#fb923c';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();

    // Accelerating plates and the beam opening.
    this.r.drawLine(cx - 12, gunTop + gunHeight - 8, cx + 12, gunTop + gunHeight - 8, COLORS.gunEdge, 1.5);
    this.r.drawLine(cx - 12, gunTop + gunHeight - 3, cx - 3, gunTop + gunHeight - 3, COLORS.gunEdge, 1.5);
    this.r.drawLine(cx + 3, gunTop + gunHeight - 3, cx + 12, gunTop + gunHeight - 3, COLORS.gunEdge, 1.5);

    const labelX = cx - bodyWidth / 2 - 8;
    this.r.drawLabel(compact ? 'ปืนอิเล็กตรอน' : 'ปืนอิเล็กตรอน (Electron gun)', labelX, gunTop + 8, {
      font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`,
      color: '#e2e8f0',
      align: 'right'
    });
    this.r.drawLabel(`เร่งด้วย V = ${text.voltage} V`, labelX, gunTop + 24, {
      font: `bold ${compact ? 10.5 : 11.5}px ${FONT_MONO}`,
      color: COLORS.detector,
      align: 'right'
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
      const x = cx + amplitude * Math.sin((2 * Math.PI * s) / lambdaPx);
      const y = beamTop + s;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = COLORS.beam;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.shadowColor = COLORS.beamGlow;
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.restore();
    this.r.drawArrow(cx, beamBottom - 8, cx, beamBottom, COLORS.beam, 2, 7);

    // One wavelength, measured trough to trough on the left side of the beam.
    const wavesFit = Math.floor((length - 8) / lambdaPx);
    if (wavesFit >= 1) {
      // Measure in the upper part of the beam, away from the crystal's own labels.
      const startS = 0.75 * lambdaPx + Math.floor(wavesFit * 0.3) * lambdaPx;
      const endS = startS + lambdaPx;
      if (endS < length - 4) {
        const xGuide = cx - amplitude - 10;
        const y1 = beamTop + startS;
        const y2 = beamTop + endS;
        this.r.drawLine(cx - amplitude - 1, y1, xGuide - 4, y1, COLORS.title, 1, [2, 2]);
        this.r.drawLine(cx - amplitude - 1, y2, xGuide - 4, y2, COLORS.title, 1, [2, 2]);
        this.r.drawArrow(xGuide, y1 + 1, xGuide, y2 - 1, COLORS.title, 1.4, Math.min(5, lambdaPx / 4));
        this.r.drawArrow(xGuide, y2 - 1, xGuide, y1 + 1, COLORS.title, 1.4, Math.min(5, lambdaPx / 4));
        this.r.drawLabel(`λ = ${text.wavelength} ${units.wavelength}`, xGuide - 7, (y1 + y2) / 2, {
          font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
          color: COLORS.title,
          align: 'right',
          bgColor: COLORS.labelBackground,
          padding: 2
        });
      }
    }
  }

  #drawPrediction(originX, originY, radius, maxima) {
    for (const maximum of maxima) {
      if (!maximum.inWindow) continue;
      const end = detectorPosition(originX, originY, radius, maximum.angleDeg);
      this.r.drawLine(originX, originY, end.x, end.y, COLORS.prediction, 1.6, [6, 4]);
      const label = detectorPosition(originX, originY, radius * 0.8, maximum.angleDeg);
      this.r.drawLabel(`ทำนาย ${maximum.angleDeg.toFixed(1)}°`, label.x, label.y, {
        font: `bold 10.5px ${FONT_MONO}`,
        color: COLORS.prediction,
        bgColor: COLORS.labelBackground,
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

    // Line of sight from the crystal to the detector and the angle φ from the beam line.
    this.r.drawLine(originX, originY, position.x, position.y, COLORS.detector, 1, [2, 3]);
    const arcRadius = Math.min(34, radius * 0.3);
    ctx.save();
    ctx.beginPath();
    ctx.arc(originX, originY, arcRadius, -Math.PI / 2, -Math.PI / 2 + toRadians(angle));
    ctx.strokeStyle = COLORS.detector;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    // Just the symbol φ beside the arc: the wedge between the beam and the detector line is too
    // narrow for a number at small angles. The value is written on the detector's name tag.
    const phiLabel = detectorPosition(originX, originY, arcRadius + 9, angle / 2);
    this.r.drawLabel('φ', phiLabel.x, phiLabel.y, {
      font: `italic bold ${compact ? 11 : 12}px ${FONT_UI}`,
      color: COLORS.detector
    });

    // The detector: a small cylinder facing the crystal; it glows more when the reading is higher.
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(toRadians(angle));
    ctx.shadowColor = COLORS.detector;
    ctx.shadowBlur = 3 + 20 * reading;
    ctx.fillStyle = COLORS.detector;
    ctx.fillRect(-8, -13, 16, 26);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, 6, 10, 5);
    ctx.restore();

    // Name tag of the detector, outside the track. It stays clear of the gun (to the right of it at
    // small angles) and is moved up where it would leave the panel (large angles).
    const out = detectorPosition(originX, originY, radius + 30, angle);
    const half = compact ? 48 : 54;
    const wanted = Math.max(out.x, originX + 26 + half);
    const labelX = clamp(wanted, bounds.x0 + half + 4, bounds.x1 - half - 4);
    const labelY = labelX < out.x - 1 ? out.y - 26 : out.y;
    this.r.drawLabel(`ตัวตรวจจับ φ = ${text.detectorAngle}°`, labelX, labelY, {
      font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`,
      color: COLORS.detector,
      bgColor: COLORS.labelBackground,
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

    this.#panel(box, compact ? 'กระแสที่ตัวตรวจจับอ่านได้ เทียบกับมุม φ' : 'กระแสที่ตัวตรวจจับอ่านได้ (สัมพัทธ์) เทียบกับมุม φ');

    const left = x0 + 54;
    const right = x1 - 14;
    const top = y0 + 64;
    const bottom = y1 - 64;
    const xOf = (angle) => angleToX(angle, angleRange.min, angleRange.max, left, right);
    const yOf = (reading) => readingToY(reading, bottom, top);

    // Axes and grid.
    this.r.drawLine(left, bottom, right, bottom, COLORS.axis, 1.2);
    this.r.drawLine(left, bottom, left, top - 4, COLORS.axis, 1.2);
    for (const level of [0, 0.5, 1]) {
      const y = yOf(level);
      this.r.drawLine(left - 4, y, left, y, COLORS.tick, 1);
      if (level > 0) this.r.drawLine(left, y, right, y, 'rgba(148, 163, 184, 0.18)', 1);
      this.r.drawLabel(String(level), left - 8, y, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_MONO}`,
        color: COLORS.tick,
        align: 'right'
      });
    }
    for (let angle = angleRange.min; angle <= angleRange.max; angle += 10) {
      const x = xOf(angle);
      this.r.drawLine(x, bottom, x, bottom + 4, COLORS.tick, 1);
      this.r.drawLabel(String(angle), x, bottom + 15, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_MONO}`,
        color: COLORS.tick
      });
    }
    this.r.drawLabel('มุมของตัวตรวจจับ φ (องศา)', (left + right) / 2, bottom + 31, {
      font: `${compact ? 10.5 : 11}px ${FONT_UI}`,
      color: COLORS.tick
    });
    ctx.save();
    ctx.translate(x0 + 13, (top + bottom) / 2);
    ctx.rotate(-Math.PI / 2);
    this.r.drawLabel('กระแสสัมพัทธ์', 0, 0, { font: `${compact ? 10 : 11}px ${FONT_UI}`, color: COLORS.tick });
    ctx.restore();

    // The curve, filled to the axis.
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
    ctx.fillStyle = COLORS.curveFill;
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
    ctx.strokeStyle = COLORS.curve;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    // Predicted maxima.
    for (const maximum of maxima) {
      if (!maximum.inWindow) continue;
      const x = xOf(maximum.angleDeg);
      this.r.drawLine(x, bottom, x, top - 4, COLORS.prediction, 1.4, [5, 4]);
      this.r.drawLabel(`ทำนาย ${maximum.angleDeg.toFixed(1)}°`, clamp(x, left + 34, right - 34), top - 12, {
        font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
        color: COLORS.prediction
      });
    }

    // Detector position and its reading.
    const detectorX = xOf(values.detectorAngle);
    const detectorY = yOf(values.reading);
    this.r.drawLine(detectorX, bottom, detectorX, top - 4, COLORS.detector, 1.6);
    ctx.save();
    ctx.beginPath();
    ctx.arc(detectorX, detectorY, 5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.detector;
    ctx.shadowColor = COLORS.detector;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
    this.r.drawLabel(`ตัวตรวจจับ φ = ${text.detectorAngle}° · อ่านได้ ${text.reading}`, x1 - 10, y0 + 36, {
      font: `bold ${compact ? 10 : 11}px ${FONT_MONO}`,
      color: COLORS.detector,
      align: 'right',
      bgColor: COLORS.labelBackground,
      padding: 3
    });

    // The 1927 measurement, shown only for the 54 V case study.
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
      ctx.fillStyle = COLORS.panel;
      ctx.fill();
      ctx.strokeStyle = COLORS.historical;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
      this.r.drawLabel(`◇ ผลทดลองปี 1927 ≈ ${historical.peakAngleDeg}°`, clamp(x, left + 80, right - 80), bottom + 49, {
        font: `bold ${compact ? 10 : 11}px ${FONT_UI}`,
        color: COLORS.historical
      });
    }

    if (maxima.every((m) => !m.inWindow)) {
      this.r.drawLabel('ไม่มียอดการเลี้ยวเบน (λ > D)', (left + right) / 2, (top + bottom) / 2 - 10, {
        font: `bold ${compact ? 11 : 12}px ${FONT_UI}`,
        color: COLORS.prediction,
        bgColor: COLORS.labelBackground,
        padding: 4
      });
    }
  }
}
