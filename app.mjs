import {courses,rupees,clock,addDays,getSlots,showSlot,upcoming} from './menu.mjs';
import {catalogue,ingredients,filterCatalogue,tasting,tastingTotal,calendarWeek,validBooking,calendarEvent,planLines,normalizePlan,serviceStatus,dishFromUrl,notebook} from './enhancements.mjs';

const $=s=>document.querySelector(s);
const make=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
};
const button=(text,cls,action)=>{
  const node=make('button',text,cls);
  node.type='button';node.addEventListener('click',action);
  return node;
};
const store={
  read(key,fallback){try{return JSON.parse(localStorage.getItem('se-demo-'+key))??fallback}catch{return fallback}},
  write(key,data){try{localStorage.setItem('se-demo-'+key,JSON.stringify(data));return true}catch{return false}}
};
const courseButtons=[];
const veg=$('#veg'),vegan=$('#vegan'),search=$('#menu-search'),savedToggle=$('#saved-only'),filters=$('#ingredients'),list=$('#menu-list'),menuSort=$('#menu-sort');
let selected=courses[0],savedOnly=false,lastMenu='';
const storedSaved=store.read('saved',[]);
let saved=Array.isArray(storedSaved)?storedSaved.filter(id=>catalogue.some(d=>d.id===id)):[];
for(const course of courses){
  const el=button(course,'filter',()=>{selected=course;renderMenu()});
  el.dataset.course=course;el.setAttribute('aria-label',course);
  const count=make('span',null,'course-count');count.setAttribute('aria-hidden','true');el.append(count);
  courseButtons.push(el);$('#courses').append(el);
}
for(const ingredient of ingredients){
  const label=make('label',null,'veg'),input=make('input');
  input.type='checkbox';input.value=ingredient;input.addEventListener('change',renderMenu);
  label.append(input,document.createTextNode(' '+ingredient));filters.append(label);
}
function activeFilters(){
  return {course:selected,query:search.value,vegetarian:veg.checked,vegan:vegan.checked,exclude:[...filters.querySelectorAll('input:checked')].map(el=>el.value),saved,savedOnly,sort:menuSort.value};
}
function syncSaved(dish,el,full=false){
  const has=saved.includes(dish.id);
  el.setAttribute('aria-pressed',String(has));
  if(full)el.textContent=has?'Remove saved dish':'Save dish';
  else {
    el.setAttribute('aria-label','Save '+dish.name);
    el.textContent=has?'♥':'♡';
  }
}
function toggleSaved(dish,el,full){
  saved=saved.includes(dish.id)?saved.filter(id=>id!==dish.id):[...saved,dish.id];
  store.write('saved',saved);
  syncSaved(dish,el,full);
  if(savedOnly){
    if(list.contains(el))savedToggle.focus();
    renderMenu();
  }else{
    const card=list.querySelector('[data-id="'+dish.id+'"]');
    if(card)syncSaved(dish,card.querySelector('.save-dish'));
    $('#saved-count').textContent=saved.length;
  }
}
const dishDialog=$('#dish-dialog'),dishSave=$('#dish-save');
let currentDish=null,dishOpener=null;
dishSave.addEventListener('click',()=>{if(currentDish)toggleSaved(currentDish,dishSave,true)});
dishDialog.querySelector('.close').addEventListener('click',()=>dishDialog.close());
dishDialog.addEventListener('close',()=>{if(dishOpener?.isConnected)dishOpener.focus();else search.focus()});
function openDish(dish,el){
  currentDish=dish;if(!dishDialog.open)dishOpener=el;
  $('#dish-course').textContent=dish.category.toUpperCase()+' · '+rupees.format(dish.price);
  $('#dish-title').textContent=dish.name;
  $('#dish-story').textContent=dish.story;
  const pairing=catalogue.find(item=>item.id===dish.pair);
  const pairingBox=$('#dish-pairing');pairingBox.hidden=!pairing;
  if(pairing)pairingBox.replaceChildren(make('p','Try alongside this dish:'),button(pairing.name,'text-link',()=>openDish(pairing,null)));
  $('#dish-ingredients').textContent='Listed ingredients of note: '+(dish.ingredients.join(', ')||'none marked')+'. Sample information only; not an allergy assurance.';
  const url=new URL(location.href);url.search='';url.searchParams.set('dish',dish.id);url.hash='menu';
  $('#dish-link').value=url.toString();$('#share-status').textContent='';dishDialog.querySelector('details').open=false;
  $('#dish-plan-status').textContent='';$('#plan-add').disabled=(plan[dish.id]??0)>=12;
  syncSaved(dish,dishSave,true);if(!dishDialog.open)dishDialog.showModal();else{dishDialog.scrollTop=0;$('#dish-title').focus()}

}
function renderMenu(){
  const state=activeFilters(),result=filterCatalogue(state);
  const allMatches=filterCatalogue({...state,course:courses[0],sort:'kitchen'});
  for(const el of courseButtons){
   const course=el.dataset.course;
   el.setAttribute('aria-pressed',String(course===selected));
   el.querySelector('.course-count').textContent=course===courses[0]?allMatches.length:allMatches.filter(dish=>dish.category===course).length;
  }
  savedToggle.setAttribute('aria-pressed',String(savedOnly));$('#saved-count').textContent=saved.length;
  $('#clear-filters').hidden=!state.query&&!state.vegetarian&&!state.vegan&&!state.exclude.length&&!savedOnly&&state.sort==='kitchen'&&selected===courses[0];
  const signature=result.map(item=>item.id+(saved.includes(item.id)?'+':'')).join(':');
  if(signature!==lastMenu){lastMenu=signature;list.replaceChildren(...result.map(dish=>{
    const card=make('article',null,'dish');card.dataset.id=dish.id;
    const heading=make('h3'),actions=make('div',null,'dish-actions');
    const detail=button(dish.name,'dish-title',()=>openDish(dish,detail));
    heading.append(detail);
    const save=button('','save-dish',()=>toggleSaved(dish,save,false));
    syncSaved(dish,save);
    actions.append(make('span',rupees.format(dish.price),'price'),save);
    card.append(heading,actions,make('p',dish.description));
    const tags=make('div',null,'tags');
    if(dish.veg)tags.append(make('span',dish.vegan?'Vegan':'Vegetarian','tag'));
    tags.append(make('span',dish.tag,'tag'));
    card.append(tags);return card;
  }));}
  $('#jump-dishes').disabled=!result.length;$('#download-menu').disabled=!result.length;
  $('#menu-count').textContent=result.length===0?(savedOnly&&saved.length===0?'No saved dishes yet. Save one with its heart button.':'No dishes match these filters. Try a reset.'):`${result.length} ${result.length===1?'dish':'dishes'} shown`;
}
veg.addEventListener('change',()=>{if(!veg.checked&&vegan.checked)vegan.checked=false;renderMenu()});
vegan.addEventListener('change',()=>{if(vegan.checked)veg.checked=true;renderMenu()});
search.addEventListener('input',renderMenu);
menuSort.addEventListener('change',renderMenu);
savedToggle.addEventListener('click',()=>{savedOnly=!savedOnly;renderMenu()});
$('#clear-filters').addEventListener('click',()=>{
  selected=courses[0];savedOnly=false;search.value='';menuSort.value='kitchen';veg.checked=false;vegan.checked=false;
  for(const input of filters.querySelectorAll('input'))input.checked=false;
  renderMenu();search.focus();
});
renderMenu();

