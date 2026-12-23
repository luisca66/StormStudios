import { expect, test } from '@playwright/test';

test('reCAPTCHA CSP uses specific paths and does not allow its scripts in standalone games', async ({ request }) => {
  const response = await request.get('/es/memoria');
  const csp = response.headers()['content-security-policy'];
  expect(csp).toContain('https://www.google.com/recaptcha/');
  expect(csp).toContain('https://www.gstatic.com/recaptcha/');
  expect(csp).not.toContain('https://*.google.com');
  const game = await request.get('/apps/acordes/index.html');
  expect(game.headers()['content-security-policy']).not.toContain('recaptcha');
});

for (const locale of ['es', 'en'] as const) {
  test(`Memoria ${locale} preserves edits when Firebase is unavailable`, async ({ page }) => {
    const recaptchaRequests: string[] = [];
    page.on('request', request => {
      if (/recaptcha/.test(request.url())) recaptchaRequests.push(request.url());
    });
    await page.route(/^https?:\/\/(?!localhost[:/])/, route => route.abort());
    await page.goto(`/${locale}/memoria`);
    await page.getByRole('button', { name: /^0-9 / }).click();
    await page.getByRole('button', { name: locale === 'es' ? 'Ver Código' : 'View/Edit Code', exact: true }).click();
    await page.getByRole('button', { name: locale === 'es' ? 'Editar' : 'Edit', exact: true }).click();
    const word = page.getByRole('textbox', { name: locale === 'es' ? 'Palabra para 0' : 'Word for 0', exact: true });
    await word.fill('Prueba sin red');
    await page.getByRole('button', { name: locale === 'es' ? 'Guardar' : 'Save', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: locale === 'es' ? 'No se pudieron guardar' : 'could not be saved' })).toBeVisible();
    await expect(word).toHaveValue('Prueba sin red');
    await expect(page.getByRole('button', { name: locale === 'es' ? 'Guardar' : 'Save', exact: true })).toBeEnabled();
    // Local and CI browsers never use a debug bypass or consume the site quota.
    expect(recaptchaRequests).toEqual([]);
  });
}

test('Memoria matches a pair, shows its code and keeps the day-long game going', async ({ page }) => {
  await page.route(/^https?:\/\/(?!localhost[:/])/, route => route.abort());
  await page.goto('/es/memoria');
  await page.getByRole('button', { name: /^10-19 / }).click();
  const cards = page.locator('[data-up]');
  await expect(cards).toHaveCount(20);
  // Una carta boca abajo no revela su contenido en la página.
  await expect(cards.first()).toHaveAttribute('aria-label', /boca abajo/);
  await expect(cards.first()).toHaveText('');

  const words: Record<string, string> = { TaZa: '10', TiTo: '11', TiNa: '12', ToMo: '13', ToRo: '14', TeLa: '15', TeCHo: '16', ToCayo: '17', TiFo: '18', TuBo: '19' };
  const seen = new Map<string, number>();
  for (let i = 0; i < 20; i += 2) {
    const ids: string[] = [];
    for (const index of [i, i + 1]) {
      await cards.nth(index).click();
      // Leer antes de que React la voltee daría «Carta N» en vez de su contenido.
      await expect(cards.nth(index)).toHaveAttribute('data-up', 'true');
      const label = (await cards.nth(index).getAttribute('aria-label'))!;
      ids.push(words[label] ?? label);
    }
    if (ids[0] === ids[1]) break;
    await expect(cards.nth(i)).toHaveAttribute('data-up', 'false', { timeout: 15_000 });
    const known = ids.findIndex(id => seen.has(id));
    ids.forEach((id, offset) => { if (!seen.has(id)) seen.set(id, i + offset); });
    if (known >= 0) {
      await cards.nth(seen.get(ids[known])!).click();
      await cards.nth(i + known).click();
      break;
    }
  }
  await expect(page.locator('[data-matched="true"]')).toHaveCount(2);
  await expect(page.getByRole('status')).toContainText('¡Correcto!');
});

test('Memoria practice asks for a range, reveals the answer and counts it', async ({ page }) => {
  await page.route(/^https?:\/\/(?!localhost[:/])/, route => route.abort());
  await page.goto('/en/memoria');
  await page.getByRole('button', { name: 'Practice the Code' }).click();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Please select at least one range.');
  await page.getByRole('checkbox', { name: '10–19' }).check({ force: true });
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('textbox', { name: 'Type your answer here' }).fill('nope');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toContainText('Incorrect. The answer for');
  await expect(page.getByText('0 / 1')).toBeVisible();
});
