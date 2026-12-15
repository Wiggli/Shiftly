const fs=require('node:fs'),{test}=require('node:test'),assert=require('node:assert/strict'),ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const More=require('../app/ui/MoreView.tsx').default,Day=require('../app/ui/DayDetails.tsx').default,EventEditor=require('../app/ui/EventEditor.tsx').default,ShiftEditor=require('../app/ui/ShiftEditor.tsx').default,Setup=require('../app/ui/GettingStarted.tsx').default;
const {defaults}=require('../lib/engine.ts'),noop=()=>{};
test('More keeps Insights, settings, roster access and app distribution reachable without duplicating primary tabs',()=>{const html=renderToStaticMarkup(React.createElement(More,{onPage:noop,onModal:noop}));for(const label of ['Getting started','Insights','Sharing','Manage schedules','Settings','App &amp; help','Calendar sync','Backup &amp; files'])assert.ok(html.includes(label));assert.ok(!html.includes('>Today<'));});
test('Day details render multiple events, private notes and shift assignment together, with visible copy and paste controls',()=>{const html=renderToStaticMarkup(React.createElement(Day,{date:'2026-11-17',roster:{id:'main',name:'Andre'},shift:defaults[1],shifts:defaults,events:[{id:'car',emoji:'🚗',title:'Car service',time:'10:00'},{id:'note',emoji:'📝',title:'Daily note',private:true,notes:'Remember keys'}],writable:true,onAssign:noop,onEvent:noop,onShift:noop,onNote:noop,onCopy:noop,onPaste:noop,onRotation:noop,comparisons:[]}));assert.ok(html.includes('Night'));assert.ok(html.includes('Car service'));assert.ok(html.includes('Remember keys'));assert.ok(html.includes('Copy shift'));assert.ok(html.includes('Paste shift'));assert.ok(!html.includes('<details'));});
test('Viewer event fields are disabled and private notes remain disabled for a different author',()=>{const base={date:'2026-11-17',writable:false,identity:{id:'viewer'},onClose:noop,onSave:noop,value:{id:'e',date:'2026-11-17',title:'Car service',emoji:'🚗',time:'10:00',notes:'',notesPrivate:true,private:false,author:'owner',reminders:[]}};const html=renderToStaticMarkup(React.createElement(EventEditor,base));assert.ok(html.includes('<fieldset class="shift-editor-fields" disabled=""'));assert.ok(!html.includes('Save event'));assert.ok(html.includes('<textarea disabled=""'));});
test('Shift editing retains native emoji fields and advanced controls without making them the first interaction',()=>{const html=renderToStaticMarkup(React.createElement(ShiftEditor,{value:defaults[1],writable:true,onClose:noop,onSave:noop}));assert.ok(html.includes('🌙'));assert.ok(html.includes('Starts'));assert.ok(html.includes('<details class="disclosure"><summary>More shift options'));assert.ok(html.includes('Break, minutes'));assert.ok(html.includes('Hourly pay'));});
test('First-time setup asks how someone works without requiring internal concepts',()=>{const html=renderToStaticMarkup(React.createElement(Setup,{s:{shifts:defaults,role:'owner'},roster:{id:'main',name:'My roster',color:'#1570ef'},date:'2026-11-01',onClose:noop,onApply:noop}));for(const label of ['Set up my schedule','How do you normally work?','Regular repeating pattern','Same shifts every week','I’ll add shifts myself','Set up later'])assert.ok(html.includes(label));assert.ok(!html.includes('Roster name'));});

