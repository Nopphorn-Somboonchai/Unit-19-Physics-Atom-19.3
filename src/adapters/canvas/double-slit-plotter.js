/**
 * @file double-slit-plotter.js
 * @description Canvas 2D plotter for SIM02 — double-slit experiment with single electrons. It only
 * DRAWS the snapshot built by `src/application/double-slit-explorer.js`; it never calculates
 * physics (Canvas-Guidelines.md).
 *
 * Coordinate system: origin at the top-left of the canvas, x to the right, y downwards, in CSS
 * pixels (`CanvasRenderer` already applies the device-pixel-ratio transform).
 *
 * Two panels, top to bottom:
 *  A. Schematic side view: electron source → barrier with two slits → circular wavefronts from
 *     each slit (they overlap and interfere) → detector screen, with the intensity curve I(y)
 *     beside the screen and a marker at the latest detection.
 *     The geometry, the wavefront spacing and the wave motion are SCHEMATIC (not to scale) and
 *     the drawing says so. No electron path is drawn: a single electron has no known route.
 *  B. Front view of the detector screen: one dot per detected electron (to scale along y),
 *     and below it a histogram of the counts with the theoretical curve drawn over it.
 *     The horizontal axis of panel B is to scale (fringe orders m = 0, ±1, ±2, …).
 */

const COLORS = Object.freeze({
  background: '#090D16',
  panel: '#0f172a',
  panelBorder: '#1e293b',
  axis: '#cbd5e1',
  tick: '#94a3b8',
  faint: '#64748b',
  wave: 'rgba(56, 189, 248, 0.5)',
  incoming: 'rgba(56, 189, 248, 0.32)',
  barrier: '#64748b',
  source: '#22d3ee',
  screen: '#e2e8f0',
  profile: '#fbbf24',
  profileFill: 'rgba(251, 191, 36, 0.18)',
  dot: 'rgba(34, 211, 238, 0.9)',
  latest: '#f472b6',
  bar: 'rgba(56, 189, 248, 0.55)',
  curve: '#fbbf24',
  labelBackground: 'rgba(15, 23, 42, 0.88)'
});

const FONT_UI = 'Prompt, Sarabun, sans-serif';
const FONT_MONO = 'Fira Code, monospace';

/**
 * Map a screen height y (m) to a horizontal pixel position inside [x0, x1].
 * @param {number} y - Height in m, between −halfWidth and +halfWidth (values outside are clamped).
 * @param {number} halfWidth - Half-width of the detector in m (> 0).
 * @param {number} x0
 * @param {number} x1
 * @returns {number}
 */
export function screenPositionToX(y, halfWidth, x0, x1) {
  const t = Math.min(1, Math.max(0, (y + halfWidth) / (2 * halfWidth)));
  return x0 + t * (x1 - x0);
}

/**
 * Radii (px) of the wavefront arcs: evenly spaced, moving outwards with `phase` (0…1).
 * @param {number} phase - 0 ≤ phase < 1 (one step = one spacing).
 * @param {number} spacing - Schematic wavefront spacing in px (> 0).
 * @param {number} maxRadius - Largest radius to draw in px.
 * @returns {number[]}
 */
export function wavefrontRadii(phase, spacing, maxRadius) {
  const radii = [];
  for (let r = phase * spacing; r <= maxRadius; r += spacing) {
    if (r > 0.5) radii.push(r);
  }
  return radii;
}

/** Round a pixel value to a nice tick step list for the fringe-order axis. */
export function fringeOrderTicks(halfWidthInFringes, step) {
  const ticks = [];
  const limit = Math.floor(halfWidthInFringes);
  for (let m = -limit; m <= limit; m += 1) {
    if (m % step === 0) ticks.push(m);
  }
  return ticks;
}

export class DoubleSlitPlotter {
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

