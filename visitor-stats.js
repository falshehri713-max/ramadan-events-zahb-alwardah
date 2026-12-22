(function(){
'use strict';
const home=document.getElementById('home'),dash=document.getElementById('dashboard');
if(!home||!dash)return;
const url=SUPABASE_URL+'/rest/v1/platform_visitor_events';
const publicHeaders={apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json',Prefer:'return=minimal'};
let browserId,visitId,opened=false,pending=false,lastSeen=0;
const uuid=()=>crypto.randomUUID();
try{browserId=localStorage.getItem('zahb-visitor-id');if(!/^[0-9a-f-]{36}$/i.test(browserId||'')){browserId=uuid();localStorage.setItem('zahb-visitor-id',browserId);}}catch(_){browserId=uuid();}
visitId=uuid();
async function record(kind,name=null){
 const r=await fetch(url,{method:'POST',headers:publicHeaders,body:JSON.stringify({browser_id:browserId,visit_id:visitId,event_kind:kind,visitor_name:name}),keepalive:true});
 if(!r.ok&&!(kind==='open'&&r.status===409))throw Error('تعذر تسجيل الزيارة');
}
async function pulse(){
 if(document.hidden||pending||Date.now()-lastSeen<110000)return;
 pending=true;
 try{if(!opened){await record('open');opened=true;}else{await record('heartbeat');}lastSeen=Date.now();}catch(_){}finally{pending=false;}
}
const nameCard=document.createElement('div');nameCard.className='card';
nameCard.innerHTML='<h3>مرحبًا بك في منصة الملتقى</h3><p class="muted">نسجل عدد الزيارات ومعرّفًا عشوائيًا للمتصفح لأغراض الإحصاءات. يمكنك تعريف الإدارة باسمك اختياريًا؛ لا يظهر اسمك للعامة ولا تُحسب هذه الزيارة ضمن نقاط الحضور.</p><form id="visitorNameForm"><label for="visitorNameInput">اسمك (اختياري)</label><input id="visitorNameInput" maxlength="80" minlength="2" placeholder="اكتب اسمك"><button type="submit">حفظ الاسم لهذه الزيارة</button><p id="visitorNameMsg" role="status"></p></form>';
home.append(nameCard);
nameCard.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const input=nameCard.querySelector('input'),button=nameCard.querySelector('button'),msg=nameCard.querySelector('[role=status]'),name=input.value.trim();
 if(name.length<2){msg.textContent='اكتب اسمك أولًا.';return;}
 button.disabled=true;
 try{if(!opened){await record('open');opened=true;lastSeen=Date.now();}await record('name',name);msg.textContent='تم تسجيل اسمك لهذه الزيارة، للإدارة فقط.';}catch(_){msg.textContent='تعذر حفظ الاسم، حاول مرة أخرى.';}finally{button.disabled=false;}
};
pulse();setInterval(pulse,120000);document.addEventListener('visibilitychange',pulse);
const menu=dash.querySelector('.admin-menu')||dash.querySelector('.actions');
if(!menu)return;
const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent='إحصائيات زوار المنصة';menu.append(btn);
const box=document.createElement('div');box.className='admin-group';box.hidden=true;
box.innerHTML='<h2>إحصائيات زوار المنصة</h2><p class="muted">تبدأ الإحصاءات من تفعيل الخاصية. الزائر الفريد يُقدّر بمعرّف المتصفح، والزيارة هي فتح الصفحة. الأسماء اختيارية وغير موثقة، والنشطون هم المتصفحون خلال آخر 5 دقائق.</p><div class="grid" id="visitorStats"></div><button type="button" id="visitorRefresh" class="secondary">تحديث الإحصاءات</button><p id="visitorAdminMsg" role="status"></p><h3>آخر 7 أيام (بتوقيت السعودية)</h3><div id="visitorWeek"></div><h3>الزوار وآخر دخول</h3><div class="table-wrap"><table><thead><tr><th>الاسم المصرح به</th><th>الزيارات</th><th>آخر نشاط</th></tr></thead><tbody id="visitorRows"></tbody></table></div>';
dash.append(box);
const el=id=>box.querySelector('#'+id);
const day=t=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(t));
const fmt=t=>new Date(t).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh',calendar:'gregory'});
let request=0;
function clear(){++request;for(const k of ['visitorStats','visitorWeek','visitorRows'])el(k).replaceChildren();el('visitorAdminMsg').textContent='';}
async function load(){
 const token=adminToken,seq=++request;if(!token)return;el('visitorAdminMsg').textContent='جارٍ تحميل الإحصاءات…';el('visitorRefresh').disabled=true;
 try{
  let rows=[],offset=0;
  while(true){const r=await fetch(url+'?select=id,browser_id,visit_id,event_kind,visitor_name,created_at&order=created_at.desc,id.desc&limit=500&offset='+offset,{headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+token},cache:'no-store'});if(!r.ok)throw Error('تعذر تحميل الإحصاءات. تحقق من تسجيل دخول الإدارة.');const part=await r.json();rows.push(...part);if(part.length<500)break;offset+=part.length;}
  if(seq!==request||token!==adminToken)return;
  const people=new Map(),today=day(Date.now()),days=new Map(),todayIds=new Set();let total=0;
  for(const r of rows){let p=people.get(r.browser_id);if(!p){p={name:null,last:r.created_at,visits:0};people.set(r.browser_id,p);}if(r.event_kind==='name'&&!p.name)p.name=r.visitor_name;if(r.event_kind==='open'){total++;p.visits++;const d=day(r.created_at);if(!days.has(d))days.set(d,new Set());days.get(d).add(r.browser_id);}if(day(r.created_at)===today)todayIds.add(r.browser_id);}
  const active=[...people.values()].filter(p=>Date.now()-new Date(p.last).getTime()<=300000).length;
  const stats=el('visitorStats');stats.replaceChildren();
  for(const [label,value] of [['المتصفحات الفريدة',people.size],['إجمالي الزيارات',total],['زوار اليوم',todayIds.size],['نشطون خلال 5 دقائق',active]]){const card=document.createElement('div');card.className='stat';const b=document.createElement('b');b.textContent=String(value);const cap=document.createElement('div');cap.className='muted';cap.textContent=label;card.append(b,cap);stats.append(card);}
  const week=el('visitorWeek');week.replaceChildren();for(let i=6;i>=0;i--){const d=day(Date.now()-i*86400000),p=document.createElement('p');p.textContent=d+' — '+(days.get(d)?.size||0)+' زائر';week.append(p);}
  const tbody=el('visitorRows');tbody.replaceChildren();for(const p of people.values()){const tr=document.createElement('tr');for(const value of [p.name||'زائر لم يذكر اسمه',p.visits,fmt(p.last)]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}tbody.append(tr);}
  el('visitorAdminMsg').textContent=people.size?'تم تحديث الإحصاءات.':'لا توجد زيارات مسجلة حتى الآن.';
 }catch(err){if(seq===request&&token===adminToken)el('visitorAdminMsg').textContent=err.message;}finally{if(seq===request)el('visitorRefresh').disabled=false;}
}
btn.onclick=()=>{dash.querySelectorAll('.admin-group').forEach(g=>g.hidden=true);box.hidden=false;load();};
menu.addEventListener('click',e=>{if(e.target.closest('button')!==btn)box.hidden=true;});
el('visitorRefresh').onclick=load;
new MutationObserver(()=>{if(dash.classList.contains('hidden')){clear();box.hidden=true;}}).observe(dash,{attributes:true,attributeFilter:['class']});
})();