const CellEntries=require('../app/ui/CellEntries.tsx').default;
test('Calendar entries show overtime, leave and appointment time, with bounded overflow and optional icons',()=>{
 const events=[{id:'1',title:'Overtime night',emoji:'💼',time:''},{id:'2',title:'Dermatology procedure',emoji:'🏥',time:'08:30'},{id:'3',title:'Leave',emoji:'📝',time:''}];
 const html=renderToStaticMarkup(React.createElement(CellEntries,{events}));
 assert.ok(html.includes('Overtime night'));assert.ok(html.includes('08:30'));assert.ok(html.includes('Dermatology procedure'));assert.ok(html.includes('+1 more'));
 const icons=renderToStaticMarkup(React.createElement(CellEntries,{events,iconsOnly:true}));assert.ok(!icons.includes('cell-entry-text'));assert.ok(icons.includes('🏥'));
 const note=renderToStaticMarkup(React.createElement(CellEntries,{events:[{id:'n',title:'Daily note',notes:'Bring paperwork',emoji:'📝',time:''}]}));assert.ok(note.includes('Bring paperwork'));
 const {settingsSchema}=require('../lib/validation.ts');assert.equal(settingsSchema.parse({eventLabels:false}).eventLabels,false);
});

test('Compare exposes a clear exit and roster management offers recoverable deletion with viewer protections',()=>{
 const {ScheduleContext}=require('../app/ui/ScheduleSwitcher.tsx'),Manager=require('../app/ui/RosterManager.tsx').default;
 const context=renderToStaticMarkup(React.createElement(ScheduleContext,{calendar:{name:'Family'},roster:{id:'main',name:'Mine',color:'#123456'},count:2,comparing:true,onOpen:noop,onCompare:noop}));assert.ok(context.includes('Done comparing'));
 const props={calendarName:'Family',rosters:[{id:'main',name:'Mine',color:'#123456'},{id:'wife',name:'Wife',color:'#654321'},{id:'old',name:'Old job',color:'#111111',archived:true}],active:'main',comparisons:[],onActive:noop,onComparisons:noop,onSave:noop,onDelete:noop,onClose:noop,writable:true};
 const html=renderToStaticMarkup(React.createElement(Manager,props));assert.ok(html.includes('Name, colour &amp; delete'));assert.ok(html.includes('Removed schedules · restore (1)'));assert.ok(html.includes('Restore schedule'));
 const viewer=renderToStaticMarkup(React.createElement(Manager,{...props,writable:false}));assert.ok(!viewer.includes('Name, colour &amp; delete'));assert.ok(!viewer.includes('Restore schedule'));
 const last=renderToStaticMarkup(React.createElement(Manager,{...props,rosters:[props.rosters[0]]}));assert.ok(!last.includes('Remove schedule:'));assert.ok(last.includes('Add another before deleting'));
});

test('Pattern creation exposes inline shift management and excludes deleted types from new choices while showing saved sequence references',()=>{const PatternEditor=require('../app/ui/PatternEditor.tsx').default;const shifts=[...defaults,{...defaults[0],id:'old-job',name:'Old job',archived:true}];const html=renderToStaticMarkup(React.createElement(PatternEditor,{s:{shifts,patterns:[],occurrences:[],role:'owner'},date:'2026-11-01',onClose:noop,onSave:noop,onShiftSave:noop,value:{id:'p',name:'Pattern',items:['old-job','night'],start:'2026-11-01',repeat:100}}));assert.ok(html.includes('Create a shift'));assert.ok(html.includes('Step 1 of 2'));assert.ok(!html.includes('Number of repetitions'));assert.ok(html.includes('Manage shifts'));assert.ok(html.includes('Replace day 1: Old job'));assert.ok(!html.includes('Remove day 1'));const palette=html.split('<div class="shift-palette">')[1].split('</div>')[0];assert.ok(!palette.includes('Old job'));});
test('Shift editor offers recoverable delete or restore and viewers cannot perform either action',()=>{const html=renderToStaticMarkup(React.createElement(ShiftEditor,{value:defaults[1],writable:true,onClose:noop,onSave:noop}));assert.ok(html.includes('Delete shift'));assert.ok(html.includes('Existing dates and patterns remain intact'));const restored=renderToStaticMarkup(React.createElement(ShiftEditor,{value:{...defaults[1],archived:true},writable:true,onClose:noop,onSave:noop}));assert.ok(restored.includes('Restore shift'));const viewer=renderToStaticMarkup(React.createElement(ShiftEditor,{value:defaults[1],writable:false,onClose:noop,onSave:noop}));assert.ok(!viewer.includes('>Delete shift<'));});

