'use strict';
const M=window.StudyMath, EX=window.StudyExample;
const view=document.querySelector('#view'), term=document.querySelector('#term'), announce=document.querySelector('#announce');
const DAYSAMPLE='2026-10-13';
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
const byId=id=>document.getElementById(id);
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const eventDay=e=>e.start.instant===null?e.start.date:localDay(new Date(e.start.instant));
const clock=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'});
const times=e=>e.start.instant===null?'All day':`${clock.format(e.start.instant)}${e.end?.instant!=null?' to '+clock.format(e.end.instant):''}`;
const due=x=>x.instant!=null?clock.format(x.instant):x.sampleTime??'Time not specified';
const fct=(n,d=1)=>Number(n.toFixed(d)).toString();
const roundUp=(n,p=100)=>Math.ceil(n*p-1e-7)/p;
const nearGoal=(n,goal)=>{const label=fct(n,2);return Number(label)===goal&&Math.abs(n-goal)>1e-8?`${n<goal?'<':'>'}${label}%`:`${label}%`;};
const safeOption=(value,label,selected=false)=>`<option value="${h(value)}"${selected?' selected':''}>${h(label)}</option>`;
let editToken=0, active='today', pending=null, stageError='', files=[], data, date, courseId, budget, changed, done, confirm, cfg, isSample, pinned;
function sample(){const c=M.csv(EX.csv), ev=M.ics(EX.ics,zone);return {...c,events:ev.events};}
function clean(d,asSample){data=d;isSample=asSample;date=asSample?DAYSAMPLE:localDay(new Date());courseId=d.courses[0]?.id??null;budget=30;changed=false;pinned=null;done=new Set();confirm=new Set(asSample?d.courses.filter(c=>c.mode!=='unknown').map(c=>c.id):[]);cfg=Object.create(null);}
clean(sample(),true);
const todayOfSample=()=>isSample&&date===DAYSAMPLE;
const matching=()=>data.items.map(x=>isSample&&changed&&x.title==='Joint models lab prep'?{...x,date:DAYSAMPLE,sampleTime:'8:00 p.m.'}:{...x});
function planningItems(){const base=matching(), rows=[...base], counts=new Map();const key=(title,day)=>`${day} ${title.trim().toLowerCase()}`;
 for(const e of data.events)if(e.type!=='event'){const k=key(e.title,eventDay(e));counts.set(k,(counts.get(k)??0)+1);}
 for(const e of data.events){if(e.type==='event')continue;const d=eventDay(e),k=key(e.title,d);const match=base.filter(x=>x.date&&key(x.title,x.date)===k);
  if(!e.canvas&&match.length===1&&counts.get(k)===1){const row=rows.find(x=>x.id===match[0].id);row.instant=e.start.instant;continue;}
  rows.push({id:e.id,course:e.canvas?.courseHint??null,title:e.title,type:e.type,date:d,instant:e.start.instant,status:'open',minutes:null,points:null,source:e.canvas?'Canvas deadline':'Calendar deadline'});
 }
 if(pinned?.date===date){rows.push({id:pinned.id,course:pinned.course,title:pinned.title,type:'task',date:pinned.date,status:'open',minutes:15,points:null,pin:true});}
 return rows;
}
function calendarLast(e){if(!e.end)return eventDay(e);if(e.end.instant===null)return M.addDays(e.end.date,-1);return localDay(new Date(Math.max(e.start.instant,e.end.instant-1)));}
const eventCovers=(e,d)=>eventDay(e)<=d&&d<=calendarLast(e);
const schedule=()=>data.events.filter(e=>e.type==='event').slice().sort((a,b)=>eventDay(a).localeCompare(eventDay(b))||(a.start.instant??-Infinity)-(b.start.instant??-Infinity));
const selection=()=>data.courses.find(x=>x.id===courseId)??data.courses[0];
const settings=c=>cfg[c.id]??(cfg[c.id]={goal:90,other:90,exam:85,examId:null});
function announceIt(t){announce.textContent=t;}
function keepFocus(selector){document.querySelector(selector)?.focus({preventScroll:true});}
function courseTag(x){return `<span class="tag">${h(x.course??x.source??'Calendar')}</span>`;}
function report(c){return M.grade(c,data.items,{...settings(c),confirmed:confirm.has(c.id)});}
function mainTerm(){const starts=data.courses.map(c=>c.start).sort(), ends=data.courses.map(c=>c.end).sort();const b=starts.length?M.bounds(date,starts[0],ends.at(-1)):null;
 term.innerHTML=b?`<span class="micro">${h(M.dateLabel(date))} · Term overview</span><strong>${b.notStarted?'Term not started':b.ended?'Term ended':`${b.weeksLeft} week${b.weeksLeft===1?'':'s'} left`}</strong><progress value="${b.percent}" max="100" aria-label="Term time elapsed"></progress><span class="micro">${fct(b.percent,0)}% of term time elapsed${data.courses.length>1?' · from earliest start to latest end':''}</span>`:`<span class="micro">${h(M.dateLabel(date))} · Term overview</span><strong>Add your classes</strong><span class="micro">Term dates come from the coursework CSV.</span>`;
 byId('data-state').textContent=isSample?'Fictional semester':'Imported in this tab';
}
function dateStrip(){return `<div class="strip"><label>Planning date <input id="planning-date" type="date" min="1900-01-01" max="2200-12-31" value="${h(date)}"></label><div class="row"><button class="soft" data-action="base-date">${isSample?'Sample date':'Today’s date'}</button><button class="soft" data-action="${active==='week'?'today':'week'}">${active==='week'?'Day view':'Week view'}</button></div></div>`;}
function listDates(items){return items.length?`<ul class="list">${items.map(x=>`<li><div class="row">${courseTag(x)}<span class="tag ${done.has(x.id)?'good':x.date<date&&x.status==='open'?'alert':'neutral'}">${done.has(x.id)?'Checked off':x.status==='submitted'?'Submitted':x.date<date?'Overdue':h(x.type)}</span></div><strong class="${done.has(x.id)?'done':''}">${h(x.title)}</strong><div class="micro muted">${h(M.dateLabel(x.date))} · ${h(due(x))}</div>${done.has(x.id)?`<button class="soft smallgap" data-action="undo" data-entry="${h(x.id)}">Undo check-off</button>`:''}</li>`).join('')}</ul>`:'<p class="muted smallgap">No listed deadlines here.</p>';}
function listSchedule(items,d){return items.length?`<ul class="list">${items.map(e=>`<li><strong>${h(e.title)}</strong><div class="micro muted">${h(eventDay(e)<d?'Continues from '+M.dateLabel(eventDay(e)):times(e))}${calendarLast(e)!==eventDay(e)?` · Through ${h(M.dateLabel(calendarLast(e)))}`:''}</div></li>`).join('')}</ul>`:'<p class="muted smallgap">No calendar events listed for this day.</p>';}
function courseCard(c){const g=report(c),b=M.bounds(date,c.start,c.end);return `<div class="course-row"><div class="section-head"><div><span class="tag">${h(c.id)}</span><h3 class="smallgap">${h(c.title)}</h3></div><span class="grade">${g.current===null?'—':fct(g.current,2)+'%'}</span></div><progress value="${b.percent}" max="100" aria-label="${h(c.title)} time elapsed"></progress><p class="micro muted">${b.notStarted?'Not started':b.ended?'Course ended':`${b.daysLeft} calendar day${b.daysLeft===1?'':'s'} left`} · ${g.current===null?'Current grade not calculated':`${M.number(g.earned)}/${M.number(g.graded)} graded points`}</p><div class="row"><button class="soft" data-action="course" data-course="${h(c.id)}">${c.mode==='unknown'?'Why no grade?':'See grade goal'}<span class="sr"> for ${h(c.id)}</span></button></div></div>`;}
function planPanel(){const all=planningItems();const onOrBefore=all.filter(i=>i.date&&!i.pin&&i.date<=date&&(i.status==='open'||i.status==='submitted'));
 const completed=onOrBefore.filter(i=>done.has(i.id)||i.status==='submitted').length, dueTasks=onOrBefore.length;
 const {steps,left}=M.plan(all,budget,done);
 return `<section class="panel dark" aria-label="Study plan"><div class="section-head"><div><p class="eyebrow">Available study time</p><h2>What should I do next?</h2></div>${isSample?`<button class="soft" data-action="shift">${changed?'Undo deadline change':'Simulate a deadline change'}</button>`:''}</div><div class="row timebar" role="group" aria-label="Study time budget">${[15,30,60].map(n=>`<button class="time" data-budget="${n}" aria-pressed="${budget===n}">${n} min</button>`).join('')}</div><p class="muted micro">${budget-left} min planned · ${dueTasks?`${completed} of ${dueTasks} due or overdue tasks checked off or submitted`:'No open tasks due by this date'}</p>${dueTasks?`<progress class="smallgap" value="${completed}" max="${dueTasks}" aria-label="Due and overdue task progress"></progress>`:''}
 ${steps.length?`<ul class="list plan">${steps.map(({item:x,n,partial})=>`<li><span class="length">${n} min</span><div><h3>${partial?'Start: ':''}${h(x.title)}</h3><p class="muted micro">${x.date<date?'Overdue · ':''}${h(x.course??x.source??'Calendar')} · ${h(M.dateLabel(x.date))}${x.sampleTime||x.instant!=null?' at '+h(due(x)):''}${x.minutes==null?' · estimated time':''}</p><div class="row">${x.title==='Muscle basics quiz'&&isSample?'<a class="button lime" href="practice.html">Try practice quiz</a>':''}<button class="soft" data-action="done" data-entry="${h(x.id)}">${partial?'Check off if finished':'Check off'}<span class="sr"> ${h(x.title)}</span></button></div></div></li>`).join('')}</ul>`:`<p class="muted smallgap">No dated tasks to plan. Add assignments in Import files.</p>`}
 <p class="muted micro smallgap">Oldest deadlines first. This budgets study time; it doesn’t reserve calendar time.${left&&steps.length?` ${left} min still free.`:''}</p></section>`;
}
function dayView(){const all=planningItems();const dueItems=all.filter(x=>x.date&&!x.pin&&x.date<=date&&x.status!=='graded').sort((a,b)=>a.date.localeCompare(b.date));const events=schedule().filter(x=>eventCovers(x,date));
 const next=all.filter(x=>x.date&&x.date>date&&x.status==='open'&&!done.has(x.id)).sort((a,b)=>a.date.localeCompare(b.date));
 return dateStrip()+`<div class="grid"><div class="stack">${planPanel()}<section class="panel"><p class="eyebrow">${h(M.dateLabel(date))}</p><h2>Due and overdue</h2>${listDates(dueItems)}${next.length?`<h3 class="smallgap">Next deadlines</h3>${listDates(next.slice(0,3))}`:''}${done.size?`<details class="metric-line"><summary>Checked off</summary>${listDates(all.filter(x=>done.has(x.id)))}</details>`:''}</section></div><div class="stack"><section class="panel"><p class="eyebrow">Calendar · ${h(zone)}</p><h2>Today’s schedule</h2>${listSchedule(events,date)}</section><section class="panel"><p class="eyebrow">Courses</p><h2>Where you stand</h2>${data.courses.length?data.courses.map(courseCard).join(''):'<p class="muted">Import your course records to see grades and term progress.</p>'}</section></div></div>`;
}
function weekView(){const list=planningItems();const days=Array.from({length:7},(_,i)=>M.addDays(date,i));const events=schedule();
 return dateStrip()+`<div class="grid"><section class="panel"><p class="eyebrow">Seven days from your planning date</p><h2>The week ahead</h2>${days.map(d=>`<section class="week-day"><h3>${h(M.dateLabel(d))}</h3>${listSchedule(events.filter(e=>eventCovers(e,d)),d)}${listDates(list.filter(x=>!x.pin&&x.date===d&&x.status!=='graded'))}</section>`).join('')}</section><div class="stack"><section class="panel"><p class="eyebrow">What to catch up on</p><h2>Overdue</h2>${listDates(list.filter(x=>x.date&&x.date<date&&x.status==='open'&&!done.has(x.id)).sort((a,b)=>a.date.localeCompare(b.date)))}</section><section class="panel"><p class="eyebrow">No confirmed date</p><h2>Undated work</h2>${listDates(list.filter(x=>!x.date&&x.status==='open'&&!done.has(x.id)))}</section></div></div>`;
}
function results(g){if(g.block)return `<div class="callout warn" aria-live="polite">${h(g.block)}</div>`;
 let headline, detail, miss=false;
 if(g.chosen){const points=g.chosen.points;
  if(g.needed<=1e-8){headline='0 exam points';detail='At your assumed scores on other work, the goal is reached even with zero on this exam.';}
  else if(!g.possibleAtAssumption){headline=g.ceiling+1e-8<g.goal?'Target out of reach':'Not with these scores';miss=true;detail=g.ceiling+1e-8<g.goal?'Even full credit on all recorded remaining work would fall short under these rules.':`You’d need ${M.number(roundUp(g.needed))} of ${M.number(points)} exam points. Change the other-work assumption to see another path.`;}
  else {const needed=roundUp(g.needed);headline=`${M.number(needed)} / ${M.number(points)} pts`;detail=`At least ${fct(roundUp(g.requiredPercent,10))}% on ${g.chosen.title} at your assumed scores on other work.`;}
 }else if(g.remainingPct!==null){headline=g.remainingPct<=1e-8?'Target covered':g.remainingPct>100+1e-8?'Target out of reach':`${fct(roundUp(g.remainingPct,10))}% across remaining work`;detail='No upcoming unsubmitted exam with points is listed. This is the equal percentage needed across the remaining scored items.';miss=g.remainingPct>100+1e-8;}
 else{headline=g.projected+1e-8>=g.goal?'Target met':'Target not met';detail='No remaining scored work is listed under the supplied rules.';miss=g.projected+1e-8<g.goal;}
 return `<div class="result ${miss?'notmet':''}" aria-live="polite"><p class="eyebrow">${g.chosen?'Score needed on selected exam':'What your goal requires'}</p><strong class="score">${h(headline)}</strong><p class="smallgap">${h(detail)}</p></div><div class="scoregrid"><div><strong>${h(nearGoal(g.projected,g.goal))}</strong><div class="micro">If you hit the sliders</div></div><div><strong>${h(nearGoal(g.ceiling,g.goal))}</strong><div class="micro">Maximum with full credit</div></div><div><strong>${fct(g.goal,2)}%</strong><div class="micro">Your target</div></div></div>`;
}
function pinButton(g){return g.chosen?`<button class="primary" data-action="pin">${pinned?.id===`prep:${g.chosen.id}`?'Move prep block to this day':'Add 15-minute exam prep to Today'}</button>${pinned?'<button class="soft" data-action="unpin">Remove prep block</button>':''}`:'';}
function gradeView(){const c=selection();if(!c)return `<section class="panel"><p class="eyebrow">Grade goals</p><h2>Add course and grade data first</h2><p class="muted smallgap">A calendar file gives dates, not grades. Start with the coursework CSV.</p><button class="primary smallgap" data-view="import">Import files</button></section>`;
 const set=settings(c),g=report(c),b=M.bounds(date,c.start,c.end);
 return `<div class="grid"><section class="panel"><div class="section-head"><div><p class="eyebrow">Course target</p><h2>What do I need?</h2></div><span class="tag">${c.mode==='weighted'?'Weighted categories':c.mode==='points'?'Total points':'Unmodeled'}</span></div>
 <div class="fields"><label>Course<select id="grade-course">${data.courses.map(x=>safeOption(x.id,`${x.id} · ${x.title}`,x.id===c.id)).join('')}</select></label>
 <p class="micro muted">${b.notStarted?'Not started':b.ended?'Course ended':`${b.weeksLeft} week${b.weeksLeft===1?'':'s'} left`} · ${h(M.dateLabel(c.start))} to ${h(M.dateLabel(c.end))}</p>
 ${c.mode!=='unknown'?`<label class="checkfield"><input id="grade-verify" type="checkbox" ${confirm.has(c.id)?'checked':''}> <span>${isSample?'Sample work and grading rules are complete.':'I checked the syllabus: all scored work is included, with no unmodeled curves, drops, or bonus rules.'}</span></label>`:''}
 <div class="split"><div><label for="grade-goal">Target %</label><input id="grade-goal" type="number" min="0" max="100" step="0.01" value="${set.goal}"></div><div><label>Sample presets</label><div class="row" aria-label="Example grade thresholds"><button class="soft" data-goal="90">A 90</button><button class="soft" data-goal="80">B 80</button><button class="soft" data-goal="70">C 70</button></div></div></div>
 ${g.eligible.length?`<label>Exam to solve for<select id="grade-exam">${g.eligible.map(e=>safeOption(e.id,`${e.title} (${M.number(e.points)} pts)`,g.chosen?.id===e.id)).join('')}</select></label>`:''}
 <label>Assumed score on ${g.chosen?'all other remaining work':'remaining work'}: <output id="other-out">${set.other}%</output><input id="grade-other" type="range" min="0" max="100" value="${set.other}"></label>
 ${g.chosen?`<label>Try an exam score: <output id="exam-out">${set.exam}%</output><input id="grade-scene" type="range" min="0" max="100" value="${set.exam}"></label>`:''}</div>
 <div id="grade-result">${results(g)}</div><p class="muted micro">These are scenarios, not probabilities or official grades. Check your syllabus for A/B/C cutoffs and rounding.</p><div class="row smallgap" id="grade-pin">${pinButton(g)}</div></section>
 <aside class="panel"><p class="eyebrow">Grades and progress</p><h2>${h(c.title)}</h2><div class="metric-line"><strong>${g.current===null?'Not calculated':fct(g.current,2)+'%'}</strong><p class="micro muted">${c.mode==='weighted'?'Current estimate from categories with posted scores':'Current score from graded work only; not a historical snapshot'}</p></div><div class="metric-line"><strong>${M.number(g.earned)} of ${M.number(g.graded)} graded points</strong><p class="micro muted">${M.number(g.left)} ungraded points listed · ${M.number(g.total)} total listed${c.mode==='weighted'?' · raw points; category weights drive the grade':''}</p></div>
 <div class="metric-line"><progress max="100" value="${b.percent}" aria-label="${h(c.title)} calendar time elapsed"></progress><p class="micro muted smallgap">${fct(b.percent,0)}% of course calendar elapsed. Time elapsed is not mastery.</p></div>
 ${c.mode==='weighted'?`<div class="metric-line"><h3>Category weights</h3><ul class="list">${c.groups.map(x=>`<li>${h(x.name)}: ${M.number(x.weight)}%</li>`).join('')}</ul></div>`:''}
 <details class="metric-line"><summary>See recorded coursework</summary><ul class="list">${data.items.filter(x=>x.course===c.id).map(x=>`<li><strong>${h(x.title)}</strong><div class="micro muted">${x.status==='graded'?`${M.number(x.earned)} / ${M.number(x.points)} posted`:x.points===null?'No points provided':`${M.number(x.points)} points, ungraded`}${x.group?' · '+h(x.group):''}</div></li>`).join('')||'<li>No coursework listed.</li>'}</ul></details></aside></div>`;
}
function guide(){return `<aside class="panel"><p class="eyebrow">Where to find the data</p><h2>Start with the class app</h2><ul class="guide"><li><a href="https://community.instructure.com/en/instructure/kb/articles/662804-how-do-i-view-the-calendar-ical-feed-to-subscribe-to-an-external-calendar" target="_blank" rel="noopener noreferrer">Canvas Calendar</a>: Download an iCal snapshot. Recognized Canvas assignments are suggested as deadlines for you to review. No grades are imported.</li><li><a href="https://support.google.com/edu/classroom/answer/6272985" target="_blank" rel="noopener noreferrer">Google Classroom</a> or <a href="https://support.google.com/calendar/answer/37111" target="_blank" rel="noopener noreferrer">Google Calendar</a>: Export the applicable calendar if your school allows it. Unzip and choose the individual .ics file.</li><li>For a syllabus, email attachment, or another platform, use the template for course dates, score rules, and assignments. An .ics file alone can’t tell you how many points you have.</li></ul><p class="muted micro">No email, live calendars or LMS accounts are connected. Read-only school connections would come later with approved access.</p></aside>`;}
function importView(){return `<div class="grid"><section class="panel"><p class="eyebrow">Bring your semester in</p><h2>Import files</h2><p class="muted smallgap">Preview a coursework CSV or an .ics calendar snapshot before applying. Recurring events aren’t imported. Files are read here, never uploaded.</p><div class="filebox"><label for="sb-files">Choose .csv or .ics files</label><input id="sb-files" type="file" accept=".csv,.ics,text/csv,text/calendar" multiple></div><div class="row"><button class="lime" data-action="sample-import">Preview sample import</button><a class="button soft" href="sample-courses.csv" download>Coursework CSV template</a><a class="button soft" href="sample-calendar.ics" download>Sample calendar</a></div>
 <details class="terms"><summary>How to fill out the CSV</summary><p>Start with the downloaded template. Each <strong>course</strong> row needs a short course code, title, <strong>date</strong> (start), <strong>end</strong>, and a grading <strong>mode</strong>: points, weighted, or unknown. Weighted courses also need a <strong>group</strong> row with a name and weight percentage for each category.</p><p>Then add rows for assignments, quizzes, exams, readings or tasks. Enter a due date (YYYY-MM-DD), possible points if known, and a status of open, submitted, or graded. Leave earned points blank unless graded. Enter 0 only if a zero was actually posted. Use a task or reading row for unscored work. Optional study minutes are separate from points.</p></details>
 <div id="pending-region">${renderPending()}</div></section>${guide()}</div>`;}
