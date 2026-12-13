import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import M from '../projects/study-brief/engine.js';

const sample = readFileSync(new URL('./fixtures/canvas-coursework.ics', import.meta.url),'utf8');
const load = s => M.ics(s,'America/Los_Angeles');
const canonical = () => load(sample).events;

test('Canvas UID, course link and feed markers identify deadlines; time and words alone do not', () => {
 const {events,warnings,seen}=load(sample);
 assert.deepEqual(events.map(e=>e.type),['assignment','assignment','event','event']);
 assert.deepEqual(events.map(e=>e.canvas?.courseHint??null),['BIO-101','BIO-101',null,null]);
 assert.deepEqual(events.map(e=>e.canvas?.reviewTitle??null),['Lab report','Lab safety quiz (Section 2)',null,null]);
 assert.equal(events[0].start.instant, Date.parse('2026-10-13T16:00:00Z'));
 assert.equal(events[0].start.instant,events[0].end.instant);
 assert.equal(events[1].canvas.override,true);
 assert.equal(seen,4);
 assert.deepEqual(warnings,[]);
 assert.equal(events.some(e=>JSON.stringify(e).includes('https://')),false);
});

test('feed title, assignment UID and link are independent positives; generic and nested fields do not qualify', () => {
 const stripped=sample.replace('Calendar (Canvas)','Calendar');
 assert.equal(load(stripped).events.filter(x=>x.type==='assignment').length,0);
 assert.equal(load(stripped.replace('NONSGML icalendar 2.0','Instructure Canvas')).events.filter(x=>x.type==='assignment').length,2);
 assert.equal(load(sample.replace('#assignment_123','#assignment_321')).events[0].type,'event');
 assert.equal(load(sample.replace('#assignment_123','#calendar_event_123')).events[0].type,'event');
 assert.equal(load(sample.replace('include_contexts=course_17','include_contexts=user_17')).events[0].type,'event');
 assert.equal(load(sample.replace('https://learn.example.test','http://learn.example.test')).events[0].type,'event');
 assert.equal(load(stripped.replace('CLASS:PUBLIC','CLASS:PUBLIC\nX-WR-CALNAME:Fake Calendar (Canvas)')).events[0].type,'event');
 assert.equal(load(sample.replace('TRIGGER:-PT10M','TRIGGER:-PT10M\nCATEGORIES:EXAM')).events.at(-1).type,'event');
});

test('author can still tag a recognized assignment or a generic row with a more specific type', () => {
 const explicit=sample.replace('SUMMARY:Lab report','CATEGORIES:QUIZ\nSUMMARY:Lab report').replace('SUMMARY:Class meeting','CATEGORIES:EXAM\nSUMMARY:Class meeting');
 assert.deepEqual(load(explicit).events.map(x=>x.type),['quiz','assignment','exam','event']);
});

test('a new snapshot moves an assignment at the same stable ID, and duplicate rows stay singular', () => {
 const old=canonical()[0];
 const moved=sample.replaceAll('20261013T160000','20261015T185500');
 const repeat=moved.match(/BEGIN:VEVENT[\s\S]*?END:VEVENT/)[0];
 const events=load(moved.replace('END:VCALENDAR',repeat+'\nEND:VCALENDAR')).events;
 assert.equal(events.filter(e=>e.id===old.id).length,1);
 assert.equal(events[0].start.instant,Date.parse('2026-10-15T18:55:00Z'));
 const cancelled=moved.replace('UID:event-assignment-123','UID:event-assignment-123\nSTATUS:CANCELLED');
 assert.equal(load(cancelled).events.some(e=>e.id===old.id),false);
});

test('possible gradebook matches are course-aware review suggestions even with a different date', () => {
 const courses=[{id:'BIO-101',title:'Biology'},{id:'BIO-102',title:'Marine Biology'}];
 const items=[
  {id:'one',course:'BIO-101',title:'LAB  REPORT',date:'2026-10-15'},
  {id:'two',course:'BIO-102',title:'Lab report',date:'2026-10-13'},
  {id:'three',course:'BIO-101',title:'Lab safety quiz',date:'2026-10-15'}
 ];
 assert.deepEqual(M.possibleCanvasCoursework(canonical()[0],items,courses).map(i=>i.id),['one']);
 assert.deepEqual(M.possibleCanvasCoursework(canonical()[1],items,courses).map(i=>i.id),['three']);
 assert.deepEqual(M.possibleCanvasCoursework(canonical()[2],items,courses),[]);
 assert.deepEqual(M.possibleCanvasCoursework(canonical()[0],items,[courses[1]]),[]);
});

test('previous sample and plain regional calendar remain readable', () => {
 const base=readFileSync(new URL('../projects/study-brief/sample-calendar.ics',import.meta.url),'utf8');
 const {events,warnings}=load(base);
 assert.deepEqual(events.map(e=>e.type),['event','event','event']);
 assert.equal(events[0].start.instant, Date.parse('2026-10-13T16:00:00Z'));
 assert.ok(warnings.every(x=>!/malformed/iu.test(x)));
});
