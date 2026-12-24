'use strict';
((L)=>{
 const {B,R,C,G,$,$$,root,main,popup,h,pad,clamp,among,icon,ib,uniq,norm,han,url,hash,sibling,heading,pill,options,download,pdf,add,on,onceReady,teardown,get,set,paint,setTitle,markBtn,modal,close,say,copy,file,linkHere,navTo,replace,inline,glyph,links,find,highlight,keys,split,samples,to2050}=L;
 const inventory=G.inventory.map((x,i)=>({...x,id:i+1,groupName:Study.units[i]['归属'],rank:Study.units[i]['表内次序'],width:Study.units[i]['汉字位数']}));
 const index=new Map(inventory.map(u=>[u.head,u]));
 const base={domain:'auto',arc:'both',ending:'auto',position:'end',rule:'any',seed:'2050',include:'',exclude:'',prefix:'',suffix:'',strict:false,coreOnly:false,unique:false};
 const boundaries=s=>uniq((String(s||'').match(/[123]/g)||[]).map(Number)).sort();
 const group=(a)=>a?.arc?C[a.arc]||a.arc:'';
 function firstText(p,def='勾熟漂亮'){
  let raw=(p.get('text')||def).trim(),chars=split(raw);
  if(chars.length>40)return {text:raw.slice(0,40),breaks:[]};
  let gaps=boundaries(p.get('breaks')),read=p.get('reading')||null;
  return {text:raw,breaks:gaps,reading:read}
 }
 function beforeRead(p){
  let details={...base};
  for(let k of Object.keys(base))if(p.has(k)){
   let x=(p.get(k)||'').slice(0,120);
   if(typeof base[k]==='boolean')details[k]=x==='1'||x==='true';
   else details[k]=x
  }
  return details
 }
 function splitInput(raw){
  let text='',spans=[];
  for(let c of split(raw.trim())){
   if(/[。！？!?]/u.test(c)&&split(text).length>0&&split(text).length<4){spans.push(split(text).length);continue}
   text+=c
  }
  return {text,breaks:uniq(spans)}
 }
 function analyze(text,br=[],read=null,opts={}){
  let o={...opts,breaks:br};if(read)o.reading=read;return G.analyze(text,o)
 }
 function parseG(p){
  let {text,breaks,reading}=firstText(p);
  return analyze(text,breaks,reading,beforeRead(p))
 }
 function fourLink(r,to='four',tokens={}){
  let x=r.constraints||{},o={text:r.text};
  for(let k of ['domain','arc','ending','position','rule','strict','coreOnly','unique'])if(x[k]&&x[k]!==base[k])o[k]=x[k]===true?1:x[k];
  if(x.breaks?.length)o.breaks=x.breaks.join('');
  if(r.selected&&(r.selected!=='sequence'||x.rule==='parallel'))o.reading=r.selected;
  return url(to,{...o,...tokens})
 }
 function report(r){
  let a=r.analyses.find(x=>x.id===r.selected),br=r.constraints.breaks||[];
  return ['# '+r.text,'','《意识生成器：基于字素的意识生成理论》　四字实验　·　结构候选','',r.width+' 字位　'+r.units+' 个分析单位　'+r.durationMs+' 毫秒',
    br.length?'第 '+br.join('、')+' 格后有句界。':'','',a.title,'',a.summary,'',a.question,'','## 按项',...r.tokens.map((t,i)=>'\n'+(i+1)+'. 【'+t.head+'】 '+(t.pinyin||'')+'　'+t.role+'　'+t.note),'','## 相邻项',...r.transitions.map(v=>'\n'+v.heads.join(' → ')+'　'+v.label+'。'+v.note),'',...r.notes,'','## 复演','','    '+fourLink(r)].join('\n')
 }
 function compareReadings(r){
  let sorted=r.analyses.slice().sort((a,b)=>orderOf(a.id)-orderOf(b.id));
  function orderOf(id){return id==='sequence'?0:id==='parallel'?50:parseInt(id.slice(5),10)||1}
  let a=sorted[0];
  return sorted.map((x,i)=>{
   let diff=x.path.map((t,j)=>t.domain!==a.path[j].domain||t.role!==a.path[j].role?j:-1).filter(n=>n>=0);
   let title=i===0?x.title:x.id==='parallel'?'并列或转述':diff.map(j=>'第 '+(r.tokens[j].start+1)+' 格').join('、')+' 换读';
   return {id:x.id,title:title,description:x.summary,summary:x.summary,question:x.question,path:x.path,ending:x.ending}
  })
 }
 const fourNav=(tag)=>`<div class="tabs">${[['four','四字分析'],['units','四百项字表'],['clock','四格时钟']].map(([k,t])=>pill('#'+k,t,k===tag)).join('')}</div>`;
 const sampleLink=s=>url('four',{text:s[0]});
 const endChoices=[['auto','任意末位'],['none','不以终止字收尾'],['internal','内部终止'],['external','外部终止'],['contract','收缩终止'],...G.endings.map(e=>[e.head,e.label+'　'+(e.type||'极限')])];
 const domChoices=[['auto','自动选择'],...G.domains.map(q=>[q.id,q.label]),['mixed','交叉']];
 function field(name,text,arr,def){return `<label><span>${text}</span><select id="fg-${name}" data-config="${name}">${options(arr,def)}</select></label>`}
 function inp(name,text,def,holder='',n=32){
  return `<label><span>${text}</span><input type="text" data-config="${name}" id="fg-${name}" maxlength="${n}" value="${h(def)}" autocomplete="off" placeholder="${h(holder)}"></label>`
 }
 function four({p}){
  let {text,breaks,reading}=firstText(p),cfg=beforeRead(p),user=p.has('text'),current,picked=0,lastPick='manual',tape=null;
  if(text.includes('|')){units({p:new URLSearchParams({rack:text,breaks:breaks.join('')})});return}
  if(/[。！？?!]/.test(text)){let a=splitInput(text);text=a.text;breaks=uniq([...breaks,...a.breaks])}
  const pos=p.has('unit')?among(p.get('unit'),0,3):null;
  const sampled=!user&&Object.keys(base).some(k=>p.has(k));
  if(!user&&!sampled)text='勾熟漂亮';
  if(sampled&&!p.has('domain'))cfg.domain='auto';
  paint(`<section class="wrap subpage blacklab four-page">
   ${heading('生成实验　01','四字实验','',fourNav('four'))}
   <div class="four-top">
    <form id="raw-four">
      <div class="read-tray"><input id="input-four" type="text" autocomplete="off" maxlength="24" value="${h(user||!sampled?text:'')}" placeholder="输入四个汉字" aria-label="四字原文">
      ${ib('cross','清空输入','id="wipe-four"',16)}</div>
      <button type="submit" class="btn fill">分析 ${icon('right',16)}</button>
      <button type="button" class="btn" id="random-four">${icon('dice',17)} 试配</button>
      <button type="button" class="btn" id="toggle-four" aria-controls="gpanel" aria-expanded="false">${icon('tune',17)} 条件</button>
    </form>
    <div class="eg-four"><span>读例</span> ${samples.slice(0,5).map(a=>`<a title="${h(a[1])}" href="${h(sampleLink(a))}">${h(a[0])}</a>`).join('')} <a href="#four?text=在漂亮的&breaks=2">在漂。亮的</a></div>
   </div>
   <div id="gpanel" hidden><form id="gform">
    <div class="row gpresets"><div class="tabs">${[['pure','纯字素四格'],['soft','阴弧'],['pressure','阳弧'],['night','梦'],['judge','逻辑'],['both','换域'],['hole','空位']].map(([k,n])=>`<button type="button" class="tab" data-preset="${k}">${n}</button>`).join('')}</div><button type="button" class="hintlink" id="forget-four">${icon('reset',15)} 清除条件</button></div>
    <div class="g-fields">${field('domain','观察范围',domChoices,cfg.domain)}
     ${field('arc','感觉弧',[['both','不限'],['yin','阴弧'],['yang','阳弧']],cfg.arc)}
     ${field('rule','排列',[['any','按所选范围'],['forward','参照位置不逆行'],['parallel','并列或转述'],['cross','至少两域']],cfg.rule)}
     ${field('ending','界线',endChoices,cfg.ending)}
     ${field('position','界线位置',[['end','末位'],['start','开头']],cfg.position)}
     ${inp('prefix','开头',cfg.prefix,'起字',8)}${inp('suffix','末尾',cfg.suffix,'收字',8)}
     ${inp('include','须有',cfg.include,'可不相连') }${inp('exclude','排除',cfg.exclude,'逐字排除')}
     ${inp('seed','种子',cfg.seed,'2050',60)}
    </div>
    <div class="limit-four row"><div>${[['strict','限四百项'],['coreOnly','只取 25 核'],['unique','不重字']].map(([k,t])=>`<label><input type="checkbox" data-config="${k}" id="fg-${k}" ${cfg[k]?'checked':''}> ${t}</label>`).join('')}<label><input type="checkbox" id="one-each"> 每格一项</label></div>
    <button class="btn fill">给出候选 ${icon('right',15)}</button></div>
    <p class="side-note">先用书中的结构试配，再在本机按字位寻找合例。每组至多六条。“漂亮”作为一个整体占两格。梦域和逻辑域有表外用字。</p>
    <div class="candidate-pool"></div>
   </form></div>
   <div id="four-error" class="field-error" role="status"></div>
   <div class="four-grid">
    <div class="tape-section"><div id="face-four"></div><div id="token-info"></div></div>
    <aside id="comment-four"></aside>
   </div>
   <div id="under-four"></div>
  </section>`);
  const raw=$('#input-four'),panel=$('#gpanel'),err=$('#four-error'),toggle=$('#toggle-four'),face=$('#face-four'),info=$('#token-info'),comment=$('#comment-four'),pool=$('.candidate-pool'),end=$('#under-four');
  const getConfig=()=>Object.fromEntries($$('[data-config]').map(b=>[b.dataset.config,b.type==='checkbox'?b.checked:b.value.trim()]));
  function place(z,pure=false){
   for(let el of $$('[data-config]')){let key=el.dataset.config;if(el.type==='checkbox')el.checked=!!z[key];else el.value=z[key]??base[key]}
   $('#one-each').checked=pure
  }
  function expand(v){panel.hidden=!v;toggle.setAttribute('aria-expanded',v);toggle.classList.toggle('active',v)}
  function error(list){err.innerHTML=list?.length?`<div>${icon('info',18)} <span>${h(list.join('　'))}</span></div>`:''}
  function read(r,nth,reset=false,locate=true){
   if(!r.ok){error(r.errors);return false}
   current=r;selectedUpdate();
   picked=nth==null?Math.max(0,r.tokens.findIndex(v=>v.width>1||v.alternatives.length>1)):among(nth,0,r.tokens.length-1);
   if(reset){tape=null;lastPick='manual'}
   error([]);breaks=r.constraints.breaks||[];reading=r.selected;
   raw.value=split(r.text).map((v,i)=>v+(breaks.includes(i+1)?'。':'')).join('');
   let path=fourLink(r,'four',tape?{seed:tape.seed,include:tape.include,exclude:tape.exclude,suffix:tape.suffix,prefix:tape.prefix,pure:tape.pure?'1':''}:{});
   if(locate&&path!==hash().full)replace(path);
   setTitle(r.text+' · 四字实验');let cast=compareReadings(r),trial=cast.find(x=>x.id===r.selected);
   face.innerHTML=`<div class="row labcap"><div class="over">${lastPick==='generated'?'结构候选':'当前选读'}</div>
    <div class="actions tight">${markBtn(path,'四字 · '+r.text,trial.summary,'四字实验')}${ib('clip','复制四字','data-copy="'+h(r.text)+'"',17)}
    ${ib('share','复制实验链接','id="copy-four"',17)}${ib('save','保存分析记录','id="save-four"',17)}</div></div>
    <div class="four-fields">
     ${r.cells.map((v,i)=>`<button class="cell-face" data-unit="${v.tokenIndex}" aria-label="第 ${i+1} 格，${h(v.char)}，${h(v.head)}">
      <span>${pad(i+1)}</span><strong>${h(v.char)}</strong><em class="pinyin" title="${h(v.pinyin)}">${r.text==='在漂亮的'&&breaks.includes(2)?['zài','piāo','liàng','de'][i]:v.pinyin?.includes('/')?'多音':h(v.pinyin)||'　'}</em>
     </button>`).join('')}
     ${[1,2,3].map(i=>`<button data-cut="${i}" class="cut-cell" aria-label="第 ${i} 格后有句界" aria-pressed="${breaks.includes(i)}" title="${breaks.includes(i)?'取消句界':'在这里分句'}" style="left:${i*25}%"><i></i>${breaks.includes(i)?'。':'︙'}</button>`).join('')}
    </div>
    <div class="four-tags">${r.tokens.map((v,i)=>`<button data-unit="${i}" style="grid-column:span ${v.width}"><b>${glyph(v.head,false)}</b><small>${h(v.role)}</small></button>`).join('')}</div>
    <div class="row ruler"><span>${r.width} 字位　·　${r.units} 项　·　${r.durationMs} ms</span><button class="hintlink" id="cuts">${icon('info',14)} 标句界</button></div>`;
   comment.innerHTML=`<div class="over">同字异读　/　${pad(cast.findIndex(x=>x.id===r.selected)+1)}　共 ${cast.length} 种</div>
    <div class="reading-code">${cast.map((f,i)=>`<button data-reading="${h(f.id)}" aria-pressed="${f.id===r.selected}"><span>${pad(i+1)}</span> ${h(f.title)}</button>`).join('')}</div>
    <div class="four-answer"><p>${inline(trial.summary)}</p><p>${inline(trial.question)}</p></div>
    <div class="actual-domain">${r.domains.length?r.domains.map(x=>`<span class="tag">${h(C[x]||r.domainLabel)}</span>`).join(''):'<span class="tag">域未定</span>'}
      ${r.ending?`<span class="tag accent">${h(r.ending.label)} · ${h(r.ending.type)}</span>`:''}</div>
    <div class="actions"><a class="btn fill" href="${h(fourLink(r,'clock'))}" id="to-clock">${icon('clock',17)} 逐拍运行</a>
    <a class="btn" href="${h(to2050(r.text,breaks))}" id="to-2050">接入未来汉语 ${icon('diag',16)}</a></div>
    <div class="side-note">要成一句话，还得看所在的场面。试写时能不能入句与四格能不能排出，各有各的条件。</div>`;
   end.innerHTML=`<div class="row"><h2>相邻两项</h2><a class="hintlink" href="#read/ch15s13">第 15 章　·　压缩的单位 ${icon('diag',15)}</a></div>
    <div class="rel-table">${r.transitions.map(t=>`<div><div>${glyph(t.heads[0])} ${icon('right',16)} ${glyph(t.heads[1])}</div><b>${h(t.label)}</b><p>${t.pinyin?.includes('/')?'<span class="pinyin">'+h(t.pinyin)+'</span>　':''}${inline(t.note)}</p></div>`).join('')}</div>
    <div class="conditions-four">${r.notes.map(s=>'<p>'+inline(s)+'</p>').join('')}<p>这里的“项”按本次字表分辨。判作几种经验，还要交代谁在何时分出了什么。　<a href="#read/ch15s15" class="textlink">迟到的命名 ${icon('diag',15)}</a></p></div>`;
   unit(picked);return true
  }
  function unit(i){
   picked=i;let t=current.tokens[i],row=index.get(t.head),route=t.routeArc;
   $$('[data-unit]',face).forEach(b=>b.setAttribute('aria-pressed',i===+b.dataset.unit));
   let branch='';if(route&&t.point)branch=`<a href="${url('arc',{side:route,s:t.point.s.toFixed(6)})}" class="textlink">看弧位 ${icon('diag',15)}</a>`;
   if(['态','刻'].includes(t.head))branch=`<a href="#study/readout" class="textlink">读写实验 ${icon('diag',15)}</a>`;
   info.innerHTML=`<div class="token-focus">
    <div class="row"><b>${glyph(t.head)} <span>${h(C[t.domain]||'待定')}　·　${h(t.role)}</span></b><span class="micro">${t.start+1}${t.width>1?'–'+t.end:''} / 4</span></div>
    <p>${inline(t.note)}</p>
    <div class="row">${row?`<a class="hintlink" href="${h(url('units',{q:row.head}))}">表 ${pad(row.id,3)}　${row.arc==='原域'?'':h(row.arc)+' · '}${h(row.groupName)} ${icon('diag',13)}</a>`:'<span class="smalltext">四百项表外用字</span>'}${branch}</div>
   </div>`
  }

  function selectedUpdate(){
   $$('[data-candidate]',pool).forEach(el=>el.setAttribute('aria-pressed',el.dataset.candidate===current?.text))
  }
  function assign(s){
   let a=splitInput(s),result=analyze(a.text,a.breaks);
   if(read(result,null,true)){pool.innerHTML='';expand(false)}
  }
  function draw(random=false){
   let x=getConfig(),pure=$('#one-each').checked;
   if(random){x.seed=String(Math.floor(Math.random()*899999+100000));$('#fg-seed').value=x.seed}
   if(x.rule==='cross'&&!['auto','mixed'].includes(x.domain)){error(['至少两域请配合“交叉”或“自动选择”。']);expand(true);return}
   let r=G.batch(pure?10:6,x),drafts=r.filter(z=>!pure||z.units===4).slice(0,6);
   if(!drafts.length){
    error(pure&&r.length?['本次试配没有得到四个独立单位。“漂亮”一项须占两格。可换种子，或取消每格一项。']:r.errors);
    pool.innerHTML='';expand(true);return
   }
   tape={...x,pure};lastPick='generated';
   pool.innerHTML=`<div class="choices-inline">${drafts.map((z,i)=>`<button type="button" data-candidate="${h(z.text)}" data-idx="${i}">${h(z.text)}</button>`).join('')}</div>`;
   function choose(j){let a=drafts[j],z=analyze(a.text,[],a.selected,x);read(z.ok?z:a)}
   $$('[data-candidate]',pool).forEach(el=>el.onclick=()=>choose(+el.dataset.idx));choose(0);
   if(drafts.length<6)pool.insertAdjacentHTML('beforeend',`<p class="side-note">这轮取到 ${drafts.length} 个不同候选。</p>`)
  }
  $('#raw-four').onsubmit=e=>{e.preventDefault();assign(raw.value)};
  $('#wipe-four').onclick=()=>{raw.value='';raw.focus()};
  $('#random-four').onclick=()=>{draw(true);if(current?.ok&&!panel.hidden)pool.scrollIntoView({block:'nearest'})};
  toggle.onclick=()=>expand(panel.hidden);
  $('#gform').onsubmit=e=>{e.preventDefault();draw()};
  $('#forget-four').onclick=()=>{place(base);pool.innerHTML='';error([])};
  const pres={pure:{strict:true},soft:{domain:'sense',arc:'yin'},pressure:{domain:'sense',arc:'yang'},night:{domain:'dream'},judge:{domain:'logic'},both:{domain:'mixed',rule:'cross'},hole:{domain:'empty'}};
  $$('[data-preset]').forEach(el=>el.onclick=()=>{place({...base,...pres[el.dataset.preset]},el.dataset.preset==='pure');draw()});
  on(main,'click',e=>{
   let el=e.target.closest('button');if(!el||!current?.ok)return;let a=el.dataset;
   if(a.unit!==undefined)unit(+a.unit);
   if(a.cut){
    let x=+a.cut,next=breaks.includes(x)?breaks.filter(j=>j!==x):[...breaks,x].sort();
    read(analyze(current.text,next),null,true);
    $('[data-cut="'+x+'"]').focus({preventScroll:true})
   }
   if(a.reading){
    let cfg={...current.constraints};delete cfg.reading;
    let r=analyze(current.text,breaks,a.reading,cfg);read(r,picked);
    $('[data-reading="'+a.reading+'"]').focus({preventScroll:true})
   }
   if(el.id==='cuts')modal('句界与字位',`<div class="manual"><p>点格间的点线，把已知的句界标出来。再点一次即可取消。普通停顿不一定分句。</p><p>“小船还在漂。亮的是岸上的灯。”从中截取四字，第二格以后分句，前一句的“漂”读 <span class="pinyin">piāo</span>，后一句的“亮”另起。连起来试读“漂亮”时，两格才合成一项。</p><p>改句界会撤去刚才的选字限制与指定读法，重新分析眼前的四个字。</p><div class="actions"><a class="btn" href="#four?text=在漂亮的&breaks=2">试跨句取字</a><a class="btn" href="#four?text=勾熟漂亮">试合读</a></div></div>`);
   if(el.id==='copy-four')linkHere();
   if(el.id==='save-four')file('四字实验 · '+current.text+'.md',report(current))
  });
  if(sampled){place(cfg,p.get('pure')==='1');expand(true);draw()}
  else{
   let r=analyze(text,breaks,reading,cfg);
   if(!r.ok){let tmp=analyze(text,breaks);if(tmp.ok)read(tmp);error(r.errors)}
   else{
    if(p.has('seed')){lastPick='generated';tape={...cfg,pure:p.get('pure')==='1'};place(cfg,tape.pure)}
    read(r,pos)
   }
  }
 }
 function unitRack(s){
  return s.split(/[| ,，\u3000]+/u).filter(w=>w&&w!=='∅'&&/^\p{Script=Han}{1,2}$/u.test(w)).slice(0,4)
 }
 const uColor=u=>u.arc==='阴弧'?'green':u.arc==='阳弧'?'red':'white';
 function units({p}){
  let q=(p.get('q')||'').trim().slice(0,48),arc=p.get('arc')||'',group=p.get('group')||'',only=p.get('core')==='1',sel=among(p.get('id')||index.get(q)?.id||1,1,400);
  let rack=unitRack(p.get('rack')||''),breaks=boundaries(p.get('breaks')),items=[];
  const types=['阴弧','阳弧','原域'],strip=t=>norm(t).normalize('NFD').replace(/\p{M}/gu,'').replace(/ü/g,'u');
  if(!types.includes(arc))arc='';
  paint(`<section class="wrap subpage blacklab unit-page">${heading('字表　/　附录 B','四百项字表','',fourNav('units'))}
   <div class="count-head">
    <div class="unit-tabs tabs">${[['','全部'],...types.map(v=>[v,v])].map(([k,v])=>`<button class="tab" data-arc="${k}">${v}　<span>${k?inventory.filter(u=>u.arc===k).length:400}</span></button>`).join('')}</div>
    <label class="unit-search">${icon('search',16)}<input type="search" id="uquery" placeholder="字、原域、弧核或拼音" maxlength="48" value="${h(q)}" aria-label="搜索四百项">${ib('cross','清空搜索','id="clear-u"',15)}</label>
    <select id="ugroup" aria-label="按组筛选"></select><label class="core-label"><input type="checkbox" id="ucores" ${only?'checked':''}> 只看核</label>
   </div>
   <div class="unit-builder"></div>
   <div class="unit-layout"><aside class="u-display"></aside><div class="all-index"><div class="unit-notice"></div><div id="ugrid"></div></div></div>
   <div class="unit-foot"><p>四百项是登记数。阴弧 174 项，阳弧 126 项，原域 100 项。${glyph('漂亮')} 占两个汉字位，退出符号 ∅ 不占汉字位。字表的固定归属和一次用法所取的角色分开列。</p><a class="textlink" href="#read/apB">附录 B　代表字、弧核和原域 ${icon('right',15)}</a></div>
   </section>`);
  let ubox=$('.u-display'),list=$('#ugrid'),info=$('.unit-notice'),build=$('.unit-builder'),input=$('#uquery');
  function remember(){
   replace(url('units',{q,id:sel,arc,group,core:only?'1':'',rack:rack.join('|'),breaks:rack.length?breaks.join(''):''}))
  }
  function frame(){
   let n=rack.length,raw=rack.join(''),width=split(raw).length,brCount=breaks.filter(z=>z<rack.length),steps=brCount.map(n=>split(rack.slice(0,n).join('')).length);
   let short=n===4&&width===4,deep=n===4&&width>4;
   let link=width<=4?(width===4?url('four',{text:raw,breaks:steps.join('')}):url('four',{prefix:raw,strict:rack.every(u=>index.has(u))?'1':''})):'';
    let wordLink=to2050(rack.join('|'),brCount);
   let can=rack.length>0;
   let why=deep?'这四个单位一共用 '+width+' 个字位，超出一轮。可保留单位传到试写，也可以分段看其中完整的单位。':short?'四格已满。可以按此顺序分析，或接入试写。':width===4?'四个书写位置已满。还可接着排到四个分析单位。':n?'选满四项，或先带着已有字位进入实验。':'点字查归属，再选“排入”。同一项可以重复选。';
   let windows=[];
   if(deep){
    for(let i=0;i<4;i++)for(let j=i+1;j<=4;j++){
     let s=rack.slice(i,j).join('');if(split(s).length===4)windows.push([s,brCount.filter(u=>u>i&&u<j).map(u=>split(rack.slice(i,u).join('')).length)])
    }
   }
   build.innerHTML=`<div class="u-builder-in">
    <div class="ledger">${[0,1,2,3].map((_,i)=>`<button title="${rack[i]?'移除该项':'待排'}" class="${rack[i]?'held-u':''}" data-rack-pos="${i}" ${rack[i]?'':'disabled'}>${h(rack[i]||pad(i+1))}</button>`).join('')}</div>
    <div class="uexpl"><strong>${n} 项 / ${width} 字位</strong><p>${why}</p></div>
    <div class="actions tight">${can?ib('undo','撤回一项','id="back-u"')+ib('trash','清空排列','id="discard-u"'):''}${link&&can?`<a class="btn small" href="${h(link)}">${width===4?'四格分析':'补全四格'} ${icon('right',15)}</a>`:''}
    ${n===4?`<a class="btn fill small" href="${h(wordLink)}">接入未来汉语 ${icon('diag',15)}</a>`:`<button id="fill-units" class="btn small" title="从筛选结果补足四项">${icon('dice',15)} 补满四项</button>`}</div>
    </div>${windows.length?`<div class="legal-shifts">完整的四字窗口　${windows.map(([s,b])=>`<a href="${h(url('four',{text:s,breaks:b.join('')}))}">${h(s)} ${icon('right',14)}</a>`).join('')}</div>`:''}`;
   remember()
  }
  function card(){
   let u=inventory[sel-1];if(!u||!items.includes(u)){ubox.innerHTML='<div class="no-glyph">没有匹配的登记项。<br><button class="textlink" id="all-again">回到全表</button></div>';return}
   let near=inventory.filter(t=>t.group===u.group&&t!==u),k=u.arc==='阴弧'?'yin':'yang';
   let sample=u.head==='∅'?null:analyze((u.head+'形色声意').slice(0,4),[]);
   let roles=sample?.ok?sample.tokens[0].alternatives:[];
   let advice=u.head==='∅'?'退出控制，不能占用四字输出。':roles.map(t=>t.note).join(' ');
   let href=url('units',{q:u.head});
   ubox.innerHTML=`<div class="row"><span class="over">表 ${pad(u.id,3)}　/　400</span>${markBtn(href,'字表 · '+u.head,u.groupName,'字表')}</div>
   <div class="specimen ${uColor(u)}"><span class="glyph">${h(u.head)}</span><span class="pinyin">${h(u.pinyin||'退出')}</span></div>
   <div class="u-desc"><span>${u.arc==='原域'?'原域':u.arc+(u.core?' · 弧核':' · 成员')}</span><b>${h(u.groupName)}</b></div>
   <div class="u-desc"><span>表内次序</span><b>${h(u.rank)}</b><span>汉字位</span><b>${h(u.width)}</b></div>
   <p>${inline(advice)}</p>
   <div class="actions">${u.head!=='∅'?`<button class="btn fill" id="put-u" ${rack.length>=4?'disabled':''}>排入 ${icon('plus',16)}</button><a href="${h(url('four',{include:u.head}))}" class="btn">带入试配</a>`:'<a class="btn" href="#clock">试用退出控制</a>'}</div>
   <div class="row u-refs"><a class="textlink" href="#study/gates?r=${pad(u.id,3)}">试算 ${h(u.head)} ${icon('right',14)}</a>${u.arc!=='原域'?`<a class="textlink" href="${url('arc',{side:k,s:(G.cores[k].indexOf(u.group)/(G.cores[k].length-1)).toFixed(6)})}">定位到弧 ${icon('diag',14)}</a>`:'<a href="#read/ch15s2" class="textlink">分类约束 '+icon('diag',14)+'</a>'}
   <a href="${h(sibling+'#lex/G'+pad(u.id,3))}" class="hintlink">未来汉语 ${icon('diag',14)}</a></div>
   ${near.length?`<div class="neighbor"><span>同组</span>${near.slice(0,18).map(x=>`<button data-neighbor="${x.id}">${h(x.head)}</button>`).join('')}</div>`:''}`;
   $$('[data-row]',list).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.row===sel))
  }
  function view(){
   let v=strip(q),gs=uniq(inventory.filter(t=>!arc||t.arc===arc).map(t=>t.groupName));
   if(!gs.includes(group))group='';
   $('#ugroup').innerHTML=options([['','全部分组'],...gs],group);
   $('#ucores').checked=only;$$('[data-arc]').forEach(el=>el.setAttribute('aria-pressed',arc===el.dataset.arc));
   items=inventory.filter(u=>(!arc||u.arc===arc)&&(!group||group===u.groupName)&&(!only||u.core)&&(!v||strip(u.head+' '+u.groupName+' '+u.pinyin+' '+pad(u.id,3)).includes(v)));
   if(!items.includes(inventory[sel-1])||q&&items.includes(index.get(q)))sel=items.find(t=>t.head===q)?.id||items[0]?.id||1;
   let groups=L.groupBy(items,x=>x.groupName);
   list.innerHTML=[...groups].map(([t,us])=>`<div class="unit-set ${uColor(us[0])}"><h3>${h(t)} <small>${us.length}</small></h3><div>${us.map(u=>`<button data-row="${u.id}" class="${u.core?'is-core':''}" title="表 ${u.id} · ${h(u.pinyin||'退出')}">${h(u.head)}</button>`).join('')}</div></div>`).join('');
   info.innerHTML=`<div class="row"><span>${items.length} / 400 项</span><span>${items.filter(t=>t.core).length} / 25 核</span><button class="hintlink" id="all-u">清空筛选</button></div>`;
   frame();card()
  }
  const reset=()=>{input.value=q=group=arc='';only=false};
  input.oninput=()=>{q=input.value.trim();view()};
  $('#ugroup').onchange=e=>{group=e.target.value;view()};
  $('#ucores').onchange=e=>{only=e.target.checked;view()};
  on(main,'click',e=>{
   let el=e.target.closest('button');if(!el)return;
   let a=el.dataset,id=el.id;
   if(id==='all-u'||id==='all-again'){reset();view()}
   if(id==='clear-u'){input.value=q='';view();input.focus()}
   if(a.arc!==undefined){arc=a.arc;group='';if(arc==='原域')only=false;view()}
   if(a.neighbor||a.row){
    let v=+(a.neighbor||a.row);if(a.neighbor){reset();sel=v;view()}else{sel=v;card();remember()}
    if(matchMedia('(max-width:790px)').matches)ubox.scrollIntoView({block:'start'})
   }
   if(id==='put-u'&&rack.length<4){rack.push(inventory[sel-1].head);frame();card();say('排入第 '+rack.length+' 项　'+rack.join(' · '))}
   if(id==='back-u'||id==='discard-u'||a.rackPos!==undefined){
    if(id==='discard-u')rack=[];else rack.splice(id==='back-u'?rack.length-1:+a.rackPos,1);
    breaks=[];frame();card()
   }
   if(id==='fill-units'){
    let available=items.filter(t=>t.width==='1');if(!available.length)available=items.filter(x=>x.head!=='∅');
    if(!available.length){say('当前没有可排入的项');return}
    while(rack.length<4){let left=available.filter(t=>!rack.includes(t.head)),bag=left.length?left:available;rack.push(bag[Math.floor(Math.random()*bag.length)].head)}
    frame();card()
   }
  });
  view()
 }
 Object.assign(L,{fourLink,parseG,analyze,firstText,splitInput,inventory,glyphIndex:index,fourNav,endChoices});
 add('four','四字实验',four);add('units','四百项字表',units)
})(Lab);
