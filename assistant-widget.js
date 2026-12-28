/* مساعد الملتقى المجاني: إجابات من المحتوى العام الظاهر، دون خدمة مدفوعة أو وصول لبيانات الإدارة. */
(()=>{if(document.getElementById('zahb-help-launch'))return;
const style=document.createElement('style');style.textContent=`
#zahb-help-launch{position:fixed;bottom:20px;left:18px;z-index:9990;background:#16523c;color:#fff;border:2px solid #d7b765;border-radius:28px;padding:11px 16px;box-shadow:0 5px 20px #0003;font:700 15px Tahoma,Arial}
#zahb-help-panel{position:fixed;bottom:78px;left:18px;width:min(360px,calc(100vw - 36px));height:min(490px,calc(100dvh - 105px));z-index:9991;background:#fff;border:2px solid #d7b765;border-radius:18px;box-shadow:0 12px 35px #0004;display:none;flex-direction:column;overflow:hidden;direction:rtl;font:14px Tahoma,Arial;color:#17382b}
#zahb-help-panel.open{display:flex}#zahb-help-head{background:#16523c;color:#fff;padding:13px;display:flex;justify-content:space-between;align-items:center;font-weight:bold}#zahb-help-head button{background:transparent;color:#fff;padding:3px 8px;border:0;font-size:22px}
#zahb-help-messages{flex:1;overflow:auto;padding:12px;background:#f5f8f4}#zahb-help-messages p{margin:7px 0;padding:10px;border-radius:12px;background:#e6eee8;white-space:pre-wrap;overflow-wrap:anywhere}#zahb-help-messages p.mine{background:#fff;border:1px solid #d7b765}
#zahb-help-form{display:flex;gap:6px;padding:9px}#zahb-help-form input{flex:1;min-width:0;font:inherit}#zahb-help-form button{padding:8px 12px;background:#16523c;color:#fff}#zahb-help-suggestions{padding:7px 10px;display:flex;gap:5px;flex-wrap:wrap}#zahb-help-suggestions button{font-size:12px;padding:5px 9px;background:#e6eee8;color:#16523c}
`;document.head.append(style);
const launch=document.createElement('button');launch.id='zahb-help-launch';launch.textContent='💬 مساعد الملتقى';launch.setAttribute('aria-label','فتح مساعد الملتقى');
const panel=document.createElement('section');panel.id='zahb-help-panel';panel.setAttribute('aria-label','مساعد الملتقى');
panel.innerHTML='<div id="zahb-help-head"><span>🌙 مساعد الملتقى – مجاني</span><button type="button" id="zahb-help-close" aria-label="إغلاق">×</button></div><div id="zahb-help-messages" aria-live="polite"></div><div id="zahb-help-suggestions"></div><form id="zahb-help-form"><input id="zahb-help-input" aria-label="سؤالك" placeholder="اسأل عن الفعاليات والبطولات..." maxlength="180" required><button type="submit">إرسال</button></form>';
document.body.append(launch,panel);
const messages=panel.querySelector('#zahb-help-messages'),input=panel.querySelector('#zahb-help-input');
function say(t,mine=false){const p=document.createElement('p');p.textContent=t;if(mine)p.className='mine';messages.append(p);messages.scrollTop=messages.scrollHeight;}
function norm(s){return s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[ًٌٍَُِّْـ]/g,'');}
function publicText(){const nodes=[...document.querySelectorAll('main,section,article,.card,.event')].filter(el=>el.getClientRects().length&&!el.closest('#zahb-help-panel')&&!el.closest('[id*="admin"],[class*="admin"],[id*="private"]'));return nodes.map(n=>n.innerText||'').join('\n').slice(0,55000);}
function reply(q){const n=norm(q);if(/(نقاطي|رصيدي|بياناتي|رقمي|اسمي)/.test(n))return 'لخصوصيتك ما أعرض بياناتك الشخصية في المحادثة العامة. استخدم صفحة النقاط أو الحضور المخصصة لك في المنصة.';
if(/(سحب|قرعه|جائزه)/.test(n))return 'النقاط مرتبطة بالسحوبات في الملتقى وليست كوبونات شراء. لمعرفة موعد السحب أو نتيجته افتح قسم السحب في المنصة؛ لا أؤكد موعدًا غير منشور.';
const content=publicText(),lines=content.split('\n').map(x=>x.trim()).filter(x=>x.length>5&&x.length<260);const stop=new Set(['متي','موعد','وش','ايش','كيف','في','من','عن','ال','هل','عندكم','الملتقي','بطوله','بطولة','نتيجه','نتيجة']);const terms=norm(q).split(/\s+/).filter(w=>w.length>2&&!stop.has(w));let scored=lines.map(line=>({line,score:terms.reduce((a,w)=>a+(norm(line).includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
if(scored.length&&scored[0].score>=Math.min(2,terms.length))return 'هذا اللي وجدته في المعلومات المعروضة بالمنصة:\n'+scored.map(x=>'• '+x.line).join('\n')+'\nتأكد من قسم البطولة لأحدث تحديث.';
if(/(فعاليات|اليوم|الليله|الليلة|جدول|مباراه|مباراة|نتائج|متصدر)/.test(n))return 'تقدر تتابع جدول الفعاليات والنتائج من أقسام المنصة. ما عندي معلومة مؤكدة عن هذا السؤال حاليًا.';
return 'ما لقيت إجابة مؤكدة في المعلومات العامة المعروضة. جرّب تسأل عن بطولة محددة أو راجع القسم المختص في المنصة.';}
say('حياك الله! اسألني عن البطولات والفعاليات والنتائج. أجاوب من المعلومات العامة المتاحة، وما أغيّر النقاط أو السحوبات.');
['وش فعاليات اليوم؟','متى بطولة البلوت؟','متى السحب؟'].forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.onclick=()=>{say(q,true);say(reply(q));};panel.querySelector('#zahb-help-suggestions').append(b);});
launch.onclick=()=>{panel.classList.toggle('open');if(panel.classList.contains('open'))input.focus();};panel.querySelector('#zahb-help-close').onclick=()=>panel.classList.remove('open');panel.querySelector('form').onsubmit=e=>{e.preventDefault();const q=input.value.trim();if(!q)return;say(q,true);say(reply(q));input.value='';};
})();