test('Day quick entries are available to editors and hidden from viewers',()=>{const props={date:'2026-11-17',roster:{id:'main',name:'Andre'},shift:defaults[1],shifts:defaults,events:[],comparisons:[],onAssign:noop,onEvent:noop,onShift:noop,onQuickEntry:noop};const html=renderToStaticMarkup(React.createElement(Day,{...props,writable:true}));for(const label of ['Overtime','Leave','Appointment'])assert.ok(html.includes('>'+label+'</button>'));const viewer=renderToStaticMarkup(React.createElement(Day,{...props,writable:false}));assert.ok(!viewer.includes('quick-entry-actions'));});
test('Quick drafts preserve the date, default to private, have no made-up time and display in cells',()=>{const {quickEntryDraft,quickEntries}=require('../lib/quick-entries.ts'),{eventSchema}=require('../lib/validation.ts');for(const preset of quickEntries){const draft=quickEntryDraft(preset.kind,'2026-11-17');assert.equal(draft.date,'2026-11-17');assert.equal(draft.time,'');assert.equal(draft.private,true);assert.equal(draft.notesPrivate,true);assert.ok(!draft.id);const event={...draft,id:'new-entry'};eventSchema.parse(event);const html=renderToStaticMarkup(React.createElement(CellEntries,{events:[event]}));assert.ok(html.includes(preset.label));}assert.throws(()=>quickEntryDraft('invalid','2026-11-17'),/supported/);});
test('Quick entry review explains markers and allows changing privacy before saving',()=>{const {quickEntryDraft}=require('../lib/quick-entries.ts');const html=renderToStaticMarkup(React.createElement(EventEditor,{value:{...quickEntryDraft('overtime','2026-11-17'),quickEntryKind:'overtime'},date:'2026-11-17',writable:true,identity:{id:'owner'},onClose:noop,onSave:noop}));assert.ok(html.includes('Add overtime'));assert.ok(html.includes('do not change scheduled-hours totals'));assert.ok(html.includes('Who can see this entry?'));assert.ok(html.includes('value="private" selected'));assert.ok(html.includes('Save entry'));assert.ok(!html.includes('>Delete</button>'));});

test('Every dismissible sheet offers a labelled Back button and pattern steps have a local return',()=>{const {Sheet}=require('../app/ui/primitives.tsx');const html=renderToStaticMarkup(React.createElement(Sheet,{title:'Add a note',onClose:noop},'Draft'));assert.ok(html.includes('sheet-back'));assert.ok(html.includes('Back</button>'));assert.ok(html.includes('aria-label="Close"'));const blocked=renderToStaticMarkup(React.createElement(Sheet,{title:'Saving',onClose:noop,backDisabled:true},'Draft'));assert.ok(blocked.includes('sheet-back" disabled=""'));});

