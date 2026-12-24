/* Executable readings for ch. 4, 11 and 12. No network requests. */
'use strict';
((L)=>{
 const {$,main,h,on,icon,glyph,url}=L;
 const choose=(p,k,list,def=list[0])=>list.includes(p.get(k))?p.get(k):def;
 const scalar=(p,k,d,hi,lo=0)=>/^\d+$/.test(p.get(k))?Math.max(lo,Math.min(hi,Number(p.get(k)))):d;
 const ref=(path,text)=>`<a class="textlink" href="#${h(path)}">${text} ${icon('right',15)}</a>`;
 const foot=(...entries)=>`<nav aria-label="联系书中论述" class="fl-foot">${entries.map(q=>ref(...q)).join('')}</nav>`;
 const actions=(name,l,cur,label='选择条件',more='')=>`<div class="fl-switch ${more}" role="group" aria-label="${h(label)}">${l.map(([key,val,disabled])=>`<button type="button" data-fl="${name}" data-val="${h(key)}"${cur===undefined?'':` aria-pressed="${cur===key}"`}${disabled?' disabled':''}>${val}</button>`).join('')}</div>`;
 const num=n=>String(n).padStart(2,'0');
 const word=n=>n.toString(2).padStart(2,'0');
 const two=(title,body)=>`<div class="fl-option"><div class="fl-small">${title}</div>${body}</div>`;
 const frame=(content,extra='')=>`<div class="fl-mat ${extra}">${content}</div>`;
 const label=(index,txt)=>`<div class="fl-over"><span>${index}</span>${txt}</div>`;
 const explain=(heading,body,tail='')=>`<aside class="fl-note"><h3>${heading}</h3><p>${body}</p>${tail}</aside>`;
 const focusAfter=(box,fn)=>{
  const a=document.activeElement,focus=box.contains(a)?[a.dataset.fl,a.dataset.val]:[];
  fn();
  if(focus[0])([...box.querySelectorAll('[data-fl]')].find(e=>e.dataset.fl===focus[0]&&e.dataset.val===focus[1]&&!e.disabled)||box.querySelector('[data-fl]:not(:disabled)'))?.focus({preventScroll:true});
 };
 function mount(space,key,lead,cb){
  const save=space(key,lead,'<section class="fl-lab" id="fl-body"></section>'),box=$('#fl-body');
  on(box,'click',ev=>{
   const bt=ev.target.closest('button[data-fl]');
   if(bt&&!bt.disabled)focusAfter(box,()=>cb(bt.dataset.fl,bt.dataset.val));
  });
  return (body,opts,badge)=>{if(body!==null)box.innerHTML=body;save(opts,badge)};
 }
 const opName=q=>q==='r'?'读一格':'写入 '+q;
 const opKey=q=>q==='r'?'R':'W'+q;
 function execute(cell,seq){
  const out=[];let fail=0;
  for(const q of seq){
   if(q==='r'&&cell==='-'){fail=out.length+1;break}
   if(q!=='r')cell=q;
   out.push({i:out.length+1,q,v:cell});
  }
  return {out,fail,cell}
 }
 function stream({p},space){
  let cell=choose(p,'start',['0','1','-']),seq=p.get('plan')==='empty'?'':/^[r01]{1,8}$/.test(p.get('plan'))?p.get('plan'):'r1r';
  let take=scalar(p,'stop',seq.length,seq.length),selected=scalar(p,'item',0,take);
  const show=mount(space,'stream','读、写、再读，格里最后只留下一个 1。三次操作各留下了什么？',change);
  function change(k,v){
   if(k==='init')cell=v;
   if(k==='plan')seq=v;
   if(k==='push'&&seq.length<8)seq+=v;
   if(k==='edit')seq=v==='undo'?seq.slice(0,-1):'';
   if(k==='item'){selected=+v===selected?0:+v;draw();return}
   if(k==='stop')take=+v;
   else take=seq.length;
   selected=0;draw()
  }
  function draw(){
   const sub=seq.slice(0,take),now=execute(cell,sub),{out,fail}=now;
   if(selected>out.length)selected=0;
   const stream=selected?[out[selected-1]]:out;
   const status=fail?`第 ${fail} 步没有可读的值。程序停在这里，后续各步都没有执行。`:!take?(seq?'程序已经写好。尚未执行，结果流为空。':'尚未安排操作。读一次，或先写入一个值。'):`已完成 ${out.length} 步。${selected?'现只取第 '+selected+' 项，保留原序号。':'点任一完成项，单看这次读或写所得。'}`;
   const block=(i,q)=>{let step=out[i];return `<button type="button" class="fl-step is-${q==='r'?'read':'write'} ${fail===i+1?'fl-err':''}" data-fl="item" data-val="${i+1}" aria-pressed="${selected===i+1}" aria-label="第 ${i+1} 步，${opName(q)}，${step?'结果 '+step.v:fail===i+1?'无值可读':'待执行'}"${!step?' disabled':''}><small>${num(i+1)} · ${opKey(q)}</small><span class="fl-sign">${q==='r'?'态':'刻'}</span><span>${opName(q)}</span><b>${step?step.v:fail===i+1?'×':'·'}</b></button>`};
   const tuple=({i,q,v})=>`(${i}, ${q==='r'?'R':'W'}, ${v})`;
   const comp=['0','1'].map(initial=>execute(initial,sub)),match=comp[0].out.map(tuple).join()===comp[1].out.map(tuple).join();
   const cause=!sub?'先执行一步，再比较。':match?'即使两格的初值不同，这段结果也完全相同。写入成功只能说明写成了什么。':comp[0].cell===comp[1].cell?'末值相同，第一项却还记得原来的分别。':'初值不同，第一次读出就已分开。';
   const demo=`<div class="fl-presets">${two('格内初值',actions('init',[['0','0'],['1','1'],['-','未赋值']],cell,'格内初值'))}${two('书中三例',actions('plan',[['r','只读'],['1','只写'],['r1r','读 · 写 · 读']],seq,'选一段程序'))}</div>
   <div class="fl-sequence">${[...seq].map((q,i)=>block(i,q)).join('')||'<div class="fl-vacant">等候第一项</div>'}</div>
   <div class="fl-output" role="status"><strong>${glyph('识')}</strong><samp>${stream.length?stream.map(tuple).join('　'):'[ ]'}</samp><span>格内末值 <b>${now.cell==='-'?'未赋值':now.cell}</b></span></div><p class="fl-hint">${status}</p>
   <div class="fl-bottom">${actions('stop',[[0,'回到起点',take===0],[Math.max(take-1,0),'上一步',take===0],[Math.min(seq.length,take+1),'下一步',!!fail||take===seq.length],[seq.length,'执行到底',!!fail||take===seq.length]],undefined,'控制执行')}</div>`;
   const side=`${label('01','在末尾另加一步')}${actions('push',[['r','读 R'],['0','写 W0'],['1','写 W1']].map(a=>[...a,seq.length>=8]),undefined,'追加并从初值运行')}<p>每次从初值重算，最多八步。<br>R 读出，W0 和 W1 分别写入 0 和 1。</p>${actions('edit',[['undo','去掉末步',!seq],['clear','清空',!seq]],undefined,'修改程序')}`;
   const rows=comp.map(({cell,out},j)=>`<div><span>初值 ${j}</span><samp>${out.map(tuple).join('　')||'[ ]'}</samp><span>末值 ${cell}</span></div>`).join('');
   show(`<div class="fl-columns">${frame(demo,'fl-board')}${frame(side,'fl-aside')}</div><div class="fl-compare">${label('02','用同一段程序比较两个起点')}<div id="fl-trials">${rows}</div><p>${cause}</p></div>
   ${explain('这一格在算什么','给一个可取两值的位置，按次序保留每一步所得。这里的写入依约成功。程序未运行，便没有这一次的结果。由此也推不出识素在物理上占多大空间。')}
   ${foot(['read/ch04f2','图 4.2 · 一格上的三次读写'],['study/gates?r=0101','两问怎样检查读出'],['study/readout','再看测量改变了什么'],['study/mirror','哪些消息必须保留'])}`,{start:cell,plan:seq||'empty',stop:take,item:selected||null},seq?[...seq].map(opKey).join(' · '):'空程序')
  }
  draw()
 }
 const scenes=[
  ['kitchen','两碗面','父亲听见一句“出去”。','他愿意自己决定去留，也愿意听女儿有什么事。','只凭旧声就代他作决定。','能复述那句话。女儿真有事，仍能答应她。','他被留在屋里，同他愿意留下来，是两种情形。','ch11s3'],
  ['book','一张便条','店主挑出了熟客在找的一页。','她希望有机会知道别人这一回怎么答。','用往日几回沉默，预填一次还没收到的回答。','记得原来的失望。也可以自己决定不寄。','她把便条递了过去。对方说买过了，又问起另一本书。','ch11s4'],
  ['design','三份合同','三份设计都在一夜间完成。','设计师愿意保住构思的速度，也要能重新考虑。','在对方答复前，把拟稿当成已经商定。','支持和反驳都能影响决定。合适的合同仍可发出。','歇过手也可能没有重新想过。让两条相反的估价先后到来，才有机会查明。','ch11s5']
 ];
 function mirror({p},space){
  let q=scalar(p,'q',2,3,1),key=choose(p,'case',scenes.map(a=>a[0])),open=scalar(p,'review',0,1);
  const render=mount(space,'mirror','两路传来同一句话。若以后还许单独调用其中一路，今天至少要留下几种不同的记录？',change);
  function change(k,v){
   if(k==='rights')q=Number(v);
   if(k==='case'){key=v;open=0}
   if(k==='review')open=1-open;
   draw()
  }
  function draw(){
   const c=scenes.find(s=>s[0]===key),gr=new Map();
   for(let n=0;n<4;n++){
    const [a,b]=[n>>1,n&1],ans=[a|b,b,a].slice(0,q).join('');
    if(!gr.has(ans))gr.set(ans,[]);
    gr.get(ans).push({n,txt:[['无声','只有女儿'],['只有录音','两路同在']][a][b]})
   }
   const captions=['听见过吗','女儿此刻说了吗','旧录音响过吗'];
   const bars=Array.from(gr,([code,bucket],i)=>`<div class="fl-bin" data-bin="${code}"><span class="fl-index">${num(i+1)}</span><div>${bucket.map(({n,txt})=>`<span class="fl-pair"><b>${word(n)}</b>${txt}</span>`).join('')}</div><span class="fl-answer">${[...code].map((x,j)=>`<i aria-label="${captions[j]}${x==='1'?'是':'否'}" data-v="${x}" title="${captions[j]}">${x==='1'?'是':'否'}</i>`).join('')}</span></div>`).join('');
   const desc=['只问有没有听见。三种有声的情形可以合并。','若还须单问女儿，01 和 11 仍能共用一份记录。10 须另存。','允许单查旧录音，01 与 11 也须分开。四个起点再无可合并的两项。'][q-1];
   render(`<div class="fl-columns">${frame(`${label('01','按获准查问的内容合并记录')}${actions('rights',[[1,'只问有无'],[2,'加问女儿'],[3,'再问录音']],q,'允许提取的项目')}<p class="fl-hint">第一位记旧录音，第二位记当场的女儿。1 为有，0 为无。</p>
   <div class="fl-bins"><div class="fl-bincap"><span>能并在一起的来路</span><span>${['有无','女儿','录音'].slice(0,q).join('　')}</span></div>${bars}</div>`,'fl-board')}
   ${frame(`<div role="status"><div class="fl-small">最少保留</div><div class="fl-total" id="mirror-total"><strong>${gr.size}</strong><span>类记录</span></div><p>${desc}</p></div><p>两项来路是本题已知的输入。把接收结果合在一起以后，程序不能凭空拆出原先没有保留的来源。</p>`,'fl-aside')}</div>
   <div class="fl-compare">${label('02','未来精神医学 · 三个构拟病例')}${actions('case',scenes.map(s=>[s[0],s[1]]),key,'选择书中病例')}<div class="fl-story" role="status"><h2>${c[2]}</h2><p>${c[3]}</p><div class="fl-split"><div><h3>设想暂封的一路</h3><p>${c[4]}</p></div><div><h3>原来应当保留的能力</h3><p>${c[5]}</p></div></div>
   <button class="fl-link" data-fl="review" aria-expanded="${!!open}" aria-controls="mirror-review">${open?'收起':'回到本人，再查什么'} <b>${open?'−':'＋'}</b></button><p id="mirror-review"${open?'':' hidden'}>${c[6]}</p></div></div>
   ${explain('镜像能替本人回答什么','上面的计算只检验信息能否分开保存与提取。意识上传与局部归身是书中的未来设想。本章所列文献各自涉及有限的记录、模拟或干预，不能据此推定已能复制一个人。',`<p>${ref('read/ch11s2','镜像须经受的检验')}　${ref('read/ch11s6','归身和封识')}　${ref('refs','查阅分章文献')}</p>`)}
   ${foot(['read/'+c[7],'读这组推演'],['read/ch11s7','谁来验收一次治疗'],['study/generate','再试一次生成'])}`,{q,case:key,review:open||null},gr.size+' 类记录 · '+c[1])
  }
  draw()
 }
 // The two task predicates do not occupy basic instruction addresses.
 function allocate(w,d,x=1){
  const t=+!!x,l=Number(t&&d>0);
  return Array.from({length:x?d+1:1},(_,a)=>({a,b:w-d,c:d-a,t,l,partial:!!l&&a>0,whole:!!l&&a===d}))
 }
 function counts(){
  let tests=0,n=0,pass=0,whole=0;
  for(let w=1;w<=12;w++)for(let d=1;d<=w;d++){
    tests++;
    for(const a of allocate(w,d)){n++;pass+=+a.partial;whole+=+a.whole;}
  }
  return [tests,n,pass,whole]
 }
 const states=['两项皆未听出','只听出不舍','只听出先走','两项都听出了'],table={P:[2,2,2,3],Q:[1,1,3,3]};
 function policy(goal=3,limit=2){
  const dist=new Map([[goal,0]]),plan=new Map();
  for(let k=1;k<=limit;k++){
    const fresh=new Map();
    for(const m of ['P','Q'])table[m].forEach((a,i)=>{if(!dist.has(i)&&dist.has(a)&&!fresh.has(i))fresh.set(i,m)});
    fresh.forEach((m,i)=>{dist.set(i,k);plan.set(i,m)})
  }
  return {dist,plan}
 }
 const payoffs=policy(),method={P:'改停连',Q:'改收声'};
 const number=(k,name,v,lo,hi)=>`<label class="fl-slide"><span>${name}</span><input type="range" id="fl-${k}" min="${lo}" max="${hi}" step="1" value="${v}" aria-label="${name}"><output for="fl-${k}">${v}</output></label>`;
 function generate({p},space){
  let view=choose(p,'view',['carry','voice']),w=scalar(p,'w',12,12,1),d=scalar(p,'d',Math.min(4,w),w),a=scalar(p,'a',0,d),cond=choose(p,'test',['whole','partial','contact']);
  let init=scalar(p,'first',0,3),moves=[],st=init;
  for(const q of (p.get('path')||'').split('.').slice(0,2)){
   if(!/^[PQ][0-3]$/.test(q)||st===3)break;
   moves.push([q[0],Number(q[1])]);st=Number(q[1]);
  }
  const show=mount(space,'generate','一字写进程序，成品真能照办吗？换一次承托的条件，再听一句口信。',change);
  const selectors=()=>actions('view',[['carry','两手之间'],['voice','一句口信']],view,'选择算例','fl-sub');
  function change(k,v){
   if(k==='view')view=v;
   if(k==='test')cond=v;
   if(k==='load')a=+v;
   if(k==='reset'){w=12;d=4;a=0;cond='whole'}
   if(k==='solve')a=cond==='whole'?d:cond==='partial'?1:0;
   if(k==='initial'){init=+v;moves=[]}
   if(k==='plan'&&moves.length<2){
     const s=moves.length?moves.at(-1)[1]:init;
     if(s!==3&&['P','Q'].includes(v))moves.push([v,table[v][s]])
   }
   if(k==='ctrl')moves=v==='undo'?moves.slice(0,-1):[];
   if(k==='hear'&&moves.length)moves.at(-1)[1]=+v;
   redraw()
  }
  function transfer(){
   const deck=allocate(w,d),cur=deck[a],ok=row=>cond==='contact'?!!row.t:row[cond],fit=deck.filter(ok);
   const want=cond==='whole'?'甲接下乙卸去的全部':cond==='partial'?'甲确实分担了一点':'掌面相触即可';
   const marks=`<div class="fl-short" aria-live="polite"><h3 class="fl-status ${ok(cur)?'yes':'no'}">${ok(cur)?'合乎要求':'尚未做到'}</h3><p>${!d?'乙尚未卸下重量。相触成立，承托不成立。':!cur.a?'甲只是碰到。乙卸去的分量全到了第三处。':cur.c?`甲接了 ${cur.a} 份，还有 ${cur.c} 份由第三处承担。`:`乙少担 ${d} 份，全由甲接了过去。`}</p></div>
   <dl class="fl-report"><div><dt>两掌相触</dt><dd>${cur.t?'是':'否'}</dd></div><div><dt>仅按两处支点推定承托</dt><dd>${cur.l?'是':'否'}</dd></div><div><dt>甲实际分担了重量</dt><dd>${cur.partial?'是':'否'}</dd></div><div><dt>甲接过乙卸下的全部</dt><dd>${cur.whole?'是':'否'}</dd></div></dl>
   <p>这里把“相触”和“承托”作为任务条件。若只许甲乙两个支点，甲乙相触而乙确实卸了分量，可以推知甲接过了这份分量。若再加丙，甲乙相触而乙减重，原判据仍答“是”。要知道甲究竟托没托，还得单查甲手里的分量。</p>`;
   const row=(v,i)=>`<button type="button" data-fl="load" data-val="${i}" aria-pressed="${a===i}" class="fl-load ${ok(v)?'good':''}" aria-label="甲 ${v.a} 份，乙 ${v.b} 份，第三处 ${v.c} 份，${ok(v)?'符合':'未达'}要求"><span>${num(i+1)}</span><span class="fl-bar" style="--slots:${w}" aria-hidden="true">${Array.from({length:w},(_,j)=>`<i class="is-${j<v.a?'a':j<d?'c':'b'}"></i>`).join('')}</span><span class="fl-loads">${num(v.a)} · ${num(v.b)} · ${num(v.c)}</span><span>${ok(v)?'✓':'·'}</span></button>`;
   const grid=`<div class="fl-flex"><span>逐项查验　${fit.length} / ${deck.length} 合格</span><span class="fl-key"><i class="is-a">甲</i> <i class="is-b">乙</i> <i class="is-c">丙</i></span></div>
    <div class="fl-balance"><span>甲接去 <b>${cur.a}</b></span><span>乙还担 <b>${cur.b}</b></span><span>丙承受 <b>${cur.c}</b></span></div>
    <div class="fl-list" role="group" aria-label="选择候选，查看三处各承担的分量">${deck.map(row).join('')}</div>
    <p class="fl-hint">每格一份，丙是第三支点。点一行看重量去了哪里。勾号标出合格项。</p>
    <div class="fl-bottom">${actions('solve',[['go',!fit.length?'没有合格项':'取首个合格项',!fit.length]],undefined,'由条件选择候选')+actions('reset',[['go','书中原例']],undefined,'还原参数')}</div>`;
   return {grid,marks,nav:foot(['read/ch12f4','图 12.4 · 五个候选'],['read/ch12s5','逐项检验承托条件'],['study/stage?view=door','回到《门口》']),badge:want+' · '+[cur.a,cur.b,cur.c].join('/')}
  }
  function transferDraw(preserve=false){
   const layer=transfer(),[cases,n,share,all]=counts();
   if(!preserve){
    const settings=`${label('01','约定每次均已相触，起初乙独自担重')}${actions('test',[['contact','只查相触'],['partial','甲有分担'],['whole','甲全部接过']],cond,'本次要求')}
     <div class="fl-ranges">${number('weight','总重',w,1,12)}${number('drop','乙卸下',d,0,w)}</div>`;
    show(`${selectors()}<div class="fl-columns">${frame(settings+'<div id="fl-candidates">'+layer.grid+'</div>','fl-board')}${frame('<div id="fl-mark">'+layer.marks+'</div>','fl-aside')}</div>
     ${explain('把 1 份到 12 份的情况算完','规定乙至少卸下一份，共有 '+cases+' 种要求。只核对相触和乙减重，'+n+' 个候选都通过。再查甲确有分担，剩 '+share+' 个。若问是否全部交给甲，剩 '+all+' 个。这里比较静止状态下的竖直支持力，未模拟真实交接的运动过程。')}
     <div id="fl-refs">${layer.nav}</div>`,{view,w,d,a,test:cond},layer.badge)
   }else{
    $('#fl-candidates').innerHTML=layer.grid;$('#fl-mark').innerHTML=layer.marks;$('#fl-refs').innerHTML=layer.nav;
    show(null,{view,w,d,a,test:cond},layer.badge);
   }
  }
  on($('#fl-body'),'input',e=>{
   const t=e.target;
   if(!['fl-weight','fl-drop'].includes(t.id))return;
   if(t.id==='fl-weight')w=+t.value;
   d=Math.min(w,t.id==='fl-drop'?+t.value:d);a=Math.min(a,d);
   const dd=$('#fl-drop');dd.max=w;dd.value=d;
   for(const el of [dd,$('#fl-weight')])el.nextElementSibling.value=el.value;
   transferDraw(true)
  });

  function voice(){
   const order=actions('initial',[0,1,2,3].map(i=>[i,word(i)]),init,'最初听到的两层意思');
   const chain=[[null,init],...moves],current=chain.at(-1)[1],left=2-moves.length,needed=payoffs.dist.get(current),ended=!left||current===3;
   const path=`<div class="fl-chain">${chain.map(([k,n],i)=>`<div><small>${!k?'原稿':method[k]}</small><div class="fl-dual">${[...word(n)].map(y=>`<i data-v="${y}">${y}</i>`).join('')}</div><span>${states[n]}</span></div>`).join('')}</div>`;
   const reason=current===3?'两项都已听出，就此停下。':needed>left?'按这张表，余下的次数已经不够。':'下一步宜'+method[payoffs.plan.get(current)]+'。';
   const choices=actions('plan',[['P','改停连 P',ended],['Q','改收声 Q',ended]],undefined,'选择一次改动');
   const redo=actions('ctrl',[['undo','退回一稿',!moves.length],['reset','重来',!moves.length]],undefined,'恢复稿件');
   const prompt=moves.length?`<div class="fl-change">${two('若听者另有回答，按实际所得重算',actions('hear',[0,1,2,3].map(i=>[i,word(i)]),current,'修改最新一答'))}<p>表中预计为 ${word(table[moves.at(-1)[0]][chain.at(-2)[1]])}，本次记作 ${word(current)}。后续从实得的这一行出发。</p></div>`:'';
   const side=`<div class="fl-short" role="status"><div class="fl-small">还许改 ${left} 次</div><h3 class="fl-status ${left>=needed?'yes':'no'}">${reason}</h3></div><table><caption>书中假设的转移表</caption><thead><tr><th>改前</th><th>用 P</th><th>用 Q</th><th>最短</th></tr></thead><tbody>${[0,1,2,3].map(k=>`<tr class="${k===current?'fl-picked':''}"><th scope="row">${word(k)}</th><td>${word(table.P[k])}</td><td>${word(table.Q[k])}</td><td>${payoffs.dist.get(k)}</td></tr>`).join('')}</tbody></table><p>P 改“别”字前后的停连，Q 改末字“我”的收声。两种改法各算一次。</p>`;
   const main=`${label('01','请你先走，我还舍不得')}<div class="fl-call"><div class="fl-quote">你别等我</div><p>第一格记“请先走”，第二格记“舍不得”。若同一人在同一遍听出两项，便是 11。</p></div>${two('原稿听感',order)}${path}<div class="fl-bottom">${choices}${redo}</div>${prompt}`;
   show(`${selectors()}<div class="fl-columns">${frame(main,'fl-board')}${frame(side,'fl-aside')}</div>
    ${explain('先改哪一处','从 00 出发，先改停连再收声，两步就够。次序对调，原来听出的不舍又会丢掉。这里演算的是已知条件下的选择，真实听者的判断须另外取得。')}
    ${foot(['read/ch12f3','图 12.3 · 两种试改次序'],['read/ch12s4','读生成次序'],['study/projection','查看停连的记录'])}`,{view,first:init,path:moves.map(([m,n])=>m+n).join('.')},'口信 · '+word(init)+' → '+word(current))
  }
  function redraw(){if(view==='voice')voice();else transferDraw()}
  redraw()
 }
 L.flowLab={stream,mirror,generate};
})(Lab);
