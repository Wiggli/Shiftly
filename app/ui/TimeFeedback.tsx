import {addDays,isDate,zonedInstant,type Event} from '../../lib/engine';

export function durationLabel(minutes:number){
 const hours=Math.floor(minutes/60),rest=minutes%60;
 return [hours?hours+'h':'',rest?rest+'m':''].filter(Boolean).join(' ')||'0m';
}

export default function TimeFeedback({event,timezone}:{event:Event;timezone?:string}){
 const {date,time,endTime}=event;
 if(!isDate(date)||!time||!endTime||!timezone)return null;
 const overnight=endTime<=time;
 const minutes=(zonedInstant(addDays(date,overnight?1:0),endTime,timezone)-zonedInstant(date,time,timezone))/60000;
 return <output className="time-feedback">
  {minutes>0&&<strong>{durationLabel(minutes)}</strong>}
  {overnight?'Ends the next day.':'Ends the same day.'}
 </output>;
}
