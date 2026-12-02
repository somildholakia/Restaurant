import { courses,dishes,rupees,clock,addDays,getSlots,showSlot,upcoming } from './menu.mjs';

const $ = s => document.querySelector(s);
const make = (tag, text, cls) => {
  const node = document.createElement(tag);
  if(text) node.textContent=text;
  if(cls) node.className=cls;
  return node;
};
const courseButtons = [], veg = $('#veg');
let selected=courses[0];
for (const course of courses) {
  const button=make('button',course,'filter');
  button.type='button';
  button.addEventListener('click',()=>{selected=course; renderMenu();});
  courseButtons.push(button);
  $('#courses').append(button);
}
function renderMenu() {
  for(const button of courseButtons) button.setAttribute('aria-pressed',String(button.textContent===selected));
  const result=dishes.filter(item=>(selected===courses[0]||selected===item.category)&&(!veg.checked||item.veg));
  $('#menu-list').replaceChildren(...result.map(item=>{
    const card=make('article',null,'dish');
    card.append(make('h3',item.name),make('span',rupees.format(item.price),'price'),make('p',item.description));
    const tags=make('div',null,'tags');
    if(item.veg) tags.append(make('span','Vegetarian','tag'));
    tags.append(make('span',item.tag,'tag'));
    card.append(tags);
    return card;
  }));
  $('#menu-count').textContent=result.length===0?'No dishes match these filters. Try another course.':`${result.length} ${result.length===1?'dish':'dishes'} shown`;
}
veg.addEventListener('change',renderMenu);
renderMenu();

const toggle=$('.nav-toggle'), nav=$('#nav');
function mobileNav(open) {nav.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>mobileNav(toggle.getAttribute('aria-expanded')!=='true'));
nav.addEventListener('click',e=>{if(e.target.closest('a')) mobileNav(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){mobileNav(false);toggle.focus();}});

const dialog=$('#booking'), form=$('#booking-form'), confirm=$('#confirmation'), date=$('#date'), guests=$('#guests'), slot=$('#slot'), status=$('#booking-status'), submit=$('button[type=submit]');
let opener;
const quickDates=$('#quick-dates');
const shortDay=new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'});
function renderQuickDates(now){
  const dates=upcoming(Number(guests.value),now), current=[...quickDates.children].map(button=>button.dataset.date);
  if(dates.join()!==current.join()) quickDates.replaceChildren(...dates.map(value=>{
    const button=make('button',shortDay.format(new Date(value+'T12:00:00Z')),'quick-date');
    button.type='button';button.dataset.date=value;
    button.addEventListener('click',()=>{date.value=value;refreshSlots();});
    return button;
  }));
  for(const button of quickDates.children) button.setAttribute('aria-pressed',String(button.dataset.date===date.value));
}
function refreshSlots() {
  const now=clock(), old=slot.value;
  date.min=now.date;
  date.max=addDays(now.date,30);
  const options=getSlots(date.value,Number(guests.value),now);
  renderQuickDates(now);
  slot.replaceChildren();
  const prompt=new Option(options.length?'Choose a time':'No times available','');
  prompt.disabled=true;prompt.selected=true;
  slot.append(prompt,...options.map(time=>new Option(showSlot(time),String(time))));
  if(options.map(String).includes(old)) slot.value=old;
  slot.disabled=options.length===0;
  submit.disabled=options.length===0;
  if(!date.value) status.textContent='Choose a date to see sample availability.';
  else if(date.value<date.min||date.value>date.max) status.textContent='Choose a date within the next 30 days.';
  else status.textContent=options.length?`${options.length} sample times available · India Standard Time`:'No sample service available on this date. Try another day.';
}
function showForm(){confirm.hidden=true;form.hidden=false;refreshSlots();}
document.querySelectorAll('.book').forEach(button=>button.addEventListener('click',()=>{
  opener=button;showForm();dialog.showModal();date.focus();
}));
date.addEventListener('change',refreshSlots);
guests.addEventListener('change',refreshSlots);
form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!getSlots(date.value,Number(guests.value)).includes(Number(slot.value))) {
    refreshSlots();
    status.textContent='That sample time is no longer available. Choose another one.';
    return;
  }
  const day=new Intl.DateTimeFormat('en-IN',{dateStyle:'full',timeZone:'Asia/Kolkata'}).format(new Date(date.value+'T12:00:00Z'));
  $('#summary').textContent=`${guests.value} ${guests.value==='1'?'guest':'guests'} · ${day} · ${showSlot(Number(slot.value))} IST. No real booking was made.`;
  form.hidden=true;confirm.hidden=false;$('#done').focus();
});
$('#edit').addEventListener('click',()=>{showForm();date.focus();});
function close(){dialog.close();}
$('.close').addEventListener('click',close);
$('#done').addEventListener('click',close);
dialog.addEventListener('close',()=>opener?.focus());
