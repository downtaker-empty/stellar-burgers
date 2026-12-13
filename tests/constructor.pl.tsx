import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/fixtures/ingredients.har', {
    url: '**/api/ingredients',
    notFound: 'abort'
  });

  await page.goto('/');
});

test('Загрузка ингредиентов', async ({ page }) => {
  await expect(
    page.getByText('Соберите бургер', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByTestId('ingredient-bun').first()
  ).toBeVisible();
});

test('Добавление булки в конструктор', async ({ page }) => {
  await expect(
    page.getByText('Выберите булки', { exact: true })
  ).toHaveCount(2);

  await page
    .getByTestId('ingredient-bun')
    .first()
    .getByRole('button', { name: 'Добавить' })
    .click();

  await expect(page.getByText(/\(верх\)$/)).toBeVisible();

  await expect(page.getByText(/\(низ\)$/)).toBeVisible();

  await expect(
    page.getByText('Выберите булки', { exact: true })
  ).toHaveCount(0);
});

test('Добавление начинки в конструктор', async ({ page }) => {
  await expect(
    page.getByText('Выберите начинку', { exact: true })
  ).toBeVisible();

  await page
    .getByTestId('ingredient-main')
    .first()
    .getByRole('button', { name: 'Добавить' })
    .click();

  await expect(
    page.getByText('Выберите начинку', { exact: true })
  ).toHaveCount(0);

  await expect(
    page.locator('section[class*="burger_constructor"] img')
  ).toHaveCount(1);
});

test('Открытие модального окна ингредиента', async ({ page }) => {
  await page
    .getByTestId('ingredient-bun')
    .first()
    .getByRole('link')
    .click();

  await expect(page.getByTestId('modal')).toBeVisible();

  await expect(
    page.getByTestId('modal').getByText('Детали ингредиента')
  ).toBeVisible();

  await expect(page).toHaveURL(/\/ingredients\/[^/]+$/);
});

test('Закрытие модального окна по крестику', async ({ page }) => {
  await page
    .getByTestId('ingredient-bun')
    .first()
    .getByRole('link')
    .click();

  await expect(page.getByTestId('modal')).toBeVisible();

  await page.getByTestId('modal-close').click();

  await expect(page.getByTestId('modal')).toHaveCount(0);

  await expect(page).toHaveURL('/');
});

test('Закрытие модального окна по оверлею', async ({ page }) => {
  await page
    .getByTestId('ingredient-bun')
    .first()
    .getByRole('link')
    .click();

  await expect(page.getByTestId('modal')).toBeVisible();

  await page.getByTestId('modal-overlay').click({
    position: { x: 10, y: 10 }
  });

  await expect(page.getByTestId('modal')).toHaveCount(0);

  await expect(page).toHaveURL('/');
});

test('Создание заказа', async ({ page, context }) => {
  await context.addCookies([
    {
      name: 'accessToken',
      value: 'Bearer test-access-token',
      url: 'http://localhost:4000'
    }
  ]);

  await page.addInitScript(() => {
    localStorage.setItem('refreshToken', 'test-refresh-token');
  });

  await page.route('**/api/auth/user', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      path: 'tests/fixtures/user.json'
    });
  });

  await page.route('**/api/orders', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      path: 'tests/fixtures/order.json'
    });
  });

  await page.goto('/');

  await expect(
    page.getByText('Тестовый пользователь', { exact: true })
  ).toBeVisible();

  await page
    .getByTestId('ingredient-bun')
    .first()
    .getByRole('button', { name: 'Добавить' })
    .click();

  await page
    .getByTestId('ingredient-main')
    .first()
    .getByRole('button', { name: 'Добавить' })
    .click();

  await page
    .getByRole('button', { name: 'Оформить заказ' })
    .click();

  await expect(page.getByTestId('modal')).toBeVisible();

  await expect(
    page.getByTestId('modal').getByText('12345', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Выберите булки', { exact: true })
  ).toHaveCount(2);

  await expect(
    page.getByText('Выберите начинку', { exact: true })
  ).toBeVisible();

  await page.getByTestId('modal-close').click();

  await expect(page.getByTestId('modal')).toHaveCount(0);
});