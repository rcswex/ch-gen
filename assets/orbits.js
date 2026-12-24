/* 与第 14 章、附录 F 共用一条弧线模型。视角只影响正交投影。 */
'use strict';
((L)=>{
 const {B,R,C,G,$,$$,main,popup,h,pad,clamp,among,icon,ib,uniq,norm,han,url,hash,sibling,heading,pill,options,pdf,add,on,onceReady,teardown,get,set,paint,setTitle,markBtn,modal,close,say,copy,file,linkHere,navTo,replace,inline,glyph,keys,split}=L;
 const color={yin:'#5bff82',yang:'#ff625c'},sideName={yin:'阴弧',yang:'阳弧'},directions=['yin','yang'];
 const num=(x,d=3)=>Math.abs(x)<Math.pow(10,-d)*.5?(0).toFixed(d):Number(x).toFixed(d);
 const path=points=>points.map(([x,y],i)=>(i?'L':'M')+num(x,2)+' '+num(y,2)).join(' ');
 const range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
 const svg=(w,h1,content,title)=>`<svg viewBox="0 0 ${w} ${h1}" width="${w}" height="${h1}" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="${h(title)}" role="img">
  <title>${h(title)}</title><rect x="0" y="0" width="${w}" height="${h1}" fill="#050907"/>${content}</svg>`;
 function speech(info){
  let a=info.yin,b=info.yang;
  if(b.s===.75)return '阳弧的【寸】恰在第 90 格。阴弧的同程点落在第 88 格的【爽】和第 96 格的【作】之间，离【爽】只差两格。此处两点第一次同时触及球面。';
  if(b.s===1)return '两路在末端再度触面。阴弧到了【掉】，阳弧到了【炸】。此时离轴距离也都回到零。';
  if(b.s===0)return '阴弧从【勾】起，阳弧从【闷】起。两个点离球心一样远，纵轴的方向相反。';
  let f=t=>t.nearest.map(k=>'【'+k+'】').join('、');
  let q=[a,b].map(t=>sideName[t.arc]+(Math.abs(t.ordinal-Math.round(t.ordinal))<1e-6?'正落在':t.indices.length>1?'同距的两核为':'最近的是')+f(t)).join('，');
  return q+'。'+(a.s<.75?'两点还在球内。任一核与另一路的同程点总能配对，另一边不一定正有一核。':'两点已经从球面回到球内，还在向各自的末位前进。')
 }
 function ball(info,azimuth,elevation,side,showLabels){
  const yaw=azimuth*Math.PI/180,tilt=elevation*Math.PI/180,sa=Math.sin(yaw),ca=Math.cos(yaw),sb=Math.sin(tilt),cb=Math.cos(tilt),R=224;
  function project(x,y,z){
   let xx=x*ca-z*sa,zz=x*sa+z*ca,yy=y*cb-zz*sb;
   return [300+R*xx,265-R*yy,y*sb+zz*cb]
  }
  let eps=info.yang.epsilon,net='',behind='',ahead='',dots='',surface='',labels='';
  const curve=(f,k)=>{
   let a=range(72,t=>project(...f(t*Math.PI*2)));
   for(let front of [false,true]){
    let d='',inPath=false;
    for(let i=1;i<a.length;++i){
     if((a[i][2]+a[i-1][2]>=0)!==front){inPath=false;continue}
     if(!inPath)d+='M'+num(a[i-1][0],1)+' '+num(a[i-1][1],1);
     d+='L'+num(a[i][0],1)+' '+num(a[i][1],1);inPath=true
    }
    if(d)net+=`<path d="${d}" stroke="${front?'#406051':'#213228'}" stroke-width="${k?1.05:.76}" opacity="${k?.91:front?.62:.56}" ${front?'':'stroke-dasharray="2 4"'}/>`
   }
  };
  for(let i=0;i<8;i++){
   let a=i*Math.PI/8;curve(t=>[Math.cos(t)*Math.cos(a),Math.sin(t),Math.cos(t)*Math.sin(a)],!i)
  }
  for(let i=-4;i<=4;i++){
   let a=i*Math.PI/10;curve(t=>[Math.cos(a)*Math.cos(t),Math.sin(a),Math.cos(a)*Math.sin(t)],!i)
  }
  let axes='';
  for(let i=0;i<3;i++){
   let v=[0,0,0];v[i]=1.085;let [x,y]=project(...v),[u,l]=project(...v.map(t=>-t));
   axes+=`<path d="M${num(x,2)} ${num(y,2)}L${num(u,2)} ${num(l,2)}" stroke="#7f9187" stroke-dasharray="4 6" stroke-width=".9"/><text x="${num(x,1)}" y="${num(y+4,1)}" text-anchor="middle" font-family="CMU,serif" font-size="17" fill="#fff">${'xyz'[i]}</text>`
  }
  const coords={};
  for(let key of directions){
   let a=info[key],col=color[key],dot=project(...a.vector);coords[key]=dot;
   let full=range(200,t=>project(...G.arc(key,t,{epsilon:eps}).vector)),part=range(130,t=>project(...G.arc(key,t*a.s,{epsilon:eps}).vector));
   let d=path(full),d1=path(part);
   behind+=`<path d="${d}" stroke="${col}" stroke-opacity=".34" stroke-width="2.5" stroke-dasharray="4 4"/>`;
   ahead+=`<path d="${d1}" stroke="${col}" stroke-opacity=".16" stroke-width="11"/><path d="${d1}" stroke="${col}" stroke-width="${side===key?3.3:2.6}"/>`;
   let cs=G.cores[key];cs.forEach((g,i)=>{
    let s=i/(cs.length-1),c=project(...G.arc(key,s,{epsilon:eps}).vector),k=a.indices.includes(i),n=120*s;
    dots+=`<g data-nucleus="${key}" data-number="${Math.round(n)}" cursor="pointer">
     <title>${sideName[key]} · ${g} · 第 ${Math.round(n)} 格</title>
     <circle cx="${num(c[0],2)}" cy="${num(c[1],2)}" r="${k?5:3.7}" fill="${s<=a.s?col:'#040705'}" stroke="${col}" stroke-width="1.4"/>
     <circle cx="${num(c[0],2)}" cy="${num(c[1],2)}" r="9" fill="transparent"/></g>`
   });
   let [xx,yy]=dot;let ring=`<circle cx="${num(xx,2)}" cy="${num(yy,2)}" r="11" fill="${col}" fill-opacity=".11" stroke="${col}" stroke-width="1.5"/><circle cx="${num(xx,2)}" cy="${num(yy,2)}" r="4.3" fill="#fff"/>`;
   surface+=ring;
   if(showLabels){
    let left=key==='yin'?coords.yin[0]<=300:coords.yin[0]>300;
    let xo=left?44:556,yo=clamp(yy<265?yy-30:yy+30,39,491),dir=left?1:-1;
    let width=a.nearest.join('').length*21+13+(a.nearest.length-1)*19;
    let tx=clamp(xo,width/2+6,594-width/2);
    let v=tx+(left?1:-1)*width/2;
    labels+=`<g pointer-events="none"><path d="M${num(xx,1)} ${num(yy,1)}L${num(xx+dir*-12,1)} ${num(yo,1)}H${num(v,1)}" fill="none" stroke="${col}" stroke-opacity=".62" stroke-dasharray="3 4"/>`;
    let total=a.nearest.reduce((n,g)=>n+g.length*21+12,0)+(a.nearest.length-1)*5;
    let off=clamp(tx-total/2,5,595-total);
    for(let g of a.nearest){
     let w=g.length*21+12;
     labels+=`<rect x="${off}" y="${yo-17}" width="${w}" height="34" fill="#050907" stroke="${col}"/><text fill="${col}" x="${off+w/2}" y="${yo+7}" text-anchor="middle" font-family="Song,Source Han Serif CN,SimSun,serif" font-size="21" font-weight="700">${g}</text>`;off+=w+5
    }labels+='</g>'
   }
  }
  let line=`<path d="${path([coords.yin,coords.yang])}" stroke="#e9fff0" stroke-width=".85" stroke-dasharray="3 5" opacity=".7"/><circle cx="300" cy="265" r="3.4" fill="#fff"/>`;
  return svg(600,530,`<defs><radialGradient id="sphereTone" cx=".46" cy=".42" r=".67"><stop stop-color="#102018" offset="0"/><stop stop-color="#060b08" offset=".74"/><stop stop-color="#112119" offset="1"/></radialGradient></defs><circle cx="300" cy="265" r="224" fill="url(#sphereTone)" stroke="#4a6459" stroke-width="1.2"/>${net}${axes}${behind}${line}${ahead}${dots}<g pointer-events="none">${surface}</g>${labels}`,'阴阳双弧的正交投影，进程 '+num(info.yang.s))
 }
 function scales(info){
  let content='',labels='',s=info.yang.s,u=50+s*1100;
  const x=t=>50+t*1100;
  const y=(t,k)=>147+(k==='yin'?-1:1)*(48+52*Math.sin(Math.PI*t));
  content=`<path d="M50 147H1150" stroke="#547461"/>`;
  for(let i=0;i<=120;i++){
   const t=x(i/120),big=i%15===0||i%8===0,b=i%10===0;
   content+=`<path d="M${t} ${147-(big?8:3)}v${big?16:6}" stroke="${big?'#9db2a3':'#506356'}"/>
   ${b?`<text x="${t}" y="175" text-anchor="middle" font-size="13" font-family="Code,monospace" fill="#86958c">${i}</text>`:''}`
  }
  for(let key of directions){
   let col=color[key],a=info[key],cs=G.cores[key],sign=key==='yin'?-1:1;
   content+=`<path d="${path(range(120,v=>[x(v),y(v,key)]))}" stroke="${col}" stroke-width="1.8" stroke-opacity=".6"/><path d="${path(range(120,v=>[x(v*s),y(v*s,key)]))}" stroke="${col}" stroke-width="2.4"/>`;
   cs.forEach((t,i)=>{
    let m=i/(cs.length-1),xx=x(m),yy=y(m,key),on=a.indices.includes(i),w=t.length*22+12;
    content+=`<path d="M${xx} ${yy}V${sign<0?137:157}" stroke="${col}" opacity=".21" stroke-dasharray="2 5"/>`;
    labels+=`<g role="button" tabindex="0" data-nucleus="${key}" data-number="${Math.round(m*120)}" cursor="pointer" aria-label="${h(t)}，第 ${Math.round(m*120)} 格">
     <title>${sideName[key]} · ${t} · 第 ${Math.round(m*120)} 格</title>
     <rect x="${xx-w/2}" y="${yy-18}" width="${w}" height="36" stroke="${col}" fill="${on?col:'#050907'}"/>
     <text x="${xx}" y="${yy+8}" text-anchor="middle" font-size="22" font-family="Song,Source Han Serif CN,SimSun,serif" font-weight="700" fill="${on?'#040705':col}">${t}</text>
     <text x="${xx}" y="${yy+sign*32+4}" text-anchor="middle" font-size="13" font-family="Code,monospace" fill="${on?'#fff':'#9fb0a4'}">${Math.round(m*120)}</text>
    </g>`
   })
  }
  content+=`<path d="M${u} ${y(s,'yin')}V${y(s,'yang')}" stroke="white" stroke-width="1.35"/><circle cx="${u}" cy="147" r="5" fill="#fff"/>`;
  return svg(1200,293,content+labels,'把两条弧的进程都分成一百二十格')
 }

 function arcPage({p}){
  let pos=p.has('s')?among(clamp(p.get('s'),0,1)*120,0,120):90,side=directions.includes(p.get('side'))?p.get('side'):'yang',
   eps=+p.get('eps')===.11?.11:.10,yaw=p.has('yaw')?among(p.get('yaw'),-180,179):23,tilt=p.has('tilt')?among(p.get('tilt'),-70,70):17;
  let showLabels=true,info,drag,anim=0,raf=0,t0=0,playing=false,pointText='';
  paint(`<section class="wrap subpage blacklab arc-page">
   ${heading('生成实验　03','感觉双弧','',`<div class="actions tight"><a class="textlink" href="#read/ch14s5">第 14 章　弧位、方向与振幅 ${icon('diag',14)}</a>${ib('share','复制双弧位置','id="orbit-copy"')}${ib('save','导出图和坐标','id="orbit-down"')}</div>`)}
    <div class="arc-machine">
     <div class="projection">
      <div class="row chart-title"><span><i class="yin-swatch"></i> 阴弧　16 核</span><span><i class="yang-swatch"></i> 阳弧　9 核</span><span class="micro">s = <output id="current-s"></output></span></div>
      <div class="closed-ball" tabindex="0" role="group" aria-label="双弧投影。拖动或按方向键旋转，点小圆点选核"></div>
      <div class="row orbit-tool"><span>拖动旋转　·　点圆点选核</span><div class="actions tight">${ib('left','向左转','data-turn="-12"',17)}${ib('right','向右转','data-turn="12"',17)}${ib('up','向上转','data-tilt="10"',17)}${ib('down','向下转','data-tilt="-10"',17)}${ib('reset','恢复投影','id="orbit-reset"',16)}</div></div>
     </div>
     <aside class="arc-scope">
      <div class="row arc-focal"><div class="over">共同进程</div><label><input type="checkbox" id="arc-labels" checked> 标最近核</label></div>
      <div class="arc-fig"><output id="division"></output><span> / 120 格</span><button id="play-orbit" class="btn small">${icon('play',16)} 走一遍</button></div>
      <div class="row slide-arc">${ib('minus','后退一格','data-shift-s="-1"')}<input type="range" min="0" max="120" step="1" value="${pos}" id="progress-arc" aria-label="共同进程">${ib('plus','前进一格','data-shift-s="1"')}</div>
      <div class="orbit-preset">${[[0,'起点'],[84,'0.70'],[88,'爽'],[90,'首次触面'],[96,'作'],[120,'终点']].map(([x,t])=>`<button data-dist="${x}">${t}</button>`).join('')}</div>
      <div id="which-glyph"></div><p id="arc-summary"></p>
      <div class="radius-value row"><span>起点距球心 <i>ε</i></span><div class="tabs">${[.10,.11].map(x=>`<button data-eps="${x}" class="tab">${num(x,2)}</button>`).join('')}</div></div>
      <div id="vectors"></div>
      <p class="side-note">进程只定位置。一点到球心的距离、到纵轴的距离、一次活动的强弱分开考察。</p>
     </aside>
    </div>
    <div class="arc-track">
     <div class="row"><h2>等分进程，逐核配对</h2><div class="actions tight">${ib('back','前一核','data-snap="-1"')}<select id="snap-way" aria-label="沿哪条弧逐核移动"><option value="yin">沿阴弧</option><option value="yang">沿阳弧</option></select>${ib('next','后一核','data-snap="1"')}</div></div>
     <div class="scale-drag" tabindex="0" aria-label="两列弧核，窄屏可左右滚动"><div id="pair-map"></div></div>
     <p class="side-note">白线连同程点，实底字为该处最近核。横向读 120 格，竖向只为分开两列。阴弧每两核之间相隔 8 格，阳弧相隔 15 格。两列的核只在首尾精确对齐。</p>
    </div>
    <div class="arc-sampler"><div><div class="over">核与成员</div><h2>沿一条弧取字</h2><p>选下方任一核，查看同域成员。第一行是核序，一次具体的表达可以走得更长，也可以跳过中间的核。</p></div><div id="nearby"></div></div>
    <div class="framework"><h2>怎样构成这两条线</h2><div><p>横轴 <i>x</i> 从收摄指向展放，纵轴 <i>y</i> 从吸纳指向外释，深轴 <i>z</i> 从内里可觉指向外部可辨。转动的是视点，表中三项坐标仍以这三条轴为准。</p>
     <p>选第 84 格与第 90 格，比较“离轴”和“距心”。到第 90 格，两点才第一次到达球面。把起点距离从 0.10 改为 0.11，阳弧该处的高度会从 0.550 变成 0.555。首次触面的进程不变。</p>
     <p>这是一种满足给定约束的几何构拟。触面的位置由构造给出，无法独自证明某次感觉在哪一刻达到最强。<a href="#read/apF" class="textlink">到附录 F 复算 ${icon('diag',14)}</a>　<a href="#study/stage?view=moon" class="textlink">读《月下》的两弧 ${icon('right',14)}</a></p></div></div>
   </section>`);
  let proj=$('.closed-ball'),graph=$('#pair-map'),rangebar=$('#progress-arc'),snap=$('#snap-way'),play=$('#play-orbit');
  function anchor(){return url('arc',{side,s:pos===90?'':String(pos/120),eps:eps===.11?'.11':'',yaw:yaw===23?'':yaw,tilt:tilt===17?'':tilt})}
  function picture(){
   proj.innerHTML=ball(info,yaw,tilt,side,showLabels);
   if(!drag&&!playing)replace(anchor())
  }
  function draw(recenter=true){
   let t=pos/120;
   info={yin:G.arc('yin',t,{epsilon:eps}),yang:G.arc('yang',t,{epsilon:eps})};
   rangebar.value=pos;$('#current-s').textContent=num(t);$('#division').textContent=pad(pos,3);snap.value=side;
   picture();graph.innerHTML=scales(info);
   let focus=graph.parentElement;
   if((recenter||playing)&&focus.scrollWidth>focus.clientWidth){
    let a=(50+1100*t)/1200*focus.scrollWidth;focus.scrollLeft=Math.max(0,a-focus.clientWidth/2)
   }
   $$('[data-dist]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dist===pos));
   $$('[data-eps]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.eps===eps));
   $$('[data-shift-s]').forEach(b=>b.disabled=+b.dataset.shiftS<0?pos<=0:pos>=120);
   $$('[data-snap]').forEach(b=>b.disabled=+b.dataset.snap<0?pos<=0:pos>=120);
   $('#which-glyph').innerHTML=directions.map(k=>{
    let z=info[k],names=z.nearest,cc=G.cores[k];return `<div class="arc-near ${k}"><span>${sideName[k]}</span>${names.map(n=>{
     let j=cc.indexOf(n),v=Math.round(j/(cc.length-1)*120);
     return `<button data-nucleus="${k}" data-number="${v}" aria-label="转到${h(n)}">${glyph(n,false)}<small>${v===pos?'同程':(v-pos>0?'+':'')+(v-pos)+' 格'}</small></button>`
    }).join('')}</div>`
   }).join('');
   $('#arc-summary').innerHTML=inline(speech(info));
   $('#vectors').innerHTML=`<table><thead><tr><th>弧线</th><th><i>x</i></th><th><i>y</i></th><th><i>z</i></th><th>离轴</th><th>距心</th></tr></thead>
    <tbody>${directions.map(k=>`<tr><th class="${k}">${sideName[k]}</th>${['x','y','z','r','radius'].map(n=>`<td>${num(info[k][n])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
   let key=side+info[side].nearest.join('');if(key!==pointText){
    pointText=key;
    $('#nearby').innerHTML=`<div class="row"><strong class="${side}">${sideName[side]}　${side==='yin'?'16 核':'9 核'}</strong><a href="${h(url('four',{domain:'sense',arc:side,include:info[side].nearest[0]}))}" class="textlink">带入四字实验 ${icon('diag',15)}</a></div>
    <div class="arc-buttons">${G.cores[side].map((n,i)=>`<button data-nucleus="${side}" data-number="${Math.round(120*i/(G.cores[side].length-1))}" aria-pressed="${info[side].nearest.includes(n)}">${h(n)}</button>`).join('')}</div>
    ${info[side].nearest.map(n=>`<div class="row-members"><b>${h(n)}域</b><div>${G.inventory.filter(x=>x.group===n&&x.arc===sideName[side]).map(x=>`<a href="${h(url('units',{q:x.head}))}" title="${h(x.pinyin)}">${h(x.head)}</a>`).join('')}</div></div>`).join('')}`
   }
  }
  function halt(){
   if(anim)cancelAnimationFrame(anim);anim=0;playing=false;play.innerHTML=icon('play',15)+' 走一遍';replace(anchor())
  }
  function playOnce(){
   if(playing){halt();return}
   if(pos===120)pos=0;
   playing=true;t0=performance.now()-pos*90;play.innerHTML=icon('pause',15)+' 暂停';
   function advance(t){
    if(!playing)return;
    let next=among((t-t0)/90,0,120);if(next!==pos){pos=next;draw()}
    if(next>=120)halt();else anim=requestAnimationFrame(advance)
   }
   anim=requestAnimationFrame(advance)
  }
  function rotate(c,d){
   yaw=Math.round((c+180+7200)%360-180);tilt=among(d,-70,70);if(!raf)raf=requestAnimationFrame(()=>{raf=0;picture()})
  }
  function jump(n,k=side,center=true){if(playing)halt();pos=among(n,0,120);side=k;draw(center)}
  function exportBox(){
   halt();modal('导出双弧',`<div class="manual"><p>矢量图按此时的视角、进程和起点间隙保存。坐标表包括两路从第 0 格到第 120 格的全部取值。数值属于书中模型。</p><div class="actions"><button class="btn" id="plot-svg">球面投影 SVG</button><button class="btn" id="lines-svg">配对图 SVG</button><button class="btn fill" id="orbit-data">坐标 CSV</button></div></div>`);
   const save=(el,n)=>file(n+' · 第'+pos+'格.svg','<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString($('svg',el)),'image/svg+xml');
   $('#plot-svg').onclick=()=>save(proj,'双弧投影');$('#lines-svg').onclick=()=>save(graph,'双弧配对');
   $('#orbit-data').onclick=()=>{
    let rows=['弧,格,进程,起点距心,x,y,z,离轴,距心,触面,最近核'];
    for(let k of directions)for(let i=0;i<=120;i++){let z=G.arc(k,i/120,{epsilon:eps});rows.push([sideName[k],i,num(z.s,9),num(eps,2),...['x','y','z','r','radius'].map(j=>num(z[j],9)),z.touch?'是':'否',z.nearest.join('、')].join(','))}
    file('双弧坐标 · '+num(eps,2)+'.csv','\uFEFF'+rows.join('\r\n'),'text/csv;charset=utf-8')
   }
  }
  function pick(b){jump(+b.dataset.number,b.dataset.nucleus,!graph.contains(b))}
  on(main,'click',e=>{
   let b=e.target.closest('[data-nucleus],button');if(!b)return;
   let a=b.dataset;
   if(a.nucleus&&!proj.contains(b)){pick(b);return}
   if(a.dist!==undefined)jump(+a.dist);
   if(a.eps){eps=+a.eps;jump(pos)}
   if(a.shiftS)jump(pos+ +a.shiftS);
   if(a.snap){let dir=+a.snap,g=side==='yin'?8:15;jump((dir>0?Math.floor(pos/g)+1:Math.ceil(pos/g)-1)*g)}
   if(a.turn||a.tilt)rotate(yaw+Number(a.turn||0),tilt+Number(a.tilt||0));
   if(b.id==='orbit-reset')rotate(23,17)
  });
  $('#arc-labels').onchange=e=>{showLabels=e.target.checked;picture()};$('#orbit-copy').onclick=()=>{halt();linkHere(anchor())};
  $('#orbit-down').onclick=exportBox;play.onclick=playOnce;rangebar.oninput=e=>jump(+e.target.value);snap.onchange=e=>jump(pos,e.target.value);
  graph.onkeydown=e=>{let b=e.target.closest('[data-nucleus]');if(b&&[' ','Enter'].includes(e.key)){e.preventDefault();pick(b);$('[data-nucleus="'+side+'"][data-number="'+pos+'"]',graph)?.focus({preventScroll:true})}};
  proj.onkeydown=e=>{let w={ArrowUp:[0,6],ArrowDown:[0,-6],ArrowLeft:[-8,0],ArrowRight:[8,0]}[e.key];if(w){e.preventDefault();rotate(yaw+w[0],tilt+w[1])}};
  proj.onpointerdown=e=>{
   if(e.button!==0||drag)return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,tilt,b:e.target.closest('[data-nucleus]'),move:false};proj.setPointerCapture(e.pointerId)
  };
  proj.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>4)drag.move=true;
   if(drag.move)rotate(drag.yaw+dx*.54,drag.tilt+dy*.45)
  };
  proj.onpointerup=e=>{if(drag?.id!==e.pointerId)return;let v=drag;drag=null;if(!v.move&&v.b)pick(v.b);else replace(anchor())};
  proj.onpointercancel=()=>{drag=null};proj.onlostpointercapture=()=>{drag=null};
  on(document,'visibilitychange',()=>{if(document.hidden&&playing)halt()});
  teardown(()=>{playing=false;cancelAnimationFrame(anim);cancelAnimationFrame(raf)});
  draw()
 }
 add('arc','感觉双弧',arcPage)
})(Lab);
