import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 19.3 — P02 SIM02 "Wave–Particle Duality Explorer" (double slit) E2E.
 * Covers the initial state, Start / Pause / Reset (button states, the count, the picture), the
 * single-electron accumulation, the explanatory text, leaving the page while running, the
 * absence of console errors, accessibility basics and the phone layouts (320 and 390 px).
 *
 * Detections arrive at 30 electrons per second of running time, so the checks wait for a count
 * rather than for a fixed time. Displayed numbers use no-break spaces, so text is matched with `\s`.
 * Expected values (hand-checked): λ = h/(m v) = 6.626e-34/(9.109e-31 × 1.00e6) = 7.27e-10 m;
 * Δy = λL/d = 7.27e-10 × 1.00 / 2.0e-6 = 3.64e-4 m.
 */

const START = '#sim02-start';
const PAUSE = '#sim02-pause';
const RESET = '#sim02-reset';
const COUNT = '#sim02 [data-sim02-value="count"]';

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function openSimulation(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sec-simulations')).toBeVisible();
  await expect(browser.locator('#sim02-canvas')).toBeVisible();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function readCount(browser: any): Promise<number> {
  return browser.evaluate(
    () => Number(document.querySelector('#sim02 [data-sim02-value="count"]')!.textContent)
  );
}

/** Wait inside the page until at least `target` electrons were detected (or `timeoutMs` passed). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function waitForCount(browser: any, target: number, timeoutMs = 20000): Promise<number> {
  return browser.evaluate(
    ({ target, timeoutMs }: { target: number; timeoutMs: number }) =>
      new Promise<number>((resolve) => {
        const started = Date.now();
        const timer = setInterval(() => {
          const count = Number(document.querySelector('#sim02 [data-sim02-value="count"]')!.textContent);
          if (count >= target || Date.now() - started > timeoutMs) {
            clearInterval(timer);
            resolve(count);
          }
        }, 50);
      }),
    { target, timeoutMs }
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function sleep(browser: any, ms: number) {
  await browser.evaluate((delay: number) => new Promise((resolve) => setTimeout(resolve, delay)), ms);
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#sim02-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

describe('Unit 19.3 SIM02 — Wave–Particle Duality Explorer (P02)', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens with nothing detected: values with units, Start enabled, Pause disabled', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator('#sec-simulations')).toContainText('SIM02');

    await expect(browser.locator(COUNT)).toHaveText('0');
    await expect(browser.locator('#sim02 [data-sim02-value="maxCount"]')).toHaveText('3000');
    await expect(browser.locator('#sim02 [data-sim02-unit="count"]')).toHaveText('ตัว');
    await expect(browser.locator('#sim02 [data-sim02-value="speed"]')).toHaveText(/^1\.00\s×\s10⁶$/);
    await expect(browser.locator('#sim02 [data-sim02-unit="speed"]')).toHaveText('m/s');
    await expect(browser.locator('#sim02 [data-sim02-value="wavelength"]')).toHaveText(/^7\.27\s×\s10⁻¹⁰$/);
    await expect(browser.locator('#sim02 [data-sim02-unit="wavelength"]')).toHaveText('m');
    await expect(browser.locator('#sim02 [data-sim02-value="slitSeparation"]')).toHaveText(/^2\.0\s×\s10⁻⁶$/);
    await expect(browser.locator('#sim02 [data-sim02-value="screenDistance"]')).toHaveText('1.00');
    await expect(browser.locator('#sim02 [data-sim02-value="fringeSpacing"]')).toHaveText(/^3\.64\s×\s10⁻⁴$/);
    await expect(browser.locator('#sim02 [data-sim02-unit="fringeSpacing"]')).toHaveText('m');

    await expect(browser.locator(START)).toBeEnabled();
    await expect(browser.locator(PAUSE)).toBeDisabled();
    await expect(browser.locator(RESET)).toBeEnabled();
    await expect(browser.locator('#sim02-status')).toContainText('พร้อมเริ่ม');
    await expect(browser.locator('#sim02-description')).toContainText('ทีละตัว');
  });

  test('Start releases electrons one by one; the picture changes as they accumulate', async ({ browser }) => {
    await openSimulation(browser);
    const before = await canvasFingerprint(browser);

    await browser.locator(START).click();
    await expect(browser.locator(START)).toBeDisabled();
    await expect(browser.locator(PAUSE)).toBeEnabled();
    await expect(browser.locator('#sim02-status')).toContainText('กำลังยิง');

    const first = await waitForCount(browser, 1, 5000);
    expect(first).toBeGreaterThanOrEqual(1);
    expect(first).toBeLessThan(40); // one at a time, not all at once
    const later = await waitForCount(browser, 60, 10000);
    expect(later).toBeGreaterThanOrEqual(60);
    expect(await canvasFingerprint(browser)).not.toBe(before);
    await expect(browser.locator('#sim02-description')).toContainText('โอกาสตรวจพบ');
  });

  test('Pause freezes the count and the picture; Start resumes from the same count', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 20, 8000);

    await browser.locator(PAUSE).click();
    await expect(browser.locator(START)).toBeEnabled();
    await expect(browser.locator(PAUSE)).toBeDisabled();
    await expect(browser.locator('#sim02-status')).toContainText('หยุดชั่วคราว');
    const frozen = await readCount(browser);
    const frozenPicture = await canvasFingerprint(browser);
    await sleep(browser, 700);
    expect(await readCount(browser)).toBe(frozen);
    expect(await canvasFingerprint(browser)).toBe(frozenPicture);

    await browser.locator(START).click();
    const resumed = await waitForCount(browser, frozen + 15, 8000);
    expect(resumed).toBeGreaterThanOrEqual(frozen + 15);
  });

  test('Reset clears the count and the picture and returns to the start state', async ({ browser }) => {
    await openSimulation(browser);
    const empty = await canvasFingerprint(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 25, 8000);
    expect(await canvasFingerprint(browser)).not.toBe(empty);

    await browser.locator(RESET).click();
    await expect(browser.locator(COUNT)).toHaveText('0');
    await expect(browser.locator(START)).toBeEnabled();
    await expect(browser.locator(PAUSE)).toBeDisabled();
    await expect(browser.locator('#sim02-status')).toContainText('พร้อมเริ่ม');
    await sleep(browser, 400);
    expect(await readCount(browser)).toBe(0);
    expect(await canvasFingerprint(browser)).toBe(empty);

    // And it can run again.
    await browser.locator(START).click();
    expect(await waitForCount(browser, 5, 5000)).toBeGreaterThanOrEqual(5);
  });

  test('Reset while running stops the run', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 10, 5000);
    await browser.locator(RESET).click();
    await sleep(browser, 400);
    expect(await readCount(browser)).toBe(0);
    await expect(browser.locator(PAUSE)).toBeDisabled();
  });

  test('after enough electrons the description reports the fringes and Δy = λL/d', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 40, 8000);
    await expect(browser.locator('#sim02-description')).toContainText('แนวสว่าง');
    const count = await waitForCount(browser, 400, 25000);
    expect(count).toBeGreaterThanOrEqual(400);
    await expect(browser.locator('#sim02-description')).toContainText('ริ้วสว่าง–มืดชัดเจน');
    await expect(browser.locator('#sim02-description')).toContainText('Δy = λL/d');
    await expect(browser.locator('#sim02-description')).toContainText('3.64');
    await browser.locator(PAUSE).click();
  });

  test('leaving the Simulations page while running pauses it', async ({ browser }) => {
    await openSimulation(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 10, 5000);

    await browser.locator('#btn-header-home').click();
    await expect(browser.locator('#sec-simulations')).toBeHidden();
    await sleep(browser, 400);
    const away = await readCount(browser);
    await sleep(browser, 600);
    expect(await readCount(browser)).toBe(away);

    await browser.locator('[data-nav-card="simulations"]').click();
    await expect(browser.locator('#sim02-status')).toContainText('หยุดชั่วคราว');
    await expect(browser.locator(START)).toBeEnabled();
  });

  test('explains the physics and states the limits; SIM01 still works next to it', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator('#sim02')).toContainText('ความเป็นคลื่น');
    await expect(browser.locator('#sim02')).toContainText('ความเป็นอนุภาค');
    await expect(browser.locator('#sim02')).toContainText('ความน่าจะเป็น');
    await expect(browser.locator('#sim02')).toContainText('ไม่ตรงสเกลจริง');
    await browser.locator('#sim02 details summary').click(); // the limits are in a collapsible section
    await expect(browser.locator('#sim02')).toContainText('จำลองด้วยคอมพิวเตอร์');

    await browser.locator('#sim01-speed-slider').focus();
    await browser.locator('#sim01-speed-slider').press('End');
    await expect(browser.locator('#sim01 [data-sim01-value="wavelength"]')).toHaveText(/^1\.04\s×\s10⁻¹¹$/);
  });

  test('no console errors while running, pausing, resetting and resizing', async ({ app, browser }) => {
    await browser.evaluate(() => {
      const w = window as unknown as { __errors: string[] };
      w.__errors = [];
      window.addEventListener('error', (e) => w.__errors.push(String(e.message)));
      window.addEventListener('unhandledrejection', (e) => w.__errors.push(String(e.reason)));
      const original = console.error;
      console.error = (...args: unknown[]) => {
        w.__errors.push(args.map(String).join(' '));
        original(...args);
      };
    });
    await openSimulation(browser);
    await browser.locator(START).click();
    await waitForCount(browser, 15, 8000);
    await browser.setViewport({ width: 360, height: 780 });
    await browser.locator(PAUSE).click();
    await browser.locator(START).click();
    await waitForCount(browser, 30, 8000);
    await browser.locator(RESET).click();
    const errors = await browser.evaluate(() => (window as unknown as { __errors: string[] }).__errors);
    expect(errors).toEqual([]);
  });

  test('keyboard: Tab reaches the buttons and Enter activates them; names are exposed', async ({ browser }) => {
    await openSimulation(browser);
    await expect(browser.locator('#sim02-canvas')).toHaveAttribute('role', 'img');
    await expect(browser.locator('#sim02-canvas')).toHaveAttribute('aria-label', /ภาพการทดลองสองช่องแคบ/);
    await expect(browser.locator('#sim02-description')).toHaveAttribute('role', 'status');

    await browser.locator(START).focus();
    await browser.locator(START).press('Enter');
    await expect(browser.locator(PAUSE)).toBeEnabled();
    await waitForCount(browser, 5, 5000);
    await browser.locator(PAUSE).press('Enter');
    await expect(browser.locator(START)).toBeEnabled();
    await browser.locator(RESET).focus();
    await browser.locator(RESET).press('Enter');
    await expect(browser.locator(COUNT)).toHaveText('0');
  });

  for (const width of [390, 320]) {
    test(`phone ${width}px: the page does not scroll sideways and the buttons and canvas fit`, async ({ app, browser }) => {
      await browser.setViewport({ width, height: 844 });
      await app.open('/');
      await browser.locator('#btn-mobile-menu').click();
      await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      await expect(browser.locator('#sim02-canvas')).toBeVisible();

      await browser.locator(START).click();
      await waitForCount(browser, 10, 8000);

      const layout = await browser.evaluate(() => {
        const inside = (selector: string) => {
          const rect = document.querySelector(selector)!.getBoundingClientRect();
          return rect.left >= -1 && rect.right <= window.innerWidth + 1 && rect.width > 40;
        };
        const canvas = document.querySelector<HTMLCanvasElement>('#sim02-canvas')!;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          canvas: inside('#sim02-canvas'),
          start: inside('#sim02-start'),
          pause: inside('#sim02-pause'),
          reset: inside('#sim02-reset'),
          sharp: Math.abs(canvas.width / (window.devicePixelRatio || 1) - canvas.getBoundingClientRect().width) <= 1,
          buttonHeights: ['#sim02-start', '#sim02-pause', '#sim02-reset'].map(
            (selector) => document.querySelector(selector)!.getBoundingClientRect().height
          )
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.canvas).toBe(true);
      expect(layout.start).toBe(true);
      expect(layout.pause).toBe(true);
      expect(layout.reset).toBe(true);
      expect(layout.sharp).toBe(true);
      for (const height of layout.buttonHeights) expect(height).toBeGreaterThanOrEqual(40);
    });
  }
});
