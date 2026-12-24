(()=>{
'use strict';
const A=globalThis.Assembly,{programs,rows,hex,label,safe,byOp,escapeCell,parse,execute,ask,bits,masks}=A;
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cc=r=>r.domain+' '+r.choice;
const pad=n=>String(n).padStart(2,'0'), ht=(s,z)=>q(s).innerHTML=z,txt=(s,z)=>q(s).textContent=z;
let pid=0,p,at=0,mode='grid',timer,selected=byOp.get('妙'),X=1,Y=0,phrase='',source='',isCustom=false;
const showOp=g=>g==='红零'?'零':g,red=g=>g==='刻'||rows[byOp.get(g)]?.group==='控制字';
const saved=new Map(),drafts=new Map(),aCell=(v,kind='span')=>'<'+kind+' class="cell'+(red(v)?' redcell':'')+([...showOp(v)].length>1?' pair':'')+'">'+esc(showOp(v))+'</'+kind+'>';
const link=t=>'<a href="#alphabet/'+rows[byOp.get(t)].id+'">'+aCell(t)+'</a>';
const char=(word,i)=>{if(i===1&&A.channelIds.has(word)){const id=A.channelIds.get(word);return '<span class="glyph channel" title="'+esc(word)+' · '+id+'"><small>'+(id==='02E0'?'字·':esc(word[0])+'·')+id+'</small><b>'+esc(word[2])+'</b></span>'}const c=i===0?showOp(word):word;if(c==='\u02e0')return '<span class="glyph"><small>02E0</small><b class="pair">ˠ</b></span>';return '<span class="glyph'+(i===0&&red(word)?' redcell':'')+(A.qraw(c)?' typq':'')+(i===0&&[...c].length>1?' twin':'')+'"><small>'+(A.qraw(c)?c[0]+'·':'')+esc(A.rawTel(c)?c.slice(2):label(c))+'</small><b'+(i===0&&[...c].length>1?' class="pair"':'')+'>'+esc(safe(c))+'</b></span>'};
const title={字:'取字本体',态:'读出',刻:'写入',识:'结果流',界:'划界',妙:'向外指',辨:'辨别',伦:'比较',疑:'复查',...RecordView.labels};
const shows=v=>v===null?'未取到':esc([...v].slice(0,14).map(escapeCell).join('')+([...v].length>14?'…':''));
function notice(v=''){txt('#info',v)}
function halt(){if(timer)clearInterval(timer);timer=null;txt('#play','连放')}
function displayRow(r,i){
 const f=p.frames[i],addr=f.offset,packet=r[0]==='字',ctrl=r[0].startsWith(':');
 const start='<button class="wordrow'+(ctrl?' ctrl':packet?' quoteLine':'')+'" data-n="'+(i+1)+'" aria-label="执行至 '+hex(addr,4)+'　'+(f.voluntary?'我 ':'')+esc(r.map(escapeCell).join(' ').slice(0,110))+'"><span class="addr">'+hex(addr,4)+(f.extra?'<small>+'+(f.extra.length/2)+'</small>':'')+'</span>';
 const end='<span class="ans">·</span></button>';
 if(ctrl)return start+'<span class="bytes">'+hex(f.words[0],4)+'</span><span class="ctrlop">'+esc(f.row[0])+'</span>'+end;
 const word=z=>hex(z,4);
 let cells=f.cells;
 if(packet){
   let body=Array.from(r[3]),values=f.cells[1];
   const spans=values.slice(0,8).map(n=>'<em>'+word(n)+'</em>').join('')+(values.length>8?'<em>…</em>':'');
   const code='<span class="bytes literal"><span>'+f.cells[0].map(word).join(' ')+'</span><span>'+spans+'</span></span>';
   return start+code+'<span class="glyphs bodyGlyphs">'+char('字',0)+'<span>'+body.slice(0,4).map(v=>char(v,1)).join('')+(body.length>4?'<i>…</i>':'')+'</span></span>'+end
 }
 const code=cells.map(t=>'<span>'+t.map(word).join('<wbr> ')+'</span>').join('');
 return start+'<span class="bytes">'+code+'</span><span class="glyphs">'+r.map((v,j)=>f.voluntary&&!j?'<span class="glyph redcell"><small>1110</small><b class="pair">我刻</b></span>':char(v,j)).join('')+'</span>'+end
}
function makeTable(){
 const bar=(addr,label,hexstr)=>'<div class="bookend"><span>'+hex(addr,4)+'</span><span>'+hexstr+'</span><b>'+label+'</b></div>';
 ht('#table',bar(0,'程序起点','00A2')+p.rows.map(displayRow).join('')+bar(p.words.length-1,'程序终点','00FE'));txt('#summary',p.rows.length+' 行　'+p.words.length+' 字');
 txt('#piece',isCustom?'我的试写':programs[pid].title);
 txt('#case',isCustom?'把改动再试一遍':programs[pid].title);
 txt('#expl',isCustom?'存为文本可带走外给的证据位。本次浏览切换各例，仍会保留改写。':programs[pid].note);
 q('#deep').href='../index.html#read/'+programs[pid].chapter;
 all('[data-tune]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tune===pid));
}
function portPlate(val,port,pre){
 const mountain=val==='青山',win=val==='白窗',t=mountain?'山':win?'窗':val?safe([...val][1]):'';
 const field=mountain?'<path fill="#187a5a" d="M0 54 28 19 47 33 79 8 140 62V90H0Z"/><path fill="#0a4c3b" d="M0 71 35 38 61 58 89 32 140 74V94H0Z"/><path fill="none" stroke="#d5ffe6" d="M42 38 79 8 110 36"/>':win?'<rect x="19" y="10" width="102" height="70" stroke="#ecf9ed" fill="#80948c" stroke-width="2"/><path d="M19 48H121M69 10V80" fill="none" stroke="#dff9ec" stroke-width="5"/>':'<text x="70" y="60" font-size="40" fill="#b9f7cb" text-anchor="middle">'+esc(t)+'</text>';
 return '<svg viewBox="0 0 374 207" role="img" aria-label="水滴本体与外界的连接"><defs><radialGradient id="dropgrad" cx=".36" cy=".2" r=".79"><stop stop-color="#bedbdf" stop-opacity=".7"/><stop offset=".22" stop-color="#43a58f" stop-opacity=".19"/><stop offset=".71" stop-color="#042c29" stop-opacity=".14"/><stop offset=".92" stop-color="#36987a" stop-opacity=".42"/><stop offset="1" stop-color="#ccc" stop-opacity=".48"/></radialGradient><clipPath id="dropclip"><circle cx="103" cy="92" r="76"/></clipPath></defs><g transform="translate(251 58) scale(.76)">'+field+'</g>'+
 (pre?'<g clip-path="url(#dropclip)"><g transform="translate(188 144) rotate(180) scale(1.22)">'+field+'</g></g>':'')+
 '<circle cx="103" cy="92" r="76" fill="url(#dropgrad)" stroke="#9ce1c8"/><path d="M48 60Q64 29 108 27" fill="none" stroke="#dffff6" stroke-width="5" stroke-linecap="round"/><path d="M106 157Q151 155 166 112" stroke="#74d3b0" fill="none" stroke-width="2"/>'+
 (port?'<path d="M188 92H247L238 87M247 92L238 97" stroke="#ef8d80" fill="none"/><rect x="203" y="51" width="29" height="29" stroke="#ef8d80" fill="#0e2119"/><text x="217.5" y="73" text-anchor="middle" fill="#ff998d" font-size="21">妙</text>':'')+
 '<text x="103" y="196" fill="#d1eade" font-size="15" text-anchor="middle">'+(pre?'合成所见':'水滴本体')+'</text><text x="304" y="196" fill="#a9c8b5" font-size="15" text-anchor="middle">'+(val?'外景　'+esc(t):'尚未接景')+'</text></svg>'
}
function lampSource(hexs,sizes) {
 const rows=['刻 电 绿 态'],config=A.clockConfig(undefined,sizes);
 const trace=A.concentrationCheck('量表@'+hexs),clock=A.displayClock(trace,config);
 for(let i=2;i<=hexs.length;i+=2){
  const item=' 烟 量 表 @'+hexs.slice(0,i);
  const next=clock.slots[i/2-1].request;
  rows.push('态 电 绿 态','刻'+item,'态'+item,'警 烟 验 瞬'+(next?' @'+next.bytes.slice(8).match(/..../g).map(z=>z.slice(-2)).join(''):''))
 }
 return rows.join('\n')
}
function lampPlate(e){
 const {pulses,confirmed,data}=e;
 const x=i=>data.length===1?189:31+320*i/(data.length-1),y=v=>148-13*v;
 let out='<g fill="#b9c7c0" font-size="12">';
 for(let v of [2,4,7]){
  out+='<path d="M26 '+y(v)+'H360" stroke="#47534c" stroke-dasharray="4 4"/><text x="7" y="'+(y(v)+4)+'">'+v+'</text>';
 }
 out+='<polyline fill="none" stroke="#d5ebe1" stroke-width="1.4" points="'+data.map((v,i)=>[x(i),y(v)].join(',')).join(' ')+'"/>';
 data.forEach((v,i)=>{
  let alarm=pulses.includes(i+1),ring=confirmed.includes(i+1);
  out+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(alarm||ring?4.1:2.8)+'" fill="'+(alarm?'#ff7765':ring?'#6df1b2':'#d5ebe1')+'"/>';
  if(alarm)out+='<path stroke="#ff7664" stroke-width="3" d="M'+x(i)+' 7V22"/>';
  if(ring)out+='<circle stroke="#6df1b2" fill="none" stroke-width="1.5" cx="'+x(i)+'" cy="'+y(v)+'" r="8"/>';
  if(data.length<=19)out+='<text x="'+x(i)+'" y="161" text-anchor="middle">'+(i+1)+'</text>'
 });
 return '<svg viewBox="0 0 380 199" role="img" aria-label="浓度预警模型，预警 '+pulses.length+' 次，声警 '+confirmed.length+' 次">'+out+'<text x="23" y="190" fill="#ff8678">红字　'+pulses.length+' 次</text><text x="147" y="190" fill="#7ae9ac">声警　'+confirmed.length+' 次</text><text x="268" y="190">采样序号</text></g></svg>'
}
function pairPlate(s){
 let matrix=s.counts,lines='<path stroke="#495950" stroke-width="1" d="M40 26V156H349M40 91H349"/>';
 for(let i=0;i<5;i++){
   const x=50+i*70;
   const phi=['0','π/2','π','3π/2','2π'][i];
   lines+='<path stroke="#30443a" stroke-dasharray="3,5" d="M'+x+' 26V156"/><text x="'+x+'" y="178" fill="#bed0c6" font-size="13" text-anchor="middle">'+phi+'</text>';
 }
 for(let [j,col]of [[0,'#72efaa'],[1,'#ff897d'],[2,'#e3ede7']]){
   let pts=[];
   for(let i=0;i<5;i++)pts.push([50+i*70,156-1.3*(j<2?matrix[2*(i%4)+j]:s.means[i%4])]);
   lines+='<polyline fill="none" stroke="'+col+'" stroke-width="'+(j===2?1.3:2.1)+'" points="'+pts.map(q=>q.join(',')).join(' ')+'"/>'+pts.map(q=>'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+(j===2?2.5:3.5)+'" fill="'+col+'"/>').join('')
 }
 return '<svg viewBox="0 0 374 210" role="img" aria-label="按标记分两组后再看合计">'+lines+'<g fill="#a8b9ae" font-size="12" text-anchor="end"><text x="32" y="31">100</text><text x="32" y="96">50</text><text x="32" y="161">0</text></g><g text-anchor="middle" font-size="13"><text x="95" y="202" fill="#72efaa">正组</text><text x="189" y="202" fill="#ff897d">负组</text><text x="285" y="202" fill="#e3ede7">合计百分比</text></g></svg>'
}
function iceView(m){
 const v=m.events.findLast(k=>k.op==='界'),j=m.events.at(-1);
 const liquid=v?.target.startsWith('液'),x=v?.result,point=j?.source==='外指',ink=x==null?'#b4bdc3':x?'#a1f4c6':'#f7a09a';
 const wide=x===1,w=wide?144:65;
 return '<svg viewBox="0 0 374 200" role="img" aria-label="冰在当前判据下'+(x==null?'未决':x?'在界内':'在界外')+'"><defs><linearGradient id="wat" x2=".8" y2="1"><stop stop-color="#b0edd9"/><stop offset="1" stop-color="#339c81"/></linearGradient></defs>'+
 '<g font-size="13" text-anchor="middle" fill="#c4dbd1"><text x="187" y="21" letter-spacing="3">'+(v?(liquid?'按液态水划界':'按物质划界'):'读入同一份材料')+'</text>'+
 '<ellipse cx="'+(wide?187:105)+'" cy="105" rx="'+w+'" ry="64" fill="#68cfae0c" stroke="'+ink+'" stroke-width="1.4" '+(x==null?'stroke-dasharray="4 5"':'')+'/>'+
 (point?'<path d="M142 105H231m-7-5 7 5-7 5" fill="none" stroke="#f6a08f"/><text x="188" y="95" fill="#ffad96">妙</text>':'')+
 '<path d="M104 62C99 77 81 88 81 105a23 23 0 0 0 46 0C127 88 111 77 104 62" fill="url(#wat)"/><path d="M266 71l26 10v32l-26 12-26-12V81z" stroke="#c2eaff" fill="#598ea8"/><path d="m240 81 26 11 26-11-26-10z" fill="#caeff6"/><path d="m240 81 26 11v33l-26-12z" fill="#81bcce"/><path d="M89 106q0 11 11 14" stroke="#d8fff0" fill="none" stroke-width="2"/>'+
 '<text x="104" y="149">水滴</text><text x="266" y="149">冰</text><text x="187" y="190" fill="'+ink+'">'+(point?'界外 · 已外指':v?(x==null?'未决 · 接口关闭':wide?'界内 · 保留':'界外 · 可外指'):'待划界')+'</text></g></svg>'
}
function quoteView(e){
 const b=A.inspectBody(e.body),s=Array.from(e.body);
 const bar=s.slice(0,4).map(c=>'<span><b>'+esc(safe(c))+'</b><small>'+A.transferSymbol(c).map(v=>hex(v,4)).join(' ')+'</small></span>').join('');
 return '<div class="bodyPlate"><div class="bodyHead"><span>'+b.head.map(v=>hex(v,4)).join('  ')+'</span><b>字</b></div><div class="bodySample">'+bar+(s.length>4?'…':'')+'</div><p>正文 '+b.size+' 字'+(b.size===s.length?'':'　·　'+s.length+' 个标量')+'</p></div>'
}
function specialView(m,e){
 const place=m.scene['滴']==='圆水'&&!!e,test=e?.test;
 const gl=q('#glass');
 if(e?.record){
  gl.classList.add('special');ht('#special',RecordView.draw(e));txt('#dev',e.source==='验据'?'取舍记录　/　判据':'前后两窗　/　进程');return
 }
 if(e?.op==='字'){
  gl.classList.add('special');ht('#special',quoteView(e));txt('#dev','取字本体　/　FF0F');return
 }
 gl.classList.toggle('special',place||!!test||!!e?.lamp);
 if(place&&m.scene['冰']){
  ht('#special',iceView(m));txt('#dev','冰与水　/　同物异界')
 }else if(place){
  const atRead=m.events.findLastIndex(v=>v.op==='刻'&&['滴','景'].includes(v.name));
  const port=m.events.findLastIndex(v=>v.pointer?.port==='景')>Math.max(atRead,m.events.findLastIndex(v=>v.op==='界'||v.op===':隔')),valid=m.events.findLastIndex(v=>v.projection?.[1]===m.scene['景'])>atRead;
  ht('#special',portPlate(m.scene['景'],port,valid));txt('#dev','水滴　/　外界换接示意')
 }else if(e?.lamp){
  ht('#special',lampPlate(e.lamp));txt('#dev','浓度判据　/　理论模型')
 }else if(test){
  ht('#special',pairPlate(test));txt('#dev','按标记分组　/　构拟频数')
 }else ht('#special','')
}
function ctrlSpeak(e){
 const hold={
 '无原判':'本层还没有同名的【辨】留下可复核的判断。再次询问需要先保留原判。',
 '缺对照':'本页须先在另一位置读到两项处置。此刻缺据，不能把它当作一次退域。',
 '同条件':'两次记录所用条件相同，还无从比较怎样取舍。',
 '重问':'仍是上次采用的两笔材料。这是一次重复调用。没有新的依据，层深不变。',
 '同处置':'条件虽变，两边给出的处置相同。没有显示新的区别，层深不变。',
 '察未定':'还有一项处置未定。保留未决，原来的判断仍可核对。',
 '退域':'把偏移 '+(e.prior!=null?hex(e.prior,4):'')+' 处的原判作为整体，比较另两项条件下能否采用。更换条件，取舍也变。此刻层深为 '+(e.depth||0)+'。',
 '界内':'在这条判据下，所问对象归入本体。此时【妙】不能把它当外物换掉。',
 '界外':'在这条判据下，所问对象留在界外。【妙】现在可以指向它，原有记录保持不动。',
 '止内':'上一步判在界内。【妙】没有开出接口。试换一种判据再读。',
 '待界':'先用【界】作出明确的界外判定。没有读数或结论未决，都不授予换接资格。',
 '未决':'现有材料不足，界内、界外都未判定。原先开的口也随之关闭。',
 '外指':'开一个向外的接口。此处的【妙】指向「'+esc(e.pointer?.port??'')+'」位。这个字既不写水，也不把窗或山写进水里。',
 '对校':e.result?'用这次读数核对所给参照，二者相符。再有改写，须重新读出。':'读到的内容不合要求。保留差异，若需更改须另用【刻】。',
 '定序':e.result?'本次先读本体，后读外景。记录这两次读出的地址。':'当前两项读数次序不合。',
 '合成':e.projection?'把「'+shows(e.projection?.[0]??null)+'」与外部的「'+shows(e.projection?.[1]??null)+'」合看。滴位的原记录保持不动。':'定序条件未满足，暂不合成。',
 '缺接口':'未找到指向该位的接口。先划界，再向界外使用【妙】。',
 '缺读':'位置刚改写，或尚未取得当前读数。旧的凭据不能用来合成新景。',
 '待校':'这两次读数还没有全部通过【校】。',
 '待序':'先用【序】核对当前两次读出的先后。',
 '缺量':'未取得有效的浓度表。读入一至六十四个 00 至 09 的采样值。',
 '验瞬':e.lamp?('第 '+e.lamp.data.length+' 点'+(e.result?'触发预警':'没有新预警')+'。红点标触发。一次完整的控制字可以跨过若干采样格。'):'',
 '验浓':e.lamp?('预警位置　'+(e.lamp.pulses.join('、')||'无')+'。声警确认　'+(e.lamp.confirmed.join('、')||'无')+'。本例只用无量纲的构拟读数。'):'',
 '缺表':'缺少有效的四相位分组表，无法判定是否有警。',
 '核表':e.result?'两组的总数仍相等，但相位转过半周，正负两组没有换位。【警】标出失配。':'分看两组，起伏相反。合看仍各占一半。四处符合本例约定，【警】答 0。'
 };
 if(e.record||e.source==='缺记录')return RecordView.why(e);
  if(e.source==='核表'&&e.result&&e.test?.means.some(v=>v!==50))return '合计百分比随相位改变，与此处给定的验收条件不合。';
 return hold[e.source]||'';
}

function showFrame(m,e){
 let [op,name,prop,c]=p.rows[Math.max(at-1,0)],d=m.scene[name],ks=Object.keys(m.scene);
 if(d===undefined&&ks.length&&!e?.overlay)d=m.scene[ks.at(-1)];
 const r=d?[...d]:[],b=d?true:false,col={绿:'96,255,151',红:'255,87,65',白:'238,246,241',青:'106,241,218'};
 const gl=q('#glass');gl.style.setProperty('--glow',col[r[0]]||'194,240,215');
 gl.dataset.type=name==='柱'||(!d&&e)?'post':'lamp';
 const qword=b?r.slice(1,7).join(''):'',qtag=A.rawTel(qword)||A.qraw(qword)||qword==='P+8000';
 txt('#phosphor',b?safe(qtag?qword:r[1]):(e?.overlay?'':e?safe(e.op):''));
 gl.classList.toggle('project',qtag);
 const grey=name==='图'&&/^灰格@(?:[0-9A-F]{2}){1,24}$/.test(d||'');
 gl.classList.toggle('grey',grey);
 ht('#vals',grey?d.slice(3).match(/../g).map(x=>'<i style="background:#'+x.repeat(3)+';color:'+(parseInt(x,16)<126?'white':'black')+'">'+x+'</i>').join(''):'');
 txt('#dev',qword==='P+8000'?'常量指针　/　80 00':qtag?(qword[0]==='Q'?'线路转存':'原样转存')+'　/　'+qword:grey?'灰度　/　每点一字节':b?'显示　/　'+safe(m.scene[name]?name:ks.at(-1)):(e?'判别　/　'+safe(name):'尚未写入'));
 if(e?.overlay)txt('#dev','发令　态　→　'+(e.overlay[1]===null?'未取得':('覆格　'+safe(e.overlay[1])))+'　/　第 '+m.events.filter(z=>z.name===name&&z.op==='态').length+' 读');
 txt('#pulse',e?hex(e.offset,4):'—');
 const list=m.events.filter(z=>z.op==='刻'&&z.name===name).map(z=>[...z.value][1]).join('');
 ht('#trail',name==='柱'&&list?Array.from({length:7},(_,i)=>'<span style="padding-top:'+((i*37)%91)+'px">'+esc(list.slice(-5).repeat(5))+'</span>').join(''):'');
 ht('#cells',ks.length?ks.slice(-4).map(k=>'<span>'+esc(safe(k))+'　'+shows(m.scene[k])+'</span>').join(''):'<span>'+(e?'无场景写入':'待执行')+'</span>');
}
function showResult(m){
 const e=m.events.at(-1);
 showFrame(m,e);specialView(m,e);
 let s='',d='';
 if(e&&e.source==='空位'){
  ht('#result','<h2>空字模　0000</h2><p>部件关闭。无读写、无返回，两灯都暗。空位由记录器补记，原先存放的材料仍在。</p><p class="detail">0000　·　不发出指令</p>');
  txt('#phosphor','');txt('#dev','无供能　/　无信号');
 }else if(e&&e.source==='控制'){
  const rule=e.op===':隔'?'重新起算两读。已有场景与未截取的读写记录照旧保留。':e.op===':停'?'0002 在这里暂停连放。继续可从下一行接走。要查运动是否暂歇，另发 F110【停】。':e.op===':入 00'?'0001 入梦。主要意识系统关闭，次要意识系统接手读写。':e.op===':出 00'?('00FF 结束第 '+e.wake.before+' 层梦流。观察端收到 0FFF【醒】。'+(e.wake.main?'最后一层已结束，主系统重新接手。':'外面还有 '+e.wake.after+' 层梦，次系统仍在运行。')):e.op.startsWith(':入')?'另起一层读数，允许当前域、读写、结果与控制。上一层的读数暂存。':'取回外层的读数。域内写过的字仍留在原处。';ht('#result','<h2>控制　'+esc(e.op)+'</h2><p>'+rule+'</p><p class="detail">占 '+p.frames[at-1].size+' 个机字　·　另列流程标志</p>');
 }else if(e){
  let op=e.op,o=byOp.get(op),r=rows[o],n=esc(escapeCell(e.name)),v=shows(e.target);
  if(op==='字'){
    const w=A.inspectBody(e.body),count=Array.from(e.body).length;
    s='取「'+shows(e.body)+'」作一个整体。'+(w.size===1?'省去长度字，【字】只管紧随的一字。':'【字】管 '+w.size+' 个机字。'+(w.size!==count?'换页标志也占一字。':'')+'到此收口，下一行恢复按操作号读。');
    if(e.body==='智能小猫')s='红字【字】一次读完「智能小猫」。FE04 报出正文有 4 字。连同长度字和控制字，这一行经过 6 个地址。';
    if(e.body==='润')s='6DA6 单独转存「润」。冠以【字】，便取得「润」这个字本身。下一行换用 0A05，才调用【润】。';
    if(e.body==='×')s='取出乘号的字形。只存 A5D7 不调用运算，FFFE 只记录【×】的到达。';
    if(e.body==='润态刻警'||e.body==='态刻')s='这些字放在正文里。读到「态」不会访问场景，读到「刻」也不写入。整包只返回这一段文字。';
    d='正文 '+w.size+' 字　·　全行 '+p.frames[at-1].size+' 字　·　下址 '+hex(e.offset+p.frames[at-1].size,4);
  }else if(op==='刻'){
    s='把「'+v+'」写到'+n+'位。'+(e.target.endsWith('态')?'末格的“态”是这次写下的字。':'末格只取字面。')+'是否写对，留给另一次读出。';
    d='操作号 '+cc(r)+'　·　全行 '+p.frames[at-1].size+' 字';
    const token=p.rows[at-1][3];if(p.frames[at-1].extra)s='把附带的 '+(p.frames[at-1].extra.length/2)+' 字节连同标记写入「'+n+'」位。写入以后，仍须另读一次才能核对。';if(A.rawTel(token)){s='保留转存字 '+token.slice(2)+'。它可显示为「'+esc(safe(token))+'」，此刻没有取它的意义。';d='转存　·　'+token}else if(token==='P+8000'){s='写入一个指针字。要取得数字，须另行解指。';d='80 00　·　指向数字零'}else if(A.qraw(token)&&token[0]==='D'){s='原样转存字节 '+token.slice(-2)+'，借“'+safe(token)+'”显示。保留数据，不执行线路。';d='AF'+token.slice(-2)+'　·　'+token}else if(A.qraw(token)){const g=A.decodeGate(parseInt(token.slice(-2),16));s='存入线路字节 '+token.slice(-2)+'。显示为“'+safe(token)+'”，只据标记解码，可另行试算。';d='A4'+token.slice(-2)+'　·　'+token+'　→　'+g.op+' ('+[g.p,g.s,g.v].join(', ')+')'}
  }else if(op==='态'){
    s=e.value===null?'还没有写过'+n+'位。缺一项读数，不能把未取得记成 0。':'从'+n+'位读得「'+shows(e.value)+'」。'+(e.result?'与所问的「'+v+'」相符。':'问的是「'+v+'」，所以答 0。读出成功，内容不同。');
    if(e.source==='解指')s=e.resolved===0?'本次沿 80 00 解指，取得数字 0。下一行再用 06 04 判它是不是零。':'原位未有指定指针，不能取得数字。字符 0 也不等于指针。';
    if(e.overlay[1]!==null&&['电','窗'].includes(e.name))s+=' 同一格先显发令字“态”，再由返回的“'+esc(safe(e.overlay[1]))+'”覆盖。';
    d='首格 '+label(op)+'　·　操作号 '+cc(r)+'　·　末格 '+label(p.rows[at-1][3]);
    if(p.rows[at-1][3]==='×'&&e.value!==null){
     if(e.result)s='这一读核对的是乘号字形，末格 FF0F A5D7。没有执行乘法，也没有记录外来的 FFFE。';
     else if(e.value.slice(1)==='T+A5D7')s='显示同为「×」，却未命中。场景里存的只有 A5D7，本次要的是 FF0F A5D7。再看下面两行。';
     d='字形 U+00D7　·　转存 A5D7　·　取字 FF0F A5D7'
    }
  }else if(op==='识'){
    s=e.span.length?'截取'+n+'位这段读写。共 '+e.span.length+' 项，逐项与「'+v+'」核对，得到 '+A.bits(e.hits)+'。截取没有再读一次'+n+'位。':'这个名字下还没有新的读写。空段同一个 0 的含义不同。';
    d=e.span.map(a=>esc(a[1])+shows(a[2])).join('　→　')||'未留读写';
  }else{
    const str=op==='妙'&&e.pointer?('只传性状，丢了一处分别。'+(e.pointer.where.length?'请回看 '+e.pointer.where.map(z=>hex(z,4)).join(' 和 ')+'。':'')+'【妙】指向【??】，没有代填所指。'):
      op==='妙'&&e.result===0?'本次未标记。两路所得可同样分明，也可能一开始就没有分别。':
      op==='辨'&&e.source==='两读'&&e.result!==null?'以「'+v+'」为准，两次读出'+(e.result?'的回答不同。':'同答。都不符合，仍可能读到两个不同的字。'):
      '先问“'+r.x+'”，再问“'+r.y+'”。'+(e.result===null?'依据不足，保留待查。':(e.result?'本项通过。':'本项未通过。')+r.contrast+'。');
    s=e.source==='未解指'?'未取得有效的解指结果。看见指针或字符 0 都不能代答。':e.source==='据值'?'已取到数字 0。两问都成立，判定为零。':ctrlSpeak(e)||str;
    d=e.source+'　'+e.bits+'　→　'+(e.result===null?'待查':e.result)+'　·　答表 '+r.table;
    if(e.record)d+='　·　字址 '+hex(e.read,4)+' 读回';
    if(op==='觉')s+=' 这项取当事人的报告。认出自己在梦里，仍可留在梦中。';
  }
  if(e.source==='验瞬'){
     const i=e.lamp.data.length,seen=m.replies.find(w=>i>=w.start&&i<w.end);
     const evt=e.reply;
     if(evt){
       s+=' 这一包共 '+evt.size+' 字，字头【警】。第 '+evt.start+' 格只返回一次，占 '+evt.ticks+' 格。';
       d=evt.bytes.length<=100?evt.bytes.match(/..../g).join(' '):evt.bytes.slice(0,64).match(/..../g).join(' ')+' … 共 '+evt.size+' 字';
     }else if(e.result)s+=' 只查触发，未给受控信息块。';
     if(seen){
       const step=i-seen.start;
       s+=' 本格'+(step?'接续显示':'起显')+'【警】，第 '+(step+1)+' / '+seen.ticks+' 格。';
       if(!evt)d='本格处理　'+seen.bytes.slice(step*16,step*16+16).match(/..../g).join(' ');
     }
     d='预警累计返回 '+m.replies.filter(v=>v.start<=i).length+' 个控制字　·　'+d;
  }
  if(e.channel){
   const z=e.channel,origin=e.origin?A.channelCodes.get(e.origin):'';
   if(op==='态'&&e.origin&&e.origin!==z.id)s='汇看身识，最近一笔在「'+esc(origin)+'」。这一笔读得「'+shows(e.value)+'」，'+(e.result?'与所问相合。':'与所问不同。')+'总名没有另存副本。';
   const route=z.words.match(/..../g).join(' ')+(z.escaped?'　【字】限名格':'');
   const label=e.agency==null?'':(e.agency===1?'　·　发起 1，我主动发出':'　·　发起 0，外部传来');
   d=esc(route)+'　·　'+esc(z.scope)+label+(e.latch?'　·　现已回零':'')+'　<a href="../yipin/index.html#port/'+z.id+'">查通道 ↗</a>';
  }
  ht('#result','<h2>'+aCell(op)+esc(title[op]||r.group)+'<a href="#alphabet/'+r.id+'">查两问 ↗</a></h2><p>'+s+'</p><p class="detail">'+d+'</p>');
 }else ht('#result','<h2>从第一个字开始</h2><p>先看首格，再看它作用于何处。按「单步」执行一行，也可在左侧点选任一行，直接看到这一行结束后的结果。</p><p class="detail">FFFF　·　【刻】写入</p>');
 const active={rows:p.rows.slice(0,at)},bytes=A.gateDump(active);
 q('#rawprobe').hidden=!bytes.length;
 if(bytes.length){
  const h=q('#wires').value;
  const steps=A.simulate(bytes,h);
  ht('#decoded',bytes.map((n,i)=>{const g=A.decodeGate(n);return '<span>'+hex(n)+'　'+safe('Q+50'+hex(n))+'　'+g.op+' ('+[g.p,g.s,g.v].join(', ')+')　'+steps[i]+' → '+steps[i+1]+'</span>'}).join(''))
 }
 txt('#cnt',m.events.length+' / '+p.rows.length);
 ht('#log',m.events.map(a=>'<div><strong>'+hex(a.offset,4)+'</strong>　'+(a.latch?.[1]?'我·':'')+esc(a.op+a.name)+'　'+(a.value===undefined?'':shows(a.value)+'　')+a.source+' '+(a.bits||'')+(a.span?' '+bits(a.hits):'')+(a.pointer?' → 【??】':'')+'</div>').join('')||'尚未执行');
}
function seek(to,scroll=true){
 at=Math.min(Math.max(0,to),p.rows.length);
 const m=execute(p,at);
 const items=all('.wordrow');
 items.forEach((z,i)=>{
  z.classList.toggle('on',i===at-1);z.classList.toggle('past',i<at-1);
  z.setAttribute('aria-pressed',i===at-1);
  const e=m.events[i];
  qRow(z,'.ans',!e?'·':e.source==='控制'||e.source==='空位'?'—':e.op==='刻'?'<i>写</i>':e.op==='识'?('['+e.span.length+']'):e.pointer?'<i>↗</i>':e.result===null?'?':e.result?'<i>1</i>':'0');
 });
 txt('#pos',pad(at)+' / '+pad(items.length));q('.progress>div').style.width=(100*at/items.length)+'%';
 q('#back').disabled=q('#reset').disabled=!at;q('#last').disabled=q('#next').disabled=at===items.length;
 if(at===items.length||p.rows[at-1]?.[0]===':停')halt();
 showResult(m);
 if(scroll){
  const v=q('#table'),z=items[Math.max(0,at-1)];
  const delta=z.getBoundingClientRect().top-v.getBoundingClientRect().top;
  if(at===0)v.scrollTop=0;
  else if(at===items.length)v.scrollTop=v.scrollHeight;
  else if(delta<0||delta+z.offsetHeight>v.clientHeight-2)v.scrollTop+=delta-z.offsetHeight*1.2;
 }
}
function qRow(z,key,t){let n=z.querySelector(key);if(n.innerHTML!==t)n.innerHTML=t}
function changeMode(next,refresh=false){
 halt();if(mode!=='grid'&&!refresh)drafts.set(mode,q('#src').value);
 mode=next;all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
 q('#grid').hidden=mode!=='grid';q('#editor').hidden=mode==='grid';q('#editor').dataset.mode=mode;q('#kbd').hidden=mode==='bytes';
 txt('#error','');notice();
 for(let b of ['saveSrc','saveBin','load'])q('#'+b).disabled=mode!=='grid';
 if(mode!=='grid'){
  const isBytes=mode==='bytes';
  q('#src').value=drafts.get(mode)??(isBytes?A.listing(p):source);
  txt('#tip',isBytes?'从 00A2 到 00FE，每字四位十六进制，按整字分隔。反编不含外给证据。':'普通行四格。试写「我 刻 身·手 指 颤」「态 识·身 指 颤」「态 字身 通 震」。取字可写「字 智能小猫」或「字 U+0041,U+0020,U+0042」。外给两问可添 10 或 1?，附料用 @00FE00。末格 P+8000 指向数字零，Q+5046 转存线路，D+5046 存原字节，U+5046 存普通字。独行写 :空、:入 00、:出 00、:隔、:停。可用 // 注释。');
  txt('#compile',isBytes?'反编并对读':'编译并对读');
 }else requestAnimationFrame(()=>seek(at))
}
function install(data,src,i,custom){
 execute(data);halt();drafts.clear();p=data;source=src;isCustom=custom;makeTable();changeMode('grid',true);seek(i);
}
function example(id){
 if(mode!=='grid')drafts.set(mode,q('#src').value);
 if(p&&(isCustom||drafts.size))saved.set(pid,{p,source,at,mode,custom:isCustom,drafts:new Map(drafts)});
 pid=id;let t=programs[id],old=saved.get(id);
 if(old){install(old.p,old.source,old.at,old.custom);for(const k of old.drafts)drafts.set(...k);changeMode(old.mode,true)}
 else install(parse(t.source),t.source,t.start,false);
}
function compile(){
 try{
  let z=q('#src').value,raw=mode==='bytes',d=raw?A.parseHex(z):parse(z);
  install(d,raw?A.decompile(d):z,0,true);notice('已装入　'+d.words.length+' 字');
 }catch(e){txt('#error',e.message)}
}
function save(bin){
 const url=URL.createObjectURL(new Blob([bin?new Uint8Array(p.bytes):source],{type:bin?'application/octet-stream':'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='凝实-'+(isCustom?'试写':programs[pid].name)+(bin?'.bin':'.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 if(bin&&p.evidence.size)notice('机字流不含外给证据，请另存文本');
}
let machineWidth=4;
function machine(r){
 const choices=[4,5,6,16],code=A.extend(parseInt(r.id,16),machineWidth);
 return '<div class="widthpick"><div><strong>意识机</strong>'+choices.map(v=>'<button data-width="'+v+'" aria-pressed="'+(v===machineWidth)+'">'+v+' 位</button>').join('')+'</div>'+
 '<samp><span>'+code.slice(0,-4)+'</span>'+code.slice(-4)+'</samp><small>'+(1n<<BigInt(machineWidth*4)).toLocaleString('en-US')+' 个地址　·　每位为一位十六进制数</small>'+
 '<p>切换位数可看左侧补零。原地址和职分不动。运行区与文件使用四位机，内容格可独立容纳完整的 Unicode 标量。</p></div>';
}
function drawTrace(){
 let r=rows[selected],op=r.label,mask=r.table,ans=ask(op,[X,Y]),xy=bits([X,Y]);
 const test=(k,x,y)=>'<div class="test"><b>'+k+'</b><span>'+esc(y)+'</span><div>'+[0,1,null].map(z=>'<button type="button" data-bit="'+k+'" data-value="'+(z??'?')+'" aria-pressed="'+(x===z)+'">'+(z===null?'待查':(z?'是':'否'))+'</button>').join('')+'</div></div>';
 let show='<h2>'+aCell(op)+r.group+'<span>'+(r.scope==='*'||r.scope!==r.domain?'专址 '+r.id:'域 '+r.domain+'　项 '+r.choice)+'</span></h2><p class="fine">'+r.contrast+'。据'+({规:'既定规约或记录',述:'当事人自己的陈述',判:'复认、选择或任务表现',测:'可测的变化',形:'可见的字形'})[r.track]+'。</p>';
 show+=machine(r);
 if(r.id==='0FFF')show+='<p class="fine">只收不发。下方核对一份结束记录，不发出醒来的命令。0001 开始本层，00FF 终止本层，观察端才登记 0FFF。梦中自报、暂时无信号均不计。</p>';
 show+=test('x',X,r.x)+test('y',Y,r.y);
 show+='<div class="repl">'+[...mask].map((a,i)=>'<span class="'+((X===null||X===(i>>1))&&(Y===null||Y===(i%2))?'in':'')+'"><small>'+i.toString(2).padStart(2,'0')+'</small>'+a+'</span>').join('')+'</div>';
 const moves=A.circuit(mask,xy);
 show+='<div class="answer"><h3>'+xy+'　→　'+(ans===1?'答是':ans===0?'答否':'待查')+'</h3>';
 if(moves.length){
  show+='<p>从 '+xy+'0 起，依次执行 <strong style="font-family:var(--mono);color:var(--jade)">'+masks[mask]+'</strong>。A 表【态】，B 表【刻】。末格记答。</p><div class="steps">'+moves.map(m=>'<span><b>'+(m.word||'起')+'</b>'+m.state+'</span>').join('')+'</div>';
 }else show+='<p>将待查处的可能取值都试过。'+(ans===null?'答案不同，尚不能决定。':'两路答案一样，这道题已经可以决定。')+'</p>';
 show+='<p>这条短式只合成两项回答。'+(['态','刻','识'].includes(rows[selected].label)?'此处查执行的证据。运行页还须实际执行或取得结果。':'是否具备相应条件，仍须向原材料查证。')+'</p></div>';
 show+='<button id="carry" class="accent">'+(op==='醒'?'观察第 8 行的来码':['态','刻','识','界','字'].includes(rows[selected].label)?'在原例中试用':'带入改写')+' ↗</button>';
 if(r.group==='控制字'){
   const series='凝化觉绝'.includes(op)?'换准':'停蓄收寂'.includes(op)?'收势':'';
   const ix=series?programs.findIndex(t=>t.name===series):op==='字'?programs.findIndex(t=>t.name==='字面'):op==='界'?19:op==='警'?11:op==='异'?10:['妙','校','序','合'].includes(op)?9:op==='红零'?11:-1;
   show+='<p class="fine">红字给出控制条件。灯面只显字头，随一个控制字返回的信息块可长可短。'+(op==='红零'?'用「红零」输入这项归零请求。要给一个数位写零，仍须执行写入。':'若用两问直接试算，仅计算判据，不改变其他记录。')+'</p>';
   if(ix>=0){
    const line=programs[ix].source.split('\n').findIndex(v=>v.startsWith(op+' '))+1;
    show+='<a class="link" href="#run/'+ix+(line?'/'+line:'')+'">到「'+programs[ix].name+'」看实际执行 ↗</a>';
   }
   if(series)show+='<a class="link" href="../atlas/index.html#control/'+r.id+'">改变原始记录，观察四项结果 ↗</a>';
  }ht('#trace',show);
 all('[data-select]').forEach(z=>z.classList.toggle('pick',z.dataset.select===rows[selected].id));
}
function choose(i){if(!Number.isInteger(i)||i<0||i>=rows.length)i=byOp.get("妙");selected=i;X=1;Y=rows[i].table==='0001'?1:0;drawTrace()}
function catalog(){
 let html='';
 for(let group of new Set(rows.map(r=>r.group))){
  html+='<div class="group'+(group==='控制字'?' controlgroup':'')+'"><h3>'+group+'</h3><div>'+rows.filter(r=>r.group===group).map(r=>'<button data-select="'+r.id+'"'+(r.label==='刻'?' class="writecell"':'')+'><small>'+r.domain+' '+r.choice+'</small>'+showOp(r.label)+'</button>').join('')+'</div></div>'
 }
 ht('#catalogue',html);
 const route=(t,ids,s)=>'<h3>'+t+'</h3><div class="access">'+ids.split(' ').map(link).join(' › ')+'</div><p>'+s+'</p>';
 ht('#routes','<h2>怎样读这张图</h2>'+
  route('一次转移','想 游 梦 醒','【醒】只记原来一层梦流的结束。图心还有两处常见的入口，并非只许由这两处入梦。')+
  route('两条弧的末段','酥 爆 掉','先已松解，内部骤然崩开，原来维持的那一段是否就此终止，还要另查。')+
  route('换到右侧','寸 冲 炸','到极小余地上再进，蓄力向外。不能仅凭声量判断最后一项。')+
  route('一格中的两件事','有 不是 無 零 验空','依次换问题。格内写零，仍有一个数。格子空着，写字的位置也还在。')+
  route('什么时候能再问','伦 疑 辨 明 确','回到同一个比较活动，内部的候选和判断依据却可能已经改变。')+
  route('汇编的底部','态 刻 识','可单读、单写或先后做。取哪一段结果，须把位置和范围一同指明。')+
  route('形与势','凋 寂','形的消退和余势的止息可在不同的时刻到来。')+
  route('向外取景','妙 校 序 合','每一项另据最新的读数。外界尚未指明时，以【??】标出所指。')+
  route('复核分组','警 异 限 止','先说明检查哪一项关系，再决定发现差异后如何处置。')+
  '<a class="link" href="overview.svg" download="凝实-基本操作字系统.svg">保存矢量图 ↓</a>');
}
function page(){
 const [k,id,blockSizes,dt]=location.hash.slice(1).split('/'),v=['run','alphabet','map'].includes(k)?k:'run';
 halt();
 all('main>section').forEach(s=>s.hidden=s.id!==v);
 all('[data-home]').forEach(a=>a.classList.toggle('on',a.dataset.home===v));
 if(v==='alphabet')choose(id===undefined?selected:rows.findIndex(r=>r.id===id));
 if(k==='source'&&id){
   try{
     if(id.length>160000)throw Error('长程序请改用本地源行文件。');
     const s=decodeURIComponent(id),d=parse(s);if(!d.rows.length)throw Error('请先写入程序。');
     pid=programs.findIndex(t=>t.name==='贯通');
     install(d,s,/^\d+$/.test(blockSizes||'')?Math.min(d.rows.length,+blockSizes):d.rows.length,true);notice('已载入所选源行，可逐行复查。');
     history.replaceState(null,'','#run')
   }catch(e){txt('#error','未装入。'+e.message)}
 }
 if(k==='run'&&id!==undefined&&programs[+id]){
   example(+id);
   if(/^\d+$/.test(blockSizes||'')&&Number.isSafeInteger(+blockSizes)&&+blockSizes<=p.rows.length)seek(+blockSizes);
 }
 if(['check','level','tick'].includes(k)&&id){
   const level=k!=='check',u=id.toUpperCase();
   const ok=level?A.concentrationCheck('量表@'+u):A.eraserCheck('标组@'+u);
   if(!ok){txt('#error','来表的长度或取值不符合本例，未装入。');return}
   pid=programs.findIndex(t=>t.name===(k==='tick'?'常读':level?'浓度':'擦除'));
   const name=level?'烟 量 表':'光 标 组';
   let src='刻 '+name+' @'+u+'\n态 '+name+' @'+u+'\n警 '+(level?'烟 验 浓':'光 验 消');
   if(k==='tick')src=lampSource(u,blockSizes);
   const d=parse(src);install(d,src,d.rows.length,true);
   notice(k==='tick'?'按采样格复算，当前试件每格 '+(A.clockConfig(dt).us/1000)+' 毫秒。机字流保存信息块，间隔由运行机给定。':'由交互模型载入，可改写、保存。')
 }
 if(v==='run'&&phrase){
   changeMode('source');q('#src').value=(q('#src').value.trimEnd()+'\n'+phrase).trim();phrase='';
   q('#src').scrollTop=q('#src').scrollHeight;
 }
 window.scrollTo({top:0,behavior:'instant'});
}
function mount(){
 ht('#tunes',programs.map((r,i)=>'<button type="button" data-tune="'+i+'">'+esc(r.name)+'</button>').join(''));
 ht('#kbd div',rows.map(r=>'<button data-token="'+r.id+'">'+r.label+'</button>').join(''));
 q('#next').onclick=()=>{halt();seek(at+1)};
 q('#back').onclick=()=>{halt();seek(at-1)};
 q('#reset').onclick=()=>{halt();seek(0)};
 q('#last').onclick=()=>{halt();seek(p.rows.length)};
 q('#play').onclick=()=>{
  if(timer)return halt();if(at===p.rows.length)seek(0);txt('#play','停下');
  timer=setInterval(()=>seek(at+1),1150)
 };
 q('#compile').onclick=compile;
 q('#cancel').onclick=()=>{drafts.clear();changeMode('grid',true)};
 q('#wires').innerHTML=Array.from({length:16},(_,i)=>'<option '+(i===12?'selected':'')+'>'+i.toString(2).padStart(4,'0')+'</option>').join('');
 q('#wires').onchange=()=>{halt();showResult(execute(p,at))};
 q('#original').onclick=()=>{halt();saved.delete(pid);drafts.clear();const t=programs[pid];install(parse(t.source),t.source,t.start,false);notice('已恢复原例')};
 q('#blank').onclick=()=>{q('#src').value='';q('#src').focus()};
 q('#saveSrc').onclick=()=>save(false);q('#saveBin').onclick=()=>save(true);
 q('#load').onclick=()=>q('#file').click();
 q('#file').onchange=async function(){
  let f=this.files[0];if(!f)return;this.value='';
  try{
   if(f.size>262144)throw Error('文件超过 256 KiB');
   const binary=/\.bin$/i.test(f.name);
   if(binary){
    const b=Array.from(new Uint8Array(await f.arrayBuffer()));
    if(!b.length)throw Error('文件为空');
    const a=A.frameObject(b);
    install(a,A.decompile(a),0,true);
   }else{const s=await f.text();install(parse(s),s,0,true)}
   notice('已载入本地文件');
  }catch(e){notice(e.message)}
 };
 q('#src').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();compile()}};
 document.addEventListener('click',e=>{
  let b=e.target.closest('button');if(!b)return;
  const a=b.dataset;
  if(a.mode)changeMode(a.mode);
  if(a.n){halt();seek(+a.n)}
  if(a.tune!==undefined){
    if(location.hash==='#run/'+a.tune)example(+a.tune);
    else{history.replaceState(null,'','#run/'+a.tune);example(+a.tune)}
  }
  if(a.token){
   const z=q('#src');z.setRangeText(rows.find(r=>r.id===a.token).label+' ',z.selectionStart,z.selectionEnd,'end');z.focus();
  }
  if(a.select){
   if(location.hash==='#alphabet/'+a.select)choose(rows.findIndex(r=>r.id===a.select));
   else{history.replaceState(null,'','#alphabet/'+a.select);choose(rows.findIndex(r=>r.id===a.select))}
   if(innerWidth<=860)q('#trace').scrollIntoView({block:'start'});
  }
  if(a.width){machineWidth=+a.width;drawTrace();q('[data-width="'+machineWidth+'"]').focus({preventScroll:true})}
  if(a.bit){
   const value=a.value==='?'?null:+a.value;if(a.bit==='x')X=value;else Y=value;drawTrace();
   q('[data-bit="'+a.bit+'"][data-value="'+a.value+'"]').focus({preventScroll:true})
  }
  if(b.id==='carry'){
   if(rows[selected].label==='醒'){location.hash='run/'+programs.findIndex(t=>t.name==='贯通');return}
   if(rows[selected].label==='字'){location.hash='run/'+programs.findIndex(t=>t.name==='字面');return}
   if(rows[selected].label==='界'){location.hash='run/19';return}
   if(['态','刻','识'].includes(rows[selected].label)){pid=0;const t=programs[pid];install(parse(t.source),t.source,{态:2,刻:1,识:6}[rows[selected].label],false)}
   else phrase=rows[selected].label+' 人 新 例 '+bits([X,Y]);location.hash='run';
  }
 });
 window.addEventListener('hashchange',page);
 window.addEventListener('pagehide',halt);
 example(0);catalog();page();
 const table=q('#table');let oldGutter=-1,layoutTask=0;
 const width=()=>{layoutTask=0;const gap=table.offsetWidth-table.clientWidth;
   if(gap!==oldGutter){oldGutter=gap;document.documentElement.style.setProperty('--scroll',gap+'px')}
 };
 width();new ResizeObserver(()=>{if(!layoutTask)layoutTask=requestAnimationFrame(width)}).observe(table);
}
mount()
})();