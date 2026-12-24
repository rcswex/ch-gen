'use strict';
(function(){
 const $=s=>document.querySelector(s);
 const registry=[
 ['state','一次写入','第一轮少写一笔','2.6','只在第一轮送入正向证据。把第一次写入关掉，比较取定、记忆和外送的报告最早在哪里分开。'],
 ['volume','点与体积','一个点怎样显出体积','4.1','用相同的点源，改变响应宽度或读出阈值。测得的范围能否单独告诉你，源本身有多大？'],
 ['quotient','最短试探','要问几次才能分开','5.2','这里有十七个可以到达的起点。挑两个，只看每次的答数。先自己试，再请程序找出最短的问法。'],
 ['read','测量与余态','首答相同，余态相同吗','6.5','一条线路只测所问，另一条量出两格再算答案。第一次的统计相同。把原来的两格交还，还能回到制备前的状态吗？'],
 ['lamp','报警器','从核衰变到红灯','6.7','绿路每个采样间隔读一次。红路每次只返回一个控制字。让两个同样的【警】管辖大小不同的信息块，再换一种采样间隔。'],
 ['eraser','量子擦除','合计里消失的条纹','6.8','先只看总数，再按标记分开。互换其中一处的组标，合计仍然相同。交给【警】的资料还够不够？'],
 ["coupling","受控激发","能量相同，原来的两格呢","6.9","让同一个字控制一条可开可断的线路。目标得到的能量相同，前两格还能一同回到最初的状态吗？"],
 ["phase","相位反馈","读出标记，还来得及改吗","6.10","两条路径共用一枚标记。比较四种接法，试把事后分组的计算改在合路以前做。"],
 ['period','自转与周期','少一格，还会回来吗','7.3','给一次正向输入，随后撤去。改变适应量的上限，看同一个生成器会一直走下去，还是留在一个不动点。'],
 ["wake","梦中梦","哪一次才算醒来","9.7","梦见自己醒了，出一层梦，接回主系统。这三件事可以发生在不同的时候。试把出口的接收时刻拨迟两格。"],
 ['compare','三种预言','怎样把三种预言分开','10.2','只许在九轮中的几处改变输入。给它们相同的机会，找出能使最相近的两套预言也分开的问法。'],
 ['processor','传识与封识','听见以后，能留下来吗','10.9','同一声“出去”，三种改动都能让人留下。能否复述、后来能否自己决定出门，须换两个问题才看得出。'],
 ["sleep","睡眠周期","这半分钟，醒着吗","10.10","把一夜的分期放到同一条时间线上。找到入睡后 180 分 30 秒的那一小格，再去看同一夜的眼电。"],
 ["dream","造梦与录梦","窗外先有一棵树","10.12","有人敲窗。推开窗子，或隔着玻璃回叩。把前两项交给另一部机器，看看哪一项还留在它手里。"],
 ['clinical','双手与定位','什么时候该松手','11.8','一只手扣上衣扣，另一只手跟着解开。若解开正好可以放出夹住的衣料，你能从动作本身判断哪一次应当停下吗？'],
 ['control','生成次序','一句口信，先改哪里','12.4','“你别等我。”要让听者既听见先走的意思，又听出说话者的不舍。任选一个位置开始，看看改动先后如何限制结果。'],
 ["audit","认领与许可","一次点头准许了什么","13.6","一只键上画着耳机，另一只键才接通耳机。看一个人按了几回键，能分清他是凭图形选，还是凭刚才听到的声音选吗？"],
 ["chip","底层架构","一条指令怎样落到器件上","16.9","交换三个位的位置，数一数多走几道门。从一次条件操作，往下看到机旁的选择与低温器件的限制。"],
 ['miao','妙与所指','四块布，六种比较','17.1','一份记录能留下哪些区别？把气味和触感分别传给另一人。两块布明明可分，接到的材料却可能一模一样。']
 ];
 const narrow=matchMedia('(max-width:900px)');
 const chapter=id=>{const [i,j]=id.split('.');return 'ch'+i.padStart(2,'0')+'s'+j};
 const link=k=>'../index.html#read/'+chapter(k);
 const number=x=>String(x+1).padStart(2,'0');
 $('#drawer').open=!narrow.matches;
 narrow.addEventListener('change',()=>{$('#drawer').open=!narrow.matches});
 $('#contents').innerHTML=registry.map(([key,label],i)=>'<a href="#'+key+'" data-key="'+key+'"><span>'+number(i)+'</span>'+label+'</a>').join('');
 let cleanup=null;
 function paint(reset=false){
  if(typeof cleanup==='function')cleanup();cleanup=null;
  const [key,...rest]=location.hash.slice(1).split('/'),param=rest.join('/');
  let i=registry.findIndex(v=>v[0]===key);
  if(i<0)i=0;
  const [route,short,head,section,note]=registry[i],total=registry.length;
  document.title=head+' · 意识生成器';
  for(const a of $('#contents').children){
    if(a.dataset.key===route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  $('#indicator').textContent=number(i)+' / '+total;
  $('#where').href=link(section);
  $('#where').textContent='第 '+section+' 节　读正文 ↗';
  $('#title').textContent=head;
  $('#about').textContent=note;
  for(let [selector,at]of [['#back',(i+total-1)%total],['#next',(i+1)%total]]){
   const [name,,label]=registry[at];$(selector).href='#'+name;
   $(selector).textContent=selector==='#back'?'← '+label:label+' →';
  }
  if(narrow.matches)$('#drawer').open=false;
  const host=$('#model');
  host.classList.toggle("measures",["coupling","phase","wake","sleep","dream","clinical","audit","chip"].includes(route));host.replaceChildren();
  cleanup=LabPanels[route](host,reset?'':param||'');
  window.scrollTo({top:0,behavior:'instant'});
  document.documentElement.dataset.ready=route;
 }
 $('#restart').onclick=()=>{
   const k=location.hash.split('/')[0];history.replaceState(null,'',k||'#state');paint(true)
 };
 $('#contents').addEventListener('click',e=>{
  const t=e.target.closest('a');if(t&&t.hash===location.hash){if(narrow.matches)$('#drawer').open=false;window.scrollTo(0,0)}
 });
 window.addEventListener('hashchange',()=>paint());
 window.addEventListener('pagehide',()=>{if(typeof cleanup==='function')cleanup()});
 window.addEventListener('pageshow',e=>{if(e.persisted)paint()});
 paint()
})();
