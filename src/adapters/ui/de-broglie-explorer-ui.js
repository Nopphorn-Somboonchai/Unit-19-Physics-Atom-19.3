/**
 * @file de-broglie-explorer-ui.js
 * @description UI Adapter for SIM01 — De Broglie Explorer. Binds the markup in `index.html`
 * (`#sim01`) to `DeBroglieExplorer`:
 *   - the speed slider (logarithmic position → speed),
 *   - a text field for typing an exact speed, validated by the application layer,
 *   - the reset button,
 *   - the live readouts (m, v, p, λ with units), the approximation status and the text summary.
 * It defines no physics: every value and message comes from the application snapshot.
 * DOM is written with textContent / attributes only (never innerHTML), as in the P01 adapters.
 *
 * Invalid typed input is never applied: the last valid speed stays on screen and an error
 * message is shown when the learner commits the text (Enter or leaving the field), so a speed
 * such as 5 000 000 can be typed digit by digit without a flashing error.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { DeBroglieExplorerPlotter } from '../canvas/de-broglie-plotter.js';
import {
  DeBroglieExplorer,
  EXPLORER_SPEED_RANGE,
  EXPLORER_UNITS,
  validateSpeedInput
} from '../../application/de-broglie-explorer.js';
import { formatSignificant } from '../../utils/format.js';

const NOTE_BOX_BASE = 'flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed';

const NOTE_STYLES = Object.freeze({
  info: {
    box: 'bg-sky-50 border-sky-200 text-sky-900',
    icon: 'fa-solid fa-circle-info text-sky-600'
  },
  warning: {
    box: 'bg-amber-50 border-amber-300 text-amber-900',
    icon: 'fa-solid fa-triangle-exclamation text-amber-600'
  }
});

/** Keep a number such as "9.109 × 10⁻³¹" on one line when a narrow card wraps. */
const noBreak = (text) => text.replace(/ /g, ' ');

const INPUT_NORMAL_CLASSES = ['border-slate-300', 'focus:border-cyan-500'];
const INPUT_INVALID_CLASSES = ['border-red-500', 'focus:border-red-500'];

export class DeBroglieExplorerUIAdapter {
  /**
   * Wire SIM01 if its markup is present.
   * @param {Document} [root=document]
   * @returns {DeBroglieExplorer | null} The running explorer, or null when `#sim01` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('sim01');
    if (!host) return null;

    const canvas = host.querySelector('#sim01-canvas');
    const slider = host.querySelector('#sim01-speed-slider');
    const field = host.querySelector('#sim01-speed-input');
    const errorBox = host.querySelector('#sim01-speed-error');
    const resetButton = host.querySelector('#sim01-reset');
    const speedLabel = host.querySelector('#sim01-speed-label');
    const statusLabel = host.querySelector('#sim01-status-label');
    const noteBox = host.querySelector('#sim01-note');
    const noteIcon = host.querySelector('#sim01-note-icon');
    const noteText = host.querySelector('#sim01-note-text');
    const summary = host.querySelector('#sim01-summary');

    // Range limits shown next to the controls come from the application layer, not from the markup.
    const rangeText = {
      'speed-min': `${formatSignificant(EXPLORER_SPEED_RANGE.min, 3)} ${EXPLORER_UNITS.speed}`,
      'speed-max': `${formatSignificant(EXPLORER_SPEED_RANGE.max, 3)} ${EXPLORER_UNITS.speed}`
    };
    host.querySelectorAll('[data-sim01]').forEach((el) => {
      if (rangeText[el.dataset.sim01]) el.textContent = rangeText[el.dataset.sim01];
    });

    /** Who caused the current update, so the control the learner is using is never overwritten. */
    let source = 'init';

    const clearError = () => {
      errorBox.textContent = '';
      errorBox.classList.add('hidden');
      field.removeAttribute('aria-invalid');
      field.classList.remove(...INPUT_INVALID_CLASSES);
      field.classList.add(...INPUT_NORMAL_CLASSES);
    };

    const showError = (message, snapshot) => {
      errorBox.textContent =
        `${message} — ยังคงแสดงผลที่ v = ${noBreak(`${snapshot.text.speed} ${snapshot.units.speed}`)} (ค่าล่าสุดที่ใช้ได้)`;
      errorBox.classList.remove('hidden');
      field.setAttribute('aria-invalid', 'true');
      field.classList.remove(...INPUT_NORMAL_CLASSES);
      field.classList.add(...INPUT_INVALID_CLASSES);
    };

    const showSnapshot = (snapshot) => {
      host.querySelectorAll('[data-sim01-value]').forEach((el) => {
        el.textContent = noBreak(snapshot.text[el.dataset.sim01Value]);
      });
      host.querySelectorAll('[data-sim01-unit]').forEach((el) => {
        el.textContent = snapshot.units[el.dataset.sim01Unit];
      });

      const speedText = `${snapshot.text.speed} ${snapshot.units.speed}`;
      speedLabel.textContent = noBreak(speedText);
      slider.setAttribute('aria-valuetext', speedText);
      if (source !== 'slider') slider.value = String(Math.round(snapshot.sliderFraction * Number(slider.max)));
      if (source !== 'input') field.value = String(snapshot.values.speed);

      const style = NOTE_STYLES[snapshot.approximation.noteKind] ?? NOTE_STYLES.info;
      statusLabel.textContent = snapshot.approximation.statusLabelTh;
      noteBox.className = `${NOTE_BOX_BASE} ${style.box}`;
      noteIcon.className = `${style.icon} mt-0.5`;
      noteText.textContent = snapshot.approximation.noteTh;

      summary.textContent = snapshot.summaryTh;
      canvas.setAttribute('aria-label', `ภาพคลื่นสสาร: ${snapshot.summaryTh}`);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new DeBroglieExplorerPlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts and the text summary still work.
      console.warn('[DeBroglieExplorer] Canvas is not available; showing numbers only.', err);
    }

    const explorer = new DeBroglieExplorer({ plotter, onUpdate: showSnapshot });
    if (renderer) renderer.onResize = () => explorer.render();
    source = 'user';

    slider.addEventListener('input', () => {
      source = 'slider';
      explorer.setSpeedFromSlider(Number(slider.value) / Number(slider.max));
      clearError();
      source = 'user';
    });

    field.addEventListener('input', () => {
      const checked = validateSpeedInput(field.value);
      if (!checked.ok) return; // reported on commit, see the file header
      source = 'input';
      explorer.setSpeed(checked.speed);
      clearError();
      source = 'user';
    });

    field.addEventListener('change', () => {
      const checked = validateSpeedInput(field.value);
      if (checked.ok) return; // already applied by the input handler
      showError(checked.message, explorer.getSnapshot());
    });

    resetButton.addEventListener('click', () => {
      source = 'reset';
      explorer.reset();
      clearError();
      source = 'user';
    });

    return explorer;
  }
}