test('Common options remain discoverable through named controls rather than anonymous menus',()=>{const props={value:defaults[1],writable:true,onClose:noop,onSave:noop};const shift=renderToStaticMarkup(React.createElement(ShiftEditor,props));for(const label of ['More shift options','Label &amp; appearance','Breaks, location &amp; shift duration','Reminder preference &amp; estimated pay'])assert.ok(shift.includes(label));const event=renderToStaticMarkup(React.createElement(EventEditor,{date:'2026-11-17',writable:true,onClose:noop,onSave:noop}));assert.ok(event.indexOf('Short calendar label')>event.indexOf('More options'));assert.ok(event.indexOf('Repeats')>event.indexOf('More options'));assert.ok(event.includes('Location, link &amp; reminder preference'));});
test('Off and leave editors do not ask for working times in the basic form',()=>{for(const value of [defaults[2],defaults[3]]){const html=renderToStaticMarkup(React.createElement(ShiftEditor,{value,writable:true,onClose:noop,onSave:noop}));const basic=html.split('<details')[0];assert.ok(!basic.includes('>Starts<'));assert.ok(!basic.includes('>Ends<'));assert.ok(html.includes('Optional start time'));assert.ok(html.includes('Abbreviation'));}});
test('Roster comparison is a focused chooser with a direct action and no edit or delete distractions',()=>{const Manager=require('../app/ui/RosterManager.tsx').default;const props={calendarName:'Family',rosters:[{id:'main',name:'Andre',color:'#123456'},{id:'wife',name:'Sarah',color:'#654321'}],active:'main',comparisons:['wife'],onActive:noop,onComparisons:noop,onSave:noop,onDelete:noop,onCompare:noop,onSetup:noop,writable:true,onClose:noop,initialCompare:true};const html=renderToStaticMarkup(React.createElement(Manager,props));assert.ok(html.includes('Compare schedules'));assert.ok(html.includes('Show comparison'));assert.ok(html.includes('Sarah'));assert.ok(!html.includes('Name, colour'));assert.ok(!html.includes('Create schedule'));});
test('Familiar rhythms have descriptive sequences and a distinct Rest and Off',()=>{const Rhythms=require('../app/ui/FamiliarRhythms.tsx').default;const html=renderToStaticMarkup(React.createElement(Rhythms,{writable:true,onChoose:noop}));assert.ok(html.includes('DNRO with extra day'));assert.ok(html.includes('Day → Night → Rest → Off'));assert.ok(html.includes('12-day cycle'));const viewer=renderToStaticMarkup(React.createElement(Rhythms,{writable:false,onChoose:noop}));assert.ok(viewer.includes('<button disabled=""'));});

test('Annotated date retains a readable duty label beside its leave and notes, including icon-only layouts',()=>{
 const CellDuty=require('../app/ui/CellDuty.tsx').default;
 const duty=renderToStaticMarkup(React.createElement(CellDuty,{shift:defaults[1],settings:{label:'icon'},annotated:true}));
 const entries=renderToStaticMarkup(React.createElement(CellEntries,{events:[{id:'leave',title:'Annual leave',emoji:'🌿',notes:'',time:''}]}));
 assert.ok(duty.includes('Planned duty: Night'));assert.ok(duty.includes('<strong>N</strong>'));assert.ok(entries.includes('Annual leave'));
});
test('Selected day shows full note text inline, preserves the duty and keeps editing explicit',()=>{
 const Summary=require('../app/ui/SelectedDaySummary.tsx').default;
 const props={date:'2026-11-03',shift:defaults[1],events:[{id:'leave',date:'2026-11-03',title:'Annual leave',emoji:'🌿',time:'',notes:'First line\nFull note visible here',private:true,reminders:[]}],writable:true,onEdit:noop,onAddNote:noop,onEditEntry:noop};
 const html=renderToStaticMarkup(React.createElement(Summary,props));assert.ok(html.includes('<section'));assert.ok(html.includes('Night'));assert.ok(html.includes('Annual leave'));assert.ok(html.includes('First line\nFull note visible here'));assert.ok(html.includes('Change duty'));assert.ok(!html.includes('role="dialog"'));assert.ok(!html.includes('<details'));
 const viewer=renderToStaticMarkup(React.createElement(Summary,{...props,writable:false}));assert.ok(!viewer.includes('Add a note'));assert.ok(!viewer.includes('aria-label="Edit Annual leave"'));
 const empty=renderToStaticMarkup(React.createElement(Summary,{...props,shift:undefined,events:[]}));assert.ok(empty.includes('No duty planned'));assert.ok(empty.includes('No entries or notes for this date'));
});

