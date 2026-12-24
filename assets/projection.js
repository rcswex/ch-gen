/* The room, the report and the film have different evidential status. */
'use strict';
((L)=>{
 const {B,h,$,$$,clamp,url,add,teardown,paint,replace,setTitle,icon,linkHere,pad,say}=L;
 const {materials,frames}=window.ProjectionData, folder='assets/cinema/';
 const link=(u,t)=>`<a href="${h(u)}" target="_blank" rel="noopener noreferrer">${h(t)} ${icon('diag',14)}</a>`;
 const sources=[
   ['B 站 · 有声版','https://www.bilibili.com/video/BV1DDCXzcER2/?p=1','https://player.bilibili.com/player.html?aid=117783354477680&bvid=BV1DDCXzcER2&cid=44441143934&p=1&autoplay=0&danmaku=0&high_quality=1'],
   ['YouTube','https://www.youtube.com/watch?v=dw9ESs1VWoU','https://www.youtube-nocookie.com/embed/dw9ESs1VWoU?rel=0&playsinline=1'],
   ['B 站 · 纯配乐','https://www.bilibili.com/video/BV1DDCXzcER2/?p=2','https://player.bilibili.com/player.html?aid=117783354477680&bvid=BV1DDCXzcER2&cid=44441208302&p=2&autoplay=0&danmaku=0&high_quality=1']
 ];
 const routes=[['nights/bed','卧室'],['nights/rain','玄关'],['texture','纹理'],['film','原片'],['nights/cube','引章']];
 function shell(tag,title,body){
  setTitle(title+' · 布普雷两夜');
  paint(`<div class="wrap night-wrap">
   <nav class="nl-nav" aria-label="布普雷两夜"><div><a href="#read/frontpreface" title="读前言">布普雷两夜 ${icon('diag',16)}</a><small>BEAUPRÉ　/　2025.06</small></div>
    <div>${routes.map(([p,v])=>`<a href="#${p}" ${p===tag?'aria-current="page"':''}>${v}</a>`).join('')}</div>
   </nav>${body}</div>`)
 }
 function provenance(key){
  const [name,owner,src,notice]=materials[key];
  return `${link(src,owner)}<span>${key.startsWith('r')?'房源照片 · 拍摄时间与两夜有别':h(notice)}</span>`
 }
 const images=new Map;
 function load(key){
  if(!Object.hasOwn(materials,key))return Promise.reject(new Error('picture'));
  if(images.has(key))return images.get(key);
  let wait=new Promise((resolve,reject)=>{
   let s=document.createElement('script'),prop='LocalPicture_'+key;
   function setup(){
    let im=new Image;
    im.onload=()=>resolve(im);im.onerror=reject;im.src=window[prop];s.remove()
   }
   if(window[prop])return setup();
   s.onload=setup;s.onerror=()=>{s.remove();images.delete(key);reject(new Error(key))};
   s.src=folder+key+'.js';document.head.append(s)
  });
  images.set(key,wait);
  if(images.size>4)images.delete(images.keys().next().value);
  return wait
 }
 function number(p,k,def,lo,hi){return !p.has(k)||!p.get(k).trim()||!Number.isFinite(+p.get(k))?def:clamp(+p.get(k),lo,hi)}
 function random(n){n|=0;return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}}
 const glyphs=Array.from(new Set('风声月山水木火土石草光影林田叶空云星雨回看到远近分合离圆落过声清日白来心想字形问在一入中川向开见田方人目门走深然读出写生变时刻灯明云上夜纹层意识忆梦游漾迷醒虚实红绿行之于是为由其同天墙动流未下相内外有无自止听见天地文只从又来望如仍还暮雪原小今观而生出手觉句新昔都你我与两窗意是行当入向及知万点边横竖言纸印此应久随尽明光见山声成体总此窗日发为道和重去归暂亦已方来画空念比以得地响更几那浮转有过万行晚生旧同高长语看时本来意识给谁里于个的然何事时正上下之间'));
 function canvas(width,height,read=false){let c=document.createElement('canvas');c.width=width;c.height=height;return c.getContext('2d',{willReadFrequently:read})}
 function atlas(family='Song',px=56){
  let n=16,rows=Math.ceil(glyphs.length/n),a=canvas(px*n,px*rows);
  a.font='600 '+Math.round(px*.83)+'px '+family+', serif';a.textAlign='center';a.textBaseline='middle';a.fillStyle='white';
  glyphs.forEach((z,i)=>a.fillText(z,(i%n+.5)*px,(Math.floor(i/n)+.53)*px));
  return function(ctx,idx,x,y,w,h=w){
   idx=Math.abs(Math.floor(idx))%glyphs.length;
   ctx.drawImage(a.canvas,(idx%n)*px,Math.floor(idx/n)*px,px,px,x-w/2,y-h/2,w,h)
  }
 }
 function plateHTML(caption,keys,before){
  let [label,desc]=caption.split('　'),plan=keys[0]==='plan';
  if(keys[0]==='vision')return L.projection.sightPlate(label,desc,before);
  let urlOf={doorway:'#nights/bed?look=door',wall:'#nights/rain',grains:'#texture'};
  if(urlOf[keys[0]])return `<figure class="still-block"${before}><div class="still-board reprints"><a href="${urlOf[keys[0]]}"><img src="${folder+keys[0]}.webp" alt="${h(desc)}" loading="lazy"></a></div><figcaption><b>${h(label)}</b>　${h(desc)} <a class="textlink" href="${urlOf[keys[0]]}">看复现 →</a></figcaption></figure>`;
  const guide=keys[0]==='pair'?`<div class="film-invite" aria-label="观看《字阵》与情景复现">
   <div class="invite-head"><a href="#film" class="invite-film">观看《字阵》 ${icon('right',17)}</a><span>${link('https://www.bilibili.com/video/BV1DDCXzcER2/','哔哩哔哩')} · ${link('https://www.youtube.com/watch?v=dw9ESs1VWoU','YouTube')}</span></div>
   <div class="invite-try">试着<a href="#nights/bed?look=lamp">从枕边移到灯下</a>，让<a href="#nights/rain">玄关的字雨</a>停在半空，或是放大<a href="#texture">西瓜皮上的一道纹路</a>。</div>
   <div class="invite-owner">作者个人网站　${link(B.colophon.url,B.colophon.home)}</div>
  </div>`:'';
  return `<figure class="still-block"${before}>${guide}<div class="still-board ${plan?'still-plan':''}">${keys.map(k=>`<a href="${plan?'#nights/bed':'#film?still='+k}" title="${plan?'回到卧室':'看原幅画面'}"><img src="${folder+(k==='pair'?'pair-close':k)}.webp" alt="${h(plan?'布普雷住处示意图':frames[k][1])}" loading="lazy"></a>`).join('')}</div><figcaption><b>${h(label)}</b> ${plan?'':'<time>'+keys.map(k=>frames[k][0]).join('　/　')+'</time>'}　${h(desc)}</figcaption></figure>`
 }
 function nightPortal(){
  return `<section class="nl-portal"><a class="portal-img" href="#nights"><img src="${folder}signal.webp" loading="lazy" alt="《字阵》中的卧室"><span>布普雷两夜</span></a>
  <div><div class="over">陈文戈　/　2025 年 6 月</div><h2>瓷砖里也有字。</h2><p>从一间卧室、一面黑木墙，到一张人人能核对的线图。哪一刻起，眼前多了一项分辨？</p>
  <div class="nl-portal-links"><a href="#nights">情景复现 ${icon('right',16)}</a><a href="#texture">纹理里的字 ${icon('right',16)}</a><a href="#film">看《字阵》 ${icon('right',16)}</a></div></div></section>`
 }
 function movie({p}){
  let key=Object.hasOwn(frames,p.get('still'))?p.get('still'):'rind';
  let sorted=Object.keys(frames).sort((a,b)=>frames[a][2]-frames[b][2]);
  const onFile=location.protocol==='file:';
  const choices=sources.map(([title,href],i)=>{
    if(onFile&&i===1)return `<a class="btn" data-view-original href="${h(href)}" target="_blank" rel="noopener noreferrer">YouTube · 原站 ${icon('diag',16)}</a>`;
    return `<button class="btn" data-show="${i}" aria-pressed="false">${title} ${icon('right',16)}</button>`
  }).join('');
  let active=-1;
  shell('film','字阵',`<div class="nl-work nl-movie">
    <div class="nl-view"><div id="screen" aria-label="字阵放映窗口"></div>
     <div id="cine-caption"></div>
     <div class="film-strip">${sorted.map(k=>`<button aria-label="${frames[k][0]+' '+h(frames[k][1])}" data-still="${k}"><img src="${folder+k}.webp" alt=""><time>${frames[k][0].slice(0,5)}</time></button>`).join('')}</div>
    </div>
    <div class="nl-aside"><div class="over">作者影片　/　05:00</div>
    <h1>字阵</h1><p class="nl-sub">世界的底层代码</p>
    <p>这两夜的事，是我亲身经历的。后来制作影片《字阵》时，我把它们写成了一场梦。片中每一格都能停下来，亲历的两夜却无从逐格回放。</p>
    <div class="player-options">${choices}</div>
    <p class="nl-micro">${onFile?'本地文件可在这里看 B 站。YouTube 在原站打开。用“本机放映”进入，两个平台均可在这里观看。':'选定平台后才连接外站。若播放受限，可到原站观看。'}</p>
    <div class="nl-links">${link(sources[0][1],'哔哩哔哩原站')}${onFile?'':link(sources[1][1],'YouTube 原站')}</div>
    </div>
   </div><div class="nl-context"><div><b>原片截图</b><p>下方各帧依时间排列。点选任一帧可退回本地画面。前言中的绿“态”与红“专”取自 00:12.50 的局部，这里可以看整幅。</p></div><div><b>同一块瓷砖</b><p>影片把字排齐了。我记得的字在纹理里，往往一显便是一片。</p><a class="textlink" href="#texture?item=tile">换到浴室里看 ${icon('right',14)}</a></div></div>`);
  const screen=$('#screen'),cap=$('#cine-caption');
  function select(index){
   active=index;
   if(index<0){
    let [clock,caption]=frames[key];
    screen.innerHTML=`<img src="${folder+key}.webp" alt="${h(caption)}">`;
    cap.innerHTML=`<time>${clock}</time><span>${h(caption)}</span><button class="nl-plain" id="go-next">下一帧 →</button>`;
    $('#go-next').onclick=()=>show(sorted[(sorted.indexOf(key)+1)%sorted.length]);
   }else{
    let [name,href,src]=sources[index],player=document.createElement('iframe');
    player.title='《字阵》'+name;
    player.referrerPolicy='strict-origin-when-cross-origin';
    player.allow='encrypted-media; picture-in-picture; fullscreen; web-share';
    player.src=src;screen.replaceChildren(player);
    cap.innerHTML=`<button class="nl-plain" id="go-still">← 返回截图</button>${link(href,'在原站观看')}`;
    $('#go-still').onclick=()=>select(-1)
   }
   $$('[data-still]').forEach(x=>x.setAttribute('aria-pressed',String(active<0&&key===x.dataset.still)));
   $$('[data-show]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.show===active)))
  }
  function show(k){key=k;replace(url('film',{still:k}));select(-1)}
  $$('[data-still]').forEach(x=>x.onclick=()=>show(x.dataset.still));
  $$('[data-show]').forEach(x=>x.onclick=()=>select(+x.dataset.show));
  teardown(()=>screen.replaceChildren());select(-1)
 }
 function cube(){
  let ref=B.fig.ch00f1;
  if(!ref){return shell('nights/cube','识','<a href="#book">读引章</a>')}
  const examples=['AAAAAABBBBUU','AAABBAAABBUU'],rows=examples.map(t=>[...t]);
  const words={A:'俯视',B:'仰视',U:'未定或平面'};
  shell('nights/cube','识',`<section class="nl-work nl-cube">
   <div class="nl-view"><div id="plain-cube" role="img" aria-label="${h(ref[1])}">${ref[3]}</div>
   <p class="nl-under">纸上的十二条棱始终没有动。刚才在前面的那个面，现在还在前面吗？</p></div>
   <div class="nl-aside"><div class="over">引章　此刻之识　/　引.1</div><h1>哪一面在前？</h1>
    <p>看图时，左下的正方形可能在前，右上的也可能在前。有时眼前只有线条。换一种看法，需要改动图上的哪一笔？</p>
    <button class="btn" id="hint-cube" aria-pressed="false">对照两种看法</button>
    <a class="textlink" href="#read/ch00">从引章读起 ${icon('right',16)}</a>
   </div>
  </section>
  <div class="nl-context nl-tally"><div><h2>占时相同，经过可以不同。</h2><p>书中自拟的两段记录，每格一秒。点一格可改成下一种报告。两次俯视的时长加在一起，能告诉我们视向变了几次吗？</p>
   <p class="nl-micro">A　俯视　 /　B　仰视　 /　U　未定或平面<br>只数相邻的 AB 和 BA。中间隔了 U 就不计。</p>
   <a href="#read/ch00s2" class="textlink">对读书中的公式与程序 ${icon('right',15)}</a></div>
   <div><div id="tally-rows">${rows.map((seq,j)=>`<p>${'甲乙'[j]}<output aria-live="polite"></output></p><div class="trace-strip">${seq.map((x,k)=>`<button data-row="${j}" data-cell="${k}"></button>`).join('')}</div>`).join('')}</div>
   <div class="trace-tools"><button class="btn small" id="swap-traces">对调乙行第 3、4 格</button><button class="btn small" id="restore-traces">复原两组记录</button></div>
   <div id="trace-boundaries" role="status" aria-live="polite"></div>
   <a class="textlink" href="#read/postscripts1">回到书末的手算例 ${icon('right',15)}</a></div></div>`);
  $('#hint-cube').onclick=e=>{
   let hint=e.currentTarget.getAttribute('aria-pressed')!=='true',obj=B.fig[hint?'ch00f2':'ch00f1'];
   e.currentTarget.setAttribute('aria-pressed',String(hint));e.currentTarget.textContent=hint?'回到十二条线':'对照两种看法';
   $('#plain-cube').setAttribute('aria-label',obj[1]);$('#plain-cube').innerHTML=obj[3]
  };
  function render(){
   const cuts=[];
   $$('#tally-rows output').forEach((el,j)=>{
    let a=rows[j],n=a.filter(x=>x==='A').length;
    const at=a.flatMap((x,i)=>i&&['AB','BA'].includes(a[i-1]+x)?[i]:[]);
    cuts.push(at);
    el.textContent=`俯视 ${n} / 12 秒 · 直接转换 ${at.length} 次`
   });
   $$('[data-row][data-cell]').forEach(x=>{
    let j=+x.dataset.row,k=+x.dataset.cell,v=rows[j][k];x.textContent=v;x.dataset.key=v;
    const boundary=cuts[j].includes(k+1);
    x.classList.toggle('trace-mark',boundary);
    x.setAttribute('aria-label','甲乙'[j]+'第'+(k+1)+'秒，'+words[v]+(boundary?'，此格后直接转换':'')+'，按下更换')
   })
   $('#trace-boundaries').textContent=cuts.map((at,i)=>'甲乙'[i]+'行'+(at.length?'在第 '+at.join('、')+' 格后转换。':'没有直接转换。')).join(' ')
  }
  $$('[data-row][data-cell]').forEach(x=>x.onclick=()=>{let seq=rows[+x.dataset.row],k=+x.dataset.cell;seq[k]={A:'B',B:'U',U:'A'}[seq[k]];render()});
  $('#swap-traces').onclick=()=>{
   const t=rows[1];[t[2],t[3]]=[t[3],t[2]];render()
  };
  $('#restore-traces').onclick=()=>{examples.forEach((v,j)=>rows[j]=[...v]);render()};render()
 }
 const share=()=>`<div class="nl-share"><button class="nl-plain" id="copy-scene">复制当前画面链接</button><button class="nl-plain" id="reset-scene">还原</button></div>`;
 const scale=(id,label,min,max,current,step=1)=>`<label class="nl-scale"><span>${h(label)}<output for="${id}"></output></span><input aria-label="${h(label)}" type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${current}"></label>`;
 function hold(btn,callback){
  let down=false;
  function update(v){if(v!==down){down=v;btn.setAttribute('aria-pressed',String(v));callback(v)}}
  btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);update(true)};
  btn.onpointercancel=btn.onpointerup=btn.onlostpointercapture=btn.onblur=()=>update(false);
  btn.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();update(true)}};
  btn.onkeyup=()=>update(false);btn.oncontextmenu=e=>e.preventDefault();
  L.on(window,'blur',()=>update(false))
 }
 function action(){
  return `<div class="nl-toolbar"><button id="original" class="nl-plain" aria-pressed="false">按住看原图</button><button id="theater" class="nl-plain" aria-pressed="false">放大画面</button></div>`
 }
 function fullscreen(run){
  const btn=$('#theater'),scene=$('.nl-view');
  function change(v){
   btn.textContent=v?'退出放大':'放大画面';
   btn.setAttribute('aria-pressed',String(v));
   scene.classList.toggle('nl-enlarged',v);document.documentElement.classList.toggle('nl-lock',v);
   if(run)run()
  }
  btn.onclick=()=>change(!scene.classList.contains('nl-enlarged'));
  L.on(window,'keydown',e=>{if(e.key==='Escape'&&scene.classList.contains('nl-enlarged')){change(false);btn.focus()}});
  teardown(()=>document.documentElement.classList.remove('nl-lock'))
 }
 Object.assign(L,{plateHTML,nightPortal,projection:{shell,provenance,load,random,canvas,atlas,glyphs,number,link,share,scale,action,fullscreen,hold}});
 add('film','字阵',movie);
 add('nights','布普雷两夜',ctx=>ctx.args[0]==='cube'?cube():L.nightPlay(ctx))
})(Lab);
