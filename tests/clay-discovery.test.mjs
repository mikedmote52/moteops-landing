import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const world=readFileSync(new URL('../clay/world.js',import.meta.url),'utf8');
const lab=readFileSync(new URL('../clay/lab.js',import.meta.url),'utf8');
const section=world.slice(world.indexOf('const hello='),world.indexOf('let H=1,A=1'));
function fixture(touch=false){
  const listeners={},sent=[],scrolls=[];
  const document={activeElement:null};
  function node(tagName='DIV'){
    const classes=new Set();
    const n={tagName:tagName.toUpperCase(),style:{},children:[],value:'',disabled:false,type:tagName==='button'?'submit':'',classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},setAttribute(){},append(...children){this.children.push(...children);children.forEach(c=>{c.parent=this;if(this.tagName==='FORM')c.form=this})},replaceChildren(...children){this.children=[];this.append(...children)},contains(x){return !!x&&(x===this||this.children.some(c=>c.contains(x)))},closest(s){if(s==='button')return this.tagName==='BUTTON'?this:null;if(s==='#cp')return cp.contains(this)?cp:null;return null},querySelector(s){return s==='button:disabled'?this.children.find(c=>c.tagName==='BUTTON'&&c.disabled):null},blur(){if(document.activeElement===this)document.activeElement=null;this.onblur?.()},focus(){document.activeElement?.blur();document.activeElement=this;this.onfocus?.();dispatch('focusin',{target:this})}};
    return n;
  }
  const cp=node(),mp=node(),vw=node(),outside=node();vw.clientHeight=800;vw.clientWidth=400;
  const vv={offsetTop:0,addEventListener(type,fn){listeners['vv'+type]=[fn]}};
  const dispatch=(type,e)=>{for(const fn of listeners[type]||[])fn(e)};
  const ctx={cp,mp,vw,document,window:{visualViewport:vv},navigator:{maxTouchPoints:touch?1:0},MutationObserver:class{observe(){}},persona:()=>({hello:'Welcome'}),kindOf:'star',q0:'',pack:null,turn:0,N:3,STOP:[{h:'Start',p:''},{h:'What do you do?',p:'Type',form:true},{h:'Next',p:''}],last:{h:'End',p:''},calm:false,scrollTo:(...a)=>scrolls.push(a),size(){},mine:t=>sent.push(t),openD(){},el:(t,c,s)=>Object.assign(node(t),{textContent:s}),$$:()=>mp.children,$:()=>cp.children.find(c=>c.tagName==='FORM')?.children[0],addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn),HTMLFormElement:class{},Event:class{preventDefault(){}}};
  runInNewContext(section+'\nlet H=800,A=.5,over=true;const step=()=>H*1.2;lv=1;cap();globalThis.setLv=v=>{lv=v;cap()};globalThis.pinned=()=>typing;globalThis.showResult=()=>{pack={};shown=-1;cap()};',ctx);
  runInNewContext(lab.slice(lab.indexOf('// Some viewers block form submits')),ctx);
  const form=()=>cp.children.find(c=>c.tagName==='FORM'),input=()=>form().children[0],button=()=>form().children[1];
  const enter=()=>dispatch('keydown',{key:'Enter',target:input(),preventDefault(){},stopPropagation(){}});
  const click=()=>dispatch('click',{target:button(),preventDefault(){},stopPropagation(){}});
  return {ctx,cp,vw,vv,outside,form,input,button,sent,scrolls,dispatch,enter,click};
}

test('desktop focus pins discovery through an off-center animation and blur before click',()=>{
  const f=fixture();const i=f.input(),b=f.button();i.focus();i.value='fictional bakery';i.oninput();
  f.ctx.setLv(1.4);assert.equal(f.input(),i);assert.equal(f.cp.classList.contains('off'),false);
  i.blur();b.focus();f.ctx.setLv(2);assert.equal(f.button(),b);
  f.click();f.click();assert.deepEqual(f.sent,['fictional bakery']);assert.equal(f.ctx.pinned(),true);f.dispatch('wheel',{});assert.equal(f.ctx.pinned(),false);
});
test('touch keyboard lift is retained through pointerdown; CTA dispatches once',()=>{
  const f=fixture(true);const i=f.input();i.focus();i.value='fictional plumber';i.oninput();f.vv.offsetTop=140;f.dispatch('vvresize',{});
  assert.equal(f.cp.style.top,'206px');assert.equal(f.vw.style.height,'800px');
  let prevented=false;f.button().onpointerdown({preventDefault(){prevented=true}});assert.equal(prevented,true);
  f.click();assert.deepEqual(f.sent,['fictional plumber']);assert.equal(f.cp.style.top,'');assert.equal(f.vw.style.height,'');
});
test('Enter uses the same guarded submit path and trims input',()=>{
  const f=fixture();f.input().focus();f.input().value='  fictional student  ';f.enter();f.enter();assert.deepEqual(f.sent,['fictional student']);
});
test('scroll or outside pointer releases the room, but preserves the unfinished draft',()=>{
  const f=fixture();f.input().focus();f.input().value='fictional vet';f.input().oninput();
  f.dispatch('wheel',{});assert.equal(f.ctx.pinned(),false);f.ctx.setLv(2);assert.equal(f.form(),undefined);
  f.ctx.setLv(1);assert.equal(f.input().value,'fictional vet');f.input().focus();
  f.dispatch('pointerdown',{target:f.outside});assert.equal(f.ctx.pinned(),false);
});
test('Escape releases the editor without submitting; empty button still uses sample',()=>{
  const f=fixture(true);f.input().focus();f.dispatch('keydown',{key:'Escape',target:f.input(),preventDefault(){}});
  assert.equal(f.ctx.pinned(),false);assert.equal(f.sent.length,0);f.button().onpointerdown({preventDefault(){}});f.click();assert.deepEqual(f.sent,['I run a taco truck']);
});

test('result and reset stay in the discovery room until the visitor navigates',()=>{
  const f=fixture();f.input().focus();f.input().value='fictional clinic';f.click();f.ctx.showResult();
  f.ctx.setLv(1.5);assert.equal(f.cp.classList.contains('off'),false);
  const reset=f.cp.children.find(c=>c.children.some(b=>b.textContent==='I do something else')).children[0];
  reset.onpointerdown();reset.onclick();assert.equal(f.input().value,'');assert.equal(f.ctx.pinned(),true);
  f.ctx.setLv(2);assert.ok(f.form());f.dispatch('wheel',{});f.ctx.setLv(2);assert.equal(f.form(),undefined);
});
