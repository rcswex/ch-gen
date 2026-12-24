(()=>{
'use strict';
const A=globalThis.Assembly,Y=globalThis.Yipin,source=Y.dec(globalThis.YipinCup),$=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
let current=source,d,data,rows,at=140000,active=3,playing=false,lastTime=0,frameId,audio=null,sound=null,audible=false,started=false,rawStep=0,qwords=[],preset=false,originals=[],view=0,knobs;
const html=(n,v)=>$(n).innerHTML=v,tx=(n,v)=>$(n).textContent=v,esc=x=>String(x).replace(/[&<>"']/g,z=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[z]));
const hex=(n,m=2)=>A.hex(n,m),num=n=>+(n/1000).toFixed(3),ms=n=>num(n)+' ms',pct=x=>Math.max(0,Math.min(100,x*100/d.length))+'%',clamp=x=>Math.max(0,Math.min(d.length,Math.round(x)));
const phrase=i=>Y.utf(data[i]),tell=t=>tx('#note',t),flag=a=>a.format==='q8'?'指令':a.format==='link'?'外指':a.kind;
const glyph=t=>'<b class="tile">'+esc(t)+'</b>';
function sourceChange(){
 const n=Y.encode(d,data).length;tx('#what',rows.length+' 项　'+ms(d.length)+'　'+n.toLocaleString('zh-Hans')+' B');
 if($('#structure').open)directory();portRedraw();
}
function recordPlot(a,i){
 const L=pct(a.t-a.eps),R=pct(a.t+a.eps),l=pct(a.t),w=pct(a.dt);
 const pos=(t,v)=>'left:'+t+';width:'+v;
 let bar=(a.kind==='未录')?'<span class="na">未录</span>':'';
 if(a.ref)bar+='<i class="ref" style="'+pos(pct(a.ref[0]),pct(a.ref[1]-a.ref[0]))+'"></i>';
 if(a.eps)bar+='<i class="unc" style="left:'+L+';right:calc(100% - '+R+')"></i>';
 if(a.format==='pcm8'){
  const pts=[],b=data[i];for(let k=0;k<210;k++){
    let v=0;
    for(let o=Math.floor(k*b.length/210),end=Math.floor((k+1)*b.length/210);o<end;o++)v=Math.max(v,Math.abs(b[o]-128));
    const y=Math.max(.7,19*v/128);
    pts.push('M'+k+' '+(20-y).toFixed(1)+'v'+(y*2).toFixed(1))
  }
  bar+='<svg class="signal" preserveAspectRatio="none" viewBox="0 0 210 40" style="'+pos(l,w)+'"><path d="'+pts.join('')+'" stroke="currentColor" stroke-width="1.15"/></svg>';
 }else if(a.format==='gray8')bar+='<i class="tone" style="'+pos(l,w)+';opacity:'+(0.25+Math.max(...data[i])*.7/255)+'"></i>';
 else if(a.format==='q8')bar+='<span class="rawbar">'+[...data[i].slice(0,9)].map(b=>hex(b)).join('　')+'</span>';
 else if(a.kind!=='未录')bar+='<i class="timebox" style="'+pos(l,w)+'"></i>';
 return bar;
}
function tracks(){
 const N=d.length>260000?4:3;
 html('#ticks',Array.from({length:N+1},(_,k)=>'<span style="left:'+(100*k/N)+'%">'+num(k*d.length/N)+'</span>').join(''));
 html('#tracks',rows.map((a,i)=>'<button class="track" data-index="'+i+'" aria-label="'+esc(a.track)+'　'+flag(a)+'　'+ms(a.t)+'" aria-pressed="'+(i===active)+'"><span class="who">'+esc(a.track)+'</span><span class="chart">'+recordPlot(a,i)+'</span><span class="origin">'+flag(a)+'</span></button>').join(''));
}
function focusRow(){
 const a=rows[active],b=data[active];
 let word='',small='';
 if(a.format==='text')word=esc(phrase(active));
 else if(a.format==='link')word=glyph('妙')+'　→　'+glyph('??');
 else if(a.format==='none')word='这一项没有记录';
 else if(a.format==='pcm8')word=b.length+' 个样本';
 else if(a.format==='gray8')word=[...b.slice(0,10)].map(v=>hex(v)).join(' ')+(b.length>10?' …':'');
 else if(a.format==='q8')word='按字节复原线路';
 else word=b.length+' 字节';
 if(a.ref)small='另指 '+num(a.ref[0])+' – '+ms(a.ref[1]);
 if(a.format==='pcm8')small=a.rate+' Hz · 单声道 · 8 位';
 if(a.format==='q8')small='附于本段，不参与体验计时';
 if(a.kind==='未录')small='取不到读数，不能记成零';
 html('#focus','<div class="fhead"><strong>'+esc(a.track)+'</strong><span>'+a.kind+'</span></div><h3>'+word+'</h3><div>'+(a.format==='q8'?'Q8':ms(a.t)+(a.eps?' ± '+ms(a.eps):'')+'　/　长 '+ms(a.dt))+'</div>'+(small?'<div class="hint">'+small+'</div>':'')+(a.channel?'<div class="hint">'+esc(A.channelCodes.get(a.channel))+'　'+a.channel+(a.flow?'　'+a.flow:'')+(a.agency==null?'':a.agency?'　我':'　外')+'</div>':'')+(a.caption?'<p>'+esc(a.caption)+'</p>':''));
 tx('#picked',String(active+1).padStart(2,'0')+' / '+String(rows.length).padStart(2,'0'));
 $$('.track').forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
}
function draw(){
 if(!playing)tx('#play',at>=d.length?'重放':'回放');$('#cursor').value=num(at);tx('#stamp',ms(at));$('#pin').style.setProperty('--at',pct(at));
 let k=-1,j=-1;
 rows.forEach((a,i)=>{
  if(at>=a.t&&(at<a.t+a.dt||at===d.length&&a.t+a.dt===d.length)){
   if(a.format==='gray8')k=i;
   if(a.format==='pcm8')j=i;
  }
 });
 if(k!==view){
  view=k;
  html('#lamp',k<0?'<small>此处未记画面</small>':[...data[k]].map(n=>'<i style="--gray:'+n+'"></i>').join(''));
  tx('#eye',k<0?'':(rows[k].caption||'灰度列'));
 }
 tx('#hear',j<0?'':rows[j].caption||'声音片段');
}
function killSound(){if(sound){try{sound.stop()}catch(e){}sound=null}}
function pause(){playing=false;cancelAnimationFrame(frameId);killSound();tx('#play',d&&at>=d.length?'重放':'回放')}
function playAudio(i,offset=0){
 if(!audio||!audible||offset>=rows[i].dt)return;
 killSound();
 const b=data[i],a=rows[i],bf=audio.createBuffer(1,b.length,a.rate),floats=bf.getChannelData(0);
 for(let k=0;k<b.length;k++)floats[k]=(b[k]-128)/512;
 sound=audio.createBufferSource();sound.buffer=bf;sound.connect(audio.destination);
 sound.start(0,offset/1000000);
}
function step(time){
 if(!playing)return;
 const old=at;at=clamp(at+(time-lastTime)*1000*Number($('#rate').value));lastTime=time;
 if(started){started=false}
 rows.forEach((a,i)=>{if(a.format==='pcm8'&&a.t>old&&a.t<=at)playAudio(i)});
 draw();if(at>=d.length)pause();else frameId=requestAnimationFrame(step)
}
function toggle(){
 if(playing)return pause();
 if(at>=d.length)at=0;
 playing=true;tx('#play','暂停');lastTime=performance.now();
 rows.forEach((a,i)=>{if(a.format==='pcm8'&&at>=a.t&&at<a.t+a.dt)playAudio(i,at-a.t)});
 frameId=requestAnimationFrame(step)
}
function choose(i){
 pause();active=(i+rows.length)%rows.length;at=rows[active].t;
 focusRow();draw();
 if(rows[active].format==='pcm8')playAudio(active)
}
function move(dir){
 pause();const times=Array.from(new Set([0,...rows.filter(r=>r.format!=='q8').map(a=>a.t),d.length])).sort((a,b)=>(a-b)*dir);
 const t=times.find(a=>(a-at)*dir>0);
 if(t===undefined)return;
 let i=rows.findIndex(a=>a.t===t&&a.format!=='q8');if(i>=0)choose(i);else{at=t;draw()}
}
function compare(){
 if(!knobs)return;
 const {buzz:b,ring:r}=knobs;
 tx('#tt',ms(b.t));tx('#et','± '+ms(b.eps));tx('#es','± '+ms(r.eps));
 const [lo,hi]=Y.delta(b,r);
 const verdict=lo>0?'杯响在先':hi<0?'指颤在先':!lo&&!hi?'同一时刻':!lo||!hi?'可能同时':'先后未定';
 tx('#verdict',verdict);tx('#limits',num(lo)+' 至 '+ms(hi));
 const scale=Math.max(250000,b.t+b.eps+13000,r.t+r.eps+13000),zero=Math.min(0,b.t-b.eps,r.t-r.eps);
 const f=v=>106+390*(v-zero)/(scale-zero);
 let figures='<path d="M106 97H496" fill="none" stroke="#34453c"/>';
 [r,b].forEach((a,i)=>{
  const start=f(a.t-a.eps),end=f(a.t+a.eps),x=f(a.t),y=25+44*i,color=i?'#ff9e90':'#78efaa';
  figures+='<text x="0" y="'+(y+5)+'" fill="'+color+'">'+(i?'指颤':'杯响')+'</text>'+
  '<path d="M106 '+y+'H496" stroke="#39463e"/>'+
  '<path d="M'+start+' '+y+'H'+end+'M'+start+' '+(y-9)+'v18M'+end+' '+(y-9)+'v18" stroke="'+color+'" stroke-width="2.2"/>'+
  '<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+color+'"/><text text-anchor="end" x="566" y="'+(y+6)+'" fill="'+color+'">'+num(a.t)+'</text>'
 });
 const left=Math.max(r.t-r.eps,b.t-b.eps),right=Math.min(r.t+r.eps,b.t+b.eps);
 if(right>=left)figures+='<rect x="'+f(left)+'" y="5" width="'+Math.max(1,f(right)-f(left))+'" height="86" fill="#ebfff0" opacity=".14"/>';
 html('#rangeplot',figures);
 tx('#intervals','声 '+num(r.t-r.eps)+' – '+ms(r.t+r.eps)+'　　触 '+num(b.t-b.eps)+' – '+ms(b.t+b.eps))
}

function trace(){
 if(!qwords.length)return;
 const base=$('#wires').value,states=A.simulate(qwords,base);
 html('#dump',qwords.map((v,i)=>'<button data-n="'+(i+1)+'" aria-label="第 '+(i+1)+' 条　'+hex(v)+'" aria-pressed="'+(i===rawStep-1)+'"><small>Q·50'+hex(v)+'</small>'+glyph(String.fromCodePoint(0x5000+v))+'<i>'+hex(v)+'</i></button>').join(''));
 const n=qwords[rawStep-1],g=n===undefined?null:A.decodeGate(n),w=states[rawStep];
 const details=g?g.op+' ('+[g.p,g.s,g.v].join(', ')+')':'给定初值';
 html('#trace','<div>'+details+'</div><b>'+states[Math.max(0,rawStep-1)]+'</b>　→　<b>'+[...w].map((n,i)=>n!==states[Math.max(0,rawStep-1)][i]?'<em>'+n+'</em>':n).join('')+'</b><span>'+rawStep+' / '+qwords.length+'</span>');
 tx('#single',rawStep===qwords.length?'从头':'走一步');
 $('#finish').disabled=rawStep===qwords.length
}
function directory(){
 let z=Y.encode(d,data),offset=8+new DataView(z.buffer).getUint32(4,false);
 const row=(off,n,k,l,u)=>'<button data-byte="'+k+'"><b>'+hex(off,4)+'</b><span>'+esc(l)+'</span><span>'+esc(u)+'</span><span>'+n+' B</span></button>';
 let buf=row(0,8,-2,'文件头','YIP1')+row(8,offset-8,-1,'目录','UTF-8');
 rows.forEach((a,i)=>{buf+=row(offset,a.size,i,a.track,a.format);offset+=a.size});
 html('#index',buf);tx('#detail','选择一行查看十六进制数据。长记录只列开头。');
}
function bytes(i){
 const ze=Y.encode(d,data),use=i===-2?ze.slice(0,8):i===-1?ze.slice(8,8+new DataView(ze.buffer).getUint32(4,false)):data[i];
 const detail=(i<0?'':JSON.stringify(rows[i],null,2)+'\n')+([...use.slice(0,120)].map(n=>hex(n)).join(' ')+(use.length>120?' …':'')||'空载荷');
 tx('#detail',detail)
}
function syncItems(){
 if(!knobs)return;
 const {buzz:b,ring:r}=knobs;
 $('#touch').value=num(b.t);$('#toucherr').value=num(b.eps);$('#sounderr').value=num(r.eps)
}
function mount(bytes){
 const x=Y.decode(bytes);pause();
 d=x.d;data=x.data;rows=d.events;
 view=-2;active=0;at=0;rawStep=0;current=bytes;
 const iq=rows.findIndex(a=>a.format==='q8');qwords=iq<0?[]:[...data[iq]];
 const buzz=rows.find(a=>a.id==='buzz'),ring=rows.find(a=>a.id==='ring');
 preset=buzz?.format==='text'&&ring?.format==='pcm8'&&ring.t===120000&&d.length===1200000&&buzz.dt===65000&&buzz.t>=45000&&buzz.t<=260000&&buzz.eps<=75000&&ring.eps<=60000;
 knobs=preset?{buzz,ring}:null;
 if(knobs){originals=[buzz.t,buzz.eps,ring.eps];active=rows.indexOf(buzz);at=buzz.t;syncItems()}
 $('#compare').hidden=!knobs;
 $('#raw').hidden=!qwords.length;
 $('.extra').classList.toggle('only',!qwords.length);
 $('#cursor').max=num(d.length);$('#when').max=Math.floor(num(d.length));$('#when').value=Math.min(900,Math.floor(num(d.length)));
 $('#memo').value='';$('#retell').checked=false;$('#retell').disabled=!rows.some(a=>a.format==='pcm8');
 tx('#name',d.title);tx('#story',knobs?'先听到杯响，还是先觉出手指颤了一下？':'选一项记录，查看它在整段中的位置。');
 tx('#last',ms(d.length));tx('#rawdesc','下排是附存的 '+qwords.length+' 条指令。字面只供辨认字节，点一个字，算到那一步。');
 tx('#added','只在本页暂存。点页首“保存意频”，把改动一起带走。');
 tx('#play','回放');tell('');sourceChange();tracks();focusRow();draw();trace();compare()
}
function setData(){
 if(!knobs)return;pause();let {buzz,ring}=knobs;
 buzz.t=Number($('#touch').value)*1000;buzz.eps=Number($('#toucherr').value)*1000;ring.eps=Number($('#sounderr').value)*1000;
 active=rows.indexOf(buzz);at=buzz.t;
 sourceChange();tracks();compare();focusRow();draw()
}
function add(e){
 e.preventDefault();pause();
 try{
  const t=Number($('#when').value)*1000,track=$('#route').value.trim(),msg=$('#memo').value.trim();
  if(!msg||!track)throw Error('请写轨名和所想。');
  const b=Y.code.encode(msg);
  let i=rows.length;while(rows.some(r=>r.id==='self'+i))i++;
  const item={id:'self'+i,track,kind:'自述',t,dt:Math.min(90000,d.length-t),eps:0,format:'text',size:b.length};
  if($('#retell').checked){
   const s=rows.find(a=>a.format==='pcm8');if(s)item.ref=[s.t,s.t+s.dt]
  }
  Y.encode({...d,events:[...rows,item]},[...data,b]);rows.push(item);data.push(b);
  active=rows.length-1;at=t;sourceChange();tracks();focusRow();draw();
  $('#memo').value='';tx('#added','已加第 '+rows.length+' 项，记在 '+ms(t)+'。保存文件后可再次打开。');
 }catch(err){tx('#added',err.message)}
}
function save(){
 const b=Y.encode(d,data);const u=URL.createObjectURL(new Blob([b],{type:'application/octet-stream'}));
 const a=document.createElement('a');a.href=u;a.download='意频-'+d.title.replace(/[\\/:*?"<>|]/g,'_')+'.yipin';a.click();
 setTimeout(()=>URL.revokeObjectURL(u),1800);tell('已生成本地文件　'+b.length+' 字节')
}
function mountPage(){
 html('#wires',Array.from({length:16},(_,n)=>'<option '+(n===12?'selected':'')+'>'+n.toString(2).padStart(4,'0')+'</option>').join(''));
 $('#wires').onchange=trace;$('#single').onclick=()=>{rawStep=(rawStep+1)%(qwords.length+1);trace()};$('#finish').onclick=()=>{rawStep=qwords.length;trace()};
 $('#dump').onclick=e=>{const b=e.target.closest('[data-n]');if(b){rawStep=+b.dataset.n;trace();$('#dump').querySelector('[data-n="'+rawStep+'"]').focus({preventScroll:true})}};
 $('#tracks').onclick=e=>{const b=e.target.closest('[data-index]');if(b)choose(+b.dataset.index)};
 $('#back').onclick=()=>move(-1);$('#next').onclick=()=>move(1);$('#prev').onclick=()=>choose(active-1);$('#ahead').onclick=()=>choose(active+1);
 $('#play').onclick=toggle;$('#cursor').oninput=e=>{pause();at=clamp(+e.target.value*1000);draw()};
 $('#audio').onclick=async()=>{
  try{
   if(!audio)audio=new AudioContext();await audio.resume();audible=!audible;
   $('#audio').setAttribute('aria-pressed',audible);tx('#audio',audible?'静音':'听声');
   if(!audible)killSound();else{let i=rows.findIndex(a=>a.format==='pcm8');if(i>=0)playAudio(i)}
  }catch{tell('当前浏览器未能开启声音，仍可查看样本。')}
 };
 for(const k of ['touch','toucherr','sounderr'])$('#'+k).oninput=setData;
 $('#undo').onclick=()=>{if(!knobs)return;[knobs.buzz.t,knobs.buzz.eps,knobs.ring.eps]=originals;syncItems();setData()};
 $('#now').onclick=()=>$('#when').value=Math.floor(num(at));$('#write').onsubmit=add;
 $('#save').onclick=save;$('#reset').onclick=()=>mount(source);$('#newfile').onclick=()=>$('#load').click();
 $('#load').onchange=async function(){
  const f=this.files[0];this.value='';if(!f)return;
  try{if(f.size>Y.Max)throw Error('文件超过 4 MiB');mount(new Uint8Array(await f.arrayBuffer()));tell('已从本机读入。')}
  catch(e){tell('未替换原记录。'+e.message)}
 };
 $('#structure').ontoggle=()=>{if($('#structure').open)directory()};
 $('#index').onclick=e=>{const b=e.target.closest('[data-byte]');if(b)bytes(+b.dataset.byte)};
 addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 mount(source)
}

// 02xx is a name, not a new operation. Demos run the same VM as the full assembler.
const sample="幅身　域感　时瞬　材「杯沿　食指」　式「观察」\n识·耳　入　材「轻响」\n身·手　入\n识·意　域思　材「怕是裂了」\n识·眼　入　材「白点暗下」",portIds=['ring','buzz','thought','after'];
let port='0252',pReady=false;
const spread=s=>s.match(/..../g).join(' '),pEsc=n=>A.escapeCell(n),
pset=(id,v)=>document.getElementById(id).textContent=v,
pBox=c=>'<button type="button" class="p-port" data-port="'+c.id+'" aria-label="'+esc((c.parent?'身识通道':'意识通道')+c.name[2]+' '+c.id)+'"><b>'+c.name[2]+'</b><code>'+c.id+'</code></button>',
pStats=()=>d?Y.encode(d,data).length:0;
function selectPort(id){
 if(!A.channelCodes.has(id))return;port=id;
 const v=A.channels.find(r=>r.id===id);
 for(const b of $$('[data-port]')){
  b.setAttribute('aria-pressed',String(b.dataset.port===id));
  b.classList.toggle('relative',v.parent===b.dataset.port||id==='0205'&&!!A.channels.find(r=>r.id===b.dataset.port).parent)
 }
 pset('p-nm',v.name+'　／　'+v.id);pset('p-meaning',v.sense);pset('p-sentence','「'+v.example+'」');
 const a=$('#p-address');a.href='../atlas/index.html#space/'+v.id;
 const row=A.parse('态 '+v.name+' 指 颤').frames[0],term=A.routeOperand(row),addr=spread(term.words);
 html('#p-related','名格　<code>'+addr+'</code><p class="hint">'+(v.id==='02E0'?'【字】使下一个【身】专指全身。':v.id==='0205'?'汇看各支。原记录仍在各自的位置。':v.parent?'能从【身】汇看，自己的原址不变。':'按本路读出。')+'</p>');
 if(!d)return;
 const rowsFor=Y.select(d,id);
 html('#p-matches',rowsFor.length?rowsFor.map(t=>'<button data-pick="'+rows.indexOf(t)+'">'+esc(t.track)+'　'+ms(t.t)+(t.agency==null?'':t.agency?' · 我':' · 外')+'</button>').join(''):'<p class="hint">本件尚无这一通道的标注。</p>')
}
function runTouch(i=0){
 ['a','b','c'].forEach((x,j)=>$('#p-'+x).setAttribute('aria-pressed',String(i===j)));
 const source=[...i===2?[]:['我 刻 身·手 指 颤'],...i?['刻 字身 通 震']:[], '态 识·身 指 颤','态 身·手 指 颤','态 字身 通 震'].join('\n');
 const res=A.execute(A.parse(source));
 html('#p-tape',res.events.slice(-3).map((e,j)=>'<div class="p-tile"><code>'+['身识','手','全身'][j]+'　'+e.selected+'</code><strong>'+esc(e.value??'尚未写入')+'</strong><small>'+(e.origin?'取自 '+e.origin+' '+esc(A.channelCodes.get(e.origin))+(e.agency?'　·　我':'　·　外'):'无读数')+'</small></div>').join(''));
 pset('p-result',[
 '手路只写一笔。两处都能见到指颤，全身一项仍空着。',
 '第二笔改变了总名下最近可见的内容。读手仍见原来那一颤。',
 '单记全身一震，不能据此补写手指也动了。'
 ][i])
}
function agency(k){
 const p=A.parse(A.programs.find(v=>v.name==='发起').source);
 const m=A.execute(p,k?3:6),w=m.events.at(-3),t=m.events.at(-1);
 for(const b of $$('[data-agency]'))b.setAttribute('aria-pressed',String(+b.dataset.agency===k));
 pset('p-sw',String(w.agency));
 pset('p-agent-label',w.agency?'主动发出　·　我':'从外传来');
 pset('p-agent-src',p.frames[k?0:3].words.map(n=>A.hex(n,4)).join(' '));
 pset('p-action','开关　'+w.latch.join(' → ')+'　／　手路 '+t.origin+'　'+t.value+'　／　当前 '+m.agencyBit);
}
function pRoles(){
 const rows0=[['身识总名','态 识·身 指 颤','取最近一支'],['全身专名','态 字身 通 震','转义一层'],['同号字符','态 U+02E0 字 面','转义两层'],['汉字本体','字 身','只读「身」的字面']];
 html('#p-roles',rows0.map(([t,s,info],i)=>{
  let p=A.parse(s),f=p.frames[0],z=i===3?f.words:f.cells[1];
  return '<div><span>'+t+'</span><code>'+z.map(x=>A.hex(x,4)).join(' ')+'</code><span>'+info+'</span></div>'
 }).join(''))
}
function notePreview(){
 const target=$('#p-preview'),value=$('#p-text').value;
 target.classList.remove('perr');
 try{
  const {defaults,rows:q}=Y.parseNote(value);
  const z=q.length?q:[{context:defaults}];
  const ctxt=b=>Object.entries(b??{}).map(([k,t])=>k+('材式'.includes(k)?'「'+t+'」':t)).join('　');
  html('#p-preview',z.map(b=>'<div class="p-row"><span>'+esc((A.channelCodes.get(b.channel)??'')+' '+(b.flow??''))+'</span><div>'+esc(ctxt(b.context))+'</div></div>').join(''));
  pset('p-number',q.length?q.length+' 笔':'共用条件');$('#p-add').disabled=false
 }catch(e){target.classList.add('perr');target.textContent=e.message;pset('p-number','待改');$('#p-add').disabled=true}
}
function portRedraw(){
 if(!pReady||!d)return;
 selectPort(port);const ids=document.getElementById('p-choices');
 ids.replaceChildren('本件事件名',...rows.map(a=>{const id=document.createElement('span');id.textContent=a.id;return id}));
}
function portMount(){
 pReady=true;
 html('#p-root',A.channels.filter(x=>!x.parent).map(pBox).join(''));
 html('#p-body',A.channels.filter(x=>x.parent).map(pBox).join(''));
 const hash=()=>{if(location.hash.startsWith('#port/')){
  selectPort(location.hash.split('/')[1]?.toUpperCase());requestAnimationFrame(()=>$('#port').scrollIntoView({block:'start'}))
 }};
 $('#port').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.port){selectPort(b.dataset.port);try{history.replaceState(null,'','#port/'+port)}catch{}}
  if(b.dataset.pick!==undefined){
   pause();active=+b.dataset.pick;at=rows[active].t;focusRow();draw();$('.rail').scrollIntoView({block:'center'})
  }
  if(b.dataset.agency!==undefined)agency(+b.dataset.agency)
 });
 ['a','b','c'].forEach((x,j)=>$('#p-'+x).onclick=()=>runTouch(j));
 $('#p-text').oninput=()=>{notePreview();pset('p-report','')};
 $('#p-demo').onclick=()=>{$('#p-text').value=sample;$('#p-ids').value=portIds.join(' ');notePreview();pset('p-report','只恢复上面的文字。')};
 $('#p-add').onclick=()=>{
  try{
   const before=pStats(),ids=$('#p-ids').value.trim().split(/[,， \t　]+/).filter(Boolean),t=Y.attach(d,ids,$('#p-text').value);
   const f=Y.encode(t,data);
   pause();d=t;rows=d.events;sourceChange();tracks();focusRow();draw();
   pset('p-report','已写入 '+ids.length+' 项。文件 '+before+' → '+f.length+' 字节，载荷原封保留。点页首「保存意频」可另存。');
   selectPort(rows.find(o=>o.id===ids[0])?.channel??port)
  }catch(e){pset('p-report',e.message+'。原目录已保留。')}
 };
 $('#p-dl').onclick=()=>{
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([$('#p-text').value+'\n'],{type:'text/plain;charset=utf-8'}));
  a.download='意频.序境.txt';a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
 };
 $('#p-text').value=sample;runTouch(0);agency(1);pRoles();notePreview();portRedraw();
 addEventListener('hashchange',hash);hash()
}

mountPage();portMount();
})();