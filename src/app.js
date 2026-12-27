const modal=$('#modal');
const clock=()=>performance.now();
let items=[], base=emptyTotals(), imported=false, demo=location.hash==='#demo', draftGroup=0, draftPlan=30, epoch=0;
const newTask=(group,plan,title='',actual=null,key='')=>({group,plan,title,actual,key,ms:0,start:null});
function examples(){
  return [newTask(0,25,'',null,'notes'),newTask(0,30,'',42,'book'),
    newTask(1,45,'',35,'draw'),newTask(2,15,'',15,'fold')]
}
let samples=examples();
const active=()=>demo?samples:items;
const totals=()=>summarize(demo?emptyTotals():base,active());
const label=t=>t.key?L(t.key):t.title||L(groups[t.group]);
function formatClock(ms){
 const sec=Math.floor(ms/1000);
 return [Math.floor(sec/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function landscape(){
 const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-2 0v-90h4V0Z" fill="#314f3b"/><path d="M0-124 -15-80 -9-82 -23-50 -15-52 -29-19 29-19 15-52 23-50 9-82 15-80Z" fill="currentColor"/><path d="M0-115 -2-23 23-23 10-54 18-53 6-84 10-83Z" fill="#142f29" opacity=".17"/></g>`;
 return `<svg class="art" aria-hidden="true" viewBox="0 0 580 220" preserveAspectRatio="xMaxYMax slice">
 <circle cx="388" cy="86" r="54" fill="#ffbf60"/><circle cx="388" cy="86" r="68" stroke="#e7aa4c" stroke-width="1" opacity=".6" fill="none"/>
 <path fill="#b8c7a3" d="M0 205 Q130 165 215 110T355 103Q400 130 470 94T580 55V220H0Z"/>
 <path fill="#82a58b" d="M40 220Q190 113 279 135Q362 154 450 105T580 90V220Z"/>
 <g color="#55806e">${Array.from({length:19},(_,i)=>tree(290+i*17,174-i*2,.18+(i*7%11)*.023)).join('')}</g>
 <path fill="#54816a" d="M0 220Q180 145 310 159Q430 173 580 105V220Z"/>
 <path fill="#2d604f" d="M240 220Q422 155 580 148V220Z"/>
 <g color="#224b3c">${tree(505,188,.86)+tree(557,177,1.24)+tree(467,190,.58)+tree(200,194,.48)+tree(225,200,.76)}</g>
 <path fill="#153e33" d="M120 220Q212 164 360 199Q438 213 580 157V220Z"/>
 <path fill="none" stroke="#425c48" stroke-width="2.5" stroke-linecap="round" d="M235 57q9-4 15 4 5-9 14-8m12-20q6-1 10 4 4-6 10-5m-30 42q5-3 10 2 3-5 9-5"/></svg>`
}
function popup(title,body,submit,ok='save'){
 modal.innerHTML=`<form autocomplete="off"><h2>${E(title)}</h2>${body}<div class="row end"><button type="button" id="cancel">${L('back')}</button><button class="primary" id="confirm">${L(ok)}</button></div></form>`;
 $('#cancel').onclick=()=>modal.close();
 $('dialog form').onsubmit=e=>{e.preventDefault();if(submit()!==false)modal.close()};
 modal.onclose=()=>modal.replaceChildren();
 modal.showModal()
}
function ask(title,desc,action){
 popup(L(title),`<p>${E(desc)}</p>`,action,title)
}
function options(group){
 return groups.map((k,i)=>`<option value="${i}" ${i===group?'selected':''}>${L(k)}</option>`).join('')
}
function editor(t){
 const g=t?.group??(demo?0:draftGroup), plan=t?.plan??(demo?30:draftPlan);
 popup(L(t?'edit':'add'),`<label>${L('task')}<input id="name" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="72" value="${t?.key||t?.title?E(label(t)):''}"></label>
 <div class="fields"><label>${L('kind')}<select id="kind">${options(g)}</select></label>
 <label>${L('plan')}<input id="estimate" type="number" required min="1" max="720" value="${plan}"></label></div>
 <div class="tip"><span id="recommend"></span> <button type="button" id="apply">${L('use')}</button></div><p>${L('rule')}</p>`,()=>{
   const title=$('#name').value.trim(), group=+$('#kind').value, plan=+$('#estimate').value;
   if(t)Object.assign(t,{title,group,plan,key:''});
   else active().unshift(newTask(group,plan,title));
   if(!demo){draftGroup=group;draftPlan=plan}
   count();render()
 },t?'save':'add');
 const ref=t?summarize(demo?emptyTotals():base,active().filter(x=>x!==t)):totals(), input=$('#estimate');
 function rec(){
  const g=+$('#kind').value, n=ref[g][0], next=suggestion(ref,g,+input.value);
  $('.tip').hidden=!n||!input.validity.valid;
  $('#recommend').textContent=L('suggest')+' · '+next+' min';
  $('#apply').onclick=()=>{input.value=next;$('.tip').hidden=true}
 }
 input.oninput=rec;$('#kind').onchange=rec;rec()
}
function finish(t){
 if(t.start!==null){pauseAll(active(),clock());render()}
 const m=t.actual??(t.ms?Math.min(1440,Math.ceil(t.ms/60000)):t.plan);
 popup(label(t),`<p>${L('plan')} · ${t.plan} &nbsp; / &nbsp; ◷ ${formatClock(t.ms)}</p>
 <label>${L('actual')}<input id="minutes" type="number" min="0" max="1440" required value="${m}"></label>`,()=>{
  t.actual=+$('#minutes').value;count();render()
 })
}
function erase(){
 epoch++;items=[];base=emptyTotals();imported=false;samples=examples();demo=false;
 draftPlan=30;draftGroup=0;local.del('events');$('#toast').textContent='';render();
 if(readStats())toast(L('error'))
}
function taskMarkup(t,i){
 const closed=t.actual!==null, playing=t.start!==null;
 return `<li data-i="${i}" class="${closed?'closed':playing?'playing':''}">
 <div class="line"><span class="dot g${t.group}">${closed?'✓':playing?'Ⅱ':'○'}</span>
 <div class="desc"><b dir="auto">${E(label(t))}</b><small>${L(groups[t.group])} · ${t.plan} min ${closed?'→ '+t.actual+' min':''}</small></div>
 <button data-act="edit" aria-label="${L('edit')}" title="${L('edit')}">✎</button>
 <button data-act="del" aria-label="${L('del')}" title="${L('del')}">×</button></div>
 <div class="row sub">${closed?`<button data-act="undo">↶ ${L('undo')}</button><button data-act="finish">${L('actual')} · ${t.actual}</button>`:
 `<output dir="ltr">${formatClock(elapsed(t,clock()))}</output>
 <button data-act="start" ${t.ms>=86400000?'disabled':''}>${playing?'Ⅱ '+L('pause'):'▷ '+L('start')}</button>
 <button data-act="finish" class="primary">✓ ${L('finish')}</button>`}</div></li>`
}
function render(){
 const rows=active(), current=summarize(emptyTotals(),rows), stats=totals();
 const sum=i=>current.reduce((a,x)=>a+x[i],0), max=Math.max(1,...stats.flatMap(x=>x.slice(1)));
 $main.innerHTML=`<div class="row top"><div class="tabs"><button id="mine" aria-pressed="${!demo}">${L('mine')}</button><button id="sample" aria-pressed="${demo}">${L('demo')}</button></div>
 <small>${demo?L('demoNote'):L('notice')}</small></div>
 <section class="hero">${landscape()}<div class="heroText"><b>${L('session')}</b><h1>${sum(2)} <span>min</span></h1>
 <div class="row"><span>${L('done')} <b>${sum(0)} / ${rows.length}</b></span><span>${L('plan')} <b>${rows.reduce((n,t)=>n+t.plan,0)}</b></span></div></div></section>
 <div class="grid"><section class="card"><div class="row"><h2>${L(demo?'demo':'mine')}</h2>${btn('add','＋ '+L('add'),'primary')}</div>
 <ul>${rows.map(taskMarkup).join('')||`<li class="blank"><strong>✳</strong><p>${L('empty')}</p></li>`}</ul></section>
 <aside><section class="card"><div class="row"><h2>${L('recap')}</h2>${!demo&&imported?`<small>${L('imported')}</small>`:''}</div>
 <div class="legend"><span>${L('plan')}</span><span>${L('actual')}</span></div>
 ${stats.map(([n,p,a],i)=>`<div class="bar"><div class="row"><b>${L(groups[i])} · ${n}</b><span dir="ltr">${p} / ${a} min</span></div>
 <progress aria-label="${L('plan')}" value="${p}" max="${max}"></progress><progress aria-label="${L('actual')}" value="${a}" max="${max}"></progress></div>`).join('')}
 <p class="info">${L('rule')}</p>
 <div class="row">${demo?btn('reset',L('reset')):btn('import','↑ '+L('load'))}${btn('export','↓ '+L('exportAll'))}</div>
 <input id="upload" type="file" accept=".json" hidden></section>
 <div class="row foot">${demo?btn('exit',L('mine')):btn('wipe',L('clear'))}<span>Focus Grove · 0.9 RC</span></div></aside></div>`;
 const switchMode=d=>{if(d!==demo){epoch++;pauseAll(active(),clock());demo=d;render()}};
 $('#sample').onclick=()=>switchMode(true);$('#mine').onclick=()=>switchMode(false);
 $('#add').onclick=()=>editor();
 $('ul').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const t=active()[+b.closest('li').dataset.i];
  switch(b.dataset.act){
   case 'edit':editor(t);break;
   case 'del':ask('del',label(t),()=>{active().splice(active().indexOf(t),1);render()});break;
   case 'start':toggle(active(),t,clock());count();render();break;
   case 'finish':finish(t);break;
   case 'undo':t.actual=null;count();render();break
  }
 };
 $('#export').disabled=!stats.some(r=>r[0]);
 $('#export').onclick=()=>ask('exportAll',L('warning'),()=>download(demo?'demo.json':'totals.json',report(stats),'application/json'));
 if(demo){
  $('#exit').onclick=()=>switchMode(false);$('#reset').onclick=()=>{samples=examples();render()}
 }else{
  $('#wipe').onclick=()=>ask('clear',L('wipe'),erase);
  $('#import').disabled=items.some(t=>t.actual!==null);
  if($('#import').disabled)$('#import').title=L('before');
  $('#import').onclick=()=>$('#upload').click();
  $('#upload').onchange=async e=>{
   const file=e.target.files[0],id=++epoch;e.target.value='';if(!file)return;
   try{
    if(file.size>4096)throw Error();
    const next=parseReport(await file.text());
    if(id!==epoch||demo||modal.open||items.some(t=>t.actual!==null))return;
    ask('load',L('replace'),()=>{base=next;imported=true;count();render()})
   }catch{if(id===epoch)toast(L('error'))}
  }
 }
}
setInterval(()=>{
 for(const el of all('li.playing')){
  const t=active()[+el.dataset.i],ms=elapsed(t,clock());
  if(ms>=86400000){pauseAll(active(),clock());render();break}
  el.querySelector('output').textContent=formatClock(ms)
 }
},500);
window.addEventListener('pagehide',()=>{
 epoch++;items=[];base=emptyTotals();imported=false;demo=false;samples=examples();
 draftGroup=0;draftPlan=30;modal.close();modal.replaceChildren();$main.replaceChildren();
});
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
