import { test, expect, type Page, type TestInfo } from '@playwright/test';

const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true });
const day = (page: Page, date: string) => page.locator('[data-roster-date="' + date + '"]');
async function open(page: Page, roster = 'dates', theme = 'light') {
  await page.clock.install({ time: new Date('2027-01-05T11:00:00Z') });
  await page.goto('./?preview=demo&date=2027-01-05&layout=installed&roster=' + roster + '&theme=' + theme);
  await expect(page.locator('.month-grid')).toBeVisible();
}
async function capture(page: Page, info: TestInfo, name: string) {
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    .toBe(true);
  await page.waitForTimeout(240);
  await info.attach(name, { body: await page.screenshot(), contentType: 'image/png' });
}

test('dated roster suggests its complete cycle and starts after the last saved date', async ({
  page,
}, info) => {
  await open(page);
  await button(page, 'Schedule').click();
  await button(page, 'Continue existing roster').click();
  await expect(page.getByLabel('First day of the last cycle')).toHaveValue('2027-04-19');
  await expect(page.locator('.cycle-strip>div')).toHaveCount(12);
  await capture(page, info, 'recent-cycle');
  await button(page, 'Review next cycle').click();
  await expect(page.getByLabel('Start date (day 1)')).toHaveValue('2027-05-01');
  await expect(page.getByLabel('Repeat', { exact: true })).toHaveValue('forever');
  await button(page, 'Change days').click();
  await button(page, 'Repeat last day').click();
  await expect(page.locator('.sequence-day')).toHaveCount(13);
  await button(page, 'Undo edit').click();
  await expect(page.locator('.sequence-day')).toHaveCount(12);
  await button(page, 'Continue').click();
  await button(page, 'Save schedule').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(day(page, '2027-05-01')).toHaveAttribute('aria-label', /Rest/);
});

test('two endpoints fill a range and paste protects occupied dates and notes', async ({ page }, info) => {
  await open(page, 'dates', 'dark');
  await button(page, 'Edit').click();
  await day(page, '2027-01-05').click();
  await day(page, '2027-01-08').click();
  const bar = page.locator('.phone-edit-bar');
  await capture(page, info, 'range-actions');
  await bar.getByLabel('Select dates between').click();
  await expect(bar).toContainText('4 selected');
  await bar.getByText('Copy', { exact: true }).click();
  await day(page, '2027-01-12').click();
  await bar.getByText('Paste', { exact: true }).click();
  await expect(page.locator('.paste-rows>div')).toHaveCount(4);
  await expect(button(page, 'Choose another date or replace shifts')).toBeDisabled();
  await expect(page.locator('.paste-rows small').first()).toHaveText('Copied · Rest');
  await capture(page, info, 'paste-conflicts');
  await page.getByLabel('Replace 4 existing shifts').check();
  await button(page, 'Paste 4 dates').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(day(page, '2027-01-12')).toHaveAttribute('aria-label', /Rest/);
  await expect(day(page, '2027-01-05')).toHaveAttribute('aria-label', /Overtime/);
  await expect(day(page, '2027-01-12')).not.toHaveAttribute('aria-label', /Overtime/);
  await bar.getByLabel('Undo').click();
  await expect(day(page, '2027-01-12')).toHaveAttribute('aria-label', /Night/);
});

test('night preset creates and assigns one shift while retaining entries', async ({ page }, info) => {
  await open(page);
  await button(page, 'Add').click();
  await button(page, 'Shift').click();
  await button(page, 'Custom shift').click();
  await page.getByRole('group', { name: 'Shift starting points' }).getByText(/Night/).first().click();
  await page.getByLabel('Shift name', { exact: true }).fill('Recovery night');
  await expect(page.getByLabel('Abbreviation', { exact: true })).toHaveValue('RN');
  await expect(page.getByLabel('Starts', { exact: true })).toHaveValue('19:00');
  await capture(page, info, 'new-shift');
  await page.getByLabel(/Replace Rest on/).check();
  await button(page, 'Save and assign').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(day(page, '2027-01-05')).toHaveAttribute('aria-label', /Recovery night.*Overtime/);
});
