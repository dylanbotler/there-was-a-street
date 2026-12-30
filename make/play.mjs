// Plays it through at three sizes, by mouse, touch and keyboard, and takes pictures.
//   node make/play.mjs http://localhost:8123/ some/empty/folder
// Set PLAYWRIGHT and PLAYWRIGHT_BROWSERS_PATH if they aren't where node looks.
import { truth, order } from '../docs/street.js';
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const [url, out] = process.argv.slice(2);
const browser = await chromium.launch();
let bad = 0;
const check = (ok, what) => { if (!ok) bad++; console.log(ok ? '  ok ' : '  NO ', what); };

async function play(name, width, height, how, extra = {}) {
  console.log(name);
  const page = await browser.newPage({ viewport: { width, height }, ...extra });
  page.on('pageerror', e => check(false, e.message));
  page.on('console', m => m.type() === 'error' && check(false, m.text()));
  await page.goto(url);
  await page.waitForTimeout(500);
  const shot = what => page.screenshot({ path: `${out}/${name}-${what}.png` });
  const say = () => page.textContent('#say');
  const ready = () => page.waitForFunction(() => document.querySelector('#grow').hidden || !document.querySelector('#grow').disabled, null, { timeout: 60000 });
  const plot = j => page.locator('.plot').nth(j), card = k => page.locator(`.card[data-k=${k}]`);
  const put = async (j, k) => {
    if (how === 'drag') {
      const a = await card(k).boundingBox(), b = await plot(j).boundingBox();
      await page.mouse.move(a.x + 40, a.y + 30); await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 }); await page.mouse.up();
    } else if (how === 'keys') {
      await plot(j).focus(); await page.keyboard.press('Enter');
      await card(k).focus(); await page.keyboard.press('Space');
    } else { await plot(j).tap(); await card(k).tap(); }
  };
  await shot('1-first');
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  check(wide <= 0, 'no sideways scroll on the page');
  check(await page.evaluate(() => document.fonts.check('18px Barlow') && document.fonts.check('600 30px "Barlow Sign"')), 'fonts are here');
  await put(0, truth[0]); await put(1, 'tank');
  check(await page.locator('.plot[aria-pressed=true]').count() === 1, 'one plot picked');
  await shot('2-guess');
  await page.click('#grow');
  await page.waitForTimeout(3000); await shot('3-growing');
  await ready(); await shot('4-wrong');
  check(/^One of the six/.test(await say()), await say());
  for (let j = 0; j < truth.length; j++) await put(j, truth[j]);
  await page.click('#grow'); await page.waitForTimeout(300); await ready();
  await page.waitForTimeout(2800); await shot('5-end');
  check(/72 years/.test(await say()), await say());
  await page.click('#again'); await page.waitForTimeout(1500); await shot('6-another');
  check(await page.locator('.card').first().isVisible(), 'another street starts');
  check(order.length === 7 && await page.locator('.plot:enabled').count() === 5, 'plots work again');
  await page.close();
}
await play('desk', 1280, 720, 'drag');
await play('big', 1920, 1000, 'keys', { reducedMotion: 'reduce' });
await play('phone', 390, 844, 'tap', { hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
await browser.close();
console.log(bad ? `${bad} wrong` : 'all fine');
process.exit(bad ? 1 : 0);
