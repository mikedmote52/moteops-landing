// Shared: tabs, the live model, the voice, copy buttons, and trade facts.
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,nap=ms=>new Promise(r=>setTimeout(r,ms));
$$('[data-cal]').forEach(a=>a.href='https://calendly.com/mikedmote/30min');
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const AI={sample:null,tts:null,asked:false};
// Inside the viewer, the outer page holds the live model and the voice. Pass requests to it.
if(!window.claude&&parent!==window){let n=0;const w={},rpc=(m,a)=>new Promise((ok,no)=>{const id=++n;w[id]=[ok,no];parent.postMessage({ai:m,id,a},'*')});addEventListener('message',e=>{const d=e.data;if(e.source===parent&&d?.re&&w[d.re]){w[d.re][d.err?1:0](d.err||d.v);delete w[d.re]}});
rpc('have').then(h=>{if(h.sample){AI.sample=p=>rpc('text',p);AI.sample.json=p=>rpc('json',p);dispatchEvent(new Event('ai'))}if(h.tts)AI.tts={speak:(t,o)=>rpc('speak',[t,o]),stop:()=>rpc('stop')}}).catch(()=>{})}
try{window.claude?.use('sample').then(s=>{AI.sample=s;dispatchEvent(new Event('ai'))}).catch(()=>{});window.claude?.use('tts').then(t=>AI.tts=t).catch(()=>{})}catch{}
const tag=(node,state)=>{node.classList.toggle('on',state!=='script');node.textContent=state==='ready'?'Live AI is ready':state==='live'?'Written by live AI':state==='wait'?'The live model is thinking':'Scripted example'};
// Ask the live model. Falls back to a written example if it is missing, slow, declined, or skipped.
async function ask(prompt,{json,fb,node}){
  if(!AI.sample){await nap(calm?0:500);tag(node,'script');return{v:fb(),live:false}}
  tag(node,'wait');const ac=new AbortController(),skip=el('button','','Use the example instead');skip.type='button';node.append(skip);
  const stop=new Promise((_,no)=>{skip.onclick=()=>{ac.abort();no(new Error('skip'))};setTimeout(()=>{ac.abort();no(new Error('slow'))},AI.asked?25000:70000)});
  try{const job=json?AI.sample.json(prompt,{signal:ac.signal}):AI.sample(prompt,{signal:ac.signal}).then(r=>r.text.trim());const v=await Promise.race([job,stop]);AI.asked=true;tag(node,'live');return{v,live:true}}
  catch(e){if(e?.code==='not_granted')AI.sample=null;tag(node,'script');return{v:fb(),live:false}}}
let sound=true;const speak=t=>{if(sound&&AI.tts)AI.tts.speak(t,{voice:'glassy',rate:1.05,language:'en'}).catch(()=>{})},hush=()=>{try{AI.tts?.stop()}catch{}};
async function copy(b,text){const o=b.textContent;try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch{b.textContent='Copy was blocked'}setTimeout(()=>b.textContent=o,1800)}
const str=(v,d,n=220)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):d;
const TR={
plumb:{l:'Plumbing, HVAC, electrical',re:/plumb|drain|hvac|heat|electric|pipe|sewer|rooter|water heater/i,noun:'Plumbing',job:'a clogged kitchen drain',p:'$150 to $300 for most kitchen clogs',quote:'water heater estimate',q:'Do you come out to Signal Hill?',a:'Yes, we cover Signal Hill. What’s going on, and is it urgent?',g:'The leak is back and I already paid you.',pal:['#ffcf9e','#fff3df','#17324d','#ff7a3d'],f:'Alfa Slab One'},
garden:{l:'Landscaping',re:/landscap|lawn|garden|tree|yard|irrigat/i,noun:'Landscaping',job:'a front yard cleanup',p:'$200 to $450 for a typical front yard',quote:'backyard planting estimate',q:'Can you do every other week instead of weekly?',a:'We can do every other week. What size is the yard, roughly?',g:'Your crew cut down my rose bush.',pal:['#bfe6c4','#fffbe6','#1d4a30','#ff9a4d'],f:'Lilita One'},
salon:{l:'Salon or barber',re:/salon|barber|hair|nail|lash|spa|beauty/i,noun:'Salon',job:'a cut and color',p:'$140 to $220 for cut and color',quote:'wedding party booking',q:'Any openings Thursday after five?',a:'Let me check Thursday evening for you. Is it a cut, color, or both?',g:'My color came out nothing like the photo.',pal:['#ffc1d6','#fff4f0','#5a1238','#ff6d6d'],f:'Yeseva One'},
cafe:{l:'Restaurant or café',re:/restaurant|cafe|café|coffee|baker|taco|pizza|cater|food|bar\b/i,noun:'Kitchen',job:'lunch catering for thirty',p:'$14 to $18 a person',quote:'catering order for 30',q:'Do you have anything gluten free?',a:'Several things. I’ll confirm how we handle gluten in the kitchen and send you the list.',g:'I got sick after dinner on Saturday.',pal:['#ffe08a','#fff8e4','#6b1f16','#ff8552'],f:'Lilita One'},
shop:{l:'Retail shop',re:/shop|store|retail|boutique|book|gift|vintage|bike/i,noun:'Shop',job:'a birthday gift under fifty dollars',p:'Plenty between $20 and $50',quote:'custom order for the holidays',q:'Do you have this in a medium?',a:'I’ll check the back for a medium. Want me to hold one if it’s there?',g:'The thing I bought broke in a day.',pal:['#a9dcf5','#fff7ea','#20306b','#ffb02e'],f:'Yeseva One'},
tutor:{l:'Tutor or learning center',re:/tutor|teach|school|learn|daycare|child|music lesson|academy/i,noun:'Learning Center',job:'algebra help twice a week',p:'$55 to $75 an hour',quote:'twice-a-week plan',q:'Can my son start before finals?',a:'Yes, likely. Which class, and when is the exam?',g:'My daughter’s grade went down since we started.',pal:['#d6ccff','#fffdf2','#3a2270','#ffc531'],f:'Lilita One'},
other:{l:'Something else',re:/./,noun:'Company',job:'a standard visit',p:'$120 to $250 for most visits',quote:'estimate',q:'Are you taking new customers?',a:'We are. What do you need, and when would you like it done?',g:'This is the second time you’ve been late.',pal:['#ffd0b8','#fff8ee','#2c2a55','#ff7d5c'],f:'Alfa Slab One'}};
if(ME){const t=TR[({plumb:'plumb',bolt:'plumb',build:'plumb',car:'plumb',garden:'garden',hair:'salon',taco:'cafe',coffee:'cafe',cake:'cafe',bag:'shop',school:'tutor',daycare:'tutor'})[SEED.k]||'other'];TR.mine={...t,l:SEED.name,re:/$^/,job:ME[1],p:ME[2],quote:ME[3],q:ME[4],a:ME[5],g:ME[6],art:Object.keys(TR).find(k=>TR[k]===t)}}
const V=['call','monday','hands'],show=()=>{const h=location.hash.slice(1),k=V.includes(h)?h:'call';V.forEach(v=>$('#'+v).hidden=v!==k);$$('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.v===k));hush();scrollTo({top:0,behavior:'instant'});dispatchEvent(new CustomEvent('view',{detail:k}))};
$$('nav button').forEach(b=>b.onclick=()=>{if(location.hash.slice(1)===b.dataset.v)return;location.hash=b.dataset.v});addEventListener('hashchange',show);