test('Daily panel exposes direct duty choices and all three common entries without another dialog',()=>{const Summary=require('../app/ui/SelectedDaySummary.tsx').default;const props={date:'2026-11-03',shift:defaults[1],shifts:defaults,events:[],writable:true,onAssign:async()=>true,onEdit:noop,onAddNote:noop,onEditEntry:noop,onQuickEntry:noop,onAddEntry:noop};const html=renderToStaticMarkup(React.createElement(Summary,props));for(const label of ['Choose duty','Overtime','Leave','Note','More day options','Other entry'])assert.ok(html.includes(label));assert.ok(html.includes('aria-pressed="true"'));assert.ok(!html.includes('<details'));assert.ok(!html.includes('role="dialog"'));const viewer=renderToStaticMarkup(React.createElement(Summary,{...props,writable:false}));assert.ok(!viewer.includes('Choose duty'));assert.ok(!viewer.includes('selected-day-actions'));});

test('Edit workspace exposes selectable duties, copy, repeat, range and saved-pattern actions without committing a draft',()=>{const Tools=require('../app/ui/RosterEditTools.tsx').default;const props={paint:'',multi:true,dates:['2026-11-01','2026-11-02'],shifts:defaults,month:'2026-11',selected:'2026-11-01',onTarget:noop,onAssign:noop,onCopy:noop,onPaste:noop,onRepeat:noop,onRepeatCopy:noop,onNewPattern:noop,onSavedPatterns:noop,onDone:noop,onUndo:noop,onRedo:noop,status:'Saved',setDates:noop,setPaint:noop,setMulti:noop};const html=renderToStaticMarkup(React.createElement(Tools,props));for(const label of ['Edit mode','2 dates selected','Copy duties','Repeat selection','Build a pattern','Use saved pattern','Undo','Redo','Changes save as you edit'])assert.ok(html.includes(label));assert.ok(!html.includes('<details open'));const {copyBlock}=require('../lib/roster-edit.ts');const source={calendar:{id:'c'},shifts:defaults,patterns:[],events:[],occurrences:[{id:'2026-11-01',date:'2026-11-01',shiftId:'night'}]};const clipboard=copyBlock(source,['2026-11-01']);const paste=renderToStaticMarkup(React.createElement(Tools,{...props,multi:false,dates:[],clipboard}));for(const label of ['Start pasting on','Paste here','Repeat pattern','Copies duties only'])assert.ok(paste.includes(label));});
test('Edit action dock switches from Copy to Paste and keeps an explicit Done action',()=>{const Dock=require('../app/ui/EditModeDock.tsx').default,props={paint:'',multi:true,count:4,selected:'2026-11-01',hasClipboard:true,onCopy:noop,onPaste:noop,onUndo:noop,onDone:noop};const copy=renderToStaticMarkup(React.createElement(Dock,props));assert.ok(copy.includes('4 dates selected'));assert.ok(copy.includes('Copy</button>'));assert.ok(copy.includes('Done</button>'));const paste=renderToStaticMarkup(React.createElement(Dock,{...props,multi:false}));assert.ok(paste.includes('Paste destination'));assert.ok(paste.includes('Paste</button>'));});

