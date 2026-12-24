(function(){
'use strict';
const M=Generator,A=Assembly;
const $=(s,n=document)=>n.querySelector(s),all=(s,n=document)=>Array.from(n.querySelectorAll(s)),ht=(s,t)=>{$(s).innerHTML=t},txt=(s,t)=>{$(s).textContent=t};
const f=(x,k=3)=>Number(x.toFixed(k))+'',pct=x=>f(x*100,2)+'%',sign=v=>v<0?'−'+Math.abs(v):v>0?'+'+v:'0';
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tile=(t,cl='')=>'<span class="tile '+cl+'">'+safe(t)+'</span>',title=(s,more='')=>'<div class="titleline"><b>'+s+'</b><span>'+more+'</span></div>';
const tag=(t,key,val,pressed=false,cl='')=>'<button type="button" data-'+key+'="'+val+'" class="'+cl+'" aria-pressed="'+pressed+'">'+t+'</button>';
const buttons=(key,arr,s)=>'<div class="rail">'+arr.map(([t,v])=>tag(t,key,v,''+s===''+v)).join('')+'</div>';
const sel=(key,v)=>all('[data-'+key+']').forEach(a=>a.setAttribute('aria-pressed',String(a.getAttribute('data-'+key)==v)));
const actions=(key,fn)=>all('[data-'+key+']').forEach(a=>a.onclick=()=>fn(a.getAttribute('data-'+key),a));
const bar=(key,desc,min,max,n,step=1)=>'<label class="range"><span>'+desc+'<output id="o-'+key+'">'+n+'</output></span><input id="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+n+'"></label>';
const stats=rows=>'<div class="stats">'+rows.map(([s,v,c])=>'<div class="stat"><small>'+s+'</small><b class="'+(c||'')+'">'+v+'</b></div>').join('')+'</div>';
const table=(head,rows,cl='',h=-1)=>'<table class="'+cl+'"><thead><tr>'+head.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,j)=>'<tr'+(j===h?' class="pick"':'')+'><th scope="row">'+row[0]+'</th>'+row.slice(1).map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const svg=(w,h,draw,alt)=>'<svg xmlns="http://www.w3.org/2000/svg" class="graph" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+draw+'</svg>';
const seg=(x,y,u,v,c='#324338',n=1,d='')=>'<path d="M'+x+','+y+'L'+u+','+v+'" stroke="'+c+'" stroke-width="'+n+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const circle=(x,y,r=4,c='#78ffac',line='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+line+'" stroke-width="'+w+'"/>';
const poly=(arr,c,w=2.5)=>'<polyline points="'+arr.map(t=>t.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const label=(x,y,s,cl='axis',anch='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anch+'" class="'+cl+'">'+s+'</text>';
const mint='#78f8a5',red='#ff8172',white='#ebf6ef',gray='#849589';
const watch=(k,fn)=>k.split(' ').forEach(id=>$('#'+id).oninput=fn);
const download=(name,s,type='text/tab-separated-values;charset=utf-8')=>{
 const u=URL.createObjectURL(new Blob(['\ufeff',s],{type})),a=document.createElement('a');a.download=name;a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
};
const saveTSV=(file,head,rows)=>download(file,[head,...rows].map(row=>row.join('\t')).join('\n')+'\n');
const openControls=(line)=>'<div class="subline">'+line+'</div>';
const slots=xs=>xs.map(v=>v<0?'−':v>0?'+':'0').join('');
const meters=rows=>'<div class="meterlist">'+rows.map(([desc,v,c])=>'<div><span>'+desc+'</span><span class="meter"><i style="width:'+100*v+'%;background:'+c+'"></i></span><span class="mono">'+pct(v)+'</span></div>').join('')+'</div>';
const panels={};

panels.lamp=(root,encoded)=>{
 const [,blocks,time,style,place]=encoded.split('/');encoded=encoded.split('/')[0];
 const traceA='25424331252876',traceB='25424331252878',first=/^[0-9]{1,28}$/.test(encoded)?encoded:traceA;
 let beginning=true,data=M.alertTrace(first),position=Math.min(1,first.length-1),timer=0,phase=1,word=0,net=0,part=1,sensor=0;
 let config=A.clockConfig(time,blocks),clock=A.displayClock(data,config),chosen=0;
 if(['0','1','2'].includes(style))word=+style;
 if(Number.isInteger(+place)&&place>=1&&place<=clock.total){position=+place-1;beginning=false}
 const patterns=[['态'],[...'态态态见光明水山方万亏兮生态'],['明']];
 let log=null;
 root.innerHTML=`
 <div class="stage lamp-layout">
 <section class="panel glassPanel">
 <div class="titleline"><button id="supply" aria-pressed="true" title="只切换这台模型的供能" aria-label="模型供能">供能　01 01</button><span><span id="counter" class="mono"></span>　·　按步慢放</span></div>
 <div class="lamp-stage" id="glassLab" role="img" aria-label="绿字与红字"><i id="lightGreen">态</i><i id="lightRed">警</i><small id="slotInfo"></small><div id="loud">声警确认</div></div>
 <p id="power-off" class="summary" hidden>模型工作部件停用。两路皆暗，没有发令，也没有返回。外接记录器可记一格 00 00。重新供能从初态开始。</p>
 <div class="rack wrap-end mt"><div class="rack"><button id="go" class="solid">播放</button><button id="right">下一步</button><button id="ask">看发令</button></div><a class="link" id="room">回到枕上 ↗</a></div>
 <div class="lamp-keys"><span class="caption">绿路返回</span>${buttons('word',[['仍是态',0],['逐字换',1],['读回明',2]],0)}</div>
 <p class="caption" id="readMeaning"></p>
 </section>
 <section class="panel setup">
 ${title('双阈值模型','无量纲')}
 ${buttons('trace',[['甲',traceA],['乙',traceB],['起伏', '11245434523412687787625241']],first)}
 <div class="big-sample"><span>第 <b id="iHere"></b> 步的浓度</span><output id="cHere"></output></div>
 <input id="sample" type="range" min="0" max="9" step="1" aria-label="当前采样读数">
 <div class="pairs" id="stateLamp"></div>
 <p id="now" class="summary"></p>
 <p class="caption">4 触发预警。退到 2 或以下才能再次触发。连续 3 步达到 7 才首次发声。这里只显示声警标识。</p>
 </section>
 </div>
 <section class="panel red-packets mt">
 <div class="titleline"><b>异常包</b><span id="return-total"></span></div>
 <p class="summary">一次返回带来一个异常包。第一个机字是【警】，第二个给出净长。亮着的每一格都能看见【警】，下方逐格标出正在接收的那一段。</p>
 <div class="tickLayout">
 <div>
  <div id="response-select" class="packet-rack"></div>
  ${bar('block-size','整包字数',4,64,8)}
  <div class="rack"><button id="packet-book">书例</button><button id="packet-twin">同亮异长</button><button id="packet-queue">让第二包等候</button></div>
  <div class="pack-detail" id="pack-detail"></div>
 </div>
 <div class="cadence">
 <label class="range"><span>型号的采样间隔<output id="periodShow"></output></span>
 <select id="period"><option value="500">甲型　0.5 ms</option><option value="1000">乙型　1 ms</option><option value="2000">丙型　2 ms</option><option value="0">自定</option></select></label>
 <label id="custom-time" class="range" hidden><span>自定间隔　微秒</span><input type="number" id="period-us" min="50" max="20000" step="1" inputmode="numeric"></label>
 <p id="spanExplain"></p><div class="caption">甲、乙、丙是演算型号。每格最多接收 4 个机字，每字四位。机型决定格长，现场设备的采样间隔未测。屏幕按步慢放。</div>
 </div></div>
 <div class="lane-title"><span>触发</span><span>下行色带为占用红路的区间</span></div>
 <div id="red-lane"></div>
 <div id="packet-summary" aria-live="polite"></div>
 <div class="subline"><div class="rack"><button id="stepBack" type="button">退一格</button><button id="stepRed" type="button">进一格</button></div><a href="#lamp" id="shareLamp" class="link">保留本次试件 ↗</a><button id="exportRed" class="ghost">导出异常包 ↓</button></div>
 </section>
 <section class="panel mt" id="track">
 ${title('逐点改动','选择图中一处修改读数')}
 <div id="plot"></div>
 <div id="ticks"></div>
 <div id="logstrip" class="splitnote"></div>
 <div class="subline"><a class="link" id="tickAsm">把逐步读数送入汇编室 ↗</a><a class="link" id="sampleAsm">核对整段预警 ↗</a><button id="save" class="ghost">导出记录 ↓</button></div>
 </section>
 <section class="band" id="probe">
 ${title('表 6.3　五个起点','双阈值模型')}
 <h2>从哪次闪光起，能看出先前的不同？</h2>
 <p class="summary">同一部模型用五段前史预备出五个起点。遮住过去，只给它们同一串新读数。先看触发和首次声警，把显示队列留在观测范围以外。</p>
 <div class="probe-grid">
 <div class="panel">
 ${title('改动共同的输入','每步 0 至 9')}
 ${buttons('plen',[['一步',1],['两步',2],['三步',3]],3)}
 <div id="pcontrols">${[1,2,3].map(n=>bar('probe'+n,'第'+n+'步',0,9,7)).join('')}</div>
 <div class="rack"><button id="probe-reset">恢复书例</button><button id="probe-all">遍查本档</button></div>
 <div id="probe-count" class="caption" role="status"></div>
 </div>
 <div class="panel">
 <div id="probe-result"></div>
 <div id="probe-explain" aria-live="polite"></div></div>
 </div>
 <details class="sources"><summary>为什么少一步就不够？</summary>
 <p>只看乙和戊。它们都要先回到 2 或以下，才准触发下一包。乙尚未开始累积，戊已经发过声警。若两步都至少为 7，乙未凑满三步，戊不会重发。若有一步低于 7，连续计数同时清零。第二步结束前，连根据第一步的回应再挑下一个数都无济于事。</p>
 <p>从初态读到 7 或更大，就一定已关闭红路的再次触发。因此虽然就绪位有两个取值，连续次数可分四档，实际只能到达上表五行。最少状态数与最短区分序列仅指这套设定及这两路输出。请勿拿模型中的数值判断真实报警器。</p>
 </details>
 </section>
 <section class="band" id="slot-proof">
 <div class="titleline"><b>同格覆盖</b><span id="clockThousand"></span></div>
 <h2>画面没动，究竟读了几次？</h2>
 <div class="stage">
 <div><p class="docs">取上方选定的返回字，在线路里连续执行一千次【态】。若下一字与前一字不同，先写新值。每次读都问原来的绿“态”是否还在，显示格接到的却是实际读回的字。</p><div class="rack mt"><button class="solid" id="thousand">演算 1,000 次</button><button id="history" disabled>逐次记录 ↓</button><a class="link" href="../assembly/index.html#run/15">看指令 ↗</a></div></div>
 <div id="out1000" class="panel" aria-live="polite"></div>
 </div></section>
 <section class="band" id="principle">
 <div class="titleline"><b>图 6.7</b><span>设备与理论模型</span></div>
 <h2>烟雾报警器原理图</h2>
 <p class="summary">上半幅读设备的通路，下半幅读生成器的约定。可直接点图，也可逐项选择。</p>
 <div class="optical-bar"><button type="button" aria-pressed="false" data-magnify="system" aria-controls="system-board">放大原理图</button><span></span></div>
 <div id="system-board" class="optical-board" role="region" aria-label="设备通路和读取模型">
 <div class="diagram" id="system">
  <img src="alarm-system.svg" alt="交流供电至绿灯，感烟判定至红灯及报警音。模型中供电格由态读出，浓度表经警复查。">
  ${[[5,80,529,102],[5,208,529,102],[636,208,248,158],[925,76,272,268],[5,474,1224,94],[5,584,1224,94]].map(([x,y,w,h])=>[x/1240,y/696,w/1240,h/696]).map(([x,y,w,h],i)=>'<button class="hit" data-part="'+i+'" type="button" style="left:'+100*x+'%;top:'+100*y+'%;width:'+100*w+'%;height:'+100*h+'%" aria-label="'+['交流电源','烟雾检测','报警输出','面板方位','绿路','红路'][i]+'"></button>').join('')}
 </div></div>
 <div class="rack" id="parts">${['交流供电','感烟与判警','红灯与鸣响','面板方位','绿路常读','红字预警'].map((z,i)=>tag(z,'part',i,i===part)).join('')}</div>
 <p class="lead" id="part"></p>
 </section>
 <section class="band">
 <div class="titleline"><b>设备通路</b><span>只比较探测原理</span></div>
 <h2>烟先改变了哪一个读数？</h2>
 <div class="half">
 <div class="panel">
 ${buttons('sensor',[['电离室',0],['光电室',1]],0)}
 <div id="sensor" class="mt"></div>
 ${bar('amount','烟雾微粒示意量',0,10,5)}
 <p class="caption">画面按相对变化绘制，刻度无需换算。此处的示意量与上图构拟的浓度表相互独立。</p>
 </div><div class="panel">
 <h3 id="variant"></h3>
 <p class="lead" id="mechanism"></p>
 <p class="summary" id="explain"></p>
 </div></div>
 <div class="band">
 <h2>同样都响，哪一台先感烟？</h2>
 <div class="stage"><div class="panel">
 ${buttons('net',[['甲感烟',0],['乙感烟',1],['都待机',2]],0)}
 <div id="twins" class="mt"></div>
 </div><div><p class="docs">以两台兼容的互联报警器为例，选择恰有一台感烟的情形。起警时两台都响，报警快闪只随本机感烟出现。只听到两处声响，不能判断哪一台发起。</p><div class="subline"><a href="../assembly/index.html#run/12" class="link">在汇编室交换两次读数 ↗</a></div></div></div>
 <details class="sources"><summary>机型、灯号与查证材料</summary>
 <p>房内设备的铭牌不可辨。图示参照加拿大机型。绿灯表示交流供电。待机、报警、消音及部分机型的报警记忆，能有不同的红灯节律。没有资料表明当晚设备的不规则红光能预报浓度。</p>
 <div class="optical-bar"><button type="button" aria-pressed="false" data-magnify="lamps" aria-controls="lamps-board">放大灯号图</button><span></span></div>
 <div id="lamps-board" class="optical-board" role="region" aria-label="指示灯的不同节律">
 <img class="diagram" src="alarm-lamps.svg" alt="加拿大 i12040ACA 的典型节律，红灯标出待机、记忆、暂时消音、报警的不同周期"></div>
 <p>两型感烟器的参考资料见 <a href="https://superiorfirealarm.ca/wp-content/uploads/2018/03/i12040CA_Datasheet_EN.pdf">Kidde 电离式规格</a>、<a href="https://www.shareddocs.com/hvac/docs/2001/Public/08/p12040CA_Datasheet_EN.pdf">光电式规格</a>和<a href="https://canadalite.com/Pdf/Kidde/P1235CA-Manual.pdf#page=15">使用说明第 15 页</a>。另参见<a href="https://www.nist.gov/how-do-you-measure-it/how-do-smoke-detectors-work">两种感烟原理</a>。</p>
 <a class="link" download="感烟原理.svg" href="smoke-transduction.svg">保存探测原理图 ↓</a>
 </details></div></section>`;
 const ms=(us)=>String(Number((us/1000).toFixed(3)))+' ms';
 function storeClock(){
   config=A.clockConfig(config.us,config.sizes);
   clock=A.displayClock(data,config);
   position=M.clamp(position,0,clock.total-1);
   chosen=M.clamp(chosen,0,Math.max(0,clock.packets.length-1))
 }
 function planVoice(j){
  const p=clock.packets[j],B=p.size;
  return '第 '+(j+1)+' 包　共 '+B+' 字，于第 '+p.start+' 格初显，持续 '+p.ticks+' 格'
 }
 function drawPackets(){
  const packets=clock.packets,r=clock.slots[position],n=packets.length,total=clock.total;
  const showing=packets.reduce((a,w)=>a+w.ticks,0);
  txt('#return-total',n+' 次返回　·　亮 '+showing+' 格');
  const ps=packets[chosen],inputs=all('#response-select button');
  if(inputs.length!==n){
    ht('#response-select',packets.map((p,i)=>tag('', 'which-packet',i,i===chosen)).join(''));
    actions('which-packet',i=>{pause();beginning=false;chosen=+i;position=clock.packets[chosen].start-1;draw()})
  }
  all('#response-select button').forEach((btn,i)=>{
   btn.textContent=(i+1)+'　'+packets[i].size+' 字';
   btn.setAttribute('aria-label',planVoice(i))
  });
  sel('which-packet',chosen);
  $('#block-size').value=ps?.size||config.sizes[0];$('#block-size').disabled=!ps;
  txt('#o-block-size',ps?ps.size+' 字':'—');
  if(ps){
    const sizes=ps.bytes.match(/..../g);
    ht('#pack-detail','<div class="byte-view">'+sizes.map((t,i)=>'<span class="'+(i===0?'hot':i===1?'cool':'')+(chosen===r.index&&Math.floor(i/4)+1===r.step?' in-flight':'')+'">'+t+'</span>').join('')+'</div><p class="caption">红色字头 FF02，绿色为净长。后续 '+ps.bodyWords+' 个转存字是受控的信息块。每个转存字低两位存一个字节。</p>');
    txt('#spanExplain',planVoice(chosen)+'，亮 '+ms(ps.ticks*config.us)+'。'+(ps.at<ps.start?'第 '+ps.at+' 格已触发，等候 '+(ps.start-ps.at)+' 格才轮到它。':'只知亮了这么久，可反推整包有 '+(ps.ticks===1?'4':(4*ps.ticks-3)+' 至 '+4*ps.ticks)+' 字。'))
  }else{ht('#pack-detail','');txt('#spanExplain','当前输入没有触发预警，红路空闲。')}
  const raw=[500,1000,2000].includes(config.us);
  $('#period').value=raw?String(config.us):'0';$('#custom-time').hidden=raw;
  $('#period-us').value=config.us;txt('#periodShow',ms(config.us));
  const note=r.packet?'第 '+(r.index+1)+' 包　'+(r.returned?'本格返回【警】':'继续显【警】')+'　'+r.step+' / '+r.packet.ticks+' 格　':'红路暗　';
  ht('#packet-summary','<span>'+ms(r.us)+'　'+note+'</span><span class="pack-data">'+(r.chunk?r.chunk.match(/..../g).join(' '):'')+'</span><span>'+(r.request?'新触发　':'')+(r.pending?'待显 '+r.pending+' 包':'')+'</span>');
  ht('#red-lane','<div class="red-time">'+packets.map((p,i)=>'<i aria-hidden="true" style="left:'+((p.at-.5)/total*100)+'%"></i><button type="button" data-port="'+i+'" aria-label="'+planVoice(i)+'" aria-pressed="'+(i===chosen)+'" style="left:'+((p.start-1)/total*100)+'%;width:'+(p.ticks/total*100)+'%">'+(p.ticks*18>=total?'警':'')+'</button>').join('')+'<b aria-hidden="true" style="left:'+((position+.5)/total*100)+'%"></b></div>');
  actions('port',i=>{pause();beginning=false;chosen=+i;position=clock.packets[chosen].start-1;draw()});
  $('#shareLamp').href='#lamp/'+data.data.join('')+'/'+config.sizes.join('.')+'/'+config.us+'/'+word+'/'+(position+1);
 }
 function changeSizes(sizes,reset){
   pause();beginning=false;
   if(reset){chosen=0;data=M.alertTrace(traceA)}
   config.sizes=sizes;storeClock();
   if(clock.packets[chosen])position=clock.packets[chosen].start-1;
   draw()
 }
 $('#block-size').oninput=e=>{
    const sizes=clock.packets.map(p=>p.size);
    if(!sizes.length)return;
    sizes[chosen]=+e.target.value;
    changeSizes(sizes,false)
 };
 $('#packet-book').onclick=()=>changeSizes([8,16,4,12],true);
 $('#packet-twin').onclick=()=>changeSizes([5,13,4,9],true);
 $('#packet-queue').onclick=()=>changeSizes([16,16,4,12],true);
 $('#period').onchange=e=>{
    if(+e.target.value===0){$('#custom-time').hidden=false;$('#period-us').focus();$('#period-us').select();return}
    pause();config.us=+e.target.value;storeClock();draw()
 };
 $('#period-us').onchange=e=>{pause();if(e.target.validity.valid&&e.target.value!=='')config.us=+e.target.value;storeClock();draw()};
 $('#stepBack').onclick=()=>{pause();beginning=false;position=(position+clock.total-1)%clock.total;draw()};
 $('#stepRed').onclick=()=>{pause();beginning=false;position=(position+1)%clock.total;draw()};
 $('#exportRed').onclick=()=>saveTSV('红路异常包.tsv',['包序','触发格','首次返回格','结束格不含','整包机字数','净载荷机字数','占用格','采样间隔微秒','亮时微秒','包的十六进制'],clock.packets.map((w,i)=>[i+1,w.at,w.start,w.end,w.size,w.bodyWords,w.ticks,config.us,w.ticks*config.us,'0x'+w.bytes]));

 let plen=3;
 const probeCache={};
 function redrawProbe(){
    sel('plen',plen);
    let word='';
    for(let j=1;j<=3;j++){
      const input=$('#probe'+j);
      input.closest('.range').hidden=j>plen;
      if(j<=plen)word+=input.value;
      txt('#o-probe'+j,input.value)
    }
    const {rows,groups}=M.probeAlert(word);
    const marks={R:'<b class="p-red">触发</b>',A:'<b class="p-sound">声警</b>',0:'<span class="p-none" aria-label="无">·</span>'};
    ht('#probe-result',table(['起点','前史','<i>b, k</i>',...[...word].map((c,i)=>'<span aria-label="第'+(i+1)+'步">'+c+'</span>')],rows.map(r=>[r.name,r.before||'空',r.b+', '+r.k,...[...r.outputs].map(t=>marks[t])]),'probe-list'));
    const tied=groups.filter(t=>t.length>1).map(g=>g.join('、')).join('　/　');
    const note=tied?'仍不可分　'+tied:'五个起点全可分。只有甲新发预警。再按首次声警的位置，便能分开乙、丙、丁和戊。';
    ht('#probe-explain','<div class="prow"><span>可辨组数</span><b>'+groups.length+' / 5</b></div><p>'+note+'</p><div class="caption">前史只用来预备起点。<i>b</i> 表示预警就绪，<i>k</i> 是连续达到 7 的步数，满 3 以 3 记。圆点表示本步两路均未新发。</div>');
    txt('#probe-count',probeCache[plen]||'可穷举这个长度的每一串输入，包括以零开头的数串。');
 }
 actions('plen',v=>{plen=Number(v);redrawProbe()});
 for(let i=1;i<=3;i++)$('#probe'+i).oninput=redrawProbe;
 $('#probe-reset').onclick=()=>{plen=3;for(let i=1;i<=3;i++)$('#probe'+i).value=7;redrawProbe()};
 $('#probe-all').onclick=()=>{
   const ans=M.allProbes(plen);
   probeCache[plen]='遍查 '+(10**plen)+' 串。'+(ans.examples.length?'共 '+ans.examples.length+' 串可把五组全分开，最小的一串是 '+ans.examples[0]+'。':'没有一串把五行全部分开。最多分出 '+ans.lengths.map((v,i)=>v?i:0).reduce((a,b)=>Math.max(a,b))+' 组。');
   redrawProbe()
 };
 redrawProbe();
 function diagram(){
  let n=data.data.length,w=Math.max(532,Math.min(963,$('#plot').clientWidth)),h=245,left=50,right=w-18;
  let x=i=>n===1?w/2:left+i*(right-left)/(n-1),y=c=>183-c*16.3;
  let p='';
  for(let i=0;i<n;i++){
   if(i===position)p+='<rect fill="#1a2b21" x="'+(x(i)-Math.min(15,(right-left)/n/2))+'" width="'+Math.min(30,(right-left)/n)+'" height="219" rx="4"/>';
  }
  for(let [v,c] of [[2,'#52685b'],[4,'#89433a'],[7,'#6f8376']]){
   p+=seg(left-14,y(v),right+9,y(v),c,1.3,'6 5')+label(14,y(v)+5,v,'mono');
  }
  p+=poly(data.data.map((c,i)=>[x(i),y(c)]),white,2);
  data.steps.forEach(({c,red:r,a},i)=>{
   p+=circle(x(i),y(c),i===position?7:4.8,i===position?mint:r?red:white,'#0b0f0d',1.5);
   if(r)p+=seg(x(i),12,x(i),25,red,4);
   if(a)p+=circle(x(i),y(c),11,'none',mint,2.5);
   if(n<=17||!(i%2)||i===position)p+=label(x(i),208,i+1,i===position?'mono':'axis')
  });
  p+=label(15,239,'红线标触发　绿圈标声警　横轴为采样序号','axis','start');
  ht('#plot',svg(w,h,p,'逐步浓度轨迹，预警位置 '+data.pulses.join('、')));
  $('#plot').onpointerdown=e=>{
   const r=$('#plot svg').getBoundingClientRect(),u=(e.clientX-r.left)/r.width*w;
   pause();beginning=false;position=M.clamp(Math.round((u-left)*(n-1)/(right-left)),0,n-1);draw()
  };
 }
 let powered=true;
 $('#supply').onclick=()=>{
   pause();powered=!powered;
   txt('#supply',powered?'供能　01 01':'停用　00 00');
   $('#supply').setAttribute('aria-pressed',String(powered));
   $('#power-off').hidden=powered;
   root.classList.toggle('no-current',!powered);
   $('.glassPanel .wrap-end').inert=!powered;
   $('.glassPanel .lamp-keys').inert=!powered;
   if(powered){position=0;beginning=true;chosen=0;storeClock();draw()}
   else {
    txt('#lightGreen','');$('#lightRed').hidden=true;$('#loud').hidden=true;
    txt('#counter','—');txt('#slotInfo','');txt('#readMeaning','仅指字素意识机。房间里的报警器另有供电电路。');
    $('#glassLab').setAttribute('aria-label','空字模，两路都暗')
   }
 };
 function draw(){
   if(!powered)return;
   const t=data.steps[position],r=clock.slots[position],now=tickLabel();
   const glyph=phase?patterns[word][position%patterns[word].length]:'态';
   txt('#lightGreen',glyph);$('#lightRed').hidden=!r.visible;
   $('#glassLab').setAttribute('aria-label','绿色的'+glyph+(r.visible?'，红色的警':''));
   $('#loud').hidden=!(phase&&t?.a);txt('#counter',now);txt('#iHere',position+1);txt('#cHere',t?t.c:'—');
   $('#sample').disabled=!t;$('#sample').value=t?t.c:0;
   txt('#slotInfo',(phase?'读回　'+glyph:'发令　态')+'　·　'+(r.visible?'红 '+r.step+'/'+r.packet.ticks+' 格':'红路暗'));
   txt('#ask',phase?'看发令':'看返回');txt('#go',timer?'暂停':position===clock.total-1?'重放':'播放');
   ht('#stateLamp',[['预警前',t?t.prev?'已就绪':'尚未复位':'采样已止'],['红路',r.returned?'返回【警】':r.visible?'保留字头':'暗'],['连续达到 7',!t?'—':phase?t.run+' 步':'待判'],['声警',!t?'—':phase?(t.a?'本步确认':t.run>3?'已在此前确认':'未触发'):'待判']].map(([a,b],i)=>'<div><small>'+a+'</small><b class="'+(i===1&&r.visible?'hot':i===3&&phase&&t?.a?'cool':'')+'">'+b+'</b></div>').join(''));
   txt('#now',!t?r.visible?'当前采样记录已尽，待显的包仍须处理完。':'记录已尽，红路回暗。':phase?(t.a?'连续三步达到 7。现在才满足声警的条件。':t.run>3?'这次连续超线仍在延续，不重复记初发。':t.red?(r.pending?'触发新的控制字，等待前一包结束。':'预警已就绪，本格达到 4，发出一个异常包。'):r.visible?'屏上仍见【警】。这一格处理的是同一包里的后续机字。':t.c<=2?'读数退至复位线内。下次达到 4 可再触发。':t.c>=4?'本次读数仍高，却未曾回到复位线，不重发。':'尚未达到预警线。'):'绿路发令。红路若正忙，字头不随绿路改动。');
   txt('#readMeaning',word===0?'供电状态不变，读回的字与发令字同形。红字每亮一次只返回一包，字头跨格可见。':'绿路换字试验。发令仍用“态”。下方汇编试件按供电状态不变演算。');
   const sizes=config.sizes.join('.');
   $('#room').href='../index.html#nights/bed?look=bed&zoom=1&model=1&change='+(word===1?1:0)+'&trace='+data.data.join('')+'&blocks='+sizes+'&us='+config.us;
   if(word===2)$('#room').href+='&always=明';
   $('#tickAsm').href='../assembly/index.html#tick/'+data.hex+'/'+sizes+'/'+config.us;
   $('#sampleAsm').href='../assembly/index.html#level/'+data.hex;
   const say=a=>a.length?a.join('、'):'无';
   ht('#logstrip','<span class="hot">触发　'+say(data.pulses)+'</span><span>字头初显　'+say(clock.packets.map(p=>p.start))+'</span><span class="cool">声警　'+say(data.confirmed)+'</span>');
   txt('#clockThousand',ms(config.us)+' × 1,000 ＝ '+ms(config.us*1000));
   drawPackets();
   const keys=all('#ticks button');
   if(keys.length!==data.data.length){
     ht('#ticks',data.data.map((v,i)=>'<button data-tick="'+i+'" aria-label="第 '+(i+1)+' 步">'+v+'</button>').join(''));
     actions('tick',i=>{pause();beginning=false;position=+i;draw()});
   }
   all('#ticks button').forEach((b,i)=>{b.textContent=data.data[i];b.setAttribute('aria-pressed',String(position===i))});
   sel('word',word);sel('trace',data.data.join(''));diagram();
 }
 function tickLabel(){return String(position+1).padStart(2,'0')+' / '+String(clock.total).padStart(2,'0')}
 function pause(){clearTimeout(timer);timer=0;phase=1}
 function roll(){
   if(!root.isConnected||document.hidden){pause();return}
   if(phase){position=(position+1)%clock.total;phase=0;timer=setTimeout(roll,M.clamp(config.us*.27,140,550))}
   else{phase=1;timer=position+1===clock.total?0:setTimeout(roll,M.clamp(config.us*.82,360,1650))}
   draw()
 }
 function initial(){
  log=null;$('#history').disabled=true;
  ht('#out1000',title('实际执行后计数','凝实汇编')+'<p class="summary">记录每次的指令地址、发令字、所见字与核对结果。换一种返回方式再算一次，比较总写入次数。</p>')
 }
 $('#go').onclick=()=>{if(timer){pause();draw()}else{if(position===clock.total-1||beginning){position=-1;phase=1}beginning=false;roll()}};
 $('#right').onclick=()=>{pause();beginning=false;position=(position+1)%clock.total;draw()};
 $('#ask').onclick=()=>{const old=phase;pause();phase=1-old;draw()};
 $('#sample').oninput=e=>{pause();if(position>=data.steps.length)return;let v=data.data.slice();v[position]=+e.target.value;data=M.alertTrace(v.join(''));storeClock();draw()};
 actions('word',v=>{word=+v;pause();initial();draw()});
 actions('trace',v=>{pause();data=M.alertTrace(v);storeClock();position=v===traceB||v===traceA?v.length-1:0;draw()});
 $('#thousand').onclick=()=>{
  pause();draw();log=M.countSlot(patterns[word],1000);$('#history').disabled=false;
  ht('#out1000',title('执行完毕','末格　'+tile(log.last))+
    stats([['读出次数',log.n,'cool'],['写入次数',log.writes],['答一',log.match]])+
    '<p class="caption">先写首值。相邻两次返回字相同，不必再次写入。</p>')
 };
 $('#history').onclick=()=>{if(log)saveTSV('绿路一千次读出.tsv',['序号','机字流字址（十六进制）','发令','返回','是否符合'],log.rows.map(a=>[a[0],A.hex(a[1],4),...a.slice(2)]))};
 $('#save').onclick=()=>saveTSV('双路时序.tsv',['采样格','起点微秒','浓度等级','新触发','声警初发','绿路读回','红路单次返回','红路所见','包序','包内格次','本格数据','待显包数'],clock.slots.map((s,i)=>[i+1,s.us,data.steps[i]?.c??'',+!!s.request,+!!data.steps[i]?.a,patterns[word][i%patterns[word].length],s.returned,s.visible,s.packet?s.index+1:'',s.step||'',s.chunk?'0x'+s.chunk:'',s.pending]));
 function drawPart(){
  sel('part',part);txt('#part',[
   '交流电是否存在，给出电源指示的依据。接上备用电池后，设备的工作状态和交流供电状态还可以分开。',
   '电离式测电荷的输运，光电式测散射到感光面的光。两条通路都要经过比较和判定，才能给出警报。',
   '鸣响告诉人有警。若两台联网，红灯的报警快闪还可用来指出哪一台实际感烟。',
   '从枕上看，红光偏在绿光的右下方。机身外形依照参考型号绘制，灯间距离放大，现场的铭牌未能辨认。',
   '模型把通电的返回字定作“态”。绿路一遍遍读出，返回字就占据发令字所在的同一格。',
   '越过预警线发一包。红路每次只返回一个控制字。包内逐段处理，灯面只显字头，字头保持多久由包长和机型共同决定。声警另行判定。'
  ][part])
 }
 // Magnify the same vector and its hot spots; keep both selection and focus on the page.
 const panToPart=()=>{
  const board=$('#system-board');
  if(!board.classList.contains('large'))return;
  const marker=$('#system .hit[aria-pressed=true]');
  if(!marker)return;
  const m=marker.getBoundingClientRect(),b=board.getBoundingClientRect();
  board.scrollLeft+=m.width>=b.width?m.left-b.left:(m.left+m.right-b.left-b.right)/2
 };
 actions('part',(v,a)=>{part=+v;drawPart();if(!a.classList.contains('hit'))panToPart()});
 for(const button of all('[data-magnify]')){
  const board=document.getElementById(button.getAttribute('aria-controls')),caption=button.textContent;
  button.onclick=()=>{
   const more=board.classList.toggle('large');
   button.setAttribute('aria-pressed',String(more));
   button.textContent=more?'适合屏宽':caption;
   button.nextElementSibling.textContent=more?'可横向滚动':'';
   if(more){board.tabIndex=0;if(button.dataset.magnify==='system')panToPart()}
   else{board.removeAttribute('tabindex');board.scrollLeft=0}
  }
 }
 function chamber(){
   const n=+$('#amount').value;
   sel('sensor',sensor);txt('#o-amount',n+' / 10');
   let s='';
   if(sensor===0){
     s=seg(53,39,396,39,white,6)+seg(53,180,396,180,white,6)+label(26,44,'＋')+label(26,186,'−');
     for(let i=0;i<11;i++){
      const x=75+i*29,up=i%2===0;
      let y=106+(up?-1:1)*(i>=n?42:8);
      s+=circle(x,y,11,i>=n?'#1e442f':'#453126',i>=n?mint:'#ea9875',1.6)+label(x,y+5,up?'−':'+','mono')
     }
   }else{
     s=seg(43,112,211,112,mint,4)+seg(213,112,402,112,gray,2,'6 4')+seg(32,94,32,132,white,13)+seg(266,11,306,44,white,10);
     s+=label(67,155,'光源')+label(345,54,'受光面');
     if(n>0)s+=seg(210,112,281,33,mint,1+n*.53);
   }
   for(let i=0;i<n*3;i++){let x=208+Math.sin(1.67*i)*(13+i%4*12),y=113+Math.cos(2.17*i)*(7+i%5*7);s+=circle(x,y,3.4,'#a7b3b0')}
   let pct=sensor?9+7*n:92-7*n;
   s+=seg(36,223,407,223,'#26332a',8)+seg(36,223,36+3.71*pct,223,mint,8)+label(35,257,sensor?'受光信号':'收集电流','axis','start')+label(410,257,sensor?'随微粒增多而上升':'随微粒增多而下降','axis','end');
   ht('#sensor',svg(442,267,s,'感烟机制示意'));
   txt('#variant',sensor?'光电式　Kidde p12040CA':'电离式　Kidde i12040ACA');
   txt('#mechanism',sensor?'光源与受光面错开。微粒使一部分光改变方向，受光信号上升。':'镅 241 衰变发出阿尔法粒子。空气电离后，正负载流子分别移向两极。');
   txt('#explain',sensor?'探烟的光束藏在测量腔里。外面闪动的红灯接收的是控制电路的决定。':'离子附着于微粒，迁移变慢，收集到的电流减小。以标称 0.9 微居里计，40 秒约有 133 万次衰变。待机红灯约闪一次，不能用它逐项计数。')
 }
 function twins(){
   sel('net',net);ht('#twins',table(['位置','警报声','红灯报警快闪'],['甲','乙'].map((t,i)=>[t,net===2?'无':'鸣响',i===net?'<span class="hot">有</span>':'无'])))
 }
 actions('net',v=>{net=+v;twins()});actions('sensor',v=>{sensor=+v;chamber()});watch('amount',chamber);
 // Plot height changes during a draw. Only a width change calls for a redraw.
 const panel=$('#plot');let plotWidth=panel.clientWidth,redraw=0;
 const monitor=new ResizeObserver(()=>{
   if(redraw||panel.clientWidth===plotWidth)return;
   redraw=requestAnimationFrame(()=>{redraw=0;if(plotWidth!==panel.clientWidth&&panel.isConnected){plotWidth=panel.clientWidth;diagram()}})
 });
 monitor.observe(panel);
 const hidden=()=>{if(document.hidden){pause();draw()}};
 document.addEventListener('visibilitychange',hidden);
 drawPart();chamber();twins();initial();draw();
 return ()=>{root.classList.remove("no-current");pause();monitor.disconnect();cancelAnimationFrame(redraw);document.removeEventListener('visibilitychange',hidden)}
};

panels.eraser=root=>{
 let mode='erase',which=0,show=1;
 root.innerHTML=`
  <div class="stage">
   <section class="panel">${title('信号端的计数','每个标记组各做 100 次')}
   <div id="fringes"></div>
   ${buttons('visible',[['只看合计',0],['分组对读',1]],1)}
   <p class="caption">图中点取四个相位。连线只用来辨认两组的关系，最右端重画第一处。</p>
   </section>
   <section class="panel">
   ${title('标记端','选择读法')}
   ${buttons('measure',[['按路径', 'path'],['按和与差','erase']],mode)}
   ${bar('vis','可见度',0,100,80,2)}
   <p class="caption">按和与差分组时，可见度控制条纹起伏的幅度。</p>
   <div class="hair">${title('交换组名','只改一个位置')}
   ${buttons('flip',[['不换',0],['0°',1],['90°',2],['180°',3],['270°',4]],0)}</div>
   <p class="summary" id="grouping"></p>
   </section>
  </div>
  <section class="panel mt">
  ${title('一对标记，两张表','两组各取百次，合计共二百次')}
  <div id="coincidence"></div>
  <div id="found"></div>
  <div class="subline"><a class="link" href="../assembly/index.html#run/10" id="check">按此表执行【警】 ↗</a><button id="dump">导出四个相位 ↓</button></div>
  </section>
  <section class="band"><h2>【警】在这里能查到什么？</h2>
  <div class="docs"><p>本例指定正组从高处起，负组从低处起。两组随相位反向起伏，过四分之一周又相等。取四个点，依这项约定核对。只给合计，组别已经丢失，核对就无从进行。</p><p>表内取模型期望数。若按路径读标记，本来就没有相反的起伏。拿它去核对有条纹的表，发警只表示所问的关系不成立。在真正的实验里，计数有波动，判断还得留出测量误差。</p></div></section>`;
 function draw(){
   const vis=+$('#vis').value,u=M.phase(mode,vis,which?[which-1]:[]),z=u.status,status=z.ok;
   const names=mode==='path'?['路径甲','路径乙']:['正组','负组'];
   const x=i=>46+110*i,y=v=>237-2.04*v,theta=[0,90,180,270];
   const lines=[...u.rows,u.rows[0]];
   let p='';
   for(let n of [0,25,50,75,100])p+=seg(46,y(n),486,y(n),n===50?'#7d8e84':'#24392d',1,n===50?'5 5':'')+label(35,y(n)+5,n,'mono','end');
   for(let i=0;i<=4;i++)p+=label(x(i),267,i*90+'°','mono');
   if(show)for(let k=0;k<2;k++){
     let hue=[mint,red][k],w=lines.map((row,i)=>[x(i),y(row[k])]);
     p+=poly(w,hue,k?2.5:4.6);
     w.forEach(([a,b])=>p+=circle(a,b,k?5:8,hue))
   }
   p+=poly(lines.map((r,i)=>[x(i),y((r[0]+r[1])/2)]),white,1.6);
   lines.forEach((r,i)=>p+=circle(x(i),y(50),3.3,white));
   if(which)p+=circle(x(which-1),262,24,'none',red,1);
   p+=label(46,310,'每百次合计','legend','start')+(show?label(264,310,names[0],'cool','start')+label(395,310,names[1],'hot','start'):'');
   ht('#fringes',svg(526,330,p,'合计折合每百次 50。'+(show?'两组依次为 '+u.rows.join('、'):'')));
   txt('#o-vis',vis+'%');$('#vis').disabled=mode==='path';sel('measure',mode);sel('visible',show);sel('flip',which);
   txt('#grouping',mode==='path'||!vis?'每一次分组，两组的预期计数都相同。':!which?'先换 180° 的两张组名。原来相隔半周的峰与谷会怎样？':which%2===0?'这处的两数本来就相等，互换后没有留下痕迹。':'对调两组，合计仍然每百次 50。分开读才看得出这一改动。');
   const rows=show?[[names[0],...u.rows.map(r=>r[0])],[names[1],...u.rows.map(r=>r[1])]]:[];
   rows.push(['合计',...u.rows.map(r=>r[0]+r[1])],['每百次',...z.means]);
   ht('#coincidence',table(['相位',...theta.map(a=>a+'°')],rows,'tn'));
   ht('#found',show?'<p class="summary">'+(status?'<b class="cool">【警】答零。</b> 两组起伏相反，符合所查的关系。':'<b class="hot">【警】答一。</b> 读数齐全，指定的分组关系却不成立。')+'</p><div class="mono packet">'+u.hex.match(/..../g).join('　')+'</div>':'<p class="summary">只看合计，无法交给【警】一张分组表。换到“分组对读”再核对。</p>');
   $('#check').hidden=!show;$('#check').href='../assembly/index.html#check/'+u.hex;
   $('#dump').onclick=()=>saveTSV('相位与标记.tsv',['相位',...theta],rows)
 }
 actions('measure',v=>{mode=v;draw()});actions('flip',v=>{which=+v;draw()});actions('visible',v=>{show=+v;draw()});watch('vis',draw);draw()
};
panels.state=root=>{
 let mode=0,active=5;
 const modes=['只禁初写','只隐初报','只禁第 5 轮写','允许全部'];
 root.innerHTML=`
  <section class="panel">
  ${title('让两次运行各走九轮','甲循原规则，乙只改一处')}
  ${buttons('way',modes.map((k,i)=>[k,i]),0)}
  <div id="displayState" class="mt"></div>
  <div id="earliest"></div>
  </section>
  <div class="stage mt"><div class="panel">
   ${title('逐轮查看','每轮先读入证据，再更新两格')}
   <div class="rack cells" id="steps"></div>
   <div id="cellDetail" class="mt"></div>
  </div><div class="panel">${title('第一轮输入','其后全为零')}
   ${bar('evidence','输入的方向和大小',-4,4,3)}
   <div class="rack">${tag('反向','ev',-3)}${tag('零','ev',0)}${tag('正向','ev',3)}</div>
   <p id="meaning" class="summary"></p>
  </div></div>
  <section class="band"><h2>把下一轮的起因找出来</h2>
  <div class="docs"><p>旧方向记作 <i>m</i>，适应量记作 <i>a</i>。每轮把输入加上两倍旧方向，再减适应量。所得达到 2 便取正，降至 −2 或更低便取负，居中取零。准许写入时，非零答案成为新方向。取零时仍留旧向。</p><p>适应量再加上留下的方向，限在 −4 到 4。隐去报告仅使观察者少见一次。禁止写入则可能改动后面每一轮的起点。</p></div>
  <div class="subline"><a class="link" href="#period">把观察延长到整个周期 ↗</a><button id="tsv">导出九轮 ↓</button></div></section>`;
 function draw(){
  const x=+$('#evidence').value,xs=[x,...Array(8).fill(0)],a=M.series(xs),b=M.series(xs,M.cfg,mode===0?[1]:mode===2?[5]:[]),views=[a,b];
  const report=(i,j)=>mode===1&&i===1&&j===0?'缺':sign(views[i][j].d);
  txt('#o-evidence',sign(x));sel('ev',x);sel('way',mode);
  ht('#steps',a.map((s,i)=>tag(i+1,'round',i+1,i+1===active)).join(''));
  actions('round',v=>{active=+v;draw()});
  ht('#displayState',table(['轮次',...a.map((s,i)=>i+1)],['甲','乙'].map((t,i)=>[t,...a.map((z,j)=>'<span class="'+(report(0,j)!==report(1,j)?'hot':j+1===active?'cool':'mono')+'">'+report(i,j)+'</span>')]),'rounds'));
  const diff=fn=>{let i=a.findIndex((c,j)=>fn(c,b[j],j));return i<0?'九轮同':('第 '+(i+1)+' 轮')};
  ht('#earliest',stats([['首次状态不同',diff((s,t)=>s.b!==t.b||s.h!==t.h)],['首次取定不同',diff((s,t)=>s.d!==t.d),'cool'],['首次报告不同',diff((s,t,j)=>report(0,j)!==report(1,j))]]));
  ht('#cellDetail',table(['第 '+active+' 轮','甲','乙'],[
    ['进入时 (m, a)',...views.map(t=>'('+t[active-1].m+', '+t[active-1].a+')')],
    ['合量',...views.map(t=>sign(t[active-1].v))],
    ['取定',...views.map(t=>sign(t[active-1].d))],
    ['留给下轮',...views.map(t=>'('+t[active-1].next.join(', ')+')')],
    ['报告',...views.map((t,i)=>report(i,active-1))]],'tn'));
  txt('#meaning',Math.abs(x)<2?'未曾越过阈值，无论允不允许第一次写，留下的方向都是零。':[
    '在第五轮，甲已经反向。乙一开始便没有留下方向，此后适应量也未改变。',
    '观察者未收到乙的首答。看内部记录，两边后来反向的时刻仍完全相同。',
    '乙第五轮仍和甲一样取定。不同发生在这一轮写入时，到第六轮才读得出。',
    '方向会在第五轮翻转。外面只给了一次输入，适应量仍能逐轮改变。'][mode]);
  $('#tsv').onclick=()=>saveTSV('两次生成.tsv',['路径','轮次','输入','旧向','旧适应','合量','取定','留下方向','留下适应','报告'],views.flatMap((v,i)=>v.map((s,j)=>['甲乙'[i],j+1,xs[j],s.m,s.a,s.v,s.d,s.b,s.h,report(i,j)])));
 }
 actions('way',v=>{mode=+v;draw()});actions('ev',v=>{$('#evidence').value=v;draw()});
 watch('evidence',draw);draw()
};
panels.volume=root=>{
  root.innerHTML=`
  <div class="stage">
  <div class="panel">${title('响应与读出范围','中心截面')}<div id="response"></div><div id="values"></div></div>
  <div class="panel">${title('改动读出的条件','峰值取 1')}
   ${bar('sigma','宽度 σ',0.25,2.5,1,.05)}
   ${bar('level','阈值 τ',1,99,61,1)}
   <div class="rack"><button id="fixed">令半径等于 σ</button><button id="double">宽度加倍</button></div>
   <p class="summary" id="comparison"></p>
  </div></div>
  <section class="band"><h2>从体积倒推源的大小</h2><div class="half">
   <div class="docs"><p>图中每个位置的响应随到原点的距离衰减。截断在同一比例，显示半径正比于响应宽度。在三维里扩大一倍，就会占去八倍的体积。</p><p>这项演算给的是显示机制。若手边只有一个测得的半径，源的大小与测量时的展宽仍可有多种配合。对字素本身是否占有空间，须另立检验。</p></div>
   <div class="panel">${title('固定读出的半径','求另一对参数')}<div id="mates"></div><p class="caption">以同一长度单位量半径和宽度，体积用它的三次方。表中阈值仅取近似值。</p></div></div>
   </section>`;
  let exact=true,prev=null;
  function draw(){
    const s=+$('#sigma').value,t=exact?Math.exp(-.5):+$('#level').value/100,r=M.radius(s,t),x0=250,L=Math.max(4.15,1.08*r.r),k=204/L,u=h=>165-h*135;
    txt('#o-sigma',f(s));txt('#o-level',exact?'exp(−½)':f(t));
    $('#fixed').setAttribute('aria-pressed',String(exact));$('#double').disabled=s>1.25;
    let dots=Array.from({length:201},(_,i)=>[x0+(i-100)*2.04,u(Math.exp(-.5*((i-100)*L/100/s)**2))]);
    let p=seg(46,165,455,165)+seg(46,165,46,20)+seg(x0,30,x0,165,gray,1,'2 4')+label(34,35,'1')+label(34,165,'0')+label(x0,187,'0','mono')+
     label(46,187,'−'+f(L,2),'mono')+label(454,187,f(L,2),'mono')+poly(dots,mint,3)+
     seg(46,u(t),455,u(t),red,1.7,'6 5')+label(10,u(t)+5,'τ','hot')+
     seg(x0-r.r*k,165,x0+r.r*k,165,white,5);
    for(const d of [-1,1])p+=seg(x0+d*r.r*k,165,x0+d*r.r*k,u(t),white,1.3)+circle(x0+d*r.r*k,u(t),4,white);
    let R=r.r*100/L;
    p+=circle(x0,315,100,'none','#35483c')+circle(x0,315,R,'#103524',mint,2)+circle(x0,315,3,white)+seg(x0,315,x0+R,315,white,1.5)+label(x0+R+11,321,'R','mono','start')+label(48,305,'过原点','axis','start')+label(48,330,'的截面','axis','start');
    ht('#response',svg(500,435,p,'阈值截得半径 '+f(r.r)));
    ht('#values',stats([['半径 R',f(r.r),'cool'],['三维体积 V',f(r.volume)]]));
    ht('#mates',table(['宽度','阈值','读出半径'],[1,1.5,2].map(m=>[f(s*m),f(Math.exp(-.5*(r.r/s/m)**2),5),f(r.r)]),'tn'));
    txt('#comparison',prev!==null?'刚才的体积为 '+f(prev)+'。现在是原来的 '+f(r.volume/prev)+' 倍。':'保持阈值，改动宽度。图上距离较大时坐标随图伸缩，数值仍按同一单位比较。')
  }
  $('#level').oninput=()=>{exact=false;prev=null;draw()};$('#sigma').oninput=()=>{prev=null;draw()};
  $('#fixed').onclick=()=>{exact=true;prev=null;$('#level').value=61;draw()};
  $('#double').onclick=()=>{let q=$('#sigma');prev=M.radius(+q.value,exact?Math.exp(-.5):+$('#level').value/100).volume;q.value=+q.value*2;draw()};draw()
};
panels.quotient=root=>{
 const ss=M.reachable(),d=ss.length,tree=M.tree(ss,4);
 let a=0,b=4,xs=[],secret=0,node=tree,path=[],known=ss.slice(),done=false;
 const pair=s=>'('+s.join(', ')+')',choose=i=>ss.map((s,k)=>'<option '+(k===i?'selected':'')+' value="'+k+'">'+pair(s)+'</option>').join(''),show=out=>out.length?out.map(sign).join('　'):'—';
 const totals=Array.from({length:6},(_,n)=>{
  let groups=0;
  for(let k=0;k<3**n;k++){let q=Array.from({length:n},(_,j)=>M.inputs[Math.floor(k/3**j)%3]);groups=Math.max(groups,M.partition(ss,q).length)}
  return groups
 });
 root.innerHTML=`
 <div class="stage">
 <section class="panel">${title('从两个起点出发','方向与适应量')}
  <div class="rack"><label>甲　<select id="left">${choose(a)}</select></label> <label>乙　<select id="right">${choose(b)}</select></label></div>
  <div id="responsePairs" class="mt"></div>
  <div class="subline"><button class="solid" id="pairChoice">找最短输入</button><button class="ghost" id="nextPair">换一对</button></div>
  <p class="summary" id="pairNote"></p>
 </section>
 <section class="panel">${title('自己发问','指定下一次的输入')}
   <div class="rack">${[-2,0,2].map(v=>tag(sign(v),'stimulus',v)).join('')}</div>
   <div class="rack"><button id="undo">撤掉末问</button><button id="reset">清空</button></div>
   <p class="caption">每个起点都收到同一串输入。两串回答第一次有别，便能区分这两个起点。每串最多排五问。</p>
 </section>
 </div>
 <section class="panel mt">
 ${title('同时给十七个起点发问','同框的起点给出相同回答')}
 <div class="splitnote"><span id="trials" class="mono"></span><span id="total" class="cool"></span></div>
 <div id="pair-box" class="groups"></div>
 <div class="subline"><button id="four">全问零四次</button><button id="five">再问一次零</button></div>
 <div class="hair" id="totalRows"></div>
 <p class="caption">表中逐一试过所有固定输入，给出相同长度下的上限。任选四次，不可能全分开。</p>
 </section>
 <section class="band">
   <h2>答一问，再选下一问</h2>
   <div class="stage">
    <section class="panel">${title('逐步缩小备选','至多四问')}
     <div id="branches"></div>
     <div class="subline"><button class="solid" id="sendNext">下一问</button><button id="other">另选起点</button></div>
    </section>
    <div><p class="docs">四次已经够用。程序先定下一个起点，再依前次回答决定下一次输入。右端一栏数还有多少起点符合到此为止的全部回答。</p>
    <p id="answer" class="lead"></p><button id="reveal">查看起点</button></div>
   </div>
 </section>`;
 function draw(){
  const ca=M.code(ss[a],xs),cb=M.code(ss[b],xs),j=ca.findIndex((n,i)=>n!==cb[i]),same=a===b;
  ht('#responsePairs',table(['所问','共同输入与各自的回答'],[['输入',show(xs)],['甲',show(ca)],['乙',show(cb)]],'tn'));
  txt('#pairNote',same?'两端起点相同。换一端再试。':j<0?(xs.length?'这串输入还分不开它们。':'甲乙尚未收到任何输入。'):'第 '+(j+1)+' 问初次分开，甲答 '+sign(ca[j])+'，乙答 '+sign(cb[j])+'。');
  $('#pairChoice').disabled=same;$('#undo').disabled=!xs.length;all('[data-stimulus]').forEach(el=>el.disabled=xs.length>=5);
  const rows=M.partition(ss,xs);
  txt('#trials','输入　'+show(xs));txt('#total',rows.length+' 类　/　同长最多 '+totals[xs.length]+' 类');
  ht('#pair-box',rows.map(group=>'<div class="cluster"><small>'+(slots(M.code(group[0],xs))||'未问')+'</small>'+group.map(s=>'<span class="'+(s===ss[b]?'hot':s===ss[a]?'cool':'')+'">'+pair(s)+'</span>').join('')+'</div>').join(''));
  ht('#totalRows',table(['串长',0,1,2,3,4,5],[['排法总数',...totals.map((n,i)=>3**i)],['最多分出',...totals]],'tn'))
 }
 const nextSecret=()=>{secret=(secret+7)%d;node=tree;path=[];known=ss.slice();done=false;txt('#reveal','查看起点');ask()};
 function ask(){
  ht('#branches',table(['次序','输入','所答','备选数'],[[0,'—','—',d],...path.map(([x,a,n],i)=>[i+1,sign(x),sign(a),n])],'tn'));
  $('#sendNext').disabled=!!node.done;txt('#sendNext',node.done?'已分开':'第 '+(path.length+1)+' 问　给 '+sign(node.x));
  txt('#answer',node.done?'只余 '+pair(known[0])+'。':done?'预先选了 '+pair(ss[secret])+'。':'起点已选定。');$('#reveal').disabled=!!node.done
 }
 $('#sendNext').onclick=()=>{
   const x=node.x,xs=[...path.map(q=>q[0]),x],z=M.code(ss[secret],xs).at(-1);
   known=known.filter(s=>M.code(s,xs).at(-1)===z);path.push([x,z,known.length]);node=node.branches[z];ask()
 };
 $('#other').onclick=nextSecret;$('#reveal').onclick=()=>{done=!done;txt('#reveal',done?'隐藏起点':'查看起点');ask()};
 $('#pairChoice').onclick=()=>{xs=M.distinguish(ss[a],ss[b]);draw()};
 $('#left').onchange=e=>{a=+e.target.value;draw()};$('#right').onchange=e=>{b=+e.target.value;draw()};
 $('#nextPair').onclick=()=>{a=(a+3)%d;b=(b+7)%d;if(b===a)b=(b+1)%d;$('#left').value=a;$('#right').value=b;xs=[];draw()};
 actions('stimulus',v=>{if(xs.length<5)xs.push(+v);draw()});
 $('#undo').onclick=()=>{xs.pop();draw()};$('#reset').onclick=()=>{xs=[];draw()};
 $('#four').onclick=()=>{xs=[0,0,0,0];draw()};$('#five').onclick=()=>{xs=[0,0,0,0,0];draw()};
 draw();ask()
};
panels.read=root=>{
 const questions=[['睡','0011','自报入睡','自报入梦'],['柔','0001','随力改变形状','运动仍相续'],['辨','0110','甲留原字','乙留原字']];
 const ids=['00','01','10','11'],names=['各占四分之一','只取 01','01 与 10 等分','偏向 11'];
 let ix=1,weights=[1,1,1,1];
 const presets=[[1,1,1,1],[0,1,0,0],[0,1,1,0],[1,1,1,5]];
 root.innerHTML=`
  <div class="stage">
   <div class="panel">${title('制备同一个纯态','四种基底的相对权重')}
   ${buttons('gate',questions.map(([s],i)=>[tile(s),i]),ix)}
   <p class="summary" id="props"></p>
   <div class="half sliders">${ids.map((s,i)=>bar('w'+i,s,0,10,1)).join('')}</div>
   <div class="rack">${names.map((t,i)=>tag(t,'prepare',i)).join('')}</div>
   </div>
   <div class="panel">${title('两条线路的首答','同一张答表')}
    <div id="encoding"></div><div id="prob"></div>
    <p class="caption">各权重先归一成概率。振幅取概率的非负平方根，制备过程在两路相同。</p>
   </div>
  </div>
  <section class="panel mt">
   ${title('撤去制备，查回零的概率','两格都须回到零')}
   <div id="rates"></div>
   <p class="lead" id="difference"></p><div id="terms"></div>
  </section>
  <section class="band"><h2>为什么同答还会有差别？</h2>
  <div class="half docs"><p>只读答案，同一答案内部的相干还可能留下。读了两格再去计算，四项已经各自分开。把细读得到的两位从表里删掉，不会自动恢复它们之间的相干。</p><p>第一路先把同答概率合并，再平方相加。第二路把四种概率分别平方再加。差额恰好来自同答组内各对概率的交叉项。若组里至多一个取值有权重，差额即为零。</p></div></section>`;
 function draw(){
  let [op,mask,f1,f2]=questions[ix],out=M.readAgain(mask,weights);
  sel('gate',ix);sel('prepare',presets.findIndex(p=>String(p)===String(weights)));txt('#props','第一位问“'+f1+'”，第二位问“'+f2+'”。');
  ids.forEach((s,i)=>{txt('#o-w'+i,weights[i]);$('#w'+i).value=weights[i]});
  ht('#encoding',table(['两格','概率','答'],ids.map((s,i)=>[s,out?pct(out.p[i]):'—',mask[i]]),'tn'));
  if(!out){ht('#prob','');ht('#rates','');ht('#terms','');txt('#difference','四项权重全为零，不能制备。至少选一项。');return}
  ht('#prob',stats([['答零',pct(out.q[0])],['答一',pct(out.q[1]),'cool']]));
  ht('#rates',meters([['只测答案',out.coarse,mint],['分读两格',out.fine,red]]));
  let delta=out.coarse-out.fine;
  txt('#difference',delta<1e-10?'这一次两条线路回零的概率也相同。换一种制备再看。':'相差 '+f(100*delta,3)+' 个百分点。两条线路第一次都以 '+pct(out.q[1])+' 的概率报一。');
  ht('#terms',table(['首答与回零','答零且回零','答一且回零','合计'],[['只测答案',...out.c.map(x=>f(x,5)),f(out.coarse,5)],['分读两格',...out.f.map(x=>f(x,5)),f(out.fine,5)]],'tn'))
 }
 actions('gate',v=>{ix=+v;draw()});actions('prepare',v=>{weights=presets[+v].slice();draw()});
 ids.forEach((s,i)=>$('#w'+i).oninput=e=>{weights[i]=+e.target.value;draw()});draw()
};
panels.period=root=>{
 root.innerHTML=`
 <div class="stage">
  <div class="panel">${title('适应量的轨迹','从第一次写入后开始')}
   <div id="orbit"></div>
   <div id="periods"></div>
   <p id="result" class="summary"></p>
  </div>
  <div class="panel">
   ${title('只调四个量','正负阈值对称')}
   ${bar('cap','截幅上限 L',1,10,4)}${bar('rate','每轮步长 r',1,5,1)}
   ${bar('theta','阈值 θ',1,5,2)}${bar('gain','增益 g',0,5,2)}
   <div class="rack"><button id="low">上限少一格</button><button id="rim">恰好能翻转</button></div>
  </div>
 </div>
 <section class="band"><h2>哪一轮重现了先前的状态？</h2>
 <div class="half">
   <div class="panel">${title('每轮过后','方向和适应量合看')}<div id="phasePlane"></div></div>
   <div><p class="docs">翻转要使适应量的绝对值至少达到增益与阈值之和。每轮只移一格而能翻转时，完整一周的轮数恰为这个和的四倍。步长更大，有可能越过边界，程序逐格查找第一次重现。</p>
   <p id="turn" class="lead"></p>
   <button id="cycleDown">保存逐轮记录 ↓</button></div>
 </div>
 </section>`;
 const keys=['cap','rate','theta','gain'];
 function draw(){
  let c=Object.fromEntries(keys.map(k=>[k,+$('#'+k).value])),K=c.theta+c.gain;
  keys.forEach(k=>txt('#o-'+k,c[k]));$('#low').disabled=K<=1;
  let o=M.orbit(c),a=M.series([c.theta,...Array(Math.max(23,o.out.length+3)).fill(0)],c);
  let x=i=>39+443*i/(a.length-1),L=Math.max(K,c.cap),y=v=>157-125*v/L;
  let p=seg(37,y(0),485,y(0),gray);
  for(let v of [K,-K]){
   p+=seg(38,y(v),486,y(v),red,1.4,'5 5')+label(29,y(v)+5,sign(v),'mono','end')
  }
  p+=poly(a.map((s,i)=>[x(i),y(s.h)]),mint,2.5);
  a.forEach((s,i)=>{
   let flipped=i>0&&s.b!==s.m;
   p+=circle(x(i),y(s.h),flipped?5:2.5,flipped?red:mint);
   if(!(i%5)&&i<=a.length-3||i===a.length-1)p+=label(x(i),308,i+1,'mono')
  });
  p+=label(38,342,'虚线为翻转界，红点为改向的轮次','axis','start');
  ht('#orbit',svg(510,356,p,'适应量在 '+a.length+' 轮中的变化'));
  ht('#periods',stats([['翻转界 K',K],['入环前步数',o.pre],['最小周期',o.period,'cool']]));
  txt('#result',c.cap<K?'上限低于翻转界。方向仍正，最后停在 (1, '+c.cap+')。':c.rate===1?'两侧都可翻转。步长为一，周期为 4 × '+K+' = '+o.period+'。':'上限已容许翻转。每轮走 '+c.rate+' 格，程序依实际到达的状态判定周期。');
  txt('#turn','第 '+(1+o.pre+o.period)+' 轮结束时，两格又与第 '+(o.pre+1)+' 轮末相同。');
  const u=a=>212+170*a/c.cap,v=m=>m>0?52:161;
  let q=seg(42,52,382,52,'#354c3c')+seg(42,161,382,161,'#354c3c')+label(18,57,'+','mono')+label(18,166,'−','mono');
  for(let n of [-c.cap,0,c.cap])q+=label(u(n),205,n,'mono');
  o.cycles.forEach(t=>{q+=seg(u(t.a),v(t.m),u(t.h),v(t.b),'#508f66',2)});
  o.out.forEach((t,i)=>{q+=circle(u(t.a),v(t.m),i===o.pre?8:5,i<o.pre?gray:i===o.pre?red:mint)});
  q+=label(42,238,'灰点在环外，红点为环的起点','axis','start');
  ht('#phasePlane',svg(423,255,q,'状态环，横轴为适应量，纵轴为所留方向'));
  $('#low').onclick=()=>{$('#cap').value=K-1;draw()};$('#rim').onclick=()=>{$('#cap').value=K;draw()};
  $('#cycleDown').onclick=()=>saveTSV('生成器的轨迹.tsv',['轮次','输入','取定','方向','适应量'],a.map((t,i)=>[i+1,t.x,t.d,t.b,t.h]))
 }
 watch(keys.join(' '),draw);draw()
};
panels.compare=root=>{
 let xs=[3,2,-2,0,2,0,0,0,0],hide=[],n=3,sol=[];
 const turns=xs.map((v,i)=>i+1),askNames=['反馈','读出','时序'];
 root.innerHTML=`
 <section class="panel">
  ${title('九轮中的三种回答','首轮固定给 3')}
  <div id="probes" class="nine">${turns.map(i=>'<label>第 '+i+' 轮<select id="x'+i+'" aria-label="第 '+i+' 轮输入" '+(i===1?'disabled':'')+'>'+(i===1?[3]:[0,2,-2]).map(v=>'<option value="'+v+'">'+sign(v)+'</option>').join('')+'</select></label>').join('')}</div>
  <div id="compareRows"></div>
  <div class="subline"><span>点击轮次，遮掉这一轮的报告</span><div class="rack cells" id="masks">${turns.map(i=>tag(i,'mask',i-1)).join('')}</div></div>
  <div id="distances"></div><p class="lead" id="minimum"></p>
 </section>
 <section class="band">
   <h2>如果只准再送三次输入</h2>
   <div class="stage">
    <section class="panel">
     ${title('穷举所有位置与正负组合','每次给 +2 或 −2')}
     ${buttons('howmany',[['追加一次',1],['追加两次',2],['追加三次',3]],n)}
     <div id="plans" class="mt"></div>
     <div class="subline"><button id="applyBest" class="solid">采用首选</button><button id="unmask">恢复全部报告</button><button id="exportPlan">导出各方案 ↓</button></div>
    </section>
    <div><p class="docs">两套预言在几轮答得不同，距离就是几。先让最难分的一对尽量分开。若有并列，再取三对距离之和最大者。被遮掉的报告不计距离，内部的状态照常更新。</p><p class="summary" id="bestLine"></p></div>
   </div>
   <div class="docs"><p><strong>反馈</strong>让每次追加输入参与取定和写入。<strong>读出</strong>只改本轮回答，旧的时钟仍走自己的路。<strong>时序</strong>从首轮以后就听任时钟运行。</p></div>
 </section>`;
 function draw(){
  const r=M.rivals(xs,hide);
  xs.forEach((v,i)=>$('#x'+(i+1)).value=v);
  all('[data-mask]').forEach(b=>{let i=+b.dataset.mask;b.setAttribute('aria-pressed',String(hide.includes(i)));b.setAttribute('aria-label','遮去第 '+(i+1)+' 轮报告')});
  ht('#compareRows',table(['轮次',...turns],r.traces.map((a,k)=>[askNames[k],...a.map((v,i)=>hide.includes(i)?'<span class="faint">·</span>':r.traces.every(b=>b[i]===v)?sign(v):'<span class="cool">'+sign(v)+'</span>')]),'rounds'));
  ht('#distances',stats([['反馈与读出',r.distance[0]],['反馈与时序',r.distance[1]],['读出与时序',r.distance[2]],['最小距离',r.min,'cool'],['三对之和',r.sum]]));
  const k=xs.slice(1).filter(Boolean).length;
  txt('#minimum','已追加 '+k+' 次。'+(r.min===0?'至少还有两套预言无法区别。':r.min>=3?'即使再错记一处，仍可按最近的一行认回原来的预言。':'剩下的报告足以分开三套预言，尚不能保证容许一次错记。'));
  sol=M.plans(n,hide);sel('howmany',n);const best=sol[0],max=sol.filter(z=>z.min===best.min),same=max.filter(z=>z.sum===best.sum);
  ht('#plans',table(['方案数','最小距离上限','再比总和','首选数'],[[sol.length,best.min,best.sum,same.length]],'tn'));
  txt('#bestLine','达到距离上限的有 '+max.length+' 种。首选'+(same.length===1?'只有一项':'有 '+same.length+' 项，先列一项')+'。在'+best.xs.map((v,i)=>v&&i?'第 '+(i+1)+' 轮给 '+sign(v):'').filter(Boolean).join('、')+'。');
 }
 turns.slice(1).forEach(i=>$('#x'+i).onchange=e=>{xs[i-1]=+e.target.value;draw()});
 actions('mask',v=>{hide=hide.includes(+v)?hide.filter(n=>n!==+v):hide.concat(+v);draw()});
 actions('howmany',v=>{n=+v;draw()});
 $('#applyBest').onclick=()=>{xs=sol[0].xs.slice();draw()};$('#unmask').onclick=()=>{hide=[];draw()};
 $('#exportPlan').onclick=()=>saveTSV('九轮试探方案.tsv',['隐去轮次',...turns.map(t=>'第'+t+'轮'),'反馈与读出','反馈与时序','读出与时序','最小距离','总和'],sol.map(q=>[hide.map(i=>i+1).join('、'),...q.xs,...q.distance,q.min,q.sum]));draw()
};
panels.processor=root=>{
 let mode='封',x=1,u=0,bypass=false;
 const ways=[['直通','通'],['抹去输入','抹'],['只封直达','封'],['锁死出口','锁']];
 root.innerHTML=`
 <div class="panel pr">
   ${title('同一句“出去”','三个位置，两次读回')}
   <div class="subline">${buttons("route-way",ways,mode)}<button id="bypass" aria-pressed="false">另接一条旁路</button></div>
   <div id="circuit-board" class="proc"></div>
   <div class="subline"><div><p class="caption">声音送到</p>${buttons("proc-x",[['没有',0],['听到了',1]],x)}</div>
    <div><p class="caption">本人的决定</p>${buttons('proc-u',[['留下',0],['出去',1]],u)}</div>
    <div><button class="solid" id="second-test">再问一次　→</button></div>
   </div>
   <p id="proc-answer" class="summary" aria-live="polite"></p>
 </div>
 <div class="stage mt">
  <div class="panel">${title('保留的区别','改变本人决定以后')}<div id="trans-table"></div>
   <p id="proc-status" class="caption"></p>
  </div>
  <div class="panel">${title('声、意、路',tile('态')+' '+tile('刻'))}<div id="three-places"></div>
   <p class="summary">第一问看有没有走出去。第二问把本人意愿从留下改为出去。再查一次原话能否复述。三种处理的效果就能分开。</p>
   <p class="caption">这是对通路的逻辑检验。表中各量由模型给定，不代替对当事人的调查。</p>
   <a class="link" href="../assembly/index.html#run/17">读“传识”的十二行汇编 ↗</a>
  </div>
 </div>`;
 function update(){
  sel('route-way',mode);sel('proc-x',x);sel('proc-u',u);$('#bypass').setAttribute('aria-pressed',String(bypass));
  const t=A.transmit(x,u,mode,bypass),{heard:h,direct:g,acted:f}=t;
  const ink=v=>v?mint:'#496057',lines=[];
  const add=(d,on)=>lines.push('<path d="'+d+'" stroke="'+ink(on)+'" stroke-linecap="round" stroke-width="3" fill="none"/>'),
   node=(x,y,txt,on,c='')=>lines.push('<rect x="'+(x-62)+'" y="'+(y-25)+'" width="124" height="50" rx="4" fill="#0b1510" stroke="'+(c||ink(on))+'" stroke-width="1.6"/><text text-anchor="middle" x="'+x+'" y="'+(y+7)+'" font-size="20" fill="'+(c||ink(on))+'">'+txt+'</text>');
  add('M85 111V185',h);add('M147 86H253',h);add('M377 86H506V126H571',g);
  add('M377 211H506V126',u);add('M506 126H575',f);add('M85 60V26H506V126',t.bypass);
  if(bypass)lines.push('<text x="300" y="19" text-anchor="middle" fill="'+(t.bypass?mint:'#91a29a')+'" font-size="15">旁路开启</text>');
  node(85,86,x?'声音已到':'无声',x);node(85,211,h?'能复述':'无复述',h);
  node(315,86,mode==='封'?'已封直达':mode==='抹'?'输入抹去':'允许直达',g,mode==='封'||mode==='抹'?red:'');
  node(315,211,u?'自己想走':'本人想留',u);node(628,126,f?'走出去':'留下来',f,mode==='锁'?red:'');
  lines.push(circle(506,126,7,mode==='锁'?red:ink(f)));
  if(mode==='锁')lines.push('<text x="544" y="103" font-size="15" fill="'+red+'" text-anchor="middle">出口锁闭</text>');
  ht('#circuit-board',svg(716,255,lines.join(''),'声音、复述、直达、本人决定和行动之间的通路'));
  txt('#second-test',u?'再试留下　→':'再试出去　→');
  txt('#proc-answer',(h?'能复述。':'没有留下可复述的内容。')+(f?'走了出去。':'留下来了。')+(f!==u?(mode==='锁'?'本人要走，出口却锁住了。':bypass&&mode==='封'?'复核发现，直接通路虽已封住，声音仍能经旁路引出行动。':'即使本人想留，声音也能直接引出行动。'):u?'他自己的决定还能改变结果。':'等他自己决定时，再试一次。'));
  const val=b=>b?'能':'不能';
  ht('#trans-table',table(['处理','复述','想留能留','想走能走'],ways.map(([s,k])=>[s,val(A.transmit(x,0,k,bypass).heard),val(!A.transmit(x,0,k,bypass).acted),val(A.transmit(x,1,k,bypass).acted)]),'',ways.findIndex(v=>v[1]===mode)));
  ht('#three-places',stats([['声位',h,'cool'],['意位',u,'cool'],['直达许可',+(mode!=='封')],['行动',f,f!==u?'hot':'cool']]));
  txt('#proc-status',bypass?'旁路保留。只读路位，会漏掉这条通向出口的线。':'关闭旁路。三项皆能，才同时保留了内容与选择。')
 }
 $('#bypass').onclick=()=>{bypass=!bypass;update()};
 $('#second-test').onclick=()=>{u=1-u;update()};
 actions('route-way',v=>{mode=v;update()});actions('proc-x',v=>{x=+v;update()});actions('proc-u',v=>{u=+v;update()});update()
};

panels.control=root=>{
 const code=s=>s.toString(2).padStart(2,'0'),mean=s=>['两层都未听出','只听出不舍','只听出请先走','两层都听出了'][s],ops={P:'改停连',Q:'改收声'};
 let start=0,history=[],lock=0;
 root.innerHTML=`
  <div class="panel">
    ${title('试改一封有声家书','两位依次记先走、不舍')}
    <div id="voice"></div>
    <div id="moves"></div>
    <div class="subline"><div class="rack"><button id="opP" class="solid">P　改停连</button><button id="opQ">Q　改收声</button></div><div class="rack"><button id="undo">撤回一步</button><button id="clear">重来</button></div></div>
    <p id="future" class="summary" aria-live="polite"></p>
  </div>
  <div class="stage mt">
    <section class="panel">
     ${title('从哪一种听感开始','改动初值会清空试改')}
     ${buttons('initial',[0,1,2,3].map(v=>[code(v),v]),0)}
     <p class="caption" id="first"></p>
     <div class="hair">${title('不许在中间改掉的已得项','须从第一步保留')}
     <div class="rack">${tag('先走','lock',2)}${tag('不舍','lock',1)}</div>
     ${bar('budget','最多再改几步',0,3,2)}
     <div class="subline"><button id="solve">求最短次序</button><button id="playSol" hidden>依次试改</button></div>
     <p class="summary" id="solution"></p></div>
    </section>
    <section class="panel">
     ${title('改前和改后','当前听感所在行')}
     <div id="matrix"></div>
     <p class="caption">表中记一间假想录音室的听辨结果。实际听感要另请听者判断。</p>
     <p class="docs">“别等”连在一起，使请对方先走的意思清楚。把“我”的尾音留长一些，可以让对方听出不舍。先有一项，第二项未必能直接加上去。</p>
    </section>
  </div>`;
 function draw(){
  let s=start,jobs=[[start,'初听']];for(const h of history){s=M.moves[h][s];jobs.push([s,ops[h]])}
  ht('#voice','<div class="letter">'+['你','别','等','我'].map((t,i)=>'<i class="'+(i===1&&(s&2)?'pairon':i===3&&(s&1)?'held':'')+'">'+t+'</i>').join('')+'</div><p class="lead mid">'+mean(s)+'</p>');
  ht('#moves','<div class="moves">'+jobs.map(([v,t],i)=>'<span><small>'+t+'</small><b>'+code(v)+'</b></span>').join('')+'</div>');
  let disabled=h=>((M.moves[h][s]^start)&lock)!==0;
  for(let h of 'PQ')$('#op'+h).disabled=disabled(h)||history.length>=12;
  txt('#future',history.length>=12?'已保留十二步。可以撤回或另起一次。':s===3?'已到 11。两项都能从同一遍听出。':history.length?'刚才的'+ops[history.at(-1)]+'使两项合记为 '+code(s)+'。':'目标为 11。试把两处都改一次，再交换改动的先后。');
  $('#undo').disabled=history.length===0;sel('initial',start);txt('#first',mean(start)+'。');
  all('[data-lock]').forEach(b=>{let i=+b.dataset.lock;b.setAttribute('aria-pressed',String(!!(lock&i)));b.disabled=!(start&i)});
  txt('#o-budget',$('#budget').value);
  ht('#matrix',table(['改前','P 后','Q 后'],[0,1,2,3].map(v=>[code(v),code(M.moves.P[v]),code(M.moves.Q[v])]),'tn',s));
  txt('#solution','');$('#playSol').hidden=true;
  $('#solve').onclick=()=>{
    const a=M.solve(s,3,+$('#budget').value,lock);
    txt('#solution',a===null?'依现有步数与保留条件，到不了 11。':a===''?'已到目标，零步即可。':a.length+' 步。'+[...a].map(h=>h+' '+ops[h]).join(' → ')+'。');
    $('#playSol').hidden=!a||history.length+a.length>12;$('#playSol').onclick=()=>{history.push(...(a||''));draw()}
  }
 }
 actions('initial',v=>{start=+v;lock=0;history=[];draw()});
 actions('lock',v=>{lock^=+v;history=[];draw()});
 $('#budget').oninput=draw;for(const h of 'PQ')$('#op'+h).onclick=()=>{history.push(h);draw()};
 $('#undo').onclick=()=>{history.pop();draw()};$('#clear').onclick=()=>{history=[];draw()};draw()
};
panels.miao=root=>{
 let channels=[true,false],pick=0;
 const ids=[...'甲乙丙丁'],item=i=>[i<2?'柑橘':'松脂',i%2?'面粗':'面细'],val=i=>item(i).filter((n,k)=>channels[k]).join(' · ')||'无';
 root.innerHTML=`
 <div class="stage">
 <section class="panel">
  ${title('留给另一人的记录','可以独立开关')}
  <div class="rack">${tag('传气味','sense',0)}${tag('传触感','sense',1)}</div>
  <div id="swatches"></div>
 </section>
 <section class="panel">${title('六对依次比较','选一对细查')}
 <div class="six" id="choices"></div>
 <div id="lost"></div>
 <div id="addr"></div>
 </section>
 </div>
 <div class="panel mt">
  ${title('一对布在汇编中的表示','同一布位，两次写入')}
  <div class="half">
   <div><pre id="fibre"></pre><button id="copyRows">导出这五行 ↓</button></div>
   <div><p class="summary" id="pointers"></p><p class="caption">把能交出的区别压成一个字，放在性位。完整记录还带有材料代号。两次读数比较全记录与只比性位所得的答案，决定是否留下外指。</p></div>
  </div>
 </div>
 <div class="band"><h2>【妙】指往何处？</h2>
 <p class="docs">甲乙同有柑橘气，丙丁同有松脂气。原来还凭手感分得开。若只得一列气味，这两对就各少了一项区别。把触感送来再看，少掉的区别又可找回。指针能指出从哪两次读数追问下去，自己却不能替人摸到粗细。</p>
 <div class="subline"><a class="link" href="../assembly/index.html#run/9">换作水滴，借一处窗景 ↗</a><a class="link" href="../yipin/index.html">到意频中查另一条未决的记录 ↗</a></div></div>`;
 function draw(){
  const pairs=M.cloth(channels),selp=pairs[pick],lost=pairs.filter(z=>!z.known).length;
  all('[data-sense]').forEach(b=>b.setAttribute('aria-pressed',String(channels[+b.dataset.sense])));
  ht('#swatches',table(['原件','原来的区别','交付的记录'],ids.map((s,i)=>[s,item(i).join(' · '),val(i)])));
  ht('#choices',pairs.map(({i,j,known},k)=>tag('<b>'+ids[i]+ids[j]+'</b><small>'+(known?'可辨':'向外追问')+'</small>','fabric',k,k===pick,known?'clear':'lost')).join(''));
  actions('fabric',v=>{pick=+v;draw()});
  ht('#lost',stats([['仍可分',6-lost,'cool'],['须追问',lost]]));
  const mark=i=>channels[0]&&channels[1]?'壹贰叁肆'[i]:channels[0]?item(i)[0][0]:channels[1]?item(i)[1][1]:'同';
  let {i,j}=selp,rows=[i,j].flatMap(n=>['刻','态'].map(op=>[op,'布',mark(n),ids[n]].join(' '))).concat('妙 布 '+mark(j)+' '+ids[j]),src=rows.join('\n');
  const z=A.execute(A.parse(src)).events.at(-1);
  ht('#addr','<div class="address">'+tile('妙')+(z.pointer?' <span>→</span> '+tile('??'):'<span class="cool">无须外指</span>')+'</div>');
  txt('#fibre',src);
  txt('#pointers','按材料代号取 '+ids[i]+'、'+ids[j]+'。交出“'+val(i)+'”与“'+val(j)+'”，性位分别记 '+mark(i)+'、'+mark(j)+'。两问得 '+z.bits+'。'+(z.pointer?'应当回查两次读出，地址为 '+z.pointer.where.map(a=>A.hex(a,4)).join(' 和 ')+'。':'保留下来的材料足以分开。'));
  $('#copyRows').onclick=()=>download('两片布.txt',src+'\n','text/plain;charset=utf-8')
 }
 actions('sense',v=>{channels[+v]=!channels[+v];draw()});draw()
};
// 分期与登记的屏幕始终分开。测得的眼电不送入模拟器充当判据。
const D=globalThis.DreamMachine,ex=globalThis.LabEvidence;
function binfile(name,bytes,type='application/octet-stream'){
 const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500);
}
const htmlFile=(s,v,format)=>binfile(s,JSON.stringify(v,null,2)+'\n',format||'application/json;charset=utf-8');
const well=(id,x='')=>'<div id="'+id+'" class="subwell" aria-live="polite">'+x+'</div>';
const ink=(x,y,t,c=white,n=18,a='middle')=>'<text style="fill:'+c+';font-size:'+n+'px" x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+n+'" font-family="var(--sans)">'+t+'</text>';
const mono=(x,y,t,c=white,n=17,a='middle')=>'<text style="fill:'+c+';font-size:'+n+'px" x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+n+'" font-family="var(--mono)" class="code-plot">'+t+'</text>';
const bd=(x,y,w,h,fill,stroke='none',r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" rx="'+r+'"/>';
const tint='#14251c';
const wirePad=(code,id='')=>'<pre class="asm-pad"'+(id?' id="'+id+'"':'')+'><code>'+safe(code)+'</code></pre>';
const labKey=(lab,c=mint)=>'<span class="labkey" style="--k:'+c+'">'+lab+'</span>';
const lighttxt=(s,on=true)=>'<span class="'+(on?'hot':'warn')+'">'+s+'</span>';
function keyPlot(sel,step){
 const node=$(sel);node.style.cursor='crosshair';
 node.onclick=e=>{const box=node.getBoundingClientRect();step((e.clientX-box.left)/box.width)}
}
panels.wake=root=>{
 let sample='nested',offset=4,mode='ok',report=true;
 const modes=[['逐项接通','ok'],['开关接反','inverted'],['层号不合','stale'],['收件处忙','busy'],['留存中断','power']];
 root.innerHTML=`<div class="panel">${title("梦流的去向","只改变第一次最外层的交接")}${buttons('experience',[['梦中梦','nested'],['梦里自报','simple'],['失登又入梦','again'],['清醒梦','lucid']],sample)}
 <div id="layerlog" class="sleep-rail"></div>${well('current')}</div>
 <div class="stage mt"><section class="panel">${title('一次出梦的交接','选时格，或直接点图')}<div id="gates"></div>
 ${bar('tick','取样时格',0,8,4)}<div class="rail break">${tag('早取一格','syn',2)}${tag('回到中点','syn',4,true)}${tag('迟取一格','syn',6)}</div>
 <p class="caption">第 3 至 5 格，方向与来码同时有效。机内相对时间，没有换算成生理时长。</p></section>
 <section class="panel">${title('在一处断开','单一故障')}${buttons('failure',modes,'ok')}
 <div id="wakebits" class="bitstack"></div><div class="hair">${buttons('report',[['保留报告',1],['失收报告',0]],1)}</div></section></div>
 <div class="panel mt"><div class="titleline"><b>出口与收件簿</b><button id="wakelog">保存这次试算 ↓</button></div><div id="waketable"></div><p class="summary" id="meaning"></p>
 <details class="xdetails"><summary>查本次程序与出口</summary><div id="wsrc"></div><p class="caption">0FFF 仅为来码。若把它写成指令，取指会拒收。</p></details></div>`;
 function draw(){
  const z=D.boundary(D.samples[sample],mode,report,offset),a=z.sample,source=D.samples[sample],ws=z.wakes;
  sel('experience',sample);sel('failure',mode);sel('report',+report);sel('syn',offset);
  $('#tick').value=offset;txt('#o-tick',offset);
  let q=bd(119+offset*55,7,50,240,'#1a3026','#44745c',5);
  const levels=Array.from({length:9},(_,k)=>D.sample(k,mode));
  for(let i=0;i<=8;i++){
    q+=mono(144+i*55,34,i,i===offset?mint:gray,19)+seg(117+i*55,45,117+i*55,240,'#24352d');
  }
  ['开关向出','来码有效','可以登记'].forEach((txt,i)=>{
   const y=68+69*i;q+=ink(103,y+20,txt,i===2?mint:white,18,'end');
   const points=[];
   levels.forEach((e,n)=>{
     const bit=i<2?e.flags[i]:+e.registered,x=144+55*n,z=y+(bit?0:28);
     points.push([x-27.5,z],[x+27.5,z]);
   });
   q+=poly(points,i===2?mint:gray,2);
   levels.forEach((e,n)=>{const b=i===2?+e.registered:e.flags[i],c=i===2?mint:white;q+=circle(144+n*55,y+(b?0:28),n===offset?7:4.4,b?c:'#09120e',c,1.7)});
  });
  ht('#gates',svg(625,262,q,'出向、来码、可登记的控制时格'));
  ht('#wakebits',D.descriptors.map((v,i)=>'<div><span>'+v+'</span>'+lighttxt(a.flags[i],a.flags[i]===1)+'</div>').join(''));
  const row=ws.find(w=>w.after===0),out=sample==='again'?ws.at(-1):row;
  const text={
   nested:'第一次退出只回到外层。即使内层收到了【醒】，主系统也不能越过尚在运行的这一层。',
   simple:'“自醒”已经写在言位。那是梦里的自述。另一份记录须等出口真正出现。',
   again:row.registered?'第一回已交还主系统，第二回又入梦。试试迟取一格。':'第一回失登，主系统没有接手。另有入口才再入梦。两次退出都没有余层。',
   lucid:'身在梦里时已经能反观自己，还能伸手叩窗。此时有【觉】，尚未收到【醒】。'
  };
  ht('#layerlog',source.split('\n').map(line=>{
    let [op,kind,p,v]=line.split(' '),t=op===':入'?'入梦':op===':出'?'出梦':op==='我'?'叩窗':op==='觉'?'自知':op==='态'?'回读':'自报';
    return '<span>'+tile(op.replace(':',''),op===':出'?'red':'')+'<small>'+t+'</small></span>'
  }).join('<i></i>'));
  ht('#current',stats([['首次外层登记',row.registered?'已登记':'失登',row.registered?'hot':'warn'],['末次接手',out.main?'主系统':'待接',out.main?'hot':'warn'],['模拟报告',z.report?'有':'未取得'],['余层数',out.after]]));
  ht('#waketable',table(['入口字址','出口字址','来码','余层','登记','接手'],ws.map(w=>[A.hex(w.entry,4),A.hex(w.at,4),'0FFF',w.after,lighttxt(w.registered?'是':'否',w.registered),w.main?'主系统':w.after?'外层梦':'待接'])));
  txt('#meaning',text[sample]+' '+(z.waiting?'本层已止，登记尚未完成。':!report?'关闭报告只影响取回，已经交还的控制权不受影响。':'末层的来码已登记，主系统接回。'));
  ht('#wsrc',wirePad(source));
  $('#wakelog').onclick=()=>htmlFile('出梦与登记.json',{source,...z})
 }
 actions('experience',v=>{sample=v;mode='ok';offset=v==='again'?6:4;draw()});
 actions('failure',v=>{mode=v;draw()});actions('report',v=>{report=!!+v;draw()});
 const at=i=>{offset=Math.max(0,Math.min(8,i));draw()};
 watch('tick',()=>at(+$('#tick').value));actions('syn',v=>at(+v));keyPlot('#gates',v=>at(Math.round((625*v-144)/55)));draw()
};


panels.sleep=root=>{
 const record=ex.night,rows=record.stages,secs=record.stop-record.start;
 const group='WR1234',names={W:'清醒',R:'REM','1':'第 1 期','2':'第 2 期','3':'第 3 期','4':'第 4 期'};
 const time=s=>Math.floor(s/60)+'′'+String(s%60).padStart(2,'0')+'″';
 const find=t=>rows.find(([k,n])=>t>=k&&t<k+n);
 const duration=c=>rows.filter(z=>z[2]===c).reduce((a,z)=>a+z[1],0);
 const wake=duration('W'),rem=duration('R');
 let at=10830,win=0,port=1;
 root.innerHTML=`
 <section class="panel night-measured">
 <div class="titleline"><b>同一晚的多导睡眠分期</b><span>SC4001　·　30 秒一格</span></div>
 <div class="plot-key">${labKey('REM')+labKey('清醒 W',red)+labKey('非快速眼动 1—4',white)}</div>
 <div id="nightFull" class="select-graph"></div>
 <div class="seq-act"><button id="prevW" aria-label="上一个清醒段">← 上一段 W</button>${buttons('moment',[['最初的 REM',5340],['180 分 30 秒',10830],['紧接 REM 的清醒',14880]],10830)}<button id="nextW" aria-label="下一个清醒段">下一段 W →</button></div>
 ${bar('sleepcursor','距入睡',0,secs-30,at,30)}
 <div id="nightDetail" class="select-graph"></div>
 <div id="instant" aria-live="polite"></div>
 <p class="note">先有 30 秒判为清醒，能否认定当时有意识？分期表只答到 W。这一夜没有逐段的同期自报或次晨回忆资料。两栏空着，都不记成否。</p>
 <details class="xdetails"><summary>查看 10 段清醒及整夜计数</summary>
 ${stats([['总跨度',time(secs)],['其中清醒',time(wake)],['其中 REM',time(rem)],['占实际睡眠',pct(rem/(secs-wake),1)]])}
 <div class="wakegrid">${rows.filter(s=>s[2]==='W').map(([t,n])=>tag(time(t)+'　'+n+' 秒','wakejump',t,t===at)).join('')}</div>
 <p class="caption">合计单位是连续同名的分期段。6 段 REM 不能直接算作 6 个周期。横轴取自第一次入睡，终点为最后一段睡眠结束。</p>
 </details>
 </section>
 <section class="panel mt">
 ${title('第一段 REM 内的水平眼电','每秒 100 点 · 原始读数')}
 <div id="nightWave"></div>
 ${buttons('eyeview',[['两窗对读',0],['甲 · 94′20″',1],['乙 · 101′40″',2]],win)}
 <p id="peaks" class="note"></p>
 <p class="caption">首段 REM 等分为 87 个 10 秒窗。按峰峰值从小到大，取第 78 和第 10 个，纵轴同标尺。眼电的起伏不等于眼动次数。来源为 <a target="_blank" rel="noopener" href="${record.source}">PhysioNet · Sleep-EDF Database Expanded 1.0.0</a>，依 <a target="_blank" rel="noopener" href="${record.license}">ODC-By 1.0</a> 提供。仅截取、校准和重排，未向素材写入机内信号。</p>
 <div class="tools-row"><button id="rawNight">分期及眼电数据 ↓</button><a href="睡眠记录复算.zip" download>离线复算包 ↓</a></div>
 </section>
 <section class="panel mt">
 ${title('把梦中的视线移向窗外','另作机内演算')}
 <p class="summary">梦流在高字节为 <code>00</code> 的域内展开。假定它在编译中另定目标时，可能经旁路带出急速眼动。通路是否接通另给，不从上面的眼电反推。</p>
 ${buttons('eyebranch',[['接通旁路',1],['断开旁路',0]],1)}
 <div id="eyeMarks"></div>
 <p class="caption">同一层的新目标记 1。主系统的庭前和门前没有梦流，重写同一树影也不再换向。若梦景换物与换向能分开，哪一项该先引起眼动？</p>
 <details class="xdetails"><summary>查眼路汇编</summary>${wirePad(D.eyeCase)}</details>
 </section>`;
 const small=matchMedia('(max-width:670px)');
 function plot(zoom=false){
   const width=small.matches?392:852,height=zoom?196:small.matches?230:261;
   const x0=zoom?26:small.matches?55:75,x1=width-17,stop=zoom?Math.min(secs,Math.max(360,at+210)):secs,start=zoom?stop-360:0;
   const interval=zoom?30:small.matches?3600:1800,x=t=>x0+(t-start)/(stop-start)*(x1-x0),y=t=>26+group.indexOf(t)*(height-75)/5;
   let q='';
   if(!zoom)q+=bd(x(Math.min(secs-360,Math.max(0,at-150))),9,Math.max(3,(x1-x0)*360/secs),height-39,'#173024');
   for(const c of group)q+=seg(x0,y(c),x1,y(c),'#334339')+mono(x0-8,y(c)+5,c==='R'&&!zoom?'REM':c,c==='W'?red:c==='R'?mint:white,small.matches?13:15,'end');
   let last=null;
   for(const [t,n,c]of rows){
     let l=x(Math.max(t,start)),u=x(Math.min(t+n,stop));if(u<=l)continue;
     const yy=y(c);
     if(last!==null)q+=seg(l,last,l,yy,gray,1.05);
     if(c==='W')q+=circle((l+u)/2,yy-11,small.matches?2.2:3,red);
     q+=seg(l,yy,u,yy,c==='W'?red:c==='R'?mint:white,zoom?4:c==='R'||c==='W'?4:1.6);last=yy
   }
   for(let t=start;t<=stop;t+=interval){
    const xx=x(t);
    if(!zoom||((t-start)/30)%(small.matches?4:2)===0)q+=mono(xx,height-12,f(t/60,1),gray,small.matches?12:14,zoom&&t===start?'start':xx>x1-7?'end':'middle');
   }
   const sx=x(at+15),c=find(at)[2];q+=seg(sx,7,sx,height-32,'#9bfbbd',1.3,'4 5')+circle(sx,y(c),5.5,'#0b120f',c==='W'?red:mint,2.6);
   if(zoom)q+=bd(x(at),8,(x1-x0)/12,height-39,'none',c==='W'?red:mint,3);
   const target=zoom?'#nightDetail':'#nightFull';ht(target,svg(width,height,q,zoom?'分期前后六分钟局部':'夜间分期，横轴为距入睡的分钟数'));
   keyPlot(target,k=>jump(Math.floor((start+Math.max(0,Math.min(1,(k*width-x0)/(x1-x0)))*(stop-start))/30)*30))
 }
 function jump(t){
  at=Math.max(0,Math.min(secs-30,t));$('#sleepcursor').value=at;txt('#o-sleepcursor',time(at));
  const a=find(at),[start,n,c]=a;
  sel('moment',at);sel('wakejump',start);plot();plot(true);
  ht('#instant',stats([['当前 30 秒',names[c],c==='W'?'warn':c==='R'?'hot':''],['连续同段',time(n)],['当时觉察','未采集'],['晨间回忆','未采集']]))
 }
 function glimpse(){
  const w=small.matches?392:840,x=t=>48+t*(w-65)/1000;
  const chunks=[...record.windows].reverse();
  const items=win?[chunks[win-1]]:chunks;
  const dy=small.matches?168:208;
  let q='';
  items.forEach((s,i)=>{
    const k=chunks.indexOf(s),mid=dy*i+dy*.55,sc=(dy-64)/222;
    q+=ink(13,i*dy+20,(k?'乙':'甲')+'　'+time(s.t),white,small.matches?14:16,'start')+mono(w-16,i*dy+20,s.pp+' µV',k?white:mint,small.matches?14:16,'end');
    for(let t=-100;t<=100;t+=100)q+=seg(x(0),mid-sc*t,x(1000),mid-sc*t,'#344639')+mono(40,mid-sc*t+4,t,gray,13,'end');
    for(let t=0;t<=1000;t+=100){
     q+=seg(x(t),mid-sc*109,x(t),mid+sc*109,'#243529',1,'3 3');
     if(t%200===0)q+=mono(x(t),dy*(i+1)-6,t/100,gray,12)
    }
    q+=poly(s.raw.map((v,j)=>[f(x(j),2),f(mid-(v+.5)*2018/4095*sc,2)]),k?white:mint,1.25);
  });
  ht('#nightWave',svg(w,items.length*dy,q,'同一段快速眼动睡眠内的两段水平眼电，横轴秒，纵轴微伏'));
  txt('#peaks','各 10 秒，纵轴为微伏。甲的峰峰值是乙的 '+f(chunks[0].pp/chunks[1].pp,2)+' 倍。这里没有把电压直接叫作梦境的强度。')
 }
 function gate(){
   const obs=D.markers(undefined,port),titles=['庭前','树影','树影','窗外','门前'];
   ht('#eyeMarks',table(['时序','梦层','换向','旁路','候选时标'],obs.map((v,i)=>[titles[i],v.c,v.o,v.b,v.mark?lighttxt('●　1'):'0'])))
 }
 actions('wakejump',v=>jump(+v));actions('moment',v=>jump(+v));actions('eyeview',v=>{win=+v;sel('eyeview',win);glimpse()});
 const allW=rows.filter(s=>s[2]==='W');
 $('#prevW').onclick=()=>jump(([...allW].reverse().find(s=>s[0]<find(at)[0])||allW.at(-1))[0]);
 $('#nextW').onclick=()=>jump((allW.find(s=>s[0]>at)||allW[0])[0]);
 $('#rawNight').onclick=()=>htmlFile('SC4001.json',record);
 watch('sleepcursor',()=>jump(+$('#sleepcursor').value));actions('eyebranch',v=>{port=+v;sel('eyebranch',port);gate()});
 const resize=()=>{jump(at);glimpse()};small.addEventListener('change',resize);resize();gate();
 return ()=>small.removeEventListener('change',resize)
};


panels.dream=root=>{
 let choice='推窗',lucid=1,holes=[],take=null,session=1,fail='ok',inbound=null,generation=0;
 root.innerHTML=`
 <section class="panel">
 ${title('造梦　·　把第三处留给手','试件时长 1.3 秒')}
 <div class="row">${buttons('posture',[['推窗','推窗'],['回叩','回叩']],choice)}
 ${buttons('lucid',[['知道在梦里',1],['未作这次判断',0]],lucid)}</div>
 <div id="scenario" class="dream-rail"></div>
 <div id="announce" class="caption"></div>
 <details class="xdetails"><summary>查看发端汇编</summary><div id="made"></div></details></section>
 <section class="panel mt">
 ${title('录梦　·　哪些经过还能认得出来','每项 200 毫秒')}
 <div class="row">${buttons('mask',[['全录',0],['缺手部动作',4],['只录开端',12],['只录末声',7]],0)}</div>
 <div id="tape"></div><div id="guess"></div>
 <p class="caption">点任一项，把它漏录或补回。两条经过都符合时，生成器不能声称自己找回了唯一的原梦。否则即使能推知缺项，原件仍有缺录。</p>
 <div class="tools-row">
 <button class="solid" id="dreamDownload">保存这份意频 ↓</button>
 <button id="dreamChoose">读入本例的意频 ↑</button>
 <input type="file" hidden accept=".yipin" id="dreamLoad"><a href="../yipin/">查看意频格式 ↗</a>
 </div>
 <p class="caption" id="draftnote" role="status"></p>
 </section>
 <section class="panel mt">
 ${title('传识　·　换一部意识机','先核梦层，后读材料')}
 ${buttons('target',[['照录重放','play'],['接收端推窗','推窗'],['接收端回叩','回叩']],'play')}
 <div class="row hair">${buttons('sync',[['层号相合',1],['层号不合',0]],1)}
 ${buttons('join',[['出口接通','ok'],['出口失登','busy']],'ok')}</div>
 <div class="subwell" id="landing" aria-live="polite"></div>
 <details class="xdetails" id="receipt"><summary>查看接收端的汇编与出口回单</summary><div id="taken"></div><button id="drcpt">保存回单 ↓</button></details>
 </section>
 <div class="band docs"><h2>传过去的是什么</h2>
 <p>意频装的是已经写成普通数据的四项记录。接收端只能在相合的梦层内重放，或从共同开端另走一条路。梦层限制写入范围，不能使未知量子态得到任意多份精确副本。是否先入梦也不会改变这条物理限制。</p>
 <p>试件在两台模型之间往来。机器本身也可能是经历者。谁有体验、这段生成能否由人亲历，演算不能回答。</p></div>`;
 function run(){
  const src=D.enact(choice,!!lucid),pk=inbound||D.capture(src,holes),rec=D.examine(pk),kinds=['眼','耳','手','耳'];
  const a=D.examine(D.capture(src)),mk=holes.reduce((n,u)=>n|(1<<D.slots.findIndex(v=>v[0]===u)),0);
  sel('posture',choice);sel('lucid',lucid);sel('target',take||'play');sel('sync',session);sel('join',fail);sel('mask',inbound?-1:mk);
  const rail=(words,ss)=>words.map((w,i)=>'<div class="'+(ss[i]?'actor':'')+'"><small>'+D.slots[i][3]/1000+' ms</small><b>'+tile(kinds[i])+' '+w+'</b><span>'+D.slots[i][1]+'　'+(ss[i]?'我 · 发起':'外来')+'</span></div>').join('');
  ht('#scenario',rail(a.words,[0,0,1,0]));ht('#made',wirePad(src));
  txt('#announce',lucid?'听见叩声以后，另作一次【觉】的判断。在梦里知道身在梦中，仍然可以自己选择。':'少问一件事，手还可以选。录下的四项中不含这一问，试比较两次下载的文件。');
  ht('#tape','<div class="tapegrid">'+rec.words.map((v,i)=>'<button '+(inbound?'disabled ':'')+'data-ticket="'+i+'" aria-label="'+(i+1)+' '+kinds[i]+'，'+(v?'留录':'未录')+'" aria-pressed="'+!!v+'"><small>'+kinds[i]+'　'+D.slots[i][1]+'</small><b>'+(v||'未录')+'</b></button>').join('')+'</div>');
  actions('ticket',k=>{const id=D.slots[k][0];holes=holes.includes(id)?holes.filter(v=>v!==id):[id,...holes];run()});
  ht('#guess',stats([['相合的经过',rec.candidates.length,rec.candidates.length===2?'warn':'hot'],['手的动作',rec.candidates.join(' 或 ')],['原件缺录',rec.fill.length+' 项'],['文件长度',pk.byteLength+' B']]));
  txt('#draftnote',inbound?'现用读入件。上方造梦仍为本机的提案。改动提案或遮法可回到本机录制。':'下载文件可在这里读回。只收本例的四项格式。');
  $('#dreamDownload').onclick=()=>binfile('树影与叩窗.yipin',pk);
  try{
   const d=D.receive(pk,take,{session:1,signal:session?1:2,fail});
   const expl=take?(rec.words[2]===take?'动作和原件相同，这次却是接收者自己发起。':rec.words[2]?'原件没有改动。新起的一次动作，带出了另一个后果。':'原件没有手的记录。现在是接收者自己的选择。'):'原件里的主动动作在此作为材料到来。接收者没有另起一次【我】。';
   ht('#landing','<div class="dream-rail">'+rail(d.words,d.agency)+'</div>'+stats([['接收方式',d.mode],['发起位',d.agency.join(' ')],['写入主系统',d.hostWrites],['【醒】来码',d.waiting?'失登':'登记',d.waiting?'warn':'hot']])+'<p class="note">'+expl+(d.waiting?' 本层虽已退出，主系统尚未接手。':'')+'</p>');
   $('#receipt').hidden=false;ht('#taken',wirePad(d.source)+'<p class="caption">本层出口 '+A.hex(d.receipt.at,4)+'　·　来码 0FFF　·　余层 '+d.receipt.after+'</p>');
   $('#drcpt').onclick=()=>htmlFile('传识回单.json',d);
  }catch(e){
   ht('#landing','<p class="blocked"><strong>暂不接入</strong>　'+safe(e.message)+'。</p>');
   $('#receipt').hidden=true;ht('#taken','');$('#drcpt').onclick=null;
  }
 }
 const local=()=>{generation++;inbound=null;run()};
 actions('posture',v=>{choice=v;local()});actions('lucid',v=>{lucid=+v;local()});
 actions('mask',u=>{holes=D.slots.flatMap(([id],i)=>+u&(1<<i)?[id]:[]);local()});
 actions('target',v=>{take=v==='play'?null:v;run()});
 actions('sync',v=>{session=+v;run()});actions('join',v=>{fail=v;run()});
 $('#dreamChoose').onclick=()=>$('#dreamLoad').click();
 $('#dreamLoad').onchange=async e=>{
  const u=e.target.files[0],key=++generation;if(!u)return;e.target.value='';
  try{
   if(u.size>10*1024)throw Error('本例仅收 10 KiB 以内的小文件');
   const packet=new Uint8Array(await u.arrayBuffer());if(key!==generation)return;
   D.examine(packet);inbound=packet;run();
  }catch(err){if(key===generation)txt('#draftnote','未换件　'+err.message)}
 };
 run();return ()=>{generation++}
};


const closestBound=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
const fracPi=factor=>{
 const d=[1,2,3,4,6,8,12,16,24].find(u=>Math.abs(factor*u-Math.round(factor*u))<1e-8);
 if(!d)return f(factor,3)+'π';
 const n=Math.round(factor*d);
 return n===0?'0':(n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(d===1?'':'/'+d)
};
function curveBox(target,low,high,value,curves,set,calls=5){
 const slim=matchMedia('(max-width:610px)').matches,w=slim?374:688,h=slim?245:325;
 const a=slim?42:61,b=w-16,t=20,bot=h-43;
 const x=u=>a+(u-low)/(high-low)*(b-a),y=v=>bot-v*(bot-t);
 let s='';
 for(let k=0;k<=4;k++){
  const yy=y(k/4);s+=seg(a,yy,b,yy,'#2f4037')+mono(a-9,yy+5,k*25+'%',gray,slim?12:15,'end')
 }
 for(let j=0;j<calls;j++){
  const z=low+(high-low)*j/(calls-1);s+=seg(x(z),t,x(z),bot,'#36433c',1,'3 4')+mono(x(z),bot+27,fracPi(z),gray,slim?13:16,j===calls-1?'end':'middle')
 }
 for(const [g,c] of curves){
   let z=Array.from({length:201},(_,j)=>low+(high-low)*j/200);
   s+=poly(z.map(v=>[f(x(v),1),f(y(g(v)),2)]),c,2.2);
 }
 s+=seg(x(value),6,x(value),bot+6,'#cbded1',1.1);
 curves.forEach(([g,c],i)=>{s+=circle(x(value),y(g(value)),i?3.7:6.25,i?c:'#07140b',c,2.4)});
 ht(target,svg(w,h,s,'理想概率随相位变化，纵轴从 0 到 100%'));
 keyPlot(target,k=>set(closestBound((k*w-a)/(b-a),0,1)*(high-low)+low))
}
const ops97=globalThis.CharAssembly.rows;
const opSelect=(id,v)=>'<select aria-label="选择字素判据" id="'+id+'">'+ops97.map(r=>'<option value="'+r.id+'" '+(r.id===v?'selected':'')+'>'+safe(r.label)+'　'+r.id+' · '+r.group+'</option>').join('')+'</select>';
function fitScope(root,draw){
 const s=matchMedia('(max-width:610px)');s.addEventListener('change',draw);draw();return ()=>s.removeEventListener('change',draw)
}
panels.coupling=root=>{
 let pick='0A08',step=4,on=1;
 const answer=(bits,q)=>{
  const z=on?q*Math.PI:0,c=Math.cos(z),s=Math.sin(z);
  let st=Array(16).fill(0);
  for(let k=0;k<4;k++){
   // 等权叠加，受控旋转，反算答格。
   if(bits[k]==='1'){st[4*k]=.5*c;st[4*k+1]=.5*s}else st[4*k]=.5
  }
  const branches=Array.from({length:4},(_,i)=>[st[4*i],st[4*i+1]]);
  const pe=branches.reduce((t,b)=>t+b[1]**2,0);
  const both=[0,1].reduce((t,k)=>t+(branches.reduce((v,b)=>v+b[k],0)/2)**2,0);
  return {pe,both,branches}
 };
 root.innerHTML=`<div class="panel">
 <div class="titleline"><b>把答格接到一个能级</b>${opSelect('coupleOp',pick)}</div>
 <div class="row">${buttons('toggleline',[['接通控制线',1],['断开控制线',0]],1)}${buttons('benchtheta',[['π/3',4],['2π/3',8],['π',12]],4)}</div>
 <p class="caption" id="criteria"></p>
 <div class="plot-key">${labKey('目标格激发')+labKey('前两格返回',white)}</div>
 <div id="powerGraph"></div>
 ${bar('theta','转角参数 θ　·　实际旋转 2θ',0,24,4)}
 ${well('powerOut')}</div>
 <div class="panel mt">
 ${title('退回答格以后','四条支路，各有两项实振幅')}<div id="powerTable"></div>
 <div class="caption">每一行的末两项先各自平方再相加，均得 1/4。要验前两格是否一同回到原制备，须先按列相加、各除以 2，再平方求和。负号在第二问才显出作用。</div>
 <div class="tools-row"><button id="powerExport">保存 25 个角度的结果 ↓</button><a href="../atlas/">查其余判据 ↗</a></div>
 </div>
 <div class="band docs"><h2>能量从哪里来</h2>
 <p>字素给出判断条件。装置依答格的值，决定要不要让外加驱动作用于目标格。换一个字，答表可能相同。断开控制线，仍能算出答案，目标格却始终不动。</p>
 <p>此处只算一个理想两能级系统。一个字在人身上引起的兴奋，尚不能由这个数值认定为量子跃迁。</p></div>`;
 function draw(){
   const r=ops97.find(v=>v.id===pick),g=v=>answer(r.table,v),pt=g(step/12),m=r.table.split('1').length-1;
   sel('benchtheta',step);sel('toggleline',on);$('#theta').value=step;
   txt('#o-theta',fracPi(step/12));
   ht('#criteria',tile(r.label)+'　'+safe(r.x)+'　／　'+safe(r.y)+'　<span class="mono">'+r.table+'</span>'+(pick==='0FFF'?'　只验来码的判据，不派发【醒】。':''));
   curveBox('#powerGraph',0,2,step/12,[[t=>g(t).pe,mint],[t=>g(t).both,white]],v=>at(v*12));
   ht('#powerOut',stats([['答是的分量',m+'/4'],['激发概率',pct(pt.pe),'hot'],['原制备返回率',pct(pt.both)],['净增能量 / ℏω',f(pt.pe,5)]]));
   ht('#powerTable',table(['输入','答','清除后答格','目标 0','目标 1'],pt.branches.map(([a,b],i)=>[i.toString(2).padStart(2,'0'),r.table[i],0,f(a,5),f(b,5)])));
   $('#powerExport').onclick=()=>saveTSV('条件激发.tsv',['地址','判据','控制','θ/π','目标格激发概率','两格返回概率'],Array.from({length:25},(_,i)=>[r.id,r.table,on,i/12,g(i/12).pe,g(i/12).both]))
 }
 function at(v){step=closestBound(Math.round(v),0,24);draw()}
 watch('theta',()=>at(+$('#theta').value));actions('benchtheta',n=>at(+n));
 actions('toggleline',n=>{on=+n;draw()});$('#coupleOp').onchange=e=>{pick=e.target.value;draw()};
 return fitScope(root,draw)
};
const phases=[['甲　撤回标记','undo'],['乙　读出路径','path'],['丙　换基分组','group'],['丁　按组反馈','feed']];
const gates={undo:'把标记退回原位，未留下读数。',path:'直接量标记，两组各自给出一半的出口概率。',group:'换基量标记，两组条纹错开，合计恰好相消。',feed:'读数为 1 时，在路径合路以前补一个 Z 门。'};
panels.phase=root=>{
 let name='feed',step=4;
 root.innerHTML=`
 <div class="panel">
 ${buttons('phases',phases,name)}<p class="note" id="gateExplain"></p>
 <div id="phCircuit" class="widecircuit"></div>
 <div class="plot-key">${labKey('出口 0 的总概率')+labKey('标记 0 且出口 0',white)+labKey('标记 1 且出口 0',red)}</div>
 <div id="phPlot"></div>
 ${bar('phValue','相位 φ',-32,32,4)}
 <div class="rail">${tag('0','ph',0)+tag('π/2','ph',8)+tag('π','ph',16)+tag('−π','ph',-16)}</div>
 ${well('phResult')}</div>
 <div class="panel mt"><div class="titleline"><b>这一次的联合概率</b><span>未按组重归一</span></div><div id="phFull"></div>
 <p class="note" id="phExplain"></p>
 <details class="xdetails"><summary>对应的 OpenQASM 3 与编译回单</summary>
 <div id="phQ"></div><div id="phChip"></div>
 <p class="caption">相位步长取 π/16。对照项来自三位线形目标上的离线编译及无噪声复算。两者都没有调用真实量子芯片。</p></details>
 <div class="tools-row"><button id="exportQ">下载当前电路 ↓</button><button id="exportPh">导出四种接法 ↓</button><a href="#chip">查看底层架构 ↗</a></div>
 </div>
 <div class="band docs"><h2>事后分组与即时反馈</h2><p>丙保留两组。待光点已经记下，按组别重新解释其中一组，可以另算一张与丁相同的表。丁在结果形成以前改变物理操作，送去下一项实验的状态也随之改变。合计表相同，能再做的事仍可不同。</p></div>`;
 function draw(){
   const t=step/16,R=D.phase(name,t),back=ex.chip.phase.find(v=>v.route===name&&v.phasePi===t),a=D.template(name,t);
   sel('phases',name);sel('ph',step);$('#phValue').value=step;txt('#o-phValue',fracPi(t));
   txt('#gateExplain',gates[name]);
   let q=ink(60,52,'路径',white,18,'end')+ink(60,140,'标记',white,18,'end')+seg(75,45,796,45,gray,1.6)+seg(75,134,name==='undo'?778:name==='feed'?535:496,134,gray,1.6);
   function box(x,y,c,col=white,w=50){
    q+=bd(x-w/2,y-21,w,42,'#0f1914',col,5)+mono(x,y+7,c,col,19)
   }
   box(119,45,'H');box(207,45,'P(φ)',mint,78);
   function cx(x){q+=seg(x,45,x,134,white,1.7)+circle(x,45,5,white)+circle(x,134,12,'#0f1914',white,1.7)+seg(x,122,x,146,white,1.6)+seg(x-12,134,x+12,134,white,1.6)}
   cx(304);
   if(name==='undo'){cx(446);q+=ink(729,122,'未测量',gray,17)}
   else{
    if(name!=='path')box(392,134,'H');
    box(493,134,'M',white);q+=seg(518,131,700,131,gray)+seg(518,137,700,137,gray)+mono(727,139,'m',white,18);
    if(name==='feed'){
      q+=seg(551,66,551,134,mint,1.6)+seg(557,66,557,134,mint,1.6)+circle(554,134,5,mint);
      box(554,45,'Z',mint);q+=mono(568,102,'m = 1',mint,16,'start');
    }
   }
   box(663,45,'H');box(745,45,'M',mint);q+=mono(810,50,'b',mint,18);
if(matchMedia('(max-width:610px)').matches){
    const a=97,b=241,z=365;
    let vertical=ink(a,23,'路径')+ink(b,23,'标记')+seg(a,34,a,z-9,gray,1.5)+seg(b,34,b,name==='undo'?z-9:206,gray,1.5);
    const gate=(x,y,label,color=white,width=42)=>{
     vertical+=bd(x-width/2,y-15,width,30,'#101a14',color,4)+mono(x,y+6,label,color,18)
    };
    const pair=y=>{vertical+=seg(a,y,b,y,white,1.4)+circle(a,y,4.6,white)+circle(b,y,11,'#0f1914',white,1.5)+seg(b-11,y,b+11,y,white,1.5)+seg(b,y-11,b,y+11,white,1.5)};
    gate(a,55,'H');gate(a,94,'P(φ)',mint,68);pair(131);
    if(name==='undo'){
     pair(204);vertical+=ink(b,z+14,'未测量',gray,16)
    }else{
     if(name!=='path')gate(b,168,'H');
     gate(b,207,'M');
     vertical+=seg(b-2.6,222,b-2.6,z-9,gray,1.25)+seg(b+2.6,222,b+2.6,z-9,gray,1.25)+mono(b,z+14,'m',white,19);
     if(name==='feed'){
      vertical+=seg(a+20,243,b,243,mint,1.48)+seg(a+20,248,b,248,mint,1.48)+circle(b,245.5,4.5,mint);
      gate(a,245.5,'Z',mint);
      vertical+=mono((a+b)/2,232,'m = 1',mint,16)
     }
    }
    gate(a,284,'H');gate(a,325,'M',mint);vertical+=mono(a,z+14,'b',mint,19);
    ht('#phCircuit',svg(338,391,vertical,'自上而下，左为路径，右为标记。'+gates[name]))
   }else ht('#phCircuit',svg(837,170,q,'标记和路径两条线，'+gates[name]));
   const g=u=>D.phase(name,u),series=[[u=>g(u).p0,mint]];
   if(name!=='undo')series.push([u=>g(u).rows[0][1],white],[u=>g(u).rows[1][1],red]);
   curveBox('#phPlot',-2,2,t,series,v=>at(v*16));
   const er=Math.max(...back.outputs.map(([m,b,v])=>Math.abs(v-R.rows.find(p=>p[0]===m)[b+1])));
   ht('#phResult',stats([['相位',fracPi(t)],['出口 0',pct(R.p0),'hot'],['出口 1',pct(1-R.p0)],['接入 Z 门',name==='feed'?'按组':'否']]));
   ht('#phFull',table(['标记 m','路径 b = 0','路径 b = 1','合计'],R.rows.map(([m,x,y])=>[m??'未测',pct(x),pct(y),pct(x+y)])));
   txt('#phExplain',name==='undo'?'先后两次相同的受控非门恰好抵消。只关心出口时，编译器可能把这两次操作都删去。':name==='path'?'即便知道标记的读数，也不会出现条纹。':name==='group'?'试把相位从 0 移到 π。上组失去的计数，恰好都到了下组。':'把相位移到 0，两组都从同一口出。改为丙，路径本身少了一次反馈。');
   ht('#phQ',wirePad(a));ht('#phChip',stats([['保留 CZ',back.gates.cz??0],['中途分支',back.gates.if_else??0],['核对格数',back.n],['概率最大绝对差',er.toExponential(2)]]));
   $('#exportQ').onclick=()=>binfile('mark-'+name+'.qasm',a,'text/plain;charset=utf-8');
   $('#exportPh').onclick=()=>saveTSV('四种接法.tsv',['接法','φ/π','标记 m','路径 0','路径 1'],D.routes.flatMap(k=>D.phase(k,t).rows.map(([m,p,q])=>[k,t,m??'未测',p,q])))
 }
 function at(i){step=closestBound(Math.round(i),-32,32);draw()}
 actions('phases',v=>{name=v;draw()});actions('ph',v=>at(+v));watch('phValue',()=>at(+$('#phValue').value));return fitScope(root,draw)
};


panels.chip=root=>{
 const db=ex.chip,L=db.layouts,s=db.summary;
 const kinds={ab:'逐步展开',direct:'按答表化简',negative:'负控制'};
 let pick='FF02',kind='negative',wire='021',opt=1,te=.015,fr=5;
 const glyph=()=>ops97.find(r=>r.id===pick);
 
 const route=()=>L.states.filter(a=>a.truth===glyph().table);
 const choices=()=>[...new Set(route().map(a=>a.route))];
 const sum=k=>db.predicates.filter(t=>t.route===k).reduce((u,b)=>u+b.cz,0);
 root.innerHTML=`
 <div class="panel hw-stack">
 ${title('从一条判据到三个位','最近邻耦合 · 模拟目标')}
 <div class="hardware">
 <div><small>01　经典主机</small><b>选定判据，分配位置</b><em>程序及其约束</em></div>
 <div><small>02　机旁控制器</small><b>发出脉冲，采集读数</b><em>条件分支在此决定</em></div>
 <div><small>03　超导量子电路</small><b>执行门与测量</b><em>低温试件的物理位置</em></div>
 </div>
 <p class="caption">主机先送全段。遇到中途测量，机旁逻辑就地选择后续，另把结果交回。试走<a href="#phase">标记读数为 1 的分支 ↗</a></p></div>
 <section class="panel mt">
 <div class="titleline"><b>排在中间的是哪一位</b>${opSelect('hwop',pick)}</div>
 <div id="chooseRoute"></div><div id="couplingMap"></div>
 <div id="layoutKeys"></div><div class="tools-row"><button class="solid" id="pickBest">本表中最省 CZ 的布局</button><a href="../assembly/">进汇编器 ↗</a></div>
 <div id="chipStats" aria-live="polite"></div>
 <p id="hwExplain" class="note"></p>
 <details class="xdetails"><summary>逐一比较本判据的布局</summary><div id="routesTable"></div><p class="caption">三位顺序写作第一问、第二问、答格。各取一个物理位置。程序返回的排列也须保存，才读得回哪一格是答案。</p></details>
 </section>
 <div class="half mt">
 <section class="panel">
 ${title('逐字算，还是分型算','97 项判据')}
 <div id="countGates"></div>
 <p class="caption">依规定的基门、耦合和编译参数逐项比较。仅计双位 CZ 门，不能据此断定实机运行时间。若同形共用译本，四份模板合计 ${L.distinctCost} 枚。</p></section>
 <section class="panel">
 ${title('两次受控非门还在吗','65 个相位')}
 ${buttons('fence',[['允许合并',1],['插入屏障',0]],1)}
 <div id="barrier"></div>
 <p class="caption">两次操作之间若要观察标记的形成，就必须把中间过程保留下来。屏障限制优化发生的位置，本身不进行测量。</p>
 </section>
 </div>
 <section class="panel mt">
 ${title('材料超导以后','理想二能级热平衡')}
 ${buttons('thermo',[['15 mK',.015],['0.1 K',.1],['1 K',1],['300 K',300]],.015)}
 <div class="half">${bar('temp','温度（对数刻度）',0,1000,0)}${bar('fGHz','能级间隔对应的频率',1,20,5,.1)}</div>
 <div id="temper"></div>
 <p class="note" id="thermoinfo"></p>
 <details class="xdetails"><summary>热平衡的两项权重</summary>
 <p class="caption">取基态为能量零点，两态的权重比为 1 比 exp(−hf/kT)。归一化可得激发态占比。按 5 GHz 外推到 300 K，只在所设两级模型中成立。超导材料的临界温度、冷台温度和量子位的有效温度各有各的测法。</p>
 </details></section>
 <div class="band docs"><h2>这里验证到了哪一步</h2>
 <p>采用 Qiskit ${s.qiskit} 的 GenericBackendV2，按线形三位、RZ、SX、X、CZ 基门，固定种子 ${s.seed}，优化级 ${s.optimization}。本页所列 ${L.states.length} 份选位记录按答表比较。另有逐字编译 ${s.predicateCircuits} 次、四种接法 ${s.dynamicSuite} 次，后者核对 ${s.outcomes} 格概率。没有实机测量结果。</p>
 <p>2026 年的超导方案仍依靠昂贵的极低温设施。将来即使能免去专设制冷，也须重新证明初始化、保持相干和及时读回都做得到。这里给出程序和器件之间可以核对的条件。生成最后由谁经历，留作另一问题。</p>
 <div class="tools-row"><button id="fullAudit">全部编译记录 ↓</button><a download href="底层架构复算.zip">复算脚本及输入 ↓</a></div>
 </div>`;
 function layout(){
   const r=glyph(),ls=route();
   if(!choices().includes(kind))kind='direct';
   const cur=ls.find(t=>t.route===kind&&t.layout.join('')===wire);
   ht('#chooseRoute',buttons('hwkind',choices().map(k=>[kinds[k],k]),kind));
   ht('#layoutKeys',buttons('hwline',ls.filter(q=>q.route===kind).map(q=>[q.layout.join(' '),q.layout.join('')]),wire));
   const clr=[white,mint,red],labels=['第一问','第二问','答格'];
   const px=j=>126+177*j;
   let q='',small=matchMedia('(max-width:610px)').matches;
   for(const [y,lab,map] of [[60,'初排',cur.layout],[186,'读回',cur.finalMap]]){
    q+=ink(48,y+6,lab,gray,18);
    q+=seg(px(0),y,px(2),y,gray,2);
    for(let j=0;j<3;j++){
     const pos=map.indexOf(j);
     q+=bd(px(j)-41,y-20,82,40,'#0b120e',clr[pos],6)+ink(px(j),y+6,labels[pos],clr[pos],17);
     if(y===60)q+=mono(px(j),24,'q'+j,gray,17);
    }
   }
   for(let i=0;i<3;i++){
    const x=px(cur.layout[i]),z=px(cur.finalMap[i]);
    q+='<path d="M'+x+' 80 C'+x+' 121 '+z+' 122 '+z+' 163" fill="none" stroke="#0b100e" stroke-width="7"/><path d="M'+x+' 80 C'+x+' 121 '+z+' 122 '+z+' 163" fill="none" stroke="'+clr[i]+'" stroke-width="2.2"/>'+circle(z,163,3.8,clr[i])
   }
   ht('#couplingMap',svg(567,224,q,'逻辑位置在初排与读回时的对应，连线只表示位置对应'));
   ht('#chipStats',stats([['答表',r.table],['CZ 门数',cur.cz,'hot'],['电路深度',cur.depth],['最大元素差',cur.error.toExponential(2)]]));
   const best=L.selected[r.table];
   txt('#hwExplain',r.x+'，'+r.y+'。按输入 00、01、10、11 收四个答案。'+(r.id==='0FFF'?'此项仅验【醒】的来码条件。':'')+'与表内最省的一项相比，'+(cur.cz===best.cz?'双位门数相同。':'多用 '+(cur.cz-best.cz)+' 枚 CZ。')+'连线标明两头的对应，同一位置前后可以存不同的量。');
   ht('#routesTable',table(['译法','初排','读回','CZ','深度'],ls.map(q=>[kinds[q.route],q.layout.join(' '),q.finalMap.join(' '),q.cz,q.depth]),'',ls.indexOf(cur)));
   actions('hwkind',v=>{kind=v;layout()});actions('hwline',v=>{wire=v;layout()})
 }
 function marker(){
   sel('fence',opt);
   const data=opt?db.phase.filter(z=>z.route==='undo'):db.protected;
   ht('#barrier',stats([['每份所余 CZ',data[0].gates.cz||0,'hot'],['合计 CZ',data.reduce((t,n)=>t+(n.gates.cz||0),0)],['最大概率差',Math.max(...data.map(v=>v.error)).toExponential(2)]]))
 }
 const lo=.004,hi=300;
 function thermo(){
  const pe=D.thermal(te,fr),gap=fr*6.62607015e-25/1.380649e-23;
  sel('thermo',te);
  $('#temp').value=Math.round(1000*Math.log(te/lo)/Math.log(hi/lo));
  txt('#o-temp',te<1?f(te*1000,2)+' mK':f(te,2)+' K');txt('#o-fGHz',f(fr,1)+' GHz');
  const detail=pe<.0001?pe.toExponential(3):pe.toFixed(5);
  ht('#temper','<div class="tempbar"><i style="width:'+100*(1-pe)+'%"></i></div>'+stats([['基态占比',f(1-pe,7),'hot'],['激发态占比',detail,'warn'],['hf/k',f(gap,5)+' K']]));
  txt('#thermoinfo',te<gap?'能级间隔相对热能较大。再降低温度，或把两级分得更开，激发态都将更少。':'热能已经达到或超过能级间隔。两态的占比逐渐接近，单靠等待很难制备好初态。')
 }
 ht('#countGates',table(['方法','合计 CZ'],[['逐步展开',sum('ab')],['按答表化简',sum('direct')],['再选位置及控制',L.cost]],'',2));
 $('#hwop').onchange=e=>{pick=e.target.value;layout()};
 $('#pickBest').onclick=()=>{const t=L.selected[glyph().table];wire=t.layout.join('');kind=t.route;layout()};
 actions('fence',v=>{opt=+v;marker()});
 actions('thermo',v=>{te=+v;thermo()});watch('temp',()=>{te=lo*(hi/lo)**(+$('#temp').value/1000);thermo()});watch('fGHz',()=>{fr=+$('#fGHz').value;thermo()});
 $('#fullAudit').onclick=()=>htmlFile('线形三位编译记录.json',db);
 layout();marker();thermo()
};



panels.clinical=root=>{
 let step=2,delay=4,deadline=3,check='all',left=-8,right=8,other=0,test=false;
 const lanes=['时格','左手可读','用力时刻'];
 const cross=(n,d,t,k)=>{
  const a=[3,n%2,n],b=d<=t?[3,1,3]:a,bits=a.map((v,i)=>+(v===b[i]));
  return {current:b[2],bits,granted:k==='stop'?false:bits.slice(0,k==='goal'?2:3).every(Boolean),mayReopen:k!=='stop'}
 };
 const point=(x,y,z)=>({b:(y+x)/2,l:(y-x)/40,e:z-(y+x)/2});
 root.innerHTML=`
 <section class="panel">
 ${title('旧的动作还走得通吗','双手协调 · 第 11.8 节')}
 <p class="docs">第 3 粒扣子。第一次要扣，第二次夹住了衣料，得解开。现在衣襟理好，又要扣上。试把一次旧动作送到左手。</p>
 <div class="hair">${buttons('prior',[['第 1 次　拢住旧衣襟',1],['第 2 次　抽回扣子',2]],2)}</div>
 <div id="slipPath"></div>
 <div class="half">${bar('notify','新目的迟到几格',0,6,delay)}${bar('when','在第几格用力',0,6,deadline)}</div>
 ${buttons('checkmotion',[['核对三项','all'],['只核对象与目的','goal'],['左手一概停用','stop']],check)}
 ${well('handResult')}
 <p class="note" id="handStory"></p>
 <p class="caption">试件约定同格先收后动。第 0 格发出新目的，接到以前，左手仍按原先的那一回行动。所有格数均为相对次序。</p>
 </section>
 <section class="panel mt">
 ${title('同一次接触，怎样会数出两票','来源与地址')}
 <div class="row">${buttons('sourcekeys',[['按地址计',0],['按来历计',1]],1)}</div>
 <div class="subwell" id="sourceTest"></div><p class="caption">字素表里的两个【身】分别登记。问最近的身体所感，手上那滴水可以在两处被读回。<a href="../assembly/">核对地址 ↗</a></p>
 </section>
 <section class="panel mt">
 ${title('从哪一边看见自己','定位模型 · 第 11.9 节')}
 <p class="docs">所见身体离开床的中线 20 厘米。若向右移动时，感到自己也右移了 8 厘米，怎样用一次左移分开两种解释？</p>
 <div class="hair">${buttons('hypo',[['随动',0],['恒定偏移',1],['中线失准',2]],0)}</div>
 <div id="selfPlot"></div>
 <div class="half">${bar('obsL','左移后所指的位置',-12,12,left)}${bar('obsR','右移后所指的位置',-12,12,right)}</div>
 ${well('preScore')}
 <button id="showCenter" class="solid mt">取出回到中线的答数</button>
 <div hidden id="testCenter">${bar('obsM','回中实答',-12,12,other)}
 <p id="residual" class="note"></p></div>
 <p class="caption">各数用厘米，向右为正。两端用于拟合，回到中线的一次单独检验。模型并未测量疏离感，也不能用斜率给任何人定病名。</p>
 </section>
 <div class="band docs"><h2>还须保留什么</h2><p>两只手不再冲突，还应能在衣料夹住时主动解扣。自己所指的位置复原了，读书时仍可能觉得像在旁观。镜像能推算的改变，同本人愿意留下的改变，须分两回问。</p>
 <div class="tools-row"><button id="clinicalOut">保存本次试算 ↓</button><a download href="模型复算.zip">下载模型与复算脚本 ↓</a></div>
 <p class="caption">两项都是书中构拟的工程试件，验算的对象限于给定规则。</p></div>`;
 function hands(){
  const h=cross(step,delay,deadline,check),sm=matchMedia('(max-width:610px)').matches;
  sel('prior',step);sel('checkmotion',check);
  txt('#o-notify',delay);txt('#o-when',deadline);
  const W=sm?382:790,n=(W-(sm?120:170))/6,x=i=>W-28-(6-i)*n,anchor=x(0)-n*.46-7;
  let s=bd(x(deadline)-n*.44,7,n*.88,174,tint,'#467058',5);
  lanes.forEach((v,i)=>{s+=ink(anchor,[33,99,163][i],v,i===1?white:gray,sm?13:17,'end')});
  for(let i=0;i<7;i++){
    const c=i<delay?gray:mint;
    s+=mono(x(i),34,i,i===deadline?mint:gray,17)+seg(x(i),45,x(i),175,'#3a4840',1,'3 4');
    if(i>0)s+=seg(x(i-1)+12,93,x(i)-12,93,c,1.8);
    s+=bd(x(i)-13,78,26,30,'#0b110d',c,4)+mono(x(i),99,i<delay?step:3,c,17);
    if(i===deadline)s+=circle(x(i),157,7,h.granted?red:mint)+seg(x(i),108,x(i),151,h.granted?red:mint,2.2)
  }
  ht('#slipPath',svg(W,188,s,'时格上左手能读到的任务号。第 '+deadline+' 格用力。'));
  const row=table(['左手所据','对象','目的','次序','旧动作'],[['第 '+h.current+' 次',...h.bits.map((k,i)=>i===2&&check==='goal'?'未核':check==='stop'?'—':lighttxt(k,k)),lighttxt(h.granted?'沿用':'停下',!h.granted)]]);
  const tip=!h.mayReopen?'左手停了。就算真夹住衣服，这条路也不准它解开。':delay>deadline?'检查的两份记录都旧。目的虽已改变，通知赶不上这一回用力。':h.granted?'两次都要扣好，所抓的衣料却已换了。仅查目的，旧动作照样通过。':'旧动作已经退回。新任务若真要解开，仍能重新发起。';
  ht('#handResult',row);txt('#handStory',tip)
 }
 function recall(b){
  sel('sourcekeys',b);
  ht('#sourceTest',table(['读出','所见','来历'],[['0205　识·身','发凉','甲'],['0252　身·手','手背发凉','甲'],['0201　识·眼','水滴向腕部移动','乙']])+stats([['不同地址',3],['本次计入',b?2:3,b?'hot':'warn'],['重复计入',b?0:1,b?'hot':'warn']]))
 }
 function centre(){
   const s=point(left,right,other),m=matchMedia('(max-width:610px)').matches;
   const W=m?374:778,H=m?295:353,mid=W/2+5,px=(W-124)/40,py=(H-86)/24,x=v=>mid+px*v,y=z=>(H-20)/2-z*py;
   let q='';
   for(let i=-12;i<=12;i+=6)q+=seg(x(-20),y(i),x(20),y(i),i?'#364238':'#586b5e')+mono(x(-20)-15,y(i)+5,i,gray,m?13:15,'end');
   for(let i=-20;i<=20;i+=20)q+=seg(x(i),y(12),x(i),y(-12),'#44564b',1,'3 4')+ink(x(i),H-12,i<0?'左移 20':i?'右移 20':'中线',gray,m?13:15);
   q+=seg(x(-20),y(left),x(20),y(right),mint,2.5)+circle(x(-20),y(left),6,mint)+circle(x(20),y(right),6,mint);
   q+=bd(mid-6,y(s.b)-6,12,12,'#0d1710',white);
   if(test)q+=seg(mid,y(s.b),mid,y(other),red,2,'4 3')+circle(mid,y(other),4.2,red);
   ht('#selfPlot',svg(W,H,q,'两点拟合的所指位置。回中预期 '+s.b+(test?'，实际 '+other:'')));
   for(const [u,t]of [['obsL',left],['obsR',right],['obsM',other]]){$('#'+u).value=t;txt('#o-'+u,sign(t)+' cm')}
   ht('#preScore',stats([['偏移 b',sign(s.b)+' cm'],['随动系数 λ',f(s.l,3)],['回中预期',sign(s.b)+' cm','hot'],['回中实答',test?sign(other)+' cm':'待验',test&&s.e?'warn':'']]));
   $('#testCenter').hidden=!test;txt('#showCenter',test?'收起实答':'取出回到中线的答数');
   txt('#residual',s.e?'实答与预期相差 '+Math.abs(s.e)+' 厘米。两端虽然吻合，中间这一次已经足以推翻这条直线的精确预言。':'回到中线，这次答得相同。下一回换个顺序，直线还成立吗？')
 }
 const adjust=()=>{sel('hypo',-1);centre()};
 actions('hypo',v=>{sel('hypo',v);left=+v===1?8:-8;right=8;other=[0,8,5][+v];test=+v===2;centre()});
 actions('checkmotion',v=>{check=v;hands()});actions('prior',v=>{step=+v;hands()});actions('sourcekeys',v=>recall(+v));
 watch('notify when',()=>{delay=+$('#notify').value;deadline=+$('#when').value;hands()});
 watch('obsL obsR obsM',()=>{left=+$('#obsL').value;right=+$('#obsR').value;other=+$('#obsM').value;adjust()});
 $('#showCenter').onclick=()=>{test=!test;centre()};
 $('#clinicalOut').onclick=()=>htmlFile('镜像的两次复问.json',{hand:{step,delay,deadline,check,...cross(step,delay,deadline,check)},location:{left,right,other,test,...point(left,right,other)}});
 recall(1);return fitScope(root,()=>{hands();centre()})
};

panels.audit=(root,encoded)=>{
 const xy=[[0,1],[0,0],[1,0],[0,1],[0,0]], names=['总按左键','认耳机图形','按试音结果'];
 const templates=['11111',xy.map(x=>x[0]).join(''),xy.map(x=>x[1]).join('')];
 const dif=(a,b)=>[...a].reduce((n,v,i)=>n+Number(v!==b[i]),0);
 function score(bits){
  const distances=templates.map(t=>dif(bits,t)),compatible=distances.findIndex(k=>k<=1);
  return {bits,distances,compatible}
 }
 const allRows=Array.from({length:32},(_,i)=>score(i.toString(2).padStart(5,'0')));
 const held=allRows.filter(r=>r.compatible<0).length;
 let [bits,alt,strict]=encoded.split('/');
 if(!/^[01]{5}$/.test(bits))bits='10100';
 alt=Number(/^[0-6]$/.test(alt)?alt:0);strict=strict==='1'?1:0;
 const records=[
  ['换稿后发送','选3 许3 选4 播4'],
  ['先撤回','选3 许3 撤3 播3'],
  ['已播再撤回','选3 许3 播3 撤3'],
  ['换回原稿','选3 许3 选4 选3 播3'],
  ['再播一遍','选3 许3 播3 播3'],
  ['重新许可','选3 许3 选4 许4 播4'],
  ['只许试听','选3 试3 播3']
 ];
 const policies=['按作品、稿次、接收者、方式','还须同一次选稿'];
 function play(i,k){
  let allowed=new Set(),current=null,epoch=0;
  const trace=[],aired=[];
  for(const token of records[i][1].split(' ')){
   const [op,ver]=[...token],mode=op==='试'?'耳机':'外播';
   if(op==='选'){epoch++;current=ver}
   const key=['A',ver,'林',mode,...(k?[epoch]:[])].join('/');
   let action='',outcome='';
   if(op==='选'){action='选定第 '+ver+' 稿';outcome='选次 '+epoch}
   else if(op==='许'||op==='试'){allowed.add(key);action='许第 '+ver+' 稿'+mode;outcome='已登记'}
   else if(op==='撤'){action='撤回第 '+ver+' 稿';outcome=allowed.delete(key)?'已撤回':'无余项可撤'}
   else if(op==='播'){
    action='外播第 '+ver+' 稿';
    if(ver!==current)outcome='未选此稿';
    else if(allowed.delete(key)){aired.push(ver);outcome='准播一次'}
    else outcome='无相符许可';
   }
   trace.push([trace.length+1,action,outcome,aired.length])
  }
  return {strict:k,case:records[i][0],trace,aired}
 }
 root.innerHTML=`<div class="stack route-check">
  <div class="stage">
   <section class="panel">${title('请选只许自己听的一路','左记 1　右记 0')}
    <p>两键中只有一只通耳机。试音以后，图形和实际接法未必相符。每轮按一次，或先试下列三种选法。</p>
    ${buttons('eg',[...names.map((e,i)=>[e,templates[i]]),['书中例', '10100']],bits)}
    <div id="five" class="five"></div>
    <p class="caption">图形、试音两行分别记耳机画在哪边、哪边接通耳机。最下一行可逐次改选。</p>
   </section>
   <section class="panel">${title('允许一次失手','5 次回答')}
    <div id="diff"></div><p class="lead" id="why" role="status"></p>
    <p class="caption">三种预期逐对相差 4、3、3 处。至多改一处，仍只可能合于其中一种。另有 ${held} 种答法，三种预期都解释不了。</p>
   </section>
  </div>
  <section class="panel">${title('三种选法都解释不了时','32 种答法')}
   <div id="allAnswers" class="bit-shelf"></div>
   <p class="caption">选一串数字，回看上面的五次选择。灰字表示须放弃至少一项假定。只凭差异还分不开临时变卦、两次失手和另一种选法。</p>
  </section>
  <section class="panel">${title('把“同一声点头”交给接收端','第 13.3 节')}
   <p>上面查的是依什么选。这里另给一项许可，查它究竟管哪一回。作品 A，收件人林，外播与耳机试听分开登记。每稿内容固定。所有事件按接收端的顺序模拟。</p>
   ${buttons('trialkey',records.map(([n],i)=>[n,i]),alt)}
   <div class="hair"></div>${buttons('scopekey',policies.map((n,i)=>[n,i]),strict)}
   <div class="half hair"><div id="keeper"></div><div id="result" role="status"></div></div>
   <div class="subline"><a href="../index.html#read/ch13s3">回读播送程序 ↗</a><button id="saveAudit">保存两组复算 ↓</button></div>
   <p class="caption">所有操作都只改表中的记录。没有音频输入、播放或实际传送。</p>
  </section>
 </div>`;
 const side=k=>k?'左':'右';
 const linkState=()=>history.replaceState(null,'','#audit/'+bits+'/'+alt+'/'+strict);
 function draw(){
  const s=score(bits);
  for(const key of ['eg','seq'])sel(key,bits);
  all('[data-reply]').forEach(e=>{
   const i=+e.dataset.reply;
   e.setAttribute('aria-pressed',bits[i]==='1');e.textContent=side(+bits[i]);
   e.setAttribute('aria-label',`第 ${i+1} 次选${side(+bits[i])}。改选${side(1-Number(bits[i]))}键`)
  });
  ht('#diff',table(['选法','预期','差几处'],names.map((name,i)=>[name,templates[i],s.distances[i]]),'numbers',s.compatible));
  const k=s.compatible,j=k<0?-1:[...templates[k]].findIndex((v,i)=>v!==bits[i]);
  txt('#why',bits+'　'+(k<0?'三项都须暂放下。':names[k]+(j<0?'，逐次相合。':`。仅第 ${j+1} 次不同。`)));
  linkState();
 }
 function run(){
  sel('trialkey',alt);sel('scopekey',strict);
  const z=play(alt,strict),other=play(alt,1-strict);
  ht('#keeper',table(['序','所收事项','答复','已播'],z.trace,'',z.trace.length-1));
  const note=[
   '第 3 稿的许可仍在，但不能拿来播第 4 稿。',
   '撤回先到。启动时相应的许可已查不到。',
   '撤回晚了一步。许可虽已消耗，已播事实仍在。',
   '作品、稿次、收件人和方式都相同。若换稿即改选次，第二次选第 3 稿便须重新许可。',
   '第一次启播已经消耗许可。重复寄来启动请求，不能再播一次。',
   '第 4 稿另有一次许可，启播用的是这一项。',
   '耳机试听与外播的用途不同。试听已经获准，不足以外播。'
  ][alt];
  ht('#result',stats([['本约已播',z.aired.length+' 次'],['另一约已播',other.aired.length+' 次']])+`<p class="lead">${note}</p>`+`<p class="caption">${z.aired.length===other.aired.length?'试选“换回原稿”，再比较两种约定。':'两种约定只在是否记选次上相差一项。'}</p>`);
  linkState();
 }
 ht('#five',table(['次',1,2,3,4,5],[['图形',...xy.map(v=>side(v[0]))],['试音',...xy.map(v=>side(v[1]))],['改选',...xy.map((_,i)=>`<button data-reply="${i}" type="button"></button>`)]],'center'));
 ht('#allAnswers',allRows.map(z=>tag(z.bits,'seq',z.bits,false,z.compatible<0?'held':'ok')).join(''));
 actions('eg',v=>{bits=v;draw()});actions('seq',v=>{bits=v;draw()});
 actions('reply',v=>{let t=[...bits];t[v]=1-Number(t[v]);bits=t.join('');draw()});
 actions('trialkey',v=>{alt=+v;run()});actions('scopekey',v=>{strict=+v;run()});
 $('#saveAudit').onclick=()=>htmlFile('五次选择和一次许可.json',{xy,names,templates,selected:score(bits),enumeration:allRows,policy:policies[strict],chosen:play(alt,strict),compare:play(alt,1-strict)});
 draw();run()
};

globalThis.LabPanels=panels;
})();
