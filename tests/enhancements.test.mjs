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
 assert.deepEqual(filterCatalogue({course:'Dessert',vegan:true}).map(item=>item.id),['coconut-jaggery','coal-pineapple']);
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

test('table plan keeps known integer portions only; totals use individual dish prices',async()=>{
 const {normalizePlan,planLines}=await import('../enhancements.mjs');
 assert.deepEqual(normalizePlan({'corn-chaat':2,'coal-pumpkin':13,'ember-chicken':1.1,'kokum-spritz':0,unknown:3}),{'corn-chaat':2});
 assert.deepEqual(planLines({'corn-chaat':2}),[{id:'corn-chaat',name:'Charred Corn Chaat',quantity:2,subtotal:760}]);
});
test('Mumbai service status crosses closing, midnight, and Monday correctly',async()=>{
 const {serviceStatus}=await import('../enhancements.mjs');
 assert.deepEqual(serviceStatus({date:'2026-12-06',minutes:22*60+59}),{open:true,closing:23*60,date:'2026-12-06'});
 assert.deepEqual(serviceStatus({date:'2026-12-06',minutes:23*60}),{open:false,closing:22*60,date:'2026-12-08'});
 assert.deepEqual(serviceStatus({date:'2026-12-07',minutes:40}),{open:false,closing:22*60,date:'2026-12-08'});
 assert.deepEqual(serviceStatus({date:'2026-12-09',minutes:17*60+59}),{open:false,closing:22*60,date:'2026-12-09'});
});
test('dish share URLs resolve strict, public menu IDs only',async()=>{
 const {dishFromUrl}=await import('../enhancements.mjs');
 assert.equal(dishFromUrl('https://example.test/?dish=coal-pumpkin#menu').name,'Coal-Roasted Pumpkin');
 assert.equal(dishFromUrl('https://example.test/?dish=__proto__'),null);
 assert.equal(dishFromUrl('not a url'),null);
});

test('expanded menu IDs, dietary information and matching dish links are consistent',async()=>{
 const {catalogue,ingredients,notebook}=await import('../enhancements.mjs');
 assert.equal(catalogue.length,16);
 assert.ok(catalogue.every(dish=>/^[a-z-]+$/.test(dish.id)&&dish.story.length>80&&dish.pair!==dish.id));
 assert.ok(catalogue.every(dish=>dish.ingredients.every(item=>ingredients.includes(item))&&catalogue.some(other=>other.id===dish.pair)));
 assert.ok(catalogue.filter(dish=>dish.vegan).every(dish=>dish.veg&&!dish.ingredients.some(item=>['Dairy','Fish','Shellfish'].includes(item))));
 assert.ok(notebook.every(note=>note.copy.length>65&&catalogue.some(dish=>dish.id===note.id)));
});
test('sorting is deterministic and can combine with course, ingredients and search',async()=>{
 const {filterCatalogue}=await import('../enhancements.mjs');
 const low=filterCatalogue({course:'From the fire',vegan:true,exclude:['Sesame'],sort:'price-low'});
 assert.deepEqual(low.map(item=>item.id),['lime-rice']);
 const all=filterCatalogue({course:'Drinks',sort:'price-high'});
 assert.deepEqual(all.map(item=>item.price),[380,370,360,350]);
 const names=filterCatalogue({vegan:true,sort:'name'}).map(item=>item.name);
 assert.deepEqual(names,[...names].sort((a,b)=>a.localeCompare(b)));
});
