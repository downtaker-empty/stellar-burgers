import { test, expect } from '@playwright/test';

const bunName = 'Краторная булка N-200i';
const ingredientName = 'Филе Люминесцентного тетраодонтимформа';

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('tests/fixtures/ingredients.har', {
    url: 'https://burger.education-services.ru/api/**',
    notFound: 'abort'
  });

  await page.routeFromHAR('tests/fixtures/user.har', {
    url: '**/api/auth/user',
    notFound: 'abort'
  });

  await page.routeFromHAR('tests/fixtures/order.har', {
    url: '**/api/orders',
    notFound: 'abort'
  });
});

test.describe('Тестирование конструктора бургера', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Загрузка ингредиентов', async ({ page }) => {
    await expect(
      page.getByText('Соберите бургер', { exact: true })
    ).toBeVisible();

    await expect(
      page.getByTestId('ingredient-bun').filter({
        hasText: bunName
      })
    ).toBeVisible();

    await expect(
      page.getByTestId('ingredient-main').filter({
        hasText: ingredientName
      })
    ).toBeVisible();
  });

  test('Добавление булки в конструктор', async ({ page }) => {
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      constructor.getByText('Выберите булки', { exact: true })
    ).toHaveCount(2);

    await page
      .getByTestId('ingredient-bun')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(
      constructor.getByText(`${bunName} (верх)`, { exact: true })
    ).toBeVisible();

    await expect(
      constructor.getByText(`${bunName} (низ)`, { exact: true })
    ).toBeVisible();

    await expect(
      constructor.getByText('Выберите булки', { exact: true })
    ).toHaveCount(0);
  });

  test('Добавление начинки в конструктор', async ({ page }) => {
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();

    await page
      .getByTestId('ingredient-main')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toHaveCount(0);

    await expect(
      constructor.getByText(ingredientName, { exact: true })
    ).toBeVisible();
  });
});

test.describe('Тестирование модального окна ингредиента', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    await page
      .getByTestId('ingredient-bun')
      .filter({ hasText: bunName })
      .getByRole('link')
      .click();

    await expect(page.getByTestId('modal')).toBeVisible();
  });

  test('Открытие модального окна ингредиента', async ({ page }) => {
    const modal = page.getByTestId('modal');

    await expect(modal).toBeVisible();

    await expect(
      modal.getByText('Детали ингредиента', { exact: true })
    ).toBeVisible();

    await expect(
      modal.getByText(bunName, { exact: true })
    ).toBeVisible();

    await expect(page).toHaveURL(
      /\/ingredients\/643d69a5c3f7b9001cfa093c$/
    );
  });

  test('Закрытие модального окна по крестику', async ({ page }) => {
    await page.getByTestId('modal-close').click();

    await expect(page.getByTestId('modal')).toHaveCount(0);

    await expect(page).toHaveURL('/');
  });

  test('Закрытие модального окна по оверлею', async ({ page }) => {
    await page.getByTestId('modal-overlay').click({
      position: { x: 10, y: 10 }
    });

    await expect(page.getByTestId('modal')).toHaveCount(0);

    await expect(page).toHaveURL('/');
  });
});

test.describe('Тестирование оформления заказа', () => {
  test.beforeEach(async ({ page, context }) => {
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

    await page.goto('/');
  });

  test.afterEach(async ({ page, context }) => {
    await context.clearCookies();

    await page.evaluate(() => {
      localStorage.removeItem('refreshToken');
    });
  });

  test('Создание заказа', async ({ page }) => {
    const constructor = page.getByTestId('burger-constructor');

    await expect(
      page.getByText('Тестовый пользователь', { exact: true })
    ).toBeVisible();

    await page
      .getByTestId('ingredient-bun')
      .filter({ hasText: bunName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await page
      .getByTestId('ingredient-main')
      .filter({ hasText: ingredientName })
      .getByRole('button', { name: 'Добавить' })
      .click();

    await page
      .getByRole('button', { name: 'Оформить заказ' })
      .click();

    const modal = page.getByTestId('modal');

    await expect(modal).toBeVisible();

    await expect(
      modal.getByText('105960', { exact: true })
    ).toBeVisible();

    await expect(
      constructor.getByText('Выберите булки', { exact: true })
    ).toHaveCount(2);

    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();

    await page.getByTestId('modal-close').click();

    await expect(modal).toHaveCount(0);
  });
});