    this.r.clear(COLORS.background);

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
      compact ? 'ภาพประกอบ (ไม่ตรงสเกลจริง)' : 'ภาพประกอบด้านข้าง — ไม่ตรงสเกลจริง',
      padX,
      14,
      { font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`, color: COLORS.tick, align: 'left' }
    );

    // Electron source.
    ctx.save();
    ctx.shadowColor = COLORS.source;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(sourceX, midY, compact ? 7 : 9, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.source;
    ctx.fill();
    ctx.restore();
    this.r.drawLabel(compact ? 'e⁻' : 'แหล่งอิเล็กตรอน', sourceX - (compact ? 6 : 14), bottom + 14, {
      font: `${compact ? 10 : 10.5}px ${FONT_UI}`,
      color: COLORS.source,
      align: 'left'
    });

    // Incoming (plane) wavefronts between the source and the barrier.
    ctx.save();
    ctx.beginPath();
    ctx.rect(sourceX + 12, top, barrierX - sourceX - 12, bottom - top);
    ctx.clip();
    ctx.strokeStyle = COLORS.incoming;
    ctx.lineWidth = 1.4;
    for (let x = barrierX - (1 - snapshot.wavePhase) * spacing; x > sourceX + 12; x -= spacing) {
      ctx.beginPath();
      ctx.moveTo(x, top + 4);
      ctx.lineTo(x, bottom - 4);
      ctx.stroke();
    }
    ctx.restore();

    // Circular wavefronts from each slit, clipped to the region between barrier and screen.
    const slitYs = [midY - slitGap / 2, midY + slitGap / 2];
    const maxRadius = Math.hypot(screenX - barrierX, bottom - top);
    ctx.save();
    ctx.beginPath();
    ctx.rect(barrierX + 2, top, screenX - barrierX - 2, bottom - top);
    ctx.clip();
    ctx.strokeStyle = COLORS.wave;
    ctx.lineWidth = 1.2;
    for (const slitY of slitYs) {
      for (const radius of wavefrontRadii(snapshot.wavePhase, spacing, maxRadius)) {
        ctx.beginPath();
        ctx.arc(barrierX, slitY, radius, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Barrier with two slits.
    const barrierWidth = 5;
    ctx.save();
    ctx.fillStyle = COLORS.barrier;
    const gaps = slitYs.map((y) => [y - slitHalf, y + slitHalf]);
    let cursor = top;
    for (const [gapTop, gapBottom] of gaps) {
      ctx.fillRect(barrierX - barrierWidth / 2, cursor, barrierWidth, gapTop - cursor);
      cursor = gapBottom;
    }
    ctx.fillRect(barrierX - barrierWidth / 2, cursor, barrierWidth, bottom - cursor);
    ctx.restore();
    this.r.drawLabel(compact ? '2 ช่อง' : 'สองช่องแคบ', barrierX, bottom + 14, {
      font: `${compact ? 10 : 10.5}px ${FONT_UI}`,
      color: COLORS.tick
    });

    // Detector screen, the intensity curve beside it and the latest detection.
    this.r.drawLine(screenX, top, screenX, bottom, COLORS.screen, 3);
    this.r.drawLabel('ฉาก', screenX, bottom + 14, {
      font: `${compact ? 10 : 10.5}px ${FONT_UI}`,
      color: COLORS.tick
    });

    const half = snapshot.values.halfWidth;
    const yToPx = (y) => midY + ((y / half) * (bottom - top - 8)) / 2;
    const profile = snapshot.profile;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(screenX + 4, yToPx(-half));
    for (let i = 0; i < profile.length; i += 1) {
      const y = -half + ((i + 0.5) / profile.length) * 2 * half;
      ctx.lineTo(screenX + 4 + profile[i] * profileWidth, yToPx(y));
    }
    ctx.lineTo(screenX + 4, yToPx(half));
    ctx.closePath();
    ctx.fillStyle = COLORS.profileFill;
    ctx.fill();
    ctx.strokeStyle = COLORS.profile;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    this.r.drawLabel('I(y)', screenX + 4 + profileWidth / 2, bottom + 14, {
      font: `italic ${compact ? 10 : 10.5}px ${FONT_UI}`,
      color: COLORS.profile
    });

    if (snapshot.lastHeight !== null) {
      const y = yToPx(snapshot.lastHeight);
      ctx.save();
      ctx.shadowColor = COLORS.latest;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(screenX, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.latest;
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
      compact
        ? `จุด 1 จุด = e⁻ 1 ตัว · ตรวจพบ ${snapshot.count} ตัว`
        : `ฉากตรวจจับ (มองตรงหน้า): จุด 1 จุด = อิเล็กตรอน 1 ตัว · ตรวจพบแล้ว ${snapshot.count} ตัว`,
      padX,
      top - 14,
      { font: `bold ${compact ? 10.5 : 11.5}px ${FONT_UI}`, color: COLORS.axis, align: 'left' }
    );

    const available = bottom - top;
    const stripHeight = Math.max(46, Math.round(available * 0.34));
    const axisHeight = compact ? 34 : 38;
    const histTop = top + stripHeight + 10;
    const histBottom = bottom - axisHeight;

    // Screen strip with one dot per detected electron.
    this.r.drawRoundedRect(x0, top, x1 - x0, stripHeight, 4, { fill: COLORS.panel, stroke: COLORS.panelBorder });
    const { heights, across, count } = snapshot.hits;
    const size = compact ? 2 : 2.4;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < count; i += 1) {
      const x = xFor(heights[i]);
      const y = top + 4 + across[i] * (stripHeight - 8);
      ctx.rect(x - size / 2, y - size / 2, size, size);
    }
    ctx.fillStyle = COLORS.dot;
    ctx.fill();
    ctx.restore();

    if (snapshot.lastHeight !== null) {
      const latestY = top + 4 + across[count - 1] * (stripHeight - 8);
      ctx.save();
      ctx.beginPath();
      ctx.arc(xFor(snapshot.lastHeight), latestY, 5, 0, Math.PI * 2);
      ctx.strokeStyle = COLORS.latest;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // Histogram of counts with the theoretical curve.
    const { counts, expectedShare, bins } = snapshot.histogram;
    const total = snapshot.count;
    let peak = 5;
    for (let i = 0; i < bins; i += 1) peak = Math.max(peak, counts[i], expectedShare[i] * total);
    const yFor = (value) => histBottom - (value / peak) * (histBottom - histTop - 4);
    const binWidthPx = (x1 - x0) / bins;

    this.r.drawLine(x0, histBottom, x1, histBottom, COLORS.faint, 1);
    ctx.save();
    ctx.fillStyle = COLORS.bar;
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
      ctx.strokeStyle = COLORS.curve;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // Axis: fringe orders m, which is to scale (m Δy from the centre).
    const step = compact ? 2 : 1;
    for (const m of fringeOrderTicks(half / spacingM, step)) {
      const x = xFor(m * spacingM);
      this.r.drawLine(x, histBottom, x, histBottom + 5, COLORS.tick, 1);
      this.r.drawLabel(m === 0 ? '0' : String(m), x, histBottom + 14, {
        font: `${compact ? 9.5 : 10.5}px ${FONT_MONO}`,
        color: COLORS.tick
      });
    }
    this.r.drawLabel(
      compact ? 'ตำแหน่งบนฉาก (หน่วย Δy)' : 'ตำแหน่งบนฉาก วัดเป็นจำนวนเท่าของระยะห่างริ้ว Δy (0 = กึ่งกลาง) — แกนนี้เป็นสเกลจริง',
      x0,
      histBottom + 29,
      { font: `${compact ? 10 : 10.5}px ${FONT_UI}`, color: COLORS.tick, align: 'left' }
    );

    const legendX = x1;
    this.r.drawLabel('— ค่าที่คาดจากทฤษฎี', legendX, histTop + 6, {
      font: `${compact ? 9.5 : 10.5}px ${FONT_UI}`,
      color: COLORS.curve,
      align: 'right'
    });
    this.r.drawLabel('▮ จำนวนที่ตรวจพบ', legendX, histTop + 21, {
      font: `${compact ? 9.5 : 10.5}px ${FONT_UI}`,
      color: COLORS.bar,
      align: 'right'
    });
  }
}
