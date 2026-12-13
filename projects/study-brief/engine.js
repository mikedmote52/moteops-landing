'use strict';
(function(root){
const TYPES=['assignment','quiz','exam','reading','task'];
const MODES=['points','weighted','unknown'];
const STATES=['graded','open','submitted'];
const HEAD=['type','course','title','date','end','mode','group','weight','points','earned','minutes','status'];
const DAY=86400000;
const clamp=(n,a=0,b=100)=>Math.min(b,Math.max(a,n));
const locale=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||+s.slice(0,4)<1900||+s.slice(0,4)>2200)return false;const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s;}
const ordinal=(d)=>Date.parse(d+'T00:00:00Z');
const addDays=(d,n)=>new Date(ordinal(d)+DAY*n).toISOString().slice(0,10);
const dateLabel=(d)=>validDate(d)?locale.format(ordinal(d)):'No date';
const number=n=>Number.isFinite(n)?Number(n.toFixed(2)).toString():'—';
function bounds(asof,start,end){if(![asof,start,end].every(validDate))return null;const total=(ordinal(end)-ordinal(start))/DAY+1;if(total<1)return null;const el=(ordinal(asof)-ordinal(start))/DAY, remain=asof>end?0:(ordinal(end)-Math.max(ordinal(asof),ordinal(start)))/DAY+1;return {percent:asof>end?100:clamp(100*el/total),daysLeft:remain,weeksLeft:Math.ceil(remain/7),notStarted:asof<start,ended:asof>end};}
function csvRows(raw){let rows=[],row=[],field='',quoted=false,closed=false;const s=String(raw).replace(/^\ufeff/,'').replace(/\r\n?/g,'\n');for(let i=0;i<s.length;i++){
 const c=s[i];
 if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else{field+=c;}continue;}
 if(closed&&c!==','&&c!=='\n'&&!/[ \t]/.test(c))throw Error('Unexpected text after a quoted CSV value.');
 if(closed&&/[ \t]/.test(c))continue;
 if(c==='"'){if(field.trim())throw Error('Unexpected quote in a CSV value.');field='';quoted=true;continue;}
 if(c===','||c==='\n'){row.push(field.trim());field='';closed=false;if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[];}continue;}
 field+=c;
 }if(quoted)throw Error('A quoted CSV cell never closes.');if(field||row.length||closed){row.push(field.trim());if(row.some(Boolean))rows.push(row);}return rows;}
