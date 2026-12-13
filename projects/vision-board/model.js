'use strict';
(function(root){
const THEMES={make:{label:'Creative',color:'coral',steps:[['Write a one-sentence brief',10],['Make a rough first version',25],['Show it to one person and note their feedback',15],['Make one revision and share the finished version',25]]},learn:{label:'Learning',color:'lime',steps:[['Choose one question to answer',10],['Try one practice exercise without notes',15],['Review what you missed and write a one-line takeaway',15],['Repeat the exercise and compare your result',15]]},habit:{label:'Health & habits',color:'blue',steps:[['Pick a time and remove one obstacle',10],['Try a short first session',15],['Schedule your next two sessions',10],['Review what made it easier to show up',10]]},save:{label:'Money & planning',color:'lime',steps:[['Write down the target and check your starting point',10],['Find one cost or change you can measure',15],['Choose a small next action you can afford',10],['Compare progress to your target and adjust',15]]},other:{label:'Something else',color:'blue',steps:[['Write down what done looks like',10],['Do one small piece of the work',15],['Check the result and identify the next obstacle',10],['Choose the next step based on what you learned',10]]}};
const LIMIT=1400000, size=s=>new TextEncoder().encode(s).byteLength, KEY='moteops.visionboard.v1';
const uid=()=> typeof crypto==='object'&&typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const tidy=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const finite=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
const nowOk=v=>finite(v,946684800000,7289654400000);
function dateOk(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const ms=Date.parse(v+'T00:00:00Z');return nowOk(ms)&&new Date(ms).toISOString().slice(0,10)===v;}
function localDate(n=new Date()){return [n.getFullYear(),String(n.getMonth()+1).padStart(2,'0'),String(n.getDate()).padStart(2,'0')].join('-');}
function relative(n, days){const d=new Date(n);d.setDate(d.getDate()+days);return localDate(d);}
function timeField(ms){if(!nowOk(ms))return '';const d=new Date(ms);return localDate(d)+'T'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function parseTime(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s))return null;const n=new Date(s).getTime();return nowOk(n)&&timeField(n)===s?n:null;}
function plan(theme){return (Object.hasOwn(THEMES,theme)?THEMES[theme]:THEMES.other).steps.map(([title,min])=>({title,min}));}
function makeGoal({title,why,theme,target,unit,big},now=Date.now()){
 const m=finite(big,0.01,100000000)?{target:big,unit:tidy(unit,36)||'units',value:0}:null;
 return {id:uid(),title:tidy(title,90),why:tidy(why,300),theme:Object.hasOwn(THEMES,theme)?theme:'other',target:dateOk(target)?target:'',made:now,touched:now,archived:false,metric:m,tasks:[]};
}
function task({title,min,due,remindAt},now=Date.now()){
 return {id:uid(),title:tidy(title,130),min:finite(min,5,120)?min:15,due:dateOk(due)?due:'',doneAt:null,remindAt:nowOk(remindAt)?remindAt:null,seenAt:null,pingAt:null,made:now};
}
function metric(g){return g.metric&&finite(g.metric.value,0,100000000)&&g.metric.value>=g.metric.target;}
function stats(g){const total=g.tasks.length, done=g.tasks.filter(t=>t.doneAt!==null).length;return {done,total,pct:total?Math.floor(done*100/total):0};}
const AWARDS={first:['First move','Finished a first step'],half:['Halfway there','Finished at least half of a plan'],steps:['Plan complete','Finished all steps then on the plan'],target:['Target reached','Recorded progress at or above the measured target']};
function unlock(b,g,now=Date.now()){
 const {done,total}=stats(g);const flags={first:done>0,half:total>=2&&done>=Math.ceil(total/2),steps:total>0&&done===total,target:!!metric(g)};
 const got=[];for(const k of Object.keys(flags)){if(flags[k]&&!b.awards.some(x=>x.goal===g.id&&x.kind===k)){const a={goal:g.id,kind:k,at:now};b.awards.push(a);got.push(a);}}return got;
}
function focus(b,n=Date.now()){
 const day=localDate(new Date(n)), out=[];for(const g of b.goals.filter(x=>!x.archived))for(const t of g.tasks.filter(x=>x.doneAt===null)){
  const due=t.due||g.target||'9999-12-31'; const urgent=t.remindAt!==null&&t.remindAt<=n&&t.seenAt!==t.remindAt;
  out.push({g,t,due,bucket:urgent?0:due<day?1:due===day?2:due==='9999-12-31'?4:3});
 }return out.sort((a,b)=>a.bucket-b.bucket||a.due.localeCompare(b.due)||a.t.min-b.t.min||a.t.made-b.t.made)[0]??null;
}
function dueReminders(b,n=Date.now()){
 const hits=[];for(const g of b.goals.filter(x=>!x.archived))for(const t of g.tasks.filter(x=>x.doneAt===null&&x.remindAt!==null&&x.remindAt<=n&&x.seenAt!==x.remindAt))hits.push({g,t});return hits.sort((x,y)=>x.t.remindAt-y.t.remindAt);
}
function example(n=Date.now()){
 const source=[{title:'Make a one-minute film',why:'I want to finish a small story instead of waiting for the perfect idea.',theme:'make',due:14,art:'film',tasks:[['Choose one moment to film',10,-1],['Write the opening scene',15,1],['Record the rough cut',25,5],['Show it to one person',15,10]]},{title:'Get back into a steady routine',why:'Three short sessions a week feels more sustainable than starting from zero every Monday.',theme:'habit',due:28,art:'movement',big:12,unit:'sessions',current:3,tasks:[['Choose three times for this week',10,0],['Do the next short session',15,2],['Review what worked on Sunday',10,7]]},{title:'Learn something worth sharing',why:'Practice a skill and show a friend exactly what I learned.',theme:'learn',due:35,art:'learning',tasks:[['Choose a skill and one resource',10,3],['Try a 15-minute practice round',15,7]]}];
 const b={version:1,goals:[],pins:[],awards:[],alerts:false};
 for(const [j,x] of source.entries()){
  const g=makeGoal({...x,target:relative(n,x.due)},n);g.id='sample-'+j;g.touched=j===2?n-8*864e5:n;if(g.metric)g.metric.value=x.current;
  g.tasks=x.tasks.map((a,i)=>({...task({title:a[0],min:a[1],due:relative(n,a[2])},n+i),id:`sample-${j}-${i}`,doneAt:i===0&&j===0?n-864e5:null}));
  b.goals.push(g);b.pins.push({id:`sample-pin-${j}`,goal:g.id,kind:'art',body:x.art,title:['Small story, finished','Show up first','Stay curious'][j],at:n});
  unlock(b,g,n-864e5);
 }return b;
}
function webLink(x){try{const u=new URL(String(x));return (u.protocol==='https:'||u.protocol==='http:')&&!u.username&&!u.password&&u.href.length<=1000?u.href:'';}catch{return '';}}
function pic(x){return typeof x==='string'&&x.length<=210000&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(x)?x:'';}
function validate(s){
 if(typeof s!=='string'||size(s)>LIMIT)throw Error('Board file is too large.');let o;try{o=JSON.parse(s);}catch{throw Error('This is not a valid board backup.');}
 const isid=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,74}$/.test(x);
 if(o?.version!==1||!Array.isArray(o.goals)||!Array.isArray(o.pins)||!Array.isArray(o.awards)||o.goals.length>30||o.pins.length>40||o.awards.length>120)throw Error('This is not a supported board backup.');
 const keys=new Set(), taskids=new Set();
 const goals=o.goals.map(x=>{
  if(!x||!isid(x.id)||keys.has(x.id)||!tidy(x.title,90)||!nowOk(x.made)||!nowOk(x.touched)||!Array.isArray(x.tasks)||x.tasks.length>40)throw Error('A goal in the board backup is invalid.');keys.add(x.id);
  const metric=x.metric;if(metric!=null&&(!finite(metric.target,0.01,100000000)||!finite(metric.value,0,100000000)||!tidy(metric.unit,36)))throw Error('A goal measurement is invalid.');
  return {id:x.id,title:tidy(x.title,90),why:tidy(x.why,300),theme:Object.hasOwn(THEMES,x.theme)?x.theme:'other',target:dateOk(x.target)?x.target:'',made:x.made,touched:x.touched,archived:x.archived===true,metric:metric?{target:metric.target,value:metric.value,unit:tidy(metric.unit,36)}:null,tasks:x.tasks.map(t=>{
   if(!t||!isid(t.id)||taskids.has(t.id)||!tidy(t.title,130)||!nowOk(t.made)||!finite(t.min,5,120))throw Error('A small step in the board backup is invalid.');taskids.add(t.id);
   return {id:t.id,title:tidy(t.title,130),min:t.min,due:dateOk(t.due)?t.due:'',doneAt:nowOk(t.doneAt)?t.doneAt:null,remindAt:nowOk(t.remindAt)?t.remindAt:null,seenAt:nowOk(t.seenAt)?t.seenAt:null,pingAt:nowOk(t.pingAt)?t.pingAt:null,made:t.made};})};});
 const pk=new Set();const pins=o.pins.map(x=>{
  if(!x||!isid(x.id)||pk.has(x.id)||!tidy(x.title,100)||!nowOk(x.at)||x.goal&&!keys.has(x.goal))throw Error('A saved item in the board backup is invalid.');pk.add(x.id);
  const body=x.kind==='note'?tidy(x.body,650):x.kind==='link'?webLink(x.body):x.kind==='image'?pic(x.body):x.kind==='art'&&['film','movement','learning'].includes(x.body)?x.body:'';
  if(!body)throw Error('A saved item has an unsupported type or value.');
  return {id:x.id,goal:x.goal||'',kind:x.kind,title:tidy(x.title,100),body,at:x.at};});
 const ak=new Set();const awards=o.awards.map(x=>{
  if(!x||!keys.has(x.goal)||!Object.hasOwn(AWARDS,x.kind)||!nowOk(x.at)||ak.has(x.goal+':'+x.kind))throw Error('A milestone in the board backup is invalid.');ak.add(x.goal+':'+x.kind);return {goal:x.goal,kind:x.kind,at:x.at};});
 return {version:1,goals,pins,awards,alerts:false};
}
function ical(ms,id,now=Date.now()){
 if(!nowOk(ms)||!nowOk(now))throw Error('Select a real reminder time.');const date=v=>new Date(v).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const k=String(id).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60)||uid();
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mote Ops//Vision Board//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',`UID:vb-${k}-${ms}@moteops.tech`,`DTSTAMP:${date(now)}`,`DTSTART:${date(ms)}`,'DURATION:PT5M','SUMMARY:Vision board check-in','TRANSP:TRANSPARENT','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Check your vision board','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
const api={THEMES,KEY,LIMIT,size,AWARDS,uid,tidy,nowOk,dateOk,localDate,relative,timeField,parseTime,plan,makeGoal,task,stats,unlock,focus,dueReminders,example,webLink,pic,validate,ical};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Vision=api;
})(typeof self==='object'?self:this);
