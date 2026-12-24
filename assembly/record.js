/* The two displays share the machine's own observations. No display value
   is read as a decision and no missing measurement is painted as zero. */
((root)=>{
 'use strict';
 const labels={凝:'取定',化:'改换要求',觉:'反观自身',绝:'撤去旧准',停:'运动暂歇',蓄:'保有准备',收:'向内回撤',寂:'未再自起'};
 const ink='#f3fff6',green='#83fbb1',red='#ff998d',line='#2c4237',muted='#a2beb0';
 const val=n=>n==null?'?':String(n);
 const label=(x,y,s,color=ink,size=18,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${s}</text>`;
 const seg=(x,y,u,v,color=line,width=1,dash='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${color}" fill="none" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const no=n=>n==null?'待查':n===0?'撤去':n;
 function select(d,op){
  const opt=n=>n===null?'待查':({0:'未取',1:'甲',2:'乙',3:'甲、乙'}[n]??('#'+n.toString(16).toUpperCase()));
  const demand=n=>({1:'省时',2:'省力'}[n]??no(n)),rule=n=>!n?no(n):'第 '+n+' 条';
  let s=label(158,32,'原先',muted,17)+label(354,32,'现在',muted,17);
  ['凝','化','绝'].forEach((c,i)=>{
    const y=75+i*62,h=op===c,ink0=h?green:ink;
    const tag=['方案','要求','标尺'][i],f=[opt,demand,rule][i];
    if(h)s+=`<rect x="8" y="${y-31}" width="428" height="49" rx="5" fill="#122a1f"/>`;
    s+=label(27,y,tag,muted,18,'start')+label(158,y,f(d[i*2]),ink,20)
     +seg(222,y-6,286,y-6,h?green:line,2)+seg(278,y-12,286,y-6,h?green:line,2)
     +label(354,y,f(d[i*2+1]),ink0,20);
  });
  return s
 }
 function curve(d,op){
  const xs=[40,130,220,220,310,400],top=Math.max(6,...d.slice(0,6).filter(v=>v!=null)),
    pos=n=>Math.round(157-94*n/top);
  let s=label(116,26,'前窗',muted,17)+label(323,26,'本窗',green,17)+seg(220,34,220,165,line,1.7,'4 4');
  for(let i=0;i<=3;i++)s+=seg(20,157-31*i,420,157-31*i,line);
  for(let i of [1,2,4,5])if(d[i-1]!=null&&d[i]!=null)s+=seg(xs[i-1],pos(d[i-1]),xs[i],pos(d[i]),i<3?muted:green,3.6);
  for(let i=0;i<6;i++){
   const x=xs[i],v=d[i];if(i===2&&v===d[3])continue;
   if(v==null){s+=label(x,112,'?',red,24);continue}
   const y=pos(v),color=i<3?ink:green;
   s+=`<circle cx="${x}" cy="${y}" r="5.5" fill="${color}" stroke="#05100a" stroke-width="2"/>`;
   s+=label(x,y-14,v,color,18);
  }
  s+=label(22,203,'准备量',op==='蓄'?green:muted,17,'start')+label(148,203,val(d[6])+' → '+val(d[7]),ink,19)+
     label(219,203,'自发重启',op==='寂'?green:muted,17,'start')+label(362,203,val(d[8])+' → '+val(d[9]),d[9]===null?red:ink,19);
  return s
 }
 function draw(e){
   if(!e||!e.record||![6,10].includes(e.record.length))return '';
   const d=e.record,judge=d.length===6;
   const desc=judge?'方案、要求和比较尺度的变化':'两窗内推杆的位置、准备量及自发重启次数';
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 226" role="img" aria-label="${desc}">${judge?select(d,e.op):curve(d,e.op)}</svg>`
 }
 function why(e){
  if(e.source==='缺记录')return '要先读回同名的完整记录。缺失、已经改写或两窗交界不合时，不代填答案。';
  if(!e.record)return '';
  const sentences={
   凝:['原先须有多种取法，后来还要从中取定一项。','原先有几种可选，后来只取其中一种。'],
   化:['要求没有被另一项新要求接替。','原先的要求已经换成另一项。'],
   绝:['还没有证据表明原有尺度已经退场。','原先用来定高下的尺度已经撤去。'],
   停:['这两窗没有构成一次由动到停。','前窗位置有变，本窗的几个读数相同。杆在所取精度下已经停住。'],
   蓄:['没有同时读到先前的准备和此刻尚存的储备。','原来已经蓄力，到本窗仍有可利用的力。'],
   收:['外送之后还未见到有序的回撤。','先向外送，随后沿原方向退回。'],
   寂:['前窗曾自起、本窗未再起这两个条件没有同时满足。','前窗有过自行重启。本窗没有再起。这个判断只管本窗。']
  };
  return e.result==null?'缺少会改变本项判定的记录，先留问号。其余问题仍可分开复算。':sentences[e.op][e.result]
 }
 root.RecordView={draw,why,labels}
})(globalThis);