function dec(v,min,max){return /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(v)&&Number(v)>=min&&Number(v)<=max?Number(v):null;}
function csv(raw){const rows=csvRows(raw);if(!rows.length||rows.length>1001)throw Error('Use the template header and 1 to 1,000 data rows.');const header=rows.shift().map(v=>v.toLowerCase());if(header.length!==HEAD.length||HEAD.some(x=>!header.includes(x))||new Set(header).size!==HEAD.length)throw Error('Use the provided CSV headers. This is not a direct gradebook export.');const data={courses:[],items:[]}, errors=[], issues=[], by=new Map();
 const flat=rows.map((l,i)=>({n:i+2,...Object.fromEntries(header.map((k,j)=>[k,l[j]??''])),columns:l.length}));
 function err(r,msg){errors.push(`Row ${r.n}: ${msg}`);}
 for(const r of flat){if(r.columns!==HEAD.length)err(r,`Expected ${HEAD.length} CSV cells.`);if(!['course','group',...TYPES].includes(r.type))err(r,'Unknown row type.');}
 for(const r of flat.filter(r=>r.type==='course')){if(!/^[A-Za-z0-9][A-Za-z0-9 _-]{0,31}$/.test(r.course)||by.has(r.course)||!r.title||r.title.length>140||!validDate(r.date)||!validDate(r.end)||r.date>r.end||!MODES.includes(r.mode)){err(r,'Use a unique course code, title, valid start and end dates, and points, weighted or unknown.');continue;}const c={id:r.course,title:r.title,start:r.date,end:r.end,mode:r.mode,groups:[]};data.courses.push(c);by.set(c.id,c);}
 if(!data.courses.length||data.courses.length>50)errors.push('Provide 1 to 50 course rows.');
 for(const r of flat.filter(r=>r.type==='group')){const c=by.get(r.course),w=dec(r.weight,0,100);if(!c||c.mode!=='weighted'||!r.group||r.group.length>70||w===null||c.groups.some(g=>g.name===r.group)){err(r,'Use an existing weighted course, a unique group, and a weight from 0 to 100.');continue;}c.groups.push({name:r.group,weight:w});}
 const seen=new Set();
 for(const r of flat.filter(r=>TYPES.includes(r.type))){const c=by.get(r.course);const pt=r.points?dec(r.points,.01,100000):null,ea=r.earned?dec(r.earned,0,100000):null, time=r.minutes?dec(r.minutes,5,600):null;
  if(!c||!r.title||r.title.length>180||r.date&&!validDate(r.date)||!STATES.includes(r.status)||r.points&&pt===null||r.earned&&ea===null||r.minutes&&(time===null||!Number.isInteger(time))){err(r,'Check course, title, date, status, points, earned score, and whole study minutes.');continue;}
  if(r.status==='graded'&&(pt===null||ea===null||ea>pt)||r.status!=='graded'&&ea!==null){err(r,'Graded items need earned and possible points; blank and zero are different. Extra credit needs a different model.');continue;}
  if(c.mode==='weighted'&&pt!==null&&!c.groups.some(g=>g.name===r.group)){err(r,'A scored item in a weighted course needs a declared group.');continue;}
  const key=JSON.stringify([r.course,r.type,r.title,r.date]);if(seen.has(key)){err(r,'Duplicate coursework row.');continue;}seen.add(key);
  data.items.push({id:`csv:${r.n}`,course:r.course,title:r.title,type:r.type,date:r.date||null,group:r.group,points:pt,earned:ea,minutes:time,status:r.status});
 }
 for(const c of data.courses){if(c.mode==='weighted'&&Math.abs(c.groups.reduce((s,g)=>s+g.weight,0)-100)>1e-8)errors.push(`${c.id}: group weights must total exactly 100%.`);if(c.mode==='unknown')issues.push(`${c.id}: unknown grading rules. No grade forecast.`);}
 if(errors.length)throw Error(errors.slice(0,7).join('\n')+(errors.length>7?`\nAnd ${errors.length-7} more errors.`:''));return {...data,issues};
}
const unescapeICS=s=>s.replace(/\\([nN,;\\])/g,(_,c)=>c==='n'||c==='N'?' ':c).trim();
function zoned(parts,tz){const guess=Date.UTC(...[parts[0],parts[1]-1,...parts.slice(2)]);const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const arr=n=>{const x=Object.fromEntries(fmt.formatToParts(n).map(p=>[p.type,p.value]));return ['year','month','day','hour','minute','second'].map(k=>Number(x[k]));};
 const asUtc=x=>Date.UTC(x[0],x[1]-1,...x.slice(2)); const result=new Set();
 const offsets=[-DAY,0,DAY].map(d=>asUtc(arr(guess+d))-(guess+d));for(const n of offsets){const candidate=guess-n;if(arr(candidate).join()===parts.join())result.add(candidate);}if(result.size!==1)throw Error('ambiguous or unsupported event time');return [...result][0];}
