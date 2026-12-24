/* 按模型时间推进。自动运行只投递完整的 250 ms 拍，隐藏页面即停。 */
'use strict';
((L)=>{
 const {B,R,C,G,$,$$,root,main,popup,h,pad,clamp,among,icon,ib,uniq,norm,han,url,hash,sibling,heading,pill,options,download,pdf,add,on,onceReady,teardown,get,set,paint,setTitle,markBtn,modal,close,say,copy,file,linkHere,navTo,replace,inline,glyph,keys,split,samples,to2050,fourNav,parseG,fourLink,splitInput,analyze}=L;
 const sec=t=>(t/1000).toFixed(3),value=t=>(t/1000).toFixed(2).replace(/\.?0+$/,'');
 const stateLabels={idle:'待机',running:'待推进',paused:'局部停顿',miao:'言说边界',recalling:'待回调'};
 const defaults={fadeMs:8000,restMs:12000,recallMs:500};
 const programs=[
  ['pair','两格一项','勾熟漂亮','第三拍见“漂”，还不能把“漂亮”当成已写完的一项。第四拍以后再看。'],
  ['known','未完先知','疑辨明确','四格还没走完，试在第二拍就重取眼前的分辨。四格写完和判断终止分别计。'],
  ['blind','中途察觉','闷沉猛炸','头两拍不主动察看。现在点“察觉”，能取得的是哪一项？再看早先的空格是否补齐。'],
  ['priority','逻辑抢先','闷沉猛炸','先走一格感觉，再送入“疑辨明确”。原来的一项排到哪里？换成梦域再试。'],
  ['dream','梦中续行','睡颤游醒','在梦域的第一格后加入同一逻辑项。梦段先走完，逻辑项须等候。'],
  ['split','形先凋','虚实隐显','写完后过 2 秒便辨不出原形，余势到 6 秒才尽。先过 2 秒，看形与势。再与同样四字的“势先寂”对照。'],
  ['reverse','势先寂','虚实隐显','写完后已过 2 秒。势已寂，形尚在。试申请回调，再过 500 毫秒，检查是否取回。'],
  ['delay','回调迟到','勾熟漂亮','写完以后 500 毫秒形凋。此时发出同样耗时 500 毫秒的回调，按本例的先后约定，先判凋寂。'],
  ['limit','妙的边界','梦妙沉炸','第二格的【妙】指向串外。未另给所指，这段暂到这里。']
 ];
 
 const safeId=x=>x==null?'—':'#'+pad(x);
 const frame=n=>['Ⅰ','Ⅱ','Ⅲ','Ⅳ'][n]||String(n+1);
 const group=(t)=>C[t]||'待定';
 const textOrGap=t=>t.cells.map(s=>s||'·').join('');

 function clock({p}){
  let machine,s,defs={...defaults},bootPlan,source,lastError='',mode='',frames=0,program=p.get('case')||'',time=0,acc=0,rate=1;
  let saved=new Map(),pageLog=[],speed='1';
  let plan=parseG(p);
  if(!plan.ok){lastError=plan.errors.join('　');plan=analyze('勾熟漂亮')}
  bootPlan=plan;if(program&&!programs.some(row=>row[0]===program))program='';
  paint(`<div class="wrap subpage blacklab osc">
   ${heading('生成实验　02','四格时钟','',fourNav('clock'))}
   <div class="program-track"><span>选实验</span>${programs.map(([id,t])=>`<button type="button" data-lesson="${id}">${t}</button>`).join('')}</div>
   <div class="row program-blurb"><p id="lesson-guide"></p><button class="hintlink" id="how-clock">${icon('info',16)} 实验约定</button></div>
   <section class="clock-grid">
    <div class="signal">
     <div class="row osc-head">
      <div><span class="over">模型时刻</span><div id="running-time" class="clock-count">0.000 <small>s</small></div></div>
      <div class="job-stat"></div>
     </div>
     <div class="cycle-rule" aria-hidden="true">${Array.from({length:4},(_,i)=>`<div><span>${(i+1)*250} ms</span><i></i></div>`).join('')}</div>
     <div id="work-space"></div>
     <div class="console-actions row">
      <div class="actions tight"><button type="button" id="auto-clock" class="btn fill">${icon('play',16)} 运行</button>
      <button type="button" class="btn" id="tick-one" title="推进 250 毫秒">${icon('step',16)} 一拍</button>
      <button class="btn" data-advance="1000">+1 秒</button></div>
      <div class="actions tight"><select id="rate" aria-label="播放速度">${options([['0.25','¼ 倍速'],['0.5','½ 倍速'],['1','原速'],['2','2 倍速'],['4','4 倍速']],speed)}</select>
      ${ib('reset','复位本例','id="restart-clock"')}</div>
     </div>
     <div id="latest"></div>
    </div>
    <aside class="operator">
      <div class="row"><h2>调度</h2><button class="hintlink" id="clean-clock">清空时钟</button></div>
      <form id="spool"><div class="row"><input id="in-clock" type="text" maxlength="12" autocomplete="off" placeholder="四字或跨句四字" aria-label="四字输入"><button class="btn" type="submit">排入 ${icon('plus',14)}</button></div>
      <div class="row"><label><input type="checkbox" id="pre-aware" checked> 起始即察觉</label>
      <select id="sample-clock" aria-label="预置四字"><option value="">改用读例</option>${options([...samples.map(a=>a[0]),'闷沉猛炸','梦妙沉炸','在漂。亮的','酥游游的'])}</select></div></form>
      <div id="job-list"></div>
      <div class="operator-box">
       <div class="row"><button class="btn small" id="perceive">察觉</button><button class="btn small" id="rewrite">改写待填位置</button></div>
       <div class="row mark-control"><select aria-label="终止或控制" id="mark-command">
       <optgroup label="局部控制">${options(Object.keys(G.controls).map(m=>[m,m==='∅'?'∅　退出':m+'　局部控制']))}</optgroup>
       <optgroup label="终止与极限">${options(G.endings.map(m=>[m.head,m.label+'　'+m.type]))}</optgroup></select>
       <button id="stop-clock" class="btn small">施加</button><button id="resume-clock" class="btn small">继续</button></div>
       <div class="side-note" id="mark-caption"></div>
      </div>
      <div class="field-error" id="clock-error" role="status"></div>
    </aside>
   </section>
   <div class="memory-head row"><h2>一轮之后留下什么</h2><a class="textlink" href="#read/ch09s1">第 9 章　·　通达条件 ${icon('diag',14)}</a></div>
   <section class="layers">
    <div class="layer-caption"><b>L1</b> 潜意识</div><div id="l1" class="layer-values"></div>
    <div class="layer-caption"><b>L2</b> 意识</div><div id="l2" class="layer-values"></div>
    <div class="layer-caption"><b>L3</b> 前意识</div><div class="layer-values"><div id="traces"></div><div id="pending"></div></div>
   </section>
   <div class="row advance"><div class="actions tight"><button class="btn small" data-advance="250">+250 ms</button><button class="btn small" data-advance="500">+500 ms</button><button class="btn small" data-advance="2000">+2 秒</button><button class="btn small" data-advance="6000">+6 秒</button></div>
    <div class="actions tight"><button id="auto-tail" class="btn small">${icon('play',14)} 观察凋寂</button><button class="btn small" id="timing">${icon('tune',14)} 时长</button></div>
   </div>
   <p class="side-note" id="decays"></p>
   <div class="clock-low"><section class="tower">
     <div class="row"><h2>维度塔</h2><a class="hintlink" href="#read/ch05s3">第 5 章 ${icon('diag',13)}</a></div>
     <p class="side-note">退一步，观察刚才那项区别是怎样取得的。退回浅层时，时钟仍向前走。</p>
     <div class="actions tight"><button id="raise" class="btn small">${icon('up',15)} 退一步观察</button><button id="lower" class="btn small">${icon('down',15)} 回前一层</button></div>
     <div id="layers"></div>
    </section>
    <section class="tick-history"><div class="row"><h2>运行记录</h2><div class="actions tight"><button class="hintlink" id="recap">${icon('save',15)} 导出记录</button>${ib('share','复制本例的起点','id="link-clock"',16)}</div></div>
     <p class="side-note">新事件在前。保留的记录可供复核，不能从这里恢复已经凋去的痕迹。</p><div id="event-log"></div>
    </section>
   </div></div>`);
  let timer=$('#running-time'),pace=$('#rate'),field=$('#work-space'),run=$('#auto-clock'),tail=$('#auto-tail'),current=$('#in-clock'),problem=$('#clock-error'),mark=$('#mark-command'),log=$('#event-log');
  function warning(msg){lastError=msg||'';problem.innerHTML=msg?`<div>${h(msg)}</div>`:''}
  function handle(z,fast=false){
   s=z;if(!s.ok){pause();warning(s.errors.join('　'));if(fast)say(s.errors[0]);return false}
   warning('');if(s.events.length){
    pageLog.push(...s.events);
    if(pageLog.length>1200)pageLog.splice(0,pageLog.length-1200)
   }
   if(!fast)show();
   return true
  }
  function enter(z,aware=true,fast=false){
   if(!z.ok){warning(z.errors.join('　'));return false}
   let out=machine.enqueue(z,{aware});
   if(out.ok)saved.set(out.lastId,{z,original:z.text,breaks:z.constraints.breaks||[]});
   return handle(out,fast)
  }
  function parsed(){
   let u=splitInput(current.value);
   if(source?.text===u.text&&(source.constraints.breaks||[]).join()===u.breaks.join())return source;
   return analyze(u.text,u.breaks)
  }
  function rewind(z,pre=true){
   pause();saved.clear();pageLog=[];s=(machine=G.create(defs)).state();source=z;warning('');
   current.value=split(z.text).map((c,i)=>c+((z.constraints.breaks||[]).includes(i+1)?'。':'')).join('');
   if(pre)enter(z,$('#pre-aware').checked,true);
   $('#sample-clock').value=''
  }
  function lesson(id){
   program=id;defs={...defaults};$('#pre-aware').checked=id!=='blind';
   const demo=programs.find(e=>e[0]===id),z=demo?analyze(demo[2]):bootPlan;
   if(id==='split')defs={fadeMs:2000,restMs:6000,recallMs:500};
   if(id==='reverse')defs={fadeMs:6000,restMs:2000,recallMs:500};
   if(id==='delay')defs={fadeMs:500,restMs:4000,recallMs:500};
   rewind(z);
   if(id==='known'||id==='blind')handle(machine.tick(2),true);
   if(id==='priority'||id==='dream'){handle(machine.tick(),true);enter(analyze('疑辨明确'),true,true)}
   if(['delay','reverse','split'].includes(id))handle(machine.tick(4),true);
   if(id==='reverse')handle(machine.advance(2000),true);
   if(id==='delay')handle(machine.recall(s.lastId),true);
   if(id==='limit')handle(machine.tick(2),true);
   if(demo)replace(url('clock',{case:id}));else if(z.ok)replace(fourLink(z,'clock'));
   $('#lesson-guide').textContent=demo?demo[3]:'按一拍走一格。先看四格怎样写满，再让时间过去，比较留下的形与势。';
   $$('[data-lesson]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lesson===id));show()
  }
  function show(){
   let j=s.current,t=s.L2,last=s.log.at(-1),n=j?.index??(s.L2.id&&s.last?.index||0),waiting=j?.waitingForPair&&j.aware,blocked=s.unknown||j?.paused;
   timer.innerHTML=sec(s.timeMs)+' <small>s</small>';
   $('.job-stat').innerHTML=`<span class="dark-flag ${s.unknown?'critical':''}">${h(s.unknown?'妙 → ??':mode?'播放中':s.phase==='idle'&&s.last?'一轮已过':stateLabels[s.phase]||s.phase)}</span>
    <div>${j?`${safeId(j.id)}　${h(group(j.domain))}　${j.index}/4`:s.last?'上轮 '+safeId(s.last.id):'每拍 250 ms'}</div>`;
   $$('.cycle-rule>div').forEach((el,i)=>el.classList.toggle('lit',n>i));
   field.innerHTML=`<div class="memory-slots">${t.cells.map((c,i)=>{
     let reached=i<n,waiting=!!j&&i===n,dim=!c&&reached;
     return `<div class="memory-cell ${c?'clear':waiting?'next':dim?'blind':''}">
     <span>${c?h(c):dim?'·':''}</span><small>${c?(j?.waitingForPair&&i===j.index-1?'待合读':'可读'):waiting?'待写':dim?'无可读项':frame(i)}</small></div>`
    }).join('')}</div>`;
   run.innerHTML=mode?icon('pause',16)+' 暂停播放':icon('play',16)+' 运行';
   run.disabled=!mode&&!((!blocked&&j)||s.pending.length);
   tail.disabled=!mode&&!s.L3.length&&!s.pending.length;
   tail.innerHTML=mode?icon('pause',14)+' 暂停':icon('play',14)+' 观察凋寂';
   $('#latest').innerHTML=`<span class="over">${s.unknown?'未知':waiting?'待合读':last?h(last.label):'待机'}</span><p>${s.unknown?inline('【妙】指向【??】。此例没有另接材料，所指暂缺。另起一轮不会补全上一轮。'):waiting?'首格已写入，“漂亮”还没有写完。在这两格之间，排入的任务须等候。':inline(last?.note||'排入四个字，或选一项上方的实验。',false,false)}</p>`;
   let notice=$('#perceive');notice.disabled=!j||s.unknown;notice.textContent=j?.aware?'停止主动察看':'察觉';
   $('#rewrite').disabled=!j||!j.aware||s.unknown;
   $('#resume-clock').disabled=!blocked;$('#resume-clock').textContent=s.unknown?'另起':'继续';
   updateStop();jobs();memory();tower();historyPane()
  }
  function updateStop(){
   let v=mark.value,dsc=G.controls[v]||G.endings.find(e=>e.head===v).note;
   $('#mark-caption').innerHTML=inline(dsc,false,false);
   $('#stop-clock').disabled=!s.current&&!(s.L3.length&&['凋','寂'].includes(v))
  }
  function jobs(){
   let list=[s.current,...s.queue].filter(Boolean);
   $('#job-list').innerHTML=list.length?list.map((j,i)=>{
    let item=saved.get(j.id),txt=item?.z.text||'',br=item?.breaks||[];
    return `<div class="queue-item"><span>${i?'等待':'当前'}　${safeId(j.id)}</span><b>${h(j.aware?split(txt).map((c,j)=>c+(br.includes(j+1)?'。':'')).join(''):'····')}</b><span>${group(j.domain)}</span><span>${j.index}/4</span></div>`
   }).join(''):'<p class="side-note">没有待运行项，可再排入一组。</p>'
  }
  function meter(p,label){
   let fraction=clamp(p*100,0,100);return `<div class="fade-meter"><span>${label}</span><i><b style="width:${fraction.toFixed(3)}%"></b></i><span>${p>0&&fraction<1?'&lt;1':Math.round(fraction)}%</span></div>`
  }
  function memory(){
   $('#l1').innerHTML=`<strong>${s.L1.count} 格</strong><p>只显示计数，不逐字读出。</p>`;
   $('#l2').innerHTML=`<strong>${s.L2.used} / 4</strong><p>本轮可读的字位　<span class="l2-mini">${h(textOrGap(s.L2))}</span></p>`;
   $('#traces').innerHTML=s.L3.length?s.L3.map(t=>`<div class="trace-item">
    <div class="trace-name"><b>${safeId(t.id)}　${t.retrievable?h(textOrGap(t)):'····'}</b><span>${t.phase==='faded'?'形已凋':t.phase==='quiet'?'势已寂':t.partial?'部分可读':'保留中'}　·　${value(t.ageMs)} s</span></div>
    <div class="fade-bars">${meter(t.form,'形')}${meter(t.drive,'势')}</div>
    <div class="actions tight">
     <button class="btn small" data-recall="${t.id}" ${t.retrievable?'':'disabled'}>调回</button><button class="btn small" data-rerun="${t.id}">另起</button>
    </div></div>`).join(''):`<div class="row"><p>${s.last?'当前没有尚可保留的痕迹。':'一轮结束后，形与势在这里分别计时。'}</p>${s.last?`<button class="btn small" data-rerun="${s.last.id}">用上次输入另起</button>`:''}</div>`;
   $('#pending').innerHTML=s.pending.map(t=>`<p>${safeId(t.id)} 的回调还要 ${Math.max(0,t.dueMs-s.timeMs)} ms。 <button class="textlink" data-advance="${Math.max(0,t.dueMs-s.timeMs)}">推进到这里 ${icon('right',14)}</button></p>`).join('')+
   (s.recalled?`<p>上次调回　${sec(s.recalled.timeMs)} s　${safeId(s.recalled.id)}　${h(textOrGap(s.recalled))}</p>`:'')+
   (s.log.at(-1)?.type==='recall-miss'?'<p>回调到时，形已先凋。可用输入记录另起一轮。</p>':'');
   $('#decays').textContent='新存入的痕迹按 '+value(s.settings.fadeMs)+' 秒形凋、'+value(s.settings.restMs)+' 秒势寂演示。回调等候 '+s.settings.recallMs+' 毫秒。调整时长不改变已存的痕迹。'
  }
  function tower(){
   $('#raise').disabled=!s.L2.used&&s.depth<2||s.depth>=33;$('#lower').disabled=s.depth<2;
   $('#layers').innerHTML=s.tower.slice().reverse().map(t=>`<div><span>维 ${t.depth}</span><p>${inline(t.question,false,false)}</p></div>`).join('')+`<div><span>维 1</span><p>眼前的一次分辨　${h(textOrGap(s.L2))}</p></div>`
  }
  function historyPane(){
   let y=log.scrollTop;log.innerHTML=s.log.slice().reverse().map(t=>`<div><time>${sec(t.timeMs)}</time><span>${safeId(t.id)}</span><b>${h(t.label)} ${h(t.char||'')}</b><p>${inline(t.note,false,false)}</p></div>`).join('')||'<p class="side-note">尚无活动。</p>';
   if(y>18)log.scrollTop=y;$('#recap').disabled=!s.log.length
  }

  function pause(){if(frames)cancelAnimationFrame(frames);frames=0;mode=''}
  function play(kind){
   if(mode){pause();show();return}
   mode=kind;time=performance.now();acc=0;show();
   const frame=t=>{
    if(!mode)return;
    acc+=Math.max(0,Math.min(625,t-time))*rate;time=t;
    let dirty=false;
    while(acc>=250&&mode){
     if(!handle(machine.tick(),true))break;
     dirty=true;acc-=250;
     let stalled=s.current?.paused||s.unknown;
     if(stalled&&!s.pending.length&&(mode!=='tail'||!s.L3.length)||!s.current&&!s.queue.length&&!s.pending.length&&!(mode==='tail'&&s.L3.length))pause()
    }
    if(dirty)show();if(mode)frames=requestAnimationFrame(frame);
   };frames=requestAnimationFrame(frame)
  }
  function edit(){
   let j=s.current,item=saved.get(j.id);
   if(!item||!j.aware)return;
   modal('改写尚未填入的位置',`<div class="manual"><p>${h(item.z.text)}　已走 ${j.index} 拍。改动不能重新切分已经写下的字。</p>
    <form id="edit-step" class="actions"><select aria-label="改写位置" id="slot-no">${options(split(item.z.text).map((c,i)=>[i,'第 '+(i+1)+' 格　'+c]).slice(j.index))}</select>
     <input type="text" maxlength="2" id="slot-val" placeholder="一个汉字" aria-label="改写成一个汉字" required>
     <button class="btn fill">写定</button></form><div id="step-alert" class="smalltext" role="status"></div></div>`,{focus:'#slot-val'});
   $('#edit-step').onsubmit=e=>{
    e.preventDefault();let i=+$('#slot-no').value,c=$('#slot-val').value,z=machine.write(i,c);
    if(!z.ok){$('#step-alert').textContent=z.errors.join('　');return}
    let a=split(item.z.text);a[i]=c;item.z={...item.z,text:a.join('')};saved.set(j.id,item);close();handle(z)
   }
  }
  function timing(){
   modal('凋寂与回调的时间',`<form class="manual" id="clock-opts"><p>单位为毫秒。本页可设 0 到 60,000。三项均为演示参数，不能据此估计人的记忆时长。</p>
   <div class="timing-grid">${['fadeMs','restMs','recallMs'].map((k,i)=>`<label>${['形凋','势寂','回调等候'][i]}<input type="number" name="${k}" min="0" max="60000" step="1" value="${defs[k]}" required></label>`).join('')}</div>
   <div class="actions"><button class="btn fill">用于后续</button><button class="btn" type="button" id="new-period">按此重新开始</button></div></form>`);
   function params(){let x=Object.fromEntries(new FormData($('#clock-opts')));return Object.fromEntries(Object.entries(x).map(([k,v])=>[k,among(v,0,60000)]))}
   $('#clock-opts').onsubmit=e=>{e.preventDefault();defs=params();close();handle(machine.configure(defs))};
   $('#new-period').onclick=()=>{if(!$('#clock-opts').reportValidity())return;let z=parsed();if(!z.ok){say('请先改正四字输入，再另开一轮。');return}defs=params();close();manual(z,'已按新时长另开一轮。')}
  }
  function manual(z,blurb){
   program='';bootPlan=z;rewind(z);replace(fourLink(z,'clock'));$$('[data-lesson]').forEach(el=>el.setAttribute('aria-pressed','false'));
   $('#lesson-guide').textContent=blurb;show()
  }
  function explain(){
   modal('四格时钟的约定',`<div class="manual">
    <p>这是作者所设架构中的一次运算。四格满载用一秒，一拍 250 毫秒。页面可以慢放，也可手动走拍。播放速度不改模型时间。连续运行在当前队列和回调走完时停住，另点“观察凋寂”才看它继续。</p>
    <p>起初关闭主动察看，只看得到已运行的格数。中途开始察觉，只能指认当时的一项。输入栏留着供复算的原字，不能把它当作从第一层读到的内容。</p>
    <p>已排入的逻辑项可以抢在感觉项前面。梦段与“漂亮”的两格之间不插队。暂停播放只停界面计时，用${glyph('停')}才给模型施加停顿。</p>
    <p>调回取已有的痕迹，另起用输入重跑。回调抵达时先检查形与势，再判断能否取出，最后写下一格。回到浅层与把时钟倒转也须分开。</p>
    <div class="actions"><a href="#read/ch09s1" class="textlink">三层通达 ${icon('diag',14)}</a><a href="#read/ch09s6" class="textlink">重新生成 ${icon('diag',14)}</a><a href="#study/gates?view=program" class="textlink">另看三线实现 ${icon('diag',14)}</a><a href="#read/apC" class="textlink">终止的层次 ${icon('diag',14)}</a></div></div>`)
  }
  $('#spool').onsubmit=e=>{e.preventDefault();pause();let z=parsed();if(enter(z,$('#pre-aware').checked))say('已排入 '+safeId(s.lastId));else show()};
  $('#sample-clock').onchange=e=>{if(e.target.value)current.value=e.target.value};
  $('#timing').onclick=()=>{pause();show();timing()};$('#how-clock').onclick=()=>{pause();show();explain()};
  pace.onchange=()=>rate=+pace.value;mark.onchange=updateStop;
  $('#recap').onclick=()=>{
   pause();show();
   let body=['# 四格时钟　运行记录','','《意识生成器：基于字素的意识生成理论》配套演算','', '每格 250 ms。本记录按发生先后排列。时间仅适用于本次模拟。', '本例起点　'+hash().full,'','## 事件','','|模型秒|任务|操作|说明|','|---:|---:|---|---|',
    ...pageLog.map(t=>'|'+sec(t.timeMs)+'|'+safeId(t.id)+'|'+t.label+(t.char?'　'+t.char:'')+'|'+t.note+'|'),
    '','## 末次快照','','模型时刻 '+sec(s.timeMs)+' 秒。观察层 '+s.depth+'。第一层只列计数 '+s.L1.count+'。第二层可读 '+textOrGap(s.L2)+'。','',...s.L3.map(t=>safeId(t.id)+'　形 '+t.form.toFixed(3)+'　势 '+t.drive.toFixed(3)+'　'+(t.retrievable?'可调':'不可调')+'  '),'','最多保留近期 1200 件事件。回看记录和实际回调分开。'].join('\n');
   file('四格时钟 · '+source.text+' · '+s.timeMs+'ms.md',body)
  };
  $('#link-clock').onclick=()=>linkHere(hash().full);
  run.onclick=()=>play('jobs');tail.onclick=()=>play('tail');
  on(main,'click',e=>{
   let el=e.target.closest('button');if(!el)return;
   let a=el.dataset,id=el.id;
   if(a.lesson){lesson(a.lesson);return}
   let act=()=>{
    if(a.advance!==undefined)return machine.advance(+a.advance);
    if(a.recall)return machine.recall(+a.recall);
    if(a.rerun){
     let z=machine.rerun(+a.rerun);if(z.ok)saved.set(z.lastId,{...saved.get(+a.rerun)});return z
    }
    if(id==='tick-one')return machine.tick();
    if(id==='perceive')return machine.notice(!s.current.aware);
    if(id==='stop-clock')return machine.stop(mark.value);
    if(id==='resume-clock')return machine.resume();
    if(id==='raise')return machine.retreat();
    if(id==='lower')return machine.returnTo()
   };
   let v=act();
   if(v){pause();let ok=handle(v);if(!ok){show();say(v.errors[0]);return}if(a.recall&&s.pending.length)say('已申请回调，请推进时钟。');if(a.rerun)say('另起 '+safeId(s.lastId)+'，推进一拍开始。')}
   if(id==='clean-clock'){rewind(source,false);show();say('时钟和本次记录已清空')}
   if(id==='restart-clock'){if(program)lesson(program);else manual(bootPlan,'从本轮的四字输入重新开始。')}
   if(id==='rewrite'){pause();show();edit()}
  });
  on(document,'visibilitychange',()=>{if(document.hidden&&mode){pause();show()}});teardown(pause);
  let initError=lastError;if(!program&&!p.has('text'))program='pair';lesson(program);if(initError)warning(initError+' 已载入示例。')
 }
 add('clock','四格时钟',clock)
})(Lab);
