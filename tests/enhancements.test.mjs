import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogue,filterCatalogue,tasting,tastingTotal,calendarWeek,validBooking,calendarEvent} from '../enhancements.mjs';
test('unique menu item links and coherent menu metadata',()=>{
 assert.equal(new Set(catalogue.map(d=>d.id)).size,catalogue.length);
 assert.ok(catalogue.every(d=>!d.vegan||d.veg));
 for(const option of Object.values(tasting))assert.ok(option.dishes.every(id=>catalogue.some(d=>d.id===id)));
});
test('search uses multiple case-insensitive terms and can compose with all menu filters',()=>{
 assert.deepEqual(filterCatalogue({query:'  KOKUM corn  '}).map(d=>d.id),['corn-chaat']);
 assert.deepEqual(filterCatalogue({vegetarian:true,vegan:true,exclude:['Peanuts','Sesame'],savedOnly:true,saved:['corn-chaat','coal-pumpkin','pineapple-soda']}).map(d=>d.id),['pineapple-soda']);
 assert.deepEqual(filterCatalogue({course:'Dessert',vegan:true}),[]);
});
test('tasting estimates use exact INR pricing for supported table sizes',()=>{
 assert.equal(tastingTotal('coast',6),7740);
 assert.equal(tastingTotal('garden',2),2180);
 for(const n of [1,7,NaN,2.5])assert.equal(tastingTotal('garden',n),null);
 assert.equal(tastingTotal('other',4),null); assert.equal(tastingTotal('__proto__',4),null);
});
test('service calendar marks Mondays closed, covers partial final week and respects party size',()=>{
 const now={date:'2026-12-02',minutes:0};
 assert.equal(calendarWeek(0,2,now).length,7);
 assert.equal(calendarWeek(0,2,now).find(x=>x.date==='2026-12-07').count,0);
 assert.equal(calendarWeek(0,6,now).find(x=>x.date==='2026-12-04').count,4);
 assert.equal(calendarWeek(4,2,now).at(-1).date,'2027-01-01');
 assert.deepEqual(calendarWeek(5,2,now),[]);
});
test('ICS contains a validated 90-minute sample and converts Mumbai time to UTC',()=>{
 const data={id:'SE-12AB34CD',date:'2026-12-04',guests:6,minutes:1080};
 assert.equal(validBooking(data),true);
 const payload=calendarEvent(data);
 assert.match(payload,/DTSTART:20261204T123000Z\r\nDTEND:20261204T140000Z/);
 assert.match(payload,/No real booking/);
 assert.equal(calendarEvent({...data,id:'bad'}),null);
 assert.equal(calendarEvent({...data,date:'2026-12-07'}),null);
});
