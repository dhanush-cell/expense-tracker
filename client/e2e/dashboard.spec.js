import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const screenshotPath = path.resolve(here, '../../screenshots/expense-tracker-dashboard.png');

const categories = ['Food', 'Transport', 'Rent', 'Utilities', 'Health', 'Shopping', 'Entertainment', 'Other'];
const expenses = [
  {
    _id: 'expense-groceries',
    title: 'Weekly groceries',
    amount: 2350,
    category: 'Food',
    date: '2026-12-17T12:00:00.000Z',
    note: 'Market and pantry items',
  },
  {
    _id: 'expense-cab',
    title: 'Airport cab',
    amount: 1250,
    category: 'Transport',
    date: '2026-12-16T12:00:00.000Z',
    note: '',
  },
  {
    _id: 'expense-electricity',
    title: 'Electricity bill',
    amount: 1850,
    category: 'Utilities',
    date: '2026-12-15T12:00:00.000Z',
    note: '',
  },
];

test('renders the expense dashboard and saves a screenshot', async ({ page }) => {
  await page.route('**/api/expenses**', async (route) => {
    const url = new URL(route.request().url());
    let body;

    if (url.pathname.endsWith('/categories')) {
      body = { data: categories };
    } else if (url.pathname.endsWith('/summary')) {
      body = {
        data: {
          total: 5450,
          count: 3,
          byCategory: [
            { category: 'Food', total: 2350 },
            { category: 'Transport', total: 1250 },
            { category: 'Utilities', total: 1850 },
          ],
        },
      };
    } else {
      body = { data: expenses, meta: { page: 1, pages: 1, total: expenses.length } };
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Expense Tracker' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Add expense' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Summary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Expenses' })).toBeVisible();
  await expect(page.getByRole('cell', { name: /Weekly groceries/ })).toBeVisible();
  await expect(page.getByText('INR 5,450', { exact: false })).toBeVisible();

  fs.mkdirSync(path.dirname(screenshotPath), { recursive: true });
  await page.screenshot({ path: screenshotPath, fullPage: true });
});
