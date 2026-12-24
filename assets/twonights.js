/* Two memories. The controls move the point of view and the playback cursor,
   never synthesize a moment when the author first learned to see the glyph. */
'use strict';
((L)=>{
 const {h,$,$$,clamp,url,teardown,replace,icon,linkHere,say}=L;
 const {shell,load,random,canvas,atlas,glyphs,number,link,share,scale,action,fullscreen,hold,provenance}=L.projection;
 const visit='https://my.mpskin.com/tour/xjjx7564yx?play=1&sr=3.12,.78&ss=48';
 const ac='https://www.kiddecanada.com/en/products/smoke-alarms/i12040ca',photo='https://www.kiddecanada.com/en/products/smoke-alarms/p12040ca';
 const manual='https://canadalite.com/Pdf/Kidde/P1235CA-Manual.pdf#page=15';
 const code='https://www.legisquebec.gouv.qc.ca/fr/document/rc/B-1.1,%20r.%203';
 const chip=(val,txt,sel,k)=>`<button class="nl-choice" data-${k}="${val}" aria-pressed="${sel===val}">${txt}</button>`;
 function output(el,text){el.previousElementSibling.querySelector('output').textContent=text;el.setAttribute('aria-valuetext',text)}
 // The account fixes what is visible. Magnification affects scale only.
 const sightings=window.ProjectionData.sights;
 const titles=sightings.labels;
 const titleFor=k=>titles[sightings.keys.indexOf(k)];
 const looks={
   bed:[titleFor('bed'),'房里全黑。右前上方只有一个绿色的“态”字，看不到圆灯的轮廓。','关了灯。我躺在枕上，往右前上方一望，就看见一个绿色的“态”字。四周全黑，看不出灯的轮廓。'],
   lit:[titleFor('lit'),'房灯开着。从枕上看，报警器上只有一个绿点。','屋里开着灯。我躺在同一个位置看过去，只见一个绿点。放大了看，还是一个点。'],
   lamp:[titleFor('lamp'),'房灯开着。从报警器正下方仰视，整个圆形灯面亮着绿光，中央的“态”字格外亮。','房里的灯还开着。我站在报警器正下方，仰起头，绿灯里的“态”字看得清清楚楚。灯面是平的，正圆，整面都亮着绿光，中间稍亮。“态”字的笔画又比底下的绿光亮得多。'],
   door:['从门口看','按住处格局重建的卧室。窗在右边，床头靠里。','我住在中层。进门向右是窗，躺回床上，门就在右前方。把黑色卷帘放下来，下面只剩一条缝。']
 };
 function drawSight(g,state,x,y,size,power,glyph='态'){
  const r=size/2,full=Math.min(1,Math.max(0,power/100));
  g.save();g.translate(x,y);
  // The point, the lit diffuser and the isolated character are distinct views.
  if(state==='lit'){
   const a=g.createRadialGradient(0,0,0,0,0,r);
   a.addColorStop(0,'#75ff87');a.addColorStop(.5,'#1cee53');
   a.addColorStop(.88,'#0bb73d');a.addColorStop(1,'#09802a');
   g.globalAlpha=.25+.75*full;g.fillStyle=a;
   g.shadowColor='#18ff54b3';g.shadowBlur=r*1.65;
   g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
   g.shadowBlur=0
  }else if(state==='lamp'){
   // Counterlight from the flush LED face spills softly onto the white rim.
   // The diffuser has its own radiance even in unlettered parts of the field.
   const spill=g.createRadialGradient(0,0,r*.96,0,0,r*1.37);
   spill.addColorStop(0,'rgba(40,255,97,.43)');
   spill.addColorStop(.28,'rgba(45,255,105,.19)');
   spill.addColorStop(.63,'rgba(50,254,96,.044)');spill.addColorStop(1,'rgba(50,254,96,0)');
   g.globalAlpha=full;g.fillStyle=spill;g.fillRect(-r*1.4,-r*1.4,r*2.8,r*2.8);
   const face=g.createRadialGradient(0,0,0,0,0,r);
   face.addColorStop(0,'#0acf57');face.addColorStop(.44,'#02c44c');
   face.addColorStop(.78,'#02b945');face.addColorStop(.95,'#01ac44');face.addColorStop(1,'#01973f');
   g.globalAlpha=.13+.87*full;g.fillStyle=face;
   g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill()
  }
  if(state!=='lit'){
   const dark=state==='bed',px=dark?size*.97:size*.65;
   g.textAlign='left';g.textBaseline='alphabetic';
   g.font='400 '+px+'px SimSun,"宋体",Song,serif';
   const m=g.measureText(glyph),tx=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,ty=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
   g.globalAlpha=full;
   if(dark){
    g.fillStyle='#26ff53';g.shadowColor='rgba(0,255,58,.65)';g.shadowBlur=px*.14;
    g.fillText(glyph,tx,ty)
   }else{
    // The brighter strokes are green all the way through. A narrow, softer
    // region of lower luminance separates them from the lit diffuser.
    g.fillStyle='#38ff40';
    g.shadowColor='rgba(0,65,27,.91)';g.shadowBlur=Math.max(1.2,px*.048);
    g.fillText(glyph,tx,ty);
    g.shadowColor='rgba(0,111,38,.67)';g.shadowBlur=Math.max(.8,px*.012);
    g.fillText(glyph,tx,ty)
   }
  }
  g.restore()
 }
 // A close view from below in a lit room. A narrow bevel belongs to the
 // housing. The flush green face stays flat. No hardware text is inferred.
 function daylight(ctx,x,y,H,W,size){
  ctx.save();
  const r=size/2;
  const plastic=ctx.createLinearGradient(0,0,W*.74,H*1.1);
  plastic.addColorStop(0,'#fffefb');plastic.addColorStop(.44,'#eeede6');
  plastic.addColorStop(.86,'#dbd9d0');plastic.addColorStop(1,'#cecdc6');
  ctx.fillStyle=plastic;ctx.fillRect(0,0,W,H);
  const shade=ctx.createRadialGradient(x,y,0,x,y,r*1.2);
  shade.addColorStop(0,'#fff0');shade.addColorStop(.83,'#51554925');shade.addColorStop(.9,'#94958b0e');shade.addColorStop(1,'#fff0');
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  function rim(scale,d1,d2){
   const t=ctx.createLinearGradient(x-r*.64,y-r*.74,x+r*.64,y+r*.74);
   t.addColorStop(0,d1);t.addColorStop(1,d2);
   ctx.beginPath();ctx.arc(x,y,r*scale,0,2*Math.PI);ctx.fillStyle=t;ctx.fill()
  }
  rim(1.069,'#fdfdf9','#e4e3db');rim(1.055,'#a5a69f','#fffffd');
  rim(1.012,'#405449','#adc9af');rim(1,'#042911','#0b4f22');
  ctx.restore()
 }
 // The reader, the printed plate and the interactive view share visual primitives.
 const micro=s=>h(s).replace(' · ','<i aria-hidden="true"> · </i><span class="sight-power">')+'</span>';
 L.projection.sightPlate=(label,desc,before)=>`<figure class="still-block sight-plate"${before}>
  <div class="sight-strip">${sightings.keys.map((key,i)=>`<a href="#nights/bed?look=${key}" aria-label="${h(titles[i])}，${h(looks[key][1])}"><canvas width="${sightings.panel[0]}" height="${sightings.panel[1]}" aria-hidden="true" data-sight-key="${key}"></canvas><span class="sight-label">${micro(titles[i])} ${icon('diag',13)}</span></a>`).join('')}</div>
  <figcaption><b>${h(label)}</b>　<span>${h(desc)}</span></figcaption>
  <div class="sight-info">点图进入卧室，切换视点或灯光。 ${L.pdf(L.B.at.stillvision,'看原书这一页')}</div>
 </figure>`;
 function sightPanel(c,key,room){
  const ctx=c.getContext('2d'),W=c.width,H=c.height;
  const [u,v]=window.ProjectionData.layout.green;
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  let x=W*.5,y=H*.5,size=H*.73;
  if(key==='lit'){
    if(room)ctx.drawImage(room,(room.width-room.height*W/H)/2,0,room.height*W/H,room.height,0,0,W,H);
    size=H*.027;x+=H*(u-.5)*1.6;y=H*v
  }else if(key==='lamp')daylight(ctx,x,y,H,W,size);
  else{x+=H*(u-.5)*1.6;y=H*v;size=H*.267}
  drawSight(ctx,key,x,y,size,100)
 }
 L.projection.sightPrint=async()=>{
  const [room]=await Promise.all([load('bed'),document.fonts.ready]);
  const {keys,panel:[w,h],gutter}=sightings;
  const ctx=canvas(w*keys.length+gutter*(keys.length-1),h),sheet=ctx.canvas;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,sheet.width,h);
  keys.forEach((key,i)=>{const part=canvas(w,h).canvas;sightPanel(part,key,room);ctx.drawImage(part,i*(w+gutter),0)});
  return sheet
 };
 L.projection.mountSights=async root=>{
  const strip=$('.sight-strip',root);if(!strip)return;
  const [room]=await Promise.all([load('bed').catch(()=>null),document.fonts.ready]);if(!root.isConnected)return;
  if(!room){
   strip.innerHTML='<a style="grid-column:1/-1" href="#nights/bed"><img style="width:100%" alt="枕上开灯，正下方开灯仰视，枕上关灯" src="assets/cinema/vision.webp"></a>';
   return
  }
  for(const c of $$('canvas',strip))sightPanel(c,c.dataset.sightKey,room);
  strip.dataset.ready='true'
 };
 function bed({p}){
  const requested=p.get('look');
  let which=Object.hasOwn(looks,requested)?requested:'bed';
  // Preserve old links as closely as possible without letting an arbitrary
  // ink colour override the relationship between viewpoint and light.
  if(which==='bed'&&p.has('night')&&number(p,'night',0,0,145)>=100)which='lit';
  let glow=Math.round(number(p,'glow',100,12,100)),zoom=p.get('zoom')==='1'&&which!=='door',
      active=true,other=false,flash=0,pending=0,late=0;
  shell('nights/bed','卧室',`<div class="nl-work nl-bedroom">
    <div class="nl-view">
     <div class="nl-frame" id="bed-room"><canvas width="1920" height="1200" aria-label="${looks[which][1]}"></canvas>
      <button id="bed-aim" aria-label="放大细看"></button>
      <div class="nl-wait" role="status">正在还原卧室</div>
     </div>
     <div class="nl-under"><span id="bed-detail" role="status"></span>${action()}</div>
     <div class="nl-choices nl-looks" role="group" aria-label="切换光照与视点">${[...sightings.keys,'door'].map(k=>chip(k,looks[k][0],which,'look')).join('')}</div>
    </div>
    <aside class="nl-aside">
     <div class="over">01　/　卧室　·　人工智能辅助复现</div>
     <h1>一眼见“态”</h1>
     <p id="sight-note">${looks[which][2]}</p>
     <div class="nl-tools">
      <div class="bed-state"><button type="button" id="room-light" class="nl-choice">${which==='bed'?'开灯':which==='lit'?'关灯':'回到枕上'}</button><button id="bed-zoom" class="nl-plain" aria-pressed="${zoom}">${zoom?'还原视野':'放大细看'}</button></div>
      ${scale('bed-light','绿光亮度',12,100,glow)}
      <div class="nl-flash-row">
       <button class="nl-plain flash-btn" id="redlight">看一瞬红光</button>
       <a class="nl-lab-link" href="models/index.html#lamp">拆开看原理 ↑</a>
      </div>
      <div class="nl-lamp-test" id="bed-test">
       <div class="nl-lamp-head"><span>模型慢放</span><button type="button" id="bed-live" aria-pressed="false">开始演算</button></div>
       <div class="nl-lamp-row" id="bed-script" hidden>
        <div class="nl-seq"><button id="light-next">读一次</button><button id="light-toggle" aria-pressed="true">换字</button><button id="light-exit">回到所见</button></div>
        <output id="light-line"></output>
        <p><span id="bed-clock"></span>绿字逐格刷新。红路一次返回一个异常包，包未处理完，仍只显它的字头。</p>
       </div>
      </div>
     </div>${share()}
    </aside>
   </div>
   <div class="nl-context"><div class="nl-map"><img src="assets/cinema/plan.webp" alt="入口层方位图，卧室在左下，浴室在右侧，门在床的右前方">
   <p>卧室紧挨浴室。进门看，大窗在右。躺回枕上，窗在左。黑色塑胶卷帘只在下沿留了一条缝。</p>
   <div class="nl-links">${link(visit,'查看房源全景')}<a href="#read/frontpreface">读前言 ${icon('right',14)}</a></div></div>
   <div><h2>从枕上看，从正下方看</h2><p>同样开着灯，躺在枕上看，只有一个绿点。站到报警器正下方仰头看，整个圆面都亮着绿光，中心稍亮。“态”字也是绿的，比灯面还亮，字形很像 Windows 的宋体。关了灯，从枕上望去，四周全黑，只见一个发亮的绿字，连圆灯的轮廓也看不见。</p>
    <p>我借助人工智能，按回忆复现了这三种所见。它们可以并排比较，不能连起来当作一段经过。字的大小和亮度只供比照。绿灯的右下方，红光有时闪一下，我摸不准下一次会在什么时候。片中用红“专”表现这一刻。在本书的实验模型里，红路一次只返回一个控制字。表面上字头始终是“警”，下面接收的信息块却有大小之分。在慢放里看它占了几格。可改采样间隔，再回到枕上看同一组包。</p>
    <div class="nl-links"><a href="#film?still=pair">对照《字阵》原片　00:12.50 ${icon('diag',14)}</a></div>
    <details><summary>报警器的外形依据</summary>
    <p>全景中可见门内顶棚的圆形设备，铭牌无法辨读。绘制时参考加拿大的 ${link(ac,'Kidde i12040CA')} 和 ${link(photo,'P12040CA')}。两款采用的探测技术不同。单凭外壳和指示灯，无法辨出当晚的具体型号。</p>
    <p>${link(manual,'同系列说明书第 15 页')}把绿灯同交流供电、红灯的间歇闪亮同待机状态相联系。${link(code,'魁北克安全法规第 353 条')}所引 CAN/ULC-S531 是产品标准。“态”是我当时所见，设备资料并未记载这样的显示功能。</p></details>
    <p><a href="models/index.html#lamp" style="color:var(--green)">烟雾报警器原理图与试验</a>　分别查看电离室、灯号和书中的两条读出路径。复现按枕上视角校正，灯间距离放大以便分辨。</p>
    <a href="#nights/rain" class="textlink">进玄关看白字雨 ${icon('right',16)}</a>
   </div></div>`);
  const box=$('#bed-room'),c=$('canvas',box),ctx=c.getContext('2d'),W=c.width,H=c.height,button=$('#bed-aim');
  const g=$('#bed-light'),n=$('#room-light'),quick=$('#original'),close=$('#bed-zoom');
  const [u,v]=window.ProjectionData.layout.green;
  let assets=null;
  const readyLook=which==='bed'&&p.get('model')==='1';
  let fixed=p.get('always')==='明';
  let model=readyLook,live=false,change=!fixed&&p.get('change')!=='0',tick=readyLook?1:0,phase=1,handle=0;
  const glyphPath=[...'态态态见光明水山方万亏兮生态'];
  const measured=(p.get('trace')||'25424331252876').match(/^[0-9]{1,64}$/)?.[0]||'25424331252876';
  const raw=Array.from(measured,x=>'0'+x).join('');
  const exam=window.Assembly.concentrationCheck('量表@'+raw);
   const config=window.Assembly.clockConfig(p.get('us'),p.get('blocks')||'');
   const redClock=window.Assembly.displayClock(exam,config);
   $('#bed-clock').textContent='本例每格 '+(config.us/1000)+' 毫秒。';
   const blocks=config.sizes.join('.');
  function rep(){
   const i=(tick-1)%glyphPath.length;
   return !model||tick<1||phase===0?'态':fixed?'明':change?glyphPath[i]:'态';
  }
  function signal(){
   return model&&tick>0&&!!redClock.slots[tick-1]?.visible
  }
  function stop(){
   clearTimeout(handle);live=false;phase=1
  }
  function exit(){
   stop();tick=0;model=false;flash=0;fixed=false
  }
  function progress(){
   if(!active||!live||which!=='bed'||!model)return;
   if(document.hidden){stop();draw();return}
   if(phase===0){
    phase=1;if(tick===redClock.total){live=false;draw();return}draw();
    handle=setTimeout(progress,clamp(config.us*.82,360,1650));
   }else{
    tick=tick%redClock.total+1;phase=0;draw();handle=setTimeout(progress,clamp(config.us*.27,140,550))
   }
  }
  function present(scene){
   const open=scene==='bed',reading=model&&open;
   $('#bed-test').hidden=!open;
   $('#bed-script').hidden=!reading;
   const bt=$('#bed-live');
   bt.setAttribute('aria-pressed',String(live));
   bt.textContent=live?'暂停':(!model||tick===0)?'开始演算':tick===redClock.total?'重放':'继续';
   $('#light-toggle').setAttribute('aria-pressed',String(fixed||change));
   $('#light-toggle').textContent=fixed||change?'保持“态”':'试着换字';
   $('#redlight').hidden=reading;
   $('.nl-lab-link').href='models/index.html#lamp/'+measured+'/'+blocks+'/'+config.us+'/'+(fixed?2:change?1:0)+'/'+Math.max(1,tick);
   if(!reading){box.dataset.packet='';box.dataset.returned='';return}
   const stamp=String(tick).padStart(2,'0')+' / '+String(redClock.total).padStart(2,'0');
   const state=redClock.slots[tick-1];
   box.dataset.packet=state?.packet?.bytes||'';
   box.dataset.returned=state?.returned||'';
   $('#light-line').textContent=stamp+'　'+(phase===0?'发令  态':'读回  '+rep())+(signal()?'　红  警　'+(state.returned?'初显':'续显')+'　'+state.packet.size+' 字 · '+state.step+'/'+state.packet.ticks:'')+(phase&&exam.confirmed.includes(tick)?'　确认声警':'')
  }
  function toggleDemo(){
   if(!active||which!=='bed')return;
   if(live)stop();
   else{model=true;live=true;flash=0;progress()}
   draw();sync()
  }
  $('#bed-live').onclick=toggleDemo;
  $('#light-exit').onclick=()=>{exit();draw();sync()};
  $('#light-next').onclick=()=>{stop();tick=tick%redClock.total+1;draw()};
  $('#light-toggle').onclick=()=>{change=!(change||fixed);fixed=false;draw();sync()};
  L.on(document,'visibilitychange',()=>{if(document.hidden){stop();draw()}});
  function sync(){replace(url('nights/bed',{look:which,glow,zoom:zoom?1:null,model:model?1:null,change:model&&!change?0:null,trace:model?measured:null,blocks:model?blocks:null,us:model?config.us:null,always:model&&fixed?'明':null}))}
  function paint(){
    if(!active||!assets)return;
    const scene=other?(which==='lit'?'bed':'lit'):which;
    const door=scene==='door',lamp=scene==='lamp',dot=scene==='lit';
    const x=zoom||lamp?W*.5:W*u,y=zoom||lamp?H*.5:H*v;
    ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    if(door)ctx.drawImage(assets[1],0,0,W,H);
    else{
      if(dot){
       // A closer look from the pillow keeps the lit ceiling and the very same spot.
       const pic=assets[0],sw=pic.width,sh=pic.height,scale=zoom?(H*.105/17):1;
       if(zoom)ctx.drawImage(pic,sw*(u-.5/scale),sh*(v-.5/scale),sw/scale,sh/scale,0,0,W,H);
       else ctx.drawImage(pic,0,0,W,H)
      }
      const size=lamp?H*(zoom?.84:.56):dot?(zoom?H*.105:17):zoom?H*.37:Math.max(64,Math.min(110,21*W/Math.max(280,c.clientWidth)));
      if(lamp)daylight(ctx,x,y,H,W,size);
      const demo=scene==='bed'&&model;
      drawSight(ctx,scene,x,y,size,glow,demo?rep():'态');
      const isRed=demo?signal():flash>0;
      const layout=window.ProjectionData.layout;
      // Use the two projected centres for the viewing direction. Expand distance
      // for legibility at the same scale as the selected point, disc or glyph.
      const rot=lamp?layout.faceTilt*Math.PI/180:
       Math.atan2(H*(layout.red[1]-v),W*(layout.red[0]-u));
      const spacing=lamp?size*.79:dot?size*1.22:size*1.22;
      const rx=x+spacing*Math.cos(rot),ry=y+spacing*Math.sin(rot);
      box.dataset.pair=[x,y,rx,ry].map(n=>n.toFixed(1)).join(' ');
      box.dataset.red=isRed?(demo?'警':'on'):'off';
      box.dataset.green=demo?rep():scene==='lit'?'point':'态';
      if(isRed){
       ctx.save();
       ctx.fillStyle='#ff3929';ctx.shadowColor='#ff291d';ctx.shadowBlur=Math.max(7,Math.min(35,size*.14));
       if(demo){
        ctx.font='400 '+size*.84+'px SimSun,"宋体",Song,serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';
        const m=ctx.measureText('警');
        ctx.fillText('警',rx+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,ry+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
       }else{
        const r=lamp?.06*size:dot?.29*size:.113*size;
        const rad=ctx.createRadialGradient(rx,ry,0,rx,ry,r);
        rad.addColorStop(0,'#ff9080');rad.addColorStop(.54,'#ff3929');rad.addColorStop(1,'#e5130a');
        ctx.fillStyle=rad;ctx.beginPath();ctx.arc(rx,ry,r,0,2*Math.PI);ctx.fill()
       }
       ctx.restore()
      }
    }
    ctx.restore();
    c.setAttribute('aria-label',looks[scene][1]);box.dataset.sight=door?'door':dot?'point':lamp?'disc':'glyph';
    button.hidden=door||other;button.style.left=(100*x/W)+'%';button.style.top=(100*y/H)+'%';
    const detail=door?'入口 · 陈设示意':dot?'枕上开灯 · 绿点':lamp?'正下方仰视 · 开灯':'枕上关灯 · 绿字';
    $('#bed-detail').textContent=detail+(zoom?' · 特写':'');
    const zoomTitle=zoom?'还原视野':'放大细看';
    button.title=zoomTitle;button.setAttribute('aria-label',zoomTitle);button.style.cursor=c.style.cursor=door?'default':zoom?'zoom-out':'zoom-in';
    close.textContent=zoomTitle;close.setAttribute('aria-pressed',String(zoom));close.disabled=which==='door';
    $('#sight-note').textContent=looks[scene][2];
    quick.textContent=which==='bed'?'按住开灯':which==='lit'?'按住关灯':'按住对照';
    quick.title=which==='lamp'?'按住，回到枕上。房灯保持开启。松开，回到正下方。':quick.textContent;
    quick.hidden=which==='door';n.textContent=which==='bed'?'开灯':which==='lit'?'关灯':'回到枕上';
    $$('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look===scene)));
    output(g,glow+'%');g.disabled=which==='door';$('#redlight').disabled=which==='door';
    present(scene);box.dataset.ready='true'
  }
  function draw(){cancelAnimationFrame(pending);pending=requestAnimationFrame(paint)}
  function light(){
   if(flash||!active)return;
   clearTimeout(late);flash=1;draw();
   late=setTimeout(()=>{flash=0;draw()},260)
  }
  function choose(idx,keep=false){
   exit();which=idx;flash=0;other=false;if(!keep)zoom=false;draw();sync()
  }
  button.onclick=c.onclick=close.onclick=()=>{if(which!=='door'){zoom=!zoom;draw();sync()}};
  $$('[data-look]').forEach(a=>a.onclick=()=>choose(a.dataset.look));
  n.onclick=()=>choose(which==='lit'?'bed':'lit',which==='bed'||which==='lit');
  g.oninput=()=>{glow=+g.value;draw();sync()};
  $('#redlight').onclick=light;
  $('#copy-scene').onclick=()=>{sync();linkHere()};
  $('#reset-scene').onclick=()=>{g.value=glow=100;choose('bed')};
  fullscreen(draw);hold(quick,z=>{other=z;draw()});
  L.on(window,'resize',draw);
  Promise.all([load('bed'),load('door'),document.fonts.ready]).then(imgs=>{
    if(!active)return;
    assets=imgs;$('.nl-wait',box).remove();paint()
  }).catch(()=>{let el=$('.nl-wait',box);if(el)el.textContent='卧室画面未能载入。仍可从下方进入原房源全景。'});
  teardown(()=>{active=false;stop();clearTimeout(late);cancelAnimationFrame(pending)})
 }
 // Centre lines traced between seams of the two walls in the rental photograph.
 // Coordinates refer to a 1096-wide preview. The return wall foreshortens strongly.
 function wall(){
  let corners=[457,464.3,474.9,485.4,495.9,506.5,517,527.5,538,548.5,559,569.5,580,590.5,601,611.5,622,632.4,642.7,653,663.4,673.7,684,694.3,701,
   705.4,709.8,714.5,719.5,724.8,730.4,736.4,743,749.6,756.8,764.4,772.5,781.3,790.7,800.8,811.6,823.2,835.7,849.4,864.4,881.5,901,922.9,947.6,976.2,1009,1046,1089,1136];
  return corners.slice(1).map((e,i)=>{
    let x=(e+corners[i])/2,b=e-corners[i],side=x>701,top=side?150.7-(x-701)*1.452:150;
    let bottom=x<628?533:x<710?487:487+(x-710)*.733;
    let step=(side?9.75+.048*(x-701):9.45);
    return {x,b,step,top,bottom,i}
  })
 }
 function arch(ctx){
   ctx.beginPath();ctx.moveTo(458,150);ctx.lineTo(701,150.5);ctx.lineTo(804.5,0);ctx.lineTo(1096,0);
   ctx.lineTo(1096,729);ctx.lineTo(1029,729);ctx.lineTo(710,486.7);ctx.lineTo(627,486.9);ctx.lineTo(649,533);
   ctx.lineTo(454.7,533);ctx.closePath();
   // Hooks are in front of the projected text.
   for(let [x,y,s] of [[500,274,.28],[576,274,.28],[651,273,.28],[718,258,.3],[754,230,.39],[823,191,.63],[960,100,1.01]]){
    for(let [x0,y0,x1,y1] of [[-6,-30,6,10],[-17,-6,11,26],[-20,25,25,10]]){
     let u=(x1-x0),v=(y1-y0),k=s*1.6/Math.hypot(u,v);
     ctx.moveTo(x+x0*s-v*k,y+y0*s+u*k);ctx.lineTo(x+x1*s-v*k,y+y1*s+u*k);ctx.lineTo(x+x1*s+v*k,y+y1*s-u*k);ctx.lineTo(x+x0*s+v*k,y+y0*s-u*k);ctx.closePath()
    }
   }
   ctx.clip('evenodd')
 }
 function woodPattern(ctx){
  // Independently drawn alternative. Also used for the book so none of the
  // rental provider's photographs are republished in the printed volume.
  const rnd=random(178);
  let base=ctx.createLinearGradient(550,0,970,680);base.addColorStop(0,'#484745');base.addColorStop(1,'#181816');ctx.fillStyle=base;ctx.fillRect(0,0,1096,732);
  for(const {x,b}of wall()){
   ctx.save();ctx.transform(1,0,-.009,1,x+3.32,0);
   let s=ctx.createLinearGradient(-b/2,0,b/2,0),grey=23+rnd()*10;
   for(const [v,t]of [[0,3],[.05,8],[.078,grey+26],[.14,grey+2],[.88,grey],[.966,grey-3],[1,11]])s.addColorStop(v,'rgb('+Math.floor(t)+','+Math.floor(t+1)+','+Math.floor(t+3)+')');
   ctx.fillStyle=s;ctx.fillRect(-b/2-.11,0,b+.22,732);
   for(let h=0;h<b*3;h++){
    let a=(rnd()-.45)*b*.9,y=rnd()*900-200;
    ctx.strokeStyle=rnd()<.5?'#beb4a815':'#100c061f';ctx.lineWidth=.27+rnd()*.56;
    ctx.beginPath();ctx.moveTo(a,y);ctx.bezierCurveTo(a+1,y+47,a-1.3,y+109,a+.9,y+155);ctx.stroke()
   }
   ctx.restore()
  }
  const glow=ctx.createRadialGradient(537,200,2,537,200,315);
  glow.addColorStop(0,'rgba(190,181,169,.17)');glow.addColorStop(1,'rgba(190,181,169,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,1096,732)
 }
 function rainField(ctx,draw,t,bright=1,full=false){
  const rnd=random(625),columns=wall(),step=(a,b)=>{let x=clamp(a/b,0,1);return x*x*(3-2*x)};
  ctx.save();if(!full)arch(ctx);
  for(const {i,x,b,top,bottom,step:s}of columns){
    const ry=rnd(),speed=rnd(),phase=rnd(),sample=Math.floor(rnd()*5000),r0=6+rnd()*12;
    let height=bottom-top,wide=Math.min(b*.98,s*1.2);
    // Each printed strip follows a seam. Only a few heads enlarge at a time.
    const start=.04+ry*2.35, roll=2.2+speed*1.6, end=5.55+phase*2.14;
    const tt=t-start,depth=step(tt,roll)*.44+Math.min(1,Math.max(tt/roll,0))*.56;
    const opacity=step(tt,.48)*step(end+1.07-t,1.37);
    if(opacity<=0&&t>end+2.1)continue;
    const front=top+height*(.08+depth*.78),drift=s*(tt*(4.8+speed*3.6));
    const fallStart=3.65+ry*1.6+phase*1.3;
    const strong=([1,6,11,16,21,26,31,36,41,46,50,53].includes(i));
    let occ=strong?step(t-fallStart,.85):0;
    for(let k=-1;k<Math.ceil(height/s)+1;k++){
     const j=k-Math.floor(drift/s),r=sample+j*29,shimmer=.84+.16*Math.sin(r*.7+t*3);
     let y=top+(k+.4)*s+((drift%s)+s)%s;
     if(y<top+2||y>front||y>=bottom)continue;
     const v=(front-y)/s,tone=.35+.25*(1+Math.sin(j*.42+sample))+Math.max(0,1-v/3)*.65;
     let a=opacity*shimmer*tone*bright*(1-.65*occ)*(.72+.26*Math.cos(v/r0));
     if(a<.015)continue;
     ctx.globalAlpha=clamp(a,0,1);
     const slant=x<700?.0089:.008+(x-700)*.000008;
     draw(ctx,r+(j%11===0?Math.floor(t*2.6):0),x+(365-y)*slant,y,wide,s*1.055)
    }
    if(strong&&occ>0){
     const dt=t-fallStart,wh=Math.max(Math.min(72,s*3.98),29),size=s+(wh-s)*occ;
     const at=top+height*(.52+speed*.106)+height*(.028*dt+.101*dt*dt);
     if(at<bottom+size*.3){
       ctx.globalAlpha=clamp(1.28*bright*step(dt,.36)*step(1.97-dt,.94)*step(bottom-at,wh*.68),0,1);
       draw(ctx,sample+17,x+(365-at)*.009,at,size*(x<700?.95:.87),size)
     }
    }
  }
  ctx.restore()
 }
 function hall({p}){
  let t=number(p,'at',5.63,0,9),speed=number(p,'speed',1,.25,1.75),bright=number(p,'white',92,12,145);
  let sample=p.get('frame')==='detail',replay=p.get('loop')==='1',active=true,running=false,pressed=false,ticket=0,previous=0,img,glyph,wallContext;
  shell('nights/rain','白字雨',`<div class="nl-work">
   <div class="nl-view">
    <div id="entry" class="nl-frame"><canvas width="1920" height="1200" aria-label="黑木墙的每道木格里都有一列白字。小字沿木格下行，大字随后掉落，逐渐隐去。"></canvas><div class="nl-wait" role="status">正在校准木格</div></div>
    <div class="nl-seek"><button id="rain-play" class="nl-plain" aria-label="播放字雨" disabled>播放</button><input type="range" id="rain-time" min="0" max="9" step=".01" value="${t}" aria-label="字雨回放位置"><output id="rain-stamp" for="rain-time"></output></div>
    <div class="nl-under"><div class="nl-cues">${[[0,'木墙'],[2.8,'下滚'],[5.74,'成字'],[6.62,'掉落'],[7.52,'淡去']].map(([v,text])=>`<button class="nl-plain" data-time="${v}">${text}</button>`).join('')}</div>${action()}</div>
    <div class="nl-credit">${provenance('r11')}</div>
   </div>
   <aside class="nl-aside"><div class="over">02　/　玄关　·　人工智能辅助复现</div>
    <h1>白字雨</h1>
    <p>黑木板一条一条竖着排。我看见白字一行行往下滚，每一行都顺着一道木格。继而是一个个大字，掉下来，淡下去。</p>
    <div class="nl-tools"><div class="nl-choices"><button class="nl-choice" data-frame="room">全景</button><button class="nl-choice" data-frame="detail">近看木格</button></div>
    ${scale('rain-speed','下行速度',.25,1.75,speed,.05)}${scale('rain-strength','字的亮度',12,145,bright)}
    <label class="nl-loop"><input type="checkbox" id="rain-loop" ${replay?'checked':''}>循环播放</label></div>
    ${share()}
   </aside></div>
   <div class="nl-context"><div><h2>顺着木格</h2><p>靠里的木格窄，右手的木格近。小字依着各自的格子移动，逐渐聚出大字。试着在木墙转角处停住一刻，再按住看原图。</p></div>
   <div><h2>哪些是记得的？</h2><p>行列、颜色、运动的方向与消隐都依我的回忆复现。字序、速度及这九秒钟的长短出于演示需要。卧室与玄关各自可看，所排次序不表示两件事相接发生。</p><a class="textlink" href="#texture?item=tile">看纹理里的字 ${icon('right',16)}</a></div></div>`);
  let block=$('#entry'),c=$('canvas',block),ctx=c.getContext('2d'),seek=$('#rain-time'),play=$('#rain-play'),r=$('#rain-speed'),w=$('#rain-strength');
  let back=canvas(1920,1200);
  function sync(){replace(url('nights/rain',{at:t.toFixed(2),speed,white:bright,loop:replay?1:'',frame:sample?'detail':''}))}
  function bg(){
   if(!img)return;
   const wide=sample?625:1096,z=1920/wide;
   back.setTransform(z,0,0,z,-(sample?461:0)*z,-(sample?132:25)*z);back.drawImage(img,0,0,1096,1096*img.height/img.width)
  }
  function draw(){
   if(!img||!glyph||!active)return;
   const wide=sample?625:1096,z=1920/wide;
   ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(back.canvas,0,0);
   if(!pressed){
    ctx.fillStyle='rgba(1,5,10,.26)';ctx.fillRect(0,0,1920,1200);
    ctx.setTransform(z,0,0,z,-(sample?461:0)*z,-(sample?132:25)*z);
    rainField(ctx,glyph,t,bright/76)
   }
   $('#rain-stamp').textContent=t.toFixed(2)+' s';
   seek.value=t;seek.setAttribute('aria-valuetext',t.toFixed(2)+' 秒');
   output(w,bright+'%');output(r,speed.toFixed(2)+' ×');
   $$('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',String(sample===(b.dataset.frame==='detail'))));
   block.dataset.ready='true'
  }
  function pause(){
   running=false;cancelAnimationFrame(ticket);play.textContent=t>=9?'重播':'播放';play.setAttribute('aria-label',play.textContent+'字雨');sync()
  }
  function run(now){
   if(!running||!active)return;
   const dt=Math.min(.085,Math.max(0,(now-previous)*.001));previous=now;
   if(!pressed)t=t+dt*speed;
   if(t>=9){if(replay)t=0;else{t=9;pause()}}
   draw();if(running)ticket=requestAnimationFrame(run)
  }
  function toggle(){
   if(!img)return;
   if(running){pause();return}
   if(t>=9)t=0;running=true;previous=performance.now();play.textContent='暂停';play.setAttribute('aria-label','暂停字雨');ticket=requestAnimationFrame(run)
  }
  function stop(x){t=Number(x);pause();draw()}
  function change(){
   bright=+w.value;speed=+r.value;draw();sync()
  }
  play.onclick=toggle;c.onclick=toggle;seek.oninput=()=>stop(seek.value);
  $$('[data-time]').forEach(b=>b.onclick=()=>stop(b.dataset.time));
  r.oninput=w.oninput=change;$('#rain-loop').onchange=e=>{replay=e.target.checked;sync()};
  $$('[data-frame]').forEach(b=>b.onclick=()=>{sample=b.dataset.frame==='detail';bg();draw();sync()});
  $('#copy-scene').onclick=()=>{pause();linkHere()};
  $('#reset-scene').onclick=()=>{sample=false;replay=$('#rain-loop').checked=false;r.value=speed=1;w.value=bright=92;bg();stop(5.63)};
  fullscreen();hold($('#original'),v=>{pressed=v;draw()});L.on(document,'visibilitychange',()=>{if(document.hidden&&running)pause()});
  teardown(()=>{active=false;cancelAnimationFrame(ticket)});
  Promise.all([load('r11'),document.fonts.load('600 40px Song','雨中木').catch(()=>[]),document.fonts.ready]).then(([im])=>{
    if(!active)return;
    img=im;glyph=atlas();bg();play.disabled=false;$('.nl-wait',block).remove();draw()
  }).catch(()=>{let el=$('.nl-wait',block);if(el)el.textContent='未能载入玄关原图。可从下方打开房源。'})
 }
 L.nightPlay=ctx=>ctx.args[0]==='rain'?hall(ctx):bed(ctx);
 L.projection.renderWall=function(ctx,t){
   let ratio=ctx.canvas.width/470;ctx.setTransform(ratio,0,0,ratio,-475*ratio,-195*ratio);
   woodPattern(ctx);rainField(ctx,atlas(),t,1.16,true)
 };
})(Lab);