function updateTasting(){
  const key=$('#tasting-choice').value,count=Number($('#tasting-guests').value),option=tasting[key];
  $('#tasting-dishes').replaceChildren(...option.dishes.map(id=>make('li',catalogue.find(d=>d.id===id).name)));
  $('#tasting-note').textContent=key==='seasonal'?'The seafood example starts with crisp prawns, follows with seabass and rice, then cools down with coconut custard. Includes shellfish, fish and gluten.':key==='garden'?'A plant-based sample built around corn, pumpkin and pineapple. Includes peanuts and sesame.':'A mixed table of crisp corn, chicken and milk cake. Includes peanuts, dairy, gluten and tree nuts.';
  $('#tasting-total').textContent=`${rupees.format(option.price)} each · ${rupees.format(tastingTotal(key,count))} for ${count} guests (sample total)`;
}
$('#tasting-choice').addEventListener('change',updateTasting);
$('#tasting-guests').addEventListener('change',updateTasting);
updateTasting();
$('#notebook-cards').replaceChildren(...notebook.map(entry=>{
 const dish=catalogue.find(item=>item.id===entry.id);
 const node=make('article',null,'notebook-card');
 const view=button('Read about '+dish.name,'text-link',()=>openDish(dish,view));
 node.append(make('h3',entry.heading),make('p',entry.copy),view);
 return node;
}));

