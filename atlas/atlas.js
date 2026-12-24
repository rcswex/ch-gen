(function(){
'use strict';
const A=globalThis.Assembly, D=globalThis.BookAtlas;
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const el=$('#page'),esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=(n,k=4)=>n.toString(16).toUpperCase().padStart(k,'0'),box=c=>'<span class="glyphbox">'+esc(c)+'</span>';
const parse=(t)=>esc(t).replace(/【(.*?)】/g,(_,c)=>'<span class="glyphbox">'+c+'</span>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>');
const read=(s,word='读本节')=>'<a class="smalllink" href="../index.html#read/'+s+'">'+word+'　↗</a>';
const press=(s,b)=>s.setAttribute('aria-pressed',b?'true':'false');
const simple=(t,x,z)=>'<button type="button" data-'+t+'="'+esc(x)+'">'+z+'</button>';
const link=(path,z)=>'<a href="#'+path+'">'+z+'</a>';
const roles={control:'同一份原始记录中，有些问题已经能答，另一些还要等。改一个条件，看看哪一字跟着变。',dream:'入梦之后，主系统关闭。结束一层梦，主系统就会接手吗？',cycle:'在一部已经运行的机器里，再开始一段经历。内外两处的时间从哪里算起？',size:'保留一圈，或只留下一个点。同一枚移动的亮斑，下一帧还能看见吗？',space:'在控制器里取指，在转存器里存字。同样的四个数位，换一个位置，读法随之改变。',circuit:'一个字怎样落在一组量子门上？先取两问，再用两种编法，逐列核对它们的输出。',spread:'先辨图中的语言，再顺着一声碗响，从程序、存储和判断三处追索一次运行。',terms:'按首字笔画查阅附录 H。可按词义搜索，也可从节号回到书中。'};
let timer=0,modal=null;
function stop(){if(timer)clearInterval(timer);timer=0}
function route(){
 if(location.hash==='#content'&&el.childElementCount)return;
 stop();if(modal?.open)modal.close();
 const parts=location.hash.slice(1).split('/');
 const view=Object.hasOwn(roles,parts[0])?parts[0]:'dream';
 let arg=parts[1]??'';try{arg=decodeURIComponent(arg)}catch{arg=''}
 $('#intro').textContent=roles[view];
 for(const t of $$('#nav a')){
  if(t.hash==='#'+view){t.setAttribute('aria-current','page');document.title=t.textContent+' · 字素意识机'}
  else t.removeAttribute('aria-current')
 }
 el.onclick=null;el.replaceChildren();
 ({dream,cycle,size,space,circuit,control,spread,terms})[view](arg)
}
function localHash(s){try{history.replaceState(null,'','#'+s)}catch{}}
function follow(h){if(location.hash==='#'+h)route();else location.hash=h}
function chapter(s){
 const [n,i]=s.split('.');
 return (n==='G'?'apG':'ch'+n.padStart(2,'0'))+'s'+i
}
function dream(arg){
 const src=A.programs.find(r=>r.name==='贯通').source.split('\n').slice(0,9);
 let at=Math.min(9,Math.max(1,parseInt(arg)||4)),write=true;
 el.innerHTML=`<div class="deck"><div class="surface stack">
 <div class="row split"><h2>一声响，谁写的？</h2><span class="step" id="dt"></span></div>
 <div id="signals"></div>
 <div class="lanes" id="lanes"></div>
 <div id="shared" class="memory"></div>
 <div class="ticks" aria-label="选择程序行" id="ticks"></div>
 <div class="row"><button id="prev" type="button" aria-label="上一行">←</button><button id="play">连读</button><button id="next" aria-label="下一行">→</button><button id="reset">回到起点</button></div>
 </div><div class="panel stack">
 <div class="row split"><span class="tag">例程　贯通</span><span class="n" id="op"></span></div>
 <div aria-live="polite" class="stack"><h3 id="dh"></h3><p id="note"></p></div>
 <div class="rule stack"><h3>只变更一次写入</h3><div class="toggles"><button data-write="1">写入门响</button><button data-write="0">留空一格</button></div>
 <p id="endnote" class="hint"></p></div>
 <div class="softline bot">${read('ch16s5','第 16.5 节')}<a href="../machine/index.html#run/9">续看退域　↗</a></div>
 </div></div>
 <div class="details"><div class="stack"><h3>一个开关，两个方向</h3><p class="hint">开关位 0 取入，1 取出。梦域有独立的简写，<code>0001</code> 入梦，<code>00FF</code> 出梦。退出一层以后若仍在梦中，次系统继续运行。</p></div>
 <div class="stack"><h3>知道在梦里，算醒了吗？</h3><p class="hint">第 7 行的${box('觉')}只说在梦中认出梦境。第 8 行以 00FF 结束本层梦流，观察端收到 0FFF【醒】。还有外层梦时，主系统仍不接手。这里演示一部假想机器的读写，人的睡眠还须另作观测。</p></div></div>`;
 function halt(){stop();$('#play').textContent='连读'}
 function draw(){
  const lines=src.slice();if(!write)lines[3]=':空';
  const p=A.parse(lines.join('\n')),m=A.execute(p,at),e=m.events.at(-1),f=p.frames[at-1],d=m.dreamDepth>0;
  const last=A.execute(p).events.at(-1);
  localHash('dream/'+at);
  const opcode=f.words[0],code=hex(opcode);
  $('#op').textContent=code+'　'+(e.op.startsWith(':')?e.op.slice(1):e.op);
  $('#dt').textContent=String(at).padStart(2,'0')+' / 09';
  $('#dh').textContent=['','主系统写下“桌响”','第一次查问','主系统关闭',write?'次系统写下“门响”':'这一格没有操作',write?'梦里读到门响':'没有新的声源','立足处从床移向岸','在梦中认出梦境','从次系统交还执行权','主系统重新查问'][at];
  $('#note').textContent=['','把“声”当作一个名字。此时谁沿着它去读，取回的都是桌响。','问题是“声位还是桌响吗？”读数相符，主系统记下第一个答案。','切到梦域，原来的问题连同答案暂存。次系统开始工作，还没有在声位写过字。',write?'同一个名下，次系统的记录更新了。主系统那笔桌响仍保存在原处。':'把第 4 行换成空模。外层时钟仍记这一格，主、次系统都没有写入。',write?'次系统按“声”取最新的一笔，和预期的门响符合。这一答属于梦中。':'次系统仍问是不是门响。沿着名字取回的却是主系统原存的桌响，答 0。','这一步查看经历者站在哪里。两项材料由例程给出，声音记录原封不动。','当事人说自己知道在做梦。这次自知也发生在梦里，没有切换系统。','退出最外一层梦。恢复原先的比较条件，出梦本身不产生一笔新写入。','主系统恢复了原来的问题。'+(e.owner==='次'?'读回门响，答 0。循写入来源查到第 4 行，执笔的是次系统。':'读回桌响，答 1。最近一次写入还在第 1 行。')][at];
  const active=e.system,bank=m.lanes;
  const msg=s=>s?[...s].map(box).join(''):'<span class="held">'+box('　')+box('　')+'</span>';
  $('#lanes').innerHTML=['主','次'].map(k=>`<section class="${active===k?'active':''}"><h3>${k}要意识系统</h3><span class="cond">${active===k?'●　本步执行':k==='主'&&d?'○　关闭，原记录保留':active==='关'?'○　本格停写':'○　待命'}</span><div>${msg(bank[k]['声'])}</div><small>${bank[k]['声']?'写入于第 '+(k==='主'?1:4)+' 行':'尚未写入'}</small></section>`).join('');
  $('#shared').innerHTML=`<div><small>最近的“声”</small><div>${msg(m.scene['声'])}</div></div><div><small>来源</small><div class="accent">${m.owners['声']}系统</div></div><div><small>本步结果</small><div class="n">${e.result??'—'}</div></div>`;
  const y=at>2&&at<8?67:19,x=49+(at-1)*64;
  $('#signals').innerHTML=`<svg class="flow" viewBox="0 0 612 96" role="img" aria-label="主系统在第 3 行关闭，第 8 行恢复。当前第 ${at} 行"><g stroke="#263a2f" fill="none"><path d="M49 19H561M49 67H561" stroke-dasharray="5 7"/><path d="M49 19H177V67H497V19H561" stroke="#73b989" stroke-width="2"/></g>${lines.map((_,i)=>`<circle cx="${49+i*64}" cy="${i>1&&i<7?67:19}" r="5" fill="${(i===2||i===7)?'#ff948a':'#789e8c'}"/>`).join('')}<circle cx="${x}" cy="${y}" r="10" fill="#76ffa7" stroke="#111d17" stroke-width="3"/><text x="340" y="31" class="number">${d?'0001　→　00FF':'主系统'}</text><text x="19" y="26" font-size="21">主</text><text x="19" y="74" font-size="21">次</text></svg>`;
  $('#ticks').innerHTML=lines.map((s,i)=>`<button type="button" data-step="${i+1}" aria-label="第 ${i+1} 行 ${esc(s)}" aria-pressed="${i===at-1}" class="${s.startsWith(':')?'turn':''}"><em>${i+1}</em>${s.startsWith(':')?s.at(1):s[0]}<small>${hex(p.frames[i].words[0])}</small></button>`).join('');
  $('#endnote').textContent='到第 9 行再问“桌响吗？”'+(last.result?'答 1。最近一笔仍是桌响。':'答 0。读数来自次系统。')+' 原有问题照旧。';
  $('#prev').disabled=at===1;$('#next').disabled=at===9;
  for(const t of $$('[data-write]'))press(t,Boolean(+t.dataset.write)===write)
 }
 $('#prev').onclick=()=>{halt();at=Math.max(1,at-1);draw()};
 $('#next').onclick=()=>{halt();at=Math.min(9,at+1);draw()};
 $('#reset').onclick=()=>{halt();at=1;draw()};
 $('#play').onclick=()=>{if(timer){halt();return}if(at===9)at=1;draw();$('#play').textContent='暂停';timer=setInterval(()=>{at++;draw();if(at===9)halt()},1350)};
 $('#ticks').onclick=ev=>{const b=ev.target.closest('[data-step]');if(!b)return;halt();at=+b.dataset.step;draw();if(!ev.detail)$('#ticks button[aria-pressed=true]').focus()};
 for(const b of $$('[data-write]'))b.onclick=()=>{halt();write=!!+b.dataset.write;draw()};
 draw()
}


function cycle(arg){
 const stateNames=['全空','来码','一点初生','满格','留圈','收于一点'],marks=['','×','·','■','。','.'];
 let k=0,layer=arg==='virtual',outside=0,local=0,rx=new A.Boundary();
 const xy=i=>[290+192*Math.cos(Math.PI*(.5+i/3)),240+170*Math.sin(Math.PI*(.5+i/3))];
 el.innerHTML=`<section class="deck"><div class="surface stack">
 <div class="row split"><h2>一回播放</h2><div class="toggles densed"><button data-layer="0">人的一生</button><button data-layer="1">虚拟体验</button></div></div>
 <div id="display"></div>
 <div class="row split"><button id="send" class="hot">从外层送入 ×</button><div class="row"><button id="ctick">等一刻</button><button id="auto">连读</button><button id="clear">复位</button></div></div></div>
 <div class="panel stack"><div class="row split"><span id="lyr" class="tag"></span><span id="st" class="n"></span></div>
 <h3 id="current"></h3><p id="now"></p>
 <div class="info"><div><label>外层时刻</label><b id="outer"></b></div><div><label>本回步数</label><b id="inner"></b></div><div><label>收到来码</label><b id="receipts"></b></div></div>
 <div class="rule stack"><h3>边界记录</h3><p id="inbox" class="hint" aria-live="polite"></p></div>
 <div class="bot softline">${read('ch07s7','字模循环宇宙论')}${link('size','从写入量看字模　→')}</div></div></section>
 <div class="details"><div class="stack"><h3>环外的一个字</h3><p class="hint">本书设想宇宙本身是一部已在运行的字素意识机。人的一生是其中一回播放。这里从外面给出一次来码，演示这个设想。被动接收没有本机执行入口。印在字面上的乘号可另行转存。</p></div>
 <div class="stack"><h3>一层之内，又有一层</h3><p class="hint">在外层的记录里，一次开始有先有后。站在里层看，在开始以前没有本回的时间。图中走的是一条选定的路径，同一套写入量标记还允许许多别的次序。</p></div></div>`;
 const halt=()=>{stop();$('#auto').textContent='连读'};
 function draw(){
  const who=layer?'体验':'一生',host=layer?'外层机器':'这一宇宙',wait=k===0;
  const wires=marks.map((_,i)=>{
   const j=(i+1)%6,t=(.5+(i+.5)/3)*Math.PI,[x,y]=xy(i),[u,v]=xy(j);
   const h=(u-x)/Math.hypot(v-y,u-x),g=(v-y)/Math.hypot(v-y,u-x);
   return `<path d="M${x+h*44} ${y+g*44} Q${290+218*Math.cos(t)} ${240+190*Math.sin(t)} ${u-h*47} ${v-g*47}" class="wire${k===j&&outside&&!(!k&&!rx.receipts.length)?' active':''}" marker-end="url(#tri)"/>`;
  }).join('');
  $('#display').innerHTML=`<svg class="cycle" role="img" viewBox="0 0 580 489" aria-label="全空、一次来码、初生、满格、圈、收拢的一点、全空。当前为${stateNames[k]}。">
  <defs><marker id="tri" markerWidth="7" markerHeight="7" orient="auto" refX="5" refY="3"><path d="M0 0L6 3L0 6Z" style="fill:#8bad98"/></marker></defs>
  ${wires}
  <g transform="translate(290,225)"><text class="clock" y="0">${stateNames[k]}</text><text y="45" class="centerN ${wait?'waiting':'inside'}">${wait?'等待来码':k===1?'FFFE':'第 '+local+' 步'}</text></g>
  ${marks.map((c,i)=>{const [x,y]=xy(i),active=k===i,col=i===1?'#ff948a':active?'#76ffa7':'#b4c9bc';
   return `<g transform="translate(${x},${y})" ${active?'aria-current="step"':''} style="color:${col}"><rect x="-33" y="-33" width="66" height="66" fill="${active?i===1?'#48231c':'#123b24':'#0c1510'}" stroke="${col}" stroke-width="${active?2.4:1.2}"/>
   ${i===3?`<rect x="-23" y="-23" width="46" height="46" fill="${col}"/>`:i===4?`<circle r="11" cx="-12" cy="11" fill="none" stroke="${col}" stroke-width="4"/>`:i===2||i===5?`<circle r="5.6" cx="${i===2?0:-2}" cy="${i===2?0:16}" fill="${col}"/>`:`<text class="mark" y="16" font-size="48">${c}</text>`}
   <text font-size="21" y="63" class="${i===1?'waiting':''}">${stateNames[i]}</text></g>`}).join('')}</svg>`;
  $('#lyr').textContent=host+'　/　'+who;$('#st').textContent=wait?'等待':k===1?'到达':'播放';
  $('#current').textContent=['这一回还没有开始','只登记到达','从何时算起','满格是一回写满','留下一个圈','同一点，另一方向'][k];
  $('#now').textContent=[
   (local?'上一回到这里结束。':'')+host+'还在运行。'+(layer?'一段新体验':'人的一生')+'须等一次外来信号。试按“等一刻”，看哪一只时钟在走。',
   '边界登记 FFFE。到达是外层发生的事。里层还没有写下第一笔，本回步数仍是 0。',
   '在这一回的第一步写下一个点。拿它和前一次的全空相较，便知道这一点正在展开。',
   '在这条路径上，一点之后写满一格。满格只给出相对容量的读数。它不能说明这一段经历的长短。',
   '这一次写得少了。图中把中间一档画成圈。若仍写入同样多，下一步也可以再得一个圈。',
   '和起初一样，只写入 1 份。前一次所写较多，故判为收拢。下一步回到全空，本机仍不能自行启动下一回。'
  ][k];
  $('#outer').textContent=outside;$('#inner').textContent=local;$('#receipts').textContent=rx.receipts.length;
  $('#inbox').textContent=rx.receipts.length?'外层第 '+rx.receipts.at(-1).tick+' 刻收到第 '+rx.receipts.length+' 笔 FFFE。'+(wait?'这笔已经用过。':'本回只用这一次来码。'):'尚未收到 FFFE。等待多久都不会由内部生出来。';
  $('#send').disabled=!wait;$('#ctick').textContent=wait?'等一刻':'走一步';$('#auto').disabled=wait;
  for(const t of $$('[data-layer]'))press(t,+t.dataset.layer===+layer)
 }
 function tick(){outside++;if(k){k=(k+1)%6;local++;if(!k)halt()}draw()}
 function reset(){halt();outside=0;local=0;k=0;rx=new A.Boundary();draw()}
 $('#send').onclick=()=>{if(k)return;rx.receive(0xfffe,++outside);k=1;local=0;draw()};
 $('#ctick').onclick=()=>{halt();tick()};$('#auto').onclick=()=>{if(timer){halt();return}$('#auto').textContent='暂停';timer=setInterval(tick,1530)};
 $('#clear').onclick=reset;
 for(const t of $$('[data-layer]'))t.onclick=()=>{layer=!!+t.dataset.layer;localHash(layer?'cycle/virtual':'cycle');reset()};
 draw()
}


function size(arg){
 let before=8,now=1,mode=['满','圈','点','空'].includes(arg)?arg:'圈',angle=2,lit=true,dir=1;
 const count=16;
 el.innerHTML=`<div class="deck"><div class="surface stack">
 <div class="row split"><h2>还读得出什么？</h2><div class="toggles densed" id="shapes">${['满','圈','点','空'].map((b,i)=>simple('shape',b,['满格','圈','点','空'][i])).join('')}</div></div>
 <div id="sample"></div>
 <div class="row split"><div class="row"><button id="light">中心熄灭</button><button id="reverse">反向</button></div><div class="row"><button id="step">下一帧</button><button id="play">播放</button></div></div>
 <p class="hint" id="what"></p></div>
 <div class="panel stack"><div class="row split"><span class="tag">07　写入量</span><span class="n" id="wcode"></span></div>
 <h3>前量不同，这一点就不同</h3>
 <div class="row"><button data-walk="lower">从 8 到 1</button><button data-walk="rise">从 0 到 1</button></div>
 <label for="before" class="metrics">前一次 <output id="bef"></output></label><input type="range" min="0" max="16" id="before" value="8">
 <label for="now" class="metrics">这一次 <output id="amt"></output></label><input type="range" min="0" max="16" id="now" value="1">
 <div class="info"><div><label>档位</label><b id="band"></b></div><div><label>方向</label><b id="direction"></b></div><div><label>字模</label><b id="shape"></b></div></div>
 <p class="hint" id="reading"></p>
 <div class="softline bot">${read('ch07s1','第 7.1 节')}<a href="../machine/index.html#shape">实跑例程　↗</a></div>
 </div></div>
 <div class="details"><div class="stack"><h3>按形状取样</h3><p class="hint">左图保留完整画面以供核对。右图只显示取到的部分。圈上每帧相隔一格，连看两帧就能分辨方向。若每帧恰隔一整周，亮斑回到原处，留着圈也未必看得出方向。</p></div>
 <div class="stack"><h3>按写入量分档</h3><p class="hint">滑杆另作一次计量。容量 16 份，实写 0 份为空，1 至 2 份记点，3 至 15 份记圈，16 份记满。分界可另约定。同档的数据，取样位置未必相同。</p></div></div>`;
 function field(x,key){
  const square=key==='满',ring=square||key==='圈',point=square||key==='点';
  let dots='';
  if(ring){
   for(let j=0;j<count;j++){
    const a=j*Math.PI/8-Math.PI/2;
    dots+=`<circle cx="${100*Math.cos(a)}" cy="${100*Math.sin(a)}" r="${angle===j?9.5:4.1}" fill="${angle===j?'#7bffab':'#5d8c71'}"/>`
   }
  }
  return `<g transform="translate(${x},149)"><rect x="-126" y="-126" width="252" height="252" fill="${square?'#13281e':'#060b09'}" stroke="#375d47" stroke-width="1.7"/>
  ${square?`<path d="M-126 -84h252 M-126 -42h252 M-126 0h252 M-126 42h252 M-126 84h252 M-84 -126v252 M-42 -126v252 M0 -126v252 M42 -126v252 M84 -126v252" stroke="#224331"/>`:''}
  ${ring?`<circle r="100" stroke="#639375" stroke-width="2" fill="none"/>${dots}`:''}
  ${point?`<circle r="8.2" fill="${lit?'#ff948a':'#070d0a'}" stroke="${lit?'#ff948a':'#895752'}" stroke-width="2"/>`:''}
  </g>`
 }
 function paint(){
  $('#sample').innerHTML=`<svg class="flow" viewBox="0 0 608 335" role="img" aria-label="左侧完整原图，右侧按${mode}的形状取样。中心${lit?'亮':'暗'}，边缘亮斑位于第 ${angle+1} 格。">
  ${field(148,'满')}${field(460,mode)}
  <g font-size="23"><text x="148" y="316">原图 · ${dir===1?'顺行':'逆行'}</text><text x="460" y="316" class="hottext">${mode==='空'?'无读数':mode==='圈'?'边缘第 '+(angle+1)+' 格':'中心亮度 '+Number(lit)}</text></g>
  <path d="M288 149h31m-11 -9l11 9 -11 9" fill="none" stroke="#8fbda0" stroke-width="2"/>
  </svg>`;
  $('#what').textContent={满:'有面。中心和边缘都在，能比较两处的亮度。改变中心，看看哪一处跟着变。',圈:'闭路依然完整。试着开关中心，右边看不出变化。反向播放，右边仍能看出亮斑掉了头。',点:'只采中心。亮斑在外面怎么绕，这一点都不变。熄灭中心，读数为 0。',空:'没有取样位置。点上读得 0 和根本没有读数，是两种情况。'}[mode];
  $('#light').textContent=lit?'中心熄灭':'中心点亮';
  for(const s of $$('[data-shape]'))press(s,s.dataset.shape===mode)
 }
 function meters(){
  const z=A.writeSize(16,now,before);
  $('#before').value=before;$('#now').value=now;
  $('#bef').textContent=before+' / 16';$('#amt').textContent=now+' / 16';
  $('#band').textContent=z.band;$('#direction').textContent=z.direction;
  $('#shape').textContent=z.band==='空'?'□':z.marker??'点';
  $('#wcode').textContent=z.address??'—';
  $('#reading').textContent=z.band==='点'?(z.marker?'同是点档。'+(z.direction==='展开'?'比前次多，取重生的一点。':'比前次少，取半角句点。'):'两次一样多，不能决定方向。暂不替这个点指定收拢或展开的地址。'):z.band==='空'?'0704 用来核验写入量为零。与机器未通能量的 0000 分开。':'本次实写 '+now+' 份。保留精确值，不从图形反推。';
  for(const t of $$('[data-walk]'))press(t,now===1&&before===(t.dataset.walk==='lower'?8:0))
 }
 function step(){angle=(angle+dir+count)%count;paint()}
 function halt(){stop();$('#play').textContent='播放'}
 $('#light').onclick=()=>{lit=!lit;paint()};
 $('#step').onclick=()=>{halt();step()};
 $('#reverse').onclick=()=>{dir=-dir;step()};
 $('#play').onclick=()=>{if(timer){halt();return}$('#play').textContent='暂停';step();timer=setInterval(step,370)};
 for(const t of $$('[data-shape]'))t.onclick=()=>{mode=t.dataset.shape;localHash('size/'+encodeURIComponent(mode));paint()};
 for(const t of $$('[data-walk]'))t.onclick=()=>{before=t.dataset.walk==='lower'?8:0;now=1;meters()};
 $('#now').oninput=e=>{now=+e.target.value;meters()};
 $('#before').oninput=e=>{before=+e.target.value;meters()};
 paint();meters()
}


const RANGE=D.ranges.map(([a,b,len,kind])=>[parseInt(a,16),parseInt(b,16),len,kind]);
const kinds=['可分配','基本操作字','流程与空模','起止与附料','数字指针','只接收','明留空位','原梦域留空','长度段','通道名','发起标记','观察来码'];
const COLORS=['#102219','#7efca5','#e9f6ea','#a7dce6','#9ac0ff','#ff948a','#d29b6c','#475d52','#426955','#f4d596','#d6b3ed','#73e6ef'];
const KIND=new Uint8Array(65536),totals=Array(kinds.length).fill(0);
for(const [lo,hi,n,kind] of RANGE){const i=kinds.indexOf(kind);KIND.fill(i,lo,hi+1);totals[i]+=n}
function lookup(arg){
 const t=arg.trim().toUpperCase().replace(/^(0X|U\+)/,'').replace(/\s/g,'');
 const exact=Object.keys(D.codes).find(k=>D.codes[k]===t)??A.channelIds.get('识·'+t);
 if(exact)return parseInt(exact,16);
 if(/^[头手脚心脑魂]$/.test(t))return parseInt(A.channelIds.get('身·'+t),16);
 if(/^[0-9A-F]{1,4}$/.test(t))return parseInt(t,16);
 return -1
}
function space(arg){
 let addr=lookup(arg);if(addr<0)addr=0x0f01;
 let zoom=true;
 el.innerHTML=`<section class="two"><div class="surface stack">
 <div class="row split"><h2 id="scale"></h2><div class="toggles densed"><button data-grid="all">全址</button><button data-grid="page">本段</button></div></div>
 <canvas id="map" tabindex="0" role="img" class="canvas" width="768" height="768" aria-label="控制器地址图，用方向键选址"></canvas>
 <div class="row split"><button id="back" aria-label="上一段">←</button><code id="cursor"></code><button id="forward" aria-label="下一段">→</button></div>
 <div class="legend" id="legend"></div></div>
 <div class="panel stack"><form class="fields" id="seek"><input type="search" id="target" aria-label="四位地址或操作名" placeholder="0F01 或 梦" maxlength="20" autocapitalize="characters" autocomplete="off"><button type="submit">查地址</button><span role="status" class="alert hint" id="err"></span></form>
 <div class="row split"><span class="big n" id="number"></span><span id="name" class="big"></span></div>
 <h3 id="kind"></h3><p id="role"></p>
 <div class="row densed" id="evidence"></div>
 <div class="stack rule"><span class="tag">指定一处，再看同组的位置</span>
 <div id="shortcuts" class="row densed">${['0000','0001','00FF','0101','0202','0205','0252','02E0','02E1','02F0','02F1','FF02','FFFE','FFFF','0705','A5D7','7FFF','8000','0AFF','0BFF','0DFF','0F01','0FFF','F001','F0FF','1110','1111','1010','1F01','1F10','1F11','1F1F','1FFF','F101','F110','F111','F11F','F1FF'].map(a=>simple('addr',a,(D.codes[a]??a))).join('')}</div></div>
 <div class="bot softline">${read('ch04s7','地址和字面')}<a href="../assembly/index.html#alphabet">操作字表　↗</a></div>
 </div></section>
 <div class="details">
 <section class="panel stack"><h3>还有多少空地址？</h3>
 <p class="hint">65,536 个位置中，122 个已有指定用途，96 个可发令，1 个登记梦流的终止，13 个选通道，1 个限定动作的发起。其余 11 个各有专用。FE 段留给长度，0C 整段保留，各占 256 个位置。余下 64,902 个，其中 0705 明留为空，现可新派 64,901 个。</p>
 <div class="row densed" id="filter"></div><div id="free" class="pairs"></div></section>
 <section class="panel stack"><h3>换到六位转存器</h3>
 <p class="hint">试输入普通字符或乘号。每格存一个 Unicode 标量，经四位机传送时占一个或多个完整的机字。转存格的宽度不会改变控制器的位数。</p>
 <input type="text" id="textBody" value="×润𠮷" autocomplete="off" maxlength="64" aria-label="要转存的字符">
 <div id="transfer" class="stack"></div><div class="bot softline"><a href="../machine/index.html#literal">整包转存　↗</a>${read('ch16s2','转存器')}</div></section></div>`;
 const cv=$('#map'),ctx=cv.getContext('2d');
 function co(x,y){return (zoom?addr&0xff00:0)+y*(zoom?16:256)+x}
 function map(){
  const side=zoom?16:256,d=cv.width/side,base=co(0,0);
  ctx.fillStyle='#08100c';ctx.fillRect(0,0,cv.width,cv.height);
  ctx.font='23px Code, Consolas, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let n=base;n<base+side*side;n++){
   const i=KIND[n],x=(n-base)%side*d,y=Math.floor((n-base)/side)*d;
   ctx.fillStyle=COLORS[i];
   ctx.fillRect(x,y,d-2*zoom,d-2*zoom);
   if(zoom){ctx.fillStyle=i===0?'#a4c9af':i>=7?'#e4eeee':'#09160f';ctx.fillText(hex(n&255,2),x+d/2-1,y+d/2)}
  }
  const x=(addr-base)%side*d,y=Math.floor((addr-base)/side)*d;
  if(zoom){ctx.strokeStyle='#ff776e';ctx.lineWidth=4;ctx.strokeRect(x+2,y+2,d-6,d-6)}
  else{
   ctx.strokeStyle='#ff9788';ctx.lineWidth=1.6;ctx.beginPath();
   ctx.moveTo(x+1.5,0);ctx.lineTo(x+1.5,cv.height);ctx.moveTo(0,y+1.5);ctx.lineTo(cv.width,y+1.5);ctx.stroke();
   ctx.strokeStyle='white';ctx.beginPath();ctx.arc(x+1.5,y+1.5,10,0,2*Math.PI);ctx.stroke()
  }
  $('#scale').textContent=zoom?hex(addr>>8,2)+' 段　/　256 位':'全部 65,536 位';
  $('#back').disabled=addr<256;$('#forward').disabled=addr>=65280;
  for(const b of $$('[data-grid]'))press(b,(b.dataset.grid==='page')===zoom);
  $('#legend').innerHTML=kinds.map((k,i)=>`<span><i class="marker" style="--key:${COLORS[i]}"></i>${k}</span>`).join('')
 }
 const greet={'1110':'【我】标记紧接的一笔通道写入。四个十六进制位在译码后只置一位。1 表示我发起，0 表示外来。写完复位。【界】另划事物的范围。',
 '0000':'相关部件未通能量，两路都不亮。这一格没有执行操作。','0001':'主系统关闭，次系统接手。入梦开关不替当事人作出梦的判断。','00FF':'退出一层梦。外层若还有一重梦，执行权仍留在次系统。','0002':'按行连放时暂停。作为附料长度时取 2。要检查观察对象是否已经停住，请用【停】F110。','0003':'在两段工作之间划出分隔。','0004':'紧接一个机字。高两位选域，低两位取 00 入或 01 出。梦域两向另有 0001、00FF。','00A2':'指示一段程序的开始。','00FE':'指示这段程序的终点。','00F0':'给这一条记录附上材料。','FFFE':'只登记外来的【×】到达，执行入口为空。这里和作为字面的乘号 A5D7 分开。','8000':'在指针位置沿它取回数字 0。指针本身与判零的【零】各有地址。','0705':'【×】移出写入量段，这一位特意留下。','A5D7':'取指还没有这一条。取数时可转存乘号。要取得它的字面，写 FF0F A5D7。','7FFF':'【界】在本次判据下划出内外。换接外部材料，另循【妙】的指向。','0FFF':'0FFF 是【醒】的收件地址。梦流止于本层，观察端才收到这个字。00FF 才是出梦开关，不能靠发一个【醒】来出梦。','0101':'【态】执行读出，模型从可读的最低通能档开始编号。地址本身不给出现实设备的能量。'
 };
 function choose(n,draw=true){
  if(n<0||n>65535){$('#err').textContent='请给出 0000 至 FFFF 内的地址或表内字名。';return}
  $('#err').textContent='';addr=n;const h=hex(n),name=D.codes[h],r=A.rows.find(x=>x.id===h),kind=kinds[KIND[n]];
  localHash('space/'+h);
  $('#number').textContent=h;$('#name').innerHTML=name?(name.length===1?box(name):`<span style="font-size:.54em">${esc(name)}</span>`):'';
  $('#kind').textContent=kind+(r?'　·　'+r.group:'');
  const channel=A.channels.find(v=>v.id===h);
  if(channel)$('#role').innerHTML=parse((channel.parent?'【身】下的分路。':'意识通道。')+channel.sense+'。例：'+channel.example+'。名格认此号，令格拒绝执行。');
  else $('#role').innerHTML=parse(greet[h]??(r?'两项条件是“'+r.x+'”和“'+r.y+'”。'+r.contrast+'。':kind==='长度段'?'保留给包长。长度前缀会占用整段地址。':kind==='原梦域留空'?'原梦域所在的一整段暂不重派。现用 00 段。':'这个地址尚未分配给本机操作。取数时如何解释，还取决于它在包中的位置。'));
  $('#evidence').innerHTML=r?link('circuit/'+h,'看这两问的线路　→'):h==='FFFE'?link('cycle','看一次接收　→'):h==='0001'||h==='00FF'?link('dream','查看主次切换　→'):'';
  if(h==='1110')$('#evidence').innerHTML='<a href="../assembly/index.html#run/28/4">指尖一颤，谁发起　↗</a>';
  if(channel)$('#evidence').innerHTML='<a href="../yipin/index.html#port/'+h+'">看通道树　↗</a> <a href="../assembly/index.html#run/27/4">试读指颤　↗</a>';
  if(r&&Object.hasOwn(RecordView.labels,r.label))$('#evidence').innerHTML+='　'+link('control/'+h,'从原记录取两问　→');
  $('#cursor').textContent=h+'　'+kind;
  for(const b of $$('[data-addr]'))press(b,h===b.dataset.addr);
  cv.setAttribute('aria-label','控制器地址图。当前 '+h+' '+(name??kind)+'，方向键移动。');
  if(draw)map()
 }
 for(const b of $$('[data-grid]'))b.onclick=()=>{zoom=b.dataset.grid==='page';map()};
 function pick(e){
  let {left,top,width,height}=cv.getBoundingClientRect(),s=zoom?16:256;
  return co(Math.min(s-1,Math.max(0,Math.floor((e.clientX-left)*s/width))),Math.min(s-1,Math.max(0,Math.floor((e.clientY-top)*s/height))))
 }
 cv.onpointermove=e=>{const n=pick(e);$('#cursor').textContent=hex(n)+'　'+(D.codes[hex(n)]??kinds[KIND[n]])};
 cv.onpointerleave=()=>$('#cursor').textContent=hex(addr)+'　'+kinds[KIND[addr]];
 cv.onclick=e=>{const n=pick(e);zoom=true;choose(n)};
 cv.onkeydown=e=>{const s=zoom?16:256,v={ArrowUp:-s,ArrowDown:s,ArrowLeft:-1,ArrowRight:1,PageUp:-256,PageDown:256}[e.key];if(v){e.preventDefault();choose(Math.min(65535,Math.max(0,addr+v)))}if(e.key==='Enter'){zoom=!zoom;map()}};
 $('#back').onclick=()=>choose(addr-256);$('#forward').onclick=()=>choose(addr+256);
 $('#seek').onsubmit=e=>{e.preventDefault();choose(lookup($('#target').value))};
 for(const b of $$('[data-addr]'))b.onclick=()=>choose(parseInt(b.dataset.addr,16));
 function filter(kind){
  $('#free').innerHTML=RANGE.filter(r=>r[3]===kind).map(([lo,hi,n])=>link('space/'+hex(lo),`<span class="mono">${hex(lo)}${n===1?'':'–'+hex(hi)}</span><small>${n.toLocaleString('en-US')}</small>`)).join('');
  for(const b of $$('[data-cat]'))press(b,b.dataset.cat===kind)
 }
 $('#filter').innerHTML=kinds.map((k,i)=>simple('cat',k,k+' '+totals[i].toLocaleString('en-US'))).join('');
 for(const b of $$('[data-cat]'))b.onclick=()=>filter(b.dataset.cat);
 function reg(){
  try{
   const t=$('#textBody').value,u=A.transferRegister(t);
   $('#transfer').innerHTML=t?`<div><span class="label">六位转存格　·　${u.slots} 格</span><p class="n">${u.stored.join(' ')}</p></div><div><span class="label">四位机传送　·　${u.bodyWords} 字</span><p class="n">${u.serial.join(' ')}</p></div><div><span class="label">【字】包</span><p><code>${A.inspectBody(t).head.map(n=>hex(n)).join(' ')} ${u.serial.join(' ')}</code></p></div>`:'请填写一段文字。'
  }catch(e){$('#transfer').textContent=e.message}
 }
 $('#textBody').oninput=reg;reg();choose(addr);filter('明留空位')
}


function circuit(arg){
 const wanted=hex(lookup(arg));
 let id=A.rows.some(r=>r.id===wanted)?wanted:'0AFF',x=1,y=0,v=0,form='ab';
 const groups=[...new Set(A.rows.map(r=>r.group))];
 const opts=groups.map(g=>`<optgroup label="${g}">${A.rows.filter(r=>r.group===g).map(r=>`<option value="${r.id}">${r.id}　${esc(r.label)}　·　${g}</option>`).join('')}</optgroup>`).join('');
 el.innerHTML=`<section class="csplit"><div class="panel stack">
 <div class="row split"><h2>从字到门</h2><select id="cword" aria-label="选择操作字">${opts}</select></div>
 <div class="row"><span id="cname" class="big"></span><span class="n" id="ctruth"></span></div>
 <div class="qpair" id="qpair"></div>
 <div id="pairs" class="ticks quad"></div>
 <div class="softline bot"><a id="backAddr" class="smalllink">查本址　↗</a>${read('ch06s4','第 6.4 节')}</div></div>
 <div class="surface stack"><div class="row split"><h3>可逆判据线路</h3><div class="toggles densed"><button data-mode="ab">A、B 分解</button><button data-mode="direct">直接编译</button></div></div>
 <div id="gates"></div>
 <div id="steps" class="wiring"></div><p class="hint" aria-live="polite" id="comparison"></p>
 <div id="twin" class="bot softline"></div></div></section>
 <details id="source"><summary>展开 OpenQASM 3.0 源代码及下载</summary><div class="details">${['ab','direct'].map((u,i)=>`<div class="stack"><div class="row split"><h3>${i?'直接编译':'A、B 分解'}</h3><a class="smalllink" id="dl${u}">下载 .qasm　↓</a></div><pre id="${u}"></pre></div>`).join('')}</div></details>
 <div class="details"><div class="stack"><h3>一张真值表能对应几个字？</h3><p class="hint" id="similar"></p></div>
 <div class="stack"><h3>从哪一步开始算？</h3><p class="hint">先取得两项判断 p、s，再把它们交给门。v 是单独的靶位。这里逐步跟踪计算基输入。两种编法应保留 p、s，在判据成立时翻转 v。原始材料怎样变成两问的答案，仍在这段线路之外。</p></div></div>`;
 function direct(src,xy,t){
  const moves=[{word:'',state:xy+t}];
  for(const m of src.matchAll(/^\s+(ccx p, s|cx [ps]), v;/gm)){
   const test=m[1]==='ccx p, s'?+xy[0]&+xy[1]:+xy[m[1]==='cx p'?0:1];
   t^=test;moves.push({word:m[1].startsWith('cc')?'ps':m[1].at(-1),state:xy+t})
  }
  return moves
 }
 function wires(move){
  const n=move.length-1,dx=435/Math.max(n,1);
  return `<svg class="circuitSVG" viewBox="0 0 576 233" role="img" aria-label="顺次经过 ${move.slice(1).map(z=>z.word).join('，')}。输出 ${move.at(-1).state}。">
   ${[0,1,2].map((z,i)=>`<text x="16" y="${49+i*70}">${'psv'[i]}</text><text x="51" y="${49+i*70}" class="on">${move[0].state[i]}</text><path stroke="#537662" stroke-width="1.5" d="M72 ${42+i*70}H527"/><text x="554" y="${49+i*70}" class="on">${move.at(-1).state[i]}</text>`).join('')}
   ${move.slice(1).map((m,i)=>{
    const tx=82+dx*(i+.5),a=m.word==='A',b=m.word==='B',s=m.word==='s',h=a?176:105,t=a?'#76ffa7':'#ff948a',w=Math.min(43,dx*.74);
    if(a||b)return `<g transform="translate(${tx},0)"><rect x="${-w/2}" y="24" width="${w}" height="${h}" fill="${a?'#0d2e19':'#301c1a'}" stroke="${t}" stroke-width="2" rx="3"/><text x="0" y="${a?120:85}" style="fill:${t}">${m.word}</text></g>`;
    return `<g stroke="#7affad" stroke-width="2" transform="translate(${tx},0)"><path d="M0 ${s?112:42}V182"/><circle cy="182" r="14" fill="#09140f"/><path d="M-14 182h28 M0 168v28"/>${[...m.word].map(q=>`<circle r="5" cy="${q==='p'?42:112}" fill="#7affad"/>`).join('')}</g>`
   }).join('')}
  </svg>`
 }
 function draw(){
  const r=A.rows.find(u=>u.id===id),which=2*x+y,bits=String(x)+y;
  localHash('circuit/'+id);$('#cword').value=id;$('#cname').innerHTML=[...r.label].map(box).join('');
  $('#ctruth').textContent=r.id+'　/　'+r.table;
  $('#qpair').innerHTML=[[x,r.x],[y,r.y],[v,'靶位初值']].map(([bit,s],i)=>`<div class="row split"><span><code>${'psv'[i]}</code>　${esc(s)}</span><div class="row densed">${[0,1].map(j=>`<button aria-label="${'psv'[i]} 取 ${j}" data-bit="${i}${j}" aria-pressed="${j===bit}">${j}</button>`).join('')}</div></div>`).join('');
  $('#pairs').innerHTML=Array.from(r.table,(f,i)=>`<button data-xy="${i}" aria-pressed="${which===i}">${i.toString(2).padStart(2,'0')} → ${f}</button>`).join('');
  const src=D.qasm[id],ma=A.circuit(r.table,bits,v),md=direct(src.direct,bits,v);
  const moves=form==='ab'?ma:md;
  $('#gates').innerHTML=wires(moves);
  $('#steps').innerHTML=moves.map(q=>(q.word?' <small>— '+q.word+' →</small> ':'')+'<b>'+q.state+'</b>').join(' ');
  let checked=0;
  for(let n=0;n<8;n++){
   const s=n.toString(2).padStart(3,'0'),p=s.slice(0,2),t=n%2;
   const ref=p+(t^+r.table[n>>1]);
   if(A.circuit(r.table,p,t).at(-1).state===ref&&direct(src.direct,p,t).at(-1).state===ref)checked++
  }
  const pass=r.table[which]==='1';
  $('#comparison').textContent=(pass?'本例两问满足判据，靶位翻转。':'本例不满足判据，靶位不动。')+'在输入 '+bits+v+' 上，两条线路分别得到 '+ma.at(-1).state+' 和 '+md.at(-1).state+'。';
  $('#twin').innerHTML=`<span class="${checked===8?'accent':'alert'}">${checked} / 8　基输入吻合</span><a href="#source" id="opensrc">查看源码　↓</a>`;
  $('#opensrc').onclick=e=>{e.preventDefault();$('#source').open=true;$('#source').scrollIntoView({block:'nearest'})};
  $('#backAddr').href='#space/'+id;
  for(const b of $$('[data-mode]'))press(b,b.dataset.mode===form);
  for(const u of ['ab','direct']){
   const a=$('#dl'+u);$('#'+u).textContent=src[u];a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(src[u]);a.download=id+'-'+u+'.qasm'
  }
  const same=A.rows.filter(t=>t.table===r.table&&t.id!==id);
  $('#similar').innerHTML=`${parse('【'+r.label+'】的用意是“'+r.contrast+'”。')}${same.length?'点击 '+same.slice(0,6).map(t=>link('circuit/'+t.id,box(t.label))).join(' ')+'，对照两问。共 '+(same.length+1)+' 项使用同一张真值表。':'本表只列这一项用此判据。'} 仅凭门的排列，不能还原提问时采用的材料。`
 }
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;if(d.mode){form=d.mode;draw()}else if(d.xy!==undefined){x=+d.xy>>1;y=+d.xy&1;draw();$('#pairs [aria-pressed=true]').focus({preventScroll:true})}
  else if(d.bit){const z=[x,y,v];z[+d.bit[0]]=+d.bit[1];[x,y,v]=z;draw();$('[data-bit="'+d.bit+'"]').focus({preventScroll:true})}
 };
 $('#cword').onchange=e=>{id=e.target.value;draw()};draw()
}



