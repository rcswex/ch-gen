/* 附录 G 逐项判别。保持页内定位，缺项取所有可补情形，未经观察的输入不写作零。 */
((L)=>{
 const {h,links,glyph}=L, all=L.B.units.find(u=>u.id==='apG')?.body;
 if(!all)return;
 const records=all.filter(a=>a[0]==='qrow'), hints=all.find(a=>a[2]==='apGt1')[4].slice(1);
 const byKey=new Map(records.map(a=>[a[2],a]));
 const basis=new Map(hints.map(x=>[x[0],[x[2],x[3],x[1]]])), captions=new Map(all.filter(a=>/^qleaf/.test(a[2]||'')).map(a=>[a[2],a[1]]));
 function html(a,before){
  const [kind,x,id,back,values]=a,[no,word,test,i,j,bits,seq,bound]=values;
  const sug=basis.get(test);
  const link=links.get(back);
  const linkText=link?'回查'+(link.section||link.u.name):'回查正文';
  return `<section class="q-entry"${before} data-key="${id}"><div class="q-term">${glyph(word)}
   <a href="#read/${id}" aria-label="本条链接 ${h(no)}">${h(no)}</a></div>
   <div class="q-evidence"><div class="q-pair"><span><i>一</i>${h(i)}</span><span><i>二</i>${h(j)}</span></div>
    <div class="q-note"><span title="${h(sug[0])}">据 · ${h(test)}</span>${h(bound)}</div></div>
   <div class="q-tests"><a class="q-lookup" href="#read/apGs2" aria-label="答表 ${bits}，指令 ${seq}，查看完整对照">${bits}　${seq}</a>
    <div><a href="#read/${h(back)}" aria-label="${h(linkText)}" title="${h(linkText)}">回查</a><button type="button" data-qopen aria-expanded="false" aria-controls="try-${id}">试算</button></div></div>
   <div id="try-${id}" class="q-panel" hidden></div></section>`
 }
 function run(tape,x,y){
  let r=0,trace=[''+x+y+r];
  for(const c of tape){
   if(c==='A'){r^=x&y;y^=x}
   else{x^=y;y^=1}
   trace.push(''+x+y+r)
  }
  return trace
 }
 const answer=t=>t==='0'?'否':t==='1'?'是':'待查';
 function launch(panel,a){
  const [no,word,test,i,j,bits,seq,bound]=a[4], provenance=basis.get(test);
  const chooser=(n,cond)=>`<fieldset><legend>${h(cond)}</legend><div>${[['?','待查'],['0','否'],['1','是']].map(([val,l])=>`<label><input name="${a[2]+n}" type="radio" value="${val}" ${val==='?'?'checked':''}><span>${l}</span></label>`).join('')}</div></fieldset>`;
  panel.innerHTML=`<p>所据　${h(provenance[0])}。${h(bound)}。</p><div class="q-options">${chooser('x',i)}${chooser('y',j)}</div>
    <div class="q-solution" aria-live="polite" aria-atomic="true"></div>
    <div class="q-tail"><a href="#read/ch06s4">A、B 的三线实现　↗</a><button type="button" data-qclear>重置两问</button></div>`;
  const result=panel.querySelector('.q-solution');
  function refresh(){
   const inp=[...panel.querySelectorAll('input:checked')].map(t=>t.value),possible=[];
   const grid=[0,1,2,3].map(n=>{
    let code=n.toString(2).padStart(2,'0');
    const valid=inp.every((u,k)=>u==='?'||u===code[k]);
    if(valid)possible.push(n);
    return `<span class="${valid?'match':'skip'}"><small>${code}</small>${bits[n]}</span>`
   }).join('');
   let cert=new Set(possible.map(n=>bits[n])),val=cert.size>1?'?':bits[possible[0]];
   let message=possible.length>1?val==='?'?'仍有不同的答数。':'所余答数一致。':'两问均已给定。';
   let body=`<div class="q-out"><div class="q-grid" aria-label="输入与答数">${grid}</div>
          <p><b>${h(word)}　${answer(val)}</b>${message}</p></div>`;
   if(possible.length===1){
    let n=possible[0],path=run(seq,n>>1,n&1);
    body+=`<div class="q-trace">${path.map((v,k)=>`<span><small>${k?seq[k-1]:'始'}</small>${v.slice(0,2)}<b>${v.slice(-1)}</b></span>`).join('')}</div>
    <p>各步依次记两项输入所在的格和答格。末步还原两项输入，以最后一格为答。</p>`
   }else body+='<p>逐列查与已知条件相合的答数。缺测保留两种可能。给全两问可逐步验算。</p>';
   const label=no;
   result.innerHTML=body+`<a class="textlink" href="${h(L.url('study/gates',{r:label,x:inp[0],y:inp[1]}))}">把这两项送到研究室 →</a> <a class="textlink dm-qentry" href="atlas/index.html#circuit/${label}">对照两种门序列 ↗</a>`
  }
  panel.onchange=refresh;
  panel.querySelector('[data-qclear]').onclick=()=>{panel.querySelectorAll('[value="?"]').forEach(t=>t.checked=true);refresh()};
  refresh()
 }
 function mount(node){
  const start=node.querySelector('#b-apGs3');
  const help=document.createElement('div');
  help.className='q-nav';
  help.innerHTML=`<p>输入字素或四位十六进制地址。每项用两问给出判据，点“回查”可读所据的讨论。亮出【醒】只表示接到来码。</p>
   <form><input type="search" aria-label="查字或操作地址" placeholder="如 润、0A05、醒" maxlength="32" autocomplete="off">
   <button type="submit">查找</button><select aria-label="按组跳读"><option value="">按组跳读</option>${[...captions].map(([k,x],i)=>`<option value="${k}">${String(i+1).padStart(2,'0')}　${h(x.split('　')[0])}</option>`).join('')}</select></form>
   <div class="q-links" aria-live="polite"></div>`;
  start.after(help);
  const field=help.querySelector('input'),output=help.querySelector('.q-links');
  function findEntries(){
   let q=field.value.trim().normalize('NFKC').replace(/[【】\s第条]/g,'').slice(0,32);
   const n=q.toUpperCase().replace(/^0X|^OP/,"");
   let entries=records.filter(a=>q?(a[4][0]===n||a[4][1]===q||a[4][9]===q||a[4][8].includes(q)):['0101','FFFF','0A05','0FFF','1111'].includes(a[4][0]));
   output.innerHTML=entries.length?entries.map(a=>`<a href="#read/${a[2]}">${h(a[4][0])}　${h(a[4][1])}${q&&entries.length>1?'　'+h(a[4][3]):''}</a>`).join(''):'未查到这个标目。可用全书检索查例句。';
   return entries
  }
  help.querySelector('select').onchange=e=>{if(e.target.value)location.hash='read/'+e.target.value};
  help.querySelector('form').onsubmit=e=>{e.preventDefault();let matches=findEntries();if(matches.length===1)location.hash='read/'+matches[0][2]};
  field.oninput=findEntries;findEntries();
  node.addEventListener('click',ev=>{
   let b=ev.target.closest('[data-qopen]');if(!b)return;
   let row=b.closest('.q-entry'),panel=row.querySelector('.q-panel');
   if(panel.hidden&&!panel.childElementCount)launch(panel,byKey.get(row.dataset.key));
   panel.hidden=!panel.hidden;
   b.setAttribute('aria-expanded',String(!panel.hidden));b.textContent=panel.hidden?'试算':'收起';
   if(!panel.hidden)row.scrollIntoView({block:'nearest',behavior:'instant'})
  });
 }
 L.operationTable={html,mount,records,run,byKey,basis}
})(Lab);