test('Fast entry forms keep saved duty times optional and leave and notes separate from duty assignment',()=>{const {fastEntryDraft,dutyTimeChoices}=require('../lib/quick-entries.ts'),Form=require('../app/ui/QuickEntryForm.tsx').default;const props={shifts:defaults,writable:true,onChange:noop,onSave:async()=>true,onCancel:noop,onMore:noop};for(const kind of ['overtime','leave','note']){const value=fastEntryDraft(kind,'2026-11-03','draft-'+kind);assert.equal(value.date,'2026-11-03');assert.equal(value.private,true);assert.equal(value.notesPrivate,true);assert.equal(value.time,'');assert.ok(!('shiftId' in value));const html=renderToStaticMarkup(React.createElement(Form,{...props,value}));assert.ok(html.includes('Privacy, repeats and appearance'));assert.ok(html.includes('Only you can see this entry'));assert.ok(!html.includes('type="date"'));assert.ok(!html.includes('Who can see'));if(kind==='overtime'){assert.ok(html.includes('07:00–19:00'));assert.ok(html.includes('19:00–07:00'));}else assert.ok(!html.includes('type="time"'));if(kind==='leave')for(const label of ['Annual','Study','Sick'])assert.ok(html.includes(label));}assert.equal(dutyTimeChoices([...defaults,defaults[0]]).length,2);const value={...fastEntryDraft('overtime','2026-11-03','draft'),_draft:true};const editor=renderToStaticMarkup(React.createElement(EventEditor,{...props,value,date:value.date,onClose:noop}));assert.ok(editor.includes('Add overtime'));assert.ok(!editor.includes('>Delete</button>'));});

test('Calendar view controls retain all views and only offer comparison when a second schedule exists',()=>{const {CalendarViewControl,CalendarViewSheet}=require('../app/ui/CalendarViewControl.tsx');const control=renderToStaticMarkup(React.createElement(CalendarViewControl,{view:'Week',onChange:noop,onMore:noop}));assert.ok(control.includes('aria-label="Calendar view"'));assert.ok(control.includes('aria-pressed="true">Week'));assert.ok(control.includes('More calendar views'));const props={view:'Year',onChange:noop,onClose:noop};const single=renderToStaticMarkup(React.createElement(CalendarViewSheet,{...props,together:false}));for(const view of ['Month','Week','Agenda','Year'])assert.ok(single.includes('>'+view+'</strong>'));assert.ok(!single.includes('>Together</strong>'));const comparison=renderToStaticMarkup(React.createElement(CalendarViewSheet,{...props,together:true}));assert.ok(comparison.includes('>Together</strong>'));});
test('Week overview preserves DNRO dates across the clock change and never changes duties or entries',()=>{const Overview=require('../app/ui/UpcomingRoster.tsx').default;const s={shifts:[...defaults,{...defaults[2],id:'rest',short:'R',name:'Rest'}],patterns:[{id:'plain-dnro',items:['day','night','rest','off'],start:'2026-10-24',repeat:0}],occurrences:[],events:[{id:'note',date:'2026-10-26',title:'Daily note',notes:'Keep this private',time:'',private:true,reminders:[]}]};const before=JSON.stringify(s);const html=renderToStaticMarkup(React.createElement(Overview,{s,today:'2026-10-24',onOpen:noop}));assert.equal((html.match(/<button /g)||[]).length,7);for(const name of ['Day','Night','Rest','Off'])assert.ok(html.includes(', '+name));assert.ok(html.includes('1 entry, '));assert.ok(!html.includes('Keep this private'));assert.ok(html.includes('--duty-cell-bg'));assert.equal(JSON.stringify(s),before);});

test('Compact overtime labels preserve the full title and explicit labels without splitting long words',()=>{const value={id:'o',date:'2026-10-19',title:'Overtime night',time:'',notes:'',reminders:[]};const html=renderToStaticMarkup(React.createElement(CellEntries,{events:[value]}));assert.ok(html.includes('>OT night</span>'));assert.ok(html.includes('title="Overtime night"'));const custom=renderToStaticMarkup(React.createElement(CellEntries,{events:[{...value,entryType:'overtime',cellLabel:'Extra duty'}]}));assert.ok(custom.includes('>Extra duty</span>'));assert.equal(value.title,'Overtime night');});