function reviewCalendarRow(x,i,possible){
 const matches=possible.slice(0,3).map(m=>`${m.course} · ${m.date?M.dateLabel(m.date):'No date'} · ${m.status}`).join('; ');
 return `<li class="preview-row"><div><strong>${h(x.title)}</strong><div class="micro muted">${h(M.dateLabel(eventDay(x)))} · ${h(times(x))}${x.canvas?' · Canvas assignment':''}</div>${possible.length?`<p class="micro muted">Possible coursework match: ${h(matches)}${possible.length>3?' and '+(possible.length-3)+' more':''}. Compare dates before skipping. Skipping keeps the CSV date.</p>`:''}</div><label>Type <select aria-label="Type for ${h(x.title)}" data-calendar-index="${i}">${safeOption('event','Calendar event',x.type==='event')}${safeOption('assignment','Deadline',x.type==='assignment')}${safeOption('quiz','Quiz',x.type==='quiz')}${safeOption('exam','Exam',x.type==='exam')}${possible.length?safeOption('skip','Already tracked in coursework',x.type==='skip'):''}</select></label></li>`;
}
function renderPending(){if(stageError)return `<p class="error" role="alert">${h(stageError)}</p>`;if(!pending)return files.length?'<p class="muted" role="status">Reading local files…</p>':'';
 const p=pending,c=p.courseFile,e=p.calendarFile;
 const calendarRows=e?.events.map(x=>({entry:x,possible:M.possibleCanvasCoursework(x,c?.items??(isSample||p.sample?[]:data.items),c?.courses??(isSample||p.sample?[]:data.courses))}))??[];
 const matches=calendarRows.filter(x=>x.possible.length).length;
 const count=`${c?`${c.courses.length} course${c.courses.length===1?'':'s'} · ${c.items.length} coursework entries`:''}${c&&e?' · ':''}${e?`${e.events.length} calendar entries`:''}`;
 return `<div class="metric-line"><h3>Review before applying</h3><p><strong>${h(count)}</strong></p><p class="micro muted">${p.sample?'Fictional files.':p.reviewExisting?'Your coursework will replace the existing CSV. Review possible matches with your existing calendar below.':isSample?'Your files will replace the fictional semester.':'The file types you chose will replace their corresponding records. Any other imported data stays.'}</p>${c?.issues.length?`<ul class="guide">${c.issues.map(x=>`<li>${h(x)}</li>`).join('')}</ul>`:''}${c?`<ul class="list">${c.courses.map(x=>`<li><strong>${h(x.id)} · ${h(x.title)}</strong> <span class="micro muted">${h(M.dateLabel(x.start))} to ${h(M.dateLabel(x.end))}</span></li>`).join('')}</ul>`:''}
 ${e?.warnings.length?`<p class="callout warn micro">${e.warnings.map(h).join('<br>')}</p>`:''}
 ${matches?`<p class="callout warn micro">${matches} calendar ${matches===1?'deadline may':'deadlines may'} already be in your coursework. Compare the course and date before applying.</p>`:''}
 ${e?.events.length?`<details class="terms" ${e.events.length<=6||matches?'open':''}><summary>Review calendar entries (${e.events.length})</summary><p class="micro muted">Recognized Canvas assignments and tagged coursework are suggested as deadlines. Other entries stay calendar events unless you change their type. Calendar files never change grades. Use the same course codes in your coursework CSV to review possible duplicates.</p><ul class="list">${calendarRows.map(({entry,possible},i)=>reviewCalendarRow(entry,i,possible)).join('')}</ul></details>`:''}
 <div class="row"><button class="primary" data-action="apply">${p.sample?'Apply sample files':'Apply reviewed files'}</button><button class="soft" data-action="discard">Discard preview</button></div></div>`;
}
function draw(){document.querySelectorAll('nav [data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===active)));mainTerm();view.innerHTML=active==='today'?dayView():active==='week'?weekView():active==='goals'?gradeView():importView();}
function redrawPreview(){const p=byId('pending-region');if(p)p.innerHTML=renderPending();}
function jump(v,focus=false){active=v;draw();if(focus)keepFocus(`nav [data-view="${v}"]`);announceIt({today:'Today',week:'This week',goals:'Grade goals',import:'Import files'}[v]);}
function setDay(d){if(!M.validDate(d))return;date=d;draw();keepFocus('#planning-date');}
function rebuildGrade(){const c=selection();if(c&&byId('grade-result')){const g=report(c);byId('grade-result').innerHTML=results(g);byId('grade-pin').innerHTML=pinButton(g);}}
function queueSample(){editToken++;files=[];stageError='';const s=sample();pending={sample:true,courseFile:{courses:s.courses,items:s.items,issues:s.issues},calendarFile:{events:s.events,warnings:[]}};draw();announceIt('Sample files ready to review.');}
async function filePreview(input){const token=++editToken;pending=null;stageError='';files=Array.from(input.files??[]);redrawPreview();if(!files.length)return;
 try{if(files.length>2)throw Error('Choose up to one CSV and one ICS file.');const p={sample:false,courseFile:null,calendarFile:null};for(const f of files){if(f.size>1024*1024)throw Error('Each file must be under 1 MB for this prototype.');
 const ext=f.name.toLowerCase().split('.').at(-1);if(ext==='csv'){if(p.courseFile)throw Error('Choose only one coursework CSV.');p.courseFile=M.csv(await f.text());}else if(ext==='ics'){if(p.calendarFile)throw Error('Choose only one calendar ICS.');p.calendarFile=M.ics(await f.text(),zone);if(!p.calendarFile.events.length)throw Error(`No supported events were found. ${p.calendarFile.warnings.join(' ')}`);}else throw Error('Choose a template .csv or unzipped .ics file. PDFs, ZIPs and email accounts are not supported.');}
 if(token===editToken){
  // A student may bring a grade template after importing a Canvas calendar.
  // Offer duplicate review without mutating the already-applied calendar.
  if(!isSample&&p.courseFile&&!p.calendarFile&&data.events.some(e=>M.possibleCanvasCoursework(e,p.courseFile.items,p.courseFile.courses).length)){
   p.calendarFile={events:data.events.map(e=>({...e})),warnings:[]};
   p.reviewExisting=true;
  }
  pending=p;announceIt('Files ready to review.');
 }
 }catch(err){if(token===editToken){stageError=err.message;announceIt('Could not read these files. Check the import message.');}}finally{if(token===editToken){files=[];redrawPreview();}}
}
function apply(){if(!pending)return;const p=pending;pending=null;files=[];editToken++;stageError='';
 if(p.sample){clean({...p.courseFile,events:p.calendarFile.events.filter(e=>e.type!=='skip')},true);}else{const previous=isSample?{courses:[],items:[],events:[]}:data;
 const target={courses:p.courseFile?.courses??previous.courses,items:p.courseFile?.items??previous.items,events:p.calendarFile?.events.filter(e=>e.type!=='skip')??previous.events};
 if(isSample||p.courseFile){clean(target,false);}else{data=target;done=new Set([...done].filter(id=>!String(id).startsWith('ical:')));}}
 jump('today',true);announceIt(p.sample?'Sample semester loaded.':'Your reviewed files were applied. Nothing was uploaded.');}
function clearImport(){editToken++;pending=null;files=[];stageError='';}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.view){jump(b.dataset.view);return;}
 if(b.dataset.budget){budget=+b.dataset.budget;draw();keepFocus(`[data-budget="${budget}"]`);return;}
 if(b.dataset.goal){const c=selection();if(c){settings(c).goal=+b.dataset.goal;byId('grade-goal').value=b.dataset.goal;rebuildGrade();}return;}
 switch(b.dataset.action){
 case 'week':jump('week',true);break;
 case 'today':jump('today',true);break;
 case 'base-date':setDay(isSample?DAYSAMPLE:localDay(new Date()));break;
 case 'shift':changed=!changed;draw();keepFocus('[data-action="shift"]');announceIt(changed?'Lab prep moved to October 13 at 8 p.m.':'Lab prep restored to October 15.');break;
 case 'done':done.add(b.dataset.entry);draw();keepFocus(`[data-budget="${budget}"]`);announceIt('Study task checked off. No grade changed.');break;
 case 'undo':done.delete(b.dataset.entry);draw();keepFocus('nav [aria-pressed="true"]');announceIt('Check-off undone.');break;
 case 'course':courseId=b.dataset.course;jump('goals',true);break;
 case 'pin':{const c=selection(),g=c&&report(c);if(g?.chosen){const id=`prep:${g.chosen.id}`;pinned={id,course:c.id,title:`Review for ${g.chosen.title}`,date};done.delete(id);jump('today',true);announceIt('Exam prep added to this day after overdue items.');}break;}
 case 'unpin':if(pinned){done.delete(pinned.id);pinned=null;draw();keepFocus('[data-action="pin"]');announceIt('Extra exam prep removed.');}break;
 case 'sample-import':queueSample();keepFocus('[data-action="apply"]');break;
 case 'discard':clearImport();draw();keepFocus('#sb-files');break;
 case 'apply':apply();break;
 case 'reset':clearImport();clean(sample(),true);jump('today',true);announceIt('Fictional sample reset. Imported files removed from this tab.');break;
 }
});
document.addEventListener('change',ev=>{const t=ev.target;
 if(t.id==='sb-files'){filePreview(t);return;}
 if(t.id==='planning-date'){if(M.validDate(t.value))setDay(t.value);else t.value=date;return;}
 if(t.id==='grade-course'){courseId=t.value;draw();keepFocus('#grade-course');return;}
 const c=selection();if(t.id==='grade-verify'&&c){if(t.checked)confirm.add(c.id);else confirm.delete(c.id);rebuildGrade();return;}
 if(t.id==='grade-exam'&&c){settings(c).examId=t.value;rebuildGrade();return;}
 if(t.id==='grade-goal'&&c){const n=t.valueAsNumber;if(Number.isFinite(n)&&n>=0&&n<=100){settings(c).goal=Number(n.toFixed(2)); t.value=settings(c).goal;}else t.value=settings(c).goal;rebuildGrade();return;}
 if(t.dataset.calendarIndex!==undefined&&pending?.calendarFile){const entry=pending.calendarFile.events[Number(t.dataset.calendarIndex)];if(entry)entry.type=t.value;}
});
document.addEventListener('input',ev=>{const t=ev.target,c=selection();if(!c)return;if(t.id==='grade-other'){settings(c).other=+t.value;byId('other-out').textContent=t.value+'%';rebuildGrade();}else if(t.id==='grade-scene'){settings(c).exam=+t.value;byId('exam-out').textContent=t.value+'%';rebuildGrade();}});
draw();