const toggle=$('.nav-toggle'),nav=$('#nav');
function mobileNav(open){nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open))}
toggle.addEventListener('click',()=>mobileNav(toggle.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a'))mobileNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){mobileNav(false);toggle.focus()}});

const dialog=$('#booking'),form=$('#booking-form'),confirmed=$('#confirmation'),review=$('#review');
const date=$('#date'),guests=$('#guests'),slot=$('#slot'),status=$('#booking-status'),submit=form.querySelector('button[type=submit]');
const quickDates=$('#quick-dates'),calendar=$('#calendar-dates'),serviceCalendar=$('#service-calendar');
let opener,week=0,pending=null,editing=false;
let reservation=store.read('reservation',null);
if(!validBooking(reservation))reservation=null;
const shortDay=new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
let plan=normalizePlan(store.read('table-plan',{}));
function renderPlan(){
  const lines=planLines(plan),list=$('#plan-lines');
  list.replaceChildren(...lines.map(line=>{
    const row=make('li'),stepper=make('div',null,'plan-stepper');
    row.dataset.id=line.id;
    const minus=button('−','filter',()=>changePlan(line.id,-1,'decrease'));
    minus.dataset.step='decrease';minus.setAttribute('aria-label','Decrease '+line.name);
    const plus=button('+','filter',()=>changePlan(line.id,1,'increase'));
    plus.dataset.step='increase';plus.setAttribute('aria-label','Increase '+line.name);plus.disabled=line.quantity>=12;
    const counter=make('output',String(line.quantity));counter.setAttribute('aria-label','Servings of '+line.name);
    stepper.append(minus,counter,plus);
    row.append(make('span',line.name+' · '+rupees.format(line.subtotal)),stepper);return row;
  }));
  $('#plan-empty').hidden=Boolean(lines.length);$('#save-plan').disabled=!lines.length;
  $('#plan-total').textContent=lines.length?'Sample total · '+rupees.format(lines.reduce((n,line)=>n+line.subtotal,0)):'';
}
function changePlan(id,delta,focusStep){
  const quantity=Math.max(0,Math.min(12,(plan[id]??0)+delta));
  if(quantity)plan[id]=quantity;else delete plan[id];store.write('table-plan',plan);renderPlan();
  if(!focusStep)return;
  const row=[...$('#plan-lines').children].find(node=>node.dataset.id===id);
  (row?.querySelector('[data-step="'+focusStep+'"]:not(:disabled)')??row?.querySelector('button:not(:disabled)')??$('#plan a')).focus();
}
function downloadBlob(data,type,name){
  const url=URL.createObjectURL(new Blob([data],{type}));const link=make('a');
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
$('#plan-add').addEventListener('click',()=>{
 if(!currentDish)return;changePlan(currentDish.id,1);const quantity=plan[currentDish.id];
 $('#dish-plan-status').textContent=quantity+' '+(quantity===1?'serving':'servings')+' in your table plan.';$('#plan-add').disabled=quantity>=12;
 if(quantity>=12)dishSave.focus();
});
$('#jump-dishes').addEventListener('click',()=>{list.querySelector('.dish-title')?.focus()});
$('#download-menu').addEventListener('click',()=>{
 const matches=filterCatalogue(activeFilters());if(!matches.length)return;
 const text=['Saffron & Ember · sample menu',...matches.map(item=>item.category+' / '+item.name+' — '+rupees.format(item.price)+'\n'+item.description),'','Sample listed dishes only. This is not an order or an allergy assurance.',''].join('\n');
 downloadBlob(text,'text/plain;charset=utf-8','saffron-ember-menu.txt');
});
$('#save-plan').addEventListener('click',()=>{
 const lines=planLines(plan);if(!lines.length)return;
 const text=['Saffron & Ember · sample table plan',...lines.map(line=>line.quantity+' × '+line.name+' — '+rupees.format(line.subtotal)),'Sample total: '+rupees.format(lines.reduce((n,line)=>n+line.subtotal,0)),'This is not an order, reservation, or payment.',''].join('\n');
 downloadBlob(text,'text/plain;charset=utf-8','saffron-ember-table-plan.txt');
});
$('#copy-dish-link').addEventListener('click',async()=>{
 const field=$('#dish-link'),status=$('#share-status');
 try{await navigator.clipboard.writeText(field.value);status.textContent='Dish link copied.'}
 catch{field.focus();field.select();status.textContent='Link selected. Use your device’s copy command.'}
});
renderPlan();
const linkedDish=dishFromUrl(location.href);
if(linkedDish)openDish(linkedDish,list.querySelector('[data-id="'+linkedDish.id+'"] .dish-title'));
const dateLabel=new Intl.DateTimeFormat('en-IN',{dateStyle:'full',timeZone:'Asia/Kolkata'});
const asDate=value=>new Date(value+'T12:00:00Z');
const serviceTime=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
function updateService(){
  const now=clock(),value=serviceStatus(now);
  const timing=value.open?'Within sample service hours · until '+showSlot(value.closing):'Next sample service · '+(value.date===now.date?'today':dateLabel.format(asDate(value.date)))+' at 6:00 PM';
  if($('#service-status').textContent!==timing)$('#service-status').textContent=timing;
  $('#service-clock').textContent='Mumbai local time: '+serviceTime.format(new Date())+' IST. This is a fictional venue.';
}
updateService();setInterval(updateService,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateService()});
const bookingDescription=r=>`${r.guests} ${r.guests===1?'guest':'guests'} · ${dateLabel.format(asDate(r.date))} · ${showSlot(r.minutes)} IST`;
function refreshDateButtons(now){
  const dates=upcoming(Number(guests.value),now);
  if(dates.join()!==[...quickDates.children].map(el=>el.dataset.date).join()){
    quickDates.replaceChildren(...dates.map(value=>{
      const el=button(shortDay.format(asDate(value)),'quick-date',()=>{date.value=value;const valueWeek=Array.from({length:5},(_,i)=>i).find(i=>calendarWeek(i,Number(guests.value),now).some(day=>day.date===value));week=valueWeek??0;refreshSlots()});
      el.dataset.date=value;return el;
    }));
  }
  for(const el of quickDates.children)el.setAttribute('aria-pressed',String(el.dataset.date===date.value));
  const days=calendarWeek(week,Number(guests.value),now);
  const signature=days.map(day=>day.date+':'+day.count).join(',');
  if(calendar.dataset.signature!==signature){
    calendar.dataset.signature=signature;
    calendar.replaceChildren(...days.map(day=>{
      const el=button('','calendar-date',()=>{date.value=day.date;refreshSlots()});
      el.dataset.date=day.date;
      el.append(make('strong',shortDay.format(asDate(day.date))),make('span',day.count?' '+day.count+' times':' Closed / full'));
      el.disabled=!day.count;return el;
    }));
  }
  for(const el of calendar.children)el.setAttribute('aria-pressed',String(el.dataset.date===date.value));
  $('#week-prev').disabled=week===0;$('#week-next').disabled=week===4;
  $('#week-label').textContent='Week '+(week+1)+' of 5';
}
function refreshSlots(preferred=slot.value){
  const now=clock();
  date.min=now.date;date.max=addDays(now.date,30);
  const options=getSlots(date.value,Number(guests.value),now);
  refreshDateButtons(now);
  slot.replaceChildren();
  const prompt=new Option(options.length?'Choose a time':'No times available','');
  prompt.disabled=true;prompt.selected=true;slot.append(prompt,...options.map(time=>new Option(showSlot(time),String(time))));
  if(options.map(String).includes(preferred))slot.value=preferred;
  slot.disabled=!options.length;submit.disabled=!options.length;
  if(!date.value)status.textContent='Choose a date to see sample availability.';
  else if(date.value<date.min||date.value>date.max)status.textContent='Choose a date within the next 30 days.';
  else status.textContent=options.length?`${options.length} sample times available · India Standard Time`:'No sample service available on this date. Try another day.';
}
function step(name){
  form.hidden=name!=='form';review.hidden=name!=='review';confirmed.hidden=name!=='confirmed';
}
function startBooking(trigger,record=null){
  opener=trigger;editing=Boolean(record);pending=null;week=0;
  date.value=record?.date??'';guests.value=record?.guests?.toString()??'2';
  serviceCalendar.open=false;
  step('form');refreshSlots(record?.minutes?.toString()??'');dialog.showModal();date.focus();
}
document.querySelectorAll('.book').forEach(el=>el.addEventListener('click',()=>startBooking(el)));
for(const el of [date,guests])el.addEventListener('change',()=>refreshSlots());
$('#week-prev').addEventListener('click',()=>{if(week>0){week--;refreshSlots();if(!week)$('#week-next').focus()}});
$('#week-next').addEventListener('click',()=>{if(week<4){week++;refreshSlots();if(week===4)$('#week-prev').focus()}});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const data={date:date.value,guests:Number(guests.value),minutes:Number(slot.value)};
  if(!getSlots(data.date,data.guests).includes(data.minutes)){refreshSlots();return;}
  pending=data;
  $('#review-summary').textContent=bookingDescription(data)+'. This is a fictional booking; only one sample is kept in this browser.';
  step('review');$('#confirm-booking').focus();
});
$('#back-to-edit').addEventListener('click',()=>{step('form');refreshSlots();date.focus()});
$('#confirm-booking').addEventListener('click',()=>{
  if(!pending||!getSlots(pending.date,pending.guests).includes(pending.minutes)){
    step('form');refreshSlots();status.textContent='That time is no longer available. Pick another sample time.';date.focus();return;
  }
  const id=editing&&reservation?reservation.id:'SE-'+Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
  reservation={id,...pending};
  const savedInBrowser=store.write('reservation',reservation);
  $('#summary').textContent=`${bookingDescription(reservation)} · ${id}. ${savedInBrowser?'Saved only in this browser.':'Available in this tab only.'} No real booking was made.`;
  step('confirmed');$('#done').focus();
});
function download(){
  const data=calendarEvent(reservation);if(!data)return;
  downloadBlob(data,'text/calendar;charset=utf-8',reservation.id+'.ics');
}
$('#export').addEventListener('click',download);
$('#done').addEventListener('click',()=>dialog.close());
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>opener?.focus());
const manage=$('#manage'),manageOpen=$('#manage-open');
let transfer=false;
function paintManager(message=''){
  $('#cancel-panel').open=false;
  $('#management-actions').hidden=!reservation;
  $('#managed-summary').textContent=message||(reservation?bookingDescription(reservation)+' · '+reservation.id+'. No real reservation was made.':'No sample reservation is saved in this browser.');
}
manageOpen.addEventListener('click',()=>{paintManager();manage.showModal()});
manage.querySelector('.close').addEventListener('click',()=>manage.close());
manage.addEventListener('close',()=>{if(!transfer&&!dialog.open)manageOpen.focus();transfer=false});
$('#manage-edit').addEventListener('click',()=>{if(!reservation)return;transfer=true;manage.close();startBooking(manageOpen,reservation)});
$('#manage-export').addEventListener('click',download);
$('#manage-cancel').addEventListener('click',()=>{
  reservation=null;store.write('reservation',null);paintManager('Sample reservation removed. No live booking was affected.');manage.querySelector('.close').focus();
});
