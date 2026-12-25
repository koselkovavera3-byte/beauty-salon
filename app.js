const SUPABASE_URL="https://dfzigsyrxaufprvrlqiy.supabase.co";
const SUPABASE_KEY="sb_publishable_WCXaWca9pdG63mhbWm65CA_D9zsgcdX";
const BOOKING_API=SUPABASE_URL+"/functions/v1/salon-booking";
const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
menuButton?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));menuButton.textContent=open?'×':'☰'});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');if(menuButton)menuButton.textContent='☰'}));

const form=document.querySelector('#bookingForm');
const serviceSelect=document.querySelector('#serviceSelect');
const staffSelect=document.querySelector('#staffSelect');
const dateField=document.querySelector('#bookingDate');
const timeSelect=document.querySelector('#bookingTime');
const phoneField=document.querySelector('#bookingPhone');
const status=form?.querySelector('.form-status');
let availableStaff=[];
let loadingSlots=false;
let availabilityRequestId=0;

function setStatus(message){if(status)status.textContent=message;}
function resetOptions(select,placeholder){if(!select)return;select.innerHTML='';const option=document.createElement('option');option.value='';option.textContent=placeholder;select.append(option);}
function todayTula(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const v=Object.fromEntries(parts.map(p=>[p.type,p.value]));return v.year+'-'+v.month+'-'+v.day;}
if(dateField){dateField.min=todayTula();dateField.value=todayTula();}
async function loadServiceCatalog(){
  resetOptions(serviceSelect,'Загрузка услуг…');
  serviceSelect.disabled=true;
  try{
    const response=await fetch(BOOKING_API+'?catalog=1',{headers:{apikey:SUPABASE_KEY}});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'CATALOG_LOOKUP_FAILED');
    resetOptions(serviceSelect,data.services?.length?'Выберите услугу':'Каталог пока не заполнен');
    for(const service of data.services||[]){
      const option=document.createElement('option');
      option.value=service.id;
      const duration=service.duration_minutes+' мин.';
      const price=service.price===null?'':' · '+new Intl.NumberFormat('ru-RU').format(Number(service.price))+' ₽';
      option.textContent=service.name+' · '+duration+price;
      serviceSelect.append(option);
    }
    serviceSelect.disabled=!(data.services?.length);
    if(!data.services?.length)setStatus('Салон ещё не добавил услуги. После заполнения каталога здесь появится онлайн-запись.');
  }catch(error){
    resetOptions(serviceSelect,'Не удалось загрузить каталог');
    setStatus('Не удалось загрузить услуги. Попробуйте обновить страницу.');
  }
}
async function loadAvailability(){
  const requestId=++availabilityRequestId;
  resetOptions(staffSelect,'Загрузка мастеров…');resetOptions(timeSelect,'Сначала выберите мастера');
  staffSelect.disabled=true;timeSelect.disabled=true;
  const service=serviceSelect?.value;const date=dateField?.value;
  if(!service||!date){resetOptions(staffSelect,'Выберите услугу и дату');resetOptions(timeSelect,'Сначала выберите мастера');return;}
  loadingSlots=true;setStatus('Проверяем свободное время…');
  try{
    const url=new URL(BOOKING_API);url.searchParams.set('service_id',service);url.searchParams.set('date',date);
    const response=await fetch(url,{headers:{apikey:SUPABASE_KEY}});
    const data=await response.json();
    if(requestId!==availabilityRequestId)return;
    if(!response.ok)throw new Error(data.error||'Не удалось загрузить расписание');
    availableStaff=(data.staff||[]).filter(s=>s.slots?.length);
    resetOptions(staffSelect,availableStaff.length?'Выберите мастера':'На эту дату нет свободных окон');
    for(const person of availableStaff){const option=document.createElement('option');option.value=person.staff_id;option.textContent=person.staff_name+(person.role?' — '+person.role:'');staffSelect.append(option);}
    staffSelect.disabled=!availableStaff.length;
    resetOptions(timeSelect,'Сначала выберите мастера');
    setStatus(availableStaff.length?'Выберите мастера и свободное время.':'Свободных окон на выбранную дату нет. Попробуйте другую дату.');
  }catch(error){if(requestId===availabilityRequestId){availableStaff=[];resetOptions(staffSelect,'Не удалось загрузить мастеров');resetOptions(timeSelect,'Время пока недоступно');setStatus('Не удалось получить расписание. Попробуйте ещё раз чуть позже.');}}
  finally{if(requestId===availabilityRequestId)loadingSlots=false;}
}
serviceSelect?.addEventListener('change',loadAvailability);
dateField?.addEventListener('change',loadAvailability);
staffSelect?.addEventListener('change',()=>{
  const person=availableStaff.find(s=>s.staff_id===staffSelect.value);
  resetOptions(timeSelect,person?.slots?.length?'Выберите время':'Нет свободного времени');
  for(const slot of person?.slots||[]){const option=document.createElement('option');option.value=slot.starts_at;option.textContent=slot.label;timeSelect.append(option);}
  timeSelect.disabled=!(person?.slots?.length);
});
document.querySelectorAll('[data-service]').forEach(card=>card.addEventListener('click',()=>{
  document.querySelector('#booking')?.scrollIntoView({behavior:'smooth',block:'start'});
  if(serviceSelect){
    setStatus('Вы выбрали направление «'+card.dataset.service+'». Теперь выберите конкретную услугу из актуального прайса.');
    serviceSelect.focus({preventScroll:true});
  }
}));
phoneField?.addEventListener('input',()=>phoneField.setCustomValidity(''));

form?.addEventListener('submit',async e=>{
  e.preventDefault();
  if(loadingSlots)return;
  const data=new FormData(form);
  const name=String(data.get('name')||'').trim();
  const phone=String(data.get('phone')||'').trim();
  const consent=data.get('consent')==='on';
  if(!consent){setStatus('Для отправки заявки необходимо согласие на обработку персональных данных.');return;}
  const digits=phone.replace(/\D/g,'');
  if(digits.length<10){phoneField?.setCustomValidity('Введите корректный номер телефона.');phoneField?.reportValidity();return;}
  if(!staffSelect?.value||!timeSelect?.value){setStatus('Сначала выберите мастера и доступное время.');return;}
  const submit=form.querySelector('button[type="submit"]');if(submit){submit.disabled=true;submit.textContent='Отправляем заявку…';}
  setStatus('Отправляем заявку на подтверждение…');
  try{
    const response=await fetch(BOOKING_API,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_KEY},body:JSON.stringify({
      service_id:String(data.get('service')),staff_id:String(data.get('staff')),customer_name:name,customer_phone:phone,consent,
      starts_at:String(data.get('time')),customer_comment:String(data.get('message')||'').trim()||null
    })});
    const result=await response.json();
    if(!response.ok){if(result.error==='SLOT_ALREADY_TAKEN'||result.error==='STAFF_NOT_AVAILABLE'){setStatus('Это время уже заняли. Обновляем свободные окна…');await loadAvailability();return;}throw new Error(result.error||'BOOKING_REQUEST_FAILED');}
    setStatus('Заявка принята! Номер: '+result.booking_id+'. Администратор свяжется с вами для подтверждения визита.');
    form.reset();dateField.value=todayTula();await loadServiceCatalog();
  }catch(error){setStatus('Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.');}
  finally{if(submit){submit.disabled=false;submit.innerHTML='Отправить заявку <span>↗</span>';}}
});
loadServiceCatalog();