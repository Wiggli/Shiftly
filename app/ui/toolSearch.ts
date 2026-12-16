// Match the words people use for tasks, including common names for settings.
const terms: Record<string, string> = {
  Appearance: 'dark light mode layout theme week starts monday sunday icons time labels density display',
  'Shift types': 'custom shift colours colors emoji hours edit names create day night',
  'Schedule spaces': 'timezone time zone calendars',
  'Calendar sync': 'apple iphone ical caldav subscription outlook google connect phone',
  'Backup & files': 'backup restore import export download data',
  'Change history': 'changes undo audit saved edits',
  'App & help': 'update install version guide support build offline',
  'My schedule': 'pattern rotation cycle repeat schedule',
  'Copy dates from calendar':
    'copy paste repeat dates range roster multiple duplicate shifts cycle selection',
  'Continue existing roster': 'continue extend shift patterns rotation cycle last shifts repeat',
  'Continue shift pattern': 'continue extend shift patterns rotation cycle saved repeat roster',
  'Build a pattern': 'create new repeating shift patterns rotation cycle preset custom',
  'Use a saved pattern': 'reuse restart duplicate rotation shifts continue shift pattern',
  'Move or clear shifts':
    'bulk edit shift dates delete erase cut paste fill weekdays weekends select individual undo redo',
  'Calendar tools': 'ics csv files print import export jump go to date undo redo fill',
  'Calendar views': 'month week year together list agenda',
  'Compare schedules': 'compare overlay together partner',
  'Apply shift to dates': 'paint brush drag assign shifts',
  Overtime: 'OT extra hours',
  Leave: 'absence holiday vacation study sick annual',
  Note: 'notes reminder',
  Account: 'login logout profile sign in out google',
  'Manage schedules': 'add job person roster calendars',
  Sharing: 'invite link partner permissions access',
  Insights: 'ot overtime leave salary pay report hours totals',
};
export function matchesTool(query: string, title: string, description: string) {
  const text = (title + ' ' + description + ' ' + (terms[title] || '')).toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => (word === 'ot' ? /\b(?:ot|overtime)\b/.test(text) : text.includes(word)));
}