/* 排练厅与字素试算的数据来自定稿。没有实测值时保留空位。 */
((L)=>{
 'use strict';
 const {B,h,$,$$,glyph,url,icon,teardown,setTitle,links,file,pdf}=L;
 const chapter=id=>B.units.find(v=>v.id===id);
 const table=(id,key)=>chapter(id).body.find(a=>a[2]===key)[4].slice(1);
 const {records,run,byKey,basis}=L.operationTable;
 const R=Object.fromEntries(records.map(a=>[a[2],a[4]]));
 const safe=(v,items,fallback)=>items.includes(v)?v:fallback;
 const num=(p,key,n,lo,hi)=>p.has(key)&&/^\d+$/.test(p.get(key))?Math.max(lo,Math.min(hi,Number(p.get(key)))):n;
 const pad=n=>String(n).padStart(2,'0');
 const clean=s=>s.replace(/[【】]/g,'');
 const short=k=>R[k]?.[0]||'';
 const parse=x=>{const key='op'+String(x??'').trim().toUpperCase().replace(/^0X|^OP/,'');return Object.hasOwn(R,key)?key:''};
 const read=(key,label)=>`<a class="textlink" href="#read/${h(key)}">${h(label)} ${icon('right',15)}</a>`;
 const jump=(id,label='逐步试算',x='?',y='?')=>`<a class="textlink" href="${h(url('study/gates',{r:short(id),x,y}))}">${h(label)} ${icon('diag',15)}</a>`;
 const chips=(field,items,cur,title='选择')=>`<div class="rehearse-chips" role="group" aria-label="${h(title)}">${items.map(([key,label])=>`<button type="button" data-pick="${field}" data-value="${h(String(key))}" aria-pressed="${String(cur)===String(key)}">${h(label)}</button>`).join('')}</div>`;
 const mono=s=>`<span class="mono">${h(s)}</span>`;
 const answer=t=>t==='1'?'是':t==='0'?'否':'待查';
 const restore=(scope,fn)=>{const key=document.activeElement?.dataset;let p=key?.pick,v=key?.value;
  const y=window.scrollY;fn();
  if(p)Array.from(scope.querySelectorAll('[data-pick]')).find(x=>x.dataset.pick===p&&x.dataset.value===v)?.focus({preventScroll:true});
  if(scrollY!==y)scrollTo({top:y,behavior:'instant'})
 };
 const fourKeys=(words)=>Array.from(words).map(w=>glyph(w,false)).join('');
 function wire(states,pos){
   const n=states.length,cell=56,x=i=>44+i*cell,wd=cell*n+18,base=61;
   let g=`<rect x="${x(pos)-20}" y="3" width="40" height="175" rx="3" fill="#173922"/>`;
   ['p','s','v'].forEach((q,j)=>{
     const y=base+j*48;
     g+=`<text x="9" y="${y+6}" fill="#9caba2">${q}</text><path d="M24 ${y}H${wd-16}" stroke="#364a3e" stroke-width="1.3"/>`
   });
   for(let i=0;i<n;i++){
    g+=`<text x="${x(i)}" y="29" font-family="var(--sans)" fill="${pos===i?'var(--green)':'#b4c2b8'}" font-size="16">${states[i][0]}</text>`;
    for(let j=0;j<3;j++){
     const v=states[i][1][j],live=i<=pos,changed=i>0&&v!==states[i-1][1][j],c=j===2?'var(--green)':'#e6efe8';
     g+=`<g opacity="${live?1:.38}"><circle cx="${x(i)}" cy="${base+j*48}" r="15.5" fill="${v==='1'?c:'#08100c'}" stroke="${c}" stroke-width="1.2"/><text x="${x(i)}" y="${base+j*48+6}" fill="${v==='1'?'#041009':c}">${v}</text>${changed&&i===pos?`<path d="M${x(i)-18} ${base+j*48-20}h36" stroke="var(--red)" stroke-width="2.8"/>`:''}</g>`
    }
   }
   return `<svg class="rg-wire" viewBox="0 0 ${wd} 182" font-size="18" font-family="var(--mono)" text-anchor="middle" role="img" aria-label="${h(states.map(([k,z])=>k+' '+z).join('，'))}">${g}</svg>`
 }
 function gates({p},space){
   if(p.get('view')==='literal')return literal({p},space);
   if(p.get('view')==='program')return program({p},space);
   if(p.get('view')==='algebra')return algebra({p},space);
   const start=parse(p.get('r'));let key=R[start]?start:'op0A05';
   const def=p.has('r')?['?','?']:['1','0'];
   let x=safe(p.get('x'),['0','1','?'],def[0]),y=safe(p.get('y'),['0','1','?'],def[1]);
   let step=num(p,'n',R[key][6].length,0,R[key][6].length);
   const save=space('gates',L.inline('一个字，一种问法。两格存输入，一格存答数。改变任一项，看【态】和【刻】怎样把答案写出来。'),
    `<div id="gate-desk"><div id="gate-options"></div>
      <div class="rg-choose"><div class="rg-find"><form><input id="rg-search" type="search" placeholder="输入字或地址，如 润、0A05" aria-label="搜索字素、地址或提问" autocomplete="off" maxlength="26"><button class="btn" type="submit">查字</button></form></div>
      <div class="rg-picks" aria-label="常用试例">${['op0A05','op0D02','op0013','op0FFF','op1111','op0101','opFFFF','opFF02','opFF01'].map(k=>`<button type="button" data-id="${k}" title="${R[k][0]} ${R[k][3]}">${R[k][1]}</button>`).join('')}</div></div>
      <div id="rg-found"></div>
      <div id="gate-main"></div>
     </div>`);
   const box=$('#gate-main'),field=$('#rg-search'),found=$('#rg-found');
   function find(){
    let word=field.value.trim().normalize('NFKC').replace(/[【】\s第条]/g,'');
    let key=parse(word),matches=[];
    if(word){
      matches=records.filter(a=>a[2]===key||a[4][1]===word||a[4][9]===word);
      if(!matches.length&&!key)matches=records.filter(a=>a[1].includes(word))
    }
    found.innerHTML=!word?'':matches.length?matches.slice(0,12).map(a=>`<button type="button" data-id="${a[2]}"><span>${a[4][0]}　${h(a[4][1])}</span>${h(a[4][3])}</button>`).join('')+(matches.length>12?`<small>共 ${matches.length} 条，请再加一字缩小范围。</small>`:''):[...word].length===1?`<p>本表没有另列这个标目。<a class="textlink" href="${h(url('study/gates',{view:'literal',char:word}))}">查看“${h(word)}”的转存值</a></p>`:'<p>未查到这个标目。请试试单字或地址。</p>';
    return matches
   }
   field.oninput=find;
   field.form.onsubmit=e=>{e.preventDefault();let ms=find();if(ms.length===1)select(ms[0][2]);else found.querySelector('button')?.focus()};
   function select(next){
     if(!R[next])return;
     const a=R[key],b=R[next];
     if(a[3]!==b[3]||a[4]!==b[4]){x='?';y='?'}
     key=next;step=b[6].length;field.value='';find();draw()
   }
   function draw(){
    const [no,word,test,qx,qy,bits,seq,note]=R[key], back=byKey.get(key)[3];
    const chosen=[x,y],matches=[0,1,2,3].filter(n=>chosen.every((z,i)=>z==='?'||z===n.toString(2).padStart(2,'0')[i]));
    const definite=matches.every(i=>bits[i]===bits[matches[0]])?bits[matches[0]]:'?';
    const actual=matches.length===1,states=actual?run(seq,Number(x),Number(y)):[];
    const alt=records.filter(a=>a[4][1]===word&&a[2]!==key);
    const index=records.findIndex(a=>a[2]===key);
    const chooser=(id,label,i)=>`<div class="rg-q"><span>${label}</span><b>${h(i)}</b>${chips(id,[['1','是'],['0','否'],['?','待查']],id==='x'?x:y,label+i)}</div>`;
    const choices=[0,1,2,3].map(n=>{
      const val=n.toString(2).padStart(2,'0');
      return `<button type="button" class="rg-bit ${matches.includes(n)?'on':''}" data-pick="xy" data-value="${val}" aria-label="输入 ${val}，答 ${bits[n]}" aria-pressed="${matches.includes(n)}"><small>${val}</small><b>${bits[n]}</b><span>${answer(bits[n])}</span></button>`
    }).join('');
    const cd=step?seq[step-1]:'';
    const msg=actual?(step===0?'答格置零，前两格依次记两项答案。':cd==='A'?'态　先按原来的前两格决定答格是否翻转，再把第一格异或到第二格。':'刻　先把第二格异或到第一格，再翻转第二格。'):'';
    const source=key==='op0FFF'?'【醒】是只收不发的观察来码。演算这一项，只能检查来码的条件，不能令一场梦结束。':key==='op1111'?'这里核对两项结果有无改变。整段结果流仍须据原路取回。':key==='opFF01'?'【妙】给出向外的指针。一个答位不能装下它所指的一切。':'';
    const outgoing=back;
    const extra=key==='op1111'?'<a class="textlink" href="#study/stream">回看结果信息流</a>':key==='op0A0D'?'<a class="textlink" href="#study/stage?view=tone">同一“作”的两读</a>':key==='op0FFF'?'<a class="textlink" href="models/index.html#wake">移迟登记时间</a>':'';






    box.innerHTML=`<div class="rg-columns">
       <section class="rg-left">
       <div class="rg-key"><strong>${glyph(word,false)}</strong><div><small>${h(no)}　／　据 · ${test}</small><p>${h(basis.get(test)[0])}</p></div>
       <div class="rg-next">${[-1,1].map(d=>`<button type="button" data-id="${records[index+d]?.[2]||''}" aria-label="${d<0?'上一条':'下一条'}" ${records[index+d]?'':'disabled'}>${icon(d<0?'left':'right',16)}</button>`).join('')}</div></div>
       ${chooser('x','一',qx)}${chooser('y','二',qy)}
       <p class="rg-bound">判别条件　${h(note)}。</p>
       <div class="rg-both"><p>${h(R[key][8])}　/　${h(basis.get(test)[1])}，还须另查。</p>
       <a class="textlink" href="atlas/index.html#space/${no}">看这一码的位置 ${icon('right',14)}</a></div>



       ${alt.map(a=>`<button class="rg-alt" data-id="${a[2]}">换一问　${a[4][0]}　${h(a[4][3])} →</button>`).join('')}
       </section>
       <section class="rg-right"><div class="rg-top"><small>输入与答数　·　点击一列</small><div class="rg-res" aria-live="polite">${h(word)}　<span>${answer(definite)}</span></div></div>
       <div class="rg-bits">${choices}</div>
       <p class="rg-msg">${actual?'答表中查第'+['一','二','三','四'][matches[0]]+'位。末步还原前两格，答格为 '+definite+'。':(definite==='?'?'所余各列有不同答数。缺测不能算作否。':'虽有缺项，所余各列给出同一个答案。')+'点选一列可核对完整过程。'}</p>
       <div class="rg-score"><span>${glyph(word,false)}<code>[${no}] = ${mono(seq)}</code></span><small>${seq.length} 步　·　${seq.replaceAll('A','态').replaceAll('B','刻')}</small></div>
       ${actual?`<div class="rg-scroll">${wire(states.map((s,j)=>[j?seq[j-1]:'始',s]),step)}</div>
       <div class="rg-step"><button data-pick="step" data-value="${step-1}" aria-label="上一步" ${step?'':'disabled'}>${icon('left',14)}</button><input id="rg-seek" type="range" min="0" max="${seq.length}" aria-label="指令步数" value="${step}"><button data-pick="step" data-value="${step+1}" aria-label="下一步" ${step<seq.length?'':'disabled'}>${icon('right',14)}</button><output>${step} / ${seq.length}</output></div>
       <div id="rg-current"><code>${states[step]}</code>${msg}</div>`:
       `<div class="rg-remains">${matches.map(n=>{let a=n>>1,b=n&1,path=run(seq,a,b);return `<div>${path[0]}<i></i><small>${seq}</small><i></i>${path.at(-1)}</div>`}).join('')}</div>`}
       </section></div>
       <div class="rg-footer"><p>${source||'依据已经给出的两问逐步计算。若实际材料不符合本行的条件，先回到原例核对。'}</p>
       <div class="actions">${read(key,'附录 G · '+no)}${read(outgoing,'回查讨论')}${read('ch06s4','两条指令')}${extra}</div></div>
     <section class="rg-formula" aria-label="字素量子式"><div>
       <h3>字素量子式</h3><p>把同一张答表译成短式与直接门序列。逐个交换输入，比较八个基态的去向。再进入受控激发实验，查看两条路能否给出同一余态。</p></div>
       <div class="rg-files"><a class="btn primary" href="atlas/index.html#circuit/${no}">对照门序列 ${icon('right',14)}</a>
       <a class="btn" href="models/index.html#coupling">受控激发 ${icon('diag',14)}</a>
       <a class="btn" href="models/底层架构复算.zip" download>程序与复算 · ZIP</a>
       <a class="btn" href="pdf/book.pdf#page=${B.at[key]}" target="_blank" rel="noopener">本项印页 · PDF</a></div>




     </section>
     ${qaCode(emit(seq),no+'_'+word,'按答表生成可逆三线程序。第一、二根线是输入，第三根线是答格。页面将答格初值置零。程序文件留出输入制备与测量。')}
     <div class="rg-footnote">${L.inline('A 表示【态】，B 表示【刻】。指令按从左向右的顺序执行。这里只演示固定三线在计算基上的一种可逆实现，实际观察与记录另有条件。')}</div>`;
    function followWire(){
      const rail=$('.rg-scroll'),svg=rail?.querySelector('svg');
      if(!rail||!svg)return;
      const p=(44+step*56)*svg.getBoundingClientRect().width/svg.viewBox.baseVal.width;
      if(p-24<rail.scrollLeft||p+24>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=p-rail.clientWidth/2
    }
    followWire();
    const slider=$('#rg-seek');
    if(slider)slider.oninput=()=>{
      step=Number(slider.value);const q=step?seq[step-1]:'';
      const text=step?(q==='A'?'态　按原两格决定答格是否翻转，再把第一格异或到第二格。':'刻　把第二格异或到第一格，再翻转第二格。'):'答格置零，前两格记两项答案。';
      $('#rg-current').innerHTML=`<code>${states[step]}</code>${text}`;
      $('.rg-scroll').innerHTML=wire(states.map((s,j)=>[j?seq[j-1]:'始',s]),step);
      followWire();const [prev,next]=$$('.rg-step button');prev.dataset.value=step-1;prev.disabled=!step;next.dataset.value=step+1;next.disabled=step===seq.length;
      $('.rg-step output').textContent=step+' / '+seq.length;
      persist()
    };
    function persist(){const context={r:short(key),x,y,n:step};$('#gate-options').innerHTML=gateNav('test',word,key,seq,context);save(context,no+' '+word+'　'+x+y+' → '+answer(definite))}
    persist();
    $$('.rg-picks button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===key))
   }
   $('#gate-desk').onclick=e=>{
     if(dl(e))return;
     const pick=e.target.closest('[data-id]');if(pick){select(pick.dataset.id);return}
     const t=e.target.closest('[data-pick]');if(!t)return;
     const f=t.dataset.pick,v=t.dataset.value;
     if(f==='step')step=Number(v);else{
      if(f==='x')x=v;if(f==='y')y=v;if(f==='xy')[x,y]=v;
      step=R[key][6].length
     }
     restore(box,draw)
   };
   draw()
 }


 // 三个二值位。先求出所有带名字的置换，再从中取保留两个输入的判别。
 const ident='01234567',perm=(s,c)=>[...s].map(v=>{
   const x=v>>2,y=v>>1&1,t=v&1;
   return c==='A'?4*x+2*(x^y)+(t^(x&y)):4*(x^y)+2*(y^1)+t
 }).join('');
 const group=new Map([[ident,'']]);
 for(const [s,w] of group){
   for(const c of 'AB'){let next=perm(s,c);if(!group.has(next))group.set(next,w+c)}
 }
 const tables=Array.from({length:16},(_,i)=>{
   const bits=i.toString(2).padStart(4,'0'),state=[...ident].map(k=>k^Number(bits[k>>1])).join('');
   return [bits,group.get(state),state]
 });
 const known=Object.fromEntries(tables.map(t=>t.slice(0,2)));
 const addressMap=new Map(B.literals.map(([letter],i)=>[letter,i+1]));
 const header=['OPENQASM 3.0;','include "stdgates.inc";','gate glyph_probe p, s, v {','  ccx p, s, v;','  cx p, s;','}','gate glyph_imprint p, s, v {','  cx s, p;','  x s;','}'];
 function body(w,ports=['q[0]','q[1]','q[2]']){
  return [...w].map(c=>(c==='A'?'glyph_probe':'glyph_imprint')+' '+ports.join(', ')+';')
 }
 const emit=w=>[...header,'qubit[3] q;','// xy = q[0],q[1]; t = q[2]',...body(w),''].join('\n');
function asGates(kind,letter,base){
  const n=24,query=kind==='ask',val=s=>s.codePointAt(0);
  const tape=[],x=i=>tape.push(['x',i]),pair=(i,j,k)=>tape.push(['ccx',i,j,k]);
  const fill=v=>{for(let i=0;i<n;i++)if(v>>>i&1)x(i)};
  if(!query)fill(val(letter));
  else{
    // Reversible equality test on a 24-bit register. No text meaning is inferred.
    fill(val(base)); const before=tape.length;
    fill(0xffffff^val(letter));
    pair(0,1,n);
    for(let i=2;i<n-1;i++)pair(n+i-2,i,n+i-1);
    const unwind=tape.slice(before).reverse();
    pair(2*n-3,n-1,2*n-2);
    tape.push(...unwind);
  }
  const name=i=>i<n?'w['+i+']':i===46?'probe[0]':'carry['+(i-n)+']';
  const src=['OPENQASM 3.0;','include "stdgates.inc";','qubit[24] w;'];
  if(query)src.push('qubit[22] carry;','qubit[1] probe;');
  src.push('// w[0] is the least significant bit. All wires start at 0.');
  for(const [op,...args] of tape)src.push(op+' '+args.map(name).join(', ')+';');
  const bits=new Uint8Array(47);
  for(const [op,a,b,t] of tape)if(op==='x')bits[a]^=1;else bits[t]^=bits[a]&bits[b];
  const written=bits.slice(0,24).reduce((v,b,i)=>v+(b<<i),0);
  if(written!==val(query?base:letter)||bits.slice(24,46).some(Boolean)||query&&bits[46]!==Number(val(base)===val(letter)))throw Error('原格或辅助位未按约定返回');
  return {written,hit:bits[46],src:src.join('\n')+'\n',steps:tape.length}
 }
 L.literalGates=asGates;



































 // Keep the source question and its observations when comparing representations.
 function origin(p){
  const row=parse(p.get('r'));
  if(!R[row])return {};
  const bit=k=>safe(p.get(k),['0','1','?'],'?');
  return {r:short(row),x:bit('x'),y:bit('y'),n:num(p,'n',R[row][6].length,0,R[row][6].length)}
 }
 function gateNav(view,term,key,seq,state={}){
  const row=R[key]?key:'op0A05',requested=state.r===short(row)?state:{r:short(row)};
  const word=term&&[...term].length<=32?term:R[row][1];
  const inputs=/^[01]{2}$/.test(''+state.x+state.y)?parseInt(state.x+state.y+'0',2):null;
  const defs=[['test','按问判别',requested],['literal','字面读写',{...requested,view:'literal',char:word}],
   ['program','两条指令',{...requested,view:'program',w:seq||'-',init:inputs}],
   ['algebra','群、环、域',{...requested,view:'algebra',char:word}]];
  return `<nav class="gate-nav" aria-label="试算方式">${defs.map(([v,n,opt])=>`<a href="${h(url('study/gates',opt))}" ${v===view?'aria-current="page"':''}>${n}</a>`).join('')}<a href="#read/apGs3" class="textlink">附录 G ${icon('right',14)}</a></nav>`
 }
 function qaCode(code,name,hint){
  return `<details class="qa-code"><summary>OpenQASM 3　·　查看程序</summary><p>${h(hint)}</p><pre tabindex="0"><code>${h(code)}</code></pre><div class="actions"><button type="button" class="btn small" data-download-code="${h(name)}.qasm">保存程序</button><button type="button" class="hintlink" data-copy-code>复制代码</button></div></details>`
 }
 function dl(e){
  const b=e.target.closest('[data-download-code],[data-copy-code]');if(!b)return false;
  const value=b.closest('.qa-code').querySelector('code').textContent;
  if(b.hasAttribute('data-copy-code'))L.copy(value);else file(b.dataset.downloadCode,value);
  return true
 }
function literal({p},space){
   const A=globalThis.Assembly,source=origin(p),sourceKey=parse(source.r);
   const permitted=x=>typeof x==='string'&&[...x].length>0&&[...x].length<=32&&[...x].every(v=>!(/[\uD800-\uDFFF]/u.test(v)));
   const safeText=(x,fallback)=>permitted(x)?x:fallback;
   const text=safeText(p.get('char'),'润'),initial=safeText(p.get('base'),'闰');
   let action=p.get('action')==='write'?'write':'ask',index=num(p,'at',0,0,[...text].length-1);
   const save=space('gates','控制器每次取四位十六进制码。转存器用六位容纳一个 Unicode 标量。输入一段文字，点选其中一格，比较系统字、转存格与操作地址。',`<div id="literal-desk"><div id="lit-mode"></div>
    <div class="lit-fields"><label>所查字面<input id="lit-char" value="${h(text)}" autocomplete="off" maxlength="64" spellcheck="false"></label>
    <label id="lit-base-label">与哪一字比较<input id="lit-base" value="${h([...initial][0])}" autocomplete="off" maxlength="2"></label></div>
    <div class="lit-actions">${chips('action',[['ask','核字'],['write','写入空格']],action,'读写方式')}
    <button class="hintlink" id="lit-swap" type="button">互换 ${icon('right',13)}</button>
    <div class="lit-keys">${['润','态','身','我','漂亮','×','0','A','𠮷','智能小猫'].map(w=>`<button type="button" data-letter="${w}">${w}</button>`).join('')}</div></div>
    <div id="lit-slots"></div><div id="lit-body"></div></div>`);
   const one=$('#lit-char'),two=$('#lit-base'),out=$('#lit-body'),slots=$('#lit-slots'),mode=$('#lit-mode');
   let active=one;
   const hex=(n,d=4)=>A.hex(n,d),cells=words=>words.map(w=>`<code>${hex(w)}</code>`).join('');
   const show=w=>/\s|\p{C}|\p{M}/u.test(w)?'U+'+hex(w.codePointAt(0)):w;
   const binary=n=>n.toString(2).padStart(24,'0');
   const bitband=(heading,n,other)=>`<div class="lit-line"><span>${h(heading)}</span><div>${binary(n).match(/..../g).map((s,k)=>`<i class="${s!==binary(other).slice(k*4,k*4+4)?'diff':s==='0000'?'':'one'}">${s}</i>`).join('')}</div></div>`;
   function draw(){
     const a=one.value,b=two.value,ask=action==='ask';
     if(!ask)active=one;
     $('#lit-base-label').hidden=!ask;$('#lit-swap').hidden=!ask||[...a].length!==1;
     const invalid=!permitted(a),bad=ask&&(!permitted(b)||[...b].length!==1);
     one.setAttribute('aria-invalid',invalid);two.setAttribute('aria-invalid',bad);
     const chosen=[...a][index]||[...a][0]||'润',m=records.find(r=>r[4][9]===a||r[4][1]===a),ref=sourceKey||m?.[2]||'op0A05';
     mode.innerHTML=gateNav('literal',chosen,ref,R[ref][6],source);
     if(invalid||bad){slots.replaceChildren();out.innerHTML=`<p class="lit-error" role="status">${invalid?'请输入 1 至 32 个标量。':'比较格只存一个 Unicode 标量。'}</p>`;return}
     const rec=A.transferRegister(a),probe=A.inspectBody(a);
     index=Math.min(index,rec.slots-1);
     const scalar=chosen.codePointAt(0),code=asGates(action,chosen,ask?b:chosen),src='字 '+A.escapeBody(a);
     const entry=records.find(r=>r[4][9]===chosen||r[4][1]===chosen);
     const has=addressMap.has(chosen),labels=B.literals[addressMap.get(chosen)-1];
     const ctx=chosen==='×'?'乘号只作转存。FFFE 在观察端登记另一个来码，不能从这个乘号发出。':chosen==='身'?'识·身 0205 汇看，身·身 02E0 专问全身。单独的字面不选择通道。':chosen==='我'?'字面“我”没有设置 1110 发起标记。':chosen==='醒'?'0FFF 只收不发，字面的“醒”可以照常转存。':chosen==='0'?'这是数字字符。它与无信号的 0000、数值零 0604 及数字指针 8000 分开。':entry?'发令时另按所问取操作地址。这里保留的是字面。':'本机无需为每个可存的字另造一条命令。';
     slots.innerHTML=`<section class="slot-ribbon">
      <div class="act-kicker">转存器　${rec.slots} 格　／　每格 24 比特</div>
      <div class="cell-row">${[...a].map((w,i)=>`<button type="button" data-select-cell="${i}" aria-pressed="${i===index}"><span>${h(show(w))}</span><code>${rec.stored[i]}</code></button>`).join('')}</div>
      <div class="act-kicker">控制器　正文 ${probe.size} 字　／　含包头 ${probe.size+probe.head.length} 字</div>
      <div class="packet-row"><span>${cells(probe.head)}</span>${[...a].map((w,i)=>`<span class="${i===index?'current':''}">${cells(A.transferSymbol(w))}</span>`).join('')}</div>
      <div class="slot-actions"><a class="textlink" href="assembly/index.html#source/${encodeURIComponent(src)}/1">用【字】包住全文 ${icon('right',15)}</a>${m?jump(m[2],'另查【'+a+'】的操作地址 '+m[4][0]):''}</div></section>`;
     out.innerHTML=`<div class="lit-sheet">
       <div class="lit-info"><div class="lit-letter">${h(show(chosen))}</div>
         <small>U+${hex(scalar)}　／　${rec.stored[index]}</small><b>第 ${index+1} 格　${A.transferSymbol(chosen).length} 个系统字</b>
         <p>${ctx}</p>${entry?jump(entry[2],'本表 '+entry[4][0]+' 的两问'):''}
       </div>
       <div class="lit-probe"><div class="act-kicker">${ask?'字面相等判别':'向空字格写入'}　／　${code.steps} 道门</div>
        ${bitband(ask?'所问':'所写',scalar,ask?code.written:0)}${bitband(ask?'原格':'写后',code.written,scalar)}
        <div class="lit-out" aria-live="polite"><strong>${ask?(code.hit?'相同':'不同'):'已写入'}</strong><span>${ask?'答位 '+code.hit:'U+'+hex(code.written)}</span></div>
        <p>${ask?'先制备原格，逐位比较，反算后原格不变，22 个辅助位复零。先比一个标量，组合后是否等义须另问。':'空格从全零起。只翻转目标码中取 1 的位。原格若有旧值，须另行安置。'}</p>
        ${qaCode(code.src,'transfer_'+hex(scalar,6),'一个标量的可逆演算，位号 0 对应最右一位。')}
       </div></div>
       <div class="lit-detail"><div>${has?`<b>在本书中</b>　${h(labels[2])}　${h(labels[1]).slice(0,64)}${String(labels[1]).length>64?'…':''}`:'本书检索表中没有收录这一字面，其转存值仍可计算。'}</div><div class="actions">${read('ch16s2','转存器为什么取六位')}${read('ch16s3','字面与管辖')}</div></div>`;
     save({...source,view:'literal',char:a,base:ask?b:undefined,action,at:index},'六位转存　'+show(chosen))
   }
   one.onfocus=()=>active=one;two.onfocus=()=>active=two;
   one.oninput=ev=>{if(!ev.isComposing){index=0;draw()}};two.oninput=ev=>{if(!ev.isComposing)draw()};
   one.oncompositionend=two.oncompositionend=()=>{index=0;draw()};
   $('#literal-desk').onclick=e=>{
     if(dl(e))return;
     const btn=e.target.closest('button');if(!btn)return;
     if(btn.dataset.pick==='action'){action=btn.dataset.value;$$('[data-pick="action"]').forEach(t=>t.setAttribute('aria-pressed',t.dataset.value===action))}
     else if(btn.dataset.letter){const w=btn.dataset.letter;if([...w].length!==1)active=one;active.value=w;active.focus();active.select();if(active===one)index=0}
     else if(btn.dataset.selectCell!=null)index=+btn.dataset.selectCell;
     else if(btn.id==='lit-swap'){[one.value,two.value]=[two.value,one.value];index=0}
     else return;
     draw();if(btn.dataset.selectCell!=null)slots.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
   };
   draw()
 }


























































 function program({p},space){
   const source=origin(p),sourceKey=parse(source.r)||'op0A05',seed=p.get('w');
   let w=seed==='-'?'':/^[AB]{1,48}$/.test(seed||'')?seed:R[sourceKey][6];
   let start=num(p,'init',6,0,7);
   const save=space('gates',L.inline('固定三根线，先后执行【态】与【刻】。改动次序，比较八种起点，并检验哪些程序能把前两位原样交还。'),gateNav('program',R[sourceKey][1],sourceKey,w,source)+'<div id="pg-desk"></div>');
   const host=$('#pg-desk');
   function show(){
    const val=[...w].reduce(perm,ident),shortest=group.get(val),tab=tables.find(([,seq,s])=>val===s);
    const acceptable=Boolean(tab),bits=tab?.[0];
    let subset=acceptable?records.filter(r=>r[4][5]===bits):[],initial=start.toString(2).padStart(3,'0');
    const path=['始',...w].map((c,i)=>[c,(i?Number([...w.slice(0,i)].reduce(perm,ident)[start]):start).toString(2).padStart(3,'0')]);
    const moves=['A','B'].map((v,i)=>`<button class="pg-${v}" type="button" data-pick="add" data-value="${v}" ${w.length===48?'disabled':''}>${glyph(i?'刻':'态',false)} ${v}</button>`).join('');
    host.innerHTML=`<div class="pg-work"><section class="pg-write">
      <div class="pg-edit">${moves}<button data-pick="undo" ${w?'':'disabled'}>撤一步</button><button data-pick="flip" ${w.length<2?'disabled':''}>倒序</button><button data-pick="wipe" ${w?'':'disabled'}>清空</button></div>
      <div class="pg-ribbon"><small>按从左到右的次序执行　/　${w.length} 步</small>
      <div>${w?[...w].map(v=>`<b class="pg-${v}">${v}</b>`).join(''):'<span>空串　·　恒等变换</span>'}</div></div>
      <p>${w===shortest?'在这两种正向指令下，已经不能更短。':`相同的八种结果也可以用 ${mono(shortest||'空串')} 得到。<button class="textlink" data-pick="shorten">换用短式</button>`}</p>
      <div class="pg-tape"><div class="act-kicker">所选起点　${initial}　→　${path.at(-1)[1]}</div>
       <div class="pg-steps">${path.map(([name,bits])=>`<span><small>${name}</small>${bits.slice(0,2)}<b>${bits[2]}</b></span>`).join('')}</div></div>
      <p>${L.inline('【态】把原来前两位的进位异或到答位，再更新第二位。【刻】把前两位组成的数循环加一。这里给出两种可逆实现，不要求一次观察也能倒转。')}</p>
     </section><section class="pg-eight"><div class="act-kicker">八种起点　/　选一组查步骤</div>
      <div class="pg-list">${[...val].map((z,i)=>{
        let a=i.toString(2).padStart(3,'0'),b=Number(z).toString(2).padStart(3,'0');
        return `<button type="button" data-pick="init" data-value="${i}" aria-pressed="${i===start}"><span>${a}</span>${icon('right',14)}<span class="${a.slice(0,2)===b.slice(0,2)?'kept':'lost'}">${b.slice(0,2)}<b>${b[2]}</b></span></button>`
      }).join('')}</div>
      <div class="pg-result" aria-live="polite">${acceptable?`输入全部还原。答表　<b>${bits}</b>`:'至少一组输入的前两位改变了，尚不能用作保留输入的判别。'}</div>
     </section></div>
     <div class="pg-more">
      <div><h3>十六种答表</h3><p>从恒等变换出发，每次各试两种后继，已经见过的排列不再计数。共得到 ${group.size} 种。要求保留前两位，余下 ${tables.length} 种。</p></div>
      <div class="pg-pick">${tables.map(([code,v])=>`<button type="button" data-pick="table" data-value="${code}" aria-pressed="${bits===code}" title="${v||'空串'}">${code}</button>`).join('')}</div>
      <div class="pg-match">${subset.length?`附录有 ${subset.length} 条用同一答表。试查　${subset.slice(0,6).map(v=>jump(v[2],v[4][1])).join('　')}`:acceptable?'附录未采用这一张答表。':'点任一答表，换入一条能保留输入的短式。'}</div>
     </div>
     ${qaCode(emit(w),'三位_'+(w||'恒等'),'程序仅定义线路。未指定输入制备或末尾测量。页面列出八种计算基输入的结果。')}
     <div class="actions pg-book">${read('ch06s3','生成元、幺元与四元域')}${read('ch06s4','两条指令的生成范围')}${read('apFs11','附录 F 的短式推导')}</div>`;
    save({...source,view:'program',w:w||'-',init:start},'两条指令　'+(w||'空串')+' · '+initial)
   }
   host.onclick=e=>{
    if(dl(e))return;
    let t=e.target.closest('button[data-pick]');if(!t||t.disabled)return;
    let f=t.dataset.pick,v=t.dataset.value;
    if(f==='init')start=Number(v);
    if(f==='table')w=known[v];
    if(f==='add'&&w.length<48)w+=v;
    if(f==='undo')w=w.slice(0,-1);
    if(f==='flip')w=[...w].reverse().join('');
    if(f==='wipe')w='';
    if(f==='shorten')w=group.get([...w].reduce(perm,ident));
    restore(host,show)
   };
   show()
 }
 L.qMethod=Object.freeze({asGates,emit,group,tables,addressMap,perm})


 // 第6.3节。二元标签上的二阶矩阵用四位、按行存。群环的六个系数另占六位。
 const labelStudy=(()=>{
   const names=['I','R','K','T','T²','RKR'],elems=[9,11,13,7,14,6],modes=['0','I','T','T²'],field=[0,9,7,14];
   const inner=(v,w)=>((v&w)&1)^((v&w)>>1);
   const on=(m,x)=>2*inner(m>>2,x)+inner(m&3,x);
   const mul=(x,y)=>{const u=on(x,on(y,2)),v=on(x,on(y,1));return (u&2)*4+(v&2)*2+(u&1)*2+(v&1)};
   const reduceSeq=s=>[...s].reduce((val,c)=>mul(c==='R'?11:13,val),9);
   const coverage=Array.from({length:64},(_,a)=>elems.reduce((v,m,i)=>a&(1<<i)?v^m:v,0));
   const prod=(a,b)=>{
    let out=0;
    for(let i=0;i<6;i++)if((a>>i)&1)for(let j=0;j<6;j++)if((b>>j)&1)
     out^=1<<elems.indexOf(mul(elems[i],elems[j]));
    return out
   };
   const cycle=code=>{
     let bits=code.toString(2).padStart(24,'0'),path=[bits];
     for(let k=0;k<3;k++)path.push(path.at(-1).replace(/../g,s=>on(7,parseInt(s,2)).toString(2).padStart(2,'0')));
     return path
   };
   return {names,elems,modes,field,on,mul,reduceSeq,coverage,prod,cycle}
 })();
 L.labelStudy=labelStudy;
 function algebra({p},space){
   const {names,elems,modes,field,on,mul,reduceSeq,coverage,prod,cycle}=labelStudy;
   const parts=[['group','群'],['ring','群环'],['field','四元域']],source=origin(p);
   let row=parse(source.r)||'op0A05',letter=[...(p.get('char')||R[row][1]||'润')][0];
   let part=safe(p.get('part'),parts.map(z=>z[0]),'group'),seq=/^[RK]{1,12}$/.test(p.get('seq')||'')?p.get('seq'):p.get('seq')==='-'?'':'RK';
   let start=num(p,'v',1,0,3),a=num(p,'a',9,0,63),b=num(p,'b',16,0,63),op=p.get('op')==='mul'?'mul':'add';
   let f=num(p,'f',2,0,3),g=num(p,'g',3,0,3),op2=p.get('by')==='add'?'add':'mul';
   const save=space('gates',L.inline('先只留两格。用【态】读、用【刻】写，能有几种结果？把几种结果相加，又会留下什么？'),
     gateNav('algebra',letter,row,R[row][6],source)+'<div id="alg-desk"></div>');
   const box=$('#alg-desk');
   const bits=v=>v.toString(2).padStart(2,'0');
   const caption=code=>code===0?'0':names.filter((_,i)=>(code>>i)&1).map(z=>'['+z+']').join(' + ');
   const matrix=m=>{
    let s=m.toString(2).padStart(4,'0');
    return `<span class="al-matrix" role="img" aria-label="矩阵，上行 ${s[0]}、${s[1]}，下行 ${s[2]}、${s[3]}">${[...s].map(z=>`<i class="${z==='1'?'set':''}">${z}</i>`).join('')}</span>`
   };
   const opt=(key,list,value,label)=>chips(key,list,value,label);
   const action=(key,msg,extra='')=>`<button type="button" class="al-go" data-pick="${key}" ${extra}>${msg}</button>`;
   const selectOp=(key,current)=>opt(key,[['add','相加'],['mul','相乘']],current,'运算方式');
   function drawGroup(){
    const answer=reduceSeq(seq),n=elems.indexOf(answer),rows=[0,1,2,3];
    const y=v=>24+v*51;
    const path=[start];for(const c of seq)path.push(on(c==='R'?11:13,path.at(-1)));
    const pairs=cycle(letter.codePointAt(0)),moved=on(answer,start);
    const example=`<div class="al-circuit"><svg viewBox="0 0 350 201" role="img" aria-label="${rows.map(v=>bits(v)+' 到 '+bits(on(answer,v))).join('，')}">
     ${rows.slice().sort((u,v)=>(u===start)-(v===start)).map(v=>{
       let out=on(answer,v),ink=start===v?'var(--green)':'#566e60';
       return `<path d="M54 ${y(v)}C153 ${y(v)} 193 ${y(out)} 288 ${y(out)}" fill="none" stroke="var(--panel)" stroke-width="7"/>
        <path d="M54 ${y(v)}C153 ${y(v)} 193 ${y(out)} 288 ${y(out)}" fill="none" stroke="${ink}" stroke-width="${start===v?2.5:1.5}"/>
        <path d="M285 ${y(out)-5}l10 5-10 5Z" fill="${ink}"/>
        <circle cx="54" cy="${y(v)}" r="3.5" fill="${ink}"/>`
      }).join('')}
     ${rows.map(v=>`<text x="13" y="${y(v)+7}" fill="${start===v?'var(--green)':'var(--ink)'}">${bits(v)}</text>
      <text x="310" y="${y(v)+7}" fill="${moved===v?'var(--green)':'var(--ink)'}">${bits(v)}</text>`).join('')}
    </svg></div>`;
    return `<div class="act-view al-main"><section>
     <div class="act-kicker">两格先后变换　/　${seq.length} 步</div>
     <div class="al-line al-controls">${action('R',glyph('态',false)+' R',seq.length===12?'disabled':'')}${action('K',glyph('刻',false)+' K',seq.length===12?'disabled':'')}${action('pop','撤一步',seq?'':'disabled')}${action('reset','清空',seq?'':'disabled')}</div>
     <div class="al-path">${path.map((v,i)=>`<div><small>${seq[i-1]||'始'}</small><b>${bits(v)}</b></div>`).join('')}</div>
     <p>${L.inline('【态】保持左格，把两格之和写到右格。【刻】保持右格，把和写到左格。两格都是 1 时，和取 0。')}</p>
     <div class="al-line">${opt('v',rows.map(v=>[v,bits(v)]),start,'起点')}${action('rk','再走一轮',seq.length>10?'disabled':'')}</div>
     <p>点“再走一轮”，先读后写。按矩阵记法，先做的写在右边，所以这一轮记为 <b>T = KR</b>。</p>
    </section><section>
     <div class="al-sum" aria-live="polite"><strong>${names[n]}</strong>${matrix(answer)}<span>${bits(start)} → ${bits(moved)}</span></div>
     ${example}
     <div class="al-line">${opt('form',names.map((v,i)=>[i,v]),n,'查看六种变换')}</div>
     <p>${n===0?(seq?'走完这一串，四个起点都回到原处。它与什么也不做等效。':'没有指令也有结果。每个起点都留在原处，这就是幺元 I。'):n===3||n===4?'00 留在原位，三个非零位置轮换。连走三轮，每个位置都回来。':'两个位置互换，另两个留在原位。把同一变换再做一次，便回到原处。'}${seq.length===12?' 一次最多排十二步。':''}</p>
    </section></div>
    <div class="act-view al-code"><div>
     <div class="act-kicker">把一轮往来用到一个字上</div><h2>${glyph(letter,false)} <small>转存 ${Assembly.hex(letter.codePointAt(0),6)}</small></h2>
     <p>把24 个转存比特分成 12 对，每一对都照 T 轮转。三轮之后核对首尾。中间两行只是计算状态，暂不拿它们另认两个字。</p>
     <div class="actions">${read('ch06f1','图 6.1')}${read('ch06s3','第 6.3 节')}</div>
     </div><div class="al-bits">${pairs.map((s,i)=>`<div><b>${['原字','一轮','二轮','三轮'][i]}</b>${s.match(/../g).map((pair,k)=>`<i class="${pair===pairs[0].slice(k*2,k*2+2)?'back':''}">${pair}</i>`).join('')}</div>`).join('')}</div></div>`
   }

   function drawRing(){
    const out=op==='add'?a^b:prod(a,b),m=coverage[out];
    const side=(key,label,v)=>`<div class="al-term">
     <div class="al-sum"><b>${label} =</b><code>${caption(v)}</code><span class="al-arrow">→</span>${matrix(coverage[v])}</div>
     <div class="al-set" role="group" aria-label="勾选 ${label} 中的项">${names.map((n,i)=>`<button type="button" data-pick="${key}" data-value="${i}" aria-pressed="${Boolean(v&(1<<i))}">${n}</button>`).join('')}</div>
    </div>`;
    const alt=coverage.flatMap((x,i)=>x===m?[i]:[]);
    return `<div class="act-view al-main"><section>
     <div class="act-kicker">把六种变换当作六个可以勾选的项目</div>
     ${side('a','X',a)}
     <div class="al-line">${selectOp('op',op)}${action('exchange','交换 X、Y')}</div>
     ${side('b','Y',b)}
     <p>${op==='add'?'两份勾选合在一起，重复的项两两抵消。六处都不勾是空和 0。只勾 I 是乘法幺元 [I]。':'XY 表示每一对都先做 Y 中选的变换，再做 X 中选的变换。把所有结果相加，重复的项两两抵消。'}</p>
     <div class="al-line">${action('kernel','三项相加得零')}${action('order','试算 [K][R]')}</div>
    </section><section>
     <div class="act-kicker">形式和与矩阵　/　64 → 16</div>
     <div class="al-term al-answer" aria-live="polite"><div class="al-sum"><b>${op==='add'?'X + Y':'XY'} =</b><code>${caption(out)}</code><span class="al-arrow">→</span>${matrix(m)}</div></div>
     <p>${!m&&out?'形式和中仍有项目。让它们分别作用在同一输入上，再把结果按格相加，四种输入都得到 00。':!out?'形式和已经为空，作用到两格上的结果也是零。':'把各项化成矩阵，同位置相加。每一格只保留 1 出现次数的奇偶。'}</p>
     <div class="al-samples">${[0,1,2,3].map(x=>`<div><i>${bits(x)}</i><small>↓</small><b>${bits(on(m,x))}</b></div>`).join('')}</div>
     <div class="act-kicker">得到这个矩阵的全部写法</div>
     <div class="al-alt">${alt.map(k=>`<button type="button" data-pick="load" data-value="${k}" aria-pressed="${k===out}" aria-label="取 ${caption(k)} 为 X，Y 取零">${caption(k)}</button>`).join('')}</div>
     <p>任选一行放回 X，令 Y 为零。四种写法正好说明，观察两格的结果，还原不出原先勾的是哪几项。</p>
    </section></div>`
   }
   function drawField(){
    const calc=(i,j)=>field.indexOf(op2==='mul'?mul(field[i],field[j]):field[i]^field[j]);
    const k=calc(f,g),sign=op2==='mul'?'·':'+',symbol=i=>modes[i];
    const text=op2==='mul'?(f*g===0?'只要有一项为零，乘积便是零。零没有乘法逆元。':k===1?'乘积是 I。所选的两个元素互为乘法逆元。':'三个非零元素依次轮转。试着给每一行各找一格 I。'):f===g?'每一项加上自身都是零。把四个元素编成 0 到 3，再做模 4 加法，便得不到这个结果。':f*g===0?'零是加法幺元。与零相加，另一项保持不变。':'两个不同的非零元素相加，得到第三个非零元素。';
    return `<div class="act-view al-main"><section>
     <div class="act-kicker">四元域　/　点一个交点</div>
     <div class="al-line">${selectOp('by',op2)}</div>
     <table class="al-table" aria-label="${op2==='mul'?'乘':'加'}法表"><thead><tr><th>${sign}</th>${modes.map((v,j)=>`<th scope="col" class="${j===g?'sel':''}">${v}</th>`).join('')}</tr></thead>
      <tbody>${modes.map((v,i)=>`<tr><th scope="row" class="${i===f?'sel':''}">${v}</th>${modes.map((name,j)=>`<td><button type="button" class="${i===f||j===g?'line':''}" data-pick="at" data-value="${4*i+j}" aria-pressed="${i===f&&j===g}" aria-label="${v} ${sign} ${name} 等于 ${symbol(calc(i,j))}">${symbol(calc(i,j))}</button></td>`).join('')}</tr>`).join('')}</tbody>
     </table>
    </section><section>
     <div class="act-kicker">选中一格　/　矩阵验算</div>
     <div class="al-big" aria-live="polite">${symbol(f)} ${sign} ${symbol(g)} = <b>${symbol(k)}</b></div>
     <div class="al-line al-multiply">${matrix(field[f])} ${sign} ${matrix(field[g])} = ${matrix(field[k])}</div>
     <p>${text}</p>
     <p>只取零、恒等变换 I、一轮往来 T 和两轮往来 T²。它们在二元矩阵环中组成一个子域。T³ = I，T² + T + I = 0。</p>
     <div class="al-line">${action('toRing','查同一算式的形式和')}</div>
    </section></div>`
   }
   function draw(){
    const pane=part==='group'?drawGroup:part==='ring'?drawRing:drawField;
    box.innerHTML=`<div class="act-select"><div class="act-kicker">第 6.3 节　/　二元标签</div>${opt('part',parts,part,'代数结构')}</div>
     ${pane()}
     <div class="act-end"><div>这里的矩阵作用于两格二元标签。量子态的四个复振幅须另算。换到“两条指令”时，进位、递增和答格才加入模型。</div>
      <div class="actions">${read('ch06s3','回到正文')}${read('apFs10','读附录 F 的推导')}</div></div>`;
    const params=part==='group'?{seq:seq||'-',v:start}:part==='ring'?{a,b,op}:{f,g,by:op2};
    save({...source,view:'algebra',part,char:letter,...params},'两格演算 · '+parts.find(v=>v[0]===part)[1])
   }
   box.onclick=event=>{
    const button=event.target.closest('button[data-pick]');if(!button||button.disabled)return;
    const {pick,value}=button.dataset;
    switch(pick){
     case 'part':part=value;break;
     case 'v':start=Number(value);break;
     case 'R':case 'K':if(seq.length<12)seq+=pick;break;
     case 'reset':seq='';break;
     case 'pop':seq=seq.slice(0,-1);break;
     case 'rk':if(seq.length<=10)seq+='RK';break;
     case 'form':seq=['','R','K','RK','KR','RKR'][+value];break;
     case 'a':a^=1<<Number(value);break;
     case 'b':b^=1<<Number(value);break;
     case 'op':op=value;break;
     case 'exchange':[a,b]=[b,a];break;
     case 'load':a=Number(value);b=0;op='add';break;
     case 'order':a=4;b=2;op='mul';break;
     case 'kernel':a=9;b=16;op='add';break;
     case 'by':op2=value;break;
     case 'at':f=Number(value)>>2;g=Number(value)&3;break;
     case 'toRing':a=[0,1,8,16][f];b=[0,1,8,16][g];op=op2;part='ring';break;
     default:return
    }
    restore(box,draw);
    if(pick==='toRing'){box.querySelector('[data-pick="part"][aria-pressed="true"]')?.focus({preventScroll:true});box.scrollIntoView({block:'start',behavior:'instant'})}
   };
   draw()
 }


 function poseSvg(foot,mask,hand,mini=false,following=false,parts=false){
   const flat=mini==='reference',front=foot==='front',loose=hand==='give',cropped=mask==='feet',screen=mask==='top';
   const later=following&&!mini&&!screen&&!cropped;
   const label=later?(front?'双脚绷直，身体向左前下方斜落成一字马':'下脚离地，腾空以后的去向未定'):cropped?'只见落地脚':(screen?'遮去落地脚的':'')+'站立一字马侧影，向前高举，绷脚，趾尖向画面左下方微收，'+(loose?'上手指稍松':'上手握脚')+'，下手放'+(flat?'，全脚掌平放':'');
   const box=cropped?'181 347 128 128':mini==='reference'?'68 -143 342 608':mini?'26 0 404 470':'0 0 480 480';
   const skin='#f6f8f1',ivory='#e6efe7',shade='#bed1c5',green='#91aa9c',line='#354e41',rim='#fbfdf8';
   const grid=Array.from({length:9},(_,i)=>`<path d="M${i*52+32} 12V452 M25 ${i*52+31}H455" stroke="#19251d" stroke-width=".75"/>`).join('');
   const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#07190f" stroke="var(--green)" stroke-width="1.7"/>`;
   const tags=`<g font-size="15" font-family="var(--sans)" fill="#ccdad0" stroke-linejoin="round">
     <path d="M130 61H111L94 78H29 M353 223H379L397 205H451" stroke="#75927e" stroke-width="1" fill="none"/>
     ${dot(130,61)}${dot(353,223)}
     <text x="30" y="70">${loose?'指稍松':'上手定'}</text><text x="449" y="196" text-anchor="end">下手放</text></g>`;
   // All four contours join the shin at the same three pairs of points. A mask removes the actual geometry.
   const sole=screen?'L248 370':flat?'C265.5 386 266 398 267 415 C267.7 424 272 432.4 270.6 442.6 Q269.1 450.6 261.8 451 L253 451 C244.1 450.6 245.2 448.2 235 449 Q227 451.5 220.3 451 L200.2 451 C193.5 451 193 446 197.2 444.6 Q199.4 443.9 204 443.7 Q207.2 442.7 210.2 442.8 C220.1 441.7 227 437.8 233 434.5 C245.2 428.4 247.9 421 248.7 410.3 Q250 394 248 370':later?'C266 382 264 388 268 397.5 C270.3 403.4 269 407 263.8 409.2 C256 412.4 252 422.2 251.4 433.8 Q251.3 436.6 249.1 439.8 Q248.7 443.9 249.6 447.8 C250.5 451.4 249.3 455.6 246.2 457.7 Q243.6 459.3 241.7 456 Q240 453.7 239.6 448.9 Q238.3 447.7 238.2 444.5 C236 437.8 235.3 428.8 237.9 417.9 C240 407.1 245.7 397.4 246.4 388.3 Q248.4 380.2 248 370':front?
     'C266 383 262.5 390 267 396 Q273.7 403 266.6 408.3 C257.6 414.4 254.3 423.4 255.4 431.6 C256 438.2 256.6 443 253.8 447.6 Q251.5 451 247.5 451 L222 451 C217 451 217.8 446.5 221.7 445.7 Q223.8 445 228.3 445 Q230.4 443.9 233 444.2 C237.8 443.9 238.7 440.3 238 435.4 C235.4 423.5 236.8 417.3 241 407.5 C244.1 401 246.3 394.6 247 389 C248.4 382.8 249.3 378 248 370':
     'C266 383 263.8 389.2 267.7 397.3 C270 402.5 269.2 406.1 263.8 409 C254.8 413.1 250.5 423 252.5 431.6 Q253.3 435 252.8 437.7 C253.4 441.5 257 443.6 257.2 446.3 Q257.7 450.3 254.1 450.9 Q251.1 451.35 248.5 450.9 C245.8 450.6 243.9 447.9 242.8 445.8 Q240.6 443.2 239.6 439.7 Q238.2 438.8 237.7 435.5 C235.1 429 234.8 422.3 237 415.5 C240.2 404.4 245.4 398.8 246.4 388 Q248.2 380.5 248 370';
   const arch=screen?'L260 370':flat?'C264.5 392 262.9 401.1 264.7 419.6 C265.9 426.8 269.7 433.6 268.8 442 Q267.6 449 261 449 H254 C246.1 448.2 244.5 445.5 234.4 447 Q223 450.4 203.5 449.7 C217.8 446.4 224 445.6 230.5 441.9 C245.9 435.9 254.6 425.9 257.6 417.3 Q261.8 402.6 260 370':later?'C264.8 382.3 262.2 390.4 266.2 399.4 Q268.4 404.7 260.7 408 C252.4 411.2 249.3 422.9 249.3 429.4 C249.3 434.8 244.8 438 247 446.2 Q248.7 454.9 244 456.4 C246 451.7 240.8 442.8 242.3 433 Q243.6 420.5 251.9 407 Q258.9 399.8 258.6 390.4 L260 370':front?
     'M263.7 375.5 Q259 391.2 265.8 399.6 Q270.7 403.3 264.1 408 Q251.6 417 253 431 C253.7 437 254.2 443 251.9 446.4 Q250.4 449 245.4 449 L221.2 449.3 Q224.4 448.3 231.6 447.6 Q241.7 447.6 244 442 C247.1 436.5 241.7 427.4 247 418 Q249.4 411.9 257.1 406 C261.6 401 257.8 394.8 259 386 L260 370':
     'M263.6 377.5 Q260.7 390 265.3 399 Q267.7 404.1 260.7 407.5 C250.3 412.9 246.3 423.2 250.3 434.4 C248.6 440.4 254.4 444.5 254.8 446.8 Q255.1 448.8 252.5 449 Q251.4 446.7 247.8 443.1 C244 437.1 240 430.2 241.9 422.2 C243.4 413.4 248.5 407 254.7 401.7 C259.6 396.8 257.8 392 258.9 385 L260 370';
   const support=`<g stroke-linejoin="round" stroke-linecap="round">
     <path d="M234 220 C260 219 285 226 281 243 C276 266 259 298 262 316 C264 329 271 334 271 348 Q271 357 268 370 ${sole} C245 353 243 346 243 330 C243 323 237 322 237 312 C237 306 236 299 234 289 C229 266 226 243 234 220Z" fill="${skin}"/>
     <path d="M258 319 C267 331 273 346 266 370 ${arch} C262 348 260 341 253 330 Q259 334 264 342 Q263 333 258 319Z" fill="${shade}"/>
     ${cropped?'':`<path d="M231 232 Q258 225 280 240 C276 262 261 289 260 308 Q257 280 266 260 Q260 255 256 259 Q250 262 246 270 Q249 255 244 249 L231 251Z" fill="${shade}"/>
     <path d="M239.6 312 Q242 319 249 319 M256 308 Q253 319 260 326 M248 339 Q252 344 254 358" fill="none" stroke="${green}" stroke-width=".82"/>`}
     ${screen?'':`<path d="${flat?'M253 416 Q249.4 420 253.8 423 M257.4 412.8 Q255.8 415.8 257.7 420 M231.3 437.8 Q222 441.7 216 443.3 M208.8 443.8 Q213.8 444 214.2 446.6 M197.1 446.7 Q198.8 445.3 202 445.5':later?'M250.4 394 Q246.7 397.4 249.9 400.3 M254.9 391 Q252.8 394 254 396.6 M240.7 421 Q238.3 429 240 434.2 M240.6 444 Q242.9 445.7 244.6 444.9 M241.6 449.8 Q241.4 454.3 244 455.4':front?'M251.1 395 Q247.1 399 251.9 402 M256 392.5 Q253.9 395.1 255.2 398.4 M241.3 427 Q242 432 241.4 435.7 M234.1 444.8 Q237.4 444.1 238.1 446.4 M228.7 446.4 L231.2 446.6 M220.4 447.9 Q221.8 446.5 225 446.5':'M250.4 394 Q246.7 397.4 249.9 400.3 M254.9 391 Q252.8 394 254 396.6 M239.9 417 Q237.8 424 239.7 429.6 M241.4 440.3 Q244.2 441.5 245 440 M245.7 445 Q247.3 445.8 248.5 445 M248 448.1 Q249.2 449.7 252 449.3'}" fill="none" stroke="${green}" stroke-width=".75"/>`}
   </g>`;
   const ground='<path d="M32 452H448" stroke="#779584" stroke-width="1"/>';
   const mark=(x,w)=>`<path d="M${x} 453h${w}" stroke="var(--green)" stroke-width="3.6" stroke-linecap="butt"/>`;
   const contact=flat?mark(200.2,20.1)+mark(253,8.8):front?mark(222,25.5):mark(248.5,5.6);
   const lowArm=`<path d="M264 107 C275 110 282 113 287 125 C294 141 305 155 316 164 C330 176 332 199 342 214 C346 220 347 223 347 227 L348 237 Q348 240 346 238 L344 230 L344 237 L342 243 Q340 246 339.5 243 L341 237 L340.5 232 L339.5 238 L335 247 Q332 250 332 247 L336 237 L335 234 Q331 243 325 246 Q322 247 324 244 L330 235 Q332 231 331.5 228 L327.5 233 Q323 235 326 231 L330.5 222 Q333 218 330 213 C320 199 309 191 305 182 C299 172 281 162 266 144Z" fill="#d4e3d9"/>
    <path d="M272 112 C282 116 284 129 292 141 C296 150 307 160 311 167 Q316 176 318 183 Q311 176 308 175 Q315 189 328 206 Q338 220 331 226 Q334 219 329 212 C319 199 309 188 305 180 Q301 174 294 169 L270 144Z" fill="#a2baac"/>
    <path d="M302 167 Q307 172 315 173 M334 221 Q341 222 343 226 M335 230 L335 234 M340 229 L340.5 232" fill="none" stroke="#7d9c89" stroke-width=".87"/>`;
   const head=`<path d="M251 88 C254 103 245 108 238 111 L280 120 C274 108 265 103 271 82Z" fill="${skin}"/>
    <path d="M252 90 Q254 99 249 103 L256 98 Q260 108 272 112 Q265 99 269 87Z" fill="${shade}"/>
    <g transform="rotate(5 255 78)">
     <path d="M236 65 C240 52 260 48 272 63 Q281 76 264 88 C259 92 253 95 245 97.5 Q241 98.3 240 95 L239.8 92 Q237.6 92 237.2 90 L238.4 88.9 Q235.9 88.5 236.6 86.7 L237.1 85 Q232.1 84 233.5 82 L237.1 76 Q237.6 75 236 73.5 Q234.5 72 236 65Z" fill="${skin}"/>
     <path d="M259 55 C256 49 258 42 266 39 C274 36 282 40 284 47 C286 56 278 62 272 61Z" fill="#3b584c" stroke="${rim}" stroke-width="1.25"/>
     <path d="M260 52 Q263 39 276 41 C264 44 266 48 260 52 M268 52 Q280 42 279 51 Q281 47 278 45 Q284 48 281 54 Q276 58 269 53Z" fill="#98b4a6"/>
     <path d="M235 67 C236 55 248 49 258 50 C271 50 281 61 279 73 Q279 82 269 89 C265 89 261 84 259 80 Q254 79 253 74 Q253 71 249 69 Q245 66 244 62 Q239 63 235 67Z" fill="#436152" stroke="${rim}" stroke-width="1.25"/>
     <path d="M237 62 C244 51 258 50 267 55 C258 53 253 55 249 57 Q263 57 275 66 Q264 61 255 61 Q265 70 277 70 C261 73 256 63 246 62 Q248 67 254 70 Q251 71 244 62 Q237 63 236 65Z" fill="#b4cec0"/>
     <path d="M256 78 C254 73 263 71 262 77 Q261 83 258 82Z" fill="${skin}"/>
     <path d="M258 79 Q261 74 258 76 M243 97 Q251 95 256 88 M261 72 Q268 79 275 78 M262 81 Q265 85 269 85" fill="none" stroke="#a9c1b2" stroke-width=".92"/>
     <path d="M239 71 Q243 68.3 247 71 M237 89 L241 88.8 M237 83 Q238 82.5 239.1 83" fill="none" stroke="#6e8778" stroke-width=".82"/>
     <path d="M246 74.7 Q242 77 236 74 L238.6 76.3 Q242 77.8 246 74.7Z" fill="${line}"/>
    </g>`;
   const torso=`<path d="M248 105 C240 112 234 111 230 122 C226 133 220 141 228 155 C234 167 234 179 229 193 L222 209 C224 232 264 245 279 227 Q286 212 275 199 C264 184 269 169 276 151 C283 134 281 122 274 113 Q269 108 262 108Z" fill="${ivory}"/>
     <path d="M228 128 Q243 142 264 130 Q246 147 225 137 Q226 150 245 151 Q266 151 277 129 C278 149 265 162 266 179 Q264 170 266 160 Q258 171 256 184 Q264 187 269 182 L275 200 Q262 195 256 190 C245 179 256 162 238 166 Q246 163 254 152 Q244 157 231 153Z" fill="${shade}"/>
     <path d="M246 136 C260 142 276 124 275 118 M257 150 Q269 144 272 137 M258 179 Q258 171 261 167" stroke="#adc4b6" stroke-width="1" fill="none"/>`;
   const drape=`<path d="M234 192 Q251 197 272 190 C285 210 292 240 296 263 C298 279 302 292 310 303 Q306 303 299 301 L301 310 C273 302 277 277 245 259 L231 252Z" fill="#82a998" fill-opacity=".57" stroke="#98baaa" stroke-width=".8"/>
     <path d="M273 193 C283 214 282 229 289 244 Q297 275 300 289 Q277 275 267 247 Q273 261 275 277 Q268 261 258 260 Q236 254 229 252 L222 207Z" fill="#c3d6cb" fill-opacity=".73"/>
     <path d="M270 194 C253 201 232 206 222 224 Q224 246 241 253 C250 257 261 254 271 263 Q281 273 295 272 C288 254 289 211 270 194Z" fill="#dcebe1" fill-opacity=".94"/>
     <path d="M270 195 C259 210 253 211 237 218 Q253 217 265 206 Q258 230 236 240 Q244 241 257 234 C251 240 248 244 236 245 C249 247 268 253 280 263 C274 254 263 248 264 231 C270 249 278 250 283 257 Q277 245 278 226 L284 236 Q279 212 270 195Z" fill="${skin}"/>
     <path d="M235 187 Q250 193 272 187 L275 194 Q257 202 235 197Z" fill="#7a9b8c"/>
     <path d="M272 195 Q267 215 271 227 M285 224 Q286 269 298 293 M294 271 C276 273 273 254 248 254 M237 191 Q252 197 272 189" fill="none" stroke="#f4faf5" stroke-width=".92"/>`;
   // The ankle stays extended. Only the ends of the toes turn down to the viewer’s left.
   const lift=`<path d="M231 252 C208 227 202 201 197 176 C194 164 188 154 186 148 C184 142 184 139 182 132 C177 115 166 88 158 68 C154.6 59.7 152.2 56.6 146.2 54.2 C140.2 51.8 137.8 50.6 137.6 45.3 Q137.5 38.7 130.9 33.6 C126.7 30.1 123.2 28.4 120.3 29.2 Q118.6 29.5 116.5 28.9 C113.6 28.6 109.9 32.7 105.5 33.8 C101.8 34.8 99.7 31.2 101.4 28.1 Q103.3 24.2 107.6 21.6 L112.6 19.9 Q114.2 18.3 118 18.2 Q119.8 16.7 123.2 17.1 Q125.5 16 128.4 16.8 C139.6 18.4 148.9 24.8 155 31.2 C164.2 41 171.5 54.1 177 65 C188 86 198 98 201 119 Q203 128 208 138 C216 155 241 174 248 195 C255 215 242 243 231 252Z" fill="${skin}"/>
    <path d="M105.3 24.8 Q109 21.8 114.9 21.4 C124 16.7 132.6 18.5 139.6 22 Q151.7 28.2 159.1 39 C164 45.9 168 53 172.2 61.7 Q166.2 55.1 158.4 43.5 Q151.9 34.1 144.4 30.8 Q149.1 35 153.3 44 Q147.4 34.4 137.1 29 C131.1 25.4 121.3 21.3 105.3 24.8Z M172 62 Q176 72 184 81 C188 89 195 100 199 119 Q201 128 205 135 Q194 128 191 108 Q190 116 194 125 Q189 118 186 105 Q183 86 165 67Z" fill="${shade}"/>
    <path d="M202 137 Q212 152 228 166 C241 182 253 196 248 212 Q245 224 226 237 Q239 221 235 200 Q231 183 216 164 Q227 174 232 181 Q218 162 209 158 Q210 150 202 137Z" fill="${shade}"/>
    <path d="M188 142 Q192 138 201 136 M193 150 L199 146 M192 108 Q193 122 200 128 M102.4 30.6 Q103.5 28.1 106.8 27.6 M108.7 26.2 Q112.5 24.5 116.9 25.3 M115.8 26.7 L114.6 27.7 M141.5 43.5 Q141.2 48.2 147.6 50.4 M150.2 45 Q153.8 45.9 155.8 49.2 M215 217 Q222 230 237 226" fill="none" stroke="#a3baac" stroke-width=".83"/>`;
   // Fingers move independently. The elbow, direction of the foot and point of balance stay put.
   const highArm=`<path d="M263 119 C262 108 252 107 244 109 Q232 112 219 114 C200 115 185 122 172 120 C166 111 160 91 155 83 Q150 77 151 69 L140 69 C137 84 147 108 155 126 Q159 139 170 138 C182 136 193 138 207 136 C224 134 228 131 240 132 Q262 135 263 119Z" stroke="${line}" stroke-width=".94" fill="${skin}"/>
     <path d="M141 76 C141 87 151 98 155 112 Q158 122 164 127 C174 134 212 126 219 127 Q231 127 238 122 Q248 127 256 122 Q264 117 255 110 C267 118 260 132 248 131 C237 130 232 129 217 133 C194 138 183 134 168 136 C157 136 157 124 152 115 Q141 90 141 76Z" fill="${shade}"/>
     <path d="M164 127 Q166 122 173 121 M148 86 Q154 93 157 104 M243 113 Q233 117 221 118" fill="none" stroke="#95ac9d" stroke-width=".9"/>`;
   const hold=loose?`<path d="M140 74 C140 64 144 60 147 51 L151 43 Q154 39 155 43 L152 54 Q158 48 164 44 Q170 40 169 45 L160 55 Q168 51 176 50 Q182 50 178 54 L165 60 L175 60 Q180 61 178 63 L163 66 Q152 69 151 75" fill="${skin}" stroke="${line}" stroke-width="1.05"/>
       <path d="M145 67 Q149 61 154 61" fill="none" stroke="#95ac9d" stroke-width=".9"/>`
    :`<path d="M140 74 Q139 61 150 55 Q162 49 167 50 Q175 50 173 54 L163 54 Q177 53 175 58 L164 59 Q178 57 176 62 L164 63 Q176 62 173 66 L159 68 Q152 70 151 75" fill="${skin}" stroke="${line}" stroke-width=".98"/>
       <path d="M144 68 Q148 63 155 61 M148 60 Q154 56 163 54" fill="none" stroke="#95ac9d" stroke-width=".9"/>`;
   const figure=`<g stroke-linejoin="round" stroke-linecap="round">${lowArm}${head}${torso}${drape}${lift}${highArm}${hold}</g>`;
   const blind=`<rect x="24" y="370" width="432" height="96" fill="#0e1813"/><path d="M24 370H456" stroke="#799981" stroke-dasharray="4,5"/><text x="240" y="420" font-family="var(--sans)" font-size="15" fill="#a4b8a7" text-anchor="middle">支点已遮去</text>`;
   if(parts)return {grid,ground,contact,tags,support,lowArm,head,torso,drape,lift,highArm,hold,
     sole,arch,detail:support.split('<path d="').at(-1).split('"')[0]};
   // The base of the shin stays on the same floor at y=451. Only the unmasked full view can advance.
   let view;
   if(later){
     const arrow=beatArrow(front);
     const body=front?`<g transform="rotate(-43 249 231)">${support}</g><g transform="rotate(-14 249 231)">${figure}</g>`:support+figure;
     view=`<g transform="translate(${front?'213 299':'249 198'}) scale(.85) translate(-249 -231)">${body}</g>${ground}${arrow}`;
   }else{
     const stance=support+(cropped?'':figure)+(mini||cropped?'':tags)+(screen?blind:(mini||cropped?ground:'')+contact);
     view=mini||cropped?stance:`<g transform="translate(249 451) scale(.85) translate(-249 -451)">${stance}</g>${screen?'':ground}`;
   }
   return `<svg class="dancer" role="img" aria-label="${label}" viewBox="${box}">
    ${mini?'':grid}${view}</svg>`
 }

 // Continuous movement between the two poses. All distances refer to the 480-unit plate.
 function beatArrow(front){
   const path=front?'M167 318L94 408':'M382 365V231';
   const point=front?'M86 418L94 389L113 405Z':'M382 216L371 243H393Z';
   const caption=front?'向前斜落':'凌空待定';
   return `<g fill="var(--green)"><path d="${path}" fill="none" stroke="var(--green)" stroke-width="3.1"/><path d="${point}"/><text class="beat-caption" x="${front?155:382}" y="${front?435:396}" font-size="16" font-family="var(--sans)" text-anchor="middle">${caption}</text></g>`
 }

 function beatCurves(path,x,y,divide){
   // All ankle profiles meet the same two points along the shin. Match heel, ball,
   // nail and instep in the original SVG instead of matching equally spaced pixels.
   const curves=[];
   (path.match(/[CLQ][^CLQMZ]*/g)||[]).forEach((step,i)=>{
     const p=step.slice(1).trim().split(/[ ,]+/).map(Number),u=p[p.length-2],v=p[p.length-1];
     let c=p;
     if(step[0]==='Q')c=[(x+p[0]*2)/3,(y+p[1]*2)/3,(u+p[0]*2)/3,(v+p[1]*2)/3,u,v];
     if(step[0]==='L')c=[(2*x+u)/3,(2*y+v)/3,(x+2*u)/3,(y+2*v)/3,u,v];
     const k=divide?.[i];
     if(k){
       // de Casteljau split. Splitting never changes the original curve.
       const mid=(a,b)=>a.map((value,j)=>value+(b[j]-value)*k);
       const a=mid([x,y],c),b=mid(c.slice(0,2),c.slice(2)),d=mid(c.slice(2,4),[u,v]);
       const e=mid(a,b),f=mid(b,d),m=mid(e,f);
       curves.push([...a,...e,...m],[...f,...d,u,v])
     }else curves.push(c);
     x=u;y=v
   });
   return curves.flat()
 }

 function footMark(s){
   return Array.from(s.matchAll(/M([\d. ]+)Q([\d. ]+)/g),m=>(m[1]+' '+m[2]).trim().split(/\s+/).map(Number)).filter(v=>v.length===6)
 }

 function bendPoint(x,y,angle,ax,ay){
   const c=Math.cos(angle),s=Math.sin(angle);
   return [ax+c*(x-ax)-s*(y-ay),ay+s*(x-ax)+c*(y-ay)]
 }

 function toeRoll(x,y,angle){
   if(!angle||y<=424)return [x,y];
   const v=Math.min(1,(y-424)/17);
   return bendPoint(x,y,angle*v*v*(3-2*v),249,440)
 }

 function beatOutline(front,from,to){
   // The same ankle paths as the stills, split at homologous points around
   // the ball of the foot, the outer nail and the return along the instep.
   const a=beatCurves(from.sole,268,370),b=beatCurves(to.sole,268,370,front?{9:.20}:{5:.63});
   const contour=from.support.querySelector('path'),color=from.support.querySelectorAll('path')[1];
   const details=from.support.lastElementChild;
   const frame=contour.getAttribute('d').split(from.sole);
   const stain=color.getAttribute('d').split(from.arch);
   const start=from.arch.match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number);
   const c=beatCurves(from.arch,...start),d=beatCurves(to.arch,266,370,front?{3:.74,4:.01,5:.34}:{5:.32});
   const incisions=footMark(from.detail),ends=footMark(to.detail);
   // A short crease at the side of each toe closes as the foot extends.
   if(front)incisions.splice(4,0,[228.7,446.4,229.95,446.5,231.2,446.6]);
   ends.splice(4,0,[242,447.5,242,447.5,242,447.5]);
   if(a.length!==b.length||c.length!==d.length||incisions.length!==ends.length||frame.length!==2||stain.length!==2)throw Error('Incompatible foot contours');
   let last=-1,lastRoll=-1;
   return (q,roll=0)=>{
     if(q===last&&roll===lastRoll)return;
     last=q;lastRoll=roll;
     const mix=(v,w)=>v+q*(w-v),interp=(m,n,crease=-1)=>{
       const xy=[];
       for(let i=0;i<m.length;i+=2){
         // Let the nail travel around the curved tip with the instep.
         const inset=front&&crease===5 ? 4*q*(1-q) : 0;
         const [x,y]=toeRoll(mix(m[i],n[i])+1.9*inset,mix(m[i+1],n[i+1])+1.85*inset,roll);
         xy.push(+x.toFixed(3),+y.toFixed(3))
       }
       return xy
     };
     const raw=(!roll&&q===0)?from:q===1?to:null;
     const line=raw?raw.sole:'C'+interp(a,b).join(' ');
     const pigment=raw?raw.arch:'M'+interp(start,[266,370]).join(' ')+' C'+interp(c,d).join(' ');
     const cut=raw?raw.detail:incisions.map((v,i)=>{const p=interp(v,ends[i],i);return `M${p[0]} ${p[1]}Q${p.slice(2).join(' ')}`}).join(' ');
     contour.setAttribute('d',frame[0]+line+frame[1]);
     color.setAttribute('d',stain[0]+pigment+stain[1]);
     details.setAttribute('d',cut)
   }
 }

 function beatFollower(parent,cloth){
   // Absolute control points. Rotate the elbow and wrist in sequence.
   // The open hem trails the waist. Its attachment and the gripping hand stay fixed.
   const paths=Array.from(parent.querySelectorAll('path'),path=>{
     const src=path.getAttribute('d'),coords=[];
     const words=src.split(/(-?[\d.]+ -?[\d.]+)/);
     for(let i=1;i<words.length;i+=2){
       const [x,y]=words[i].split(' ').map(Number);
       const weight=cloth?Math.max(0,Math.min(1,(y-204)/96)):Math.max(0,Math.min(1,(y-148)/37));
       const distal=Math.max(0,Math.min(1,(y-209)/18));
       if(weight>0)coords.push([i,x,y,weight,distal])
     }
     return {path,src,words,coords}
   }).filter(o=>o.coords.length);
   const degree=Math.PI/180;
   return (angle,tip)=>{
     for(const {path,src,words,coords}of paths){
       if(!angle&&!tip){path.setAttribute('d',src);continue}
       for(const [i,x,y,k,m] of coords){
         let next;
         if(cloth){
           next=bendPoint(x,y,(angle+tip*k)*degree*k,266,196);
         }else{
           const [tx,ty]=m?bendPoint(x,y,tip*degree*m,337,220):[x,y];
           next=bendPoint(tx,ty,angle*degree*k,310,167)
         }
         words[i]=(+next[0].toFixed(3))+' '+(+next[1].toFixed(3))
       }
       path.setAttribute('d',words.join(''))
     }
   }
 }

 const beatLength={front:1400,tip:650};
 function beatTrajectory(front,part){
   const unit=v=>Math.max(0,Math.min(1,v)),ease=x=>{const t=unit(x);return t*t*(3-2*t)};
   const ms=part*beatLength[front?'front':'tip'];
   if(!front){
     const p=unit(ms/485),lift=p*(2-p);
     const opening=ease(p/.53);
     const spring=Math.sin(Math.PI*p),float=Math.sin(Math.PI*lift);
     return {x:249,y:264-66*lift,leg:-1.8*float,body:-1.65*spring,ankle:opening,
       gaze:1.9*float,arm:6.8*float-3.2*spring,elbow:3.7*float,wrist:5.9*spring,
       skirt:4.5*float-1.3*spring,trail:1.9*spring,contact:part===0?1:0,
       note:1-ease(ms/68),arrow:ease((ms-408)/232),
       phase:ms===0?'触地':p<.67?'腾起':'凌空'}
   }
   // A true rest precedes the drop. Slow into the printed final pose only
   // in the last tenth of the descent; the indicated direction is still down.
   const clock=unit((ms-475)/760),u=clock===1?1:(clock-Math.max(0,clock-.88)**2/.24)/.94,anchor=.24;
   const p=unit((u-anchor)/(1-anchor));
   // Pivot about the last contacting toe. Continue the hip with its velocity at release.
   const theta=1.5,rot=Math.PI/180,first=theta*unit(u/anchor)**2;
   const angle=first*rot;
   const dx=27*Math.cos(angle)-220*Math.sin(angle),dy=27*Math.sin(angle)+220*Math.cos(angle);
   const r0=theta*rot,v=2*r0*(1-anchor)/anchor;
   const x0=249+.85*(dx-27),y0=451-.85*dy;
   const vx=-.85*v*dy,vy=-.85*v*dx;
   const x=x0+vx*p+(213-x0-vx)*p*p,y=y0+vy*p+(299-y0-vy)*p*p;
   const r=first+v/rot*p+(43-theta-v/rot)*p*p*(1+(1-p)*(4.2-2.36*p));
   const radial=p>0&&p<.6 ? .25*Math.sin(Math.PI*p/.60)**2:0;
   const follow=Math.sin(Math.PI*u),float=Math.sin(Math.PI*p);
   return {x,y,leg:-r,body:-14*(.45*ease(u)+.55*u*u),ankle:ease((p-.14)/.51),roll:radial,
     gaze:3.3*follow,arm:-6.5*follow+2.8*float,elbow:5.2*float,wrist:5.6*float,
     skirt:-4.1*float,trail:-4.5*follow,contact:1-ease(u/anchor),
     note:1-ease(ms/245),arrow:ease((ms-1115)/255),
     phase:u===0?'极踮':p<.22?'向前':'斜落'}
 }

 function mountBeat(svg,foot,hand){
   const front=foot==='front',start=poseSvg(foot,'all',hand,false,false,true),end=poseSvg(foot,'all',hand,false,true,true);
   // A fixed camera and floor. Shoulder and hip rotations belong to their
   // parent limb, so the raised leg and the hand holding it cannot separate.
   svg.innerHTML=`${start.grid}<g data-hip>
     <g data-base-leg>${start.support}</g>
     <g data-turn stroke-linejoin="round" stroke-linecap="round">
       <g data-trailing-arm>${start.lowArm}</g><g data-head>${start.head}</g>${start.torso}
       <g data-skirt>${start.drape}</g>${start.lift}${start.highArm}${start.hold}
     </g>
   </g>${start.ground}
   <g transform="translate(249 451) scale(.85) translate(-249 -451)">
     <g data-tag>${start.tags}</g><g data-ground>${start.contact}</g>
   </g><g data-arrow>${beatArrow(front)}</g>`;
   const at=s=>svg.querySelector('[data-'+s+']');
   const hip=at('hip'),leg=at('base-leg'),body=at('turn'),arm=at('trailing-arm'),head=at('head');
   const note=at('tag'),contact=at('ground'),arrow=at('arrow');
   const flex=beatOutline(front,{...start,support:leg.firstElementChild},end);
   const sleeve=beatFollower(arm,false),drape=beatFollower(at('skirt'),true);
   const rotate=(e,d,x,y)=>e.setAttribute('transform',`rotate(${d} ${x} ${y})`);
   svg.setAttribute('aria-label',front?'前掌极踮，稍停，重心向左前下方移，双脚绷直，斜落成一字马':'趾背一触即离，身体随即腾空，上升至高处，去向未定');
   return a=>{
     hip.setAttribute('transform',`translate(${a.x} ${a.y}) scale(.85) translate(-249 -231)`);
     rotate(leg,a.leg,249,231);rotate(body,a.body,249,231);
     rotate(arm,a.arm,269,119);rotate(head,a.gaze,260,102);
     sleeve(a.elbow,a.wrist);drape(a.skirt,a.trail);flex(a.ankle,a.roll);
     if(a.note>0&&!front)note.setAttribute('transform',`translate(0 ${(a.y-264)/.85}) rotate(${a.body} 249 231)`);
     note.setAttribute('opacity',a.note);
     if(front)contact.setAttribute('transform',`translate(222 0) scale(${.2+.8*a.contact} 1) translate(-222 0)`);
     contact.setAttribute('opacity',a.contact);
     arrow.setAttribute('opacity',a.arrow)
   }
 }

 function frameBeat(sheet){
   // Only reframe when necessary and before the first frame. Keep the top
   // of the raised foot below the sticky header, even in a landscape phone.
   const top=(document.getElementById('top')?.getBoundingClientRect().bottom||0)+4;
   const bottom=window.innerHeight-4;
   const first=sheet.querySelector('.act-legend').getBoundingClientRect().top;
   const last=sheet.querySelector('.beat-line').getBoundingClientRect().bottom;
   if(first<top||last>bottom){
     const free=Math.max(0,bottom-top-(last-first));
     window.scrollBy({top:Math.round(first-top-free/2),behavior:'instant'})
   }
 }

 function beatControls(following,slow){
   const advance=`<button type="button" class="beat-next" data-advance-pose aria-pressed="${following}">${following?'回看接地':icon('play',14)+'续看动作'}</button>`;
   const play=following?`<button type="button" class="beat-next" data-play-pose>${icon('reset',15)}重播</button>`:'';
   return `<div class="beat-tools">${advance}${play}
     <button type="button" class="beat-next" data-slow-pose aria-label="慢放，原速的四成" aria-pressed="${slow}" title="慢放至原速的四成">慢放</button></div>`
 }

 function beatDeck(sheet,foot,hand,slow){
   const svg=sheet.querySelector('.act-plate .dancer'),range=sheet.querySelector('[data-seek-pose]');
   const play=sheet.querySelector('[data-play-pose]'),caption=sheet.querySelector('.act-legend span');
   const still=svg.innerHTML,description=svg.getAttribute('aria-label'),title=caption.textContent;
   const duration=beatLength[foot];
   let position=1,frame=0,time=null,draw=null;
   function stop(){
     if(frame)cancelAnimationFrame(frame);
     frame=0;time=null;
     play.innerHTML=position>=1?icon('reset',15)+'重播':icon('play',14)+(position<=0?'播放':'继续')
   }
   function set(t){
     position=Math.max(0,Math.min(1,t));
     const a=beatTrajectory(foot==='front',position);
     const phase=position===1?title:'14.9　/　'+a.phase;
     if(phase!==caption.textContent)caption.textContent=phase;
     const pct=Math.round(position*1000)/10;
     range.value=Math.round(position*1000);
     range.style.setProperty('--where',pct+'%');
     range.setAttribute('aria-valuetext',a.phase+'，'+Math.round(pct)+'%');
     if(position===1){
       if(draw){
         svg.innerHTML=still;svg.setAttribute('aria-label',description);draw=null
       }
       stop();return
     }
     if(!draw)draw=mountBeat(svg,foot,hand);
     draw(a)
   }
   function step(now){
     if(!svg.isConnected||document.hidden){stop();return}
     // Do not jump over contact or the release if a frame takes unusually long.
     const dt=time===null?0:Math.min(64,Math.max(0,now-time));
     time=now;
     set(position+dt*(slow ? .4 : 1)/duration);
     if(position<1)frame=requestAnimationFrame(step)
   }
   function run(){
     if(frame){stop();return}
     frameBeat(sheet);
     if(position===1)set(0);
     play.innerHTML=icon('pause',15)+'暂停';frame=requestAnimationFrame(step)
   }
   range.onpointerdown=stop;
   range.oninput=()=>{set(range.valueAsNumber/1000);stop()};
   return {run,stop,speed:value=>{slow=value}}
 }

 // Keep the reference independent of the current trial. In particular a blind crop cannot reveal its support here.
 function poseReference(){
   const pop=L.modal('站立一字马　/　全掌着地',`<figure class="split-comparison">
     <div class="split-pair">
       <div class="split-words"><p>正面</p><h3>脚尖迎面<br>送来。</h3><p>上举的脚朝着观看者。下脚的脚跟和前掌都贴地。</p></div>
       <button type="button" class="split-side" aria-label="放大侧影" aria-expanded="false">
       <span>侧面　·　全掌着地</span>${poseSvg('flat','all','set','reference')}<i aria-hidden="true">${icon('move',16)}</i></button>
     </div>
     <figcaption>
       <p>侧影把上举腿转向左方，手势另拟。极踮和趾背触地随即跃起，都是书中构拟的动作。</p>
       <p class="split-credit">姿态参考　周梦瑶<i>·</i><a href="https://www.youtube.com/watch?v=rFucugZ7y3w" target="_blank" rel="noopener noreferrer">Amazing Dancers<span class="split-platform"> / YouTube</span>${icon('diag',13)}</a></p>
     </figcaption>
   </figure>`,{cls:'split-window'});
   const side=pop.querySelector('.split-side'),words=pop.querySelector('.split-words');
   side.onclick=()=>{
     const large=!words.hidden;
     words.hidden=large;
     side.setAttribute('aria-expanded',String(large));
     side.setAttribute('aria-label',large?'返回对照':'放大侧影');
     side.querySelector('i').innerHTML=icon(large?'tiles':'move',16)
   }
 }

 const cues=table('ch14','ch14t9'),tones=table('ch14','ch14t15');
 const prompts=[
  ['滑与润','滑润','只让两手相遇的地方慢下来，和让它们照旧滑过却少一分干涩，你会把哪一遍说成“润”？'],
  ['留在骚','骚爽作','已经得到回应，还要不要故意多等他再看一次？撤下追加的一步，招引仍可保留。'],
  ['猛与寸','猛寸','到最后只剩一点余隙，来势再猛未必进得去。换成极小的一顶，恰好过去。'],
  ['从柔到骚','柔娇姣骚','同是偏一偏头，等人来照应与等人走近了又略一避开，可以交给两个位置。'],
  ['从柔退到嫩','嫩柔','用同样的幅度，先让它像还在长，再让它像已经可以承住另一个人的动作。'],
  ['四处分领','闷绽怼放','举腿不必随握脚的手一起松开。只改一处，看看其余三处还能不能照旧。'],
  ['再蓄一下','蓄炸','同样多等一会儿，松懈和准备都可能发生。下一句忽然改口，最容易看出刚才蓄的是哪个方向。']
 ];
 const investigations=table('ch14','ch14t14');
 const compareCues=[
  ['等与蓄','闷蓄','保持等候的时间相同。续令一来，谁更早起动？若时差无从查出，先保留这两种可能。'],
  ['有绷未开','绷','一遍叫他开，一遍临时叫他收回。还没看见趾缝，能不能知道刚才已经换了方向？'],
  ['急开与放射','炸绽','可以打开得很急，却看不清是从哪里向哪儿开的。分别保留起动和方向。'],
  ['收与空','收空','同样收到原处，下一次忽然改向。若仍被前一势牵住，就要再查“空”字给在哪一处。']
 ];
 const media=[['pose','一字马'],['cues','排练口令'],['door','门口'],['moon','月下'],['month','舞韵历'],['tone','两个读音'],['blank','三行留白'],['people','一家人']];
 const toneDesc=['是把招引再放过一点，还是把谁迎、谁避安排成一场？','抽掉手上多等的一瞬，全段的转折还成立吗？','躁意在阳弧，阴平的“作”却来自阴弧。一字接过另一条弧。','即使角度不动，向外展开的意思也可继续。把到位前后连起来，才有作品的起止。'];
 const blankDesc=[
  ['留三行','1','0','题头在，动作栏空着。留给舞者自己等。','按编排有意留白'],
  ['漏排一句','1','0','题头与空栏在纸上完全相同。看不见那句本来该有的话。','编排记录显示漏排'],
  ['时长为零','1','1','填入的是一句时值为零的指令。格内仍有内容。','已填一条指令'],
  ['抽去本则','0','0','即便时长不变，原来可供填写的位置也没有留下。','本则已删'],
  ['缺页','?','?','现有材料不够。先找回这一页，两项都不能凭空写成零。','尚无从核对']
 ];
 const floorLabels=[['front','前脚掌'],['tip','趾背']],blockLabels=[['all','全身'],['top','遮住脚'],['feet','只看脚']];
 const names=['陈文戈','周梦瑶','陈梦华','陈梦樱'];
 const voices=[
  ['语言 · 作曲 · 舞蹈指导','他听见末音长了一截','舞者把手翻过来，在他眼前多留了一会儿。怎样查出改变的是声音、动作，还是观众的感受？'],
  ['独舞 · 即兴表演','音乐已经响了，舞还没来','她说要酝酿。只看见她第一次抬起手腕，能否断定她何时觉得自己可以跳了？'],
  ['数理与计算','他给父亲两条不同的来路','父亲的每一步都算对了，为什么仍然推不回哪一件事先发生？'],
  ['视觉设计与策展','她挪开了正面的相机','思思换机位，是因为早已看穿了幕布的限制，还是仅仅想多留一种选择？']
 ];
 const profiles=[
   '1990年生。这个陈文戈与作者同名。他研究语言、作曲，也给妻子提舞蹈意见。案头做得最多的，是同人工智能合办横跨各科的研究。他教梦华从影长推算竿长，给思思留一架能换位置的相机。轮到自己，却要翻过谱才明白，曲终等的那个音，原来是妻子松手。',
   '1999年生，在大连长大。早年直播，手边一把椅子也能入舞。后来跳独舞，以中国舞和现代舞为主。她讲气韵，也讲开、绷、直、立，从瑜伽里得了调息的办法，偏又常说“我不是跳芭蕾的。”丈夫要推算的事，她往往一试身便觉出差别。舞姿取意于同名舞者，人物经历属虚构。',
   '2026年生。9岁那年，父亲教他用短竿的影长推算长竿的影长，等天晴了再去量。父子俩在美国住过，独处时有时说英语。父亲若想从一个答案推出唯一的经过，他往往先去找个反例。',
   '2028年生，小名思思。妈妈盼她也跳舞，她偏要弄明白台下的人能看见什么。18岁赴日，入东京艺术大学美术学部设计科。她最佩服哥哥肯拿实测来检验推算，也会换一处投影，试试观众还认不认得同一只手。'
 ];
 const curtainTrial=[
   ['陈文戈','她把“没看见”改成了“看不见”。','这能证明她刚刚才分清两种情形吗？'],
   ['陈梦樱','回答以前，她已开了侧台的相机。','她已考虑过正面的限制。这样做一定是因为她拿准了看不见吗？'],
   ['陈梦华','换机位也可以只为保险。','两种判断都容许她开第二台相机。再查哪一件事，才知道有没有人可拍？'],
   ['周梦瑶','第二个人的鞋带断了。第三个人直到散场也没上台。','台下的记录还缺一件事。要知道能不能从正面认出第三个人，得先有第三个人走过。']
 ];
 const talk=B.units.flatMap(u=>u.body.flatMap(([type,s,id,who],i)=>type==='talk'?[[L.anchors(u,i),u,i,who,s]]:[]));
 // Select by the speakers in the entire scene, including turns outside the three-line window.
 const pairKeys=new Set();
 for(const u of B.units){
   for(let i=0;i<u.body.length;i++){
     if(B.scenes[u.id+'~'+i]==null)continue;
     let k=i+1; const people=new Set();
     while(u.body[k]?.[0]==='talk')people.add(u.body[k++][3]);
     if(people.size!==2||!people.has(names[0])||!people.has(names[1]))continue;
     for(let l=i+1;l<k;l++)pairKeys.add(L.anchors(u,l));
   }
 }
 function stage({p},space){
  let view=safe(p.get('view'),media.map(v=>v[0]),'pose');
  const pick=(k,ar)=>safe(p.get(k),ar.map(a=>a[0]),ar[0][0]);
  let foot=pick('foot',floorLabels),mask=pick('mask',blockLabels),hand=pick('hand',[['set'],['give']]),tag=pick('tag',[['hide'],['actual'],['swap']]);
  let trial=null,history=[],blind=false,cue=num(p,'cue',1,1,7)-1,cw=safe(p.get('cw'),[...prompts[cue][1]],prompts[cue][1][0]),style=pick('style',[['pair'],['usual'],['arc']]);
  let following=mask==='all'&&p.get('beat')==='next';
  let deck=null,slow=false;
  function leaveBeat(){deck?.stop();deck=null}
  L.on(document,'visibilitychange',()=>{if(document.hidden)deck?.stop()});
  teardown(leaveBeat);
  let pack=p.get('pack')==='compare'?'compare':'guide';
  if(pack==='compare'){cue=Math.min(cue,3);cw=safe(p.get('cw'),[...compareCues[cue][1]],compareCues[cue][1][0])}
  let month=pick('m',[['foot'],['body']]),entry=num(p,'n',month==='foot'?72:6,1,108),line=pick('path',[['short'],['long']]);
  let word=num(p,'word',2,1,4)-1,tone=pick('tone',[['both'],['1'],['4']]),sample=num(p,'sample',0,0,4);
  let speaker=num(p,'who',1,0,3),turn=p.get('turn')||'',scope=pick('scope',[['14'],['15'],['couple'],['all']]);
  if(view==='people'&&p.has('scene')&&['14','15'].includes(scope)){
    const sc=Object.keys(B.scenes).filter(k=>k.startsWith('ch'+scope+'~'))[num(p,'scene',1,1,999)-1];
    if(sc){const i=Number(sc.split('~')[1])+1,u=chapter('ch'+scope);turn=L.anchors(u,i);speaker=names.indexOf(u.body[i][3]);}
  }
  let ctx=null,playing=[],clock=0;
  function silence(){
    clearTimeout(clock);
    playing.forEach(o=>{try{o.stop()}catch{}});playing=[];
  }
  teardown(()=>{silence();if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{})});
  const save=space('stage','同一个动作换一句口令，能改变什么？从落地的一只脚，读到舞谱上留下的三行空白。',
  `<section class="act-stage"><nav class="act-switch" aria-label="排练位置">${chips('view',media,view,'排练位置')}</nav><div id="act-sheet"></div><div class="act-end" id="act-end"></div></section>`);
  const sheet=$('#act-sheet'),end=$('#act-end');
  function scene(){
    leaveBeat();
    const name=foot==='front'?'怼躁':'怼骚',printed=tag==='hide'?'':tag==='actual'?name:(foot==='front'?'怼骚':'怼躁');
    const maskLabel=blockLabels.find(v=>v[0]===mask)[1];
    const prompt=mask==='feet'?'哪一处接地？':'上举的腿，像从哪里带起来的？';
    const answers=mask==='feet'?[['fore','前脚掌'],['toe','趾背'],['?','看不清']]:[['prop','撑上去'],['lift','提起来'],['?','分不出']];
    const result=mask==='feet'?(foot==='front'?'踮到极处，前掌仍有一段贴着地面。':'近趾甲的一小段趾背触地，随即跃起。'):mask==='top'?'落地脚已遮住。只换下方的支点，上面的线条一笔未改。':'上面的轮廓可以相同。换一处支点或一个题名，观感会不会也跟着变？';
    const followText=foot==='front'?'踮到极处，前掌仍然着地。等这一势解开，重心向前移，随势下落。双脚都绷直，斜线从左上贯到右下。':'近趾甲的一小段趾背一触即离。排练时可以喊“跳怼骚”“跳骚骚”或“跳骚”。箭头只标跃起，往哪里去还没有定。';
    const available=mask==='all'&&!blind;
    const beatButton=available?beatControls(following,slow):'';
    const track=following?'<input type="range" min="0" max="1000" step="1" value="1000" aria-valuetext="100%" data-seek-pose aria-label="动作进度" title="拖动细看">':'';
    const resolved=`<div class="act-question act-follow" role="status"><h3>${foot==='front'?'踮住了，还能再等一等':'脚一触地，人就起来了'}</h3><p>${followText}</p></div>`;
    sheet.innerHTML=`<div class="act-view">
    <div class="act-plate"><div class="act-legend"><span>14.9　/　${following?'接下去':maskLabel}</span><button class="split-link" type="button" data-pose-compare aria-haspopup="dialog" aria-controls="window">侧影对照 ${icon("move",15)}</button></div>${poseSvg(foot,mask,hand,false,following)}
     <div class="beat-rail">${track}</div><div class="beat-line"><div class="act-label">${following?fourKeys(name):printed?fourKeys(printed):'<span>未题名</span>'}</div>${beatButton}</div></div>
    <div class="act-side"><div class="act-kicker">舞蹈家　·　周梦瑶</div><h2>${following?'看着轻，就已经离地了吗？':'你刚才先看哪只脚？'}</h2>
     <p>${following?(matchMedia('(prefers-reduced-motion: reduce)').matches?'已按系统设置显示末帧。点“重播”看动作，或拖动进度条细看。':'拖动进度条，细看脚趾离地的一刻。图下是原题，箭头标出身体的去向。'):'先看上举腿，再换支点。遮住脚，或只看脚。全身取景时，可以续看动作。'}</p>
     <div class="act-ctrl"><span>支点</span>${chips('foot',floorLabels,foot,'支点')}<button type="button" class="act-random" data-sample-pose>盲换</button></div>
     <div class="act-ctrl"><span>取景</span>${chips('mask',blockLabels,mask,'取景')}</div>
     <div class="act-ctrl"><span>上手</span>${chips('hand',[['set','定住'],['give','指稍松']],hand,'上手')}</div>
     <div class="act-ctrl"><span>题名</span>${chips('tag',[['hide','不题'],['actual','相合'],['swap','对调']],tag,'题名')}</div>
     ${following?resolved:`<div class="act-question"><h3>${prompt}</h3>${chips('vote',answers,trial?.code,'记录一次判断')}
     <div role="status" class="act-vote">${trial?'你选了“'+h(trial.label)+'”。'+result:'点选上面的判断，再看揭示。盲换时支点暂不标明。'}</div></div>`}
    </div></div>`;
    if(blind&&!trial)sheet.querySelector('[aria-label="支点"]').innerHTML='<span class="act-blind">暂不揭示</span>';
    if(following)deck=beatDeck(sheet,foot,hand,slow);
    end.innerHTML=`<div><b>同样两个字，动作也相同吗？</b>原示范里，支撑脚的脚掌平贴地面。只取迎住来势和蓄而未发，已经可以记作${fourKeys('怼躁')}。图 14.6 左边却要踮到极处，停一停，再向左前方斜落。右边的“怼骚”一触即跳。陈文戈说“怼骚换怼躁”，要把一跳换成一等。只给两组字，谁能断定先后？${read('ch14f6','看图 14.6')}　${read('ch12s2','怎样检验')}</div>
    <div class="act-record"><span>本轮判断　${history.length}</span> <button class="btn small" data-export-poses ${history.length?'':'disabled'}>保存记录</button> <button class="hintlink" data-erase-poses ${history.length?'':'disabled'}>清空</button></div>`;
    save({view,foot:blind&&!trial?'':foot,mask,hand,tag,beat:following?'next':''},'一字马 · '+(following?'接下去':maskLabel)+'　'+(following?name:printed||'无题'))
  }


  function cuecard(){
   const separate=pack==='compare',prSet=separate?compareCues:prompts;
   const [a,b,c]=(separate?investigations:cues)[cue],ws=[...prSet[cue][1]],u=GlyphEngine.inventory.find(d=>d.head===cw);
   const box=records.find(v=>v[4][1]===cw);
   sheet.innerHTML=`<div class="act-select"><div class="act-kicker">${separate?'表 14.14　/　另拟试排条件':'表 14.9　/　把一句口令说细'}</div>${chips('pack',[['guide','七组口令'],['compare','四组试排']],pack,'口令组别')}</div><div class="act-view act-cues"><div class="act-replies">
    <div class="act-kicker">编导的两种说法　/　${pad(cue+1)}</div>
    ${chips('style',[['pair','并读'],['usual',separate?'第一种':'习用提示'],['arc',separate?'第二种':'弧上位置']],style,'口令的说法')}
    <div class="act-paired">
     ${style==='arc'?'':`<blockquote><small>${separate?'第一种口令':'习用提示'}</small>${h(a)}</blockquote>`}
     ${style==='usual'?'':`<blockquote class="act-key"><small>${separate?'第二种口令':'弧上位置'}</small>${h(b)}</blockquote>`}
    </div>
    <div class="act-probe"><p>${h(c)}${separate?'？':'。'}</p><p>${h(prSet[cue][2])}</p></div>
   </div><div class="act-side">
    <div class="act-kicker">${separate?'四组另拟对照':'七组排练口令'}</div>
    <div class="act-choices">${prSet.map((pr,i)=>`<button type="button" data-pick="cue" data-value="${i}" aria-pressed="${cue===i}"><small>${pad(i+1)}</small>${h(pr[0])}</button>`).join('')}</div>
    <div class="act-collect"><span>取一字另查</span><div>${ws.map(w=>`<button type="button" data-pick="cw" data-value="${w}" aria-pressed="${w===cw}" aria-label="查${w}">${glyph(w,false)}</button>`).join('')}</div></div>
    <div class="act-group"><b>${glyph(cw,false)}</b><div><strong>${h(u?.arc||'')}　${h(Study.units[GlyphEngine.inventory.indexOf(u)]?.['归属']||'')}</strong><p>${!u?'本谱指令':u.arc==='原域'?'调节与终止':u.core?'弧核':'域内成员'}　·　${box?'操作地址 '+box[4][0]+'，第一问是“'+h(box[4][3])+'”这一问。':''}</p></div></div>
    <div class="actions">${box?jump(box[2],'比较这一问'):''}<a class="textlink" href="${h(url('units',{q:cw}))}">查原表 ${icon('right',14)}</a></div>
    </div></div>`;
   end.innerHTML=`<div>${separate?'两组人先听不同的口令，换一段动作再对调。否则，重排一遍的好处也可能被算到改了口令上。':'“上面的手怼”，说的是抵住。另查一个字时，须看附录两问是否适合眼下的动作。'}</div><div class="actions">${separate?`<button class="textlink" data-trial>下载空白试排表 ${icon('download',14)}</button>${read('ch14t14','表 14.14')}`:read('ch14t9','表 14.9')}</div>`;
   save({view,pack,cue:cue+1,cw,style},prSet[cue][0]+' · '+b)
  }
  function months(drag=false){
   const foot=month==='foot',lib=B.rehearsal[month],record=lib[entry-1],part=Math.floor((entry-1)/36);
   const points=foot?[1,33,35,36,37,40,61,70,72,73,92,93,104,105,108]:[1,4,6,8,18,25,26,51];
   const choice=foot?[[36,37],[72,73],[92,93],[104,105]].find(pair=>pair.includes(entry)): [[6,26],[25,51]].find(pair=>pair.includes(entry));
   const stages=foot?['踏地生根','绷足凌空','足趾绽放']:['初阶','中阶','高阶'];
   const [,msg,hint]=record;
   const note=foot?({33:'静止有时已经含着动意。',35:'多等一会儿能使下一步更快吗？',36:'还留下最后一刻的接触。',37:'脚跟提起，足尖仍在地上。',40:'这一式才明说双脚交替离地。',61:'花瓣已经展开，比第70式的绷还早。',70:'维持绷势和为张开作准备，看起来可以相同。',72:'还没看见趾间的缝，转换已经开始。',73:'缝露出来了。舞者何时改了用力方向？',92:'取瞬间的急开。名字叫绽放，试取的却是炸。',93:'取从中心向外的放射。',104:'张开以后静止，下一式又会爆发。',105:'一次静止也可以领出下一次爆发。',108:'收回是动作。能不能换接别处，还得再问。'}[entry]||hint||'沿式序前后移一格，看这一个名字从哪里来，向哪里去。'):hint||'注意相邻两式怎样改变身体的位置或质地。';
   const glyphs=line==='short'?'闷蓄绷炸绽空':'闷蓄绷冲炸绽收';
   const path=[...glyphs].map(v=>{let target=({闷:33,蓄:35,绷:70,炸:92,绽:93,空:108,收:108})[v];return target?`<button type="button" data-pick="entry" data-value="${target}" aria-pressed="${target===entry}">${glyph(v,false)}<small>${target}</small></button>`:`<span class="unassigned" title="没有独立指定的一式">${glyph(v,false)}<small>待辨</small></span>`}).join('');
   const identity=foot?'足月':'身月';
   const visual=`<div class="act-calendar"><div class="row">${chips('month',[['foot','足月'],['body','身月']],month,'按月选择')}<span class="cal-full"><a class="textlink" href="wuyunli/index.html#${month}/${entry}">查此式 · 舞韵历全编 ${icon('right',16)}</a></span></div>
    <div class="act-view"><section class="act-calpaper">
     <div class="act-kicker">${identity}　/　${stages[part]}　/　第${entry}式</div>
     <div class="cal-name">${h(record[0])}</div>
     <p>${h(foot?(msg?'本章试取 '+msg:'按序读式名'):msg)}</p>
     <div class="cal-note">${h(note)}</div>
     <div class="cal-seek"><button type="button" data-pick="entry" data-value="${entry-1}" aria-label="上一式" ${entry===1?'disabled':''}>${icon('left',17)}</button>
       <input id="cal-slider" type="range" min="1" max="108" step="1" value="${entry}" aria-label="式序"><button type="button" data-pick="entry" data-value="${entry+1}" aria-label="下一式" ${entry===108?'disabled':''}>${icon('right',17)}</button><output>${entry} / 108</output></div>
     <div class="cal-adjacent">${choice?choice.map(v=>`<button type="button" data-pick="entry" data-value="${v}" aria-pressed="${v===entry}">${v}　${h(lib[v-1][0])}</button>`).join(''):''}</div>
     </section>
     <section class="act-side"><div class="cal-grid" aria-label="一百零八式">${lib.map(([title],i)=>`<button type="button" class="${points.includes(i+1)?'key':''}" data-pick="entry" data-value="${i+1}" aria-label="第${i+1}式　${h(title)}" title="${h(title)}" aria-pressed="${i+1===entry}">${i+1}</button>`).join('')}</div>
     <p>白字标出可以对读的位置。点序号或拖动滑杆，都可前后换式。</p></section></div>
     <div class="act-path">${foot?`<div class="cal-caption">${chips('path',[['short','六字 · 空'],['long','七字 · 收']],line,'弧的两种读法')}<p>${line==='short'?'收拢以后，还有没有给下一步留出位置？':'另取向外冲的一段，所问止于收回。冲在急开以前，尚须另辨。'}</p></div><div class="cal-glyphs">${path}</div>`:`<div class="cal-caption">${chips('entry',[[6,'6 · 酥'],[26,'26 · 娇'],[25,'25 · 状态'],[51,'51 · 流动']],entry,'身月比较')}<p>同名微颤，谁在动？倒转四字，哪一式要求流动？</p></div>`}</div></div>`;
   if(!drag)sheet.innerHTML=visual;
   else{
     const t=document.createElement('template');t.innerHTML=visual;
     for(const selector of ['.cal-full','.act-calpaper .act-kicker','.cal-name','.cal-name+p','.cal-note','.cal-adjacent','.act-path','.cal-seek output']){
       sheet.querySelector(selector).innerHTML=t.content.querySelector(selector).innerHTML
     }
     sheet.querySelectorAll('.cal-seek button').forEach((v,i)=>{const n=t.content.querySelectorAll('.cal-seek button')[i];v.dataset.value=n.dataset.value;v.disabled=n.disabled});
     const choices=sheet.querySelector('.cal-grid');
     choices.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
     choices.children[entry-1].setAttribute('aria-pressed','true')
   }
   end.innerHTML=`<div>式名和试读分别列出。原有先后没有规定每一式须用多久，也容许同一字在一套动作里出现几次。</div>${read(foot?'ch14f12':'ch14s14',foot?'两处换阶':'身月的微颤')}`;
   if(!drag)$('#cal-slider').oninput=e=>{entry=Number(e.target.value);months(true)};
   save({view,m:month,n:entry,path:line},identity+' · 第'+entry+'式 '+record[0])
  }


  let task=pick('task',[['hand'],['eye']]),move=pick('move',[['release'],['follow']]);
  let phase=num(p,'phase',2,0,3),hideLoad=p.get('uncertain')==='1';
  const parseFour=(q,d)=>/^[01?]{4}$/.test(q||'')?q:d;
  let palms=parseFour(p.get('palms'),'1110'),eyes=parseFour(p.get('eyes'),'0111');
  function door(){
    const mode=`<div class="act-select"><div class="act-kicker">双人舞《门口》　/　手上的分量</div>${chips('task',[['hand','两手'],['eye','手与眼']],task,'取哪一段观察')}</div>`;
    if(task==='eye'){coincide(mode);return}
    const after=move==='follow',steps=after?['轻搭','同降','随行','仍托']:(hideLoad?['轻搭','中途','原高','分开']:['轻搭','卸力','仅触','分开']);
    const x=after||phase!==3?'1':'0',y=hideLoad?'?':after||phase<2?'1':'0';
    const cue=(after?['两手齐平，甲左手的指端把一小部分分量交给乙。','乙的右掌开始下降。甲的指端向下随行。','两手已低于原处。手掌之间仍传着分量。','两手在新的高度停住。高度变了，接触和承托都保留。']:['甲的四指搭在乙掌上，乙为甲承住一点分量。','甲开始收回指端的重量，乙掌仍在原高。只要还有分担，就仍在托。','只差一件事。甲已经把指端的分量接了回来，手却还没有抬起。','甲的指端离开乙掌，两手之间这时才看得见空隙。'])[phase];
    const yy=after?phase*16:0,up=after?yy:phase===3?-42:0;
    const size=after?64:[64,32,0,0][phase];
    const draw=`<svg class="door-art" viewBox="0 0 500 310" role="img" aria-label="${h(hideLoad?'只给出两手的位置和接触，未记录分量。':cue)}">
     <defs><linearGradient id="door-fade"><stop stop-color="#e4efe5" stop-opacity=".08"/><stop offset=".73" stop-color="#e4efe5" stop-opacity=".32"/><stop offset="1" stop-color="#e4efe5" stop-opacity=".25"/></linearGradient></defs>
     <g stroke="#2a4331" stroke-width=".9">${[0,1,2,3,4,5,6].map(i=>`<path d="M28 ${30+i*40}H472"/>`).join('')}</g>
     <path d="M23 150H478" stroke="#6a7d6d" stroke-dasharray="5 6"/>
     <g transform="translate(0 ${up})" stroke="#eef6ee" stroke-width="2" fill="url(#door-fade)" stroke-linejoin="round">
      <path d="M26 77 C73 80 85 91 121 92 Q146 93 172 107 Q196 119 218 121 L274 131 Q298 133 310 143 Q314 149 306 150 H276 Q251 150 225 145 L166 139 Q137 137 114 126 L26 112"/>
      <path d="M136 100 Q175 117 196 120 M227 139 Q245 142 261 141 L279 142 M135 127 Q149 114 152 105" stroke-width="1" fill="none"/>
      <text x="35" y="66" stroke="none" fill="#fff" font-size="16">甲 · 指端</text>
     </g>
     <g transform="translate(0 ${yy})">
      <path d="M474 176 Q412 170 378 159 C359 152 328 150 302 150 H224 Q190 150 180 157 C170 165 183 171 198 173 L241 181 Q273 187 311 188 Q341 189 372 197 C400 206 432 210 474 211" stroke="#9df5af" fill="#225530" stroke-width="2"/>
      <path d="M233 168 Q253 170 272 169 M345 161 Q332 170 329 181 M354 164 Q342 174 340 182" stroke="#82c095" fill="none" stroke-width="1.2"/>
      <text x="467" y="237" text-anchor="end" font-size="16" fill="#a8ffc1">乙 · 掌面</text>
     </g>
     ${x==='1'?`<circle cx="289" cy="${150+yy}" r="5" fill="#5aff7e" stroke="#050805" stroke-width="2"/>`:`<path d="M287 109V149" stroke="#eef8f1" stroke-dasharray="4 3"/><text x="304" y="132" font-size="14" fill="#f0f6ed">空隙</text>`}
     ${size&&!hideLoad?`<g transform="translate(287 ${138+yy})" fill="var(--red)"><path d="M-2 ${-size}H2V-13H8L0 0L-8 -13H-2Z"/><text x="15" y="${-size+8}" font-size="15">交出的分量</text></g>`:''}
    </svg>`;
    const estimate=id=>{
      const bits=id==='触'?'0011':'0001',poss=[0,1,2,3].filter(n=>(n>>1)===+x&&(y==='?'||(n&1)===+y));
      const result=poss.every(i=>bits[i]===bits[poss[0]])?bits[poss[0]]:'?';
      const route=url('study/gates',{view:'program',w:known[bits],init:y==='?'?null:parseInt(x+y+'0',2)});
      return `<a class="door-answer" href="${h(route)}">${glyph(id,false)}<small>${bits}</small><b>${answer(result)}</b>${icon('right',16)}</a>`
    };
    sheet.innerHTML=mode+`<div class="act-view"><div class="door-stage">
      ${chips('move',[['release','上手先卸力'],['follow','随下掌同降']],move,'排练条件')}
      ${draw}
      <div class="door-strip">${chips('phase',steps.map((v,i)=>[i,v]),phase,'观察次序')}</div>
      <p>绿点标接触。${hideLoad?'本次抽去分量记录。':'红箭头表示交出的分量。'}四处只排先后，不按实测比例。</p></div>
      <section class="act-side"><div class="act-kicker">第 14.10 节　/　${steps[phase]==='仅触'&&hideLoad?'观察':steps[phase]}</div>
      <h2>她的手还搭在我手上。</h2>
      <p>${hideLoad?(x==='0'?'看得到两手分开。这里只问乙掌还托不托着甲。':'知道掌指尚在接触。抽去分量记录以后，单凭两只手的高度，能判断谁在替谁承重吗？'):h(cue)}</p>
      <div class="door-load">${chips('load',[['0','保留分量记录'],['1','抽去记录']],hideLoad?'1':'0','观察条件')}</div>
      <dl class="act-data"><div><dt>一　掌面碰到对方</dt><dd>${x}　${answer(x)}</dd></div><div><dt>二　对方负荷减轻</dt><dd>${y}　${answer(y)}</dd></div></dl>
      <div class="door-answers">${estimate('触')}${estimate('托')}</div>
      <p>触与托是这段舞的两个判断。点击一项，用它的答表试跑三线程序。没有实测分量时，程序初值仅作演示。</p>
      </section></div>`;
    end.innerHTML=`<div>按图 14.8 加列一个中间位置。假定已排除别的支点。要查谁先决定告别，两项记录都不够。</div><div class="actions">${read('ch14f8','与原图对读')}${read('ch14t10','另看两排')}</div>`;
    save({view,task,move,phase,uncertain:hideLoad?'1':'0'},'门口 · '+(after?'同降':'卸力')+' · '+x+y)
  }
  function coincide(mode){
    const yes=[...palms].map((v,k)=>v==='0'||eyes[k]==='0'?'0':v==='?'||eyes[k]==='?'?'?':'1').join('');
    const truth=yes.includes('11')?'1':yes.replaceAll('?','1').includes('11')?'?':'0';
    const which=palms==='1110'&&eyes==='0111'?'a':palms==='1100'&&eyes==='0011'?'b':palms==='1110'&&eyes==='01?1'?'cut':'other';
    const row=(w,s,f)=>`<b>${f?fourKeys(w):w}</b>${[...s].map((v,k)=>f?`<button type="button" data-pick="observe" data-value="${f}${k}" aria-label="第${k+1}格 ${w} ${answer(v)}" class="val-${v==='?'?'ask':v}">${v}</button>`:`<i class="val-${v==='?'?'ask':v}">${v}</i>`).join('')}`;
    sheet.innerHTML=mode+`<div class="act-view"><section class="door-grid">
     ${chips('record',[['a','甲例 · 并存'],['b','乙例 · 先后'],['cut','第三格剪去眼睛']],which,'换一份记录')}
     <div class="door-cells"><strong></strong>${['第一格','第二格','第三格','第四格'].map(v=>`<span>${v}</span>`).join('')}
      ${row('手留',palms,'p')}${row('眼走',eyes,'e')}${row('同在',yes,null)}</div>
     <p>点前两行的格子，在“是、否、待查”之间轮换。末行逐格相交。</p>
    </section><section class="act-side">
     <div class="act-kicker">14.13　/　图 14.11</div><h2>手还没走，眼睛先走了。</h2>
     <p>手还留在约定区域，视线已离开原来的目标。限定同一个人，要求两件事连续两格同时成立。</p>
     <div class="eye-yes"><span>${yes}</span><b>${answer(truth)}</b></div>
     <p>${truth==='?'?'有一格看不清，补成是或否会改变判断。':truth==='1'?'找得到连续两次同在。':'找不到连续两次同在。'}这里的四格按时间排列。${glyph('辨')}的 0110 却依次回答四组输入。</p>
     <a class="textlink" href="${h(url('study/gates',{view:'program',w:known['0001']}))}">试算一格的交集</a>
    </section></div>`;
    end.innerHTML=`<div>手留眼走。若把手和眼分给两个人，又该怎样记？</div>${read('ch14f11','回到四人的争论')}`;
    save({view,task,palms,eyes},'手留眼走 · '+yes+' · '+answer(truth))
  }


  let beat=num(p,'beat',28,1,37),delay=p.get('delay')==='1';
  function moon(){
    const row=B.moon[beat-1],late=delay&&[28,29].includes(beat);
    const amended=beat===28?['双腿【炸】。','双腿短促蹬伸分开，胸腹暂不打开。']:['双腿【空】，双臂【柔】，胸腹【爽】。','双腿卸去推进，双臂恢复柔弧，胸腹在这里才打开。'];
    const focus=late?amended:row.slice(-2);
    const team=B.moon.map(([part,num,name,instruction])=>({part,num,name,instruction}));
    const runs=team.filter(x=>x.num==='1').map((v,j)=>({name:v.name,notes:team.map((a,k)=>+a.part===j+1?k+1:-1).filter(n=>n>0)}));
    let labels=[['双腿',['','','炸','空','绷']],['胸腹',delay?['','','','爽','']:['','','爽','','']],['双臂',['推','','','柔','作']]];
    const glyphButton=(n,v)=>`<button type="button" data-pick="beat" data-value="${n}" aria-pressed="${beat===n}" aria-label="第${n}位 ${v||'未另列'}">${v?glyph(v,false):'<i></i>'}</button>`;
    sheet.innerHTML=`<div class="moon-score"><div class="act-select">
      <div class="act-kicker">独舞《月下》　/　七段三十七个时位</div>${chips('delay',[['0','原排'],['1','胸腹移迟一位']],delay?'1':'0','试排条件')}</div>
      <div class="moon-grid">${runs.map(({name,notes},i)=>`<section class="${String(i+1)===row[0]?'active':''}" style="--span:${notes.length}"><h3><span>${pad(i+1)}</span>${h(name)}</h3><div>${notes.map(n=>`<button type="button" title="${h(team[n-1].instruction)}" data-pick="beat" data-value="${n}" class="${[13,28,29].includes(n)?'key':''}" aria-pressed="${beat===n}">${n}</button>`).join('')}</div></section>`).join('')}</div>
      <div class="act-view">
       <section class="moon-tile">
        <div class="act-kicker">第${row[0]}段　/　${h(row[2])}　/　第${row[1]}位</div>
        <div class="moon-cue"><span>${pad(beat)}</span><div>${L.inline(focus[0])}</div></div>
        <p>${h(focus[1])}</p><small>${late?'移迟试排的假定':'一种可见的处理'}</small>
        <div class="act-next"><button type="button" data-pick="beat" data-value="${beat-1}" aria-label="前一位" ${beat===1?'disabled':''}>${icon('left',17)}</button>${chips('beat',[[13,'全身爽'],[28,'双腿炸'],[29,'双腿空']],beat,'比较时位')}<button type="button" data-pick="beat" data-value="${beat+1}" aria-label="后一位" ${beat===37?'disabled':''}>${icon('right',17)}</button></div>
       </section>
       <section class="moon-lines"><div class="act-kicker">局部阳弧怎样接回阴弧</div>
        <div class="moon-lanes"><span>时位</span>${[26,27,28,29,30].map(n=>`<button data-pick="beat" data-value="${n}" aria-pressed="${beat===n}">${n}</button>`).join('')}${labels.map(([part,arr])=>`<span>${part}</span>${arr.map((val,i)=>glyphButton(i+26,val)).join('')}`).join('')}</div>
        <p>${delay?'胸腹的“爽”向后移一位。双腿已经卸去刚才的推进，胸腹才打开。观众会在两者之间分段吗？':'第 28 位，向外蹬开的是双腿，重新打开的是胸腹。两个部位的指令写在同一列。'}</p>
        <small>短横表示此处没有另下指令。各列只排先后，时长另定。</small>
       </section>
      </div>
     </div>`;
    end.innerHTML=`<div>谱上同位，尚不能推出舞台上两处同一帧达到峰值。移迟一位是供试排检验的改动。</div><div class="actions">${read('ch14f9','读图 14.9')}${read('ch14s11','《月下》原文')}<a href="#study/matching" class="textlink">转折配对</a></div>`;
    save({view,beat,delay:delay?'1':'0'},'月下 · 第'+beat+'位　'+(delay?'移迟':'原排'))
  }


  function sound(){
    const [name,level,fall]=tones[word];
    const groups=tone==='both'?['1','4']:[tone];
    const toneCard=t=>{
      const up=t==='1',path=up?'M22 28 C86 26 160 28 249 28':'M22 28 C95 28 167 88 249 107';
      return `<article class="act-tcard tone-${t}">
       <div class="act-kicker">${up?'阴平　/　伸展动作的意味':'去声　/　组织一件作品'}</div>
       <div class="tone-name">${h(name[0])}<ruby>作<rt>${up?'zuō':'zuò'}</rt></ruby></div>
       <svg viewBox="0 0 278 132" role="img" aria-label="${up?'高平':'高降'}的示意调形">
        <g stroke="#324438" fill="none">${[28,48,68,88,108].map(y=>`<path d="M22 ${y}H249"/>`).join('')}</g>
        <g fill="#97a79e" font-size="10"><text x="6" y="32">高</text><text x="6" y="112">低</text></g>
        <path d="${path}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3.6"/>
        <circle r="5.5" cx="22" cy="28" fill="currentColor"/><circle r="5.5" cx="249" cy="${up?28:107}" fill="currentColor"/>
       </svg>
       <p>${h(up?level:fall)}。</p>
      </article>`
    };
    sheet.innerHTML=`<div class="act-sound">
     <div class="act-select">${chips('word',tones.map((v,i)=>[i,v[0]]),word,'选择例词')}${chips('tone',[['both','并读'],['1','阴平'],['4','去声']],tone,'末字声调')}</div>
     <div class="tone-pair ${groups.length===1?'solo':''}">${groups.map(toneCard).join('')}
       <article class="tone-aside"><div class="act-kicker">同一个字　/　表 14.15</div><h2>余下那个“作”，<br>你听到的是哪一个？</h2>
        <p>${h(toneDesc[word])}</p><button type="button" class="btn" data-play-tone aria-pressed="false">${icon('play',15)} 听调形</button>
        <small role="status" id="tone-status">${tone==='both'?'先平后降，分两次听。':'只播放所选的一个声调。'}合成音只示高低走势，不含语音。</small>
       </article>
     </div></div>`;
    end.innerHTML=`<div>一个“作”能让人同时想到两层意思。“荡荡的”却有两个可以分开的音节，连起来读还要另查两音怎样相接。</div><div class="actions">${read('ch14t15','表 14.15 原文')}${jump('op0A0D','“作”取哪一义')}</div>`;
    save({view,word:word+1,tone},name+' · '+(tone==='both'?'两读':tone==='1'?'阴平':'去声'))
  }
  async function playTone(btn){
    const wasPlaying=btn.getAttribute('aria-pressed')==='true',field=$('#tone-status');
    const iconMark=`${icon('play',15)} 听调形`,label=tone==='both'?'先平后降，分两次听。':'只播放所选的一个声调。';
    const reset=()=>{btn.setAttribute('aria-pressed','false');btn.innerHTML=iconMark;field.textContent=label+'合成音只示高低走势，不含语音。'};
    silence();
    if(wasPlaying){reset();return}
    try{
      ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
      await ctx.resume();
      if(!btn.isConnected)return;
      const groups=tone==='both'?['1','4']:[tone];
      const t0=ctx.currentTime+.04;
      btn.setAttribute('aria-pressed','true');btn.textContent='停止';field.textContent='播放中　·　'+(groups.length===2?'阴平、去声':groups[0]==='1'?'阴平':'去声');
      groups.forEach((t,i)=>{
        const start=t0+i*1.04,o=ctx.createOscillator(),amp=ctx.createGain(),dur=.76;
        o.type='sine';o.frequency.setValueAtTime(334,start);
        if(t==='4'){
          o.frequency.exponentialRampToValueAtTime(314,start+.13);
          o.frequency.exponentialRampToValueAtTime(152,start+dur)
        }
        amp.gain.setValueAtTime(0,start);amp.gain.linearRampToValueAtTime(.088,start+.045);
        amp.gain.setValueAtTime(.088,start+dur-.12);amp.gain.linearRampToValueAtTime(0,start+dur);
        o.connect(amp);amp.connect(ctx.destination);o.start(start);o.stop(start+dur+.015);
        o.onended=()=>{o.disconnect();amp.disconnect()};
        playing.push(o)
      });
      clock=setTimeout(()=>{if(btn.isConnected)reset();playing=[]},((groups.length-1)*1.04+.86)*1000)
    }catch{reset();field.textContent='当前浏览器不能播放合成音。可沿图从左向右读调形。'}
  }
  function leaf(){
    const [title,x,y,prompt,kind]=blankDesc[sample],no=sample===3,missing=sample===4;
    sheet.innerHTML=`<div class="act-view act-leaves">
      <div class="act-paper ${missing?'missing':''}">${missing?'<span class="act-void">这页缺失</span>':`
       <div class="act-leaf-top">舞 梦 历 <span>恍 月</span></div>
       ${no?'<div class="act-void">本则已删</div>':`<div class="act-hold"><h2>恍</h2><div class="act-rules">${[0,1,2].map(i=>`<div>${sample===2&&i===0?'时长为零':'&nbsp;'}</div>`).join('')}</div></div>`}
       <small>编法示意</small>`}</div>
      <section class="act-side">
       <div class="act-kicker">14.15　/　舞梦历</div><h2>空着，还是漏了？</h2>
       ${chips('sample',blankDesc.map((v,i)=>[i,v[0]]),sample,'稿页的来历')}
       <div class="act-blank-note"><small>${h(kind)}</small><p>${h(prompt)}</p></div>
       <dl class="act-data">${[['留有位置',x],['填入内容',y]].map(([q,v],i)=>`<div><dt>${'一二'[i]}　${h(q)}</dt><dd>${v}　${answer(v)}</dd></div>`).join('')}</dl>
       <div class="act-conclusion">${glyph('空',false)}<span>${x==='?'?'待查':'0010'[parseInt(x+y,2)]==='1'?'保留了一个未填的位置':'没有满足两项条件'}</span></div>
       <a class="textlink" href="${h(url('study/gates',{view:'program',w:known['0010'],init:missing?null:parseInt(x+y+'0',2)}))}">试算答表 0010</a>
      </section></div>`;
    end.innerHTML=`<div>把“留三行”换成“漏排一句”。纸面和答数都不变。编导原来怎么打算，还得另找一项证据。</div><div class="actions">${read('ch14f13','看图 14.13')}${read('ch06s4','读推导')}</div>`;
    save({view,sample},'恍月 · '+title+'　'+x+y)
  }


  function family(){
    const couple=scope==='couple';
    if(couple&&speaker>1)speaker=1;
    const [job,lead,probe]=voices[speaker],who=names[speaker],here=scope==='14'||scope==='15';
    const subset=here?talk.filter(t=>t[1].id==='ch'+scope):couple?talk.filter(t=>pairKeys.has(t[0])):talk;
    const totals=names.map(n=>subset.filter(t=>t[3]===n).length);
    const set=subset.filter(t=>t[3]===who);
    const idx=Math.max(0,set.findIndex(t=>t[0]===turn)),[id,u,pos]=set[idx];
    turn=id;
    const left=u.body[pos-1]?.[0]==='talk'?pos-1:pos,right=u.body[pos+1]?.[0]==='talk'?pos+1:pos;
    const ref=links.get(turn);
    const entryAt=([k,v,i])=>{
      while(i>0&&v.body[i][0]==='talk') --i;
      const code=v.id+'~'+i;
      return [code,B.scenes[code],v.body[i][1]];
    };
    const [sh,year,leadText]=entryAt(set[idx]),age=year-[1990,1999,2026,2028][speaker];
    const byTime=new Map();
    for(const line of set){
      const [scene,when,cue]=entryAt(line);
      if(!byTime.has(scene))byTime.set(scene,{scene,when,cue,key:line[0]});
    }
    const timeChoices=[...byTime.values()].sort((a,b)=>a.when-b.when).map(({when,scene,cue,key})=>{
      const summary=L.plain(cue).replace(/^(?:也是|那是|那年是)?[0-9]{4}年[春夏秋冬，。]?/,'');
      return '<option value="'+h(key)+'" '+(sh===scene?'selected':'')+'>'+when+'　'+h(summary.slice(0,19))+(summary.length>19?'…':'')+'</option>'
    }).join('');
    const opts=set.map(([k,v,i,n,s],j)=>`<option value="${h(k)}" ${k===turn?'selected':''}>${j+1} · ${h(v.label)}　${h(L.plain(s).slice(0,19))}${s.length>19?'…':''}</option>`).join('');
    const talkRow=(j)=>{
     const [type,s,,speakerName]=u.body[j];
     return `<div class="act-trow ${j===pos?'on':''}"><b>${h(speakerName)}</b><p>${L.inline(s)}</p></div>`
    };
    sheet.innerHTML=`<div class="act-family"><div class="act-select">${chips('who',names.map((v,i)=>[i,v]),speaker,'按发言人选择')}${chips('scope',[['14','第 14 章'],['15','第 15 章'],['couple','夫妻独处'],['all','全书']],scope,'研讨范围')}</div>
      <div class="act-view"><aside class="act-who">
       <div class="act-kicker">${job}</div><h2>${h(who)}</h2><h3>${h(lead)}</h3><p class="act-profile">${h(profiles[speaker])}</p><p>${h(probe)}</p>
       <div class="act-bylines">${names.map((n,j)=>{const cnt=totals[j];if(couple&&!cnt)return '';
        return `<button type="button" data-pick="who" data-value="${j}" aria-pressed="${speaker===j}"><span>${n}</span><i style="--portion:${cnt/Math.max(1,...totals)*100}%"></i><small>${cnt}</small></button>`}).join('')}</div>
       <small>各人发言次数　·　${here?'本章':couple?'夫妻独处的 '+byTime.size+' 场':'全书'}共 ${subset.length} 次</small></aside>
       <article class="act-dialogue">
        <div class="act-kicker">${h(u.label)}　${h(ref.section||u.name)}　·　书页 ${h(B.labels[ref.page-1])}</div>
        <section class="act-scenario">
         <div class="act-time"><span class="act-years"><b>${year}</b>　${who} · ${age} 岁</span>
          <label for="act-timejump">按年寻场</label><select id="act-timejump" aria-label="按年份跳到一场谈话">${timeChoices}</select>
         </div>
         <p class="act-setting">${L.inline(leadText)}</p>
        </section>
        <div class="act-turn">${Array.from({length:right-left+1},(_,j)=>talkRow(left+j)).join('')}</div>
        <div class="act-next"><button type="button" data-pick="turn" data-value="${h(set[idx-1]?.[0]||'')}" ${idx?'':'disabled'} aria-label="上一处">${icon('left',16)}</button>
        <select id="act-talk" aria-label="跳到另一处发言">${opts}</select><button type="button" data-pick="turn" data-value="${h(set[idx+1]?.[0]||'')}" ${idx===set.length-1?'disabled':''} aria-label="下一处">${icon('right',16)}</button></div>
        <div class="actions"><span class="mono">${idx+1} / ${set.length}</span>${read(turn,'连上下文读')}${pdf(ref.page,'PDF 第 '+ref.page+' 页')}</div></article>
      </div>
      <section class="act-curtain">
       <div class="act-case-top"><div><span class="act-kicker">14.1　/　检验装置</span><h3>第三个人走过了吗？</h3></div>${read('ch14s1','看人物出场')}</div>
       <div class="act-witnesses" role="group" aria-label="换一位当事人">${curtainTrial.map(([n],k)=>`<button type="button" data-witness="${k}" aria-pressed="false"><small>${pad(k+1)}</small>${n}</button>`).join('')}</div>
       <div class="act-case-line" aria-live="polite"></div>
      </section></div>`;
    const witness=i=>{
     const [n,fact,ask]=curtainTrial[i];
     sheet.querySelectorAll('[data-witness]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.witness===String(i))));
     sheet.querySelector('.act-case-line').innerHTML=`<p><b>${n}</b>${fact}</p><p>${ask}</p>`
    };
    sheet.querySelectorAll('[data-witness]').forEach(el=>el.onclick=()=>witness(+el.dataset.witness));
    witness(curtainTrial.findIndex(a=>a[0]===who));
    $('#act-timejump').onchange=e=>{turn=e.target.value;family();$('#act-timejump').focus({preventScroll:true})};
    $('#act-talk').onchange=e=>{turn=e.target.value;family();$('#act-talk').focus({preventScroll:true})};
    end.innerHTML=`<div>书中四人的议论用来检查推断。陈文戈是与作者同名的角色，周梦瑶有同名舞者为原型，兄妹二人完全虚构。</div>${read('ch14s19','第 14 章的谢幕')}`;
    save({view,who:speaker,scope,turn},who+'　'+u.label+' · '+L.plain(u.body[pos][1]).slice(0,30))
  }
  function render(){
    leaveBeat();silence();
    const fn={pose:scene,cues:cuecard,door,moon,month:months,tone:sound,blank:leaf,people:family};
    $$('.act-switch [data-pick]').forEach(v=>v.setAttribute('aria-pressed',v.dataset.value===view));
    fn[view]()
  }
  function handle(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-pose-compare')){deck?.stop();poseReference();return}
    if(b.hasAttribute('data-slow-pose')){
      slow=!slow;b.setAttribute('aria-pressed',slow);deck?.speed(slow);return
    }
    if(b.hasAttribute('data-play-pose')){deck?.run();return}
    if(b.hasAttribute('data-advance-pose')&&!blind&&mask==='all'){
      following=!following;scene();
      const animate=following&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(animate)deck.run();else if(following)frameBeat(sheet);
      sheet.querySelector(animate?'[data-play-pose]':'[data-advance-pose]').focus({preventScroll:true});return
    }
    if(b.hasAttribute('data-trial')){file('足月_试排空表.tsv','\ufeff'+B.trialHeader+'\r\n','text/tab-separated-values;charset=utf-8');return}
    if(b.hasAttribute('data-play-tone')){playTone(b);return}
    if(b.hasAttribute('data-export-poses')){
      const fields=['轮次','支点','取景','上手','题名','是否盲换','问题','回答'];
      const rows=history.map((r,i)=>[i+1,...r]);
      file('排练厅_观看记录.tsv','\ufeff'+[fields,...rows].map(row=>row.join('\t')).join('\r\n')+'\r\n','text/tab-separated-values;charset=utf-8');return
    }
    if(b.hasAttribute('data-erase-poses')){
      if(history.length&&!confirm('清空本轮观看记录？已经导出的表不受影响。'))return;
      history=[];trial=null;blind=false;following=false;scene();return
    }
    if(b.hasAttribute('data-sample-pose')){
      foot=Math.random()<.5?'front':'tip';tag='hide';trial=null;blind=true;following=false;scene();
      sheet.querySelector('[data-sample-pose]').focus({preventScroll:true});return
    }
    const {pick:f,value:v}=b.dataset;if(!f)return;
    if(f==='view'){view=v;render();return}
    if(['foot','mask','hand','tag'].includes(f)){trial=null;blind=false;following=false}
    switch(f){
      case 'foot':foot=v;break;
      case 'mask':mask=v;break;
      case 'hand':hand=v;break;
      case 'tag':tag=v;break;
      case 'vote':{
        trial={code:v,label:b.textContent.trim()};
        const title=tag==='hide'?'未题名':((foot==='front')===(tag==='actual')?'怼躁':'怼骚');
        const row=[floorLabels.find(e=>e[0]===foot)[1],blockLabels.find(e=>e[0]===mask)[1],hand==='set'?'定住':'指稍松',title,blind?'是':'否',$('.act-question h3').textContent,trial.label];
        history.push(row);
        blind=false;
        break
      }
      case 'pack':pack=v;cue=0;cw=(pack==='guide'?prompts:compareCues)[0][1][0];break;
      case 'cue':cue=+v;cw=(pack==='guide'?prompts:compareCues)[cue][1][0];break;
      case 'cw':cw=v;break;
      case 'style':style=v;break;
      case 'task':task=v;break;
      case 'move':move=v;break;
      case 'phase':phase=+v;break;
      case 'load':hideLoad=v==='1';break;
      case 'record':[palms,eyes]=v==='cut'?['1110','01?1']:v==='a'?['1110','0111']:['1100','0011'];break;
      case 'observe':{
        const shift=s=>[...s].map((c,i)=>i===Number(v[1])?({'1':'0','0':'?','?':'1'})[c]:c).join('');
        if(v[0]==='p')palms=shift(palms);else eyes=shift(eyes);break
      }
      case 'beat':beat=+v;break;
      case 'delay':delay=v==='1';if(![28,29].includes(beat))beat=28;break;
      case 'month':if(month!==v){month=v;entry=month==='foot'?72:6}break;
      case 'entry':entry=Math.max(1,Math.min(108,+v));break;
      case 'path':line=v;break;
      case 'word':word=+v;break;
      case 'tone':tone=v;break;
      case 'sample':sample=+v;break;
      case 'who':speaker=+v;if(scope==='couple'&&speaker>1)scope='all';turn='';break;
      case 'scope':scope=v;break;
      case 'turn':turn=v;break;
      default:return
    }
    restore(sheet,render)
  }
  $('.act-stage').onclick=handle;
  render()
 }
 L.newStudio={gates,stage,poseSvg}
})(Lab);
