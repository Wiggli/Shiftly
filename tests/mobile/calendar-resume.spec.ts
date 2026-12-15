import {test,expect,type Page,type TestInfo} from '@playwright/test';

const before='2026-12-11T22:59:30Z'; // 23:59 in the sample calendar's Malta timezone.
const after='2026-12-11T23:00:30Z';
const oldDay='2026-12-11';
const today='2026-12-12';

async function capture(page:Page, info:TestInfo, name:string){
 const path=info.outputPath(name+'.png');
 await page.screenshot({path});
 await info.attach(name,{path,contentType:'image/png'});
}

test('calendar updates the Today marker immediately on return, without moving the date being reviewed',async({page},info)=>{
 await page.clock.install({time:new Date(before)});
 await page.goto('./?preview=demo&date='+oldDay+'&layout=installed&theme=dark&roster=empty');
 const yesterday=page.locator(`[data-roster-date="${oldDay}"]`);
 const next=page.locator(`[data-roster-date="${today}"]`);
 await expect(yesterday).toHaveAttribute('aria-current','date');
 await expect(yesterday).toHaveAttribute('aria-pressed','true');

 // Mobile browsers throttle timers while the app is backgrounded.
 await page.clock.setSystemTime(new Date(after));
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
 await expect(next).toHaveAttribute('aria-current','date',{timeout:2500});
 await expect(yesterday).toHaveAttribute('aria-pressed','true');
 await capture(page,info,'resumed-calendar');
});

test('the open Today tab recalculates its date on resume',async({page},info)=>{
 await page.clock.install({time:new Date(before)});
 await page.goto('./?preview=demo&date='+oldDay+'&layout=browser&theme=light&roster=empty');
 await page.locator('.mobile-nav').getByRole('button',{name:'Today',exact:true}).click();
 const feature=page.locator('.today-feature');
 await expect(feature).toContainText(/December 11|11 December/);
 await page.clock.setSystemTime(new Date(after));
 await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
 await expect(feature).toContainText(/December 12|12 December/,{timeout:2500});
 await capture(page,info,'resumed-today');
 await feature.getByRole('button',{name:'View day'}).click();
 const day=page.locator(`[data-roster-date="${today}"]`);
 await expect(day).toHaveAttribute('aria-current','date');
 await expect(day).toHaveAttribute('aria-pressed','true');
});

test('resuming after midnight keeps the active night shift on its start date',async({page},info)=>{
 await page.clock.install({time:new Date('2026-12-12T22:59:30Z')});
 await page.goto('./?preview=demo&date=2026-12-12&layout=installed&theme=dark&roster=rotation');
 await page.locator('.mobile-nav').getByRole('button',{name:'Today',exact:true}).click();
 const feature=page.locator('.today-feature');
 await expect(feature.getByRole('heading',{name:'Night',exact:true})).toBeVisible();
 await expect(feature).toContainText('ON SHIFT');
 await page.clock.setSystemTime(new Date('2026-12-12T23:00:30Z'));
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
 await expect(feature).toContainText(/Started (Saturday,? )?(12 December|December 12)/,{timeout:2500});
 await expect(feature).toContainText('Ends today at 07:00');
 await capture(page,info,'resumed-overnight-shift');
 await feature.getByRole('button',{name:'View day'}).click();
 await expect(page.locator('[data-roster-date="2026-12-12"]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('[data-roster-date="2026-12-13"]')).toHaveAttribute('aria-current','date');
});

test('night entries show their date, save to the chosen day and reopen directly',async({page},info)=>{
 await page.clock.install({time:new Date('2026-12-13T02:00:00Z')});
 await page.goto('./?preview=demo&date=2026-12-13&layout=installed&theme=dark&roster=rotation');
 await page.locator('.mobile-nav').getByRole('button',{name:'Today',exact:true}).click();
 const feature=page.locator('.today-feature');
 const current=feature.getByRole('button',{name:/Today · 13 Dec/});
 await expect(current).toHaveAttribute('aria-pressed','true');
 await feature.locator('.today-actions').getByText('Overtime',{exact:true}).click();
 await expect(page.locator('.quick-form-heading')).toContainText('13 December');
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await feature.getByRole('button',{name:/Shift start · 12 Dec/}).click();
 await capture(page,info,'night-entry-date');
 await feature.getByText('Note',{exact:true}).click();
 await expect(page.locator('.quick-form-heading')).toContainText('12 December');
 await page.getByPlaceholder('Write your note…').fill('Sample night note');
 await page.getByRole('button',{name:'Save',exact:true}).click();
 await expect(page.locator('.daily-entries').getByText('Sample night note')).toBeVisible();
 await current.click();
 await expect(page.locator('.daily-entries').getByText('Sample night note')).toHaveCount(0);
 await feature.getByRole('button',{name:/Shift start · 12 Dec/}).click();
 await page.locator('.daily-entries').getByText('Sample night note').click();
 await expect(page.getByRole('dialog').locator('textarea').first()).toHaveValue('Sample night note');
});
