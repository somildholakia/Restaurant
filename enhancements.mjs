import {courses,dishes,addDays,getSlots,clock} from './menu.mjs';

export const ingredients = ['Dairy','Fish','Gluten','Mustard','Peanuts','Sesame','Shellfish','Tree nuts'];
export const catalogue = dishes;
export const notebook = [
 {heading:'A sharp start',id:'banana-cutlet',copy:'Start with the banana cutlet and save a little green chutney for the second bite. The first should be about the brittle edge.'},
 {heading:'The grate is hottest first',id:'mushroom-skewers',copy:'Order the tamarind mushrooms with a shared bowl of lime rice. The glaze gives the rice a reason to stay on the table after the skewers are gone.'},
 {heading:'Something cold at the end',id:'coconut-jaggery',copy:'Finish with cool coconut custard. Jaggery and salt reset the table after smoke and chilli.'}
];
export function filterCatalogue({course=courses[0],query='',vegetarian=false,vegan=false,exclude=[],saved=[],savedOnly=false,sort='kitchen'}={}) {
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const result=catalogue.filter(dish=>{
    const search=[dish.name,dish.category,dish.description,dish.tag,...dish.ingredients].join(' ').toLowerCase();
    return (course===courses[0]||course===dish.category) && (!vegetarian||dish.veg) && (!vegan||dish.vegan) &&
      !exclude.some(ingredient=>dish.ingredients.includes(ingredient)) && (!savedOnly||saved.includes(dish.id)) && terms.every(term=>search.includes(term));
  });
  if(sort==='price-low'||sort==='price-high')result.sort((a,b)=>(sort==='price-low'?a.price-b.price:b.price-a.price)||a.name.localeCompare(b.name));
  if(sort==='name')result.sort((a,b)=>a.name.localeCompare(b.name));
  return result;
}
export const tasting = {
  coast:{label:'Coast & coals',price:1290,dishes:['corn-chaat','ember-chicken','saffron-cake']},
  garden:{label:'Garden & embers',price:1090,dishes:['corn-chaat','coal-pumpkin','pineapple-soda']},
  seasonal:{label:'An evening on the coast',price:1520,dishes:['prawn-koliwada','tandoor-seabass','lime-rice','coconut-jaggery']}
};
export function tastingTotal(choice,guests){
  return Object.hasOwn(tasting,choice)&&Number.isInteger(guests)&&guests>=2&&guests<=6?tasting[choice].price*guests:null;
}
export function calendarWeek(offset,guests,now=clock()){
  if(!Number.isInteger(offset)||offset<0||offset>4) return [];
  return Array.from({length:7},(_,i)=>addDays(now.date,offset*7+i)).filter(date=>date<=addDays(now.date,30))
    .map(date=>({date,count:getSlots(date,guests,now).length}));
}
export function validBooking(record){
  return record&&typeof record.id==='string'&&/^SE-[A-Z0-9]{8}$/.test(record.id)&&/^\d{4}-\d{2}-\d{2}$/.test(record.date)
    && getSlots(record.date,record.guests,{date:record.date,minutes:0}).includes(record.minutes);
}
export function calendarEvent(record){
  if(!validBooking(record)) return null;
  const stamp=minutes=>{
    const start=new Date(record.date+'T00:00:00+05:30'); start.setUTCMinutes(start.getUTCMinutes()+minutes);
    return start.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  };
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dyvona//Saffron Ember Demo//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT',
    `UID:${record.id}@dyvona-demo.invalid`,`DTSTAMP:${new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}`,
    `DTSTART:${stamp(record.minutes)}`,`DTEND:${stamp(record.minutes+90)}`,'SUMMARY:Saffron & Ember (sample reservation)',
    `DESCRIPTION:Fictional reservation for ${record.guests} guests. No real booking.`,'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}

export function normalizePlan(raw){
 const entries=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 return Object.fromEntries(catalogue.flatMap(dish=>{
  const quantity=entries[dish.id];
  return Number.isInteger(quantity)&&quantity>0&&quantity<=12?[[dish.id,quantity]]:[];
 }));
}
export function planLines(plan){
 const safe=normalizePlan(plan);
 return catalogue.filter(dish=>safe[dish.id]).map(dish=>({id:dish.id,name:dish.name,quantity:safe[dish.id],subtotal:dish.price*safe[dish.id]}));
}
export function serviceStatus(now=clock()){
 const dayFor=date=>new Date(date+'T12:00:00Z').getUTCDay();
 const closing=day=>day===0||day>=5?23*60:22*60;
 const day=dayFor(now.date);
 if(day!==1&&now.minutes>=18*60&&now.minutes<closing(day))return {open:true,closing:closing(day),date:now.date};
 const offset=day!==1&&now.minutes<18*60?0:1;
 let next=addDays(now.date,offset);
 if(dayFor(next)===1)next=addDays(next,1);
 return {open:false,closing:closing(dayFor(next)),date:next};
}
export function dishFromUrl(raw){
 try{const key=new URL(raw).searchParams.get('dish');return catalogue.find(item=>item.id===key)??null}catch{return null}
}
