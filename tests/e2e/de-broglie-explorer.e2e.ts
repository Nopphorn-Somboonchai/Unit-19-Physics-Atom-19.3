import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 19.3 — P02 SIM01 "De Broglie Explorer" E2E.
 * Covers the defaults, the real-time response of the readouts AND the canvas to the speed slider,
 * typed input with validation (invalid input is rejected and the last valid result stays), the
 * non-relativistic warning, accessibility basics, and the phone layouts (320 and 390 px).
 *
 * Displayed numbers use no-break spaces ("7.27 × 10⁻¹⁰"), so text is matched with `\s`.
 * Expected values are hand-checked: λ = h / (m v) with h = 6.626e-34, m = 9.109e-31.
 *   v = 1.00e6 → p = 9.11e-25, λ = 7.27e-10 | v = 5.00e6 → λ = 1.45e-10
 *   v = 7.00e7 → λ = 1.04e-11              | v = 1.00e5 → λ = 7.27e-9
 */

const SLIDER = '#sim01-speed-slider';
const FIELD = '#sim01-speed-input';
const ERROR = '#sim01-speed-error';

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function openSimulation(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sec-simulations')).toBeVisible();
  await expect(browser.locator('#sim01-canvas')).toBeVisible();
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#sim01-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

describe('Unit 19.3 SIM01 — De Broglie Explorer (P02)', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens from the home card with the default electron: m, v, p and λ with units', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator('#sec-simulations')).toContainText('SIM01');

    await expect(browser.locator('#sim01 [data-sim01-value="mass"]')).toHaveText(/^9\.109\s×\s10⁻³¹$/);
    await expect(browser.locator('#sim01 [data-sim01-unit="mass"]')).toHaveText('kg');
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^1\.00\s×\s10⁶$/);
    await expect(browser.locator('#sim01 [data-sim01-unit="speed"]')).toHaveText('m/s');
    await expect(browser.locator('#sim01 [data-sim01-value="momentum"]')).toHaveText(/^9\.11\s×\s10⁻²⁵$/);
    await expect(browser.locator('#sim01 [data-sim01-unit="momentum"]')).toHaveText('kg·m/s');
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^7\.27\s×\s10⁻¹⁰$/);
    await expect(browser.locator('#sim01 [data-sim01-unit="wavelength"]')).toHaveText('m');

    await expect(browser.locator(FIELD)).toHaveValue('1000000');
    await expect(browser.locator(SLIDER)).toHaveValue('351');
    await expect(browser.locator(ERROR)).toBeHidden();
    await expect(browser.locator('#sim01-status-label')).toContainText('ใช้ p = mv ได้แม่นยำ');
  });

  test('the slider changes the readouts and the picture immediately, and shows the limit warning', async ({ browser }) => {
    await openSimulation(browser);
    const atDefault = await canvasFingerprint(browser);

    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('End');
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^7\.00\s×\s10⁷$/);
    await expect(browser.locator('#sim01 [data-sim01-value="momentum"]')).toHaveText(/^6\.38\s×\s10⁻²³$/);
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^1\.04\s×\s10⁻¹¹$/);
    await expect(browser.locator('#sim01-speed-label')).toContainText('m/s');
    await expect(browser.locator(FIELD)).toHaveValue('70000000');
    await expect(browser.locator('#sim01-status-label')).toContainText('โดยประมาณ');
    await expect(browser.locator('#sim01-note')).toHaveAttribute('class', /bg-amber-50/);
    await expect(browser.locator('#sim01-note-text')).toContainText('2.8%');
    const atMax = await canvasFingerprint(browser);

    await browser.locator(SLIDER).press('Home');
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^1\.00\s×\s10⁵$/);
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^7\.27\s×\s10⁻⁹$/);
    await expect(browser.locator('#sim01-note')).toHaveAttribute('class', /bg-sky-50/);
    const atMin = await canvasFingerprint(browser);

    expect(new Set([atDefault, atMax, atMin]).size).toBe(3);
  });

  test('a typed speed is applied live; the slider and the picture follow it', async ({ browser }) => {
    await openSimulation(browser);
    const before = await canvasFingerprint(browser);

    await browser.locator(FIELD).fill('5e6');
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^5\.00\s×\s10⁶$/);
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^1\.45\s×\s10⁻¹⁰$/);
    await expect(browser.locator(SLIDER)).toHaveValue('597');
    await expect(browser.locator(ERROR)).toBeHidden();
    expect(await canvasFingerprint(browser)).not.toBe(before);
  });

  test('invalid input is rejected with a clear message, the last valid result stays, and moving the slider recovers', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(FIELD).fill('5e6');
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^5\.00\s×\s10⁶$/);

    const rejected: Array<[string, RegExp]> = [
      ['3e8', /ความเร็วแสง/], // the speed of light
      ['1e8', /ไม่สัมพัทธภาพ/], // slower than light but beyond the non-relativistic range
      ['50', /ไม่ต่ำกว่า/], // below the range
      ['-5', /ไม่ต่ำกว่า/], // negative
      ['abc', /ต้องเป็นตัวเลข/], // not a number
      ['', /กรุณากรอก/] // empty
    ];
    for (const [text, message] of rejected) {
      await browser.locator(FIELD).fill(text);
      await browser.locator(FIELD).press('Enter');
      await expect(browser.locator(ERROR)).toBeVisible();
      await expect(browser.locator(ERROR)).toContainText(message);
      await expect(browser.locator(ERROR)).toContainText('ยังคงแสดงผล');
      await expect(browser.locator(FIELD)).toHaveAttribute('aria-invalid', 'true');
      // Nothing was calculated from the rejected value.
      await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^5\.00\s×\s10⁶$/);
      await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^1\.45\s×\s10⁻¹⁰$/);
    }

    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('ArrowRight');
    await expect(browser.locator(ERROR)).toBeHidden();
    await expect(browser.locator(FIELD)).not.toHaveAttribute('aria-invalid', 'true');

    await browser.locator('#sim01-reset').click();
    await expect(browser.locator(FIELD)).toHaveValue('1000000');
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^7\.27\s×\s10⁻¹⁰$/);
  });

  test('accessibility basics: named controls, a live text summary and a text alternative for the canvas', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator(SLIDER)).toHaveAttribute('aria-valuetext', /m\/s/);
    await expect(browser.locator('#sim01-summary')).toHaveAttribute('role', 'status');
    await expect(browser.locator('#sim01-summary')).toContainText('λ = h/p');
    await expect(browser.locator('#sim01-canvas')).toHaveAttribute('role', 'img');
    await expect(browser.locator('#sim01-canvas')).toHaveAttribute('aria-label', /ภาพคลื่นสสาร.*λ/);

    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('End');
    await expect(browser.locator('#sim01-summary')).toContainText('1.04');
    await expect(browser.locator('#sim01-canvas')).toHaveAttribute('aria-label', /1\.04/);
    await expect(browser.locator(SLIDER)).toHaveAttribute('aria-valuetext', /7\.00\s×\s10⁷\sm\/s/);
  });

  test('only the Davisson–Germer infographic is still announced as coming soon (SIM02 is available)', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator('#sec-simulations [data-availability="unavailable"]')).toContainText('เร็ว ๆ นี้');
    await expect(browser.locator('#sec-simulations [data-availability="unavailable"]')).not.toContainText('SIM02');
    await expect(browser.locator('#sec-simulations [data-availability="unavailable"]')).toContainText('Davisson–Germer');
    await expect(browser.locator('#sec-simulations canvas')).toHaveCount(2);
  });

  test('leaving and returning keeps the canvas sharp and the state; the way back works', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(SLIDER).focus();
    await browser.locator(SLIDER).press('End');

    await browser.locator('#btn-header-home').click();
    await expect(browser.locator('#sec-simulations')).toBeHidden();
    await browser.locator('[data-nav-card="simulations"]').click();
    await expect(browser.locator('#sim01-canvas')).toBeVisible();
    await expect(browser.locator('#sim01 [data-sim01-value="speed"]')).toHaveText(/^7\.00\s×\s10⁷$/);

    const sharp = await browser.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('#sim01-canvas')!;
      const rect = canvas.getBoundingClientRect();
      return Math.abs(canvas.width / (window.devicePixelRatio || 1) - rect.width) <= 1 && rect.width > 200 && rect.height > 200;
    });
    expect(sharp).toBe(true);

    await browser.locator('#sec-simulations button[onclick="openLearnPart(\'part-b\')"]').click();
    await expect(browser.locator('#learn-tab-part-b')).toBeVisible();
    await expect(browser.locator('#sec-simulations')).toBeHidden();
  });

  for (const width of [390, 320]) {
    test(`phone ${width}px: the page does not scroll sideways and the controls and canvas fit`, async ({ app, browser }) => {
      await browser.setViewport({ width, height: 844 });
      await app.open('/');
      await browser.locator('#btn-mobile-menu').click();
      await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      await expect(browser.locator('#sim01-canvas')).toBeVisible();

      await browser.locator(SLIDER).focus();
      await browser.locator(SLIDER).press('End');
      await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^1\.04\s×\s10⁻¹¹$/);

      const layout = await browser.evaluate(() => {
        const inside = (selector: string) => {
          const rect = document.querySelector(selector)!.getBoundingClientRect();
          return rect.left >= -1 && rect.right <= window.innerWidth + 1 && rect.width > 100;
        };
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          canvas: inside('#sim01-canvas'),
          slider: inside('#sim01-speed-slider'),
          field: inside('#sim01-speed-input'),
          reset: inside('#sim01-reset') || document.querySelector('#sim01-reset')!.getBoundingClientRect().right <= window.innerWidth + 1
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.canvas).toBe(true);
      expect(layout.slider).toBe(true);
      expect(layout.field).toBe(true);
      expect(layout.reset).toBe(true);
    });
  }
});
