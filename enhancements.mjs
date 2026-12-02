import {courses,dishes,addDays,getSlots,clock} from './menu.mjs';

export const ingredients = ['Dairy','Fish','Gluten','Peanuts','Sesame','Shellfish','Tree nuts'];
const metadata = [
  ['corn-chaat',true,['Peanuts'],'Bright and sharp: kokum cuts through smoky sweet corn. A good first bite for the table.'],
  ['prawn-koliwada',false,['Shellfish','Gluten'],'A Mumbai-style fried starter with a crisp spiced coating and a squeeze of lime.'],
  ['coal-pumpkin',true,['Sesame'],'The pumpkin spends time directly over coals, then meets coconut curry and curry leaf.'],
  ['ember-chicken',false,[],'Half a chicken, rubbed with fermented Kashmiri chilli and roasted over the embers. Meant to share.'],
  ['tandoor-seabass',false,['Fish'],'Market fish with a brush of kokum and coriander oil. Gentle smoke, bright acidity.'],
  ['saffron-cake',false,['Dairy','Gluten','Tree nuts'],'A light saffron sponge soaked in cardamom milk and finished with roasted pistachio.'],
  ['kokum-spritz',true,[],'A tart, bright house cordial tall with ginger and soda. Served alcohol-free.'],
  ['pineapple-soda',true,[],'Charred pineapple gives this alcohol-free soda a deep sweetness; black salt brings it back into balance.']
];
export const catalogue = dishes.map((dish,i)=>({...dish,id:metadata[i][0],vegan:metadata[i][1],ingredients:metadata[i][2],story:metadata[i][3]}));
export function filterCatalogue({course=courses[0],query='',vegetarian=false,vegan=false,exclude=[],saved=[],savedOnly=false}={}) {
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return catalogue.filter(dish=>{
    const search=[dish.name,dish.category,dish.description,dish.tag,...dish.ingredients].join(' ').toLowerCase();
    return (course===courses[0]||course===dish.category) && (!vegetarian||dish.veg) && (!vegan||dish.vegan) &&
      !exclude.some(ingredient=>dish.ingredients.includes(ingredient)) && (!savedOnly||saved.includes(dish.id)) && terms.every(term=>search.includes(term));
  });
}
export const tasting = {
  coast:{label:'Coast & coals',price:1290,dishes:['corn-chaat','ember-chicken','saffron-cake']},
  garden:{label:'Garden & embers',price:1090,dishes:['corn-chaat','coal-pumpkin','pineapple-soda']}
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
