import {test,expect,type Page,type TestInfo} from '@playwright/test';

async function openCalendar(page:Page,date:string,roster='dates',theme='light'){
 await page.goto(`./?preview=demo&date=${date}&layout=installed&theme=${theme}&roster=${roster}`);
 await expect(page.locator('.calendar-screen .month-grid')).toBeVisible();
 await expect(page.locator('.mobile-nav')).toBeVisible();
}

async function attach(page:Page,info:TestInfo,name:string){
 await info.attach(name,{body:await page.screenshot(),contentType:'image/png'});
}

async function calendarMetrics(page:Page){
 return page.evaluate(()=>{
  const grid=document.querySelector('.calendar-screen .month-grid') as HTMLElement;
  const cells=[...document.querySelectorAll('.calendar-screen .month-grid > .calendar-cell')] as HTMLElement[];
  const peek=document.querySelector('.calendar-screen .phone-day-peek') as HTMLElement;
  const nav=document.querySelector('.calendar-screen .mobile-nav') as HTMLElement;
  const navButtons=[...nav.querySelectorAll('button')] as HTMLElement[];
  const firstDuty=document.querySelector('.calendar-screen .calendar-cell .cell-shift') as HTMLElement|null;
  return {
   cellCount:cells.length,
   gridHeight:grid.getBoundingClientRect().height,
   cellHeight:cells[0]?.getBoundingClientRect().height||0,
   peekHeight:peek.getBoundingClientRect().height,
   navHeight:nav.getBoundingClientRect().height,
   minNavTap:Math.min(...navButtons.map(button=>button.getBoundingClientRect().height)),
   dutyFont:firstDuty?parseFloat(getComputedStyle(firstDuty).fontSize):0,
   pageScrollable:document.documentElement.scrollHeight>innerHeight+1||document.body.scrollHeight>innerHeight+1,
   frameBottom:nav.getBoundingClientRect().bottom,
   viewportHeight:innerHeight
  };
 });
}

test('five-row months breathe more while six-row months stay fully visible',async({page},info)=>{
 await openCalendar(page,'2026-10-19');
 const five=await calendarMetrics(page);
 expect(five.cellCount).toBe(35);
 expect(five.pageScrollable).toBe(false);
 expect(five.minNavTap).toBeGreaterThanOrEqual(44);
 expect(five.frameBottom).toBeLessThanOrEqual(five.viewportHeight+1);
 await attach(page,info,'adaptive-five-row-month');

 await openCalendar(page,'2026-08-19');
 const six=await calendarMetrics(page);
 expect(six.cellCount).toBe(42);
 expect(six.pageScrollable).toBe(false);
 expect(six.minNavTap).toBeGreaterThanOrEqual(44);
 expect(six.frameBottom).toBeLessThanOrEqual(six.viewportHeight+1);
 expect(five.cellHeight).toBeGreaterThan(six.cellHeight);
 if(page.viewportSize()!.height>=601)expect(five.dutyFont).toBeGreaterThan(six.dutyFont);
 await attach(page,info,'adaptive-six-row-month');
});

test('selected-date inspector adapts without pushing navigation away',async({page},info)=>{
 await openCalendar(page,'2026-10-19','empty');
 const quiet=await calendarMetrics(page);
 await attach(page,info,'adaptive-quiet-date');

 await openCalendar(page,'2026-10-19','stress','dark');
 const busy=await calendarMetrics(page);
 if(page.viewportSize()!.height>=601)expect(busy.peekHeight).toBeGreaterThan(quiet.peekHeight);
 expect(busy.pageScrollable).toBe(false);
 expect(busy.minNavTap).toBeGreaterThanOrEqual(44);
 expect(busy.frameBottom).toBeLessThanOrEqual(busy.viewportHeight+1);
 const duty=page.locator('.phone-peek-duty > span');
 await expect(duty).toBeVisible();
 const dutyLayout=await duty.evaluate(el=>{
  const rect=el.getBoundingClientRect();
  const style=getComputedStyle(el);
  return {
   overflows:el.scrollWidth>el.clientWidth,
   overflow:style.overflow,
   textOverflow:style.textOverflow,
   whiteSpace:style.whiteSpace,
   left:rect.left,
   right:rect.right,
   viewportWidth:innerWidth
  };
 });
 expect(dutyLayout.left).toBeGreaterThanOrEqual(-1);
 expect(dutyLayout.right).toBeLessThanOrEqual(dutyLayout.viewportWidth+1);
 if(page.viewportSize()!.height>=601){
  expect(dutyLayout.overflows).toBe(true);
  expect(dutyLayout.overflow).toBe('hidden');
  expect(dutyLayout.textOverflow).toBe('ellipsis');
  expect(dutyLayout.whiteSpace).toBe('nowrap');
 }
 await attach(page,info,'adaptive-busy-date');
});

