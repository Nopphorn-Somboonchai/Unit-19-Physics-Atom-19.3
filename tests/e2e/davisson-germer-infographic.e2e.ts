import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 19.3 — P02 INFO01 "Davisson–Germer infographic" E2E.
 * Covers the 54 V case study on load, the two sliders (keyboard and value changes) with the readouts
 * AND the canvas responding, the no-maximum state below ~32.5 V, Reset, the explanatory text, the
 * way in from the Simulations page, the absence of console errors, accessibility basics and the
 * phone / tablet layouts.
 *
 * Displayed numbers use no-break spaces, so text is matched with `\s`.
 * Expected values (hand-checked, shared constants h = 6.626e-34, e = 1.602e-19, m = 9.109e-31):
 *   54 V:  E_k = 8.65e-18 J,  p = 3.97e-24 kg·m/s,  λ = 1.67e-10 m = 0.167 nm,  φ₁ = asin(0.167/0.215) = 50.9°
 *   100 V: λ = 0.123 nm, φ₁ = 34.8°        44 V: λ = 0.185 nm, φ₁ = 59.3°        20 V: λ = 0.274 nm > D, no maximum
 */

const VOLTAGE = '#info01-voltage';
const ANGLE = '#info01-angle';
const RESET = '#info01-reset';

const value = (name: string) => `#info01 [data-info01-value="${name}"]`;

// `browser` is the framework fixture (typed loosely so the helpers stay a few lines).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function openInfographic(browser: any) {
  await browser.locator('[data-nav-card="simulations"]').click();
  await expect(browser.locator('#sec-simulations')).toBeVisible();
  await expect(browser.locator('#info01-canvas')).toBeAttached();
}

