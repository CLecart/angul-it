const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

(async () => {
  const url = process.argv[2] || 'http://localhost:8080';
  console.log('Launching headless browser to scan', url);
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle2' });
  // inject axe
  await page.evaluate(axeSource + '\nwindow.__axe_injected = true;');
  // run axe
  const results = await page.evaluate(async () => {
    // @ts-ignore
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    });
  });

  await browser.close();

  const violations = results.violations || [];
  const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');

  const out = {
    url,
    summary: results.violations
      ? `${violations.length} total violations, ${serious.length} serious/critical`
      : 'no violations',
    violations,
  };

  fs.writeFileSync(
    path.join(process.cwd(), 'reports', 'axe-dist.json'),
    JSON.stringify(out, null, 2),
  );
  console.log('Wrote reports/axe-dist.json');

  if (serious.length > 0) {
    console.error('Accessibility: serious/critical violations found:');
    serious.forEach((v) => {
      console.error(`- ${v.id} (${v.impact}) - nodes: ${v.nodes.length}`);
    });
    process.exit(2);
  }

  console.log('No serious/critical accessibility violations found.');
  process.exit(0);
})();