function control(arg){
 const u=window.RecordView,words=['停蓄收寂','凝化觉绝'];
 const specified=A.rows.find(r=>r.id===arg.toUpperCase()||r.label===arg)?.label,
   entry=specified&&Object.hasOwn(u.labels,specified)?specified:'停';
 let mode=Number(words[1].includes(entry)),active=entry;
 let rec={path:0,force:2,restart:255,chosen:1,demand:2,scale:0,aware:'?'};
 let code=null,runs=null;
 el.innerHTML=`<div class="row split entrybar"><h2 id="question"></h2>
 <div class="toggles" role="group" aria-label="改换实例"><button data-mode="0">进程　F1</button><button data-mode="1">判据　1F</button></div></div>
 <div class="two regulation">
   <section class="panel stack"><div id="change"></div><div class="plot" id="drawing"></div><p class="hint" id="sourceGuide"></p></section>
   <section class="surface stack"><div id="observe" class="obsGrid"></div><div id="decide" aria-live="polite"></div>
   <div class="row" id="oper"></div><details class="control-code"><summary>查看本次源行</summary><pre id="dump"></pre></details></section>
 </div>
 <div class="regtable"><div><h3>左右同一尾号，职分各异</h3>
 <p>每组五个专址。白框的【伦】与【凋】是本字，红框内的八字跨域调节。选一格查其实际地址。</p></div>
 <div class="regs">${['凝化觉伦绝','凋停蓄收寂'].map(seq=>' <div>'+[...seq].map(c=>{
    const r=A.rows[A.byOp.get(c)];return `<a href="#space/${r.id}" class="${r.group==='控制字'?'reg-red':''}"><code>${r.id}</code>${box(c)}</a>`
   }).join('')+'</div>').join('')}</div></div>`;
 function group(name,text,choices){
  return `<div class="change-row"><span>${text}</span><div class="toggles" role="group" aria-label="${text}">${choices.map(([n,t])=>`<button data-obs="${name}" data-give="${n}">${t}</button>`).join('')}</div></div>`
 }
 function render(){
  localHash('control/'+A.rows[A.byOp.get(active)].id);
  $$('#page [data-mode]').forEach(x=>press(x,mode===Number(x.dataset.mode)));
  $('#question').textContent=mode?'选定甲案，要求也换了吗？':'推杆已经停住，簧上还有力吗？';
  $('#change').innerHTML=mode?
   group('chosen','后来选谁',[[1,'甲'],[2,'乙'],[3,'仍有两案']])+
   group('demand','原要省时',[[1,'仍求省时'],[2,'改求省力'],[0,'取消要求']])+
   group('scale','原用第 7 条',[[7,'沿用'],[0,'撤去'],[255,'未录']])+
   group('aware','反观自身',[[1,'自认已察觉'],[0,'未察觉'],['?','未回答']]):
   group('path','随后位置',[[0,'停住'],[1,'收回'],[2,'再推出'],[3,'缺末次']])+
   group('force','回簧余力',[[2,'仍有'],[0,'卸尽'],[255,'未测']])+
   group('restart','再次自启',[[1,'有'],[0,'无'],[255,'未录']])+
   '<div class="change-row"><span>同书对照</span><div class="toggles"><button data-trial="0">停而蓄</button><button data-trial="1">收而寂</button></div></div>';
  $('#observe').innerHTML=[...words[mode]].map(v=>{
    const r=A.rows[A.byOp.get(v)];
    return `<button class="observation" data-op="${v}"><small>${r.id}</small>${box(v)}<span>${u.labels[v]}</span><output></output></button>`
  }).join('');
  draw()
 }
 function draw(){
  for(const x of $$('#change [data-obs]'))press(x,x.dataset.give===String(rec[x.dataset.obs]));
  const vector=mode?[3,rec.chosen,1,rec.demand,7,rec.scale]:[1,3,5,...[[5,5,5],[5,4,2],[5,6,7],[5,5,255]][rec.path],3,rec.force,1,rec.restart];
  const head=(mode?'案 取 舍':'杆 行 迹')+' @'+vector.map(v=>hex(v,2)).join('');
  code=`刻 ${head}\n态 ${head}\n`+(mode?'凝 案 验 据\n化 案 验 据\n觉 人 处 境 1'+rec.aware+'\n绝 案 验 据':'停 杆 验 迹\n蓄 杆 验 迹\n收 杆 验 迹\n寂 杆 验 迹');
  runs=A.execute(A.parse(code)).events;
  $('#sourceGuide').textContent=mode?'两案起初都可用。前三组资料可以查方案、要求和标尺各有什么改变。要回答【觉】，还须另取本人对自身处境的报告。':'前后两窗各取三个位置，正向为外送。前窗的准备量为 3，曾自行重启一次。问号表示资料不足。未录同测得零有别。';
  $('#dump').textContent=code;
  focusWord()
 }
 function focusWord(){
  const e=runs.find(q=>q.op===active),r=A.rows[A.byOp.get(active)];
  localHash('control/'+r.id);
  const answer=t=>t===1?'是':t===0?'否':'待查';
  for(const b of $$('#observe button')){
    const v=runs.find(q=>q.op===b.dataset.op);
    press(b,b.dataset.op===active);b.dataset.answer=String(v.result??'?');
    b.querySelector('output').textContent=(v.result??'?')
  }
  $('#drawing').innerHTML=u.draw(e.record?e:runs[2]);
  const thought=active==='觉'?e.result===null?'人已经身在其间，却还没有报告是否认出了自己的处境。仅凭选定甲乙中的一案，不能代答。':e.result?'按本人所述，已认出自己所处的位置。梦中自知也属于这一项，未必已经醒来。':'按本人的报告，这一次还没有反观自身。':u.why(e);
  $('#decide').innerHTML=`<div class="row split"><h3>${box(active)}　${u.labels[active]}</h3><code>${e.bits} → ${e.result??'?'}</code></div>
    <ol>${[r.x,r.y].map((v,i)=>`<li>${v}？ <strong>${answer(e.bits[i]==='?'?null:+e.bits[i])}</strong></li>`).join('')}</ol><p>${thought}</p>`;
  $('#oper').innerHTML=`<a class="smalllink" href="../assembly/index.html#source/${encodeURIComponent(code)}/${runs.indexOf(e)+1}">在汇编室逐行运行 ↗</a>
   <a class="smalllink" href="#circuit/${r.id}">查看门序列 ↗</a>${read(mode?'ch09s2':'ch09s6','回到本章')}`
 }
 el.onclick=ev=>{
  const b=ev.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.mode!=null){if(mode!==+d.mode){mode=+d.mode;active=words[mode][0];render()}}
  else if(d.op){active=d.op;focusWord()}
  else if(d.trial!=null){const t=+d.trial;Object.assign(rec,t?{path:1,force:0,restart:0}:{path:0,force:2,restart:255});active=t?'寂':'停';draw()}
  else if(d.obs){rec[d.obs]=d.give==='?'?'?':+d.give;draw()}
 };
 render()
}

