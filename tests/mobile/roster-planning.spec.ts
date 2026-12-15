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
  await expect(day(page, '2027-01-06')).toHaveAttribute('aria-pressed', 'true');
  await expect(bar).toContainText('4 selected');
  await bar.getByText('Copy', { exact: true }).click();
  await button(page, 'Pick on calendar').click();
  await day(page, '2027-01-12').click();
  await expect(page.getByLabel('First destination date')).toHaveValue('2027-01-12');
  await page.getByText('Review each date', { exact: true }).click();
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

test('three copies follow the source, require fresh approval and undo together', async ({ page }, info) => {
  await open(page);
  await button(page, 'Edit').click();
  await day(page, '2027-01-08').click();
  await day(page, '2027-01-05').click();
  await button(page, 'Copy').click();
  await expect(page.getByLabel('First destination date')).toHaveValue('2027-01-09');
  await page.getByLabel('Replace 4 existing shifts').check();
  await button(page, 'One more copy').click();
  await expect(page.getByLabel('Replace 8 existing shifts')).not.toBeChecked();
  await page.getByLabel('Number of copies').fill('3');
  await button(page, 'Pick on calendar').click();
  await day(page, '2027-01-09').click();
  await expect(page.getByLabel('Number of copies')).toHaveValue('3');
  await expect(page.locator('.copy-result')).toContainText('12 dates');
  await capture(page, info, 'copy-three');
  await page.getByLabel('Replace 12 existing shifts').check();
  await button(page, 'Paste 12 dates').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  for (const d of ['09', '13', '17'])
    await expect(day(page, '2027-01-' + d)).toHaveAttribute('aria-label', /Rest/);
  await page.locator('.phone-edit-bar').getByLabel('Undo').click();
  await expect(day(page, '2027-01-13')).toHaveAttribute('aria-label', /Rest/);
  await expect(day(page, '2027-01-12')).toHaveAttribute('aria-label', /Night/);
});

test('common tasks are reachable from Today and a settings search', async ({ page }) => {
  await open(page);
  await page.locator('.mobile-nav').getByRole('button', { name: 'Today' }).click();
  await page.locator('.today-actions').getByText('Overtime').click();
  await expect(page.getByRole('dialog')).toContainText('Overtime');
  await button(page, 'Cancel').click();
  await button(page, 'More').click();
  const search = page.getByLabel('Find a tool or setting');
  await search.fill('dark mode');
  await page.locator('.more-row').filter({ hasText: 'Appearance' }).click();
  await expect(page.getByLabel('Theme', { exact: true })).toBeVisible();
  await page.locator('.mobile-nav').getByRole('button', { name: 'More' }).click();
  await search.fill('shift colours');
  await page.locator('.more-row').filter({ hasText: 'Shift types' }).click();
  await button(page, 'All settings').click();
  await page.getByLabel('Find a setting').fill('dark mode');
  await expect(page.locator('.settings-directory .more-row')).toHaveCount(1);
  await page.locator('.settings-directory .more-row').click();
  await expect(page.getByLabel('Theme', { exact: true })).toBeVisible();
});

test('range crosses a month and fills three empty cycles with one undo', async ({ page }) => {
  await open(page);
  await button(page, 'Schedule').click();
  await button(page, 'Copy dates from calendar').click();
  await day(page, '2027-01-30').click();
  const source = await day(page, '2027-01-30').locator('.cell-shift strong').innerText();
  await button(page, 'Next month').click();
  await day(page, '2027-02-02').click();
  await expect(page.locator('.phone-edit-bar')).toContainText('4 selected');
  await button(page, 'Copy').click();
  await page.getByLabel('First destination date').fill('2027-05-01');
  await page.getByLabel('Number of copies').fill('3');
  await button(page, 'Paste 12 dates').click();
  for (const date of ['01', '05', '09']) {
    await expect(day(page, '2027-05-' + date).locator('.cell-shift strong')).toHaveText(source);
  }
  await expect(day(page, '2027-05-12').locator('.cell-shift')).toHaveCount(1);
  await expect(day(page, '2027-05-13').locator('.cell-shift')).toHaveCount(0);
  await page.locator('.phone-edit-bar').getByLabel('Undo').click();
  for (const date of ['01', '05', '09', '12']) {
    await expect(day(page, '2027-05-' + date).locator('.cell-shift')).toHaveCount(0);
  }
});

test('More exposes the full directory and opens the detected rotation', async ({ page }) => {
  await open(page);
  await button(page, 'More').click();
  const directory = page.locator('.grouped-menu');
  for (const name of [
    'Continue existing roster',
    'Copy dates from calendar',
    'Build a pattern',
    'Change history',
    'Backup & files',
    'Appearance',
    'Overtime',
    'Compare schedules',
    'Paint shifts',
    'Calendar tools',
    'Account',
  ]) {
    await expect(directory.getByText(name, { exact: true })).toBeVisible();
  }
  await page.getByLabel('Jump to tools').selectOption({label:'Files & history'});
  await expect(directory.getByText('Backup & files', { exact: true })).toBeInViewport();
  await page.getByLabel('Find a tool or setting').fill('continue shift pattern');
  await directory.getByText('Continue existing roster').click();
  await expect(page.locator('.cycle-strip>div')).toHaveCount(12);
});

test('Repeat previews selected shifts without opening the editing menu', async ({ page }) => {
  await open(page);
  await button(page, 'Edit').click();
  await day(page, '2027-01-05').click();
  await day(page, '2027-01-16').click();
  await page.locator('.phone-edit-bar').getByText('Repeat', { exact: true }).click();
  await expect(page.getByLabel('Start date (day 1)')).toHaveValue('2027-01-17');
});

test('saved pattern continuation starts immediately after the final cycle', async ({ page }) => {
  await open(page, 'overtime');
  await button(page, 'Add').click();
  await button(page, 'Continue shift pattern').click();
  await expect(page.getByLabel('Start date (day 1)')).toHaveValue('2030-04-12');
});

test('viewers see navigation without write shortcuts', async ({ page }) => {
  await open(page, 'viewer', 'dark');
  await button(page, 'More').click();
  await expect(page.locator('.grouped-menu').getByText('Calendar views', { exact: true })).toBeVisible();
  await expect(
    page.locator('.more-row').filter({ hasText: /Copy dates|Continue existing|Paint shifts|Build a pattern/ })
  ).toHaveCount(0);
});
