/* A fixed field per surface, linked to its grain. Changing scale, viewing
   distance or attention never replaces the field with a random string. */
'use strict';
((L)=>{
 const {$,$$,h,add,url,teardown,replace,icon,linkHere,clamp}=L;
 const {shell,provenance,load,random,canvas,atlas,number,share,scale,action,fullscreen,hold}=L.projection;
 const items={
  melon:['西瓜','melon',.485,.532,1.32,35,'楼上厨房，大理石台面上放一整只西瓜。由此向前，直到深浅两道瓜纹交界的地方。'],
  tile:['浴室瓷砖','r19',.804,.40,2.64,17,'从白色浴缸往上看。玻璃后的暖褐色砖面上，一片字藏在釉面的深浅里。'],
  vanity:['浴室木纹','r20',.407,.88,2.8,22,'从洗手盆下方的浅色木柜看起。深色的木纹拐了弯，一行字也略微偏过去。'],
  wood:['木桌','wood_table_001',.488,.5,1.38,37,'看一条直纹怎样穿过几个字。字显出来时，木纹仍有原来的方向。'],
  plaster:['粉墙','blue_plaster_wall',.44,.58,1.30,37,'粉刷的凸痕很浅。看一条痕迹到什么地方才读得出一个字。'],
  bark:['树皮','japanese_cedar_bark',.50,.558,1.48,35,'树皮裂隙里的暗处，字的轮廓容易断开。移到旁边的亮处，再看原来那一笔。'],
  weave:['织物','cotton_jersey',.5,.5,1.45,41,'细密的线圈自己就有行列。它们在什么地方开始像笔画？'],
  stone:['砖面近样','interior_tiles',.492,.404,2.1,29,'这是另取的一片砖面，供比对。把视线停在勾缝旁，再移到一块砖的中间。']
 };
 function mask(ctx,key,w,h){
  ctx.save();ctx.setTransform(w/800,0,0,h/533,0,0);ctx.fillStyle='#fff';
  function poly(p){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
  if(key==='melon'){
    ctx.beginPath();ctx.ellipse(389,285,154,164,-.028,0,2*Math.PI);ctx.fill()
  }else if(key==='tile'){
    poly([[533,142],[681,0],[800,0],[800,425],[715,408],[568,349],[533,330]]);
    ctx.clearRect(722,0,19,429);ctx.clearRect(563,86,3,266);ctx.clearRect(535,37,242,2)
  }else if(key==='vanity'){
    poly([[28,454],[767,454],[767,533],[28,533]]);ctx.clearRect(391,454,7,84);
    poly([[15,434],[192,359],[600,359],[766,433]]);
    ctx.globalCompositeOperation='destination-out';ctx.beginPath();ctx.ellipse(397,364,94,62,0,0,2*Math.PI);ctx.fill()
  }else ctx.fillRect(0,0,800,533);
  ctx.restore()
 }
 function makeField(im,k,nominal,diameter=100){
  const seed=61783+Object.keys(items).indexOf(k)*701,rand=random(seed);
  const W=Math.min(2112,im.naturalWidth),H=Math.round(im.naturalHeight*W/im.naturalWidth);
  const base=canvas(W,H,true);base.drawImage(im,0,0,W,H);
  const b=base.getImageData(0,0,W,H).data;
  let zone=canvas(W,H,true);mask(zone,k,W,H);
  const zoneData=zone.getImageData(0,0,W,H).data;zone.clearRect(0,0,W,H);
  let surface=new Uint8Array(W*H);
  for(let i=0,j=0;i<W*H;i++,j+=4)surface[i]=(b[j]*55+b[j+1]*180+b[j+2]*21)>>8;
  let glyph=atlas('Song',72),pitch=nominal*diameter*.01;
  for(let pass=0;pass<2;pass++){
    let y=-pitch,avg=pass?pitch*.53:pitch;
    while(y<H+pitch){
      const dy=avg*(.88+.18*rand());let x=(rand()-1.4)*avg;y+=dy*.99;
      while(x<W+2*avg){
        let w=dy*(.91+rand()*.19);
        let j=x+rand()*w*.075,l=y+w*(rand()-.5)*.095;
        if(!pass||rand()>.76){
          zone.save();zone.translate(j,l);zone.rotate((rand()-.49)*.116);
          zone.globalAlpha=(.62+.37*rand())*(pass?.51:1);
          glyph(zone,Math.floor(rand()*50003),0,0,w*1.17,dy*1.21);zone.restore()
        }
        x+=w*(.9+rand()*.135)
      }
    }
  }
  const field=zone.getImageData(0,0,W,H).data;
  let engraved=canvas(W,H,true),layer=engraved.createImageData(W,H),d=layer.data;
  let organic=k==='wood'||k==='bark',fruit=k==='melon',marble=k==='tile',grain=k==='vanity',even=k==='weave';
  let s=Math.max(2,Math.round(pitch*.14)),xs=new Float32Array(W),ys=new Float32Array(H);
  for(let x=0;x<W;x++)xs[x]=Math.sin(x/pitch*.54)+.35*Math.sin(x/pitch*1.438+.3);
  for(let y=0;y<H;y++)ys[y]=Math.sin(y/pitch*.49+.9)+.29*Math.sin(y/pitch*1.61);
  for(let y=s;y<H-s;y++){
   const gy=ys[y];
   for(let x=s,j=y*W+x;x<W-s;x++,j++){
    let z=j*4;if(!zoneData[z+3])continue;
    let lum=surface[j],dx=surface[j+s]-surface[j-s],dy=surface[j+s*W]-surface[j-s*W];
    if(k==='stone'&&lum<87)continue;
    let a=(surface[j-2]+surface[j+2]+surface[j-2*W]+surface[j+2*W])*.25;
    let high=(lum-a),m=(lum-118)/140,gr=Math.min(1,(Math.abs(dx)+Math.abs(dy))*.018);
    let X=x+pitch*(.14*gy+dx*.0022+high*.002),Y=y+pitch*(.145*xs[x]+dy*.0024);
    if(fruit){
     let xx=(x/W-.486)/.195,yy=(y/H-.534)/.312,norm=xx*xx+yy*yy;
     if(norm>1)continue;
     X+=(x-W*.486)*.25*norm+.26*pitch*m;Y+=(y-H*.534)*.25*norm+.1*pitch*m
    }else if(marble){
     let q=(x/W-.685);
     Y-=(y-H*.47)*q*.86;X-=W*q*q*1.2
    }else if(grain){Y+=pitch*xs[x]*.195;if(y/H<.829)Y+=(y-.771*H)*.31}
    else if(organic){X+=.22*pitch*(gy+m);Y+=.22*pitch*xs[x]}
    X=Math.max(1,Math.min(W-2,Math.round(X)));Y=Math.max(1,Math.min(H-2,Math.round(Y)));
    let pi=(Y*W+X)*4+3,ink=field[pi]/255;
    let lip=(field[pi+4+W*4]-field[pi-4-W*4])/255;
    if(!ink&&!lip)continue;
    const bias=fruit?(lum>95?-.59:1):lum>117?-.82:1;
    let amp=(even?26:fruit?68:organic?52:42)*(.73+gr*.46+.18*xs[x]+.11*gy);
    let shift=amp*(bias*ink+.47*lip)*(1-Math.min(.48,Math.abs(high)*.008));
    d[z]=b[z]+shift*(fruit?.71:.978);d[z+1]=b[z+1]+shift;d[z+2]=b[z+2]+shift*(fruit?.46:.982);d[z+3]=zoneData[z+3]
   }
  }
  engraved.putImageData(layer,0,0);
  return {W,H,base:base.canvas,engraved:engraved.canvas}
 }
  // Coordinate system is attached to the fruit. The room stays behind it as
 // the camera travels; the near and far views share exactly the same letters.
 function bounds(current,k){
  const {W,H}=current;
  return k==='melon'&&current.kitchen?[-.179*W,-.696*W,2.39*W,2.39*W*current.kitchen.height/current.kitchen.width]:[0,0,W,H]
 }
 function fruitScene(ctx,current,size){
   const {W,H}=current, b=bounds(current,'melon');
   ctx.drawImage(current.kitchen,...b);
   ctx.save();
   ctx.scale(W/620,H/414);
   // Contact, reflected light and a soft cast shadow on the counter.
   function ellipse(x,y,r,h,rot,k){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(r,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(22,20,9,'+k+')');
    g.addColorStop(.5,'rgba(36,35,19,'+(k*.56)+')');g.addColorStop(1,'rgba(54,50,35,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   ellipse(347,345,193,30,-.008,.42);ellipse(308,346,122,18,0,.84);ellipse(305,347,72,10,0,.98);
   ctx.restore();
   ctx.scale(W/620,H/414);
   let p=new Path2D('M291,97 L296,89 L300,87 L298,96 C365,88 398,123 413,168 C426,207 423,247 404,283 C386,320 347,349 307,349 C242,348 195,292 185,239 C173,173 214,107 282,98 Z');
   ctx.clip(p);ctx.scale(620/W,414/H);
 }

 function texture({p}){
  let k=Object.hasOwn(items,p.get('item'))?p.get('item'):'melon',spec=items[k];
  let printing=p.get('paper')==='1';
  const cx=number(p,'x',spec[2],-.3,2.24),cy=number(p,'y',spec[3],-1.2,1.4);
  let center=[cx,cy],zoom=number(p,'z',k==='melon'?.53:spec[4],k==='melon'?.42:1,5.25),focus=number(p,'gaze',75,0,100),fade=number(p,'fade',23,0,100),diameter=number(p,'size',100,60,150);
  let current=null,serial=0,pending=0,delay=0,gone=false,raw=false,drag=null;
  shell('texture','纹理里的字',`<div class="nl-work">
   <div class="nl-view">
    <div class="nl-frame" id="surface"><canvas width="1920" height="1200" id="cloth" tabindex="0" aria-label="拖动或按方向键查看局部，按加减键调节远近。"></canvas><div class="nl-wait" role="status">正在生成字纹</div></div>
    <div class="nl-under"><span id="which-place">拖动图像选一处细看</span>${action()}</div>
    <div class="nl-picks" aria-label="选物面">${Object.entries(items).map(([v,[name]])=>`<button class="nl-choice" data-square="${v}">${name}</button>`).join('')}</div>
    <div id="counter-select" class="nl-picks" aria-label="更换厨房背景"><button class="nl-choice" data-counter="room">房源厨房</button><button class="nl-choice" data-counter="paper">书中复现图</button></div>
    <div class="nl-credit" id="material-credit"></div>
   </div>
   <aside class="nl-aside"><div class="over">03　/　物面　·　人工智能辅助复现</div>
    <h1>纹理里的字</h1><p id="surface-text"></p>
    <div class="nl-tools">
     ${scale('surface-z','远近',1,5.25,zoom,.01)}
     ${scale('surface-gaze','凝视',0,100,focus)}
     ${scale('surface-fade','消隐',0,100,fade)}
     ${scale('surface-size','字的大小',60,150,diameter,5)}
     <div id="t-space"><button class="nl-plain" id="view-normal">常距细看</button><button class="nl-plain" id="look-close">靠近看</button><button class="nl-plain" id="go-back">看全貌</button></div>
    </div>${share()}
   </aside></div>
   <div class="nl-context"><div><h2>隔着这点距离</h2><p>“靠近”和“仔细看”可以分开。先让画面停住，只加深凝视。再保持凝视不动，拉近同一块纹理。前后两次，原处的字没有换过。</p>
    <p>有的字，我估摸着有一厘米大。不必凑近，有时也能看清。这里按物面估计相对大小，屏幕没有实物标尺。</p>
    <a class="textlink" href="#film?still=tile">对照《字阵》里的瓷砖 ${icon('right',16)}</a></div>
    <div><h2>还原到哪一步？</h2><p>我借“退相干”这个词形容字迹渐失、物面纹理仍在的经验。演示用“消隐”模拟这个变化，所调的数值只控制图像，不对应物理测量。</p>
    <p>浴室取自房源照片。厨房可在实景与书中复现图之间切换，复现时，我把整只西瓜放在了楼上厨房的大理石台面上。木桌、粉墙、树皮、织物和另一片砖面供比较。字取自预置的字表，位置随纹理起伏。当时逐字所见已无从核对。</p>
    <a class="textlink" href="#nights/cube">换成一张没有字的线图 ${icon('right',16)}</a></div>
  </div>`);
  const c=$('#cloth'),ctx=c.getContext('2d'),view=$('#surface'),pendingtext=$('.nl-wait',view);
  let z=$('#surface-z'),g=$('#surface-gaze'),a=$('#surface-fade'),d=$('#surface-size');
  function val(el,t){el.previousElementSibling.querySelector('output').textContent=t;el.setAttribute('aria-valuetext',t)}
  function sync(){
   replace(url('texture',{...(printing?{paper:1}:{}),item:k,z:zoom.toFixed(2),x:center[0].toFixed(6),y:center[1].toFixed(6),size:diameter,gaze:focus,fade}))
  }
  function area(){
   const {W,H}=current;let w=Math.min(W,H*1.6)/Number(zoom.toFixed(2)),h=w/1.6;
   const [left,top,fullw,fullh]=bounds(current,k);
   return [clamp(W*Number(center[0].toFixed(6))-w/2,left,left+fullw-w),clamp(H*Number(center[1].toFixed(6))-h/2,top,top+fullh-h),w,h]
  }
  function draw(){
   if(gone)return;
   val(z,zoom.toFixed(2)+' ×');val(g,Math.round(focus)+'%');val(a,Math.round(fade)+'%');
   val(d,diameter===100?'约一厘米量级':diameter<100?'偏小 · '+diameter+'%':'偏大 · '+diameter+'%');
   if(!current)return;
   let box=area();
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.scale(c.width/box[2],c.height/box[3]);ctx.translate(-box[0],-box[1]);
   if(k==='melon'&&current.kitchen)fruitScene(ctx,current);
   ctx.drawImage(current.base,0,0);
   if(!raw){
     ctx.globalAlpha=clamp((.10+focus*.009)*(1-fade*.01),0,1);
     ctx.drawImage(current.engraved,0,0)
   }
   ctx.restore()
  }
  function queue(){cancelAnimationFrame(pending);pending=requestAnimationFrame(draw)}
  async function choose(key){
   if(gone)return;
   let id=++serial;k=key;spec=items[k];current=null;drag=null;
   clearTimeout(delay);delete view.dataset.ready;pendingtext.hidden=false;
   $$('[data-square]').forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.square)));
   $('#counter-select').hidden=k!=='melon';
   $$('[data-counter]').forEach(b=>b.setAttribute('aria-pressed',String(printing===(b.dataset.counter==='paper'))));
   $('#surface-text').textContent=spec[6];$('#material-credit').innerHTML=provenance(spec[1])+(k==='melon'?(printing?'<span>厨房 · 三维重建，参照上层厨房的布局</span>':provenance('r5')):'');
   z.min=k==='melon'?.42:1;z.value=zoom;
   $('#which-place').textContent=spec[0]+'　·　拖动查看';
   try{
    let [im,kitchen]=await Promise.all([load(spec[1]),k==='melon'?load(printing?'kitchen':'r5'):Promise.resolve(null),document.fonts.load('600 40px Song','木雨白').catch(()=>[]),document.fonts.ready]);
    if(gone||id!==serial)return;
    current=makeField(im,k,spec[5],diameter);current.kitchen=kitchen;
    draw();view.dataset.ready='true';pendingtext.hidden=true
   }catch(err){
    if(gone||id!==serial)return;
    pendingtext.textContent='原图未能载入，换一个物面再看。';
    current=null
   }
  }
  function update(){
   zoom=+z.value;focus=+g.value;fade=+a.value;
   if(diameter!==+d.value){
    diameter=+d.value;clearTimeout(delay);
    delay=setTimeout(()=>choose(k),130)
   }
   queue();sync()
  }
  function home(full=false){center=[spec[2],spec[3]];zoom=k==='melon'&&full?.53:spec[4];z.min=k==='melon'?.42:1;z.value=zoom}
  for(let el of [g,z,a,d])el.oninput=update;
  $$('[data-counter]').forEach(b=>b.onclick=()=>{
    printing=b.dataset.counter==='paper';sync();choose('melon')
  });
  $$('[data-square]').forEach(b=>b.onclick=()=>{
    k=b.dataset.square;spec=items[k];home(true);sync();choose(k)
  });
  $('#reset-scene').onclick=()=>{home(true);g.value=75;a.value=23;d.value=100;update()};
  $('#copy-scene').onclick=()=>{sync();linkHere()};
  $('#view-normal').onclick=()=>{home();g.value=100;a.value=0;update()};
  $('#look-close').onclick=()=>{z.value=Math.max(spec[4]*1.72,3.07);update()};
  $('#go-back').onclick=()=>{z.value=k==='melon'?.42:1;center=[spec[2],spec[3]];update()};
  c.onpointerdown=e=>{
    if(!current||drag)return;
    c.setPointerCapture(e.pointerId);
    const [x,y,w,h]=area();
    drag=[e.pointerId,e.clientX,e.clientY,(x+.5*w)/current.W,(y+.5*h)/current.H,w/current.W,h/current.H]
  };
  c.onpointermove=e=>{
    if(!drag||drag[0]!==e.pointerId||!current)return;
    let [_,x,y,m,n,w,h]=drag,r=c.getBoundingClientRect();
    let [l,t,W,H]=bounds(current,k),iw=current.W,ih=current.H;
    center=[clamp(m-(e.clientX-x)*w/r.width,l/iw+w/2,(l+W)/iw-w/2),clamp(n-(e.clientY-y)*h/r.height,t/ih+h/2,(t+H)/ih-h/2)];queue()
  };
  c.onpointerup=c.onlostpointercapture=c.onpointercancel=e=>{if(e.pointerId===drag?.[0]){drag=null;sync()}};
  c.onkeydown=e=>{
    if(!current)return;
    if(['+','=','-'].includes(e.key)){e.preventDefault();z.value=zoom+(e.key==='-'?-.1:.1);update();return}
    let [x,y,w,h]=area();
    let i=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key);if(i<0)return;e.preventDefault();
    center=[(x+w*(i===0?.41:i===1?.59:.5))/current.W,(y+h*(i===2?.41:i===3?.59:.5))/current.H];queue();sync()
  };
  fullscreen();hold($('#original'),v=>{raw=v;queue()});
  teardown(()=>{gone=true;current=null;cancelAnimationFrame(pending);clearTimeout(delay)});
  choose(k)
 }
 add('texture','纹理里的字',texture)
})(Lab);
