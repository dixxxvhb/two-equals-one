const { chromium } = require('playwright');
const path = require('path'), assert = require('assert');
(async () => {
  const b = await chromium.launch({channel:'chrome'});
  for (const [name, w, h] of [['desk', 1440, 900], ['phone', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///' + path.join(__dirname, 'index.html').replace(/\\/g, '/'));
    await p.click('#hero li:nth-child(4) button');
    assert.match(await p.textContent('#heroSay'), /So close/);
    await p.click('#hero li:nth-child(5) button');
    assert.match(await p.textContent('#heroSay'), /That's it/);
    for (let i = 1; i < 7; i++) {
      await p.click('#next'); await p.waitForTimeout(i === 3 ? 4700 : 3800);
      if (i > 1 && i < 7) await p.locator('#stage').screenshot({ path: path.join(__dirname, `s-${name}-${i}.png`) });
    }
    assert.equal(await p.textContent('#list li:nth-child(5) .chk'), '6 ≠ 3');
    assert(await p.isDisabled('#next'));
    await p.click('#play'); await p.waitForTimeout(1500);
    assert.equal(await p.textContent('#play'), 'Pause'); await p.click('#play');
    await p.click('#list li:nth-child(4) button'); await p.waitForTimeout(4700);
    await p.fill('#w', '0'); assert.equal(await p.textContent('#ms'), '=');
    await p.fill('#w', '6');
    for (const k of [1, 3, 4]) await p.click(`#q0 button:nth-child(${k})`);
    assert.match(await p.textContent('#a0'), /They all do/);
    await p.click('#prac li:nth-child(3) button');
    assert.match(await p.textContent('#pracSay'), /You got it/);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sideways scroll ' + name);
    assert.deepEqual(errs, []);
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(__dirname, `full-${name}.png`), fullPage: true });
  }
  await b.close(); console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
