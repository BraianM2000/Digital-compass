(()=>{
'use strict';
const KEY='brujula-language-v3';
const root=document.documentElement;
const navLabels={
  es:['Inicio','Atención','Sueño','Movimiento','Redes','Tiempo','Créditos'],
  en:['Home','Attention','Sleep','Movement','Social','Time','Credits']
};
const ui={
 es:{lang:'EN',next:'Siguiente →',prev:'← Anterior',correct:'✓ Correcto. ¡Buen trabajo!',wrong:'✕ Incorrecto. Revisa la idea e inténtalo de nuevo.',saved:'Guardado en esta sesión.',reset:'Reiniciar',start:'Iniciar',stop:'Detener',open:'Abrir',close:'Cerrar',finish:'Completar',skip:'Saltar al contenido',done:'✓ Ritual completo. Respira y empieza tu bloque de estudio.'},
 en:{lang:'ES',next:'Next →',prev:'← Previous',correct:'✓ Correct. Good job!',wrong:'✕ Incorrect. Review the idea and try again.',saved:'Saved for this session.',reset:'Reset',start:'Start',stop:'Stop',open:'Open',close:'Close',finish:'Complete',skip:'Skip to content',done:'✓ Ritual complete. Take a breath and start your study block.'}
};
function lang(){return root.dataset.lang==='en'?'en':'es'}
function applyLanguage(l){
 root.dataset.lang=l;root.lang=l;
 document.querySelectorAll('[data-es][data-en]').forEach(el=>{
   el.textContent=el.dataset[l];
 });
 document.querySelectorAll('[data-es-html][data-en-html]').forEach(el=>{
   el.innerHTML=el.dataset[l+'Html'];
 });
 document.querySelectorAll('[data-placeholder-es][data-placeholder-en]').forEach(el=>el.placeholder=el.getAttribute('data-placeholder-'+l) || '');
 document.querySelectorAll('[data-aria-es][data-aria-en]').forEach(el=>el.setAttribute('aria-label',el.getAttribute('data-aria-'+l)));
 document.querySelectorAll('[data-title-es][data-title-en]').forEach(el=>el.title=el.getAttribute('data-title-'+l));
 document.querySelectorAll('[data-alt-es][data-alt-en]').forEach(el=>el.alt=el.getAttribute('data-alt-'+l));
 const b=document.querySelector('.lang-switch'); if(b){b.textContent=ui[l].lang;b.setAttribute('aria-label',l==='en'?'Change language':'Cambiar idioma')}
 document.querySelectorAll('[data-ui]').forEach(el=>{const k=el.dataset.ui;if(ui[l][k])el.textContent=ui[l][k]});
 document.querySelectorAll('.main-nav a').forEach((a,i)=>{if(navLabels[l][i])a.textContent=navLabels[l][i]});
 localStorage.setItem(KEY,l);
 document.dispatchEvent(new CustomEvent('languagechange',{detail:{lang:l}}));
}
function toggle(){applyLanguage(lang()==='es'?'en':'es')}
function setupQuiz(){
 document.querySelectorAll('[data-quiz]').forEach(q=>{
  const feedback=q.querySelector('.feedback');
  if(feedback){feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite')}
  let answered=null;
  const paintFeedback=()=>{if(!feedback||answered===null)return;feedback.className='feedback show '+(answered?'good':'bad');const why=q.getAttribute('data-explain-'+lang());feedback.textContent=(answered?ui[lang()].correct:ui[lang()].wrong)+(why?' '+why:'')};
  q.querySelectorAll('.choice').forEach(btn=>btn.addEventListener('click',()=>{
   q.querySelectorAll('.choice').forEach(x=>x.classList.remove('wrong','correct'));
   const ok=btn.dataset.correct==='true';btn.classList.add(ok?'correct':'wrong');
   answered=ok;paintFeedback();
  }));
  document.addEventListener('languagechange',paintFeedback);
 });
}
function setupRange(){
 document.querySelectorAll('[data-range]').forEach(box=>{
  const input=box.querySelector('input[type=range]'),value=box.querySelector('[data-range-value]'),bar=box.querySelector('.bar i'),msg=box.querySelector('[data-range-message]');
  const kind=box.dataset.rangeKind||'noise';
  const labels={
   noise:{es:['Bajo ruido','Ruido medio','Mucho ruido'],en:['Low noise','Medium noise','High noise']},
   movement:{es:['Poco movimiento','Movimiento moderado','Mucho movimiento'],en:['Little movement','Moderate movement','Lots of movement']}
  };
  const update=()=>{const n=Number(input.value);if(value)value.textContent=n+'%';if(bar)bar.style.width=n+'%';const set=(labels[kind]||labels.noise)[lang()];if(msg)msg.textContent=n<35?set[0]:n<70?set[1]:set[2]};
  input.addEventListener('input',update);document.addEventListener('languagechange',update);update();
 });
}
function setupFlips(){document.querySelectorAll('.flip button').forEach(btn=>{btn.setAttribute('aria-expanded','false');btn.addEventListener('click',()=>{const open=btn.parentElement.classList.toggle('open');btn.setAttribute('aria-expanded',String(open))})})}
function setupTimer(){document.querySelectorAll('[data-timer]').forEach(box=>{
 let total=30,remaining=30,timer=null,finished=false;const time=box.querySelector('.time');const paint=()=>time.textContent='00:'+String(Math.max(remaining,0)).padStart(2,'0');
 const msg=document.createElement('p');msg.className='timer-msg';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');box.appendChild(msg);const paintMsg=()=>{msg.textContent=finished?ui[lang()].done:''};document.addEventListener('languagechange',paintMsg);
 box.querySelector('[data-start]').addEventListener('click',()=>{clearInterval(timer);if(remaining<=0)remaining=total;finished=false;paintMsg();timer=setInterval(()=>{remaining--;paint();if(remaining<=0){clearInterval(timer);finished=true;paintMsg()}},1000)});
 box.querySelector('[data-reset]').addEventListener('click',()=>{clearInterval(timer);remaining=total;finished=false;paintMsg();paint()});paint();
})}
function setupChecklist(){document.querySelectorAll('[data-checklist]').forEach(box=>{const out=box.querySelector('[data-check-count]');const update=()=>{const n=box.querySelectorAll('input:checked').length;out.textContent=lang()==='en'?`${n} items checked`:`${n} elementos marcados`};box.querySelectorAll('input').forEach(i=>i.addEventListener('change',update));document.addEventListener('languagechange',update);update()})}
function setupContract(){
 document.querySelectorAll('[data-contract]').forEach(box=>{
  const btn=box.querySelector('#downloadContract');
  if(!btn)return;
  const get=id=>{const el=document.getElementById(id);return el?el.value.trim():''};
  const feedback=box.querySelector('#contractFeedback');
  let fbState=null;
  const fbText={incomplete:{es:'Completa las tres partes antes de descargar tu contrato.',en:'Please complete the three parts before downloading your contract.'},done:{es:'✓ Tu contrato se ha descargado.',en:'✓ Your contract has been downloaded.'}};
  const paintFb=()=>{if(feedback&&fbState)feedback.textContent=fbText[fbState][lang()]};
  document.addEventListener('languagechange',paintFb);
  btn.addEventListener('click',()=>{
   const current=lang(), limit=get('contractLimit'), cue=get('contractCue'), focus=get('contractFocus');
   if(!limit||!cue||!focus){
    fbState='incomplete';paintFb();
    return;
   }
   const date=new Date().toLocaleDateString(current==='en'?'en-US':'es-CO');
   const content=current==='en'
    ? `DIGITAL CONTRACT\n\nDate: ${date}\n\nMy digital limit:\n${limit}\n\nMy closing cue:\n${cue}\n\nMy priority:\n${focus}\n\nCommitment:\nI will test these decisions during the next week and reflect on what works for me.`
    : `CONTRATO DIGITAL\n\nFecha: ${date}\n\nMi límite digital:\n${limit}\n\nMi señal de cierre:\n${cue}\n\nMi prioridad:\n${focus}\n\nCompromiso:\nProbaré estas decisiones durante la próxima semana y reflexionaré sobre lo que funciona para mí.`;
   const blob=new Blob([content],{type:'text/plain;charset=utf-8'}), url=URL.createObjectURL(blob), a=document.createElement('a');
   a.href=url;a.download=current==='en'?'digital-contract.txt':'contrato-digital.txt';document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
   fbState='done';paintFb();
  });
 });
}
function setupNav(){
 const file=location.pathname.split('/').pop()||'index.html';const m=file.match(/^(\d\d)-/);
 const idx=m?Math.ceil(parseInt(m[1],10)/2):(file==='creditos.html'?6:0);
 document.querySelectorAll('.main-nav a').forEach((a,i)=>{if(i===idx){a.classList.add('active');a.setAttribute('aria-current','page')}});
 document.querySelectorAll('[data-nav-next]').forEach(a=>{a.textContent=ui[lang()].next});document.querySelectorAll('[data-nav-prev]').forEach(a=>{a.textContent=ui[lang()].prev});document.addEventListener('languagechange',()=>{document.querySelectorAll('[data-nav-next]').forEach(a=>a.textContent=ui[lang()].next);document.querySelectorAll('[data-nav-prev]').forEach(a=>a.textContent=ui[lang()].prev)})
}
function setupProgress(){
 const m=location.pathname.match(/\/(\d\d)-[^/]*\.html$/);const right=document.querySelector('.screen-right');if(!m||!right)return;
 const n=parseInt(m[1],10),mod=Math.ceil(n/2);
 const box=document.createElement('div');box.className='progress';
 box.innerHTML='<div class="progress-text"></div><div class="progress-track" role="progressbar" aria-valuemin="1" aria-valuemax="10" aria-valuenow="'+n+'"><i style="width:'+(n*10)+'%"></i></div>';
 right.insertBefore(box,right.firstChild);
 const t=box.querySelector('.progress-text'),track=box.querySelector('.progress-track');
 const paint=()=>{t.textContent=lang()==='en'?`Screen ${n} of 10 · Module ${mod} of 5`:`Pantalla ${n} de 10 · Módulo ${mod} de 5`;track.setAttribute('aria-label',t.textContent)};
 paint();document.addEventListener('languagechange',paint);
}
function setupA11y(){
 document.querySelectorAll('[data-check-count],[data-range-message],#contractFeedback').forEach(el=>el.setAttribute('aria-live','polite'));
 const m=document.querySelector('main');if(!m)return;m.id=m.id||'contenido';m.setAttribute('tabindex','-1');
 const a=document.createElement('a');a.className='skip-link';a.href='#'+m.id;a.setAttribute('data-ui','skip');a.textContent=ui[lang()].skip;document.body.insertBefore(a,document.body.firstChild);
}
function init(){document.querySelector('.lang-switch')?.addEventListener('click',toggle);setupQuiz();setupRange();setupFlips();setupTimer();setupChecklist();setupContract();setupNav();setupProgress();setupA11y();applyLanguage(localStorage.getItem(KEY)==='en'?'en':'es')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
