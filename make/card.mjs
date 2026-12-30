// Makes docs/card.png, the picture people see when the page is shared.
//   node make/card.mjs http://localhost:8123/
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 860 } });
await page.goto(process.argv[2]);
await page.addStyleTag({ content: `#scroll { background: none; } #tray, .bar, footer, .lead, #plots { display: none !important; }
  header { justify-content: center; padding: 88px 0 92px; } h1 { font-size: 62px; padding: 14px 58px 18px; border-width: 5px; }
  h1::before { left: 20px; } h1::after { right: 20px; }` });
await page.waitForTimeout(600);
await page.screenshot({ path: 'docs/card.png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
