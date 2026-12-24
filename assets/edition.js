/* The navigation layer is derived from the same identifiers as the print edition. */
'use strict';
((L)=>{
 const {B,$,$$,h,url,icon,inline,pdf,copy,onceReady,on,glyph}=L;
 const asmb='assembly/index.html',atlas='atlas/index.html',models='models/index.html',machine='machine/index.html';
 const at=(n,m)=>[atlas+'#'+n,m], study=(n,m)=>['#study/'+n,m], sim=(n,m)=>[models+'#'+n,m],
   prog=(k,label)=>[asmb+'#run/'+CharAssembly.programs.findIndex(t=>t.name===k),label],stage=(n,m)=>study('stage?view='+n,m);
 const auxiliary={
  frontpreface:['#nights/bed','布普雷两夜'],ch00:['#nights/cube','立方体观察'],ch01:study('matching','比较时刻'),
  ch02:sim('state','试算一次生成'),ch03:prog('对照','查看读写次序'),ch04:at('space','查四位地址'),
  ch05:sim('quotient','寻找区分序列'),ch06:at('circuit','三线试算'),ch07:sim('period','改变返回条件'),
  ch08:['#read/apA','同一与反例'],ch09:['#clock','四格时钟'],ch10:sim('compare','对比模型'),
  ch11:study('mirror','镜像与封识'),ch12:sim('control','改写控制'),ch13:sim('audit','认领与许可'),
  ch14:study('stage','排练厅'),ch15:['#four','四字实验'],ch16:[machine+'#run/15','运行意识机'],
  ch17:sim('miao','指向图外'),apG:study('gates','逐项试算'),apH:at('terms','术语互查'),
  apD:study('languages','三语终止'),apF:study('matching','转折配对'),apB:['#units','全字表'],
  apC:['#clock','逐格读写'],architecture:at('spread','放大架构图'),tracekey:[machine+'#run/8','跟踪三次读数'],archkey:[machine+'#run/15','改写一个字'],
  attribution:['#read/ch16','回读第 16 章']
 };
 const stageDoor=stage('door','对照接触与分量');
 const illustrations={
  ch00f1:['#nights/cube','试着翻转前后'],ch00f2:['#nights/cube','遮住一角再看'],ch00f3:['#nights/cube','比较两行记录'],
  ch02f1:sim('processor','查看软件与硬件怎样联接'),ch02f2:sim('state','关闭首次写入'),ch03f1:prog('贯通','看一项记录怎样改变读出'),ch04f1:sim('volume','固定半径或固定响应'),
  ch04f2:study('stream','回看结果流'),ch04f4:[asmb+'#map','在凝实图上查令'],ch04f5:at('dream','切换一个运行域'),ch04f6:prog('层次','进出一层'),
  ch04f7:[asmb+'#alphabet/FF01','查看控制字的两问'],ch05f1:sim('quotient','选两个起点'),ch05f3:at('dream','追踪一次醒转'),
  ch05f6:prog('退域','查看退域时留下哪些值'),ch05f7:prog('再查','追溯判据的来路'),
  ch05f8:study('projection','比较“你别等我”的不同停顿'),ch05f9:study('projection','加上一项记录'),ch05f10:study('projection','改变时间精度'),
  ch06f1:study('gates?view=algebra','演算二元矩阵'),ch06f2:study('gates?view=program','核对八种起点'),ch06f3:sim('read','两次读出'),
  ch06f4:at('circuit/0A01','复相位与逐列核对'),ch06f5:sim('lamp','从电离室到灯号'),ch06f6:sim('lamp','对照设备和读出模型'),
  ch06f7:sim('lamp','试改读数'),ch06f8:prog('浓度','对读两列输入'),ch06f9:sim('lamp','只改包长'),ch06f10:['#nights/bed','同一盏灯的三种所见'],
  ch06f11:sim('eraser','换一种分组'),ch06f12:sim('coupling','激发与返回'),
  ch07f1:at('size','改变写入量'),ch07f3:sim('period','试改适应量上限'),ch07f5:at('cycle','展开一轮字模'),
  ch09f3:prog('终止','终止的是哪一项'),ch10f1:sim('compare','把信号接在不同位置'),ch10f2:study('matching','复算转折配对'),
  ch10f3:sim('lamp','重新选择采样间隔'),ch10f4:sim('processor','沿两条回路运行'),
  ch11f1:study('mirror','封识与独立核对'),ch11f2:sim('processor','试改一路联系'),ch11f3:study('mirror?case=design','查看改动止于何处'),
  ch12f1:sim('control','由预期倒排改动'),ch12f2:sim('control','预读一个位置'),ch12f3:study('generate?view=voice','交换试改次序'),ch12f4:study('generate','另加一个支点'),
  ch13f1:sim('audit','五次选择与一次许可'),ch14f4:['#arc','沿两条弧对读'],ch14f5:['#arc','改变离散配对'],
  ch14f6:stage('pose','对照两种支点'),ch14f7:stageDoor,ch14f8:stageDoor,ch14f9:stage('moon','第 28 位前后'),ch14f10:stage('moon','查看动作接续'),
  ch14f11:stage('door&task=eye','对读手留眼走'),ch14f12:stage('month','比较两处换阶'),ch14f13:['wuyunli/index.html','翻阅舞韵历八月'],
  ch14f14:stage('people&scope=all','沿年份重读四人谈话'),
  ch15f1:['#four?domain=dream','梦域试配'],ch15f2:at('dream','分开切换和判断'),ch15f4:prog('再查','复核为什么可以继续'),ch15f5:study('projection','保持字句，换一个停顿'),
  ch15f6:['#clock','观察余势'],ch15f9:['#measure','比较字数与读时'],ch15f10:study('languages','核对三种终止'),ch16f1:at('spread','查看两张架构图'),
  ch16f2:prog('水滴','给水滴另换外景'),ch16f3:[machine+'#back/10','顺一次退域'],ch16f4:['yipin/index.html','检查每一路的计时误差'],
  ch16f5:at('cycle/virtual','嵌入一次虚拟体验'),ch17f1:sim('miao','沿指出的方向再看'),ch17f4:sim('miao','指针与所指'),
   ch01f1:study('matching','逐一比较发生和报告'),ch01f3:study('matching','把两次报告对到同一时钟'),
   ch03f2:sim('state','保留或撤掉第一笔'),ch04f8:prog('分路','比较两处同形的身'),ch04f9:prog('发起','只改一位，比较两次指颤'),
   ch06f13:sim('phase','比较反馈和事后分组'),ch07f4:sim('period','比较返回条件'),ch08f2:study('matching','移动两项读数试配'),
   ch09f1:study('stream','逐项查看结果怎样留下'),ch09f4:sim('wake','错过一次登记会怎样'),
   ch10f5:sim('sleep','查看原记录的分期'),ch10f6:sim('sleep','对照两段眼电'),ch10f7:sim('dream','送入一段外来记录'),
   ch11f4:sim('clinical','让一侧晚收到指令'),ch11f5:sim('clinical','辨别跟随移动和位置偏差'),
   ch12f5:sim('control','交换两次修改的先后'),ch13f2:sim('audit','比较发出和准许'),
   ch14f3:stage('cues','看同一动作怎样再取'),ch15f3:at('dream','核对梦域中字的去处'),ch15f11:study('languages','比较三种说法'),
   ch16f6:sim('phase','逐路交换校正时机'),ch16f7:sim('chip','从程序下行到器件'),
   ch17f2:sim('miao','检查所指的时间范围'),ch17f3:sim('miao','改变接入的材料'),
  apFf1:['#arc','沿弧核对'],postscriptf1:['#cross','两书互读']
 };
 function figure(id){
   const target=illustrations[id];
   return target?`<a class="textlink plate-jump" href="${h(target[0])}">${h(target[1])} ${icon('right',15)}</a>`:''
 }
 function glyphLinks(t,d){
   const where=(href,label)=>`<a class="btn" href="${h(href)}">${h(label)}</a>`;
   const rows=(L.operationTable?.records||[]).filter(a=>a[4][1]===t||a[4][9]===t);
   const term=L.links.get('apH').u.body.find(a=>a[0]==='term'&&a[3]===t);
   let out=term?where('#read/'+term[2],'查术语'):'';
   for(const row of rows){
     const code=row[4][0];
     out+=where('#read/'+row[2],'回读 '+code)+where(url('study/gates',{r:code}),'试算 '+code)
   }
   if(t==='×')out+=where(atlas+'#space/FFFE','查来码 FFFE')+where('#read/ch15s18','读三语终止');
   if(t==='妙'||t==='??')out+=where(models+'#miao','沿指针读');
   if(t==='∅')out+=where('#read/apC','查退出记号');
   if(d)out+=where(url('units',{q:t}),'字表位置');
   if([...t].length===1)out+=where(url('study/gates',{view:'literal',char:t}),'六位转存');
   if(/^\p{Script=Han}{1,4}$/u.test(t))out+=where(url('four',{include:t}),'带入四字实验');
   return out
 }
 function printGlyph(word,i){
   let label=[...word].map(c=>c.codePointAt(0).toString(16).padStart(4,'0')).join(' '),g=word;
   if(word==='P+8000'){label='P8000';g='0'}
   else if(/^[TQD]\+/.test(word)){
    const n=word.slice(2);g=String.fromCodePoint(parseInt(word.startsWith('T')?n.slice(-2):n,16));label=word[0]+n
   }
   const can=!!i?false:CharAssembly.rows.find(t=>t.label===g);
   const tint=can?can.id==='0101'?'probe':can.id==='FFFF'||can.group==='控制字'?'write':'':'';
   return `<span class="cp-char ${tint}"><ruby>${glyph(g,!!can)}<rt>${h(label.toUpperCase())}</rt></ruby></span>`
 }
 function listing(a,before){
  const [,,id,name,data,interval]=a, at=CharAssembly.programs.findIndex(v=>v.name===name);
  if(at<0)throw Error('missing program '+name);
  const list=data.map(v=>{
   const ctrl=v.row[0].startsWith(':');
   const op=ctrl?`<span class="cp-mode">${h(v.row[0].slice(1))}</span>`:v.row.map(printGlyph).join('');
   const show=z=>z.map(u=>`<code>${h(u)}</code>`).join('');
   const address=ctrl?'':v.code[0];
   const where=address&&B.at['op'+address]?'#read/op'+address:atlas+'#space/'+v.code[0];
   const addon=v.tail.length?`<div class="cp-tail"><i>附料</i>${show(v.tail)}</div>`:'';
   return `<div class="cp-run"><span class="cp-offset">${v.at}</span><span class="cp-words"><a title="查首字 ${v.code[0]}" href="${where}"><code>${v.code[0]}</code></a>${show(v.code.slice(1))}</span><span class="cp-letters">${op}</span>${addon}</div>`
  }).join('');
  const n=Number(interval.split(/[,\-]/)[0]);
  return `<figure class="paper-program"${before}><figcaption><span>凝实汇编　<i>·</i>　${h(name)}</span><a href="${asmb}#run/${at}/${n}">运行到此行 ${icon('right',14)}</a></figcaption><div class="cp-bar"><span>字址</span><span>机字　/　四位</span><span>字面　/　上标码位</span></div>${list}</figure>`
 }
 function block(a,before){
  const [kind,x,id,no,rows,heads]=a;
  if(kind==='term'){
    return `<section class="gloss-term"${before}><h4><a href="#read/${id}">${h(no)}</a><a class="gloss-ref" href="#read/${heads[1]}">${h(heads[0])} ${icon('right',13)}</a></h4><div>${inline(rows)}</div>${a[6].length?`<nav aria-label="参见">${a[6].map(([link,k])=>`<a href="#read/${k}">${h(link)}</a>`).join('')} </nav>`:''}</section>`
  }
  if(kind==='demo'){
   if(no==='dance')return `<aside class="calendar-invite"${before}>
    <a class="program-read" href="${h(rows)}"><span>翻阅全编 ${icon('right',18)}</span><div><strong>${inline(heads,false,false)}</strong><p>${inline(a[6],false,false)}</p></div></a>
    <nav class="peer-links" aria-label="对读足月两处换阶">${[[36,'从着地到提踵'],[72,'从绷脚到分趾']].map(([n,title])=>`<a href="${h(rows)}#foot/${n}~foot/${n+1}"><span>足月 · 第 ${n}、${n+1} 式</span><b>${title} ${icon('right',15)}</b></a>`).join('')}</nav></aside>`;

   return `<a class="program-read"${before} href="${h(rows)}"><span>${no==='dance'?'配套阅读':'交互演算'} ${icon('right',18)}</span><div><strong>${inline(heads,false,false)}</strong><p>${inline(a[6],false,false)}</p></div></a>`
  }
  if(kind==='asm')return listing(a,before);
  if(kind==='code'){
    const href=rows==='traces.py'?'#nights/cube':rows==='drop.qasm'?models+'#coupling':no==='OpenQASM 3'?'#study/gates?view=program':'';
    return `<div class="intro-code e-code"${before}><div><span>${h(no)}　<i>${h(rows)}</i></span><button data-copy="${h(x)}" title="复制这一段代码">${icon('clip',14)} 复制</button></div><pre tabindex="0"><code>${h(x)}</code></pre>${href?`<a href="${href}">查看演算 ${icon('right',14)}</a>`:''}</div>`
  }
  if(kind==='arch'){
    return `<figure class="reading-map"${before}><a href="atlas/index.html#spread/${no}"><img loading="lazy" alt="${h(x)}" width="1240" height="1920" src="atlas/${no}.svg"><figcaption>${h(x)} <span>放大架构图 ${icon('right',15)}</span></figcaption></a></figure>`
  }
  if(kind==='keyrows'){
   return `<div class="fold-in"${before}><div class="table-view scroller" tabindex="0"><table class="tab-data"><thead><tr><th>字址</th><th>取出的首字</th><th>所做的事</th><th>写入或读回</th><th>执行方</th></tr></thead><tbody>${rows.map(([addr,op,g,action,v,sys])=>`<tr><th scope="row"><code>${addr}</code></th><td><code>${op}</code></td><td>${glyph(g)} ${action}</td><td>${v}</td><td>${sys}</td></tr>`).join('')}</tbody></table></div></div>`
  }
  if(kind==='keytable'){
   return `<div class="compare-edit"${before}>${['原来的五次读写','在 `000A` 起的一行改记为“桌响”','只在 `005F` 起的一行改问是不是“桌响”'].map((label,i)=>`<a href="atlas/index.html#one/${i}"><div>${inline(label)}</div><span>${[...rows[i]].map(k=>`<b>${k}</b>`).join('')}${icon('right',14)}</span></a>`).join('')}</div>`
  }
  return ''
 }
 function listen(body,u){
  if(!['ch14','ch15'].includes(u.id))return;
  const cues=$$('.scene-text',body);
  const scenes=B.sceneDetails.filter(r=>'ch'+r.章===u.id);
  cues.forEach((el,i)=>{
    const row=scenes[i];
    if(!row)return;
    const title=row.在场.split('、').map(n=>n+' '+row[n.slice(1)+'年龄']+' 岁').join('　');
    const summary=document.createElement('a');
    summary.className='scene-link';summary.href=url('study/stage',{view:'people',scope:row.章,scene:String(i+1)});
    summary.title='对照本场年份与人物　'+title;
    summary.innerHTML='第 '+(i+1)+' 场 '+icon('right',12);
    el.after(summary)
  })
 }
 L.edition={figure,block,listen,glyphLinks,tool:k=>auxiliary[k],map:illustrations};
})(Lab);
