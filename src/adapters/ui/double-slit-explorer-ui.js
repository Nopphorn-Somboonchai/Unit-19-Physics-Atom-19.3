/**
 * @file double-slit-explorer-ui.js
 * @description UI Adapter for SIM02 — Wave–Particle Duality Explorer (double-slit experiment).
 * Binds the markup in `index.html` (`#sim02`) to `DoubleSlitExplorer`:
 *   - the Start / Pause / Reset buttons (enabled and disabled from the application snapshot),
 *   - the live readouts (electron count, λ, d, a, L, Δy with units), the run status and the text
 *     description of what the picture shows,
 *   - the animation loop: it measures the time between animation frames and passes it to
 *     `explorer.advance(dt)`. The loop runs only while the simulation is running AND on screen;
 *     it stops on Pause, when the run finishes, and when the Simulations page is hidden
 *     (the run is then paused, so nothing keeps running unseen).
 * It defines no physics: every value and message comes from the application snapshot.
 * DOM is written with textContent / attributes only (never innerHTML), as in the P01 adapters.
 *
 * Accessibility: the description (`#sim02-description`, polite live region) is written only when its
 * text changes — i.e. when the run status or the stage changes, not for every electron — so a
 * screen reader is not flooded. The count has its own readout. Buttons that cannot be used are
 * `disabled`; focus moves to the partner button when the pressed one becomes disabled.
 * The schematic wave motion is switched off when the user prefers reduced motion.
 */

import { CanvasRenderer } from '../canvas/canvas-renderer.js';
import { DoubleSlitPlotter } from '../canvas/double-slit-plotter.js';
import { DoubleSlitExplorer } from '../../application/double-slit-explorer.js';

const noBreak = (text) => text.replace(/ /g, ' ');

export class DoubleSlitExplorerUIAdapter {
  /**
   * Wire SIM02 if its markup is present.
   * @param {Document} [root=document]
   * @returns {DoubleSlitExplorer | null} The explorer, or null when `#sim02` is absent.
   */
  static init(root = document) {
    const host = root.getElementById('sim02');
    if (!host) return null;

    const canvas = host.querySelector('#sim02-canvas');
    const startButton = host.querySelector('#sim02-start');
    const pauseButton = host.querySelector('#sim02-pause');
    const resetButton = host.querySelector('#sim02-reset');
    const statusLabel = host.querySelector('#sim02-status');
    const description = host.querySelector('#sim02-description');

    const showSnapshot = (snapshot) => {
      host.querySelectorAll('[data-sim02-value]').forEach((el) => {
        const next = noBreak(snapshot.text[el.dataset.sim02Value]);
        if (el.textContent !== next) el.textContent = next;
      });
      host.querySelectorAll('[data-sim02-unit]').forEach((el) => {
        const next = snapshot.units[el.dataset.sim02Unit];
        if (el.textContent !== next) el.textContent = next;
      });

      startButton.disabled = !snapshot.canStart;
      pauseButton.disabled = !snapshot.canPause;
      host.dataset.runStatus = snapshot.status;

      if (statusLabel.textContent !== snapshot.statusLabelTh) statusLabel.textContent = snapshot.statusLabelTh;
      if (description.textContent !== snapshot.descriptionTh) description.textContent = snapshot.descriptionTh;

      const label = `ภาพการทดลองสองช่องแคบ: ${snapshot.summaryTh}. ตรวจพบอิเล็กตรอนแล้ว ${snapshot.count} ตัว`;
      if (canvas.getAttribute('aria-label') !== label) canvas.setAttribute('aria-label', label);
    };

    let renderer = null;
    let plotter = null;
    try {
      renderer = new CanvasRenderer(canvas);
      plotter = new DoubleSlitPlotter(renderer);
    } catch (err) {
      // Without a 2D context the readouts and the text description still work.
      console.warn('[DoubleSlitExplorer] Canvas is not available; showing numbers only.', err);
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const explorer = new DoubleSlitExplorer({
      plotter,
      onUpdate: showSnapshot,
      random: Math.random,
      animateWave: !reducedMotion
    });
    if (renderer) renderer.onResize = () => explorer.render();

    // ---- animation loop: only while running and visible --------------------------------------
    let frameId = null;
    let lastTime = null;

    const isOnScreen = () => host.offsetParent !== null;

    const frame = (now) => {
      frameId = null;
      if (!explorer.getSnapshot().canPause) {
        lastTime = null;
        return; // paused, reset or finished: the loop ends
      }
      if (!isOnScreen()) {
        lastTime = null;
        explorer.pause(); // the Simulations page was left: do not keep running unseen
        return;
      }
      const dt = lastTime === null ? 0 : Math.max(0, (now - lastTime) / 1000);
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

    startButton.addEventListener('click', () => {
      explorer.start();
      if (explorer.getSnapshot().canPause) {
        startLoop();
        pauseButton.focus();
      }
    });

    pauseButton.addEventListener('click', () => {
      stopLoop();
      explorer.pause();
      startButton.focus();
    });

    resetButton.addEventListener('click', () => {
      stopLoop();
      explorer.reset();
    });

    return explorer;
  }
}
