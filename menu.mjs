export const courses = ['All dishes', 'Small plates', 'From the fire', 'Dessert', 'Drinks'];
const dish=(id,name,category,price,description,tag,veg,vegan,ingredients,story,pair)=>{
 return {id,name,category,price,description,tag,veg,vegan,ingredients,story,pair};
};
export const dishes = [
  dish('corn-chaat','Charred Corn Chaat','Small plates',380,'Roasted corn, kokum, peanuts, green chilli and crisp sev.','Contains peanuts',true,true,['Peanuts'],'Bright and sharp: kokum cuts through smoky sweet corn. We keep some kernels whole for a juicy bite. A good first plate to pass across the table.','kokum-spritz'),
  dish('prawn-koliwada','Crisp Prawn Koliwada','Small plates',620,'Spiced prawns, fermented chilli and a squeeze of lime.','Contains shellfish',false,false,['Shellfish','Gluten'],'A Mumbai-style fried starter with a crisp spiced coating. Squeeze the lime at the table and eat while the coating is still crackling.','pineapple-soda'),
  dish('banana-cutlet','Raw Banana Cutlet','Small plates',420,'Green banana, mustard seed, black pepper and coriander chutney.','Contains mustard',true,true,['Mustard'],'Green banana gives the cutlet a firm centre while the pan crisps its edges. The coriander chutney brings a second kind of heat: bright and lingering.','guava-soda'),
  dish('tomato-toast','Smoked Tomato Toast','Small plates',460,'Grilled sourdough, tomato cooked over coals, whipped curd and basil.','Contains dairy and gluten',true,false,['Dairy','Gluten'],'Tomato juices soak into the grill-marked toast. A spoon of whipped curd cools the smoke without flattening the acidity.','kokum-spritz'),
  dish('coal-pumpkin','Coal-Roasted Pumpkin','From the fire',690,'Smoked pumpkin, coconut curry, black sesame and curry leaves.','House favourite',true,true,['Sesame'],'The pumpkin spends time directly over coals, then meets coconut curry and curry leaf. Its crisp outside is worth leaving on the fork.','lime-rice'),
  dish('ember-chicken','Ember Chicken','From the fire',890,'Half chicken, fermented Kashmiri chilli, lime and charred onion.','House favourite',false,false,[],'Half a chicken, rubbed with fermented Kashmiri chilli and roasted over the embers. Put the onion and lime in the middle and let everyone pull off a piece.','lime-rice'),
  dish('tandoor-seabass','Tandoor Seabass','From the fire',1080,'Market fish, smoked kokum, coconut and coriander oil.','Contains fish',false,false,['Fish'],'The fish wears a thin brush of kokum and coriander oil. Smoke stays in the background so the first bite still tastes like the sea.','tamarind-fizz'),
  dish('lime-rice','Coconut Lime Rice','From the fire',360,'Steamed rice finished on the hearth, grated coconut and fresh lime.','Good for sharing',true,true,[],'An understated rice dish for the juices left on the main plate. Lime and warm coconut make it equally useful beside fish or pumpkin.','coal-pumpkin'),
  dish('mushroom-skewers','Tamarind Mushroom Skewers','From the fire',740,'Oyster mushrooms, date-tamarind glaze and toasted sesame.','Contains sesame',true,true,['Sesame'],'The wide edges of the oyster mushrooms catch and darken over the fire. The tamarind glaze stays thin so the mushrooms stay springy rather than sticky.','guava-soda'),
  dish('saffron-cake','Saffron Milk Cake','Dessert',440,'Saffron sponge, cardamom cream and roasted pistachio.','Contains nuts',true,false,['Dairy','Gluten','Tree nuts'],'A light saffron sponge soaked in cardamom milk and finished with roasted pistachio. We leave the middle soft, so it can be shared straight from the small dish.','tamarind-fizz'),
  dish('coconut-jaggery','Coconut Jaggery Custard','Dessert',410,'Coconut milk set with agar, dark jaggery syrup and a little sea salt.','Cool finish',true,true,[],'This cool custard is quieter than the plates from the fire. Dark jaggery brings a deep sugar note; the salt is there to carry it, not to sweeten it further.','kokum-spritz'),
  dish('coal-pineapple','Coal-Grilled Pineapple','Dessert',390,'Warm pineapple, ginger syrup, lime and crisp puffed rice.','Warm fruit',true,true,[],'The heat brings the juice to the surface and a few charred corners give each bite a dry edge. Ginger syrup is brushed on once the fruit leaves the grate.','guava-soda'),
  dish('kokum-spritz','Kokum & Ginger Spritz','Drinks',350,'House kokum cordial, fresh ginger and sparkling water.','Alcohol-free',true,true,[],'A tart, bright house cordial tall with ginger and soda. It holds up against chilli without tasting like a substitute for something stronger.','corn-chaat'),
  dish('pineapple-soda','Smoked Pineapple Soda','Drinks',380,'Charred pineapple, black salt, lime and soda.','Alcohol-free',true,true,[],'Charred pineapple gives this alcohol-free soda a deep sweetness. Black salt and plenty of ice keep the finish clean.','prawn-koliwada'),
  dish('guava-soda','Pink Guava & Chilli Soda','Drinks',360,'Pink guava, lime, Kashmiri chilli and sparkling water.','Alcohol-free',true,true,[],'A little chilli arrives after the guava, not before it. Lime makes the drink useful alongside sweet glazes and crisp snacks.','banana-cutlet'),
  dish('tamarind-fizz','Tamarind & Date Fizz','Drinks',370,'Tamarind water, date syrup, ginger and soda.','Alcohol-free',true,true,[],'Tamarind and date make a darker, rounder drink than our other sodas. We serve it cold and let the ginger come through as the ice melts.','tandoor-seabass')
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