test('Today labels an overnight duty by its start date, keeps current-day entries separate and shows the following shift',()=>{
 const Today=require('../app/ui/TodayView.tsx').default;
 const state={calendar:{timezone:'Europe/Malta'},shifts:defaults,patterns:[],occurrences:[{date:'2026-11-03',shiftId:'night'},{date:'2026-11-04',shiftId:'off'},{date:'2026-11-05',shiftId:'day'}],events:[{id:'previous',date:'2026-11-03',title:'Previous-day entry'},{id:'current',date:'2026-11-04',title:'Current-day entry',time:'10:00'}]};
 const original=Date.now;
 try{
  Date.now=()=>Date.parse('2026-11-04T03:00:00Z');
  const html=renderToStaticMarkup(React.createElement(Today,{s:state,open:noop}));
  assert.ok(html.includes('Started '+new Date('2026-11-03T12:00:00').toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})));
  assert.ok(html.includes('Ends today at 07:00'));
  assert.ok(html.includes('Current-day entry'));assert.ok(!html.includes('Previous-day entry'));
  const following=html.split('NEXT WORKING SHIFT')[1];
  assert.ok(following.includes(new Date('2026-11-05T12:00:00').toLocaleDateString(undefined,{month:'long',day:'numeric'})));
  assert.ok(!following.includes('In progress'));
  Date.now=()=>Date.parse('2026-11-04T07:00:00Z');
  const ended=renderToStaticMarkup(React.createElement(Today,{s:state,open:noop}));
  assert.ok(!ended.includes('ON SHIFT'));assert.ok(!ended.includes('Started '));
 }finally{Date.now=original;}
});


test('Compact cells reserve the second line for a visible count when three or more entries share a date',()=>{
 const events=[{id:'a',title:'Overtime',entryType:'overtime',time:'19:00'},{id:'b',title:'Daily note',notes:'Bring folder'},{id:'c',title:'Clinic',time:'08:30'}];
 const html=renderToStaticMarkup(React.createElement(CellEntries,{events,compact:true}));
 assert.ok(html.includes('+2 more'));assert.equal((html.match(/class="cell-entry"/g)||[]).length,1);
 assert.ok(!html.includes('Bring folder'));assert.ok(!html.includes('Clinic'));
});

test('Patterns distinguishes dated duties from an empty roster without guessing a rotation from its name',()=>{
 const Status=require('../app/ui/RosterPatternStatus.tsx').default;
 const snapshot={shifts:defaults,patterns:[],occurrences:[{date:'2026-10-01',shiftId:'day'},{date:'2026-10-02',shiftId:'night'},{date:'2026-10-03',shiftId:'off',deleted:true},{date:'2026-10-04',shiftId:'missing'}]};
 const html=renderToStaticMarkup(React.createElement(Status,{snapshot,writable:true,onCreate:noop,onUseDates:noop}));
 assert.ok(html.includes('Your shifts are on the calendar'));assert.ok(html.includes('2 shifts were added individually'));assert.ok(html.includes('Continue existing roster'));assert.ok(!html.includes('No repeating patterns yet'));
 const viewer=renderToStaticMarkup(React.createElement(Status,{snapshot,writable:false,onCreate:noop,onUseDates:noop}));assert.ok(!viewer.includes('<button'));
 const empty=renderToStaticMarkup(React.createElement(Status,{snapshot:{...snapshot,occurrences:[]},writable:true,onCreate:noop,onUseDates:noop}));assert.ok(empty.includes('Set up your work schedule'));
 const linked=renderToStaticMarkup(React.createElement(Status,{snapshot:{...snapshot,patterns:[{id:'p'}]},writable:true,onCreate:noop,onUseDates:noop}));assert.equal(linked,'');
});

const {appViewportHeight}=require('../lib/app-viewport.ts');
test('Installed frame keeps the full layout height when WebKit visual viewport excludes safe areas',()=>{
 assert.equal(appViewportHeight(true,956,894),956);
 assert.equal(appViewportHeight(true,440,419),440);
 assert.equal(appViewportHeight(false,956,810),810);
 assert.equal(appViewportHeight(false,956),956);
});

