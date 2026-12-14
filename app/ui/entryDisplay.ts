import type {Event} from '../../lib/engine';

export function isOvertime(e:Event){
 return e.entryType==='overtime'||(!e.entryType&&/^Overtime(?:\s+(?:day|night))?$/i.test(e.title));
}

export function entryTime(e:Event){
 if(!e.time||!e.endTime)return e.time||'';
 return e.time+'–'+e.endTime+(e.endTime<=e.time?' next day':'');
}

export function describeEntry(e:Event){
 return [isOvertime(e)&&!/^overtime\b/i.test(e.title)?'Overtime':null,e.title,entryTime(e)].filter(Boolean).join(' ');
}

// Keep the original order within each group, without rearranging saved events.
export function overtimeFirst(events:Event[]){
 return events.some(isOvertime)?[...events.filter(isOvertime),...events.filter(e=>!isOvertime(e))]:events;
}
