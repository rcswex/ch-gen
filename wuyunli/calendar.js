/* 《舞韵历》单页阅读器。所有入口直接指向 月份/式序，一律不用日期作主键。 */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const volumes = window.WuYunLi;
 const levels = ['初阶','中阶','高阶'];
 const icon = name => '<svg class="ico" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
 const escape = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const field = 'ch-gen.wuyunli.bookmarks.1';
 const bank = new Map(), items = [], byDay = new Map();
 const norm = s => s.normalize('NFKC').toLowerCase().trim();
 volumes.forEach((m,i) => {
  m.forms.forEach(([date,name,prose],at) => {
   const n = at+1, key = m.id+'/'+n, tier = Math.floor(at/36);
   const part = levels[tier]+' · '+m.levels[tier], voice = m.voice?.[at] || '';
   const f = {m,i,n,key,date,name,prose,tier,part,voice,index:items.length};
   f.text = norm([m.month,m.theme,part,name,prose,voice].join(' '));
   bank.set(key,f);
   items.push(f);
   if (!byDay.has(date)) byDay.set(date,[]);
   byDay.get(date).push(f);
  });
 });
 let current, pinned, listTier, saved = new Set(), volatile = false, mode = 'find', toastTimer;
 try {
  const keys = JSON.parse(localStorage.getItem(field)||'[]');
  if (Array.isArray(keys)) saved = new Set(keys.filter(k=>bank.has(k)));
 } catch { volatile = true; }
 const stage = f => ['foot','body'].includes(f.m.id)
  ? '../index.html#study/stage?view=month&m='+f.m.id+'&n='+f.n : '';
 const caption = f => f.m.month+' · 第 '+f.n+' 式';
 const symbol = f => f.m.id==='ribbon'?'symbol':'';
 const route = (f,p=pinned) => '#'+f.key+(p?'~'+p.key:'');
 const dateLabel = f => '<time datetime="'+f.date+'">'+f.date.replaceAll('-','.')+'</time>';
 const neighbor = (f,dir) => items[f.index+dir];
 const inMonth = (f,n) => bank.get(f.m.id+'/'+n);
 function notify(t) {
  clearTimeout(toastTimer);
  $('toast').textContent = t;
  $('toast').hidden = false;
  toastTimer = setTimeout(()=>$('toast').hidden=true,2500);
 }
 function updateMarks() {
  $('savedcount').hidden = saved.size===0;
  $('savedcount').textContent = saved.size;
  $('remember').setAttribute('aria-pressed',saved.has(current.key));
  $('remember').title = saved.has(current.key)?'取消收藏':'收藏这一式';
  for (const el of $('rows').querySelectorAll('[data-row]')) el.toggleAttribute('data-star',saved.has(el.dataset.row));
 }
 $('remember').onclick = () => {
  if (saved.has(current.key)) saved.delete(current.key);
  else saved.add(current.key);
  try { localStorage.setItem(field,JSON.stringify([...saved]));volatile=false; } catch { volatile=true; }
  updateMarks();
  notify((saved.has(current.key)?'已收藏':'已取消收藏')+' · '+current.name+(volatile?'（仅本次打开有效）':''));
 };
 $('copy').onclick = async () => {
  const local = location.protocol==='file:';
  const target = new URL(local?'https://rcswex.github.io/ch-gen/wuyunli/':location.href);
  target.hash = route(current);
  let copied = false;
  try { await navigator.clipboard.writeText(target.href); copied=true; } catch {}
  if (copied) notify(local?'已复制正式站链接，上线后可打开':'已复制链接');
  else {
   $('copybox').hidden=false;
   $('copyinput').value=target.href;
   $('copyinput').focus();
   $('copyinput').select();
   notify(local?'请复制正式站链接，上线后可打开':'请复制选中的链接');
  }
 };
 $('copyclose').onclick = () => { $('copybox').hidden=true; $('copy').focus(); };
 // 一百零八刻。每月一条闭合的曲线族，端点重合，中心留白。
 const circle = Math.PI*2;
 const pt = (t,r) => (240+r*Math.sin(t)).toFixed(2)+','+(240-r*Math.cos(t)).toFixed(2);
 const angle = n => circle*n/108;
 const band = (start,end,r) => 'M'+pt(angle(start),r)+'A'+r+' '+r+' 0 0 1 '+pt(angle(end),r);
 const engraving = new Map();
 function engravingFor(i) {
  if(engraving.has(i))return engraving.get(i);
  const petals = [6,8,5,7,9,10,4,12][i];
  let svg='<g fill="none" stroke-linecap="round">';
  svg+='<circle cx="240" cy="240" r="182" stroke="#213e2a"/><circle cx="240" cy="240" r="100" stroke="#305b3d"/>';
  for(let k=0;k<26;k++){
   const u=k/25, curve=[];
   for(let j=0;j<=432;j++){
    const t=circle*j/432, phase=petals*t-4.3*u+i*.6;
    const radius=139+29*Math.cos(phase)+9*Math.cos(2*phase+u*4)+3*Math.cos(3*t-6*u);
    curve.push(pt(t+(.29*u-.145)*Math.sin(t*petals+i*.9),radius));
   }
   const width=k===0||k===25?1.1:.75;
   svg+='<path stroke="'+(k===0?'#b9ffbc':k===25?'#6bff87':'#42de71')+'" stroke-width="'+width+'" opacity="'+((k===0||k===25) ? .94 : .31)+'" d="M'+curve.join(' ')+'Z"/>';
  }
  svg+='</g><g stroke-linecap="round">';
  for(let j=1;j<=108;j++){
   const large=j%9===0, t=angle(j);
   svg+='<path d="M'+pt(t,large?184:191)+'L'+pt(t,large?202:199)+'" stroke="'+(large?'#e1f0de':'#6a9578')+'" stroke-width="'+(large?2:1.15)+'"/>';
   if(large){
    const [x,y]=pt(t,222).split(',');
    svg+='<text class="ringtext" text-anchor="middle" x="'+x+'" y="'+y+'" dy=".34em" fill="'+(j%36?'#a3baaa':'#f1fff3')+'">'+j+'</text>';
   }
  }
  for(let j=0;j<3;j++){
   svg+='<path d="'+band(j*36+1/4,(j+1)*36-1/4,207)+'" fill="none" stroke="#395642"/>';
  }
  svg+='</g><path id="activeband" fill="none" stroke="#62ff82" stroke-width="2.5" stroke-linecap="round"/>'+
   '<g id="needle"><path d="M240 58V37" stroke="#ff6861" stroke-width="3"/><circle cx="240" cy="34" r="7" fill="#ff645e" stroke="#050806" stroke-width="2"/>'+
   '<path d="M233 61L240 72 247 61Z" fill="#ff645e"/></g>';
  engraving.set(i,svg);
  return svg;
 }
 let wheelMonth;
 function dial(f) {
  if(wheelMonth!==f.i){
   $('face').innerHTML=engravingFor(f.i);
   wheelMonth=f.i;
   $('dialmonth').textContent=f.m.month;
   $('dialtheme').textContent=f.m.theme;
  }
  $('activeband').setAttribute('d',band(f.tier*36+.5,(f.tier+1)*36-.5,207));
  $('needle').setAttribute('transform','rotate('+(f.n*360/108)+' 240 240)');
  $('wheel').setAttribute('aria-valuenow',f.n);
  $('wheel').setAttribute('aria-valuetext',caption(f)+'，'+f.name);
 }
 function passage(f) {
  const body = f.prose.split(/【(上半|下半)】/);
  const paragraph = body.length===5 ?
    '<p><em>'+body[1]+'</em>'+escape(body[2])+'</p><p><em>'+body[3]+'</em>'+escape(body[4])+'</p>' :
    '<p>'+escape(f.prose)+'</p>';
  return '<div class="formname"><h2 class="'+symbol(f)+'">'+escape(f.name)+'</h2>'+
    '<div class="citation"><b>'+f.m.month+' · 第 <span>'+f.n+'</span> 式</b>'+dateLabel(f)+'</div></div>'+
 
    '<div class="gesture">'+paragraph+'</div>'+
    (f.voice?'<div class="voice"><span>同序独白</span><p>'+escape(f.voice)+'</p></div>':'');
 }
 function jump(f,dir){
  if (!f) return '<span class="jump muted">'+(dir<0?'卷首':'卷末')+'</span>';
  return '<a class="jump '+(dir>0?'next':'prev')+'" href="'+route(f)+'">'+
   (dir<0?icon('back'):'')+'<span class="'+symbol(f)+'"><small>'+(dir<0?'上一式':'下一式')+' · '+(current.i!==f.i?f.m.month+' ':'')+f.n+
   '</small>'+escape(f.name)+'</span>'+(dir>0?icon('go'):'')+'</a>';
 }
 function catalog(tier,hold=false){
  listTier=tier;
  const f=current,m=f.m, first=tier*36+1;
  $('listtitle').textContent=m.month+'式序';
  $('levels').innerHTML=m.levels.map((title,t)=>
   '<button type="button" data-tier="'+t+'" aria-pressed="'+(t===tier)+'" aria-label="'+levels[t]+'，'+title+'，第 '+(36*t+1)+' 至 '+(36*t+36)+' 式"><b>'+
   levels[t]+'<i class="stage-text"> · '+title+'</i></b><span>'+(36*t+1)+'–'+(36*t+36)+'</span></button>').join('');
  if(hold)$('levels').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  $('rows').innerHTML='<ol class="cataloglist" start="'+first+'">'+m.forms.slice(first-1,first+35).map((_,i)=>{
   const e=inMonth(f,first+i);
   return '<li><a class="'+symbol(e)+'" href="'+route(e)+'" data-row="'+e.key+'" '+(f===e?'aria-current="step" ':'')+
    (e===pinned?'data-pin ':'')+(saved.has(e.key)?'data-star ':'')+'><small>'+e.n+'</small><b>'+escape(e.name)+'</b></a></li>';
  }).join('')+'</ol>';
 }
 const shortcuts=[['foot',36,37],['foot',72,73],['body',6,26],['body',25,51]];
 $('examples').innerHTML='<b>第 14 章 · 对读</b>'+shortcuts.map(([id,n,k])=>{
  const first=bank.get(id+'/'+n),second=bank.get(id+'/'+k);
  return '<a href="'+route(first,second)+'" title="'+escape(first.name+'、'+second.name)+'">'+
   first.m.month+' '+n+'<span class="sep">／</span>'+k+'</a>';
 }).join('');
 function display(f,p,live=false){
  const changed=!current||f.i!==current.i||pinned!==p;
  current=f; pinned=p;
  if(changed) $('months').innerHTML=volumes.map((m,i)=>{
   const ref=bank.get(m.id+'/'+(i===f.i?f.n:1));
   return '<a href="'+route(ref)+'" '+(i===f.i?'aria-current="true" ':'')+'title="'+m.theme+'"><small>'+m.order+'°</small>'+m.month+'</a>';
  }).join('');
  else $('months').querySelector('[aria-current]').setAttribute('href',route(f));
  const same=byDay.get(f.date).find(g=>g!==f);
  const other=p&&p!==f?p:same;
  const pair=other===same;
  $('reading').classList.toggle('is-pair',!!other);
  $('rehearsal').href=stage(f)||'../index.html#study/stage?view=month&m=foot&n=36';
  $('rehearsal').title=stage(f)?'试算'+caption(f):'足月和身月的试算';
  $('copybox').hidden=true;
  $('tier').innerHTML='<b>'+levels[f.tier]+'</b><i></i>'+escape(f.m.levels[f.tier]);
  $('primary').innerHTML=passage(f);
  $('tools').innerHTML=(stage(f)?'<a class="trial" href="'+stage(f)+'">带入排练厅'+icon('up')+'</a>':'')+
   '<button type="button" id="pin" aria-pressed="'+!!p+'" class="'+(p?'checked':'')+'">'+icon('split')+(p?'结束对读':'对读')+'</button>'+
   '<button type="button" id="showlist">逐式目录</button>'+
   (p===f?'<p class="pininfo">已留住本式。再选一式，即可并读。</p>':'')+
   (other&&same&&other!==same?'<a href="'+route(f,null)+'">回到同日</a>':'');
  $('stepper').innerHTML=jump(neighbor(f,-1),-1)+jump(neighbor(f,1),1);
  $('together').hidden=!other;
  $('together').innerHTML=other?
   '<div class="comparebar"><span>'+(pair?'同日并读':'对读')+'<i></i>'+other.m.levels[other.tier]+'</span>'+
   '<a href="'+route(other,p?f:null)+'">转到'+(other.m.id===current.m.id?'第 '+other.n+' 式':other.m.month)+icon('go')+'</a></div>'+passage(other)+
   (stage(other)?'<div class="tools"><a href="'+stage(other)+'">带入排练厅'+icon('up')+'</a></div>':''):'';
  if(changed||listTier!==f.tier) catalog(f.tier);
  else {
   $('rows').querySelector('[aria-current]')?.removeAttribute('aria-current');
   $('rows').querySelector('[data-row="'+f.key+'"]')?.setAttribute('aria-current','step');
  }
  dial(f);
  updateMarks();
  document.title=f.name+' · '+caption(f)+'｜舞韵历 · 陈文戈';
  if(!live)$('spoken').textContent=caption(f)+'，'+f.name+'。'+(other?'并读'+caption(other)+'，'+other.name:'');
 }
 // 直接打开 /wuyunli/ 时从书中第一处换阶开始，哈希可独立复现任意一式或一对。
 function parse(hash){
  const [a,b,...rest]=hash.replace(/^#/,'').split('~');
  if(rest.length||!bank.has(a)||(b&&!bank.has(b)))return null;
  return [bank.get(a),bank.get(b)];
 }
 function readAddress(){
  const parsed=parse(location.hash);
  if(parsed) display(...parsed);
  else {
   display(bank.get('foot/36'));
   if(location.hash)notify('未找到该式，先读足月第 36 式');
  }
 }
 function go(f,p,{keep=false,replace=false}={}){
  if(!f)return;
  const target=route(f,p||null);
  if(location.hash!==target)history[replace?'replaceState':'pushState'](null,'',target);
  display(f,p);
  if(!keep) {
   $('reading').focus({preventScroll:true});
   if($('reading').getBoundingClientRect().top<0)$('reading').scrollIntoView({block:'start'});
  }
 }
 function openCatalog(){
  if(listTier!==current.tier)catalog(current.tier);
  $('catalog').scrollIntoView({block:'start'});
  $('levels').querySelector('[aria-pressed=true]').focus({preventScroll:true});
 }
 window.addEventListener('hashchange',readAddress);
 document.addEventListener('click',e=>{
  if(e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const a=e.target.closest('a[href^="#"]');
  if(a){
   const hash=a.getAttribute('href');
   if(hash==='#reading'){e.preventDefault();$('reading').focus();$('reading').scrollIntoView();return;}
   const dest=parse(hash);
   if(!dest)return;
   e.preventDefault();
   if($('finder').open)$('finder').close();
   const step=a.closest('#stepper')&&a.classList.contains('jump');
   const side=a.classList.contains('next')?'next':'prev';
   if(step&&pinned===dest[0])dest[1]=current;
   go(...dest);
   if(step&&e.detail===0)$('stepper').querySelector('.'+side)?.focus({preventScroll:true});
   return;
  }
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.tier!=null)catalog(+b.dataset.tier,e.detail===0);
  if(b.id==='pin'){
   go(current,pinned?undefined:current,{keep:true});
   if(e.detail===0)$('pin').focus({preventScroll:true});
  }
  if(b.id==='showlist')openCatalog();
  if(b.dataset.open)openSearch(b.dataset.open);
 });
 const wheel = $('wheel');
 let drag = null;
 function chooseOnWheel(event){
  const rect=drag.rect;
  const dx=event.clientX-rect.left-rect.width*.5,dy=event.clientY-rect.top-rect.height*.5;
  if(Math.hypot(dx,dy)<rect.width*.19)return;
  const n=(Math.round(Math.atan2(dx,-dy)*108/circle)+108)%108||108;
  if(n!==current.n)display(inMonth(current,n),pinned,true);
 }
 wheel.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  drag={id:e.pointerId,rect:wheel.getBoundingClientRect(),from:current};
  wheel.setPointerCapture(e.pointerId);
  chooseOnWheel(e);
 });
 wheel.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  chooseOnWheel(e);
 });
 wheel.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  const start=drag.from;
  drag=null;
  if(start!==current)go(current,pinned,{keep:true});
 });
 const cancel=e=>{ if(drag?.id===e.pointerId){const from=drag.from; drag=null; display(from,pinned);} };
 wheel.addEventListener('pointercancel',cancel);
 wheel.addEventListener('lostpointercapture',cancel);
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||$('finder').open||e.target.matches('input,select,textarea'))return;
  if(e.key==='/'){e.preventDefault();openSearch('find');return;}
  const onDial=e.target===wheel, key=e.key;
  let dir=key==='ArrowRight'?1:key==='ArrowLeft'?-1:0;
  if(onDial&&!dir)dir=({ArrowUp:1,ArrowDown:-1,PageUp:36,PageDown:-36,Home:1-current.n,End:108-current.n})[key];
  if(!dir&&!(onDial&&dir===0))return;
  e.preventDefault();
  const dest=onDial?inMonth(current,Math.max(1,Math.min(108,current.n+dir))):neighbor(current,dir);
  if(dest&&dest!==current)go(dest,pinned===dest?current:pinned,{keep:onDial,replace:e.repeat});
 });
 // 搜索式名、日期、动作、独白。单独的“手月”不包含“闰手月”。
 const finder=$('finder'),hits=$('hits'),query=$('query'),scope=$('scope');
 const monthExp = new RegExp('^('+volumes.map(m=>m.month).sort((a,b)=>b.length-a.length).join('|')+')');
 volumes.forEach(m=>scope.add(new Option(m.month+' · '+m.theme,m.id)));
 const sampleList=['牵丝回眸','足月 36','身月 26','彩带','2010.10.12'];
 $('samples').innerHTML=sampleList.map(s=>'<button type="button">'+s+'</button>').join('');
 $('samples').onclick=e=>{
  if(e.target.tagName!=='BUTTON')return;
  scope.value='';query.value=e.target.textContent;updateSearch();query.focus();
 };
 function matches(source){
  let phrase=norm(source).replace(/第\s*(\d+)\s*式/g,'$1').replace(/\s*([年月日./-])\s*(?=\d)/g,'$1');
  const forced=phrase.match(monthExp)?.[1];
  if(forced)phrase=phrase.slice(forced.length).replace(/^[、,，·\s]+/,'');
  const tokens=phrase.trim().split(/\s+/u).filter(Boolean);
  const conditions=tokens.map(q=>{
   const index=q.match(/^第?(\d{1,3})式?$/);
   if(index)return f=>f.n===+index[1];
   const day=q.match(/^(?:(\d{4})[年./-])?(\d{1,2})[月./-](\d{1,2})[日号]?$/);
   if(day)return f=>(!day[1]||+f.date.slice(0,4)===+day[1])&&+f.date.slice(5,7)===+day[2]&&+f.date.slice(8)===+day[3];
   if(/^\d{4}$/.test(q))return f=>f.date.startsWith(q);
   if(volumes.some(m=>q===m.month))return f=>f.m.month===q;
   return f=>f.text.includes(q);
  });
  const found=items.filter(f=>(mode!=='saved'||saved.has(f.key))&&(!scope.value||f.m.id===scope.value)
    &&(!forced||f.m.month===forced)&&conditions.every(test=>test(f)));
  if(phrase)found.sort((a,b)=>Number(norm(b.name)===phrase)-Number(norm(a.name)===phrase));
  return found;
 }
 function updateSearch(){
  const result=matches(query.value);
  $('resultmsg').textContent=(mode==='saved'?'收藏 · ':'')+result.length+' 式';
  const start=norm(query.value);
  hits.innerHTML=result.map(f=>{
   let extract=f.prose;
   if(start&&f.voice&&norm(f.voice).includes(start)&&!norm(f.prose).includes(start))extract='独白　'+f.voice;
   const at=norm(extract).indexOf(start);
   if(at>13)extract='…'+extract.slice(at-9);
   return '<a class="'+symbol(f)+'" href="'+route(f)+'"><span>'+f.m.month+' · '+f.n+'</span><b>'+escape(f.name)+'</b>'+
     dateLabel(f)+'<p>'+escape(extract.slice(0,76))+'</p></a>';
  }).join('')||'<p class="nohits">'+(mode==='saved'&&!saved.size?'在式名上方点收藏标记，即可留在这里。':'没有相合的条目。可换一个式名，或只查月份和式序。')+'</p>';
  hits.scrollTop=0;
 }
 function openSearch(which){
  mode=which;
  $('findtitle').textContent=which==='saved'?'我的收藏':'查式';
  $('samples').hidden=which==='saved';
  query.value='';scope.value='';
  updateSearch();finder.showModal();
  query.focus();
 }
 query.addEventListener('input',updateSearch);
 scope.addEventListener('change',updateSearch);
 $('close').onclick=()=>finder.close();
 $('search').onsubmit=e=>{e.preventDefault();hits.querySelector('a')?.click();};
 finder.addEventListener('click',e=>{
  if(e.target!==finder)return;
  const r=finder.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finder.close();
 });
 finder.addEventListener('keydown',e=>{
  if(e.target===scope||e.isComposing)return;
  const a=e.target.closest('#hits a');
  if(e.key==='ArrowDown'){
   e.preventDefault();(a?a.nextElementSibling:hits.querySelector('a'))?.focus();
  }else if(e.key==='ArrowUp'&&a){
   e.preventDefault();(a.previousElementSibling||query).focus();
  }
 });
 readAddress();
})();
