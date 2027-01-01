// Start the local Vite dev server, then run with Playwright installed:
// node tests/stripe-return.mjs http://127.0.0.1:3000
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const base = new URL(process.argv[2] || 'http://127.0.0.1:3000');
assert.equal(base.protocol, 'http:');
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const orderId = '10010';
const sessionId = 'cs_test_1234567890abcdef';
const success = '/?checkout=success&order=' + orderId + '&session_id=' + sessionId;
const key = 'cippy.stripe-bag.v1';
const cases = [
  ['paid', success, 200], ['unpaid', success, 402], ['down', success, 503],
  ['gateway', success, 502], ['network', success, 0], ['false-ok', success, -1],
  ['invalid-json', success, -2], ['cancel', '/?checkout=cancelled', null],
  ['missing-order', success.replace('&order=10010',''), null],
  ['missing-session', success.split('&session_id=')[0], null],
  ['invalid-order', success.replace('10010','oops'), null],
  ['invalid-session', success.replace(sessionId,'oops'), null],
];
try {
  for (const [name, path, initial] of cases) {
    const context = await browser.newContext({ baseURL: base.origin, viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    let status = initial;
    const calls = [], writes = [];
    await context.route('**/*', async route => {
      const request = route.request(), url = new URL(request.url());
      if (url.origin !== base.origin) return route.abort();
      if (url.pathname === '/api/confirm-order') {
        calls.push([request.method(), request.postDataJSON()]);
        if (!status) return route.abort();
        if (status === -2) return route.fulfill({ status: 200, body: '{' });
        return route.fulfill({ status: status === -1 ? 200 : status, json: { ok: status === 200 } });
      }
      if (request.method() === 'GET' && url.pathname === '/api/analytics/tracker.js') return route.fulfill({ contentType: 'application/javascript', body: '' });
      if (request.method() !== 'GET' || url.pathname.startsWith('/api/')) {
        writes.push(url.pathname);
        return route.abort();
      }
      if (['/fixture', '/mock-stripe'].includes(url.pathname))
        return route.fulfill({ contentType: 'text/html', body: '<main>Mock checkout</main>' });
      return route.continue();
    });
    await page.goto('/fixture');
    // Use the same outbound serializer as CheckoutPage without creating an order.
    await page.evaluate(async order => {
      const { products } = await import('/src/data.ts');
      const { saveStripeBag } = await import('/src/lib/stripeBag.ts');
      saveStripeBag(order, [{ product: { ...products[0], name: 'PRIVATE_SENTINEL', price: 987654,
        selectedColor: 'Cream', baseProductId: products[0].id, id: products[0].id + '-Cream' },
        selectedSize: 'M', quantity: 2, address: 'PRIVATE_SENTINEL' }], true);
    }, orderId);
    const stored = () => page.evaluate(k => sessionStorage.getItem(k), key);
    const original = await stored();
    assert.ok(original && !/PRIVATE_SENTINEL|987654/.test(original));
    await page.goto('/mock-stripe');
    await page.goto(path);
    const heading = text => page.getByRole('heading', { name: text, exact: true }).waitFor();
    const pending = 'Payment not confirmed yet';
    const paid = 'Payment Successful!';
    const bagCount = n => page.waitForFunction(count => document.body.textContent.includes('BAG (' + count + ')'), n);
    if (name === 'cancel') {
      await heading('Payment Cancelled');
      await page.getByRole('button', { name: 'Back to Checkout' }).click();
      await page.getByText('Gift Wrapping', { exact: true }).first().waitFor();
      await page.getByText(/M × 2/).first().waitFor();
      await page.reload();
      await bagCount(2);
      assert.equal(await stored(), original);
    } else if (initial === null) {
      await heading(pending);
      assert.equal(await page.getByText('Check payment again').count(), 0);
      assert.equal(await stored(), original);
    } else {
      if (initial !== 200) {
        await heading(pending);
        await bagCount(2);
        assert.equal(await stored(), original);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        assert.deepEqual(await page.evaluate(() => history.state.cippyReturn), { orderId, sessionId });
        await page.reload();
        await heading(pending);
        await bagCount(2);
        assert.equal(await stored(), original);
        status = 200;
        await page.getByRole('button', { name: 'Check payment again' }).click();
      }
      await heading(paid);
      await bagCount(0);
      assert.equal(await stored(), null);
      assert.equal(await page.evaluate(() => !!history.state?.cippyReturn), false);
      await page.reload();
      await bagCount(0);
    }
    assert.deepEqual(writes, []);
    assert.deepEqual(calls, Array(initial === null ? 0 : initial === 200 ? 1 : 3).fill(['POST', { orderId, sessionId }]));
    console.log('PASS', name);
    await context.close();
  }
} finally { await browser.close(); }
