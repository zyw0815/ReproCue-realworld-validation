import { expect, test } from '@playwright/test';

const api = 'https://api.realworld.show/api/';
const article = {
  slug: 'local-draft', title: 'An existing article', description: 'Local test data', body: 'Draft text.',
  tagList: [], author: { username: 'local-author', bio: '', image: '', following: false },
  favoritesCount: 0, favorited: false, createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
};
const user = { username: 'local-author', email: 'test@example.invalid', token: 'fixture', bio: '', image: '' };

test('editing an existing article sends an update', async ({ page }, testInfo) => {
  await page.route('**/*', route => route.request().resourceType() === 'font' ? route.abort() : route.continue());
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ contentType: 'text/css', body: '' }));
  await page.addInitScript(() => localStorage.setItem('jwtToken', 'fixture'));
  await page.route(`${api}**`, async route => {
    const endpoint = route.request().url().slice(api.length);
    const headers = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, OPTIONS, PUT, POST',
      'access-control-allow-headers': '*',
    };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (route.request().method() === 'POST' && endpoint.startsWith('articles')) {
      return route.fulfill({ status: 422, headers, json: { errors: { article: ['Updates must use PUT'] } } });
    }
    const saved = route.request().method() === 'PUT' ? { ...article, title: 'Updated article' } : article;
    const json = endpoint === 'user' ? { user } : { article: saved, comments: [], articles: [], tags: [] };
    await route.fulfill({ headers, json });
  });

  await test.step('Open the existing article', async () => {
    await page.goto('/editor/local-draft');
    await expect(page.getByPlaceholder('Article Title')).toHaveValue(article.title, { timeout: 10_000 });
    await page.getByPlaceholder('Article Title').fill('Updated article');
  });

  const sent = page.waitForRequest(request => request.url().startsWith(`${api}articles`) &&
    ['PUT', 'POST'].includes(request.method()));
  await page.getByRole('button', { name: 'Publish Article' }).click();
  const request = await sent;
  await test.step('ReproCue acceptance', async step => {
    try {
      await expect(request.method()).toBe('PUT');
    } finally {
      if (request.method() === 'POST') {
        await page.getByText('article Updates must use PUT', { exact: true }).waitFor();
      } else {
        await page.waitForURL('**/article/local-draft');
      }
      const image = { body: await page.screenshot({ timeout: 10_000, animations: 'disabled' }), contentType: 'image/png' };
      await step.attach('reprocue-step', image);
      await testInfo.attach('reprocue-checkpoint', image);
    }
  });
});
