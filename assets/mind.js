'use strict';
((L)=>{
 const {B,$,$$,main,h,pad,clamp,icon,ib,uniq,norm,han,url,hash,sibling,heading,options,download,pdf,add,on,onceReady,teardown,get,set,paint,setTitle,markBtn,modal,close,say,copy,file,linkHere,navTo,replace,inline,glyph}=L;
 const G=GlyphEngine,code=(n,p=2)=>String(n).padStart(p,'0');
 const C={sense:'感觉域',dream:'梦域',logic:'逻辑域',empty:'空位',mixed:'交叉',support:'条件',unknown:'待定',yin:'阴弧',yang:'阳弧',both:'双弧',any:'不限'};
 const among=(e,a,b)=>clamp(Math.round(e),a,b);
 const split=s=>[...String(s||'')];
 const endLabel=head=>head==='醒'?'醒？':head;
 function to2050(text,breaks=[]){return sibling+url('compose',{bridge:text,breaks:breaks.join('')})}
 function keys(a){return a.map(t=>glyph(t)).join('')}
 const examples=[
  ['疑辨明确','同样的四个字，何时指一次判断的先后？'],
  ['闷沉游荡','同一个“游”，可沿感觉弧读，也能进入梦的纵深。'],
  ['勾熟漂亮','四格写下三个单位。“漂亮”在这一次合读。'],
  ['睡颤游醒','从睡到游，末字究竟是报告，还是在问？'],
  ['形凋势寂','认不出原样时，还能不能感到余势？'],
  ['刻刻刻刻','同一字形反复出现，能否据此认定同一次操作？']
 ];
 const inputPages=[
  '想梦伦素形色声字意象',
  '睡颤漾透恍神知息心身',
  '迷游疑荡魂悟缘开照见',
  '始明升降辨转回写变照',
  '虚识多念形流静还感化',
  '梦潜浮沉心明观凝动迹',
  '冷暖盈亏真迷深埋幻影',
  '激觉痕义止动确耀生醒',
  '在远留忆空刻想态初止',
  '掉炸凋寂妙执昏傻绝化'
 ].join('');
 const boardPages=[['意识生成',inputPages],['态与激','态'.repeat(100)],...PageBanks];
 const origin=[22,34,55,76],initial=['疑','辨','明','确'];
 function ornament(){
  return `<svg class="field-orbits" viewBox="0 0 580 580" aria-hidden="true">
   <defs><radialGradient id="faint-ring"><stop offset="0" stop-color="#00ff70" stop-opacity=".065"/><stop offset=".9" stop-color="#00ff70" stop-opacity="0"/></radialGradient></defs>
   <circle cx="290" cy="290" r="290" fill="url(#faint-ring)"/><g fill="none" stroke="currentColor">
   <circle cx="290" cy="290" r="201" stroke-dasharray="1.5 8"/><circle cx="290" cy="290" r="249" stroke-opacity=".76"/>
   <circle cx="290" cy="290" r="257" stroke-dasharray="1 5" stroke-opacity=".74"/>
   <path d="M82 149A249 249 0 0 1 177 68 M394 516A249 249 0 0 0 499 425" stroke-width="2.3" stroke-opacity=".96"/>
   <ellipse cx="290" cy="290" rx="306" ry="131" transform="rotate(-38 290 290)" stroke-opacity=".57"/>
   <path d="M15 290H565M290 15V565" stroke-opacity=".55" stroke-dasharray="2 5"/>
   </g>
   <g class="orbital-ticks" stroke="currentColor">${Array.from({length:80},(_,i)=>`<path d="M290 23V${i%5?27:33}" transform="rotate(${i*4.5} 290 290)"/>`).join('')}</g>
   <g fill="none" stroke="#8ca995" opacity=".64"><path d="M40 62V40H62M518 40H540V62M540 518V540H518M62 540H40V518"/></g>
   <g class="matrix-path"></g></svg>`
 }
 function spark(i){
  if(i===0)return `<svg viewBox="0 0 260 89" aria-hidden="true">${[...Array(4)].map((_,j)=>`<rect x="${14+61*j}" y="19" width="48" height="48" fill="none" stroke="${j===3?'var(--red)':'#44614c'}"/><text x="${38+61*j}" y="52" text-anchor="middle" font-size="26" fill="${j===3?'var(--red)':'var(--ink)'}" font-family="Song">${'形凋势寂'[j]}</text>`).join('')}</svg>`;
  if(i===1)return `<svg viewBox="0 0 260 89" aria-hidden="true"><path d="M10 66H250" stroke="#437a4e"/>${[...Array(36)].map((_,j)=>`<path d="M${10+j*6.8} 66v-${j%9===0?53:j%3===0?19:8}" stroke="${j%9===0?'var(--red)':'var(--green)'}"/>`).join('')}<path d="M10 22Q104 26 250 65" stroke="#fff" fill="none"/></svg>`;
  if(i===2)return `<svg viewBox="0 0 260 89" aria-hidden="true">${['yin','yang'].map((t,k)=>`<path d="M16 45Q134 ${k?122:-32} 242 45" stroke="${k?'var(--red)':'var(--green)'}" fill="none"/>${G.cores[t].map((a,j)=>{let s=j/(G.cores[t].length-1);return `<circle cx="${16+226*s}" cy="${45+(k?154:-154)*s*(1-s)}" r="2.6" fill="${k?'var(--red)':'var(--green)'}"/>`}).join('')}`).join('')}</svg>`;
  return `<svg viewBox="0 0 260 89" aria-hidden="true"><g fill="none" stroke="#839789"><path d="M23 26H230M23 64H230M102 26V64M159 26V64"/></g>${['态','刻'].map((t,j)=>`<rect fill="#060807" x="${83+j*57}" y="${7+j*38}" width="38" height="38" stroke="${j?'var(--red)':'var(--green)'}"/><text x="${102+j*57}" y="${34+j*38}" font-family="Song" font-size="23" text-anchor="middle" fill="${j?'var(--red)':'var(--green)'}">${t}</text>`).join('')}</svg>`
 }
function machines(compact=false){
  const go=name=>'assembly/index.html#run/'+CharAssembly.programs.findIndex(t=>t.name===name);
  const trail=[
   [go('分路'),'01','凝实汇编','我','1110','指尖一颤。自己发起和手机振动，程序只差哪一笔？'],
   ['machine/index.html#run','02','字素意识机','识','1111','逐字取指。进入一层再退回来，哪些改动留到了下一轮？'],
   ['yipin/index.html','03','意频','刻','FFFF','把眼、耳和手排在同一时间轴上，让其中一路迟到。'],
   ['atlas/index.html#spread','04','整机图谱','界','7FFF','在架构图里辨认对象的界限，查一个码，沿着它读到门序列。'],
   ['models/index.html#wake','05','模型实验','醒','0FFF','梦里已经醒过一次。哪一层接到了消息？']
  ];
  return `<section class="lab-switch${compact?' is-compact':''}" aria-label="从字素到整机">
   <div class="row"><div class="over">从字素到整机</div><a class="textlink" href="atlas/index.html#terms">术语互查 ${icon('diag',16)}</a></div>
   <div class="lab-ports">${trail.map(([href,num,label,ch,op,desc])=>`<a href="${href}">
     <div class="port-index"><b>${ch}</b><code>${op}</code>${icon('diag',16)}</div>
     <h2>${label}</h2><p>${desc}</p></a>`).join('')}</div>
   </section>`;
 }
 L.machinePortal=machines;
 function home({p}){

  let page=among(p.get('bank')||0,0,boardPages.length-1),tape=page?[]:initial.slice(),selected=page?[]:origin.slice(),hover=-1,kbd=0;
  let timer=0,playing=false,phase=-1,step=0,curBand=2;
  const field=page=>page===1?[...Array(100)].map((_,i)=>{let x=i%10-4.5,y=Math.floor(i/10)-4.5;return Math.abs(Math.hypot(x,y)-3.65)<.5||Math.abs(x)<1&&y<-1?'激':'态'}):split(boardPages[page][1]);
  let current=field(page);
  paint(`<section class="mind-intro">
   <div class="wrap intro-grid">
    <div class="mind-caption">
     <div class="author-strip"><i></i><span>陈文戈 著</span></div>
     <h1><b>意识生成器</b><span>基于字素的意识生成理论</span></h1>
     <p class="proposition"><strong>意识处理技术的一次开创性推演</strong>
      <span>用<i class="probe-frame">态</i>读，用<i class="imprint-frame">刻</i>写。</span><a class="duet-question" href="assembly/index.html#run/1">从两行程序读懂一次变化 ${icon('right',17)}</a></p>
     <div class="actions"><a class="btn fill large" href="#four">四字实验 ${icon('right',20)}</a>${download('btn large')}</div>
     <div class="begin-book"><a class="hintlink" href="#book">${icon('book',17)} 在线阅读　·　全书 ${B.pages} 页</a></div>
    </div>
    <section class="matrix-panel" aria-label="三色字阵">
     <div class="plot">
      ${ornament()}<div class="m-grid" role="group" aria-label="十行十列，方向键选字，回车写入"></div>
      <span class="m-spot corner-a">100</span><span class="m-spot corner-b">01</span>
     </div>
     <div class="m-legend"><span class="white-dot">字面</span><span class="green-dot">读出</span><span class="red-dot">写入</span>
     <span id="cell-id" aria-hidden="true">10 × 10</span></div>
    </section>
   </div>
   <div class="matrix-bar"><div class="wrap matrix-controller">
    <div class="m-actions"><label for="page-banks">字阵</label><select id="page-banks" aria-label="切换字阵">${options(boardPages.map(([n],i)=>[i,n]),page)}</select>
     ${ib('info','三色怎样看','id="help-bank"',17)}</div>
    <div class="mini-tape" role="status"></div>
    <div class="m-more"><button id="m-play" class="hintlink"></button><button id="m-clear" class="hintlink">清空</button><a class="textlink" id="m-go" href="#four">分析四字 ${icon('right',16)}</a></div>
    <p id="array-prompt">点阵中字，依次写入四格。四格已满时，再点可另起一组。</p>
   </div></div>
  </section>
  <div class="wrap lab-overview">
   ${machines()}
   ${L.nightPortal()}
   <div class="row"><div class="over">从四个实验入手</div><a class="textlink" href="#study">进入研究室 ${icon('right',15)}</a></div>
   <div class="under-array">${[
    ['four','四字位与四字素','四个字写下几项分辨？把“漂亮”放到句界两侧，重新数一遍。'],
    ['clock','四格时钟','逐拍读写，在形已经凋、势尚未寂的时候，试着调回原串。'],
    ['arc','感觉双弧','沿两条弧挪动一个点，观察十六核和九核怎样标记同一进程。'],
    ['study/readout','读出与写入','把“再测一次”换成“读一次记录”。两回所得相同，发生的事也相同吗？']
   ].map(([k,t,d],i)=>`<a href="#${k}"><div class="row"><small>${code(i+1)} / 04</small>${icon('diag',18)}</div><div class="spark">${spark(i)}</div><h2>${t}</h2><p>${d}</p></a>`).join('')}</div>
   <section class="lab-duet" aria-label="书中的两道题">
    <a class="duet-a" href="#study/stage">
     <div class="duet-copy"><div class="over">14　/　排练厅</div><h2>你刚才先看<br>哪只脚？</h2>
      <p>遮去落地的脚。再看上举的腿，是撑上去的，还是提起来的？</p>
      <span class="textlink">换个支点 ${icon('right',16)}</span>
     </div><div class="duet-figure" aria-hidden="true">${L.newStudio.poseSvg('tip','all','set',true)}</div>
    </a>
    <a class="duet-b" href="#study/gates">
     <div class="duet-copy"><div class="over">附录 G　/　字素试算</div><h2>读过一次，<br>还原得了吗？</h2>
      <p>同一对输入，先读后写，换一个次序再看。逐步跟踪判据、答位和临时位。</p>
      <span class="textlink">试算 ${CharAssembly.rows.length} 条判别 ${icon('right',16)}</span>
     </div>
     <div class="duet-grid" aria-hidden="true">
       <span>${glyph('态',false)}</span><span>${glyph('刻',false)}</span>
       <svg viewBox="0 0 156 98"><g fill="none" stroke="#568866"><path d="M78 96V75L39 46V4M78 75L117 46V4"/></g>
        <circle cx="39" cy="31" r="6" fill="var(--green)"/><circle cx="117" cy="31" r="5.5" fill="black" stroke="#fff" stroke-width="1.5"/>
        <circle cx="78" cy="75" r="4" fill="var(--red)"/></svg>
       <small>1　0</small></div>
    </a>
   </section>
   <a class="wy-portal" href="wuyunli/index.html">
    <svg viewBox="0 0 120 120" aria-hidden="true">
     <circle cx="60" cy="60" r="54" stroke="#80a88b" stroke-width="4" stroke-dasharray=".55 2.59159" fill="none"/>
     <path d="M60 9a51 51 0 0 1 44.17 76.5" fill="none" stroke="var(--green)" stroke-width="1.65"/>
     <g fill="none" stroke="var(--green)" stroke-width=".6" opacity=".88">
      ${Array.from({length:27},(_,i)=>`<ellipse cx="60" cy="60" rx="44" ry="25" transform="rotate(${i*20/3},60,60)"/>`).join('')}
     </g>
     <circle cx="104.17" cy="85.5" r="3.5" fill="var(--red)"/>
    </svg>
    <div><div class="over">第 14 章　/　配套阅读</div><h2>舞韵历</h2></div>
    <p>第 36 式叫“破土而出”。脚真的离地了吗？<br>选两式并读，细看动作如何相接。</p>
    <span class="textlink">八月 · 864 式 ${icon('right',16)}</span>
   </a>
   <section class="dm-lobby" aria-label="从梦到醒">
<div class="dm-question">
     <div class="over">第 9、10 章　/　梦和醒</div>
     <h2>梦见自己醒了。<br>这次醒，谁收到了？</h2>
     <p>先结束内层的梦，再让外层结束。把末次登记撤去，观察主系统下一步的去向。</p>
     <a class="textlink" href="models/index.html#wake">进入两层梦 ${icon('diag',15)}</a>
    </div>
    <nav aria-label="由字入题">${[
      ['梦','进出一层','atlas/index.html#dream'],['醒','睡眠周期','models/index.html#sleep'],['游','造梦与录梦','models/index.html#dream'],
      ['凋','字模循环','atlas/index.html#cycle'],['伦','自转与周期','models/index.html#period'],['酥','受控激发','models/index.html#coupling']
    ].map(([word,label,path])=>`<a href="${path}"><span class="dm-character">${word}</span><b>${label}</b>${icon('diag',15)}</a>`).join('')}</nav>










   </section>
   <div class="unit-split"><div><div class="over">全书七部</div><h2>从此刻之识<br>读到醒。</h2><a class="btn" href="#read/frontpreface">从前言开始 ${icon('right')}</a></div>
   <div class="six-steps">${B.parts.map((it,i)=>{let [name,subtitle]=it.name.split(' · ');return `<a href="#read/ch${pad([0,4,7,10,14,16,17][i])}"><small>${pad(i+1)}</small><b class="display-glyph">${h(name)}</b><span>${h(subtitle)}</span>${icon('diag',17)}</a>`}).join('')}</div></div>
  </div>`);
  const plot=$('.plot'),board=$('.m-grid'),slots=$('.mini-tape'),ticker=$('#cell-id'),go=$('#m-go'),prompt=$('#array-prompt'),play=$('#m-play');
  const center=i=>[65+(i%10)*50,65+Math.floor(i/10)*50];
  let buttons=[];
  function rebuild(){
   board.innerHTML=current.map((s,i)=>`<button data-slot="${i}" tabindex="${i===kbd?0:-1}" aria-label="${Math.floor(i/10)+1} 行 ${i%10+1} 列 ${s}">${s}</button>`).join('');
   buttons=$$('[data-slot]',board);$('.corner-b').textContent=pad(page+1);
  }
  function show(){
   for(let i=0;i<100;i++){
    let x=(i%10)-4.5,y=Math.floor(i/10)-4.5,d=Math.hypot(x,y),r=selected.includes(i),on=phase<0||selected.indexOf(i)<phase;
    let active=hover===i;
    let green=page===1?current[i]==='态':Math.abs(d-curBand-1.25)<.54||Math.abs(x+y-.15)<.5&&d<3;
    if(phase>=0&&phase<tape.length&&i===selected[phase])green=true;
    let isRed=r&&on||page===1&&current[i]==='激'&&!r;
    buttons[i].className=(isRed?'stamped':green||active?'reading':'open')+(active?' reading-now':'')+(r&&on?' chosen-char':'');
    buttons[i].style.setProperty('--light',Math.max(.46,Math.min(1,1.4-.14*d)).toFixed(2));
    buttons[i].setAttribute('aria-pressed',String(r&&on))
   }
   let pts=selected.slice(0,phase<0?4:phase).filter(i=>i>=0).map(center);
   $('.matrix-path').innerHTML=pts.length?`<polyline points="${pts.map(v=>v.join(',')).join(' ')}" stroke="#ff6158" opacity=".61" fill="none" stroke-width="1.4" stroke-dasharray="3 4"/>`:'';
   if(hover>=0)ticker.textContent=pad(Math.floor(hover/10)+1)+' : '+pad(hover%10+1)+'　'+current[hover];else ticker.textContent='10 × 10';
   slots.innerHTML=[0,1,2,3].map((_,i)=>`<span class="${phase===i?'readmark':tape[i]&&(phase<0||i<phase)?'stamp':''}">${tape[i]&&(phase<0||i<=phase)?h(tape[i]):''}</span>`).join('');
   play.innerHTML=icon(playing?'pause':'play',16)+' '+(playing?'暂停':phase>=0&&phase<tape.length?'继续':'逐格读写');
   play.disabled=!tape.length;$('#m-clear').disabled=!tape.length;
   go.textContent=tape.length===4?'分析四字':tape.length?'补全四格':'四字实验';go.insertAdjacentHTML('beforeend',' '+icon('right',16));
   go.href=tape.length===4?url('four',{text:tape.join('')}):url('four',{prefix:tape.join('')});
   if(phase>=0&&phase<tape.length)prompt.textContent='第 '+(phase+1)+' 格　读出「'+tape[phase]+'」。已写入 '+phase+' 格。';
   else if(tape.length===4)prompt.textContent=page||step?'四格已满。再点一字可另起一组，或把这四格送入实验。':'点选阵中任意四字，或逐格看一次读写。';
   else prompt.textContent=tape.length?'已写入 '+tape.length+' 格，再选 '+(4-tape.length)+' 字。':'点阵中一个字，开始新一组。';
  }
  function stop(){playing=false;clearInterval(timer);timer=0}
  function choose(i){
   stop();phase=-1;step++;if(tape.length===4){tape=[];selected=[]}
   selected.push(i);tape.push(current[i]);show()
  }
  function pointer(i){
   if(hover===i)return;hover=i;
   for(let b of buttons)b.classList.toggle('reading-now',+b.dataset.slot===i);
   ticker.textContent=i<0?'10 × 10':pad(Math.floor(i/10)+1)+' : '+pad(i%10+1)+'　'+current[i]
  }
  board.onclick=e=>{let b=e.target.closest('button');if(b)choose(+b.dataset.slot)};
  board.onpointerover=e=>{let b=e.target.closest('button');if(b)pointer(+b.dataset.slot)};
  board.onpointerleave=()=>pointer(-1);
  board.onfocusin=e=>{let b=e.target.closest('button');if(!b)return;buttons[kbd].tabIndex=-1;kbd=+b.dataset.slot;b.tabIndex=0;pointer(kbd)};
  board.onfocusout=()=>pointer(-1);
  board.onkeydown=e=>{let map={ArrowLeft:-1,ArrowRight:1,ArrowDown:10,ArrowUp:-10};if(Object.hasOwn(map,e.key)){e.preventDefault();buttons[(kbd+map[e.key]+100)%100].focus()}};
  play.onclick=()=>{
   if(!tape.length)return;
   if(playing){stop();show();return}
   playing=true;if(phase<0||phase>=tape.length)phase=0;show();
   timer=setInterval(()=>{phase++;curBand=(phase+1)%4+.3;if(phase>=tape.length){stop();curBand=2}show()},580)
  };
  $('#m-clear').onclick=()=>{stop();phase=-1;tape=[];selected=[];show()};
  $('#page-banks').onchange=e=>{stop();phase=-1;page=+e.target.value;current=field(page);selected=[];tape=[];kbd=0;hover=-1;step++;rebuild();show();replace(url('home',{bank:page||''}))};
  $('#help-bank').onclick=()=>modal('三色字阵',`<div class="manual">
   <p>一页一百个字位。第一幅从书中选字，第二幅沿用“态、激”的构图，随后十幅依次呈现《字阵》里的原字序。换幅便从空格开始。</p>
   <p>白字是展示的文字。绿色标出读出位置，红框记下已经写入的字。“态与激”一幅中的红字仍保留原图的激活含义。操作须看框与底下的四格。</p>
   <p>${glyph('态')} 读出，${glyph('刻')} 写入。本页用慢速演示，<a class="textlink" href="#clock">四格时钟</a>中每格 250 毫秒。阵上相邻不预设语义联系，字表归属与当次用法可到<a class="textlink" href="#four">四字实验</a>分别查看。</p>
   <p>也可按方向键移位，按回车选字。同一位置允许重复选取。</p><a class="btn" href="#study/readout">读出与写入 ${icon('right')}</a></div>`);
  on(document,'visibilitychange',()=>{if(document.hidden&&playing){stop();show()}});
  teardown(stop);rebuild();show()
 }
 Object.assign(L,{G,code,C,among,split,endLabel,to2050,keys,samples:examples});
 add('home','',home)
})(Lab);
