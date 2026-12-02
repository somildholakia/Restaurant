export const courses = ['All dishes', 'Small plates', 'From the fire', 'Dessert', 'Drinks'];
export const dishes = [
  {name:'Charred Corn Chaat',category:'Small plates',price:380,description:'Roasted corn, kokum, peanuts, green chilli and crisp sev.',veg:true,tag:'Contains peanuts'},
  {name:'Crisp Prawn Koliwada',category:'Small plates',price:620,description:'Spiced prawns, fermented chilli and a squeeze of lime.',veg:false,tag:'Contains shellfish'},
  {name:'Coal-Roasted Pumpkin',category:'From the fire',price:690,description:'Smoked pumpkin, coconut curry, black sesame and curry leaves.',veg:true,tag:'House favourite'},
  {name:'Ember Chicken',category:'From the fire',price:890,description:'Half chicken, fermented Kashmiri chilli, lime and charred onion.',veg:false,tag:'House favourite'},
  {name:'Tandoor Seabass',category:'From the fire',price:1080,description:'Market fish, smoked kokum, coconut and coriander oil.',veg:false,tag:'Contains fish'},
  {name:'Saffron Milk Cake',category:'Dessert',price:440,description:'Saffron sponge, cardamom cream and roasted pistachio.',veg:true,tag:'Contains nuts'},
  {name:'Kokum & Ginger Spritz',category:'Drinks',price:350,description:'House kokum cordial, fresh ginger and sparkling water.',veg:true,tag:'Alcohol-free'},
  {name:'Smoked Pineapple Soda',category:'Drinks',price:380,description:'Charred pineapple, black salt, lime and soda.',veg:true,tag:'Alcohol-free'}
];
export const rupees = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0});
export const clock = (date=new Date()) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(({type,value})=>[type,value]));
  return {date:[parts.year,parts.month,parts.day].join('-'),minutes:Number(parts.hour)*60+Number(parts.minute)};
};
export function addDays(date,days) {
  const target = new Date(date+'T12:00:00Z');
  target.setUTCDate(target.getUTCDate()+days);
  return target.toISOString().slice(0,10);
}
export function getSlots(date,guests,now=clock()) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<now.date||date>addDays(now.date,30)||!Number.isInteger(guests)||guests<1||guests>6) return [];
  const parsed = new Date(date+'T12:00:00Z');
  if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date) return [];
  const day = parsed.getUTCDay();
  if(!Number.isFinite(day)||day===1) return [];
  return [18*60,18*60+30,19*60,19*60+30,20*60,20*60+30,21*60,21*60+30].filter(minutes =>
    (day===0||day>=5||minutes<=20*60+30) && (guests<5||minutes%60===0) && (date!==now.date||minutes>=now.minutes+30)
  );
}
export function showSlot(minutes) {return `${Math.floor(minutes/60)-12}:${String(minutes%60).padStart(2,'0')} PM`;}

export function upcoming(guests,now=clock()) {
  return Array.from({length:7},(_,offset)=>addDays(now.date,offset)).filter(date=>getSlots(date,guests,now).length).slice(0,3);
}
