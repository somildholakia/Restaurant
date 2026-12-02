import {test} from 'node:test';
import assert from 'node:assert/strict';
import {courses,dishes,addDays,clock,getSlots,showSlot,upcoming} from '../menu.mjs';
const now={date:'2026-12-02',minutes:17*60+45};
test('catalogue dishes have unique names, courses, finite positive prices and marked vegetarian options',()=>{
  assert.equal(new Set(dishes.map(d=>d.name)).size,dishes.length);
  for(const d of dishes){assert.ok(courses.includes(d.category));assert.ok(Number.isFinite(d.price)&&d.price>0);assert.equal(typeof d.veg,'boolean');}
  assert.equal(dishes.filter(d=>d.veg).length,13);
});
test('sample service closes Mondays and blocks past and out of range dates',()=>{
  for(const date of ['2026-12-07','2026-12-01','2027-01-02','not-a-date']) assert.deepEqual(getSlots(date,2,now),[]);
  assert.equal(addDays(now.date,30),'2027-01-01');
});
test('availability varies by day and group size with same-day minimum notice',()=>{
  assert.deepEqual(getSlots(now.date,2,now),[1110,1140,1170,1200,1230]);
  assert.equal(getSlots('2026-12-04',2,now).length,8);
  assert.deepEqual(getSlots('2026-12-04',6,now),[1080,1140,1200,1260]);
  assert.deepEqual(getSlots('2026-12-04',7,now),[]);
  assert.equal(showSlot(1290),'9:30 PM');
});
test('local booking date changes at Mumbai midnight',()=>{
  assert.deepEqual(clock(new Date('2026-12-01T18:30:00Z')),{date:'2026-12-02',minutes:0});
});

test('suggests the next three open dates and rejects calendar rollover',()=>{
  assert.deepEqual(upcoming(2,{date:'2026-12-06',minutes:23*60}),['2026-12-08','2026-12-09','2026-12-10']);
  assert.deepEqual(getSlots('2027-02-30',2,{date:'2027-02-20',minutes:0}),[]);
});
