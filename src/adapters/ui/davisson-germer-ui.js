/**
 * @file davisson-germer-ui.js
 * @description UI Adapter for INFO01 — the Davisson–Germer infographic. Binds the markup in
 * `index.html` (`#info01`) to `DavissonGermerExplorer`:
 *   - the accelerating-voltage slider and the detector-angle slider,
 *   - the reset button (back to the P01 case study: 54 V, detector at 50°),
 *   - the live readouts (V, E_k, p, λ, predicted angle, detector reading with units) and the text
 *     description of what the picture shows.
 * It defines no physics: every value and message comes from the application snapshot. The slider
 * limits are taken from the application constants, so the markup cannot drift from the model.
 * DOM is written with textContent / attributes only (never innerHTML), as in the other adapters.
 * There is no animation: the picture changes only when a control changes, so nothing runs in the
 * background and `prefers-reduced-motion` needs no special case.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { DavissonGermerPlotter } from '../canvas/davisson-germer-plotter.js';
import {
  DavissonGermerExplorer,
  VOLTAGE_RANGE,
  ANGLE_RANGE
} from '../../application/davisson-germer-explorer.js';

const noBreak = (text) => text.replace(/ /g, ' ');

export class DavissonGermerUIAdapter {
  /**
   * Wire INFO01 if its markup is present.
   * @param {Document} [root=document]
   * @returns {DavissonGermerExplorer | null} The explorer, or null when `#info01` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('info01');
    if (!host) return null;

    const canvas = host.querySelector('#info01-canvas');
    const voltageSlider = host.querySelector('#info01-voltage');
    const angleSlider = host.querySelector('#info01-angle');
    const resetButton = host.querySelector('#info01-reset');
    const voltageLabel = host.querySelector('#info01-voltage-label');
    const angleLabel = host.querySelector('#info01-angle-label');
    const description = host.querySelector('#info01-description');

    for (const [slider, range] of [[voltageSlider, VOLTAGE_RANGE], [angleSlider, ANGLE_RANGE]]) {
      slider.min = String(range.min);
      slider.max = String(range.max);
      slider.step = String(range.step);
    }
    host.querySelectorAll('[data-info01-range]').forEach((el) => {
      const [which, edge] = el.dataset.info01Range.split('-');
      const range = which === 'voltage' ? VOLTAGE_RANGE : ANGLE_RANGE;
      el.textContent = `${range[edge]} ${which === 'voltage' ? 'V' : '°'}`;
    });

    /** Who caused the current update, so the control the learner is using is never overwritten. */
    let source = 'init';

    const showSnapshot = (snapshot) => {
      host.querySelectorAll('[data-info01-value]').forEach((el) => {
        const next = noBreak(snapshot.text[el.dataset.info01Value]);
        if (el.textContent !== next) el.textContent = next;
      });
      host.querySelectorAll('[data-info01-unit]').forEach((el) => {
        const next = snapshot.units[el.dataset.info01Unit];
        if (el.textContent !== next) el.textContent = next;
      });

      const voltageText = `${snapshot.text.voltage} V`;
      const angleText = `${snapshot.text.detectorAngle}°`;
      voltageLabel.textContent = noBreak(voltageText);
      angleLabel.textContent = noBreak(angleText);
      voltageSlider.setAttribute('aria-valuetext', `${snapshot.text.voltage} โวลต์`);
      angleSlider.setAttribute('aria-valuetext', `${snapshot.text.detectorAngle} องศา`);
      if (source !== 'voltage') voltageSlider.value = String(snapshot.values.voltage);
      if (source !== 'angle') angleSlider.value = String(snapshot.values.detectorAngle);

      if (description.textContent !== snapshot.descriptionTh) description.textContent = snapshot.descriptionTh;
      host.dataset.detectorStatus = snapshot.detector.status;

      const label = `ภาพการทดลองของเดวิสสัน–เจอร์เมอร์: ${snapshot.summaryTh}. ตัวตรวจจับที่ φ = ${snapshot.text.detectorAngle}° อ่านค่าสัมพัทธ์ ${snapshot.text.reading}`;
      if (canvas.getAttribute('aria-label') !== label) canvas.setAttribute('aria-label', label);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new DavissonGermerPlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts and the text description still work.
      console.warn('[DavissonGermer] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new DavissonGermerExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();
    source = 'user';

    voltageSlider.addEventListener('input', () => {
      source = 'voltage';
      explorer.setVoltage(voltageSlider.value);
      source = 'user';
    });

    angleSlider.addEventListener('input', () => {
      source = 'angle';
      explorer.setDetectorAngle(angleSlider.value);
      source = 'user';
    });

    resetButton.addEventListener('click', () => {
      source = 'reset';
      explorer.reset();
      source = 'user';
    });

    return explorer;
  }
}