function icsTime(prop,tz){if(!prop)throw Error('missing event date');const m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(prop.v);if(!m)throw Error('unsupported event date');const [,y,mo,d,h,mi,s,z]=m;const date=`${y}-${mo}-${d}`;if(!validDate(date))throw Error('invalid event date');if(h===undefined)return {date,instant:null,floating:false};if(+h>23||+mi>59||+s>59)throw Error('invalid event time');const parts=[+y,+mo,+d,+h,+mi,+s];const key=/;TZID=(?:"([^"]+)"|([^;]+))/i.exec(prop.key);if(z&&key)throw Error('conflicting time zones');return {date,instant:z?Date.UTC(+y,+mo-1,+d,+h,+mi,+s):zoned(parts,key?.[1]??key?.[2]??tz),floating:!z&&!key};}
// Canvas publishes dated coursework as VEVENT. Identify the calendar and the
// assignment together; equal start/end and assignment-like words are not signals.
function canvasDeadline(e,id,title,marked){
 const uid=/^event-(assignment|assignment-override|sub-assignment)-(\d+)$/.exec(id);
 if(!marked||!uid)return null;
 let url;try{url=new URL(unescapeICS(e.URL?.v??''));}catch{return null;}
 const course=url.searchParams.get('include_contexts')??'';
 const assignment=/^#assignment_(\d+)$/.exec(url.hash);
 if(url.protocol!=='https:'||!/^\/calendar\/?$/.test(url.pathname)||!/^course_\d+$/.test(course)||!assignment||(uid[1]==='assignment'&&assignment[1]!==uid[2]))return null;
 const label=/\s+\[([^\[\]]{1,140})\]$/.exec(title);
 return {courseHint:label?.[1]?.trim()||null,reviewTitle:label?title.slice(0,label.index):title,override:uid[1]==='assignment-override'};
}
const reviewKey=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
function possibleCanvasCoursework(e,items,courses){
 if(!e.canvas)return [];
 const names=new Set([reviewKey(e.canvas.reviewTitle)]);
 if(e.canvas.override)names.add(reviewKey(e.canvas.reviewTitle.replace(/\s+\([^()]+\)$/,'')));
 names.delete('');
 const lookup=reviewKey(e.canvas.courseHint);
 if(!lookup)return [];
 const sameCourse=new Set(courses.filter(c=>reviewKey(c.id)===lookup||reviewKey(c.title)===lookup).map(c=>c.id));
 return items.filter(i=>sameCourse.has(i.course)&&names.has(reviewKey(i.title)));
}
function ics(raw,tz=Intl.DateTimeFormat().resolvedOptions().timeZone){const s=String(raw).replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'');if(!/^BEGIN:VCALENDAR\s*$/mi.test(s)||!/^END:VCALENDAR\s*$/mi.test(s))throw Error('Choose an unzipped .ics calendar file.');if(/^METHOD:CANCEL\s*$/mi.test(s))throw Error('This file is a calendar cancellation notice. Import a fresh calendar snapshot instead.');const lines=s.split('\n'),seen=new Map(),warnings=[];const components=[];let e=null, calendar=null, n=0,skip=0,floating=0;const emit=(e,canvas)=>{
 ++n;if(n>1000)throw Error('This demo supports up to 1,000 calendar events per file.');
 const id=e.UID?.v||'';if(!id||id.length>500){skip++;return;}
 const seq=/^\d{1,9}$/.test(e.SEQUENCE?.v??'')?+e.SEQUENCE.v:0;
 const old=seen.get(id);if(old&&(old.seq>seq||(old.cancelled&&old.seq===seq)))return;
 if(e.RRULE||e.RDATE||e['RECURRENCE-ID']||e.EXDATE){skip++;seen.set(id,{seq,entry:null,recurring:true});return;}if(old?.recurring)return;
 if(e.STATUS?.v.toUpperCase()==='CANCELLED'){seen.set(id,{seq,entry:null,cancelled:true});return;}
 try{const start=icsTime(e.DTSTART,tz),end=e.DTEND?icsTime(e.DTEND,tz):null;
  if(end&&(end.instant===null)!==(start.instant===null)||end&&(start.instant!==null?end.instant<start.instant:end.date<=start.date))throw Error('bad event span');
  if(e.DURATION&&!end)warnings.push(`Event ${n}: duration was not imported; no end time is shown.`);
  const title=unescapeICS(e.SUMMARY?.v??'').replace(/[\u0000-\u001f]/g,' ').slice(0,180)||'Untitled calendar event';const tagged=(e.CATEGORIES?.v??'').toUpperCase().split(',').map(x=>x.trim());
  if(start.floating||end?.floating)floating++;
  const known=canvasDeadline(e,id,title,canvas);
  seen.set(id,{seq,entry:{id:`ical:${id}`,type:tagged.includes('EXAM')?'exam':tagged.includes('QUIZ')?'quiz':tagged.includes('ASSIGNMENT')||known?'assignment':'event',title,start,end,...(known?{canvas:known}:{})}});
 }catch{skip++;seen.set(id,{seq,entry:null});}
 };
 for(const line of lines){const l=line.trimEnd(),at=l.indexOf(':');if(at<1)continue;const key=l.slice(0,at),name=key.split(';')[0].toUpperCase(),v=l.slice(at+1);
  if(name==='BEGIN'||name==='END'){const component=v.toUpperCase();if(name==='BEGIN'){
   if(component==='VCALENDAR'){if(components.length)throw Error('Malformed calendar.');calendar={entries:[],canvasName:false,canvasId:false};}
   if(component==='VEVENT'){if(e||components.length!==1||components[0]!=='VCALENDAR')throw Error('Malformed calendar event.');e={};}
   components.push(component);
  }else{if(components.pop()!==component)throw Error('A calendar component is not closed.');
   if(component==='VEVENT'){calendar.entries.push(e);e=null;if(n+calendar.entries.length>1000)throw Error('This demo supports up to 1,000 calendar events per file.');}
   if(component==='VCALENDAR'){const marked=Boolean(calendar.canvasName||calendar.canvasId);for(const entry of calendar.entries)emit(entry,marked);calendar=null;}
  }continue;}
  if(components.length===1&&components[0]==='VCALENDAR'){
   if(name==='X-WR-CALNAME')calendar.canvasName=/(?:^|\s)\(Canvas\)$/i.test(unescapeICS(v));
   if(name==='PRODID')calendar.canvasId=/\bInstructure\b/i.test(v);
  }
  if(e&&components.at(-1)==='VEVENT'&&['UID','SEQUENCE','STATUS','RRULE','RDATE','RECURRENCE-ID','EXDATE','DTSTART','DTEND','DURATION','SUMMARY','CATEGORIES','URL'].includes(name)&&!e[name])e[name]={key,v};
 }
 if(components.length)throw Error('A calendar component is not closed.');if(skip)warnings.unshift(`${skip} recurring, incomplete or unsupported event record${skip===1?' was':'s were'} skipped.`);if(floating)warnings.push(`Events without a time zone use your browser time zone (${tz}).`);const events=[...seen.values()].map(x=>x.entry).filter(Boolean);return {events,warnings:warnings.slice(0,8),seen:n};
}
function grade(c,all,{confirmed=false,goal=90,examId=null,other=85,exam=85}={}){
 const items=all.filter(i=>i.course===c.id), scored=items.filter(x=>x.points!==null), posted=scored.filter(x=>x.status==='graded'), open=scored.filter(x=>x.status!=='graded');
 const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0), earned=sum(posted,x=>x.earned), graded=sum(posted,x=>x.points), left=sum(open,x=>x.points),total=graded+left;
 const relevant=c.mode==='weighted'?c.groups.map(g=>({...g,items:scored.filter(x=>x.group===g.name)})):[{name:'All work',weight:100,items:scored}];
 const termWeight=sum(relevant.filter(g=>g.items.some(x=>x.status==='graded')),g=>g.weight);
 const current=c.mode==='unknown'||termWeight===0?null:sum(relevant,g=>{const rr=g.items.filter(x=>x.status==='graded'),p=sum(rr,x=>x.points);return p?g.weight*sum(rr,x=>x.earned)/p:0;})/termWeight*100;
 const eligible=open.filter(x=>x.type==='exam'&&x.status==='open'&&relevant.some(g=>g.weight>0&&g.items.includes(x))), chosen=eligible.find(x=>x.id===examId)??eligible[0]??null;
 const base={earned,graded,left,total,current,chosen,eligible};
 if(c.mode==='unknown'||!total)return {...base,block:'There is not enough information about how this course is graded.'};
 if(items.some(i=>['exam','quiz','assignment'].includes(i.type)&&i.points===null))return {...base,block:'An assignment, quiz, or exam is missing its possible points. Add the points, or use a task or reading row for unscored work.'};
 if(!confirmed)return {...base,block:'Confirm all remaining scored work and the syllabus rules before projecting.'};
 if(relevant.some(g=>g.weight>0&&!g.items.length))return {...base,block:'A weighted category is missing all scored items.'};
 const factors=new Map();for(const g of relevant){const p=sum(g.items,x=>x.points);if(p)for(const item of g.items)factors.set(item.id,g.weight/p);}
 const fixed=sum(posted,x=>x.earned*factors.get(x.id));const otherMax=sum(open.filter(x=>x!==chosen),x=>x.points*factors.get(x.id));const examSlope=chosen?factors.get(chosen.id):0;
 const examMax=chosen?chosen.points*examSlope:0, expected=fixed+otherMax*other/100, ceiling=clamp(fixed+otherMax+examMax), projected=clamp(expected+examMax*exam/100), needed=examSlope>0?(goal-expected)/examSlope:null;
 if(needed!==null)return {...base,chosen,goal,otherMax,ceiling,projected,needed,requiredPercent:needed/chosen.points*100,possibleAtAssumption:needed<=chosen.points+1e-8};
 return {...base,goal,otherMax,ceiling,projected,needed:null,remainingPct:otherMax>0?(goal-fixed)/otherMax*100:null};
}
function plan(items,budget,done=new Set()){
 const open=items.filter(x=>!done.has(x.id)&&x.status==='open'&&x.date);open.sort((a,b)=>a.date.localeCompare(b.date)||Number(Boolean(b.pin))-Number(Boolean(a.pin))||(a.instant??Number.POSITIVE_INFINITY)-(b.instant??Number.POSITIVE_INFINITY)||Number(b.type==='exam')-Number(a.type==='exam')||a.title.localeCompare(b.title));
 let left=budget;const steps=[];for(const item of open){if(left<5)break;const estimate=item.minutes??15;const n=Math.min(left,estimate);steps.push({item,n,estimate,partial:n<estimate});left-=n;}return {steps,left};
}
 const lib={HEAD,validDate,addDays,dateLabel,number,bounds,csv,ics,possibleCanvasCoursework,grade,plan};if(typeof module==='object'&&module.exports)module.exports=lib;else root.StudyMath=lib;
})(typeof self==='object'?self:this);