/** Move a range input to `target` the way the browser does for a drag: set the value, fire `input`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function setRange(browser: any, selector: string, target: number) {
  await browser.evaluate(
    ({ selector, target }: { selector: string; target: number }) => {
      const input = document.querySelector<HTMLInputElement>(selector)!;
      input.value = String(target);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    },
    { selector, target }
  );
}

/** A fingerprint of the pixels on the canvas: it must change when the picture changes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function canvasFingerprint(browser: any): Promise<number> {
  return browser.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    let hash = 2166136261;
    for (let i = 0; i < data.length; i += 97) hash = Math.imul(hash ^ data[i], 16777619) >>> 0;
    return hash;
  });
}

describe('Unit 19.3 INFO01 — Davisson–Germer infographic (P02)', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('opens on the P01 case study: 54 V, λ ≈ 0.167 nm, detector on the peak, with units', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator('#info01')).toContainText('INFO01');
    await expect(browser.locator('#info01')).toContainText('ปืนอิเล็กตรอน');
    await expect(browser.locator('#info01')).toContainText('ผลึกนิกเกิล');
    await expect(browser.locator('#info01')).toContainText('ตัวตรวจจับ');

    await expect(browser.locator(value('voltage'))).toHaveText('54');
    await expect(browser.locator('#info01 [data-info01-unit="voltage"]')).toHaveText('V');
    await expect(browser.locator(value('kineticEnergyEv'))).toHaveText('54');
    await expect(browser.locator('#info01 [data-info01-unit="kineticEnergyEv"]')).toHaveText('eV');
    await expect(browser.locator(value('kineticEnergy'))).toHaveText(/^8\.65\s×\s10⁻¹⁸$/);
    await expect(browser.locator(value('momentum'))).toHaveText(/^3\.97\s×\s10⁻²⁴$/);
    await expect(browser.locator('#info01 [data-info01-unit="momentum"]')).toHaveText('kg·m/s');
    await expect(browser.locator(value('wavelength'))).toHaveText('0.167');
    await expect(browser.locator('#info01 [data-info01-unit="wavelength"]')).toHaveText('nm');
    await expect(browser.locator(value('wavelengthMetres'))).toHaveText(/^1\.67\s×\s10⁻¹⁰$/);
    await expect(browser.locator(value('rowSpacing'))).toHaveText('0.215');
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('50.9');
    await expect(browser.locator(value('reading'))).toHaveText('0.97');

    await expect(browser.locator(VOLTAGE)).toHaveValue('54');
    await expect(browser.locator(ANGLE)).toHaveValue('50');
    await expect(browser.locator('#info01-voltage-label')).toHaveText(/^54\sV$/);
    await expect(browser.locator('#info01-angle-label')).toHaveText('50°');
    await expect(browser.locator('#info01-description')).toContainText('λ = h/p');
    await expect(browser.locator('#info01-description')).toContainText('0.167');
    await expect(browser.locator('#info01-description')).toContainText('1927');
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'on-peak');
  });

  test('the voltage slider changes V, p, λ and the predicted angle, and redraws the picture', async ({ browser }) => {
    await openInfographic(browser);
    const atDefault = await canvasFingerprint(browser);

    await browser.locator(VOLTAGE).focus();
    await browser.locator(VOLTAGE).press('End');
    await expect(browser.locator(value('voltage'))).toHaveText('100');
    await expect(browser.locator(value('wavelength'))).toHaveText('0.123');
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('34.8');
    await expect(browser.locator(value('momentum'))).toHaveText(/^5\.40\s×\s10⁻²⁴$/);
    await expect(browser.locator('#info01-voltage-label')).toHaveText(/^100\sV$/);
    await expect(browser.locator(VOLTAGE)).toHaveAttribute('aria-valuetext', '100 โวลต์');
    const atMax = await canvasFingerprint(browser);
    expect(atMax).not.toBe(atDefault);
    // The detector is still at 50°, now beside the peak (34.8°), so the reading is low.
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'off-peak');

    await setRange(browser, VOLTAGE, 44);
    await expect(browser.locator(value('wavelength'))).toHaveText('0.185');
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('59.3');
    await setRange(browser, VOLTAGE, 68);
    await expect(browser.locator(value('wavelength'))).toHaveText('0.149');
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('43.8');
    expect(await canvasFingerprint(browser)).not.toBe(atMax);
  });

  test('a higher voltage gives a larger momentum and a shorter wavelength', async ({ browser }) => {
    await openInfographic(browser);
    const read = async () =>
      browser.evaluate(() => {
        const digits: Record<string, string> = {
          '⁻': '-', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9'
        };
        const number = (name: string) => {
          const text = document.querySelector(`#info01 [data-info01-value="${name}"]`)!.textContent!;
          const [mantissa, exponent] = text.split(/\s×\s10/u);
          if (exponent === undefined) return Number(mantissa);
          return Number(mantissa) * Math.pow(10, Number([...exponent].map((c) => digits[c] ?? c).join('')));
        };
        return { p: number('momentum'), lambda: number('wavelength') };
      });
    await setRange(browser, VOLTAGE, 25);
    const low = await read();
    await setRange(browser, VOLTAGE, 100);
    const high = await read();
    expect(high.p / low.p).toBeGreaterThan(1.95);
    expect(high.p / low.p).toBeLessThan(2.05); // p ∝ √V: 4 × V gives 2 × p
    expect(low.lambda / high.lambda).toBeGreaterThan(1.95);
    expect(low.lambda / high.lambda).toBeLessThan(2.05);
  });

  test('below about 32.5 V there is no diffraction maximum and the page says why', async ({ browser }) => {
    await openInfographic(browser);
    await setRange(browser, VOLTAGE, 20);
    await expect(browser.locator(value('wavelength'))).toHaveText('0.274');
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('—');
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'no-peak');
    await expect(browser.locator('#info01-description')).toContainText('ไม่มียอดการเลี้ยวเบน');
    await expect(browser.locator('#info01-description')).not.toContainText('1927');

    await setRange(browser, VOLTAGE, 33);
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('83.2');
    await expect(browser.locator('#info01')).not.toHaveAttribute('data-detector-status', 'no-peak');
  });

  test('the detector slider moves the detector: low reading off the peak, high on it, picture redrawn', async ({ browser }) => {
    await openInfographic(browser);
    const atPeak = await canvasFingerprint(browser);

    await browser.locator(ANGLE).focus();
    await browser.locator(ANGLE).press('Home');
    await expect(browser.locator(value('reading'))).toHaveText('0.05');
    await expect(browser.locator('#info01-angle-label')).toHaveText('20°');
    await expect(browser.locator(ANGLE)).toHaveAttribute('aria-valuetext', '20 องศา');
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'off-peak');
    await expect(browser.locator('#info01-description')).toContainText('ต่ำ');
    expect(await canvasFingerprint(browser)).not.toBe(atPeak);

    await setRange(browser, ANGLE, 46);
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'near-peak');
    await expect(browser.locator('#info01-description')).toContainText('เพิ่มมุม');

    await setRange(browser, ANGLE, 51);
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'on-peak');
    await expect(browser.locator(value('reading'))).toHaveText('1.00');

    await browser.locator(ANGLE).press('End');
    await expect(browser.locator('#info01-angle-label')).toHaveText('90°');
  });

  test('the readings follow the peak when the voltage changes (find it again by moving the detector)', async ({ browser }) => {
    await openInfographic(browser);
    // At 80 V the maximum has moved in to φ₁ = 39.6° (λ = 0.137 nm); the detector, still at 50°, misses it.
    await setRange(browser, VOLTAGE, 80);
    await expect(browser.locator(value('firstOrderAngle'))).toHaveText('39.6');
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'off-peak');
    await setRange(browser, ANGLE, 40);
    await expect(browser.locator('#info01')).toHaveAttribute('data-detector-status', 'on-peak');
  });

  test('Reset returns to 54 V and 50° and the original picture', async ({ browser }) => {
    await openInfographic(browser);
    const initial = await canvasFingerprint(browser);
    await setRange(browser, VOLTAGE, 80);
    await setRange(browser, ANGLE, 30);
    expect(await canvasFingerprint(browser)).not.toBe(initial);

    await browser.locator(RESET).click();
    await expect(browser.locator(VOLTAGE)).toHaveValue('54');
    await expect(browser.locator(ANGLE)).toHaveValue('50');
    await expect(browser.locator(value('wavelength'))).toHaveText('0.167');
    await expect(browser.locator(value('reading'))).toHaveText('0.97');
    await expect(browser.locator('#info01-voltage-label')).toHaveText(/^54\sV$/);
    expect(await canvasFingerprint(browser)).toBe(initial);
  });

  test('explains the experiment: the chain V → E_k → p → λ, the grating condition, the 54 V calculation and the limits', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator('#info01 ol[aria-label="ลำดับการคำนวณ"] li')).toHaveCount(4);
    await expect(browser.locator('#info01')).toContainText('อ่านภาพนี้อย่างไร');
    await expect(browser.locator('#info01')).toContainText('ลองคำนวณที่ 54 V');
    await expect(browser.locator('#info01')).toContainText('0.167');
    await expect(browser.locator('#info01')).toContainText('ไม่ตรงสเกลจริง');
    // KaTeX renders the formulas of the visible page.
    await expect(browser.locator('#info01 .katex').first()).toBeAttached();

    await browser.locator('#info01 details summary').click();
    await expect(browser.locator('#info01 details')).toContainText('0.215');
    await expect(browser.locator('#info01 details')).toContainText('ไม่ได้มาจากตัวอย่างใน PART B');
    await expect(browser.locator('#info01 details')).toContainText('ไม่ใช่ข้อมูลที่วัดจริง');
    await expect(browser.locator('#info01 details')).toContainText('32.5 V');
  });

  test('the way in: the Home card names INFO01 and the Simulations page links to it', async ({ browser }) => {
    await expect(browser.locator('[data-nav-card="simulations"]')).toContainText('INFO01');
    await expect(browser.locator('[data-nav-card="simulations"]')).not.toContainText('เร็ว ๆ นี้');
    await openInfographic(browser);
    await expect(browser.locator('#sec-simulations a[href="#info01"]')).toContainText('INFO01');
    await browser.locator('#sec-simulations a[href="#info01"]').click();
    await expect(browser.locator('#info01-canvas')).toBeVisible();
    const inView = await browser.evaluate(() => {
      const rect = document.querySelector('#info01')!.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    });
    expect(inView).toBe(true);
  });

  test('no console errors while moving both sliders, resetting and resizing', async ({ app, browser }) => {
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
    await openInfographic(browser);
    for (const v of [20, 33, 54, 77, 100]) await setRange(browser, VOLTAGE, v);
    for (const a of [20, 35, 50, 90]) await setRange(browser, ANGLE, a);
    await browser.setViewport({ width: 360, height: 780 });
    await setRange(browser, VOLTAGE, 61);
    await browser.setViewport({ width: 1280, height: 800 });
    await browser.locator(RESET).click();
    const errors = await browser.evaluate(() => (window as unknown as { __errors: string[] }).__errors);
    expect(errors).toEqual([]);
  });

  test('accessibility basics: labelled sliders, a live text description, a text alternative for the canvas and keyboard reset', async ({ browser }) => {
    await openInfographic(browser);
    await expect(browser.locator('#info01-canvas')).toHaveAttribute('role', 'img');
    await expect(browser.locator('#info01-canvas')).toHaveAttribute('aria-label', /เดวิสสัน–เจอร์เมอร์.*0\.167/);
    await expect(browser.locator('#info01-description')).toHaveAttribute('role', 'status');
    await expect(browser.locator('label[for="info01-voltage"]')).toContainText('ความต่างศักย์');
    await expect(browser.locator('label[for="info01-angle"]')).toContainText('มุมของตัวตรวจจับ');

    await browser.locator(VOLTAGE).focus();
    await browser.locator(VOLTAGE).press('ArrowRight');
    await expect(browser.locator(value('voltage'))).toHaveText('55');
    await expect(browser.locator('#info01-canvas')).toHaveAttribute('aria-label', /55\sV/);
    await expect(browser.locator('#info01-description')).not.toContainText('1927');
    await browser.locator(RESET).focus();
    await browser.locator(RESET).press('Enter');
    await expect(browser.locator(value('voltage'))).toHaveText('54');
  });

  test('leaving and returning keeps the state and a sharp canvas', async ({ browser }) => {
    await openInfographic(browser);
    await setRange(browser, VOLTAGE, 70);
    await browser.locator('#btn-header-home').click();
    await expect(browser.locator('#sec-simulations')).toBeHidden();
    await browser.locator('[data-nav-card="simulations"]').click();
    await expect(browser.locator('#info01-canvas')).toBeVisible();
    await expect(browser.locator(value('voltage'))).toHaveText('70');
    const sharp = await browser.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
      const rect = canvas.getBoundingClientRect();
      return Math.abs(canvas.width / (window.devicePixelRatio || 1) - rect.width) <= 1 && rect.width > 250 && rect.height > 300;
    });
    expect(sharp).toBe(true);
  });

  for (const [width, height] of [[390, 844], [320, 844], [768, 1024], [1280, 800]]) {
    test(`${width}px wide: the page does not scroll sideways and the canvas and controls fit`, async ({ app, browser }) => {
      await browser.setViewport({ width, height });
      await app.open('/');
      if (width < 768) {
        await browser.locator('#btn-mobile-menu').click();
        await browser.locator('#mobile-menu [data-nav-target="simulations"]').click();
      } else {
        await browser.locator('[data-nav-card="simulations"]').click();
      }
      await expect(browser.locator('#info01-canvas')).toBeAttached();
      await setRange(browser, VOLTAGE, 60);

      const layout = await browser.evaluate(() => {
        const inside = (selector: string) => {
          const rect = document.querySelector(selector)!.getBoundingClientRect();
          return rect.left >= -1 && rect.right <= window.innerWidth + 1 && rect.width > 40;
        };
        const canvas = document.querySelector<HTMLCanvasElement>('#info01-canvas')!;
        const rect = canvas.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          canvas: inside('#info01-canvas'),
          voltage: inside('#info01-voltage'),
          angle: inside('#info01-angle'),
          reset: inside('#info01-reset'),
          sharp: Math.abs(canvas.width / (window.devicePixelRatio || 1) - rect.width) <= 1,
          canvasHeight: rect.height,
          resetHeight: document.querySelector('#info01-reset')!.getBoundingClientRect().height,
          readoutsInside: [...document.querySelectorAll('#info01 [data-info01-value]')].every((el) => {
            const r = el.getBoundingClientRect();
            return r.right <= window.innerWidth + 1 && r.left >= -1;
          })
        };
      });
      expect(layout.overflow).toBeLessThanOrEqual(1);
      expect(layout.canvas).toBe(true);
      expect(layout.voltage).toBe(true);
      expect(layout.angle).toBe(true);
      expect(layout.reset).toBe(true);
      expect(layout.sharp).toBe(true);
      expect(layout.canvasHeight).toBeGreaterThanOrEqual(400);
      expect(layout.resetHeight).toBeGreaterThanOrEqual(40);
      expect(layout.readoutsInside).toBe(true);
    });
  }
});