function spread(){
 const plates=[['language','汇编语言与指令','凝实图把哪些字放在一起？','ch04s3'],['architecture','从输入到退域','怎样保留一条判断的来路？','ch16s1']];
 el.innerHTML=`<div class="booklead"><h2>字素意识机架构图</h2><span class="hint">选图放大，可拖动查看细部</span></div>
 <div class="books">${plates.map(([p,t,u,s],i)=>`<figure><button class="plate" data-plate="${i}" aria-label="放大${t}"><img src="${p}.svg" alt="${t}"></button><figcaption><span>${t}</span><a href="${p}.svg" download>原图 ↓</a></figcaption></figure>`).join('')}</div>
 <div class="details">${plates.map(([p,t,u,s],i)=>`<div class="panel stack"><h3>${u}</h3><p class="hint">${i?'从【态】发出的问题，可以在【刻】的记录中往回找。若同样的声音可能来自现场或录音，还要追查据以作答的条件。':'读“声”这个名字时，在那里写下的究竟是哪一种响？先看汇编层如何分开指令、名称、性质与字面。'}</p><div class="bot softline">${read(s)}<a href="${i?'../machine/index.html#back':'../assembly/index.html#map'}">${i?'退域演算':'进入凝实图'}　↗</a></div></div>`).join('')}</div>
 <dialog aria-labelledby="dtit"><div class="zooms"><strong id="dtit"></strong><div class="row densed"><button id="minus" aria-label="缩小">−</button><button id="norm">原宽</button><button id="plus" aria-label="放大">＋</button><button id="other">换页</button><button id="close">关闭</button></div></div>
 <div class="paperView" tabindex="0"><img draggable="false"></div></dialog>`;
 modal=$('dialog');const holder=$('.paperView'),img=holder.querySelector('img');
 let i=0,zoom=1,drag=null;
 function factor(z){
  let x=(holder.scrollLeft+holder.clientWidth/2)/zoom,y=(holder.scrollTop+holder.clientHeight/2)/zoom;
  zoom=Math.min(8,Math.max(1,z));img.style.width=zoom*100+'%';
  holder.scrollLeft=x*zoom-holder.clientWidth/2;holder.scrollTop=y*zoom-holder.clientHeight/2;
  $('#minus').disabled=zoom===1;$('#plus').disabled=zoom===8
 }
 function show(n){
  i=n;const [src,t]=plates[i];
  img.src=src+'.svg';img.alt=t;$('#dtit').textContent=t;
  if(!modal.open)modal.showModal();
  factor(1);holder.scrollLeft=0;holder.scrollTop=0
 }
 for(const b of $$('[data-plate]'))b.onclick=()=>show(+b.dataset.plate);
 $('#other').onclick=()=>show(1-i);$('#close').onclick=()=>modal.close();
 $('#minus').onclick=()=>factor(zoom/1.5);$('#plus').onclick=()=>factor(zoom*1.5);$('#norm').onclick=()=>factor(1);
 holder.onpointerdown=e=>{if(e.pointerType!=='mouse')return;holder.setPointerCapture(e.pointerId);drag=[e.clientX+holder.scrollLeft,e.clientY+holder.scrollTop];holder.style.cursor='grabbing'};
 holder.onpointermove=e=>{if(drag){holder.scrollLeft=drag[0]-e.clientX;holder.scrollTop=drag[1]-e.clientY}};
 holder.onlostpointercapture=holder.onpointerup=()=>{drag=null;holder.style.cursor='grab'}
}
function terms(arg){
 let selected=0;
 const counts=[...new Set(D.terms.map(t=>+t.count))].sort((a,b)=>a-b);
 el.innerHTML=`<div class="booklead"><h2>术语表　<span class="n" id="matches"></span></h2>
 <input type="search" id="termQuery" aria-label="查词、释义或节号" placeholder="查词、释义或节号" autocomplete="off" maxlength="80"></div>
 <div class="rail plate-tools"><div id="strokes" class="row densed">${[0,...counts].map(n=>simple('count',n,n||'全部')).join('')}</div><small>首字笔画</small></div>
 <div class="terms" id="results"></div>`;
 const q=$('#termQuery');
 function render(exact=false){
  const term=q.value.trim(),found=D.terms.filter(t=>(!selected||+t.count===selected)&&(!term||(exact?t.head===term:[t.head,t.definition,t.section].some(x=>x.toLowerCase().includes(term.toLowerCase())))));
  $('#matches').textContent=String(found.length);localHash('terms'+(term?'/'+encodeURIComponent(term):''));
  for(const b of $$('[data-count]'))press(b,+b.dataset.count===selected);
  $('#results').innerHTML=found.map(t=>`<section class="term"><h3>${read(chapter(t.section),t.section)}${esc(t.head)}</h3><p>${parse(t.definition)}</p><div class="refs">${t.see?'参见　'+t.see.split(/\s+/).map(z=>simple('see',z,esc(z))).join(' '):''}</div></section>`).join('')||'<p class="hint">这个范围里没有找到。<button data-see="">显示全部</button></p>'
 }
 $('#strokes').onclick=e=>{const b=e.target.closest('[data-count]');if(b){selected=+b.dataset.count;q.value='';render()}};
 $('#results').onclick=e=>{const b=e.target.closest('[data-see]');if(!b)return;selected=0;q.value=b.dataset.see;render(true);q.focus({preventScroll:true});$('.booklead').scrollIntoView({block:'start'})};
 q.value=arg.slice(0,80);q.oninput=()=>render();render(!!arg&&D.terms.some(t=>t.head===arg))
}
window.addEventListener('hashchange',route);
route();
})();