const WeekDuty=require('../app/ui/WeekDuty.tsx').default;
test('Week duty names and times distinguish overnight work from nonworking dates',()=>{
 const night=renderToStaticMarkup(React.createElement(WeekDuty,{shift:defaults[1]}));
 assert.ok(night.includes('Night'));assert.ok(night.includes('19:00–07:00'));assert.ok(night.includes('+1 day'));
 const off=renderToStaticMarkup(React.createElement(WeekDuty,{shift:defaults[2]}));
 assert.ok(off.includes('Off'));assert.ok(!off.includes('week-duty-time'));
 const empty=renderToStaticMarkup(React.createElement(WeekDuty,{}));assert.ok(empty.includes('Unplanned'));
});

const {patternTimeline}=require('../lib/pattern-timeline.ts');
const PatternCard=require('../app/ui/PatternCard.tsx').default;
test('Pattern status follows date bounds, cycle positions and overlapping rotation priority',()=>{
 const pattern={id:'p',name:'DNRO',items:['day','night','off','off'],start:'2026-10-19',repeat:2};
 assert.deepEqual(patternTimeline(pattern,'2026-10-20'),{state:'active',last:'2026-10-26',cycleDay:2,nextCycle:'2026-10-23'});
 assert.equal(patternTimeline(pattern,'2026-10-18').state,'upcoming');
 assert.equal(patternTimeline(pattern,'2026-10-27').state,'ended');
 assert.equal(patternTimeline(pattern,'2026-10-26').nextCycle,undefined);
 assert.equal(patternTimeline({...pattern,until:'2026-10-21'},'2026-10-22').state,'ended');
 assert.equal(patternTimeline(pattern,'2026-10-20',[pattern,{...pattern,id:'new'}]).state,'covered');
});
test('Pattern cards explain active, finished and read-only states without claiming every pattern is applied',()=>{
 const pattern={id:'p',name:'Sample DNRO',items:['day','night','off','off'],start:'2026-10-19',repeat:2};
 const props={pattern,snapshot:{shifts:defaults,patterns:[pattern]},date:'2026-10-20',writable:true,onEdit:noop,onDuplicate:noop,onRemove:noop};
 const active=renderToStaticMarkup(React.createElement(PatternCard,props));
 for(const text of ['Active today','Day 2 of 4','Next cycle','Starts','Ends','2026','individual duty changes stay in place'])assert.ok(active.includes(text),text);
 const ended=renderToStaticMarkup(React.createElement(PatternCard,{...props,date:'2026-10-27',writable:false}));
 assert.ok(ended.includes('Finished'));assert.ok(ended.includes('View schedule'));assert.ok(!ended.includes('Remove pattern'));assert.ok(!ended.includes('Next cycle'));
});

test('Form controls have explicit text labels independent of selected option text',()=>{
 const {Field}=require('../app/ui/primitives.tsx');
 const html=renderToStaticMarkup(React.createElement(Field,{label:'Repeat'},React.createElement('select',null,React.createElement('option',null,'Keep repeating'))));
 const labelId=/aria-labelledby="([^"]+)"/.exec(html)?.[1];
 assert.ok(labelId);assert.ok(html.includes('<span id="'+labelId+'">Repeat</span>'));
 const custom=renderToStaticMarkup(React.createElement(Field,{label:'Date'},React.createElement('input',{'aria-label':'Selected start date'})));
 assert.ok(custom.includes('aria-label="Selected start date"'));assert.ok(!custom.includes('aria-labelledby='));
});

test('Overtime preview reflects the two Malta clock changes and incomplete times',()=>{
 const Feedback=require('../app/ui/TimeFeedback.tsx').default;
 const show=(date,endTime)=>renderToStaticMarkup(React.createElement(Feedback,{event:{date,time:'19:00',endTime},timezone:'Europe/Malta'}));
 assert.match(show('2026-10-24','07:00'),/13h.*next day/);
 assert.match(show('2026-03-28','07:00'),/11h.*next day/);
 assert.match(show('2027-01-05','23:15'),/4h 15m.*same day/);
 assert.equal(show('2027-01-05',''),'');
});
