// ДЕМО-РЕЖИМ: данные вымышлены, запросы не отправляются и не сохраняются.
const DEMO_SERVICES=[
  {id:"face",name:"Уход для лица",duration:60,price:3500},
  {id:"hair",name:"Стрижка и укладка",duration:90,price:4200},
  {id:"nails",name:"Маникюр с покрытием",duration:90,price:2800},
  {id:"brows",name:"Архитектура бровей",duration:45,price:1800},
  {id:"spa",name:"SPA-ритуал",duration:90,price:4900},
  {id:"makeup",name:"Вечерний макияж",duration:75,price:3900}
];
const DEMO_STAFF=[
  {id:"anna",name:"Анна",role:"Косметолог",services:["face","spa"]},
  {id:"maria",name:"Мария",role:"Стилист",services:["hair"]},
  {id:"elena",name:"Елена",role:"Nail-мастер",services:["nails"]},
  {id:"sofia",name:"София",role:"Brow-мастер и визажист",services:["brows","makeup"]}
];
const menuButton=document.querySelector(".menu-toggle");
const nav=document.querySelector(".nav");
menuButton?.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));menuButton.textContent=open?"×":"☰"});
nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");if(menuButton)menuButton.textContent="☰"}));
const form=document.querySelector("#bookingForm");
const serviceSelect=document.querySelector("#serviceSelect");
const staffSelect=document.querySelector("#staffSelect");
const dateField=document.querySelector("#bookingDate");
const timeSelect=document.querySelector("#bookingTime");
const status=form?.querySelector(".form-status");
function setStatus(message){if(status)status.textContent=message;}
function fill(select,placeholder,items){if(!select)return;select.replaceChildren(new Option(placeholder,""));items.forEach(item=>select.add(new Option(item.label,item.value)));}
function todayTula(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Moscow",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const v=Object.fromEntries(p.map(x=>[x.type,x.value]));return v.year+"-"+v.month+"-"+v.day;}
if(dateField){dateField.min=todayTula();dateField.value=todayTula();}
fill(serviceSelect,"Выберите услугу",DEMO_SERVICES.map(s=>({value:s.id,label:s.name+" · "+s.duration+" мин. · "+new Intl.NumberFormat("ru-RU").format(s.price)+" ₽"})));
if(serviceSelect)serviceSelect.disabled=false;
function updateStaff(){const service=serviceSelect?.value;const people=DEMO_STAFF.filter(p=>p.services.includes(service));fill(staffSelect,people.length?"Выберите мастера":"Сначала выберите услугу",people.map(p=>({value:p.id,label:p.name+" — "+p.role})));staffSelect.disabled=!people.length;fill(timeSelect,"Сначала выберите мастера",[]);timeSelect.disabled=true;}
function updateTimes(){const person=DEMO_STAFF.find(p=>p.id===staffSelect?.value);const slots=["10:00","11:30","13:00","15:00","16:30","18:00"];fill(timeSelect,person?"Выберите время":"Сначала выберите мастера",person?slots.map(t=>({value:t,label:t})):[]);timeSelect.disabled=!person;}
serviceSelect?.addEventListener("change",updateStaff);
staffSelect?.addEventListener("change",updateTimes);
const categoryService={ "Косметология":"face","Волосы":"hair","Ногтевой сервис":"nails","Брови и ресницы":"brows","Массаж и SPA":"spa","Макияж":"makeup" };
document.querySelectorAll("[data-service]").forEach(card=>card.addEventListener("click",()=>{
  const target=categoryService[card.dataset.service];
  document.querySelector("#booking")?.scrollIntoView({behavior:"smooth",block:"start"});
  if(target&&serviceSelect){serviceSelect.value=target;updateStaff();setStatus("Выбрано направление «"+card.dataset.service+"». Осталось выбрать мастера и время.");}
}));
form?.addEventListener("submit",event=>{event.preventDefault();if(!form.reportValidity())return;const service=DEMO_SERVICES.find(s=>s.id===serviceSelect.value);setStatus("✨ Демонстрация: сценарий записи пройден. Заявка не отправлена и персональные данные нигде не сохраняются.");const button=form.querySelector('button[type="submit"]');if(button){button.textContent="Демонстрация пройдена ✓";button.disabled=true;setTimeout(()=>{button.innerHTML='Проверить демо-сценарий <span>↗</span>';button.disabled=false;},2600);} });