test('overtime stays visible beside the duty even with a note first',async({page},info)=>{
 await openCalendar(page,'2027-01-05','overtime');
 await expect(page.locator('.period-ot')).toHaveText('OT ×4');
 const fifth=page.locator('[data-roster-date="2027-01-05"]');
 await expect(fifth.locator('.ot-marker')).toHaveText('OT');
 await expect(fifth.locator('.cell-shift strong')).toHaveText('R');
 await expect(fifth).toHaveAccessibleName(/Overtime 19:00–23:00/);
 const night=page.locator('[data-roster-date="2027-01-13"]');
 await expect(night.locator('.ot-marker')).toBeVisible();
 await night.click();
 await expect(page.locator('.phone-peek-notes')).toContainText('OT 19:00–07:00 next day');
 if(page.viewportSize()!.height>600){
  await expect(night.locator('.month-overtime')).toHaveText('19–07');
  await expect(fifth.locator('.entry-count')).toBeVisible();
  expect(await fifth.locator('.entry-count').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  expect(await fifth.locator('.month-overtime').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
  expect(await night.locator('.month-overtime').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 }
 await attach(page,info,'overtime-january');
 await page.getByRole('button',{name:'Week',exact:true}).click();
 await expect(night.locator('[data-overtime]')).toContainText('OT 19:00–07:00 next day');
});

test('More filters tools and restores them on clear',async({page})=>{
 await openCalendar(page,'2027-01-05');
 await page.locator('.mobile-nav').getByRole('button',{name:'More'}).click();
 await page.getByLabel('Find a tool or setting').fill('apple');
 await expect(page.locator('.more-row')).toHaveCount(1);
 await expect(page.locator('.more-row')).toContainText('Calendar sync');
 await page.getByLabel('Clear filter').click();
 await expect(page.locator('.more-row').first()).toContainText('Copy dates from calendar');
 await expect(page.locator('.more-row').getByText('My schedule',{exact:true})).toBeVisible();
});

test('searching OT finds timed and untimed overtime without matching ordinary notes',async({page})=>{
 await openCalendar(page,'2027-01-05','overtime');
 await page.getByRole('button',{name:'Calendar menu',exact:true}).click();
 await page.getByRole('button',{name:'Search calendar',exact:true}).click();
 await page.getByRole('searchbox').fill('OT');
 await expect(page.locator('.search-results .event-row')).toHaveCount(4);
 await expect(page.locator('.search-results')).toContainText('19:00–07:00 next day');
});

test('compact duty labels fit and minute-specific OT shows both endpoints',async({page})=>{
 await openCalendar(page,'2027-01-05','overtime');
 await page.setViewportSize({width:390,height:844});
 const interval=page.locator('[data-roster-date="2027-01-15"] .month-overtime');
 await expect(interval.locator('.ot-end')).toBeVisible();
 await expect(interval).toContainText('19:30');
 await expect(interval.locator('.ot-end')).toHaveText('23:45');
 await page.setViewportSize({width:320,height:670});
 await expect(page.locator('[data-roster-date="2027-01-05"] .ot-marker')).toBeVisible();
 await expect.poll(()=>page.locator('.month-grid .cell-shift').evaluateAll(nodes=>
  nodes.filter(el=>el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1).length
 )).toBe(0);
});

test('saved duty colour fills the entire date before and after selection',async({page})=>{
 await openCalendar(page,'2027-01-05','overtime','dark');
 for(const view of ['Month','Week']){
  if(view==='Week')await page.getByRole('button',{name:'Week',exact:true}).click();
  const cell=page.locator('[data-roster-date="2027-01-07"]');
  const matchesColour=()=>cell.evaluate(el=>{
   const style=getComputedStyle(el);
   const probe=document.createElement('span');
   probe.style.color=style.getPropertyValue('--duty-cell-bg');
   el.appendChild(probe);
   const matches=!!probe.style.color && style.backgroundColor===getComputedStyle(probe).color;
   probe.remove();
   return matches;
  });
  await expect.poll(matchesColour).toBe(true);
  await cell.click();
  await expect.poll(matchesColour).toBe(true);
 }
});
