/* Offline inspection of the same typed word stream as the accompanying book. */
(function(){
'use strict';
const A=Assembly,H=GlyphMachine;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],ht=(s,v)=>{$(s).innerHTML=v},txt=(s,v)=>{$(s).textContent=v};
const esc=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const codes=Object.fromEntries(A.rows.map(z=>[z.label,z.id])),isRed=c=>A.rows[A.byOp.get(c)]?.group==='控制字'||c==='刻';
const fmt=n=>A.hex(n,4),stepno=i=>(''+i).padStart(2,'0'),zz=n=>n??'?',bit=b=>b===1?'是':b===0?'否':'待查';
const green='#87ffb0',red='#ff897c',ink='#eef9f1',faint='#89ac97',line='#324d3c',bg='#0a140d';
const link=(x,y,X,Y,col=line,w=2,dot=false)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" stroke-width="'+w+'" '+(dot?'stroke-dasharray="7 6"':'')+'/>';
const path=(d,c=line,w=2,fill='none',dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-dasharray="'+dash+'"/>';
const type=(x,y,s,col=ink,sz=20,face='',anchor='middle')=>'<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+col+'" text-anchor="'+anchor+'" class="'+face+'">'+esc(s)+'</text>';
const rect=(x,y,w,h,stroke=line,fill=bg,sw=1.5,r=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+stroke+'" stroke-width="'+sw+'" fill="'+fill+'"/>';
const dot=(x,y,r=3,col=green)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const arrow=(x,y,u,v,col=line)=>{const p=Math.atan2(v-y,u-x);let c=11*Math.cos(p),s=11*Math.sin(p);return link(x,y,u,v,col,1.8)+path('M'+(u-c+.45*s)+' '+(v-s-.45*c)+'L'+u+' '+v+'L'+(u-c-.45*s)+' '+(v-s+.45*c),col,1.4)};
function glyph(x,y,w,key,col=ink,on=true){
 const t=[...key].length;
 return rect(x-w/2,y-w/2,w,w,on?col:line,on?(col===red?'#231611':'#102318'):bg,1.9)+type(x,y+w*(t===1?.242:.156),key,on?col:faint,w*(t===1?.68:.436),'face')
}
function headSVG(desc,body,h=440){
 const rule=[42,738].map(x=>[35,h-35].map(y=>link(x-6,y,x+6,y)+link(x,y-6,x,y+6)).join('')).join('');
 return '<svg viewBox="0 0 780 '+h+'" role="img" aria-label="'+esc(desc)+'">'+rule+body+'</svg>'
}
const recipes=[
 ['run','贯通','一声碗响的来路','贯通',15,[[3,'入梦域'],[8,'出域'],[10,'辨声'],[15,'察来源'],[16,'原样复问'],[21,'再查根据'],[26,'截取结果']]],
 ['back','退域','先前怎样作判断','退域',10,[[5,'原判'],[10,'一次退域'],[11,'回环'],[16,'再退一层']]],
 ['infinite','无穷退域','每次只取有限一段','',40,[]],
 ['orbit','自转','下一轮的起因','',8,[]],
 ['end','三级终止','结束了哪一项','终止',14,[[3,'支撑'],[4,'蓄压'],[6,'入梦'],[8,'梦中察觉'],[12,'自报'],[14,'来码'],[15,'余形'],[16,'留疑'],[17,'余势']]],
 ['shape','写入量','同样一点，来路有别','字模',6,[[1,'写满'],[2,'圈'],[3,'收拢'],[4,'记零'],[5,'存乘号'],[6,'展开'],[11,'读页']]],
 ['literal','字本体','一个“字”管多远','字面',3,[[1,'取润'],[2,'调用润'],[3,'四字包'],[4,'乘号'],[5,'只转存'],[6,'失配'],[8,'读回'],[10,'包内不发令']]],
 ['border','界与妙','冰算不算水','划界',7,[[5,'问物质'],[6,'求外指'],[7,'问液态'],[8,'换接'],[9,'缺一项'],[10,'再求外指']]],
 ['free','自由试写','写一份自己的程序','水纹',5,[]]
];
const tabs=Object.fromEntries(recipes.map(([id,title,head,prog,start,targets])=>[id,{title,head,prog,start,targets}]));
let view='run',source='',unit,allrun,n=1,total=0,timer=null,preset='水纹',edited=null,orbit=null;
let settings={outside:'舍',authority:'舍',count:'7',ask:'8',short:1,shape:'auto',body:'智能小猫',now:'1?0',cap:4,allow:true};
const snapshots=()=>tabs[view];
const toggles=(key,items,current)=>'<div class="choice">'+items.map(([t,v])=>'<button type="button" data-knob="'+key+'" data-value="'+esc(v)+'" aria-pressed="'+(String(v)===String(current))+'">'+t+'</button>').join('')+'</div>';
const explain=(t,d)=>'<strong>'+esc(t)+'</strong><p>'+esc(d)+'</p>';
const stats=arr=>arr.map(([s,v])=>'<span>'+esc(s)+'<b>'+esc(v)+'</b></span>').join('');
const compare=(s,o)=>s.replace(/源 录 舍/g,'源 录 '+o.outside).replace(/据 传 舍/g,'据 传 '+o.authority);
function chooseSource(){
 const tab=snapshots();
 if(view==='free')return edited??H.program(preset);
 if(view==='infinite'){
  const depth=BigInt(settings.count);return H.reviewProgram('1'.repeat(Number(depth>40n?40n:depth)))
 }
 if(view==='orbit'){orbit=H.generate({cap:settings.cap,allow:settings.allow});return orbit.source}
 if(view==='shape'&&settings.shape==='skip')return H.program(tab.prog).split('\n').filter(t=>!/^(态|刻) 页 /.test(t)).join('\n');
 if(view==='shape'&&settings.shape==='raw')return H.program(tab.prog).replace('刻 页 白 ×','刻 页 白 T+A5D7');
 if(view==='literal')return H.program(tab.prog).replace('字 智能小猫',()=>'字 '+A.escapeBody(settings.body));
 return compare(H.program(tab.prog),settings);
}
function setSource(t,at){
 const parsed=A.parse(t);
 if(!parsed.rows.length)throw Error('请至少写一行。');
 const run=A.execute(parsed);
 source=t;unit=parsed;allrun=run;total=parsed.frames.length;n=Math.max(1,Math.min(at,total));
 txt('#warnings','');$('#step').max=total;
 const rowList=run.events.map((e,i)=>{
   const [op,...rest]=unit.rows[i];
   const prefix=op==='字'?'字　'+esc(A.escapeBody(rest[2]).slice(0,52))+(rest[2].length>52?'…':''):op.startsWith(':')?esc(op):[op,...rest].map(v=>esc(A.display(v))).join('　');
   return '<button class="instruction" data-line="'+(i+1)+'"><span>'+fmt(e.offset)+'</span><span>'+prefix+'</span><span>'+esc(e.bits||'·')+'</span><span>'+zz(e.result)+'</span><span>'+(e.maxDepth||'·')+'</span></button>'
 }).join('');
 ht('#rows',rowList);const a=points().filter(([i])=>i<=total);
 ht('#snaps',a.map(([i,t])=>'<button type="button" data-jump="'+i+'"><i>'+stepno(i)+'</i>'+esc(t)+'</button>').join(''));
 ht('#landmarks',a.map(([i])=>'<span style="left:'+100*(i-1)/Math.max(1,total-1)+'%"></span>').join(''));
 draw()
}
function points(){
 if(view==='infinite')return [[5,'原判断'],[10,'第 1 层审查'],[Math.min(total,40),'前七次'],[total,'本次实跑']].filter((v,k,all)=>all.findIndex(z=>z[0]===v[0])===k);
 if(view==='shape'&&settings.shape==='skip')return [[1,'起点'],[4,'空框'],[5,'发端'],[6,'复归'],[11,'再归']];
 if(view==='orbit')return [[2,'置初值'],[4,'读回'],[6,'首轮'],[total-2,'重遇旧态'],[total,'取识']];
 if(view==='free')return [[1,'起点'],[total,'末行']];
 return snapshots().targets
}
function drawTower(m,e){
 const log=m.review.ledger,depth=m.review.levels,clock=e.scope;
 const active=e.op==='辨'||e.source==='退域';
 const i=view==='run'?10:5;
 const R=view==='run'?n>=9:n>=4,S=view==='run'?n>=5&&n<8:n>=4;
 const gates=[1,2,3],top=depth||1;
 let v='';
 const x=387,y=219;
 for(let j=1;j<=47;j++){
  const a=j*Math.PI/24;v+=link(x+177*Math.cos(a),y+177*Math.sin(a),x+(j%6?181:188)*Math.cos(a),y+(j%6?181:188)*Math.sin(a),j<=16*depth?(depth>1?green:ink):line,1.3)
 }
 for(let t=3;t>=1;t--){
  const j=t-1,rad=52+j*54,lit=depth>=t,ink2=lit?(t===1?ink:green):line;
  v+=path('M'+(x-rad)+' '+y+'a'+rad+' '+rad+' 0 1 0 '+2*rad+' 0a'+rad+' '+rad+' 0 1 0 '+(-2*rad)+' 0',ink2,lit?2.1:1,'none',lit?'':'4 7');
  if(j===0)continue;
  const tag=log[j]?.criterion;
  v+=glyph(x,y-rad,40,tag?'伦':'伦',green,lit)+rect(x-43,y+rad-17,86,34,bg,bg);
  v+=type(x,y+rad+7,tag==='据'?'查所据':tag==='源'?'查来源':j===1?'第一次':'再审',lit?green:faint,19)
 }
 v+=glyph(x,y,70,depth?'辨':e.scope?'游':e.op.startsWith(':')?'声':e.op,depth?ink:green,true);
 const labels=[['旧读数','桌',n>=2],['新读数','门',R||S]];
 for(let k=0;k<2;k++){
   let cx=k?642:135,[head,word,is]=labels[k],actual=is&&!(clock&&!k);
   v+=type(cx,144,head,actual?ink:faint,20);
   v+=glyph(cx-26,y,47,is?word:'',ink,actual)+glyph(cx+26,y,47,is?'响':'',ink,actual);
   v+=type(cx,296,clock&&!k?'外层暂存':is?(k?(clock?'暂在内层':'改写以后'):'改写以前'):'尚未取得',faint,19);
   const start=k?583:194;
   v+=arrow(start,y,k?556:218,y,is?faint:line)
 }
 v+=type(90,45,'A'+Math.max(0,depth-1),faint,21,'code','start')+
 type(699,45,clock?'次系统　00':'主窗',clock?green:faint,19,'','end');
 v+=type(92,402,depth?'深　'+depth:'未成判断',depth?green:faint,20,'','start')+
 type(695,402,e.source==='重问'?'回环':clock?'主系统关闭':active?'所问已换':'',e.source==='重问'?red:faint,20,'','end');
 return headSVG('原先分两声，后问来源与所据。当前最大层深 '+depth,v)
}
function drawInfinite(m){
 const cap=BigInt(settings.count),k=A.horizon(settings.count,settings.ask),shown=m.review.levels;
 let v=type(390,54,'已执行 '+Math.max(0,shown-1)+' 次有效审查',green,23);
 const count=Math.min(7,shown);
 for(let j=0;j<7;j++){
  const w=444-58*j,h=286-34*j,x=(780-w)/2,y=222-h/2;
  v+=rect(x,y,w,h,j<count?(j===0?faint:green):line,'none',j<count?1.7:.8,8);
  if(j<count)v+=rect(x-15,207,32,31,bg,bg)+type(x,230,j===0?'辨':'伦',j<1?ink:green,21,'face')
 }
 const step=cap>9999999999n?String(settings.count.length)+' 位数':settings.count;
 v+=type(391,238,shown?'A'+(shown-1):'·',ink,40,'code');
 v+=type(390,405,'前 '+step+' 次的闭式结果另列在下方',faint,20);
 return headSVG('只执行所选的有限前段。完整保留每一层',v)
}
function drawOrbit(){
 let v='',off=0,index=0;
 const arr=orbit.steps;
 for(let k=0;k<Math.max(0,n-1);k++)if(unit.rows[k][0]==='刻'&&unit.rows[k][1]==='适')off++;
 index=Math.min(arr.length-1,Math.max(0,off-1));
 const px=i=>72+(arr.length===1?0:636*i/(arr.length-1)),py=a=>221-a*23;
 for(let a=-5;a<=5;a++){
   v+=link(69,py(a),713,py(a),a===0?faint:'#1c3426',1);
   if([0,settings.cap,-settings.cap].includes(a))v+=type(45,py(a)+7,a,faint,17,'code')
 }
 for(const [j,c]of [[6,green],[5,ink]]){
   for(let i=1;i<arr.length;i++)v+=link(px(i-1),py(arr[i-1][j]),px(i),py(arr[i][j]),i<=index?c:'#3c5144',j===5?2:3);
   for(let i=0;i<arr.length;i++)v+=dot(px(i),py(arr[i][j]),i===index?6:3,i<=index?c:line)
 }
 v+=link(px(index),87,px(index),358,faint,1.5,true);
 v+=type(79,61,'留存方向　'+arr[index][5],ink,21,'','start')+type(695,61,'适应量　'+arr[index][6],green,21,'','end');
 v+=type(390,403,'起始输入只给一回　·　周期 '+orbit.period,green,21);
 return headSVG('上轮读回送入下一轮。周期 '+orbit.period,v)
}

function drawEnd(m){
 let v='';
 const layers=[['内部','掉炸傻醒'],['外部','凝化绝觉'],['收缩','凋寂']];
 for(const [j,[name,chars]]of layers.entries()){
  const y=108+j*106;
  v+=type(111,y+9,name,ink,24)+link(180,y,230,y,faint,1.4);
  for(let a=0;a<chars.length;a++){
   const c=chars[a],w=m.review.ends.findLast(k=>k.character===c),x=284+a*125;
   v+=glyph(x,y,57,c,w?.result===1?green:w?red:faint,!!w);
   if(w)v+=type(x+44,y+5,w.result===1?'✓':w.result===0?'0':'?',w.result===1?green:red,20);
   if(w?.at===m.events.at(-1).offset)v+=link(x-29,y+38,x+29,y+38,ink,3)
  }
 }
 v+=type(390,411,'返回待查，仍须保留原来的问题',faint,20);
 return headSVG('三个独立判断，按字记录各自的终点',v)
}
function drawForms(m,e){
 const rows=m.events.filter(r=>r.meter),t=rows.at(-1)?.meter;
 let v=type(262,54,'07　写入量登记',ink,25,'face');
 v+=type(262,105,t?t.current+' / '+t.capacity+'　'+t.band+'档　'+t.direction:'尚无记录',green,24);
 const c=t?.current||0;
 for(let j=0;j<16;j++){
   const x=66+j*25;
   v+=rect(x,138,18,48,j<c?green:'#375743',j<c?'#3ab775':'#0a100d',1.35,1)
 }
 v+=type(267,228,'本例每档另存容量、前量、本量',faint,19);
 for(let [i,r] of rows.entries()){
   const x=61+i*39,z=r.meter,y=361-z.current/z.capacity*88;
   v+=link(x,362,x,y,i===rows.length-1?green:'#789485',6)+type(x,392,String(z.current),ink,16,'code')
 }
 v+=link(39,364,482,364,line);
 v+=link(510,56,510,398,line,2,true)+type(632,72,'外部来码',faint,19);
 v+=glyph(632,129,65,'×',red)+type(632,189,'FFFE',red,21)+type(632,220,'被动　·　本机不执行',ink,17);
 v+=link(542,247,724,247)+type(632,279,'页内存放',faint,19);
 const literal=m.scene['页']==='白×',raw=m.scene['页']==='白T+A5D7';
 v+=type(632,330,literal?'FF0F A5D7':raw?'A5D7':'—',green,24)+type(632,370,literal?'乘号字形':raw?'仅转存':'本次未写',ink,19);
 return headSVG('写入量的四档与精确读数。相同大小的点可有不同来路。',v)
}
function drawLiteral(m,e){
 const f=unit.frames[n-1];
 if(!e.body){
  const w=e.op==='润'?['6DA6','0A05','FF0F 6DA6']:['FFFE','A5D7','FF0F A5D7'];
  const mark=e.op==='润'?'润':'×';
  const names=e.op==='润'?['转存','操作','字本体']:['被动来码','只转存','乘号字形'];
  if(!['润','×','T+A5D7'].includes(f.row[3]))return drawFree(m,e);
  const k=e.op==='润'||f.row[3]==='T+A5D7'?1:2;
  let v=type(390,65,'一样的字形　·　不同的去向',ink,25,'face');
  for(let i=0;i<3;i++){
   const x=156+i*234,col=i===k?green:faint;
   v+=rect(x-103,109,206,228,i===k?green:line,i===k?'#0b2115':bg);
   v+=type(x,156,w[i],col,23)+glyph(x,224,77,mark,i===k?green:ink)+type(x,306,names[i],col,21)
  }
  v+=type(390,391,e.op==='润'?'调用 0A05　·　两问 '+e.bits+'　·　结果 '+zz(e.result):e.op==='刻'?'存入页位　'+w[k]:'读回比较　'+zz(e.result),ink,22);
  return headSVG('同形字的三种读法',v)
 }
 const b=A.inspectBody(e.body),items=[...e.body],chars=items.slice(0,6);
 const w=Math.min(96,510/chars.length),y=217;
 let v=type(390,62,'字址 '+fmt(e.offset)+'　→　下一字址 '+fmt(e.offset+f.size),faint,21);
 v+=type(117,133,b.head.map(fmt).join(' '),red,b.head.length>2?14:21)+glyph(117,y,89,'字',red)+type(117,316,'控制字',red,20);
 v+=arrow(179,y,226,y,red);
 const x=483-(chars.length-1)*w/2;
 for(let i=0;i<chars.length;i++){
  const c=chars[i],q=x+i*w,t=A.transferSymbol(c);
  v+=type(q,135,t.map(fmt).join(' '),green,t.length>1?14:20)+glyph(q,y,Math.min(68,w*.79),A.safe(c),ink)
 }
 if(items.length>chars.length)v+=type(739,223,'…',faint,21);
 const a=x-w*.44,c=x+(chars.length-.56)*w;
 v+=path('M'+a+' 274V288H'+c+'V274',faint)+type(483,320,'正文 '+b.size+' 字'+(b.size!==items.length?'　·　'+items.length+' 个标量':''),green,21);
 v+=type(390,393,'全行 '+f.size+' 字　·　取字 1 次　·　正文内发令 0 次',ink,22);
 return headSVG('一个控制字限定整段正文的读法',v)
}
function drawBorder(m){
 let v='';
 const last=m.events.findLast(q=>q.op==='界'),d=last?.result,wide=d===1,port=m.events.at(-1).source==='外指';
 const x=wide?386:232;
 v+=type(390,62,last?(last.target[0]==='质'?'所问　水这种物质':'所问　液态水'):'水滴和一片冰',ink,23);
 v+='<ellipse cx="'+x+'" cy="216" rx="'+(wide?296:136)+'" ry="115" stroke="'+(d==null?faint:green)+'" fill="#112b1e" stroke-width="2" '+(d==null?'stroke-dasharray="7 8"':'')+'/>';
 v+=path('M230 154C211 182 188 205 188 230a42 42 0 0 0 84 0C272 201 246 176 230 154Z',green,2,'#144631');
 v+=type(230,235,'水',green,36,'face');
 v+=path('M536 165L587 188V247L536 271L485 247V188Z M485 188L536 210L587 188 M536 210V271','#c2f9e6',2,'#245449');
 v+=type(536,307,'冰',ink,23,'face');
 if(port)v+=arrow(285,218,464,218,red)+glyph(388,218,48,'妙',red);
 v+=type(390,390,(d==null?'未决　·　关口':d?'界内　·　不换接':port?'界外　·　已开接口':'界外　·　可开接口'),port?red:green,24);
 return headSVG('判据改变时查旧接口是否尚能沿用',v);
}
function drawFree(m,e){
 let v='';
 const keys=Object.keys(m.scene),row=unit.rows[n-1],c=row[0],head=c[0]===':'?'控制':c;
 v+=type(390,56,'操作地址　'+(codes[c]??A.hex(unit.frames[n-1].raw[0])+A.hex(unit.frames[n-1].raw[1])),faint,23);
 v+=glyph(390,174,126,head,isRed(c)?red:green);
 if(e.body)return drawLiteral(m,e);
 const count=Math.min(7,keys.length),k=keys.slice(-count);
 for(let i=0;i<count;i++){
  const name=k[i],x=390+(i-(count-1)/2)*94;
  v+=link(390,255,x,309,name===e.name?green:line,1.4)+glyph(x,352,57,name,name===e.name?green:ink)
 }
 v+=type(390,416,keys.length?'已写位置　'+keys.length:'未写对象',faint,18);
 return headSVG('当前操作与已写位置',v)
}
const customLabels={
  '无原判':['还没有可回看的原判','本层先要有一笔同名、已经作出的判断。'],
  '缺对照':['差一笔对照','在另一处读到两项处置，才足以审查。原来的一项不能充作两项。'],
  '重问':['又问了一遍，层深不变','仍是先前已经审过的两笔证据。本轮没有新材料，不另添一层。'],
  '同条件':['两边的条件相同','还没有把所据变动一次，不能断定原判的取法受到影响。'],
  '同处置':['换过条件，沿用原判','两边都取，或两边都舍。按这组材料，还看不出取法有何差异。'],
  '察未定':['另一边还拿不准','把“待”保留下来。缺少取舍的根据，不能算一次退域。'],
  '缺读':['要重新读一次','这一项还没有读过，或是读过以后又有了写入。'],
  '界内':['同属水','冰仍在水这种物质的范围内。此刻不能换作外物。'],
  '界外':['划在范围之外','冰仍是水，却不在液态水的范围内。这次可以向外开口。'],
  '止内':['界内，不接出','冰落在本次所定的界内，【妙】不把它接到外面。'],
  '外指':['有了向外的指针','可以找到所指的位置。原来的本体仍留在原处。'],
  '未决':['没有测得，不等于在外','只知是水，还未查明是否液态。旧接口也要收回。'],
  '待界':['须等新判据','还没有明确的界外记录，不能用上一次的结论换接。']
};
function context(m,e){
 const source=e.source,k=e.op;
 if(e.wake)return explain('00FF　出梦　／　收到 0FFF【醒】','观察端配对了本层的入梦与终止。'+(e.wake.main?'已退到最后一层以外，主系统重新接手。':'外面还有 '+e.wake.after+' 层梦。')+'【醒】只能随终止来到，不能发它来结束一场梦。');
 if(k==='刻'&&e.name==='言'&&e.target==='自醒')return explain('说了一声“我醒了”','只在言位留下自报。'+(e.dreamDepth?'此刻人还在梦中。':'即使判断正确，此言也不使梦流再结束一次。'));
 if(view==='infinite')return explain('计算任一有限前段','程序为每一层另给两项处置，保留上一整项判断。画面实跑至多 40 次。再大的步数由下方的通式计算，不会把一次回环算成一层。');
 if(e.source==='退域'){
  const p=e.node;
  return explain('把原判也摆进问题里',view==='infinite'?'两种条件得到不同的处置。这一次把整项旧判断留在内层，按新条件再问。':p.criterion==='源'?'同样一声碗响，若是当场传来，取它作人在桌边的依据。若是录音，舍去这项根据。现在看见了原判凭的是什么。':'现场与录音是谁标明的？原始记录和转述得到不同的信任。刚才怎样判断来源，也成为这一次的所问。')
 }
 if(view==='border'&&customLabels[source]||['重问','同条件','同处置','察未定','无原判','缺对照'].includes(source))return explain(...customLabels[source]);
 if(k==='字'){
  const t=A.inspectBody(e.body),len=Array.from(e.body).length;
  return explain(t.size===1?'只取一字':'管辖后文 '+t.size+' 个机字',t.size===1?'FF0F 后紧随一个转存字。这里取的是「'+A.safe(e.body)+'」本身，正文不会被当成命令。':('长度只算正文。'+(t.size>=255?'FEFF 后用两字写明长度。':'前置 '+fmt(t.head[0])+'，再读 FF0F。')+(t.size!==len?'这里有换页标志，所以 '+len+' 个标量占 '+t.size+' 字。':'')+'即使包里依次出现“态”“刻”，也不会读写场景。'))
 }
 if(view==='literal'){
  if(k==='润')return explain('取操作号 0A05','这一行调用女域的【润】。两问取 10，判据见下方。换成 FF0F 6DA6，才是把“润”当作议论的字。');
  if(k==='态'&&n===6)return explain('乘号可见，为什么答 0','页内只有转存字 A5D7。这里问的是 FF0F A5D7 所取的乘号。试到第 8 行，把写入和读出都换成后一种。');
  if(k==='刻'&&n===5)return explain('仅存 A5D7','转存口保留原码，未给它运算或文字的意义。下次读要连同类别核对。')
 }
 if(view==='shape'){
   if(k==='态'||k==='刻')return explain(k==='刻'?'在循环之外存一字':e.result?'乘号已经读回':'只有转存，未取字形','页内的读写不改字模位置。FFFE 只登记【×】的到达。在指令位自行发出 FFFE，装入时就会被拒绝。');
   if(e.meter){const r=e.meter;return explain('实写 '+r.current+' / '+r.capacity+'　'+r.band+'档','前一次 '+r.previous+'，这一次 '+r.current+'，方向取“'+r.direction+'”。'+(r.band==='点'?'第 3 行和第 6 行大小相同。比较前量，才知道是收拢还是展开。':'只登记本次写入相对于容量的大小。没有一条指令规定下一次必然更大或更小。'))}
   return explain('写入量','满格、圈、点和空标记大小。')

 }
 if(view==='orbit')return explain('周期 '+orbit.period+'　·　入环前 '+orbit.lead+' 轮',settings.allow?'适应量随上一轮的方向改变。上限为 4 时可翻转，上限退至 3 便回不到相反方向。切换以后，从零态另跑一回。':'撤去第一次取定的写入。后来不再给输入，记忆和适应量都停在零。读数以返回值为准。');

 if(e.terminal){
  const z=e.terminal;
  return explain(z.character+'　·　'+z.track+(z.result==null?'未决':z.result?'终止':'未见终止'),z.result==null?'当前有一项关键材料空着。初报不能代替独立核验，未见记录也不能当作没有发生。':'这里终止的是“'+z.track+'”这一项，其他过程仍可继续。层与级的对应要另取独立材料来查。')
 }
 if(k==='游')return explain('当下的立足处改了','去时和归时各记一笔。指向从床到岸，不需要把床写成岸。');
 if(k===':入 00')return explain('0001　入梦',e.dreamDepth>1?'次系统再开一层，主系统继续关闭。':'主要意识系统关闭，次要意识系统接手。原有读数保留。');

 if(k==='刻'&&e.system==='次')return explain('次系统写入　'+human(e.value),'主系统的记录保持原样。同一名字下，新写入的值已可供下一次读取。');
 if(k==='态'&&e.system==='主'&&e.owner==='次')return explain('主系统读到　'+human(e.value),'这次读到的内容由次系统写入。'+(e.result?'它与所问相符。':'它和原先所问不相符。'));
 if(k.startsWith(':入'))return explain('开一层新的读窗','先把外层读数留在原处，内层另行比较。');
 if(k.startsWith(':出'))return explain('退出，没有退域','两层读数相互分开，里面写下的内容仍在。退出只恢复先前的比较位置。要审查刚才按什么作判断，还须另问。');
 if(k==='辨')return explain('先作出一次分辨',view==='free'?'取两次符合与否相比较。一同一异，答 1。两次相同，答 0。':'上一次读到桌边，这次读到门口。能分清哪一声从哪里来，还没有回答能不能凭声音认定人在场。');
 if(k==='识')return explain('截取这一段的结果','以这次所问逐项回查。'+(e.hits.length?'读写记录依次给出 '+e.hits.map(zz).join('')+'。':'这一段没有相应的读写。')+'原来保存的对象不改。');
 if(k==='态')return explain(e.value==null?'尚无可取得的内容':'实际读回　'+human(e.value),e.result==null?'没有取得有效读数，不能把这一项记成否。':e.result?'和本次所问相符。此后若有改写，还须再取一次才能确认。':'答 0 只表示与目标不同。这次取回的内容仍然在记录里。');
 if(k==='刻')return explain('写入'+e.name+'位　'+human(e.value),'发生了一次写入。若要核对是否得到所期望的内容，下一步还须另行读回。');
 if(k===':空')return explain('未供能','两灯都暗。这里由独立记录器给出一个空位，不向对象发出信号。');
 return explain(e.source+'　·　'+(e.result==null?'待查':bit(e.result)),customLabels[source]?.[1]||'下方保留本步所问、操作地址和判据。')
}
function human(v){return [...String(v).split('@')[0]].slice(0,8).join('')}


function controls(){
 let s='';
 if(['run','back'].includes(view))s='<p>若听见的是录音，还取它作人在场的根据吗？</p>'+toggles('outside',[['舍去','舍'],['仍取','取'],['待定','待']],settings.outside)+'<p style="margin-top:11px">若关于来源的判断只凭转述呢？</p>'+toggles('authority',[['舍去','舍'],['仍取','取'],['待定','待']],settings.authority);
 else if(view==='shape')s='<p>页内存什么？</p>'+toggles('shape',[['取乘号','auto'],['只转存','raw'],['不存页','skip']],settings.shape);
 else if(view==='literal')s='<label class="phrase">改写第 3 行的正文<input id="literal-text" maxlength="80" value="'+esc(settings.body)+'" autocomplete="off" spellcheck="false"></label><div class="choice">'+['润','智能小猫','润态刻警','a7×','水𠀀'].map(t=>'<button type="button" data-pack="'+esc(t)+'">'+t+'</button>').join('')+'</div>';
 else if(view==='end'){
  s='<p>另查这一段终止前的情形</p>';
  for(let [i,tag] of ['运行','察觉','备取'].entries())s+='<div class="choice"><small>'+tag+'　</small>'+toggles('level'+i,[['有',1],['无',0],['未查','?']],settings.now[i])+'</div>';
  s+='<p id="compare-grade"></p>'
 }else if(view==='orbit'){
  s='<p>适应量最多积到多少？</p>'+toggles('cap',[['3',3],['4',4],['5',5]],settings.cap)+'<p style="margin-top:12px">让首次取定写入吗？</p>'+toggles('allow',[['写入','true'],['撤去','false']],settings.allow)
 }else if(view==='infinite'){
  s='<label>退几次<input aria-label="退域次数" type="text" id="times" inputmode="numeric" maxlength="60" value="'+esc(settings.count)+'"></label><label>查条件号<input aria-label="查第几个条件" type="text" id="ask" inputmode="numeric" maxlength="60" value="'+esc(settings.ask)+'"></label><div class="choice"><button id="run-number">计算</button><button data-knob="times" data-value="7">7 次</button><button data-knob="times" data-value="1000">一千次</button></div><p id="math-status" role="status"></p>';
 }else if(view==='border')s='<p>同一片冰，换一个问题。</p>'+toggles('border',[['是水吗',5],['是液态水吗',7],['若未测',9]],Math.max(5,n-(n%2===0?1:0)));
 else if(view==='free')s='<label>例程<select id="presets">'+A.programs.map(v=>'<option'+(v.name===preset?' selected':'')+'>'+esc(v.name)+'</option>').join('')+'</select></label><div class="choice"><button data-open="1">输入自己的程序</button><button id="open-local">打开源行</button><input type="file" id="local" accept=".txt,.asm,.bin" hidden></div>';
 ht('#alter',s);
 if(view==='literal'){
  const el=$('#literal-text');
  function refresh(){
    try{
     if(!el.value)throw Error('输入一个字，或任选下方例子。');
     const b=A.inspectBody(el.value);stop();settings.body=el.value;
     setSource(chooseSource(),3);txt('#warnings','');
     all('[data-pack]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.pack===el.value))
    }catch(err){txt('#warnings',err.message)}
  }
  el.oninput=ev=>{if(!ev.isComposing)refresh()};
  el.addEventListener('compositionend',refresh);
  for(const btn of all('[data-pack]'))btn.onclick=()=>{el.value=btn.dataset.pack;refresh()}
 }
 if(view==='infinite'){
  $('#run-number').onclick=changeNumber;for(const k of ['#times','#ask'])$(k).onkeydown=e=>{if(e.key==='Enter')changeNumber()}
 }
 if(view==='free'){
  $('#presets').onchange=e=>{stop();const p=A.programs.find(v=>v.name===e.target.value);preset=p.name;edited=null;setSource(p.source,p.start||1);$('#input').hidden=true};
  $('#open-local').onclick=()=>$('#local').click();
  $('#local').onchange=async function(){
   let file=this.files[0];if(!file)return;this.value='';
   try{
    if(file.size>262144)throw Error('限 256 KiB 以内');
    const raw=/\.bin$/i.test(file.name);
    commit(raw?A.decompile(A.frameObject(Array.from(new Uint8Array(await file.arrayBuffer())))):await file.text());
    if(raw)txt('#warnings','转储只带机字。缺少另给的两问时，保留待查。')
   }catch(err){error(err)}
  }
 }
}
function changeNumber(){
 const s=$('#times').value.trim(),q=$('#ask').value.trim();
 if(!/^\d{1,60}$/.test(s)||!/^\d{1,60}$/.test(q)||!BigInt(q)){txt('#math-status','次数须为非负整数，条件号从 1 起。');return}
 settings.count=String(BigInt(s));settings.ask=String(BigInt(q));
 stop();setSource(chooseSource(),999);
}
function prepareMemory(m,e){
 const addr=fmt(e.offset),r=unit.frames[n-1],op=codes[e.op],k=op?A.rows[A.byOp.get(e.op)]:null;
 let s='<h3>字址 <samp style="display:inline">'+addr+'</samp>　'+esc(e.source)+'</h3>'+
  '<samp>'+esc(r.words.slice(0,24).map(fmt).join(' '))+(r.words.length>24?' …':'')+'</samp>';
 if(view==='infinite'){
  const z=A.horizon(settings.count,settings.ask);
  s+='<p>每次确有一个新区别并保留整项旧判断，层深为 '+z.depth+'。每次另存一个独立二选一，履历共 '+z.histories+' 种，逐一可辨至少另需 '+z.independentBits+' 位。</p><p>若每次只撤去一项，原有三项还剩 '+z.remaining+' 项。若按正整数逐项撤去，首个留存编号为 '+z.first+'。第 '+settings.ask+' 项'+(z.probe?'仍在。':'已撤去。')+'</p><p>这是按式计算的有限前段。任何一次点击都没有完成无穷多次操作。</p>';
 }
 if(e.op==='字')s+='<p>六位直存　'+e.stored.length+' 格</p><samp>'+esc(e.stored.slice(0,32).join(' '))+(e.stored.length>32?' …':'')+'</samp><a href="#transfer">比较两路字宽　↘</a>';
 if(k){
  s+='<p>两问　'+esc(k.x)+'　／　'+esc(k.y)+'</p>';
  if(e.bits.length===2){
   const z=H.logicalWord(e.op,e.bits);
   s+='<samp>'+esc(z.bits)+'　→　'+zz(z.value)+'　·　'+esc(z.formula||'I')+'</samp>';
   if(z.steps.length)s+='<p>'+z.steps.map(v=>v.state).join(' → ')+'</p>';
  }
  s+='<a href="../assembly/index.html#alphabet/'+op+'">查 '+op+' 的判据与可逆短式　↗</a>'
 }
 const taken=Object.entries(m.scene);
 s+='<details open><summary>当前写入的内容　'+taken.length+' 处</summary><div>'+taken.slice(-16).map(([key,v])=>'<span class="slot">'+esc(key)+'　'+esc(String(v).slice(0,20))+'</span>').join('')+'</div></details>';
 if(m.review.ledger.length){
  s+='<details open><summary>原判与来路</summary><p>'+m.review.ledger.slice(-6).map(v=>'<span class="mono">'+fmt(v.at)+'</span>　'+esc(v.op)+'　'+(v.prev==null?'最初判断':'回看 '+fmt(v.prev))+'　深 '+v.depth).join('<br>')+'</p></details>'
 }
 if(m.review.ends.length)s+='<p>'+m.review.ends.slice(-8).map(v=>v.character+' '+zz(v.result)).join('　')+'</p>';
 if(m.replies.length)s+='<p>'+m.replies.map(v=>'【'+esc(v.head)+'】'+v.size+' 字，亮 '+v.ticks+' 格').join('　')+'</p>';
 if(m.marks.length)s+='<p>外指记录　'+m.marks.length+' 次。沿【妙】所指的【??】另取材料。</p>';
 ht('#memory',s)
}
function updateGrade(e){
 const cell=$('#compare-grade');if(!cell)return;
 if(!e.terminal){cell.textContent='本行没有登记终止。另选掉、觉、凋等行再查。';return}
 if(e.terminal.result!==1){cell.textContent='终止本身还没有确证，暂不配层。';return}
 const z=A.testLevel(e.terminal.grade,...[...settings.now].map(w=>w==='?'?null:+w));
 cell.textContent='按现有记录可取 '+z.layers.map(v=>['三层以外','潜意识','意识','前意识'][v]).join(' 或 ')+'。同第 '+e.terminal.grade+' 级的对应'+(z.match===null?'待查。':z.match?'相合。':'不合，留下反例。');
}
function draw(){
 const m=A.execute(unit,n),e=m.events.at(-1),s=snapshots(),row=unit.rows[n-1];
 const screen=({run:drawTower,back:drawTower,end:drawEnd,orbit:drawOrbit,shape:drawForms,literal:drawLiteral,border:drawBorder,infinite:drawInfinite,free:drawFree})[view];
 ht('#visual',screen(m,e));txt('#work-title',view==='free'?(edited?'自己的程序':preset):s.head);
 txt('#serial',stepno(recipes.findIndex(z=>z[0]===view)+1));txt('#live',e.scope?'域内 '+e.scope:'主读窗');
 ht('#runtimeTitle','<span>此刻执行 · '+(codes[e.op]??esc(e.op))+'</span><span>字址 '+fmt(e.offset)+'</span>');
 const show=(x,j)=>'<span class="cell"><small>'+esc(A.roles[j])+'</small><span class="glyph '+(j?'':isRed(e.op)?'red':'green')+([...A.display(x)].length>1?' two':'')+'">'+esc(A.display(x))+'</span></span>';
 ht('#current',(e.op.startsWith(':')?'<span class="glyph two">'+esc(e.op.slice(1,2))+'</span><samp>'+esc(e.op.slice(3))+'</samp>':(e.op==='字'?show('字',0)+Array.from(e.body).slice(0,4).map((g,i)=>show(g,3)).join('')+(Array.from(e.body).length>4?'…':''):row.map(show).join('')))+'<span class="result">'+(e.op.startsWith(':')?'·':zz(e.result))+'</span>');
 ht('#explain',context(m,e));
 ht('#facts',e.op==='字'?stats([['全行字数',unit.frames[n-1].size],['正文字数',e.bodyWords],['转存格数',e.stored.length],['包内发令',0]]):stats([['已执行',n],['读窗层数',e.scope+1],['最大层深',m.review.levels||'—'],['已写位置',Object.keys(m.scene).length]]));
 if(view==='infinite'){const z=A.horizon(settings.count,settings.ask);txt('#math-status','共 '+z.depth+' 层。第 '+settings.ask+' 项'+(z.probe?'仍在。':'已撤去。'))}
 if(view==='border')all('[data-knob=border]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.value===(n<5?0:n-(n%2?0:1))));
 updateGrade(e);prepareMemory(m,e);
 $('#step').value=n;txt('#count',stepno(n)+' / '+stepno(total));$('#prev').disabled=$('#start').disabled=n===1;
 $('#next').disabled=$('#end').disabled=n===total;
 all('[data-jump]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.jump===n));
 const active=$('[data-line="'+n+'"]'),shell=$('#rows');
 $('.instruction[aria-current]')?.removeAttribute('aria-current');active.setAttribute('aria-current','step');
 shell.scrollTop=active.offsetTop-shell.firstElementChild.offsetTop-shell.clientHeight/2+active.offsetHeight/2;
}
function stop(){if(timer)clearInterval(timer);timer=null;txt('#play','连放')}
function seek(value){stop();n=Math.max(1,Math.min(total,value));draw()}
const routeParts=()=>location.hash.slice(1).split('/');
function route(){
 if(location.hash==='#transfer'&&unit){stop();$('#transfer').scrollIntoView();return}
 if(location.hash==='#source-note'&&unit){stop();return}
 stop();const [where,pos]=routeParts();view=Object.hasOwn(tabs,where)?where:'run';
 all('#experiments a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('#input').hidden=true;controls();
 setSource(chooseSource(),Number(pos)>0&&Number.isInteger(Number(pos))?Number(pos):snapshots().start);
 if(location.hash==='#source-note')$('#source-note').scrollIntoView();if(location.hash==='#transfer')requestAnimationFrame(()=>$('#transfer').scrollIntoView())
}
function save(file,data,mime='text/plain;charset=utf-8'){
 const url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function openEdit(){
 stop();$('#program').value=source;$('#input').hidden=false;
 $('#program').focus({preventScroll:true});$('#input').scrollIntoView({block:'center'});
}
function error(err){txt('#warnings',String(err.message??err));$('#warnings').scrollIntoView({block:'center'})}
function commit(t){
 try{
  stop();const test=A.parse(t);if(!test.rows.length)throw Error('请至少写一行。');A.execute(test);
  edited=t;history.replaceState(null,'','#free/'+test.rows.length);route();
  $('.bench').scrollIntoView({block:'start'})
 }catch(err){error(err)}
}
ht('#experiments',recipes.map(([k,name],i)=>'<a href="#'+k+'"><small>'+stepno(i+1)+'</small>'+name+'</a>').join(''));
$('#step').oninput=()=>seek(+$('#step').value);$('#prev').onclick=()=>seek(n-1);$('#next').onclick=()=>seek(n+1);
$('#start').onclick=()=>seek(1);$('#end').onclick=()=>seek(total);
$('#play').onclick=()=>{
 if(timer){stop();return}
 if(n===total)seek(1);txt('#play','暂停');
 timer=setInterval(()=>{if(n<total){n++;draw()}if(n>=total)stop()},1300)
};
$('#rewrite').onclick=openEdit;$('#cancel').onclick=()=>{$('#input').hidden=true;txt('#warnings','')};
$('#commit').onclick=()=>commit($('#program').value);
$('#recover').onclick=()=>{$('#program').value=view==='free'?H.program(preset):chooseSource()};
$('#save').onclick=()=>save('字素意识机_'+snapshots().title+'.txt',source+'\n');
$('#trace').onclick=()=>{
 try{
  const data=H.recording(source);Yipin.decode(data);save('字素意识机_'+snapshots().title+'.yipin',data,'application/octet-stream');txt('#warnings','整段执行记录已标为演算。可在意频页打开。')
 }catch(e){error(e)}
};
$('#send').onclick=()=>{
 const id=A.programs.findIndex(k=>k.source===source);
 if(id>=0){location.href='../assembly/index.html#run/'+id;return}
 if(source.length>15000){txt('#warnings','长程序请用“存源行”保存，再到汇编室打开。');return}
 location.href='../assembly/index.html#source/'+encodeURIComponent(source)
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#credit').textContent);txt('#copy','已复制')}
 catch{const rng=document.createRange();rng.selectNodeContents($('#credit'));const q=window.getSelection();q.removeAllRanges();q.addRange(rng);txt('#copy','已选中，请复制')}
};
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const {jump,line,open,knob:k,value:v}=b.dataset;
 if(jump||line){seek(+(jump||line));if(line&&innerWidth<806)$('.bench').scrollIntoView({block:'start'});return}
 if(open)openEdit();
 if(!k)return;
 if(k==='border'){seek(+v);return}
 if(k==='times'){$('#times').value=v;changeNumber();return}
 const old=n;stop();
 if(k.startsWith('level'))settings.now=[...settings.now].map((w,i)=>i===+k.slice(-1)?v:w).join('');
 else settings[k]=k==='allow'?v==='true':k==='cap'?Number(v):v;
 controls();setSource(chooseSource(),k==='authority'?(view==='run'?21:16):k==='outside'?(view==='run'?15:10):k==='orbit'||k==='allow'||k==='cap'?999:old);
 $('[data-knob="'+k+'"][data-value="'+v+'"]')?.focus({preventScroll:true})
});
window.addEventListener('keydown',event=>{if(event.ctrlKey||event.altKey||event.metaKey||event.shiftKey||/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(event.target.tagName))return;
 if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();seek(n+(event.key==='ArrowLeft'?-1:1))}
});
/** Direct transfer is a separate device path. Widening it must never alter fetch. */
let sysWidth=4,memWidth=6,regData='';
const rlabel=['零','一','二','三','四','五','六','七','八'];
function registerText(s){
 if(!s)throw Error('请给转存器一项材料。');
 if(/^U\+/i.test(s)){
  const list=s.trim().split(/[，,]\s*/);
  if(list.some(v=>!/^U\+[0-9A-F]{4,6}$/i.test(v)))throw Error('码位写成 U+ 与四至六位十六进制数，逐项用逗号隔开。');
  return list.map(k=>{
   const n=parseInt(k.slice(2),16);
   if(n>0x10ffff||n>=0xd800&&n<=0xdfff)throw Error(k+' 不在 Unicode 标量范围内。');
   return String.fromCodePoint(n)
  }).join('')
 }
 return s
}
function registerView(){
 const field=$('#reg-source'),s=field.value;
 field.style.height='auto';field.style.height=Math.ceil(field.scrollHeight+3)+'px';
 const out=$('#register-view');
 all('[data-rval]').forEach(v=>v.setAttribute('aria-pressed',v.dataset.rval===s));
 all('[data-sys]').forEach(v=>v.setAttribute('aria-pressed',+v.dataset.sys===sysWidth));
 all('[data-mem]').forEach(v=>v.setAttribute('aria-pressed',+v.dataset.mem===memWidth));
 const digits=v=>A.extend(v,sysWidth);
 regData='';$('#to-body').disabled=true;
 try{
  const text=registerText(s),arr=Array.from(text);
  if(arr.length>40)throw Error('本页并列至多 40 个标量。较长正文可到凝实汇编室试写。');
  const body=A.inspectBody(text);
  const packet=body.head.map(digits).join(' ');
  const limited=arr.some(t=>t.codePointAt(0).toString(16).length>memWidth);
  let cells='';
  for(const c of arr){
    const cp=c.codePointAt(0);
    const z=cp.toString(16).length<=memWidth?A.transferRegister(c,memWidth,sysWidth):null;
    const visual=/[\p{C}\p{Z}\p{M}]/u.test(c)||(cp>0xffff&&![0x20000,0x20bb7].includes(cp))?'':esc(c);
    const glyph=visual||(/[\p{M}]/u.test(c)?'◌'+esc(c):'');
    cells+='<div class="direct"><code>'+A.transferSymbol(c).map(digits).join(' ')+'</code><div class="oneCp">'+(glyph?'<b>'+glyph+'</b>':'')+'<small>U+'+fmt(cp)+'</small></div><code'+(z?'':' class="high"')+'>'+(z?z.stored[0]:'超出字宽')+'</code></div>'
  }
  const name=rlabel[sysWidth]+'位字素意识机';
  const ranges=['','','','','FFFF','FFFFF','FFFFFF','','FFFFFFFF'];
  const code=limited?'本次未写入':arr.length+' 格';
  const lead=limited?'码位超出 '+ranges[memWidth]+'。整包拒收，原值不截断。':'每个标量直存一格。'+(memWidth<6?'此例放得下，更高平面仍须扩位。':'当前字宽可逐格保存全部 Unicode 标量。');
  out.innerHTML='<div class="wire-header"><span>'+name+'<b>正文占 '+body.size+' 字</b></span><span>码位</span><span>'+rlabel[memWidth]+'位转存器<b>'+code+'</b></span></div><div class="reg-rows">'+cells+'</div>'+
  '<p class="reg-note"><span>取字前缀 <samp>'+packet+'</samp></span> '+esc(lead)+' </p>'+
  '<div class="direct-foot"><span><b>态</b><samp>'+digits(0x0101)+'</samp></span><span><b>字</b><samp>'+digits(0xff0f)+'</samp></span><span><b>刻</b><samp>'+digits(0xffff)+'</samp></span></div>';
  if(!limited){regData=text;$('#to-body').disabled=false}
 }catch(ex){out.innerHTML='<p class="reg-note high">'+esc(ex.message)+'</p>'}
}
function registerPanel(){
 const v=$('#reg-source');
 let lastWidth=0,reflow=0;
  new ResizeObserver(()=>{
    if(!reflow&&lastWidth!==v.clientWidth)reflow=requestAnimationFrame(()=>{
      reflow=0;if(lastWidth!==v.clientWidth){lastWidth=v.clientWidth;registerView()}
    })
  }).observe(v);
 v.addEventListener('input',ev=>{if(!ev.isComposing)registerView()});v.addEventListener('compositionend',registerView);
 for(const b of all('[data-rval],[data-mem],[data-sys]'))b.addEventListener('click',()=>{
   const {rval,mem,sys}=b.dataset;
   if(rval)v.value=rval;
   if(mem)memWidth=+mem;
   if(sys)sysWidth=+sys;
   registerView()
 });
 $('#to-body').onclick=()=>{
  if(!regData)return;
  stop();settings.body=regData;
  history.replaceState(null,'','#literal/3');route();$('.bench').scrollIntoView({block:'start'});
 };
 registerView()
}
registerPanel();
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);window.addEventListener('hashchange',route);route()
})();