'use strict';
((L)=>{
 const {B,G,$,$$,root,main,popup,h,pad,clamp,among,icon,ib,uniq,norm,url,hash,sibling,heading,pill,options,pdf,add,on,teardown,get,set,paint,setTitle,markBtn,modal,close,say,copy,file,linkHere,navTo,replace,inline,glyph,links,find}=L;
 const S=Study,M=StudyModels;
 const decks=[
  ['readout','读出与写入','06','改动一个普通格，能否看出末格的数从何而来？'],
  ['languages','三种终局','09','只看输出，分得清重复、承诺和自行停下吗？'],
  ['projection','记录与投影','05 · 07','同一句“你别等我”，保留多少才知道停在哪儿？'],
  ['matching','转折配对','10 · F','放宽一点容许误差，为什么命中与误差会一起增加？'],
  ['stage','排练厅','14','只改落地的脚，上面那条腿会显得轻些吗？'],
  ['gates','字素试算','06 · G','两问都答了。最后一位由哪一条指令改写？'],
  ['stream','识的来路','04','一次只写，一次先读再写。同一个末值，少了什么？'],
  ['mirror','镜像与封识','11','还要能单独调用一路。两声相同的话，最少须分几种记录？'],
  ['generate','精准生成','12','乙松手，甲就接住了吗？试着加上第三个支点。']
 ];
 const source=(id,title,cls='textlink')=>`<a href="#read/${h(id)}" class="${cls}">${h(title)} ${icon('right',15)}</a>`;
 const chooser=(key,label,items,cur)=>`<label class="bench-choice"><span>${h(label)}</span><select id="${key}">${options(items,cur)}</select></label>`;
 const rail=(key,title,items,v)=>`<div class="bench-rail"><div class="rail-title">${h(title)}</div><div role="group" aria-label="${h(title)}">${items.map(([x,label])=>`<button type="button" class="tab" data-${key}="${h(x)}" aria-pressed="${x===v}">${h(label)}</button>`).join('')}</div></div>`;
 const aside=(title,t,more='')=>`<section class="lab-explain"><h2>${title}</h2><p>${t}</p>${more}</section>`;
 const iRead=(p,key,n,min,max)=>p.has(key)&&/^\d+$/.test(p.get(key))?among(p.get(key),min,max):n;
 function saves(link,title,desc=''){return markBtn(link,title,desc,'研究室')+ib('link','复制实验链接','data-study-share')}
 function space(k,lead,html){
  const deck=decks.find(d=>d[0]===k);
  setTitle(deck[1]);
  paint(`<div class="wrap subpage blacklab bench" data-bench="${k}">
   <div class="row bench-nav"><a class="hintlink" href="#study">${icon('left',16)} 研究室</a><nav class="tabs" aria-label="实验切换">${decks.map(d=>pill('#study/'+d[0],d[1],k===d[0])).join('')}</nav></div>
   ${heading('实验 '+pad(decks.indexOf(deck)+1),deck[1],lead,'<div class="actions tight" id="bench-save"></div>')}
   ${html}
  </div>`);
  const share=()=>linkHere();
  on(main,'click',e=>{if(e.target.closest('[data-study-share]'))share()});
  return (params,desc)=>{let u=url('study/'+k,params);replace(u);$('#bench-save').innerHTML=saves(u,deck[1],desc)}
 }
 function histograph(i){
  let drawing;
  if(i===0)drawing=`<path d="M26 55H190M98 55V94H226" stroke="#4c6052" fill="none"/><circle cx="66" cy="55" r="31" stroke="var(--green)" fill="none"/><ellipse cx="66" cy="55" rx="31" ry="13" fill="none" stroke="var(--green)" transform="rotate(-34 66 55)"/><circle cx="91" cy="37" r="4" fill="var(--green)"/><path d="M98 55H155" stroke="white"/><g fill="#0c110e" stroke="currentColor"><rect x="152" y="39" width="32" height="32"/><rect x="207" y="39" width="32" height="32"/></g><g font-size="19" text-anchor="middle" font-family="var(--mono)"><text x="168" y="62" fill="var(--red)">0</text><text x="223" y="62" fill="white">1</text></g>`;
  if(i===1)drawing=Array.from({length:8},(_,j)=>`<text x="${36+j*27}" y="36" fill="#e8ebe6">刻</text><text x="${36+j*27}" y="68" font-family="var(--mono)" fill="${j?'var(--red)':'var(--green)'}">×</text>${j===4?'<circle cx="144" cy="92" r="6" fill="var(--green)"/>':`<path d="M${30+27*j} 92h12" stroke="#69766e"/>`}`).join('');
  if(i===2)drawing=`<path d="M22 62H244" stroke="#405447"/>`+[0,1].map(j=>[1,2,3,4].map(n=>`<rect x="${24+(n-1)*55}" y="${25+j*45}" height="30" width="50" stroke="${[1,j?2:4].includes(n)?(n===1?'white':j?'var(--red)':'var(--green)'):'#37463a'}" fill="${[1,j?2:4].includes(n)?(n===1?'#cfd9d8':j?'#94302f':'#1d7c3b'):'none'}"/>`).join('')).join('');
  if(i===3)drawing=`<path d="M20 30H245M20 91H245" stroke="#526559" fill="none"/>`+[33,96,159,222].map((x,j)=>`<circle cx="${x}" cy="30" r="5" fill="white"/>${j<3?`<path d="M${x} 35L${x+8} 86" stroke="var(--green)" stroke-width="1.5"/><circle cx="${x+8}" cy="91" r="5" fill="var(--green)"/>`:''}`).join('')+`<g fill="var(--red)"><circle cx="85" cy="91" r="5"/><circle cx="241" cy="91" r="5"/></g>`;
  if(i===4)return '<div class="bench-art dancer-sample">'+L.newStudio.poseSvg('tip','all','set',true)+'</div>';
  if(i===5)drawing=`<g stroke="#567665"><path d="M20 30H246 M20 62H246 M20 94H246"/></g>`+[0,1,2,3,4].map((v)=>[0,1,2].map(j=>`<circle cx="${40+47*v}" cy="${30+j*32}" r="8" fill="${['110','101','111','100','110'][v][j]==='1'?(j===2?'var(--green)':'white'):'#0e1c12'}" stroke="${j===2?'var(--green)':'white'}"/>`).join('')).join('');

  if(i===6)drawing='<g fill="none" stroke="#617568"><path d="M18 87H247 M53 87V72 M133 87V72 M213 87V72"/></g>'+['态','刻','态'].map((t,j)=>'<g transform="translate('+(53+j*80)+' 50)" fill="'+(j===1?'var(--red)':'var(--green)')+'"><rect x="-22" y="-22" width="44" height="44" stroke="currentColor" fill="#101713"/><text y="8" font-size="23">'+t+'</text><text y="57" font-size="15" font-family="var(--mono)">'+(j===0?'0':'1')+'</text></g>').join('');
  if(i===7)drawing='<g fill="none" stroke="#85a38d"><path d="M33 36H84L134 62 184 88H233 M33 88H84L134 62 184 36H233"/><circle cx="134" cy="62" r="29" stroke="var(--green)"/><circle cx="134" cy="62" r="5" fill="var(--green)"/><circle cx="33" cy="36" r="5" fill="white"/><circle cx="33" cy="88" r="5" fill="white"/><circle cx="233" cy="36" r="5" fill="white"/><path d="M226 81l14 14m0-14l-14 14" stroke-width="2" stroke="var(--red)"/></g>';
  if(i===8)drawing=[0,1,2,3,4].map(j=>Array.from({length:12},(_,k)=>'<rect x="'+(25+18*k)+'" y="'+(24+16*j)+'" width="15" height="11" stroke="'+(k>=4?'#aebcb3':k<j?'var(--green)':'var(--red)')+'" fill="'+(k>=4?'#7c9583':k<j?'var(--green)':'none')+'"/>').join('')).join('');
  return `<svg viewBox="0 0 266 124" aria-hidden="true" class="bench-art" text-anchor="middle"><g>${drawing}</g></svg>`
 }
 function excerpt(u,i){
  for(let k=Math.max(i+1,0);k<u.body.length;k++){
   let [kind,s]=u.body[k];
   if(kind==='sec')break;
   if(!['p','example','ex','quote','talk'].includes(kind)||!s.trim())continue;
   if(kind==='talk')s=u.body[k][3]+'　'+s;
   if(s.length<215)return inline(s);
   const line=L.plain(s);
   let z=line.slice(0,189),j=Math.max(...['。','？','！'].map(e=>z.lastIndexOf(e)));
   return h(j>35?z.slice(0,j+1):Array.from(line).slice(0,155).join('')+'…')
  }
  return inline(u.body[i]?.[1]||u.name);
 }
 function laboratory({p}){
  let part=iRead(p,'part',0,0,B.parts.length),filter=(p.get('q')||'').slice(0,40);
  let points=S.guide.map(([id,section,i,title,note],idx)=>{
    const ref=links.get(section)||links.get(id+'~'+i)||links.get(id),{u,page}=ref;
   return {id,section,i,title,note,ref,u,page,idx,key:ref.id,match:norm([title,note,u.name,u.label,ref.section,ref.text].join(' ')).replace(/[【】]/g,'')}
  });
  paint(`<div class="wrap subpage blacklab bench mainlab">
   ${heading('字素与经验','研究室','把两种可能放在一起，改动一个条件，看原来相同的结果从哪一步开始分开。',`<div class="actions">${source('apF','附录 F')}${source('apG','附录 G')}</div>`)}
   ${L.machinePortal(true)}
   <div class="bench-grid">${decks.map(([id,title,ch,lead],i)=>`<a href="#study/${id}"><div class="row"><small>${pad(i+1)}</small>${icon('diag',21)}</div>${histograph(i)}<h2>${title}</h2><p>${lead}</p></a>`).join('')}</div>
   ${L.jointInlet()}
   <section id="questions"><div class="row"><h2>逐章研讨 <small class="mono" id="q-count"></small></h2>
   <div class="bench-q-search">${icon('search',18)}<input type="search" aria-label="筛选研讨题" maxlength="40" placeholder="找一个问题或字素" id="q-key" value="${h(filter)}"></div></div>
   <div class="tabs" role="group" aria-label="按部筛选">${[[0,'全部'],...B.parts.map(a=>[a.n,a.name.split(' ')[0]])].map(([k,n])=>`<button type="button" class="tab" data-part="${k}" aria-pressed="${k===part}">${n}</button>`).join('')}</div>
   <div id="q-list"></div></section>
  </div>`);
  function render(){
   const term=norm(filter).replace(/[【】]/g,'');
   const visible=points.filter(v=>(!part||part===v.u.part)&&(!term||find(term,v.match)>=0));
   $('#q-count').textContent=pad(visible.length)+' / '+points.length;
   $('#q-list').innerHTML=visible.map(({id,ref,idx,u,title,key,note,page})=>{
    const go=`<a class="hintlink" href="#read/${key}">${h(u.label)}　${h(u.name)} ${icon('diag',15)}</a>`;
    if(id==='ch18')return `<a href="#read/ch18" class="bench-wake"><span>${pad(idx+1)}</span><b>醒。</b><small>第18章　${icon('right',15)}</small></a>`;
    return `<details class="bench-q" data-q="${idx+1}"><summary><span>${pad(idx+1)}</span><strong>${inline(title,false,false)}</strong><small>${h(u.label)}</small>${icon('plus')}</summary>
      <div class="q-content"><div><p>${inline(note)}</p><div class="actions">${go}${pdf(page,'书页 '+B.labels[page-1])}${markBtn('#read/'+key,title,note,'研讨')}</div></div>
      <div class="q-fragment"><span>${h(ref.section)}</span><blockquote>${excerpt(u,ref.i)}</blockquote>${source(key,'连同上下文读','hintlink')}</div></div></details>`
   }).join('')||`<div class="bench-empty">没有找到相应的题目。<button id="all-questions" class="textlink">查看全部</button></div>`;
   $$('[data-part]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.part===part)));
   replace(url('study',{part:part||null,q:filter||null}))
  }
  on($('#q-key'),'input',e=>{filter=e.target.value;render()});
  on(main,'click',e=>{
   let b=e.target.closest('[data-part],#all-questions');if(!b)return;
   if(b.id){part=0;filter='';$('#q-key').value=''}else part=+b.dataset.part;
   render()
  });
  render()
 }


 function readout({p}){
  let config={initial:p.get('initial')==='-'?'-':'+',sequence:M.recipes.some(v=>v[0]===p.get('case'))?p.get('case'):'Z-write-Z',first:p.get('first')==='0'?'0':'1',x:p.get('x')==='1'?'1':'0'};
  let step=iRead(p,'step',99,0,99);
  let {initial,sequence,first,x}=config;
  const save=space('readout',inline('在本书的操作约定里，读出只用【态】，写入只用【刻】。先测一个量子比特，再比较抄录与复测。'),`
   <section class="bench-controls">
    ${chooser('trial-kind','读写次序',M.recipes,sequence)}
    ${chooser('trial-ini','初态',[['+','|+⟩'],['-','|−⟩']],initial)}
    ${chooser('trial-start','第一次 Z 读数',['0','1'],first)}
    <div id="x-branch">${chooser('trial-end','X 读数',['0','1'],x)}</div>
    <button class="btn small" id="trial-compare">${icon('flips',18)}<span>对照</span></button>
   </section>
   <div class="lab-grid trace-grid"><section class="lab-instr"><div class="row lab-caption"><h2>读写次序</h2><span id="trace-count" class="micro"></span></div><div id="trace-code"></div></section>
    <section class="lab-instr lab-output"><div class="row lab-caption"><h2>寄存格</h2><span class="micro">q 量子位　c d e 普通格</span></div>
    <div id="trace-bits"></div><p id="trace-exp" role="status"></p>
    <div class="row"><span class="micro" id="trace-tally"></span><div class="actions tight">
     ${ib('reset','回到制备','id="trace-reset"')}${ib('left','退一步','id="trace-before"')}<button id="trace-next" class="btn small fill">下一步 ${icon('right',16)}</button></div></div></section>
   </div>
   <div class="lab-grid bench-more">
    <div><div class="row"><h2>全程分支</h2>${ib('save','保存本组全部分支 CSV','id="trial-csv"')}</div><div id="trace-branches"></div><p class="side-note">每行是按所选程序走完的一条支路。概率从该次制备起算，选取一行可查看相应读数。</p></div>
    <div id="trace-conclusion"></div>
   </div>
   <div class="row lab-cite"><span>采用书中理想投影测量，假设登记准确、格子间无串扰。X 读数 0、1 分别约定为正、负态。</span>
    <div class="actions">${source('ch06t1','表 6.1　可逆实现')}${source('ch06s5','相同答数与不同余态')}</div></div>`);
  let model;
  function setup(){
   model=M.selectTrials(S.trials,config);let {plan,row,basis,all,label}=model;
   step=Math.min(step,plan.length-1);
   $('#trial-kind').value=row.sequence;$('#trial-start').value=row.first;$('#trial-end').value=config.x;
   $('#x-branch').hidden=basis!=='X';
   $('#trial-compare span').textContent=basis==='X'?'对照复测':basis==='Z'?'改为抄格':'改为复测';
   $('#trace-code').innerHTML=plan.map((item,j)=>`<button data-step="${j}"><span>${pad(j)}</span>${j?`<code>${inline(item.line,false,false)}</code>`:'<span>制备　'+ket(row.initial)+'</span>'}</button>`).join('');
   $('#trace-branches').innerHTML=`<div class="branch-label"><span>初测</span><span>c</span><span>d</span><span>e</span><span>概率</span></div>${all.map((v,j)=>`<button class="branch" data-branch="${j}" aria-pressed="${v===row}" aria-label="初测 ${v.first}，终值 ${v.c} ${v.d} ${v.e}，概率 ${v.probability}"><span>${v.first}</span><span>${v.c}</span><span>${v.d}</span><span>${v.e}</span><span>${v.probability}</span></button>`).join('')}`;
   let prompt=basis==='X'?'还分得出初态吗？':model.write?'改 c，末格为何跟着变，或不变？':'三个数相同，算三份证据吗？';
   let note=basis==='X'?`另取一份新制备，直接测 X，所选的 ${ket(row.initial)} 确定给出 ${row.initial==='+'?0:1}。若先测 Z 再测 X，正、负两种制备都给出同样的四条等概率支路。先问过什么，会改变后来还能问到什么。`:
     model.write?`先测得 ${row.first}，再把普通格改成 ${row.c}。从 c 抄，末格便是 ${row.c}。按 Z 复测同一个 q，末格仍是 ${row.first}。选“${basis==='Z'?'改为抄格':'改为复测'}”，可以看见两条路在最后一步分开。`:
     '三个格子都可追到同一次制备。只抄两遍或另作一次同基复测，三格都只会是 000 或 111。要查末格的来路，试在第一次读出之后单独改写 c。';
   $('#trace-conclusion').innerHTML=aside(prompt,note,`<div class="actions"><button class="btn small" id="trace-alt">${basis==='X'?'换另一种初态':model.write?'去掉改写':'加一次改写'} ${icon('right',16)}</button></div>`);
   draw()
  }
  function ket(v){return '<span class="ket">|'+(v==='-'?'−':v)+'⟩</span>'}
  function draw(){
   const {row,plan,label}=model;let t=plan[step];
   $('#trace-count').textContent='步骤 '+step+' / '+(plan.length-1);
   $$('[data-step]').forEach((q,i)=>{q.setAttribute('aria-pressed',String(i===step));q.classList.toggle('later',i>step)});
   $('#trace-exp').innerHTML=h(t.caption);
   $('#trace-bits').innerHTML=['q','c','d','e'].map((key,i)=>{
    let sign=t.from===key?'read':t.to===key?'write':'';
    let field=t[key]===''?'·':i?t[key]:ket(t.q);
    return `<div class="t-cell ${sign}"><span>${key}</span><b>${field}</b><small>${sign==='read'?'读出':sign==='write'?'写入':!step&&!i?'初态':t[key]===''?'空':'　'}</small></div>`
   }).join('');
   $('#trace-tally').textContent='读 '+t.reads+'　写 '+t.writes+'　量子测量 '+t.measures;
   $('#trace-before').disabled=$('#trace-reset').disabled=step===0;$('#trace-next').disabled=step===plan.length-1;
   save({case:config.sequence,initial:row.initial,first:row.first,x:model.basis==='X'?config.x:null,step},label+' · 初测 '+row.first+' · 步骤 '+step)
  }
  on(main,'change',e=>{
   const key={'trial-ini':'initial','trial-start':'first','trial-end':'x','trial-kind':'sequence'}[e.target.id];
   if(key){config[key]=e.target.value;step=99;setup()}
  });
  on(main,'click',e=>{
   let b=e.target.closest('button');if(!b)return;
   let s=b.dataset,{write,basis,all,row}=model;
   if(s.step!=null)step=+s.step;
   else if(b.id==='trace-next')step=Math.min(step+1,model.plan.length-1);
   else if(b.id==='trace-before')step=Math.max(step-1,0);
   else if(b.id==='trace-reset')step=0;
   else if(b.id==='trial-csv')return file('读出与写入-'+row.sequence+'.csv','\uFEFF初态,次序,初测,c,d,e,支路概率\r\n'+all.map(t=>[t.initial==='+'?'正':'负',t.sequence,t.first,t.c,t.d,t.e,t.probability].join(',')).join('\r\n'),'text/csv;charset=utf-8');
   else if(b.id==='trial-compare'){
    config.sequence=write?basis==='Z'?'Z-write-copy':'Z-write-Z':basis==='Z'?'Z-copy':'Z-Z';step=99;return setup()
   }else if(b.id==='trace-alt'){
    if(basis==='X'){$('#trial-ini').value=config.initial=row.initial==='+'?'-':'+'}
    else config.sequence=write?basis==='Z'?'Z-Z':'Z-copy':basis==='Z'?'Z-write-Z':'Z-write-copy';
    step=99;setup();$('.bench-controls').scrollIntoView({block:'start'});return
   }else if(s.branch!=null){let a=all[+s.branch];config.first=a.first;if(basis==='X')config.x=a.e;step=99;setup();$('#trace-code').scrollIntoView({block:'nearest'});return}
   else return;
   draw()
  });
  setup()
 }


 function languages({p}){
  const count=10,langs=['中文系统','英语系统','日语系统'],tags=['同字复现','一次资格','花期结束'];
  let stop=iRead(p,'stop',8,0,count),self=iRead(p,'self',5,0,count),step=iRead(p,'at',5,1,count),inspect=p.get('mode')!=='text',timer;
  const choices=[[0,'观察期内不停'],...Array.from({length:count},(_,i)=>[i+1,'第 '+(i+1)+' 步'])];
  const save=space('languages','思想实验中的三套系统各守一种约定。三套规则可以互换，不据此推断自然语言的特性。',`
    <div class="bench-controls">
     ${chooser('external','中、英系统外部关停',choices,stop)}
     ${chooser('internal','日语系统内部完成',choices,self)}
     ${rail('visibility','观察范围',[[false,'仅看输出'],[true,'兼看运行']],inspect)}
    </div>
    <section class="lab-instr thought"><div class="row lab-caption">
     <h2>观察至第 <span id="step-now" class="green mono"></span> 步</h2><div class="actions tight">${ib('reset','回到第一步','id="thought-reset"')}${ib('left','前一步','id="thought-before"')}
     <button class="btn small fill" id="thought-play"></button>${ib('right','后一步','id="thought-next"')}</div></div>
     <div id="thought-board"></div><div id="thought-key" class="side-note"></div></section>
    <p class="thought-rule">${inline('在英语系统的约定中，【×】表示“我看见了，我要改变这个”。同一承担者以自己的名义作此表示，终身只准一次。照抄符号供人讨论，不耗用这次资格。')}</p><div class="thought-read" id="thought-notes" role="status"></div>
    <div class="lab-grid bench-more">
     <div class="lab-explain"><h2>纸片上的字</h2>
      <p>让系统照纸片写下一个字。把纸片换成“态”，一台只会反复写“刻”的装置还会交出相同答卷吗？</p>
      <div class="actions"><button data-slip="态" class="tab" aria-pressed="true">换入“态”</button><button data-slip="刻" class="tab" aria-pressed="false">换入“刻”</button></div><div id="slip-answer"></div></div>
     ${aside('空白中能读出什么？','将内部完成从第 5 步移到第 8 步，切到“仅看输出”。同一行空白与两种停止时刻都相容。若另存了系统对完成的判断，才可分开仍在等待和自行停止。停止以后的新格子只算观察时间。',`<div class="actions">${source('apD','读思想实验')}<a class="hintlink" href="#four?text=刻刻刻刻">试配四次“刻” ${icon('right',15)}</a></div>`)}
    </div>`);
  let rows;
  function playIcon(){
   $('#thought-play').innerHTML=timer?icon('pause',16)+' 暂停':step===count?icon('reset',15)+' 重放':icon('play',15)+' 逐步'
  }
  function halt(){if(timer)clearInterval(timer);timer=null;playIcon()}
  teardown(()=>{clearInterval(timer)});
  function show(){
   rows=['zh','en','ja'].map(k=>G.thought(k,count,{stopAt:stop||Infinity,selfStopAt:self||Infinity}));
   $('#step-now').textContent=pad(step);$('#thought-next').disabled=step===count;$('#thought-before').disabled=step===1;
   $('#thought-board').innerHTML=`<div class="thought-row ticks"><span></span>${rows[0].map(r=>`<button data-at="${r.step}" aria-label="跳至第 ${r.step} 步" aria-pressed="${r.step===step}">${pad(r.step)}</button>`).join('')}</div>`+
   rows.map((row,i)=>`<div class="thought-row"><div class="thought-label">${langs[i]}<small>${tags[i]}</small></div>${row.map(r=>{
     let seen=r.step<=step,cls=!seen?'pending':inspect?r.phase:r.output?'output':'silence';
     let x=seen?(r.output||((inspect&&r.decision)?r.selfStopped?'止':'关':'')):'';
     let msg=seen?(r.output||'无输出')+(inspect?'，'+r.label:''):'未到';
     return `<button data-at="${r.step}" class="thought-cell ${cls}" aria-label="${langs[i]}第 ${r.step} 步，${msg}" title="${msg}" aria-pressed="${r.step===step}"><span>${x}</span></button>`
   }).join('')}</div>`).join('');
   $('#thought-key').innerHTML=inspect?'格内“关”与“止”是观察者加的记号。<b class="red">关</b> 表示外部关停，<b class="green">止</b> 表示内部完成。斜线标出停止后的观察时间。':'已观察的格子只记发出的符号。空格表示该步没有可见输出。';
   $('#thought-notes').innerHTML=rows.map((row,i)=>{
    let r=row[step-1],count=r.stream.length;
    let titles=[r.halted?'外部已关停':'同字已见 '+count+' 次',count+' 次书写，'+r.used+' 次有效',r.selfStopped?'已在第 '+r.stopAt+' 步完成':'本轮仍在进行'];
    let blind=['同一字形既可能出于照抄，也可能出于对上一次选择的再观察。','单凭纸面次数，不能数出以自己名义表示改变的次数。','即使连续多步空白，也不能从中读出完成的时刻。'];
    return `<section><div class="over">${langs[i]}</div><h3>${inspect?titles[i]:'可见输出 '+count+' 次'}</h3><p>${inspect?h(r.note):blind[i]}</p></section>`
   }).join('');
   if(step===count&&timer)halt();else playIcon();
   $$('[data-visibility]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.visibility==='true')===inspect)));
   save({at:step,stop,self,mode:inspect?'both':'text',slip},'观察至第 '+step+' 步')
  }
  let slip=p.get('slip')==='刻'?'刻':'态';
  function paper(){
   $$('[data-slip]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slip===slip)));
   $('#slip-answer').innerHTML=`<div class="paper-test"><span>来纸 ${glyph(slip,false)}</span>${icon('right',18)}<span>照录 ${glyph(slip,false)}</span><span>恒答 ${glyph('刻',false)}</span></div><p class="side-note">${inline('照录须先用【态】读出“'+slip+'”，再用【刻】写下“'+slip+'”。')}${slip==='态'?'两种规则在这里给出不同的字。':'两种规则恰好给出相同的字。'}</p>`
  }
  on(main,'change',e=>{
   if(!['external','internal'].includes(e.target.id))return;
   halt();stop=+$('#external').value;self=+$('#internal').value;show()
  });
  on(main,'click',e=>{
   let b=e.target.closest('button');if(!b)return;let {at,visibility}=b.dataset;
   if(b.id==='thought-play'){
    if(timer)return halt();
    if(step===count)step=1;
    timer=setInterval(()=>{step=Math.min(count,step+1);show()},1050)
   }else if(b.id==='thought-next'){halt();step=Math.min(count,step+1)}
   else if(b.id==='thought-before'){halt();step=Math.max(1,step-1)}
   else if(b.id==='thought-reset'){halt();step=1}
   else if(at){halt();step=+at}
   else if(visibility)inspect=visibility==='true';
   else if(b.dataset.slip){slip=b.dataset.slip;paper()}
   else return;
   show()
  });
  paper();show()
 }


 function projector({p}){
  const rows=M.speeches(B);
  const levels=['只记文字','加上时长','加起止时刻','再听后话'];
  const qs=[['gap','停在哪个字后'],['tail','后来有无挽留'],['when','丙何时改意']];
  let level=iRead(p,'level',2,0,3),ask=qs.find(q=>q[0]===p.get('ask'))?.[0]||'tail',t=iRead(p,'t',500,0,1299),fft=p.get('fft')==='phase'?'phase':'power';
  const save=space('projection','“你别等我。”三遍口信，字与标点都相同。改变留下的记录，再看哪些问题可以回答。',`
   <div class="bench-controls">${rail('level','记录所留',levels.map((s,i)=>[i,s]),level)}${chooser('asked','想辨认的事实',qs,ask)}</div>
   <div class="lab-grid speech-grid"><div class="lab-instr"><div class="row lab-caption"><h2>三次发话</h2><small class="micro">构拟时序　单位 ms</small></div>
    <div id="words-plot"></div>
    <div id="scope"><div class="row"><label for="probe">截取同一时刻</label><output id="probe-n" for="probe" class="mono"></output></div>
    <input type="range" id="probe" min="0" max="1299" step="1" value="${t}">
     <p class="side-note" id="probe-note"></p></div>
    <p id="gap-note" class="side-note"></p></div>
    <section class="lab-instr verdict" id="projection-verdict" aria-live="polite"></section></div>
   <div class="row lab-cite">${source('ch05t5','表 5.5　时序')}${source('ch05f10','图 5.10　总停顿与分法')}</div>
   <section class="bench-more"><div class="row">
   <h2>字音所占的四格</h2>${rail('fft','频谱所留',[['phase','复系数'],['power','模平方']],fft)}</div>
   <div class="lab-grid lab-fft"><div><p class="side-note">另取完整时序的前 800 毫秒。每 200 毫秒一格，有字音记 1，无字音记 0。计算四点离散傅里叶变换。</p><div id="fft-table"></div></div>
    <div id="fft-why"></div>
   </div></section>`);
  function path(){save({level,ask,t:level>=2?t:null,fft},levels[level]+' · '+qs.find(q=>q[0]===ask)[1])}
  function probe(){
   $('#probe-n').textContent=t+' ms';
   $$('.voice-track').forEach(track=>track.style.setProperty('--pos',t/13+'%'));
   let current=rows.map(r=>r.items.find(a=>a.start<=t&&t<a.end)?.key||'停顿');
   let prev=rows.map(r=>r.items.filter(a=>a.end<=t).at(-1)?.key||'无');
   let describe=(names)=>names[0]===names[1]?('三次都是'+names[0]):('甲为'+names[0]+'，乙、丙为'+names[1]);
   const box=s=>s.length===1&&s!=='无'?glyph(s,false):s;
   $('#probe-note').innerHTML='此刻，'+describe(current.map(box))+'。再查已经说完的上一个字，'+describe(prev.map(box))+'。';
   path()
  }
  function draw(){
   $$('[data-level]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.level===level));
   $('#scope').hidden=level<2;
   $('#words-plot').innerHTML=rows.map(row=>`<div class="speech"><span>${row.name}</span><div>
   ${level<2?`<div class="voice-dots">${row.items.map(a=>`<div>${glyph(a.key,false)}${level===1?`<small>${a.duration}</small>`:''}</div>`).join('')}<b>。</b></div>`:
    `<div class="voice-track">${row.items.map(a=>`<div class="sound ${a.key==='别'?'stress':''}" title="${a.start} 至 ${a.end} 毫秒" style="left:${a.start/13}%;width:${a.duration/13}%">${glyph(a.key,false)}</div>`).join('')}</div><div class="timing">${[0,200,400,600,800,1000,1300].map(n=>`<span style="left:${n/13}%">${n}</span>`).join('')}</div>`}
    ${level===3?`<div class="voice-tail ${row.tail?'green':''}">${row.tail?'“'+h(row.tail)+'”':'无后话'}</div>`:''}</div></div>`).join('');
   $('#gap-note').textContent=['只留下字与原标点，三份转写完全相同。','三次总长都是 1300 毫秒。已知四个字的时长和无字音的总时长，停顿位置仍未记录。','时段包含起点，不含终点。滑到 500 毫秒，比较此刻和上一个已经说完的字。','引号内是四字以后实际说出的话，未给定它的起止时刻。'][level];
   const {parts,certain,best}=M.projection(rows,level,ask);
   let mid=ask==='when',yes=certain===rows.length;
   let title=mid?'不能倒定改意时刻':yes?ask==='tail'?'可事后核对':'可以逐次分开':'相同记录，答案有别';
   let note=mid?'丙先说，在说“别”时已经想让对方留下。再问，又说也可能是说完才后悔。即使完整保留后话和两次回述，也不能断定最早的改意时刻。':
    ask==='gap'?level>=2?'甲停在“你”后，乙和丙停在“别”后。时序相同的乙和丙在这道题上答案也相同。':'相同的字序和时长容许两处不同的停顿。再加起止时刻，才能分清。':
    level===3?'只有丙又说了一句挽留。多留下的正是要查的后话，此时做的是事后核对。':'乙没有挽留，丙有。两次发话连起止时刻都相同。若记录相同必须答得相同，乙、丙中至少一次答错。';
   $('#projection-verdict').innerHTML=`<h2 class="${yes?'green':'red'}">${title}</h2><div class="row"><span class="side-note">记录相同者一组</span><div class="actions tight">${parts.map(v=>`<span class="rec-group">${v.names}</span>`).join('')}</div></div>
    ${mid?'':`<div class="verdict-numbers"><div><b>${certain}<small> / 3</small></b>能确定的试次</div><div><b>${best}<small> / 3</small></b>全答时至多答对</div></div>`}
    <p>${note}</p>${mid?source('ch05f9','两种相容的经过'):'<small class="side-note">甲、乙、丙只是行名，作答时不可借用。</small>'}`;
   probe()
  }
  function spectrum(){
   $$('[data-fft]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.fft===fft));
   $('#fft-table').innerHTML=rows.map(row=>`<div class="fft-row"><b>${row.name}</b><code>${row.bins.join('')}</code>${icon('right',15)}<div>${row.fft.map((v,i)=>`<span class="${i%2&&fft==='phase'?(row.name==='甲'?'green':'red'):''}">${fft==='power'?v.power:v.str}</span>`).join('')}</div></div>`).join('');
   $('#fft-why').innerHTML=fft==='phase'?aside('第二、四项还保有区别',inline('四个复系数都留下，可以求逆而复原 1001 或 1100。乙与丙原本就有相同的占位，仍不能靠频谱分开。'),source('ch07t3','表 7.3　完整频谱')):aside('四个数都在，为什么找不到“别”？',inline('若【态】读到完整复系数，【刻】只写下各自的模平方，三行都成了 4、2、0、2。声时表若还在，可以另读。仅凭这四个数，恢复不了【别】的位置。'),source('ch07s5','所读、所存和能另查的对象'));
   path()
  }
  on($('#asked'),'change',e=>{ask=e.target.value;draw()});
  on($('#probe'),'input',e=>{t=+e.target.value;probe()});
  on(main,'click',e=>{
   const b=e.target.closest('[data-level],[data-fft],.voice-track');if(!b)return;
   if(b.dataset.fft){fft=b.dataset.fft;spectrum()}
   else if(b.dataset.level!=null){level=+b.dataset.level;draw()}
   else{const rect=b.getBoundingClientRect();$('#probe').value=t=among(1300*(e.clientX-rect.left)/rect.width,0,1299);probe()}
  });
  draw();spectrum()
 }


 function matcher({p}){
  let fid=iRead(p,'set',0,0,3),preset=M.fixtures[fid], [,a,b,d]=preset;
  function parse(s){
   if(s==null||s.length>200)return null;
   let arr=s.trim().split(/[\s、,，;；]+/u);
   if(!arr.length||arr.length>10||arr.some(x=>!/^\d{1,6}$/.test(x)))return null;
   let xs=arr.map(Number);
   return xs.every((x,i)=>i===0||xs[i-1]<x)?xs:null
  }
  a=parse(p.get('a'))||a;b=parse(p.get('b'))||b;d=iRead(p,'d',d,0,999999);
  const save=space('matching','每个位置只能用一次，两列顺序不变。先求配上最多，再使配成各对的绝对时差之和最小。',`
   <div class="tabs presets">${M.fixtures.map((v,i)=>`<button data-set="${i}" class="tab">${h(v[0])}</button>`).join('')}</div>
   <form id="pair-data">
    <label class="bench-choice"><span>参照时刻 <small>ms</small></span><input type="text" id="pair-a" autocomplete="off" maxlength="164"></label>
    <label class="bench-choice"><span>候选时刻 <small>ms</small></span><input type="text" id="pair-b" autocomplete="off" maxlength="164"></label>
    <button class="btn small" type="submit">重算 ${icon('right',15)}</button>
   </form><div role="alert" class="field-error" id="pair-error"></div>
   <div class="lab-grid hit-grid">
    <section class="lab-instr"><div class="row lab-caption"><h2>一一配对</h2><span class="side-note">横向按顺序等距排开</span></div>
     <div id="pair-plot" class="scroller" tabindex="0"></div>
     <div class="pair-tolerance"><div class="row"><label for="pair-slider">容许误差</label>
     <div class="actions tight"><input type="number" id="pair-d" min="0" max="999999" step="1" aria-label="容许误差毫秒数"><span class="mono">ms</span></div></div>
      <input type="range" min="0" max="400" step="1" id="pair-slider" value="${d}">
      <div class="actions tight">${[40,60,80,100,350].map(v=>`<button class="tab" data-tol="${v}">${v}</button>`).join('')}</div></div></section>
    <div id="pair-score" class="lab-instr" aria-live="polite"></div>
   </div><div class="row lab-cite"><span>每列可改为 1 至 10 个依次递增的非负整数，以空格或逗号隔开。单位为毫秒。</span><div class="actions">
   ${source('ch10t8','表 10.8　误差对照')}<button class="btn small" id="pair-export">${icon('save',16)} 保存配对</button></div></div>
   <div class="lab-grid bench-more">
    <section><h2>每对相差多少</h2><div id="pair-list"></div></section>
    <div id="pair-note"></div>
   </div>
   <details class="pair-dp"><summary>查逐格演算 ${icon('plus')}</summary><p>每格上数为最多能配上的对数，下数为以此为条件的最小绝对时差总和。所看范围从两列开头到该行、该列所标时刻为止。选一格，查看它从哪一步来。</p>
    <div class="scroller" tabindex="0" id="pair-matrix"></div>
    <div class="row"><div id="cell-why"></div>${source('apFs6','附录 F.6　递推依据')}</div></details>`);
  let result;
  function dataplot(res){
   const withTime=Math.max(...a,...b)<10000?57:74;
   let width=Math.max(330,Math.max(a.length,b.length)*withTime),x=(n,i)=>(i+.5)*width/n,colors=['#f0f4ed','#5cff85','#ff625c'];
   let hitA=new Set(res.pairs.map(p=>p.i)),hitB=new Set(res.pairs.map(p=>p.j));
   const row=(arr,hit,y,below)=>arr.map((v,i)=>{
    let cx=x(arr.length,i),color=hit.has(i)?colors[1]:colors[2];
    return `<g><circle r="5.6" fill="${color}" cx="${cx}" cy="${y}"/><text x="${cx}" y="${below?y+26:y-17}" font-size="14" fill="${hit.has(i)?colors[0]:colors[2]}">${v}</text></g>`
   }).join('');
   return `<svg class="match-plot" width="${width}" height="160" viewBox="0 0 ${width} 160" role="img" aria-label="上行为参照，下行为候选。配上 ${res.n} 对，误报 ${res.extra}，漏报 ${res.miss}" style="min-width:${width}px" text-anchor="middle">
    <path d="M0 37H${width}M0 124H${width}" stroke="#35493a"/>
    ${res.pairs.map(({i,j})=>`<path d="M${x(a.length,i)} 37 C${x(a.length,i)} 81,${x(b.length,j)} 81,${x(b.length,j)} 124" stroke="#56f97a" stroke-width="1.65" fill="none"/>`).join('')}
    ${row(a,hitA,37,false)}${row(b,hitB,124,true)}</svg>`
  }
  const dec=x=>x==null?'无配对':String(+x.toFixed(2)),ratio=(n,m)=>n+' / '+m;
  function same(){return M.fixtures.findIndex(x=>x[1].join()===a.join()&&x[2].join()===b.join())}
  function fieldView(res){
   $('#pair-matrix').innerHTML=`<table><thead><tr><th>参照 ∖ 候选</th>${['空',...b].map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${res.field.map((row,i)=>`<tr><th>${i?a[i-1]:'空'}</th>${row.map((cell,j)=>`<td><button data-cell="${i},${j}" aria-label="取前 ${i} 与 ${j} 项，配上 ${cell.n} 对，总误差 ${cell.sum}"><span>${cell.n}</span><small>${cell.sum}</small></button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
   explain(a.length,b.length)
  }
  function explain(i,j){
   let {n,sum,via}=result.field[i][j],why=!i||!j?'至少一列为空。':via==='a'?'这一格不用末一参照 '+a[i-1]+'，承接上方一格。':via==='b'?'这一格不用末一候选 '+b[j-1]+'，承接左方一格。':'在左上方的结果上配入 '+a[i-1]+' 与 '+b[j-1]+'，多一对，增加 '+Math.abs(a[i-1]-b[j-1])+' 毫秒。';
   $$('[data-cell]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.cell===i+','+j)));
   $('#cell-why').textContent=why+'共 '+n+' 对，合计 '+sum+' 毫秒。'
  }
  function draw(sync=true){
   result=M.match(a,b,d);let {n,avg,extra,miss,sum,pairs}=result,id=same();
   if(sync){$('#pair-a').value=a.join(' ');$('#pair-b').value=b.join(' ');$('#pair-error').innerHTML=''}
   $('#pair-d').value=d;$('#pair-slider').max=Math.max(400,Math.ceil(d/100)*100);$('#pair-slider').value=d;
   $('#pair-plot').innerHTML=dataplot(result);
   $$('[data-tol]').forEach(q=>q.setAttribute('aria-pressed',String(+q.dataset.tol===d)));
   $$('[data-set]').forEach(q=>q.setAttribute('aria-pressed',String(+q.dataset.set===id)));
   $('#pair-score').innerHTML=`<div class="row lab-caption"><h2>配上 <span class="green mono">${n}</span> 对</h2><span class="side-note">前后各容许 ${d} 毫秒</span></div>
    <div class="match-stats">${[['精确率',ratio(n,b.length)],['召回率',ratio(n,a.length)],['误报',extra],['漏报',miss]].map(([s,v])=>`<div><span>${s}</span><b>${v}</b></div>`).join('')}</div>
    <div class="match-stat"><span>配上者平均绝对误差</span><b>${dec(avg)}${n?'<small> ms</small>':''}</b></div><p class="side-note">${n?'绝对时差合计 '+sum+' 毫秒，分母取已配上的 '+n+' 对。':'本轮没有一项落在范围内。平均误差无从计算。'}</p>`;
   const ss=v=>(v>0?'+':'')+v;
   $('#pair-list').innerHTML=n?`<div class="branch-label"><span>参照</span><span>候选</span><span>早 − / 迟 +</span></div>${pairs.map(v=>`<div class="pair-item"><span>${v.t}</span><span>${v.v}</span><span>${ss(v.delta)}</span></div>`).join('')}`:'<p class="side-note">可放宽误差后再试。</p>';
   let title=['命中多，误差也可能大','全对就认得转折吗？','同样近的两种选择','先拿走最近的一个？'][id]||'局部最近与全局配对';
   let note=['将容许误差从 100 调到 350 毫秒。最后一个候选也配上了，新增一对相差 310 毫秒，平均误差从 65 上升到 126.25 毫秒。','从起点每秒报一次，四次全对，时差为零。它没有听材料里的一个字。把转折移出整秒，再测这套办法，才能看见它依赖了什么。','设容许误差 80 毫秒。90 离 80 与 100 都差 10。先挑 80 留给 90，剩下的 0 就无法和 100 相配。','设容许误差 20 毫秒。若 70 先取走较近的 80，留给 100 的 50 就太远了。依次配成 70 与 50、100 与 80，两对都合条件。'][id]||'一项能落进两处的容许范围时，它与谁配，要连同其余的可配位置一并确定。同样多、总误差也相同的解可能有几种，这里显示其中一种。';
   $('#pair-note').innerHTML=aside(title,note,source(id===0||id===1?'ch10s6':'apFs6','读书中的反例'));
   fieldView(result);
   save(id<0?{a:a.join(','),b:b.join(','),d}:{set:id,d},'容许 '+d+' ms · 配成 '+n+' 对')
  }
  function error(msg){$('#pair-error').innerHTML=`<div>${h(msg)}</div>`}
  on($('#pair-data'),'submit',e=>{
   e.preventDefault();let x=parse($('#pair-a').value),y=parse($('#pair-b').value);
   if(!x||!y)return error((!x?'参照':'候选')+'时刻须按先后输入 1 至 10 个互异的非负整数，每个最多 6 位。下方仍显示上次结果。');
   a=x;b=y;draw()
  });
  on($('#pair-slider'),'input',e=>{d=+e.target.value;draw(false)});
  on($('#pair-d'),'change',e=>{
   let v=e.target.value;if(!/^\d{1,6}$/.test(v)){e.target.value=d;return error('请输入 0 至 999999 毫秒之间的整数。')}
   d=+v;$('#pair-error').innerHTML='';draw(false)
  });
  on(main,'click',e=>{
   let q=e.target.closest('button');if(!q)return;
   if(q.dataset.set!=null){[,a,b,d]=M.fixtures[+q.dataset.set];draw()}
   if(q.dataset.tol!=null){d=+q.dataset.tol;draw(false)}
   if(q.dataset.cell)explain(...q.dataset.cell.split(',').map(Number));
   if(q.id==='pair-export'){
    const lines=['# 转折配对','','参照　'+a.join('，'),'候选　'+b.join('，'),'容许误差　'+d+' 毫秒','配上 '+result.n+' 对，误报 '+result.extra+'，漏报 '+result.miss+'。','平均绝对误差　'+dec(result.avg)+(result.n?' 毫秒':''),'','| 参照 | 候选 | 候选减参照（毫秒） |','| ---: | ---: | ---: |',...result.pairs.map(v=>'| '+v.t+' | '+v.v+' | '+v.delta+' |'),'','按《意识生成器：基于字素的意识生成理论》附录 F.6 计算。若有同等的配法，仅列一种。'];
    file('转折配对-'+d+'ms.md',lines.join('\n'))
   }
  });
  draw()
 }
 add('study','研究室',ctx=>{
  if(['stream','mirror','generate'].includes(ctx.args[0])){L.flowLab[ctx.args[0]](ctx,space);return}
  if(['stage','gates'].includes(ctx.args[0])){L.newStudio[ctx.args[0]](ctx,space);return}
  let fn=new Map([['projection',projector],['readout',readout],['languages',languages],['matching',matcher]]).get(ctx.args[0])||laboratory;
  fn(ctx)
 })
})(Lab);
