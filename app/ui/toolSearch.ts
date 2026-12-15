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
  'Copy dates': 'copy paste repeat dates range roster multiple',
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
    .every((word) => text.includes(word));
}
