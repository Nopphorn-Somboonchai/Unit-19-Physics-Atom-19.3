import { beforeEach, describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

/**
 * Unit 19.3 Wave–Particle Duality — P01 smoke E2E.
 * Covers navigation, PART A–D content, rendered worked examples, the unavailable states for
 * Practice / Exam (Simulations became available in P02 and is covered by de-broglie-explorer.e2e.ts),
 * and the mobile menu. Locators use unique ids (the 19.2 suite
 * failed with LOCATOR_AMBIGUOUS because the header had two identical home buttons).
 */
describe('Unit 19.3 Wave–Particle Duality Portal — P01 smoke', () => {
  beforeEach(async ({ app }) => {
    await app.open('/');
  });

  test('home shows the 19.3 identity, two available cards and two clearly unavailable cards', async ({ browser }) => {
    await expect(browser.locator('#sec-home')).toBeVisible();
    await expect(browser.locator('#sec-home')).toContainText('ทวิภาวะของคลื่นและอนุภาค');
    await expect(browser.locator('#sec-home')).toContainText('สมมติฐานของเดอบรอยล์');

    await expect(browser.locator('[data-nav-card]')).toHaveCount(4);
    await expect(browser.locator('[data-nav-card][data-availability="available"]')).toHaveCount(2);
    await expect(browser.locator('[data-nav-card][data-availability="unavailable"]')).toHaveCount(2);
    await expect(browser.locator('[data-nav-card="simulations"]')).toHaveAttribute('data-availability', 'available');
    await expect(browser.locator('[data-nav-card="practice"]')).toContainText('เร็ว ๆ นี้');
    await expect(browser.locator('[data-nav-card="exam"]')).toContainText('เร็ว ๆ นี้');

    // The learning section and the future sections are hidden until chosen.
    await expect(browser.locator('#sec-learn')).toBeHidden();
    await expect(browser.locator('#sec-exam')).toBeHidden();
  });

  test('learn section: PART A–D tabs switch, keep ARIA state in sync, and show their content', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toContainText('เปิดโลกฟิสิกส์อะตอม');
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'true');

    await browser.locator('#btn-tab-part-b').click();
    await expect(browser.locator('#learn-tab-part-b')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-a')).toBeHidden();
    await expect(browser.locator('#btn-tab-part-b')).toHaveAttribute('aria-selected', 'true');
    await expect(browser.locator('#btn-tab-part-a')).toHaveAttribute('aria-selected', 'false');
    await expect(browser.locator('#learn-tab-part-b')).toContainText('สมมติฐานของเดอบรอยล์');

    await browser.locator('#btn-tab-part-c').click();
    await expect(browser.locator('#learn-tab-part-c')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-c')).toContainText('กลศาสตร์ควอนตัม');

    await browser.locator('#btn-tab-part-d').click();
    await expect(browser.locator('#learn-tab-part-d')).toBeVisible();
    await expect(browser.locator('#learn-tab-part-d article')).toHaveCount(7);
    await expect(browser.locator('#learn-tab-part-d')).toContainText('ไม่ได้ทำงานด้วยความยาวคลื่นเดอบรอยล์เหมือนกันทั้งหมด');
  });

  test('PART B worked examples are rendered from the physics domain with the approximation note', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await browser.locator('#btn-tab-part-b').click();

    await expect(browser.locator('[data-worked-example="proton"]')).toContainText('ตัวอย่างที่ 1');
    await expect(browser.locator('[data-worked-example="proton"]')).toContainText('v/c ≈ 0.167');
    await expect(browser.locator('[data-worked-example="race-car"]')).toContainText('300 km/h');
    await expect(browser.locator('[data-worked-example="ball"]')).toContainText('ลูกบอลมวล 0.40 kg');
    await expect(browser.locator('[data-worked-example="electron-54v"]')).toContainText('54 V');
    await expect(browser.locator('[data-wavelength-scale] li')).toHaveCount(6);
  });

  test('PART B points to the Davisson–Germer infographic, which opens on the Simulations page', async ({ browser }) => {
    await browser.locator('[data-nav-card="learn"]').click();
    await browser.locator('#btn-tab-part-b').click();
    await expect(browser.locator('#learn-tab-part-b [data-availability="unavailable"]')).toHaveCount(0);
    await expect(browser.locator('#learn-tab-part-b [data-link="info01"]')).toContainText('อินโฟกราฟิกการทดลอง Davisson–Germer');
    await browser.locator('#learn-tab-part-b [data-link="info01"] button').click();
    await expect(browser.locator('#sec-simulations')).toBeVisible();
    await expect(browser.locator('#info01-canvas')).toBeAttached();
  });

  test('Practice and Exam open an unavailable page and offer a way back', async ({ browser }) => {
    for (const id of ['practice', 'exam']) {
      await browser.locator('#btn-header-home').click();
      await expect(browser.locator('#sec-home')).toBeVisible();
      await browser.locator(`[data-nav-card="${id}"]`).click();
      await expect(browser.locator(`#sec-${id}`)).toBeVisible();
      await expect(browser.locator(`#sec-${id}`)).toContainText('ยังไม่เปิดให้ใช้งาน');
      await expect(browser.locator(`#sec-${id} input`)).toHaveCount(0);
      await expect(browser.locator(`#sec-${id} canvas`)).toHaveCount(0);
    }
    await browser.locator('#sec-exam button[onclick="showSection(\'learn\')"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#sec-exam')).toBeHidden();
  });

  test('mobile: the menu toggles, navigates, and the page does not scroll sideways', async ({ app, browser }) => {
    await browser.setViewport({ width: 390, height: 844 });
    await app.open('/');

    await expect(browser.locator('#btn-mobile-menu')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();
    await browser.locator('#btn-mobile-menu').click();
    await expect(browser.locator('#mobile-menu')).toBeVisible();
    await expect(browser.locator('#btn-mobile-menu')).toHaveAttribute('aria-expanded', 'true');

    await browser.locator('#mobile-menu [data-nav-target="learn"]').click();
    await expect(browser.locator('#sec-learn')).toBeVisible();
    await expect(browser.locator('#mobile-menu')).toBeHidden();

    for (const part of ['a', 'b', 'c', 'd']) {
      await browser.locator(`#btn-tab-part-${part}`).click();
      await expect(browser.locator(`#learn-tab-part-${part}`)).toBeVisible();
      const overflow = await browser.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);
    }
  });
});
