/* 四字格离线演示。只生成和分析形式候选，不判定真实个体的意识。 */
(function expose(root, make) {
  'use strict';
  const api = make();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.GlyphEngine = api;
})(typeof window === 'object' ? window : null, function glyphEngine() {
  'use strict';
  const SLOT = 250, WIDTH = 4;
  const unique = a => [...new Set(a)];
  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const deepFreeze = o => {
    if (o && typeof o === 'object' && !Object.isFrozen(o)) {
      Object.values(o).forEach(deepFreeze);
      Object.freeze(o);
    }
    return o;
  };
  const key = (map, name) => Object.prototype.hasOwnProperty.call(map, name) ? map[name] : undefined;
  const han = text => typeof text === 'string' && /^[\p{Unified_Ideograph}]+$/u.test(text);
  const letters = s => Array.from(s);
  const size = s => letters(s).length;
  const framed = h => size(h)===1?'【'+h+'】':'“'+h+'”';
  const cleanSeed = s => ((typeof s === 'number' && Number.isFinite(s)) || typeof s === 'string') ? s : 2050;
  function random(seed) {
    let n = 2166136261;
    for (const ch of String(cleanSeed(seed))) n = Math.imul(n ^ ch.codePointAt(0), 16777619);
    n >>>= 0;
    return () => {
      n = (n + 0x6d2b79f5) >>> 0;
      let x = n;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x = (x + Math.imul(x ^ (x >>> 7), x | 61)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rng) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; --i) {
      const j = Math.floor((i + 1) * rng());
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const inventory = deepFreeze([
    ["勾","gōu","阴弧","勾",true],
    ["引","yǐn","阴弧","勾",false],
    ["牵","qiān","阴弧","勾",false],
    ["拉","lā","阴弧","勾",false],
    ["招","zhāo","阴弧","勾",false],
    ["诱","yòu","阴弧","勾",false],
    ["撩","liāo / liáo","阴弧","勾",false],
    ["逗","dòu","阴弧","勾",false],
    ["缠","chán","阴弧","勾",false],
    ["欲","yù","阴弧","勾",false],
    ["淫","yín","阴弧","勾",false],
    ["漂亮","piàoliang","阴弧","漂亮",true],
    ["显","xiǎn","阴弧","漂亮",false],
    ["开","kāi","阴弧","漂亮",false],
    ["绽","zhàn","阴弧","漂亮",false],
    ["花","huā","阴弧","漂亮",false],
    ["清","qīng","阴弧","漂亮",false],
    ["净","jìng","阴弧","漂亮",false],
    ["秀","xiù","阴弧","漂亮",false],
    ["雅","yǎ","阴弧","漂亮",false],
    ["娴","xián","阴弧","漂亮",false],
    ["媚","mèi","阴弧","漂亮",false],
    ["妖","yāo","阴弧","漂亮",false],
    ["熟","shú","阴弧","熟",true],
    ["成","chéng","阴弧","熟",false],
    ["醇","chún","阴弧","熟",false],
    ["厚","hòu","阴弧","熟",false],
    ["浓","nóng","阴弧","熟",false],
    ["余","yú","阴弧","熟",false],
    ["巧","qiǎo","阴弧","熟",false],
    ["准","zhǔn","阴弧","熟",false],
    ["滑","huá","阴弧","滑",true],
    ["活","huó","阴弧","滑",false],
    ["溜","liū","阴弧","滑",false],
    ["流","liú","阴弧","滑",false],
    ["淌","tǎng","阴弧","滑",false],
    ["泻","xiè","阴弧","滑",false],
    ["漫","màn","阴弧","滑",false],
    ["漾","yàng","阴弧","滑",false],
    ["潮","cháo","阴弧","滑",false],
    ["移","yí","阴弧","滑",false],
    ["转","zhuǎn","阴弧","滑",false],
    ["回","huí","阴弧","滑",false],
    ["曲","qū","阴弧","滑",false],
    ["屈","qū","阴弧","滑",false],
    ["折","zhé","阴弧","滑",false],
    ["绕","rào","阴弧","滑",false],
    ["旋","xuán","阴弧","滑",false],
    ["翻","fān","阴弧","滑",false],
    ["卷","juǎn","阴弧","滑",false],
    ["扭","niǔ","阴弧","滑",false],
    ["拧","nǐng","阴弧","滑",false],
    ["摆","bǎi","阴弧","滑",false],
    ["摇","yáo","阴弧","滑",false],
    ["颠","diān","阴弧","滑",false],
    ["滚","gǔn","阴弧","滑",false],
    ["拂","fú","阴弧","滑",false],
    ["曳","yè","阴弧","滑",false],
    ["浮","fú","阴弧","滑",false],
    ["飘","piāo","阴弧","滑",false],
    ["逸","yì","阴弧","滑",false],
    ["游","yóu","阴弧","滑",false],
    ["润","rùn","阴弧","润",true],
    ["燥","zào","阴弧","润",false],
    ["涩","sè","阴弧","润",false],
    ["泽","zé","阴弧","润",false],
    ["滋","zī","阴弧","润",false],
    ["浸","jìn","阴弧","润",false],
    ["温","wēn","阴弧","润",false],
    ["稀","xī","阴弧","润",false],
    ["稠","chóu","阴弧","润",false],
    ["顺","shùn","阴弧","顺",true],
    ["通","tōng","阴弧","顺",false],
    ["捋","lǚ","阴弧","顺",false],
    ["圆","yuán","阴弧","顺",false],
    ["随","suí","阴弧","顺",false],
    ["和","hé","阴弧","顺",false],
    ["合","hé","阴弧","顺",false],
    ["融","róng","阴弧","顺",false],
    ["依","yī","阴弧","顺",false],
    ["倚","yǐ","阴弧","顺",false],
    ["靠","kào","阴弧","顺",false],
    ["偎","wēi","阴弧","顺",false],
    ["近","jìn","阴弧","顺",false],
    ["贴","tiē","阴弧","顺",false],
    ["蹭","cèng","阴弧","顺",false],
    ["触","chù","阴弧","顺",false],
    ["摸","mō","阴弧","顺",false],
    ["迎","yíng","阴弧","顺",false],
    ["送","sòng","阴弧","顺",false],
    ["抱","bào","阴弧","顺",false],
    ["拥","yōng","阴弧","顺",false],
    ["提","tí","阴弧","顺",false],
    ["嫩","nèn","阴弧","嫩",true],
    ["轻","qīng","阴弧","嫩",false],
    ["甜","tián","阴弧","嫩",false],
    ["柔","róu","阴弧","柔",true],
    ["软","ruǎn","阴弧","柔",false],
    ["婉","wǎn","阴弧","柔",false],
    ["绵","mián","阴弧","柔",false],
    ["蓬","péng","阴弧","柔",false],
    ["糯","nuò","阴弧","柔",false],
    ["黏","nián","阴弧","柔",false],
    ["腻","nì","阴弧","柔",false],
    ["缓","huǎn","阴弧","柔",false],
    ["悠","yōu","阴弧","柔",false],
    ["微","wēi","阴弧","柔",false],
    ["细","xì","阴弧","柔",false],
    ["抚","fǔ","阴弧","柔",false],
    ["揉","róu","阴弧","柔",false],
    ["娇","jiāo","阴弧","娇",true],
    ["嗲","diǎ","阴弧","娇",false],
    ["俏","qiào","阴弧","娇",false],
    ["嗔","chēn","阴弧","娇",false],
    ["腆","tiǎn","阴弧","娇",false],
    ["怯","qiè","阴弧","娇",false],
    ["姣","xiáo","阴弧","姣",true],
    ["魅","mèi","阴弧","姣",false],
    ["艳","yàn","阴弧","姣",false],
    ["靓","liàng","阴弧","姣",false],
    ["骚","sāo","阴弧","骚",true],
    ["妩","wǔ","阴弧","骚",false],
    ["娆","ráo","阴弧","骚",false],
    ["挑","tiǎo","阴弧","骚",false],
    ["浪","làng","阴弧","骚",false],
    ["荡","dàng","阴弧","骚",false],
    ["爽","shuǎng","阴弧","爽",true],
    ["快","kuài","阴弧","爽",false],
    ["畅","chàng","阴弧","爽",false],
    ["舒","shū","阴弧","爽",false],
    ["放","fàng","阴弧","爽",false],
    ["释","shì","阴弧","爽",false],
    ["泄","xiè","阴弧","爽",false],
    ["溢","yì","阴弧","爽",false],
    ["解","jiě","阴弧","爽",false],
    ["脱","tuō","阴弧","爽",false],
    ["透","tòu","阴弧","爽",false],
    ["酷","kù","阴弧","爽",false],
    ["作","zuō","阴弧","作",true],
    ["呈","chéng","阴弧","作",false],
    ["夸","kuā","阴弧","作",false],
    ["饰","shì","阴弧","作",false],
    ["弄","nòng","阴弧","作",false],
    ["绷","bēng","阴弧","作",false],
    ["酥","sū","阴弧","酥",true],
    ["麻","má","阴弧","酥",false],
    ["弛","chí","阴弧","酥",false],
    ["松","sōng","阴弧","酥",false],
    ["散","sàn","阴弧","酥",false],
    ["抽","chōu","阴弧","酥",false],
    ["颤","chàn","阴弧","酥",false],
    ["抖","dǒu","阴弧","酥",false],
    ["喘","chuǎn","阴弧","酥",false],
    ["胀","zhàng","阴弧","酥",false],
    ["脆","cuì","阴弧","酥",false],
    ["爆","bào","阴弧","爆",true],
    ["崩","bēng","阴弧","爆",false],
    ["塌","tā","阴弧","爆",false],
    ["掉","diào","阴弧","掉",true],
    ["落","luò","阴弧","掉",false],
    ["跌","diē","阴弧","掉",false],
    ["垂","chuí","阴弧","掉",false],
    ["倒","dǎo","阴弧","掉",false],
    ["伏","fú","阴弧","掉",false],
    ["垮","kuǎ","阴弧","掉",false],
    ["溃","kuì","阴弧","掉",false],
    ["瘫","tān","阴弧","掉",false],
    ["蔫","niān","阴弧","掉",false],
    ["醉","zuì","阴弧","掉",false],
    ["陷","xiàn","阴弧","掉",false],
    ["退","tuì","阴弧","掉",false],
    ["避","bì","阴弧","掉",false],
    ["离","lí","阴弧","掉",false],
    ["绝","jué","阴弧","掉",false],
    ["闷","mēn","阳弧","闷",true],
    ["憋","biē","阳弧","闷",false],
    ["堵","dǔ","阳弧","闷",false],
    ["滞","zhì","阳弧","闷",false],
    ["含","hán","阳弧","闷",false],
    ["忍","rěn","阳弧","闷",false],
    ["敛","liǎn","阳弧","闷",false],
    ["掩","yǎn","阳弧","闷",false],
    ["藏","cáng","阳弧","闷",false],
    ["闭","bì","阳弧","闷",false],
    ["锁","suǒ","阳弧","闷",false],
    ["紧","jǐn","阳弧","闷",false],
    ["缩","suō","阳弧","闷",false],
    ["蜷","quán","阳弧","闷",false],
    ["默","mò","阳弧","闷",false],
    ["沉","chén","阳弧","沉",true],
    ["重","zhòng","阳弧","沉",false],
    ["坠","zhuì","阳弧","沉",false],
    ["拖","tuō","阳弧","沉",false],
    ["压","yā","阳弧","沉",false],
    ["镇","zhèn","阳弧","沉",false],
    ["稳","wěn","阳弧","沉",false],
    ["定","dìng","阳弧","沉",false],
    ["承","chéng","阳弧","沉",false],
    ["托","tuō","阳弧","沉",false],
    ["撑","chēng","阳弧","沉",false],
    ["立","lì","阳弧","沉",false],
    ["直","zhí","阳弧","沉",false],
    ["挺","tǐng","阳弧","沉",false],
    ["留","liú","阳弧","沉",false],
    ["深","shēn","阳弧","沉",false],
    ["潜","qián","阳弧","沉",false],
    ["眠","mián","阳弧","沉",false],
    ["顿","dùn","阳弧","沉",false],
    ["硬","yìng","阳弧","沉",false],
    ["坚","jiān","阳弧","沉",false],
    ["刚","gāng","阳弧","沉",false],
    ["韧","rèn","阳弧","沉",false],
    ["健","jiàn","阳弧","沉",false],
    ["僵","jiāng","阳弧","沉",false],
    ["峻","jùn","阳弧","沉",false],
    ["锋","fēng","阳弧","沉",false],
    ["锐","ruì","阳弧","沉",false],
    ["钝","dùn","阳弧","沉",false],
    ["猛","měng","阳弧","猛",true],
    ["劲","jìn","阳弧","猛",false],
    ["强","qiáng","阳弧","猛",false],
    ["悍","hàn","阳弧","猛",false],
    ["暴","bào","阳弧","猛",false],
    ["烈","liè","阳弧","猛",false],
    ["砸","zá","阳弧","猛",false],
    ["狂","kuáng","阳弧","猛",false],
    ["躁","zào","阳弧","猛",false],
    ["燃","rán","阳弧","猛",false],
    ["焚","fén","阳弧","猛",false],
    ["糙","cāo","阳弧","糙",true],
    ["粗","cū","阳弧","糙",false],
    ["磨","mó","阳弧","糙",false],
    ["拙","zhuō","阳弧","糙",false],
    ["野","yě","阳弧","糙",false],
    ["邪","xié","阳弧","邪",true],
    ["偏","piān","阳弧","邪",false],
    ["斜","xié","阳弧","邪",false],
    ["侧","cè","阳弧","邪",false],
    ["倾","qīng","阳弧","邪",false],
    ["诡","guǐ","阳弧","邪",false],
    ["痞","pǐ","阳弧","痞",true],
    ["横","héng / hèng","阳弧","痞",false],
    ["倔","juè","阳弧","痞",false],
    ["拗","niù","阳弧","痞",false],
    ["怼","duì","阳弧","痞",false],
    ["顶","dǐng","阳弧","痞",false],
    ["抗","kàng","阳弧","痞",false],
    ["寸","cùn","阳弧","寸",true],
    ["逼","bī","阳弧","寸",false],
    ["挤","jǐ","阳弧","寸",false],
    ["夹","jiā","阳弧","寸",false],
    ["箍","gū","阳弧","寸",false],
    ["绞","jiǎo","阳弧","寸",false],
    ["扣","kòu","阳弧","寸",false],
    ["凝","níng","阳弧","寸",false],
    ["聚","jù","阳弧","寸",false],
    ["冲","chōng","阳弧","冲",true],
    ["进","jìn","阳弧","冲",false],
    ["推","tuī","阳弧","冲",false],
    ["扑","pū","阳弧","冲",false],
    ["突","tū","阳弧","冲",false],
    ["弹","tán","阳弧","冲",false],
    ["闯","chuǎng","阳弧","冲",false],
    ["奔","bēn","阳弧","冲",false],
    ["驰","chí","阳弧","冲",false],
    ["飙","biāo","阳弧","冲",false],
    ["穿","chuān","阳弧","冲",false],
    ["刺","cì","阳弧","冲",false],
    ["劈","pī","阳弧","冲",false],
    ["抛","pāo","阳弧","冲",false],
    ["掷","zhì","阳弧","冲",false],
    ["甩","shuǎi","阳弧","冲",false],
    ["涌","yǒng","阳弧","冲",false],
    ["腾","téng","阳弧","冲",false],
    ["跃","yuè","阳弧","冲",false],
    ["越","yuè","阳弧","冲",false],
    ["扬","yáng","阳弧","冲",false],
    ["展","zhǎn","阳弧","冲",false],
    ["张","zhāng","阳弧","冲",false],
    ["敞","chǎng","阳弧","冲",false],
    ["阔","kuò","阳弧","冲",false],
    ["拓","tuò","阳弧","冲",false],
    ["纵","zòng","阳弧","冲",false],
    ["探","tàn","阳弧","冲",false],
    ["抓","zhuā","阳弧","冲",false],
    ["拎","līn","阳弧","冲",false],
    ["拐","guǎi","阳弧","冲",false],
    ["闪","shǎn","阳弧","冲",false],
    ["翔","xiáng","阳弧","冲",false],
    ["炸","zhà","阳弧","炸",true],
    ["迸","bèng","阳弧","炸",false],
    ["喷","pēn","阳弧","炸",false],
    ["轰","hōng","阳弧","炸",false],
    ["震","zhèn","阳弧","炸",false],
    ["喊","hǎn","阳弧","炸",false],
    ["撞","zhuàng","阳弧","炸",false],
    ["破","pò","阳弧","炸",false],
    ["裂","liè","阳弧","炸",false],
    ["撕","sī","阳弧","炸",false],
    ["碎","suì","阳弧","炸",false],
    ["虚","xū","原域","象原域",false],
    ["实","shí","原域","象原域",false],
    ["明","míng","原域","象原域",false],
    ["暗","àn","原域","象原域",false],
    ["隐","yǐn","原域","象原域",false],
    ["影","yǐng","原域","象原域",false],
    ["幽","yōu","原域","象原域",false],
    ["恍","huǎng","原域","象原域",false],
    ["迷","mí","原域","象原域",false],
    ["梦","mèng","原域","象原域",false],
    ["醒","xǐng","原域","象原域",false],
    ["澄","chéng","原域","象原域",false],
    ["淡","dàn","原域","象原域",false],
    ["盈","yíng","原域","象原域",false],
    ["曦","xī","原域","象原域",false],
    ["耀","yào","原域","象原域",false],
    ["虹","hóng","原域","象原域",false],
    ["冷","lěng","原域","象原域",false],
    ["凉","liáng","原域","象原域",false],
    ["远","yuǎn","原域","象原域",false],
    ["悬","xuán","原域","象原域",false],
    ["美","měi","原域","象原域",false],
    ["齐","qí","原域","象原域",false],
    ["化","huà","原域","象原域",false],
    ["喜","xǐ","原域","情志原域",false],
    ["怒","nù","原域","情志原域",false],
    ["哀","āi","原域","情志原域",false],
    ["乐","lè","原域","情志原域",false],
    ["悲","bēi","原域","情志原域",false],
    ["恐","kǒng","原域","情志原域",false],
    ["惊","jīng","原域","情志原域",false],
    ["悦","yuè","原域","情志原域",false],
    ["欢","huān","原域","情志原域",false],
    ["兴","xìng","原域","情志原域",false],
    ["奋","fèn","原域","情志原域",false],
    ["安","ān","原域","情志原域",false],
    ["宁","níng","原域","情志原域",false],
    ["恬","tián","原域","情志原域",false],
    ["慰","wèi","原域","情志原域",false],
    ["爱","ài","原域","情志原域",false],
    ["亲","qīn","原域","情志原域",false],
    ["恋","liàn","原域","情志原域",false],
    ["痴","chī","原域","情志原域",false],
    ["念","niàn","原域","情志原域",false],
    ["思","sī","原域","情志原域",false],
    ["惜","xī","原域","情志原域",false],
    ["盼","pàn","原域","情志原域",false],
    ["望","wàng","原域","情志原域",false],
    ["信","xìn","原域","情志原域",false],
    ["慕","mù","原域","情志原域",false],
    ["羡","xiàn","原域","情志原域",false],
    ["敬","jìng","原域","情志原域",false],
    ["怜","lián","原域","情志原域",false],
    ["慈","cí","原域","情志原域",false],
    ["骄","jiāo","原域","情志原域",false],
    ["恨","hèn","原域","情志原域",false],
    ["烦","fán","原域","情志原域",false],
    ["厌","yàn","原域","情志原域",false],
    ["嫌","xián","原域","情志原域",false],
    ["妒","dù","原域","情志原域",false],
    ["惶","huáng","原域","情志原域",false],
    ["急","jí","原域","情志原域",false],
    ["忧","yōu","原域","情志原域",false],
    ["愁","chóu","原域","情志原域",false],
    ["痛","tòng","原域","情志原域",false],
    ["怅","chàng","原域","情志原域",false],
    ["惘","wǎng","原域","情志原域",false],
    ["郁","yù","原域","情志原域",false],
    ["悼","dào","原域","情志原域",false],
    ["憾","hàn","原域","情志原域",false],
    ["羞","xiū","原域","情志原域",false],
    ["窘","jiǒng","原域","情志原域",false],
    ["愧","kuì","原域","情志原域",false],
    ["悔","huǐ","原域","情志原域",false],
    ["惑","huò","原域","情志原域",false],
    ["怔","zhèng","原域","情志原域",false],
    ["决","jué","原域","情志原域",false],
    ["勇","yǒng","原域","情志原域",false],
    ["毅","yì","原域","情志原域",false],
    ["热","rè","原域","感知原域",false],
    ["烫","tàng","原域","感知原域",false],
    ["痒","yǎng","原域","感知原域",false],
    ["光","guāng","原域","感知原域",false],
    ["色","sè","原域","感知原域",false],
    ["声","shēng","原域","感知原域",false],
    ["歌","gē","原域","感知原域",false],
    ["韵","yùn","原域","感知原域",false],
    ["香","xiāng","原域","感知原域",false],
    ["身","shēn","原域","整体原域",false],
    ["心","xīn","原域","整体原域",false],
    ["灵","líng","原域","整体原域",false],
    ["梵","fàn","原域","整体原域",false],
    ["∅","","原域","终止符号原域",false],
    ["空","kōng","原域","终止符号原域",false],
    ["停","tíng","原域","终止符号原域",false],
    ["息","xī","原域","终止符号原域",false],
    ["寂","jì","原域","终止符号原域",false],
    ["收","shōu","原域","终止符号原域",false],
    ["乱","luàn","原域","终止符号原域",false],
    ["蓄","xù","原域","终止符号原域",false]
  ].map(([head,pinyin,arc,group,core]) => ({head,pinyin,arc,group,core})));
  const lex = new Map(inventory.map(r => [r.head, r]));
  const lookup = head => lex.get(head) || null;
  const cores = deepFreeze({
    yin: inventory.filter(r => r.core && r.arc === '阴弧').map(r => r.head),
    yang: inventory.filter(r => r.core && r.arc === '阳弧').map(r => r.head)
  });
  if (lex.size !== 400 || cores.yin.length !== 16 || cores.yang.length !== 9 ||
      !lex.has('漂亮') || !lex.has('∅')) throw new Error('字表不完整。');
  const domains = deepFreeze([
    {id:'sense',label:'感觉域',head:'想',note:'指明谁身上哪一段感觉正在变化。阴弧与阳弧是两套结构参照。'},
    {id:'dream',label:'梦域',head:'梦',note:'追查此处、彼处和自身位置怎样改变。【漾】【透】【恍】可横跨不同位置。'},
    {id:'logic',label:'逻辑域',head:'伦',note:'辨认当前用的判据，还能否修订，以及什么时候失去裁决条件。'},
    {id:'empty',label:'空位',head:'素',note:'保留可填写的位置，检查撤去哪些条件。空位不另构成一条经验弧。'}
  ].map(d => ({...d, name:d.label, key:d.id})));
  const title = id => domains.find(d => d.id === id)?.label ||
    key({mixed:'交叉', unknown:'待定', auto:'自动', support:'辅助条件'},id) || '待定';
  const endings = deepFreeze([
    ['掉','internal',1,'sense','yin','原有的整体支撑维持不住，沿原路松解。'],
    ['炸','internal',1,'sense','yang','原先蓄起的压力集中向外释放。'],
    ['傻','internal',1,'logic',null,'沿用既定判据已无从作出取舍，只限所问的这一题。'],
    ['醒','internal',1,'dream',null,'自认已经醒来，仍允许是假醒，须由另外的条件核对。'],
    ['凝','external',2,'sense','yin','将原本正在松解的关系定成可以另行指认的形。'],
    ['化','external',2,'sense','yang','使蓄起的势头改向，参加另一项活动。'],
    ['绝','external',2,'logic',null,'中断已不适用的比较。增添一条新规则另作判断。'],
    ['觉','external',2,'dream',null,'在仍然展开的场景中认出自己如何置身其中。可以未醒。'],
    ['凋','contract',3,null,null,'按给定辨认条件考察已成形态如何逐渐消退。'],
    ['寂','contract',3,null,null,'观察一项活动不再自行发动。是否仍能经提示取回须另查。'],
    ['妙','miao',null,null,null,'【妙】指向【??】。所指可以是别种文字，也可以是当前字列之外的触感、声音或动作。']
  ].map(([head,kind,level,domain,arc,note]) => ({
    head, kind, level, domain, arc, note, id:head, label:head==='醒'?'醒？':head,
    type:{internal:'内部终止',external:'外部终止',contract:'收缩终止',miao:'言说限度'}[kind]
  })));
  const ends = new Map(endings.map(e => [e.head,e]));
  const controls = deepFreeze({
    '停':'暂时停在当前处，可以恢复。','息':'局部休息，尚不能断定原有余势已止。','收':'把已展开的部分带回，结束本段。',
    '乱':'暂缓按原次序继续，待重新决定。','蓄':'保留当前准备，不急于进入下一拍。','空':'保留一个空位，不把它当作全无记录。',
    '∅':'明确退出本次演示，不把空白读成已知状态。'
  });
  const bare = h => (h === '醒？' || h === '醒?') ? '醒' : h;
  const arcId = a => key({yin:'yin',yang:'yang',both:'both','阴':'yin','阳':'yang','阴弧':'yin','阳弧':'yang','双弧':'both'},a);
  const family = row => row && row.arc !== '原域' ? arcId(row.arc) : null;
  const vertical = letters('睡颤游荡迷深');
  const lateral = letters('漾透恍');
  const judgment = letters('疑辨明确执昏傻');
  const paths = deepFreeze({yin:cores.yin,yang:cores.yang,dream:vertical,lateral,logic:judgment});
  // 满足 E(3/4)=1/2 的指数族。间隙是图示参数。
  const T = 1.839286755214161;
  const lambda = 4*Math.log(T);
  function arc(which, s, opts={}) {
    const side = arcId(which);
    if (side !== 'yin' && side !== 'yang') throw new RangeError('请选择阴弧或阳弧。');
    if (!Number.isFinite(s) || s < 0 || s > 1) throw new RangeError('进程须在0和1之间。');
    const epsilon = opts?.epsilon ?? 0.1;
    if (!Number.isFinite(epsilon) || epsilon<=0 || epsilon>=1) throw new RangeError('起始间隙须大于0而小于1。');
    const E = s===0.75 ? 0.5 : Math.expm1(lambda*s)/Math.expm1(lambda);
    const y0 = epsilon+(1-epsilon)*E, f=4*E*(1-E), r=Math.sqrt(Math.max(0,1-y0*y0))*f;
    const psi=5*Math.PI/4+Math.PI*E, sign=side==='yin'?-1:1;
    const x = sign*r*Math.cos(psi)||0, y=sign*y0, z=sign*r*Math.sin(psi)||0;
    const names = cores[side], n=names.length-1;
    const dist=names.map((_,i)=>Math.abs(i/n-s)), low=Math.min(...dist);
    const near=names.map((name,i)=>({name,i})).filter(({i})=>dist[i]<=low+1e-13);
    return {s,arc:side,x,y,z,vector:[x,y,z],nearest:near.map(p=>p.name),indices:near.map(p=>p.i),
      ordinal:side==='yin'?n*(1-s):n*s,epsilon,E,f,psi,r,radius:Math.hypot(x,y,z),touch:s===0.75||s===1};
  }
  function pointFor(side,group) {
    if (!side || !cores[side]) return null;
    const i=cores[side].indexOf(group);
    return i<0?null:arc(side,i/(cores[side].length-1));
  }

  const extra = deepFreeze({
    '想':'xiǎng','伦':'lún','素':'sù','睡':'shuì','觉':'jué','疑':'yí','辨':'biàn','确':'què','执':'zhí','昏':'hūn','傻':'shǎ',
    '凋':'diāo','妙':'miào','态':'tài','刻':'kè','未':'wèi','格':'gé','满':'mǎn','形':'xíng','势':'shì','零':'líng','无':'wú',
    '有':'yǒu','缺':'quē','字':'zì','模':'mú','待':'dài','填':'tián','渐':'jiàn','去':'qù','再':'zài','生':'shēng',
    '冰':'bīng','蓝':'lán','即':'jí','一':'yī','位':'wèi','真':'zhēn','了':'le / liǎo','见':'jiàn',
    '你':'nǐ','别':'bié','等':'děng','我':'wǒ','还':'hái / huán','不':'bù'
  });
  const emptyOps = letters('空素态刻未格满形势零无有缺字模待填渐去再生留隐显虚实淡息收蓄即一位');
  const supplements = ['冰','蓝'];
  const symbols = unique([...lex.keys(), ...Object.keys(extra)]).filter(h => han(h));
  const supportHeads = new Set(inventory.filter(r => r.arc==='原域').map(r=>r.head));
  const specialReadings = deepFreeze({
    '勾熟漂亮':['四字写一个人的变化，先受牵引，渐至成熟，末了才把形态看作漂亮。','也可列三项并存的要求。“漂亮”占两格，按一个核读。是否要重排，须看说的是先后还是并列。'],
    '冰蓝柔韧':['冰蓝可以限定所见的颜色，柔韧可以合说一种质地。这是四字连缀的一种用法。','若专写一段感觉，仍须说明何种所见同何种用力有关。色名本身不在四百项里。'],
    '疑辨明确':['依次辨出起疑、分辨、看明和确认，最后一次判断能否改动须另查。','把末两字合读成“明确”，四个字位便未必给出四次判断。'],
    '你别等我':['“你，别等我。”可以请同伴先走。','若在【别】后停住，补出【走】，又可能成为挽留。四格没有替任何一种停法作证。'],
    '我还不还':['两个【还】都取归还义，可以问自己要不要还。','前一个【还】取依然义，可以是尚不归还的陈述。四个字没有保留读音。'],
    '形凋势寂':['形态逐渐难辨，余势不再自发续起，两项可以先后成立。','也可分说两项控制要求。单凭停声，不能断定形和势都已经消退。'],
    '空格未填':['已有位置而尚未选字。剩余的合法填法可能有多项、一项或零项。','若只是描述一格白，看不出它是不曾填过，还是曾经有字又擦掉。'],
    '刻刻刻刻':['各位置只见同一个字。可以是一次选择反复复制。','也可以每次都在追问上一回怎样取舍。字面重复不足以认定内部状态回到了原处。'],
    '睡颤游荡':['把入睡、此彼交替、漂游、两头往返读作一段场景组织的变化。','末两字也可以作为“游荡”一词合读。用一般词义，不能直接确定有两次转折。'],
    '真真真了':['在真域中，连用三次【真】可表示高度真切，末尾须有【了】。','真切程度不能单独证明所述之事曾由本人亲历。']
  });
  const catalog = deepFreeze({
    sense:['勾熟漂亮','勾熟滑润','润顺嫩柔','柔娇姣骚','娇骚爽作','柔酥爆掉','勾滑酥掉','熟滑爽掉','闷沉冲炸','闷沉猛糙','沉猛寸冲','邪痞寸冲','忍闷沉收','闷猛寸化','滑润柔凝','冰蓝柔韧','勾熟滑妙','勾熟柔凋','滑润酥寂'],
    dream:['睡颤游荡','颤游荡迷','游荡迷深','睡游漾醒','颤漾游透','游漾荡恍','漾透恍觉','游迷深醒','颤游透觉','游荡恍醒','颤游漾妙','游荡恍凋','漾透恍寂'],
    logic:['疑辨明确','辨明确执','明确执昏','确执昏傻','疑辨明绝','疑明确绝','疑辨确执','辨执昏傻','疑辨明妙','疑辨明凋','疑辨明寂','虚实齐明'],
    empty:['空格未填','留空待刻','字去格留','满形渐空','形凋势寂','凋寂再生','未刻即满','留一空格','虚实隐显','有无虚实','形去势留','空位待填','一格未刻','留空见妙'],
    mixed:['闷沉游荡','酥掉游醒','冲炸迷觉','勾熟疑辨','疑辨游觉','梦醒疑辨','颤游辨明','明绝留空','形凋梦醒','疑辨凝形','疑辨游妙','梦醒形凋','酥掉势寂']
  });
  const ordinaryNotes = deepFreeze({
    '忍':'有一项冲动，暂时按住而不发。','闷':'已有内容，却封在里面难以透出。','收':'将已经展开的幅度或关系带回。','作':'使自己的表现有意超出惯常的分寸。',
    '漂亮':'按整体观感定位，两格合一。','柔':'让原来较硬的抗力缓下来。','沉':'向内安顿重量与支点。','寸':'力聚到可作细小调整的一处。',
    '酥':'维持分际的支撑渐渐松解。','爆':'临近【掉】以前的强烈前峰，不强制经过。','骚':'可取为阴弧一核，若给整种话语分类，则是另一项任务。',
    '躁':'在四百项中属【猛】，不由话中所用的对象改写核域。','真':'若作真域标记，所说的是感受有多真切。'
  });
  const senseNotes = ['由未明的对象牵动注意','取得整体观感','成熟而可发动','连续移行，阻力减小','向接触处浸润','顺势接续','保持初生的轻软','逐步松开抗力','显出求得照应的姿态','显露已有所指的引诱','放出可由对方接住的意味','取得局部畅快','将表现推过通常的分寸','支撑开始松解','强烈前峰','整体支撑不再维持'];
  const yangNotes = ['封在里面而难以透出','安顿重量和支点','势头陡然增强','接触中的阻力显出','偏离预期的正向','顶住规束','把力聚在精确的一点','沿方向向外推进','蓄压集中外释'];
  const dreamNotes = ['通常的入口','彼此两处交替占优','离开原来的立足处','两处反复牵引','归属或自我位置难定','返回参照接连失效'];
  const logicNotes = ['产生待决的问题','区分候选','看清依据','暂时取定判断','封住更正的机会','几种判据彼此妨碍','旧判据失去裁决能力'];
  const lateralNotes = ['从一处向多处扩展','跨过原来的阻隔','一时难判所见归属哪一边'];
  const newRole = (domain,role,note,r={}) => ({domain,role,note,rank:null,routeArc:null,terminal:false,...r});
  function roles(head) {
    const row=lookup(head), side=family(row), e=ends.get(head), opts=[];
    if (side) {
      const rank=cores[side].indexOf(row.group);
      const note=key(ordinaryNotes,head)||('以'+framed(row.group)+'为参照，'+(side==='yin'?senseNotes:yangNotes)[rank]+'。');
      opts.push(newRole('sense',row.core?'弧核':'核域成员',note,{routeArc:side,rank}));
    }
    if (head==='想') opts.push(newRole('sense','代表字','询问何物怎样牵动当事人。'));
    if (head==='梦') opts.push(newRole('dream','代表字','标明所说的场景，可以同现实中一次报告分开。'));
    if (head==='伦') opts.push(newRole('logic','代表字','为所作比较指定关系或次序。'));
    if (vertical.includes(head)) {
      const rank=vertical.indexOf(head);
      opts.push(newRole('dream',rank===0?'入口':'纵深',dreamNotes[rank]+'。',{rank}));
    }
    if (lateral.includes(head)) opts.push(newRole('dream','横向品质',lateralNotes[lateral.indexOf(head)]+'，不占一个固定深度。'));
    if (judgment.includes(head)) {
      const rank=judgment.indexOf(head);
      opts.push(newRole('logic','判断',logicNotes[rank]+'。',{rank}));
    }
    if (head==='态') opts.push(newRole('empty','读出操作字','按约定的方法读出指定来源的信息。状态的“态”作为普通字使用时不自动构成一次读出。'));
    else if (head==='刻') opts.push(newRole('empty','写入操作字','将所得写到一个确定的位置。时刻的“刻”作为普通字使用时不自动构成一次写入。'));
    else if (emptyOps.includes(head)) opts.push(newRole('empty','位置与条件','查这一格保留了什么，还允许怎样填写。'));
    if (e) opts.push(newRole(e.domain||'support',e.type,e.note,{terminal:true,routeArc:e.arc,level:e.level}));
    if (row && !side) {
      const note=key(controls,head)||('字库归在'+row.group+'，提供材料或条件，不另作一条经验弧。');
      opts.push(newRole('support',row.group,note));
    }
    if (supplements.includes(head)) opts.push(newRole('support','色彩用字','可参与特定的色名组合，未收入四百项。'));
    if (head==='真') opts.push(newRole('support','真切标记候选','在真域中标真切程度。单用须说“是真。”，重叠须在末尾加“了”。'));
    if ('你别等我还不了见'.includes(head)) opts.push(newRole('support','例句用字','此处要结合说话人、停顿或读音来分析。'));
    if (!opts.length) opts.push(newRole('unknown','待定','文字可辨，当前字库没有为这一用法规定位置。'));
    return opts;
  }
  const singleInfo = new Map(symbols.map(head=>[head,deepFreeze(roles(head))]));
  const roleList = h => singleInfo.get(h)||roles(h);
  function splitHeads(text,breaks=[]) {
    const chars=letters(text), a=[];
    for(let i=0;i<chars.length;++i) {
      if(chars[i]==='漂'&&chars[i+1]==='亮'&&!breaks.includes(i+1)){a.push('漂亮');++i;}
      else a.push(chars[i]);
    }
    return a;
  }
  function readTokens(text,breaks=[]) {
    let pos=0;
    return splitHeads(text,breaks).map((head,index)=>{
      const row=lookup(head), start=pos;
      pos+=size(head);
      const singleReading=head==='漂'?'piāo / piǎo / piào':head==='亮'?'liàng':'';
      return {index,head,start,end:pos,width:pos-start,pinyin:row?.pinyin||key(extra,head)||singleReading,
        known:!!row||!!key(extra,head),strict:!!row,arc:family(row),group:row?.group||'',core:!!row?.core,alternatives:roleList(head)};
    });
  }

  // 这些两两搭配供试读。生成时优先试配，再在整表内求满足四格限制的组合。
  const families = {
    sense:[
      ['清秀 娴雅 妩媚 妖娆 俏丽 娇艳 冰蓝','温柔 柔婉 柔韧 轻柔 婉转 绵软 娇柔 娇俏 嫩滑 漂亮','前二字择一种观感，后二字试补姿态或质地。若换了所写的对象，须分别说明。'],
      ['勾引 牵引 诱引 撩逗 勾熟 温润 清秀','漂亮 轻柔 婉转 妩媚 妖娆 娇俏 娇艳','外观、施动、感受可以分落在两人身上。先确定哪两个字能合说，再查由谁取这一印象。'],
      ['柔软 绵软 温软 轻柔 轻软 细软 温润 柔嫩 软糯 嫩滑 醇厚','细腻 光滑 细滑 甜润 柔韧 绵密 细腻 轻盈 滑润 松软 滑爽','把两种质地分开检验。说同一物时要找出它们各在什么接触条件下显出来。'],
      ['舒展 轻盈 飘逸 轻柔 柔婉','回旋 摇曳 旋转 摆动 伸展 飘逸 流转','一项可以写姿势，另一项写经过。请用一次连续动作与一次摆定的姿势分别试读。'],
      ['扭转 摆动 翻滚 回旋 飘摇 缠绕','舒展 松弛 流转 摇曳 扭转 旋转','先取两段运动，检验哪一个动作改变了接续条件。中间没有说出的动作不补在原串里。'],
      ['沉稳 沉重 凝重 雄浑 深沉 沉静 坚硬 粗野 粗糙','刚健 刚猛 锋锐 强悍 刚烈 粗糙 狂野 沉稳','把所见形态和所感阻力分开。即使能用来形容同一对象，也还不知哪一项先来。'],
      ['凝聚 收敛 蓄势 沉潜 隐忍 忍耐 沉默','爆发 迸发 冲撞 突进 奔突 迸裂 喷涌','前半可读作蓄起，后半可读作释放。要辨同一次蓄发，须能排除后来另有外力加入。'],
      ['纵身 腾跃 飞跃 奔驰 狂奔 纵情','冲刺 突进 奔突 腾跃 纵跃 迸发','把后两字看成方向上的变动，须另查谁在用力、哪一下改变了方向。'],
      ['勾熟 熟滑 滑润 润顺 顺嫩 嫩柔 柔娇 娇姣 姣骚 骚爽','柔娇 娇姣 姣骚 骚爽 爽作 作酥 酥爆 爆掉 酥掉 爽掉 柔凝','两段各可按阴弧定位。相接处可能略去若干位置，也可能改从另一处说起。'],
      ['闷沉 沉猛 猛糙 糙邪 邪痞 痞寸 忍闷 沉忍','猛糙 糙邪 邪痞 痞寸 寸冲 冲炸 冲化 寸化 猛炸','两段各可按阳弧定位。确认是否先有蓄起，再考察后段写的是外释还是改向。']
    ],
    dream:[
      ['睡颤 睡游 颤游 游荡 荡迷 迷深 梦游','游荡 荡迷 迷深 漾透 透恍 恍醒 恍觉 迷醒 深醒 透觉','前两格先排一个报告位置。后两格须问原立足处是否仍可返回，【醒】只标一次自认返回。'],
      ['睡漾 睡透 颤漾 颤透 游透 游漾 荡透 荡恍 迷恍 深恍','游荡 荡迷 迷深 透恍 游醒 荡醒 迷醒 深醒 迷觉 恍觉','把场景位置与质地分列。【漾】【透】【恍】有可能同时出现，不必另占三层。']
    ],
    logic:[
      ['疑辨 疑明 辨明 明确 确执','明确 确执 执昏 昏傻 昏绝 明绝 确绝','先问从哪一项比较取得判断，再问证据变了还能不能改。按字书写的次序可能同作判断的次序不同。'],
      ['虚实 明暗 爱恨 悲喜 喜怒 声色 冷热 光影','辨明 细辨 齐明 明绝','将前面两项用作对照材料。若取【明】为已经看清，须另给判据。末尾有【绝】时，还要说明为什么停用这个比较。']
    ],
    empty:[
      ['一格 空格 字模 空位','未填 未刻 待填 待刻 再空 已满','先问有没有可以填写的位置，再问位置是否已经取定。计数只能说明有几格。'],
      ['形去 形凋 字去 势寂 形隐 字隐 字显','格留 位留 势留 形留 格空 位空 形凋 势寂','撤去一项条件后，核对另一样是否仍在。若只见一处空白，不能倒推出撤去的先后。'],
      ['有无 虚实 隐显 留空 虚隐 实显 形隐 形显','虚实 隐显 留空 实显 虚隐 渐空 字隐 字显','两组备选条件并列。若一组改变，另一组是否仍足以规定这一格怎样填？']
    ],
    mixed:[
      ['酥掉 爆掉 冲炸 猛炸 闷沉 滑润 柔娇','颤游 游荡 漾透 迷深 恍醒 迷觉 疑辨 辨明','先给感觉位置，再换场景或判据。只凭四格接续，不足以说前一项引起后一项。'],
      ['梦醒 恍醒 迷觉 颤游 迷深 游荡 荡迷','起疑 疑辨 辨明 明确 闷沉 冲炸 柔娇 留空','从报告者当时所处的位置转问判断、感觉或尚未取定的条件。请把仍在梦中的话和醒后补说的话分开。'],
      ['疑辨 明确 昏傻 明绝 确绝','游荡 迷深 留空 待填 闷沉 寸冲','一项比较正在进行，或已经停下。后两字须交代是另一项活动，还是对前一项的再观察。']
    ]
  };
  const trials=new Map(), templates={};
  for(const [domain,sets] of Object.entries(families)) {
    const out=[];
    for(const [index,[a,b,note]] of sets.entries()) for(const l of a.split(' ')) for(const r of b.split(' ')) {
      const s=l+r;
      if(l===r||size(s)!==4||new Set(letters(s)).size<4) continue;
      const t=readTokens(s);
      if(!t.every(x=>x.known)) continue;
      if(domain==='sense'&&index>=8) {
        const u=t[1].alternatives[0], v=t[2].alternatives[0];
        if(u.rank!=null&&v.rank!=null&&u.rank>=v.rank) continue;
      }
      out.push(s);
      if(!trials.has(s)) trials.set(s,{domain,note});
    }
    templates[domain]=unique(out);
  }
  const templateAll=Object.values(templates).flat();

  const keys = {sense:'sense',感觉:'sense',感觉域:'sense',dream:'dream',梦:'dream',梦域:'dream',logic:'logic',逻辑:'logic',逻辑域:'logic',
    empty:'empty',空:'empty',空域:'empty',空位:'empty',mixed:'mixed',交叉:'mixed',跨域:'mixed',auto:'auto'};
  const endingKeys = {auto:'auto',自动:'auto',none:'none',无:'none',internal:'internal',内部:'internal',external:'external',外部:'external',
    contract:'contract',收缩:'contract',miao:'miao'};
  function asList(raw,label,errors) {
    if(raw==null || raw==='') return [];
    let list;
    if(Array.isArray(raw)) list=raw.slice();
    else if(typeof raw==='string') list=raw.split(/[、,\s，]+/u).flatMap(w=>splitHeads(w));
    else {errors.push(label+'须用汉字或字串列表。');return [];}
    list=unique(list.filter(x=>x!==''));
    if(list.some(w=>!han(w)||size(w)>WIDTH)) errors.push(label+'中的每项须为一至四个汉字。');
    if(list.length>512) errors.push(label+'项过多，演示只收512项。');
    return list.filter(w=>han(w)&&size(w)<=WIDTH).slice(0,512);
  }
  function options(raw,forAnalysis=false) {
    const o = (typeof raw==='string'||typeof raw==='number')?{seed:raw}:raw&&typeof raw==='object'?raw:{};
    const errors=[], seed=cleanSeed(o.seed);
    const domain=key(keys,o.domain??(forAnalysis?'auto':'sense'));
    const route=arcId(o.arc??'both');
    const pos=o.position??'end';
    const endBy=bare(o.ending??'auto');
    const ending=ends.has(endBy)?endBy:key(endingKeys,endBy);
    if(!domain) errors.push('未识别所选域。');
    if(!route) errors.push('弧路须选阴弧、阳弧或双弧。');
    if(!ending) errors.push('请指定终止的类别或一个终止字。');
    if(pos!=='start'&&pos!=='end') errors.push('终止位置须选开端或末尾。');
    const include=asList(o.include,'必含',errors), exclude=asList(o.exclude,'排除',errors);
    if(unique(include.flatMap(letters)).length>WIDTH) errors.push('必含的字已经超过四格。');
    const prefix=o.prefix??'',suffix=o.suffix??'';
    for(const s of [prefix,suffix]) if(s!==''&&(!han(s)||size(s)>WIDTH)) errors.push('固定的开头和结尾各至多四格，只收汉字。');
    const strict=o.strict===true, coreOnly=o.coreOnly===true;
    const kindMatches = e => ending===e.kind||ending===e.head;
    const specific=ending!=='auto'&&ending!=='none';
    const endPool=endings.filter(e=>kindMatches(e)&&(!strict||lex.has(e.head))&&(!coreOnly||lookup(e.head)?.core)
      &&(!e.domain||domain==='mixed'||domain==='auto'||domain===e.domain||pos==='start')
      &&(!e.arc||route==='both'||e.arc===route)&&!exclude.includes(e.head));
    if(specific&&!endPool.length) {
      if(domain==='empty'&&(ending==='internal'||ending==='external')) errors.push('空保留位置，没有另设内部或外部终止。可用【凋】【寂】或改为交叉。');
      else errors.push('所选域、弧路或字库限制下没有这种终止字。');
    }
    const rawBreaks=o.breaks??[];
    let breaks=[];
    if(!Array.isArray(rawBreaks)||Array.from(rawBreaks).some(i=>!Number.isInteger(i)||i<1||i>=WIDTH))
      errors.push('句界须列为数组，1、2、3分别表示第一、二、三格之后。');
    else breaks=unique(rawBreaks).sort((a,b)=>a-b);
    if(!forAnalysis&&breaks.length) errors.push('句界只用于分析已有四字，须另给一项确知的边界。');
    const rule=o.rule??'any';
    if(!['any','forward','parallel','cross'].includes(rule)) errors.push('未识别选字方式。');
    return {seed,domain,route,position:pos,ending,endPool,specific,prefix,suffix,include,exclude,strict,coreOnly,
      unique:o.unique===true,rule,reading:o.reading,breaks,errors};
  }
  function fits(text,tokens,o) {
    const errors=[];
    if(!text.startsWith(o.prefix)||!text.endsWith(o.suffix)) errors.push('开头或结尾与固定的字不合。');
    if(!o.include.every(w=>text.includes(w))) errors.push('缺少指定的字或字串。');
    if(o.exclude.some(w=>text.includes(w))) errors.push('含有已排除的字或字串。');
    if(o.unique&&unique(letters(text)).length!==WIDTH) errors.push('四格中存在重复用字。');
    if(o.strict&&tokens.some(t=>!t.strict)) errors.push('“'+unique(tokens.filter(t=>!t.strict).map(t=>t.head)).join('、')+'”不在严格四百项中。');
    if(o.coreOnly&&tokens.some(t=>!t.core)) errors.push('指定只取二十五核，当前组合另有非核单位。');
    const edge=tokens[o.position==='start'?0:tokens.length-1];
    if(o.specific&&!o.endPool.some(e=>e.head===edge.head)) errors.push('指定位置没有所选的终止字。');
    if(o.ending==='none'&&ends.has(edge.head)) errors.push('指定位置出现了终止字。');
    return errors;
  }
  const active = id => !!id && id!=='unknown'&&id!=='support';
  function relation(i,left,right) {
    let kind='together',label='并读',note='还需补出所指对象和先后条件。';
    if(left.terminal) {
      kind='restart';label='另起';note='若前一字已封住原过程，此后另起一段。须看原来的要求还有没有延续。';
    } else if(right.terminal) {
      kind='ending';label=right.role;note=right.note;
    } else if(left.domain==='unknown'||right.domain==='unknown') {
      kind='open';label='待定';note='至少一项尚无可核的角色，不能从字面补出一条弧。';
    } else if(!active(left.domain)||!active(right.domain)) {
      kind='support';label='条件';note='提供触发或描述条件，不另算跨越一个经验域。';
    } else if(left.domain!==right.domain) {
      const hasEmpty=[left.domain,right.domain].includes('empty');
      kind=hasEmpty?'frame':'cross';label=hasEmpty?'空位与取定':'换域';
      note=hasEmpty?'查从保留位置到实际取定之间增减了什么。':'由'+title(left.domain)+'转到'+title(right.domain)+'。同一句中可以并有两项活动，不能只凭相邻便认定已退域。';
    } else if(left.routeArc&&right.routeArc&&left.routeArc!==right.routeArc) {
      kind='switch';label='换弧';note='换用感觉域里的另一条参照线。可能换了作用者，也可能同一人换了用力方向。';
    } else if(left.role==='横向品质'||right.role==='横向品质') {
      kind='lateral';label='横向';note='另标所感性质，可以与纵深同时成立。';
    } else if(left.rank!=null&&right.rank!=null) {
      const delta=right.rank-left.rank;
      kind=delta===0?'same':delta>0?'forward':'back';
      label=delta===0?'同位':delta>0?'顺序':'回读';
      note=delta===0?'同一位置可有两次发生。':delta>0?'按参照次序前移，未说出的中间位置不作补记。':'表达次序倒转。要查回顾、改口或另起，不能由此宣判错误。';
    }
    return {kind,label,note,from:i-1,to:i,at:right.start,heads:[left.head,right.head],domains:[left.domain,right.domain]};
  }

  function readings(tokens,o,firstOnly=false) {
    const last=tokens.length-1, edge=o.position==='start'?0:last;
    const pairs=tokens.map((token,i)=>token.alternatives.filter(r=>{
      if(i===edge && o.specific && !r.terminal) return false;
      if(r.routeArc && o.route!=='both' && r.routeArc!==o.route) return false;
      if(active(r.domain) && o.domain!=='mixed' && o.domain!=='auto' && r.domain!==o.domain) {
        if(!(i===0 && o.position==='start' && o.specific && r.terminal)) return false;
      }
      return true;
    }));
    if(pairs.some(p=>!p.length)) return [];
    const answer=[],chosen=[];
    function visit(i,score) {
      if(i===tokens.length) {
        const ds=unique(chosen.map(x=>x.domain).filter(active));
        if((o.domain==='mixed'||o.rule==='cross')&&ds.length<2) return;
        if(!['mixed','auto'].includes(o.domain)&&!ds.includes(o.domain)) return;
        if(o.rule==='forward') {
          let domain=null, route=null, rank=null;
          for(let k=0;k<chosen.length;k++) {
            const x=chosen[k];
            if(o.breaks.includes(tokens[k].start)) {domain=null;route=null;rank=null;}
            if(x.domain==='unknown'||active(x.domain)&&x.domain!==domain) {
              domain=x.domain;route=null;rank=null;
            }
            if(x.routeArc&&route&&route!==x.routeArc) return;
            if(x.rank!=null&&rank!=null&&x.rank<rank) return;
            if(x.routeArc) route=x.routeArc;
            if(x.rank!=null) rank=x.rank;
            if(x.terminal) {domain=null;route=null;rank=null;}
          }
        }
        answer.push({roles:chosen.slice(),domains:ds,score:score-(ds.length-1)*2});
        return;
      }
      for(const role of pairs[i]) {
        let bonus=active(role.domain)?4:role.domain==='unknown'?0:1;
        if(role.terminal) bonus+=(i===last||i===edge&&o.specific?10:-4);
        if(role.role==='弧核') bonus+=1;
        if(role.domain==='dream'&&['纵深','横向品质'].includes(role.role)) bonus+=0.2;
        if(i&&!o.breaks.includes(tokens[i].start)&&active(role.domain)&&role.domain===chosen[i-1].domain) bonus+=2;
        chosen.push(role);
        visit(i+1,score+bonus);
        chosen.pop();
        if(firstOnly&&answer.length)return;
      }
    }
    visit(0,0);
    return answer.sort((a,b)=>b.score-a.score);
  }
  function compose(raw,selection) {
    return raw.map((t,i)=>{
      const role=selection.roles[i];
      const point=role.routeArc && (!role.terminal||role.level===1) ? pointFor(role.routeArc,t.group) : null;
      return {...t,...role,point};
    });
  }
  function routes(ts) {
    const ds=unique(ts.map(t=>t.domain).filter(active));
    const transitions=ts.slice(1).map((v,i)=>relation(i+1,ts[i],v));
    const boundaries=ts.filter(t=>ends.has(t.head)).map(t=>({...ends.get(t.head),index:t.index,at:t.start,selected:t.terminal}));
    const end=ts.at(-1);
    const ending=end.terminal?ends.get(end.head):null;
    const path=ts.map(t=>({head:t.head,domain:t.domain,role:t.role,arc:t.routeArc,rank:t.rank,note:t.note}));
    return {domains:ds,transitions,boundaries,ending,path};
  }
  function description(path,ds) {
    if(!ds.length) return '只知四个字位，还不能据此指定一段经验怎样变化。';
    const labels=path.map(t=>framed(t.head)+'（'+(active(t.domain)?title(t.domain)+'·':'')+t.role+'）');
    return labels.join('、')+'。这是按出现次序排列的分析，须另查实际先后。';
  }
  function makeAnalyses(text,ts,alternatives,raw,o) {
    const first=routes(ts), special=o.breaks.length?null:key(specialReadings,text);
    const base={domains:first.domains,path:first.path,ending:first.ending};
    const trial=o.breaks.length?null:trials.get(text), actual=first.domains.length>1?'mixed':first.domains[0];
    const trialNote=trial?.domain===actual?trial?.note:null;
    const all=[{...base,id:'sequence',title:special?'按语境试读':'按出现次序读',
      summary:special?.[0]||trialNote||description(first.path,first.domains),
      question:'谁身上发生了什么？前一项仍能沿原来的方向继续吗？'}];
    const seen=new Set([first.path.map(t=>t.domain+'/'+t.role).join('|')]);
    for(const choice of alternatives) {
      if(all.length>=4) break;
      const t=routes(compose(raw,choice)), sign=t.path.map(x=>x.domain+'/'+x.role).join('|');
      if(seen.has(sign)) continue;
      seen.add(sign);
      const j=t.path.findIndex((a,i)=>a.role!==first.path[i].role||a.domain!==first.path[i].domain);
      if(j<0) continue;
      const right=t.path[j],left=first.path[j];
      const note='将'+framed(right.head)+'由'+left.role+'改作'+right.role+'。'+right.note;
      all.push({id:'route'+all.length,title:'另看'+framed(right.head),summary:note,question:'把这一处换成近义说法，后面的关系仍然成立吗？',domains:t.domains,path:t.path,ending:t.ending});
    }
    all.push({id:'parallel',title:special?'另一种读法':'作为并列项或转述',
      summary:special?.[1]||'这些字也可以分指不同对象，或只是依次列举。此时相邻只给出排写次序，未必是一人走过的过程。',
      question:'若每项由不同的人承担，哪一处先后关系便不能保留？',
      domains:first.domains,path:first.path.map(p=>({...p,role:'列举或转述',note:'在此只列项，不判定这一步已经发生。'})),ending:null});
    return all;
  }
  function cells(ts) {
    const answer=[];
    for(const t of ts) {
      const chars=letters(t.head);
      chars.forEach((ch,k)=>{
        const index=t.start+k, complete=k===chars.length-1;
        answer.push({index,char:ch,text:ch,head:t.head,tokenIndex:t.index,continuation:k>0,complete,
          pinyin:t.head==='漂亮'?['piào','liang'][k]:t.pinyin,domain:t.domain,role:t.role,arc:t.arc,routeArc:t.routeArc,group:t.group,
          point:complete?t.point:null,startMs:index*SLOT,endMs:(index+1)*SLOT});
      });
    }
    return answer;
  }
  function failure(o,errors,text='',source='analyzed') {
    return {ok:false,errors:unique(errors),notes:[],text,seed:o.seed,source,domain:o.domain||'auto',domains:[],
      cells:[],tokens:[],transitions:[],boundaries:[],ending:null,analyses:[],strict:false,width:size(text),units:0,selected:'',path:[]};
  }
  function analyzeWith(text,o,source='analyzed') {
    if(o.errors.length) return failure(o,o.errors,typeof text==='string'?text:'',source);
    if(typeof text!=='string'||size(text)!==WIDTH||!han(text))
      return failure(o,['请用恰好四个汉字。标点、空白、数字和退出符都不占四字格。'],typeof text==='string'?text:'',source);
    const raw=readTokens(text,o.breaks), errors=fits(text,raw,o);
    if(errors.length) return failure(o,errors,text,source);
    const possible=readings(raw,o);
    if(!possible.length) return failure(o,['这四格不能同时满足所选域、弧路和次序。可先用自动分析保留其他读法。'],text,source);
    const analyses=makeAnalyses(text,compose(raw,possible[0]),possible,raw,o);
    const requested=o.reading??(o.rule==='parallel'?'parallel':'sequence');
    const which=typeof requested==='number'?requested:analyses.findIndex(a=>a.id===requested);
    if(!Number.isInteger(which)||which<0||which>=analyses.length)
      return failure(o,['当前条件下没有选择的读法。请先用默认读法分析，再取结果中的备选项。'],text,source);
    if(which>0) analyses.unshift(...analyses.splice(which,1));
    const chosen=analyses[0], parallel=chosen.id==='parallel';
    const primary=parallel?possible[0]:possible.find(p=>chosen.path.every((step,i)=>
      step.domain===p.roles[i].domain && step.role===p.roles[i].role));
    let ts=compose(raw,primary);
    if(parallel) ts=ts.map((t,i)=>({...t,role:chosen.path[i].role,note:chosen.path[i].note,
      terminal:false,point:null,level:null}));
    const r=routes(ts), notes=[], ds=r.domains;
    if(o.breaks.length) r.transitions=r.transitions.map(t=>o.breaks.includes(t.at)?
      {...t,kind:'sentence',label:'句界',note:'两侧分属前后句。是否仍在同一次经验中，需要另查。'}:t);
    const known=ts.every(t=>t.known), strict=ts.every(t=>t.strict);
    if(source!=='analyzed') notes.push('这是按所选条件得到的结构候选。要成为具体话语，还须交代谁在什么场合对谁说。');
    if(!known) notes.push('“'+unique(ts.filter(t=>!t.known).map(t=>t.head)).join('、')+'”没有现成的字表定位，保留待定。');
    if(ts.some(t=>t.head==='漂亮')) notes.push('“漂亮”两格合读为一个单位。此处有四个字位、'+(ts.length===3?'三':'两')+'个单位。');
    if(o.breaks.length) {
      notes.push('已知第'+o.breaks.join('、')+'格后有句界。句界本身不表示活动终止，也不增添计时格。');
      if(o.breaks.some(i=>letters(text).slice(i-1,i+1).join('')==='漂亮'))
        notes.push('【漂】在前句末，【亮】在后句首，不能合算一个核。');
    }
    if(!strict) notes.push('其中有严格四百项之外的文字。表外用字不计入核域总数。');
    if(ds.length>1) notes.push('四个字位可以动用几种关系。换域、同场并用和退回观察自身是三种不同的事。');
    if(ds.includes('empty')) notes.push('空位表示保留或撤去条件，不添设第四个经验域。');
    if(r.boundaries.some(e=>e.at<3)) notes.push('位于串中的终止字可以收住前段，也可以只作词汇用字。须由下文核对。');
    if(ts.some(t=>t.head==='醒')) notes.push('作内部终止读时，【醒】后保留问号，只标一次自认返回的位置，屏上仍只占一字。');
    if(!parallel&&r.transitions.some(t=>t.kind==='switch')) notes.push('两路同属感觉域，换弧未必换人。');
    if(!parallel&&r.transitions.some(t=>t.kind==='back')) notes.push('逆着参照次序出现仍可能是回顾或另起，字序不能独自决定事件次序。');
    if(parallel) notes.push('并列读法不把列出的末字当作一次真实的终止。');
    const domain=o.domain!=='auto'?o.domain:ds.length>1?'mixed':ds[0]||'unknown';
    const constraints={domain:o.domain,arc:o.route,position:o.position,ending:o.ending,prefix:o.prefix,suffix:o.suffix,
      include:o.include.slice(),exclude:o.exclude.slice(),strict:o.strict,coreOnly:o.coreOnly,unique:o.unique,
      rule:o.rule,reading:chosen.id};
    if(o.breaks.length) constraints.breaks=o.breaks.slice();
    const rr=parallel?{...r,ending:null,boundaries:r.boundaries.map(b=>({...b,selected:false})),path:analyses[0].path,
      transitions:r.transitions.map(t=>t.kind==='sentence'?t:({...t,kind:'parallel',label:'并列',note:'未给出同一对象的先后关系。'}))}:r;
    return {ok:true,text,source,seed:o.seed,domain,domainLabel:title(domain),tokens:ts,cells:cells(ts),...rr,
      units:ts.length,width:WIDTH,durationMs:1000,strict,known,notes,errors:[],analyses,selected:chosen.id,constraints};
  }
  function analyze(text,opts={}) {return analyzeWith(text,options(opts,true));}

  function fixedPatterns(o) {
    let list=[Array(WIDTH).fill(null)];
    function add(words,location) {
      const next=new Map();
      for(const word of words) {
        const chars=letters(word);
        const starts=location==='start'?[0]:location==='end'?[WIDTH-chars.length]:
          Array.from({length:WIDTH-chars.length+1},(_,i)=>i);
        for(const mask of list) for(const start of starts) {
          if(chars.some((h,j)=>mask[start+j]&&mask[start+j]!==h)) continue;
          const row=mask.slice();
          chars.forEach((h,j)=>row[start+j]=h);
          const fixed=row.filter(Boolean);
          if(o.unique&&unique(fixed).length!==fixed.length) continue;
          const k=row.map(x=>x||'_').join('');
          if(o.exclude.some(w=>k.includes(w))) continue;
          next.set(k,row);
        }
      }
      list=[...next.values()];
    }
    if(o.prefix) add([o.prefix],'start');
    if(o.suffix) add([o.suffix],'end');
    if(o.specific) add(o.endPool.map(e=>e.head),o.position);
    for(const w of o.include.slice().sort((a,b)=>size(b)-size(a))) add([w],'any');
    return list;
  }
  function allowed(h,o,forced=false) {
    const row=lookup(h);
    if(o.strict&&!row||o.coreOnly&&!row?.core||o.exclude.some(x=>h.includes(x))) return false;
    const rs=roleList(h);
    return rs.some(r=>{
      if(r.routeArc&&o.route!=='both'&&r.routeArc!==o.route) return false;
      if(r.terminal&&o.position==='start'&&o.specific&&o.endPool.some(e=>e.head===h)) return true;
      if(r.domain==='unknown') return forced;
      if(r.domain==='support') return forced||r.terminal||o.domain==='sense'&&row&&row.group!=='终止符号原域';
      return o.domain==='mixed'||o.domain==='auto'||r.domain===o.domain;
    });
  }
  function chooseOrders(o,rng,pool) {
    const side=o.route==='both'?(rng()<0.5?'yin':'yang'):o.route;
    const opposite=side==='yin'?'yang':'yin';
    const mixedOrder=shuffle(['sense','dream','logic'],rng);
    const crossAt=1+Math.floor(rng()*3);
    const wantEnd=rng()<0.59;
    const preferCores=rng()<0.68;
    const logicFrom=Math.floor(rng()*4);
    const sleepFrom=Math.floor(rng()*3);
    const orders=[];
    for(let i=0;i<WIDTH;++i) {
      const d=o.domain==='mixed'?(i>=crossAt?mixedOrder[1]:mixedOrder[0]):o.domain==='auto'?mixedOrder[0]:o.domain;
      const progress=Math.min(1,(i+rng())/WIDTH);
      const ranked=[];
      for(const head of pool) {
        let best=-Infinity;
        const row=lookup(head);
        for(const role of roleList(head)) {
          const e=ends.get(head);
          let score=role.domain===d?7:role.domain==='support'?-1:-5;
          if(role.terminal) {
            if(i<WIDTH-1) score-=10;
            else if(wantEnd && e.domain===d && (!e.arc||e.arc===side)) score+=9;
            else if(wantEnd && e.kind==='contract') score+=5;
            else score-=4;
          }
          if(role.domain==='sense'&&role.routeArc) {
            const rank=role.rank;
            if(role.routeArc===opposite) score-=12;
            if(rank!=null) score-=Math.abs(rank/(cores[role.routeArc].length-1)-progress)*15;
            if(row?.core) score+=preferCores?4:-2;
          }
          if(role.domain==='dream'&&role.rank!=null) score-=Math.abs(role.rank-(sleepFrom+i))*2.3;
          if(role.domain==='logic'&&role.rank!=null) score-=Math.abs(role.rank-(logicFrom+i))*2.7;
          if(role.domain==='empty'&&d!=='empty') score-=4;
          best=Math.max(best,score);
        }
        ranked.push([head,best+rng()*6]);
      }
      orders.push(ranked.sort((a,b)=>b[1]-a[1]).map(([h])=>h));
    }
    return orders;
  }
  function generate(opts={}) {
    const o=options(opts), rng=random(o.seed);
    const fail=s=>failure(o,Array.isArray(s)?s:[s],'','generated');
    if(o.errors.length) return fail(o.errors);
    if(o.rule==='cross'&&!['mixed','auto'].includes(o.domain)) return fail('跨域选字须将域改为交叉或自动。');
    const masks=shuffle(fixedPatterns(o),rng);
    if(!masks.length) return fail('固定位置、必含项、排除项或不重复条件彼此冲突。');
    const bank=shuffle(o.domain==='auto'?Object.values(catalog).flat():catalog[o.domain],rng);
    function fromExamples() {
      for(const t of bank) {
        const check=analyzeWith(t,o,'example');
        if(check.ok) return check;
      }
      return null;
    }
    // 2050 是复核课堂例的固定种子，例句不合额外条件时照常搜索。
    if(String(o.seed)==='2050') {
      const texts=o.domain==='auto'?Object.values(catalog).flat():catalog[o.domain];
      for(const text of texts){
        const r=analyzeWith(text,o,'example');
        if(r.ok) return r;
      }
    }
    if(rng()<0.26) {
      const r=fromExamples();
      if(r) return r;
    }
    const built=o.domain==='auto'?templateAll:templates[o.domain];
    const ordered=shuffle(built,rng), fixed=masks.map(m=>m.map((x,i)=>x?[x,i]:null).filter(Boolean));
    for(const text of ordered) {
      if(!fixed.some(pos=>pos.every(([c,i])=>text[i]===c))) continue;
      if(o.exclude.some(w=>text.includes(w))) continue;
      const v=analyzeWith(text,o,bank.includes(text)?'example':'generated');
      if(v.ok) return v;
    }
    const example=fromExamples();
    if(example) return example;
    const pool=symbols.filter(h=>allowed(h,o));
    const canPair=allowed('漂亮',o,true);
    if(!canPair&&masks.every(m=>m.join('_').includes('漂_亮')))
      return fail('相邻的漂亮须合读。当前域或弧路不能采用这一项，可选感觉域的阴弧或交叉。');
    const order=chooseOrders(o,rng,pool);
    let inspected=0, exceeded=false;
    for(const mask of masks) {
      const candidates=order.map((heads,i)=>{
        const preferred=mask[i];
        const list=heads.filter(h=>size(h)+i<=WIDTH&&letters(h).every((ch,j)=>!mask[i+j]||mask[i+j]===ch));
        const paired=preferred==='漂'&&mask[i+1]==='亮';
        if(!paired&&preferred&&!list.includes(preferred)&&allowed(preferred,o,true)) list.push(preferred);
        return list.filter(h=>{
          const edge=o.position==='start'?i===0:i+size(h)===WIDTH;
          if(edge&&o.ending==='none'&&ends.has(h)) return false;
          if(edge&&o.specific&&!o.endPool.some(e=>e.head===h)) return false;
          return true;
        });
      });
      const possible = Array(WIDTH+1).fill(false);
      possible[WIDTH]=true;
      for(let i=WIDTH-1;i>=0;--i) possible[i]=candidates[i].some(h=>possible[i+size(h)]);
      if(!possible[0]) continue;
      const sought=o.domain==='mixed'||o.rule==='cross'?2:1;
      const maxKinds=unique(candidates.flat().flatMap(h=>roleList(h).map(r=>r.domain)).filter(active));
      if(o.domain!=='auto'&&maxKinds.length<sought) continue;
      if(active(o.domain)&&!['auto','mixed'].includes(o.domain)&&!maxKinds.includes(o.domain)) continue;
      function search(i,text,repeat) {
        if(exceeded) return null;
        if(i===WIDTH) {
          const a=readTokens(text);
          if(fits(text,a,o).length||!readings(a,o,true).length) return null;
          return analyzeWith(text,o,bank.includes(text)?'example':'generated');
        }
        for(const h of candidates[i]) {
          if(++inspected>90000) { exceeded=true; return null; }
          if(!possible[i+size(h)]) continue;
          if(!repeat&&letters(h).some(c=>text.includes(c))) continue;
          if(!canPair&&text.endsWith('漂')&&h==='亮') continue;
          const phrase=text+h;
          if(o.exclude.some(w=>phrase.includes(w))) continue;
          const result=search(i+size(h),phrase,repeat);
          if(result?.ok) return result;
          if(exceeded) return null;
        }
        return null;
      }
      const fixed=mask.filter(Boolean);
      const repeated=unique(fixed).length<fixed.length;
      const r=search(0,'',repeated&&!o.unique)||(!o.unique&&!repeated?search(0,'',true):null);
      if(r) return r;
      if(exceeded) break;
    }
    if(exceeded) return fail('达到本次演示的搜索上限，尚未找到合适的组合。可减少一项限制重试。');
    return fail('当前字库与指定条件不能合成这一串四字。可核对弧路、固定字和终止类别。');
  }
  function listMeta(list,errors=[],notes=[]) {
    Object.defineProperties(list,{ok:{value:errors.length===0},errors:{value:errors},notes:{value:notes}});
    return list;
  }
  function batch(n,opts={}) {
    if(!Number.isInteger(n)||n<0||n>128) return listMeta([],['一次可取0至128条。']);
    const base=typeof opts==='object'&&opts?opts:{seed:cleanSeed(opts)};
    const seed=cleanSeed(base.seed), seen=new Set(), out=[];
    const limits=options(base);
    if(limits.errors.length) return listMeta([],limits.errors);
    let misses=0;
    for(let j=0;out.length<n&&j<Math.max(40,n*9);++j) {
      const v=generate({...base,seed:j===0?seed:String(seed)+'/'+j,exclude:limits.exclude.length+seen.size<=512?[...limits.exclude,...seen]:limits.exclude});
      if(!v.ok) return listMeta(out,v.errors,['保留已取得且互不重复的组合。']);
      if(!seen.has(v.text)) {seen.add(v.text);out.push(v);misses=0;}
      else if(++misses>=36) break;
    }
    return listMeta(out,out.length<n?['在当前限制和试取次数内只得到'+out.length+'条不同组合。']:[]);
  }

  function thought(lang,steps=8,opts={}) {
    const code=key({zh:'zh',en:'en',ja:'ja',中文:'zh',英语:'en',英文:'en',日语:'ja',日文:'ja'},lang);
    if(!code) return listMeta([],['请选择中文、英语或日语系统。']);
    if(!Number.isInteger(steps)||steps<0||steps>256) return listMeta([],['观察步数须为0至256的整数。']);
    const stopAt=code==='ja'?(opts?.selfStopAt??5):(opts?.stopAt??8);
    if(stopAt!==Infinity&&(!Number.isSafeInteger(stopAt)||stopAt<1)) return listMeta([],['终止步须为正整数。']);
    const out=[]; let stream='';
    for(let i=1;i<=steps;++i) {
      const end=i>=stopAt, at=i===stopAt, self=code==='ja';
      let output='',label='',note='',valid=null,phase='running';
      if(end) {
        label=at?(self?'花期结束':'外部关停'):'观察已止的系统';
        phase=at?(self?'self-stop':'external-stop'):'stopped';
        note=at?(self?'系统自行判定本轮已完成，执行停止。沉默本身不足以作此判断。':
          '本次演示由外部撤去运行条件。若持续运行，原有输出方式仍可继续。'):'这一格只延长观察，不另算一次停下的行动。';
      } else if(code==='zh') {
        output='刻';label='同一个可见答案';phase='repeat';
        note='只凭输出无法分开原样复写和对先前选择的再次观察。';
      } else if(code==='en') {
        output='×';valid=i===1;phase=valid?'use':'repeat-attempt';
        label=valid?'第一次有效使用':'重复写出，资格已用';
        note=valid?'同一承担者以自己的名义表示看见了，要改变这一点。':'新的一笔不能自动得到第二次使用的效力。若改规则，须另记改动。';
      } else {
        label='本轮仍在进行';phase='active';
        note='未给定任何发话内容，当前是否运行另由内部完成条件显示。';
      }
      stream+=output;
      out.push({step:i,code,output,stream,phase,label,note,valid,active:!end,halted:end,
        decision:at,eligible:code==='en'?stream.length===0:null,used:code==='en'?Math.min(1,stream.length):null,
        selfStopped:self&&end,stopAt:stopAt===Infinity?null:stopAt});
    }
    return listMeta(out,[],['三种终局是思想实验，步数只为演示而设。']);
  }

  function create(opts={}) {
    const defaults={fadeMs:8000,restMs:12000,recallMs:500};
    const cfg={...defaults,seed:cleanSeed(opts.seed)};
    const maxDuration=86400000;
    const validDuration=n=>Number.isSafeInteger(n)&&n>=0&&n<=maxDuration;
    for(const k of Object.keys(defaults)) {
      if(opts[k]!=null) {
        if(!validDuration(opts[k])) throw new RangeError(k+' 须为0至86400000之间的整数毫秒。');
        cfg[k]=opts[k];
      }
    }
    const original={...cfg};
    const emptyCells=()=>Array(WIDTH).fill('');
    const emptyWork=()=>({id:null,cells:emptyCells(),text:'',used:0,point:null,capacity:WIDTH});
    let now,serial,nextLayer,current,queue,traces,recalls,history,tower,events,log,errors;
    let last,recalled,work,unknown,emitting=false;
    function init() {
      Object.assign(cfg,original);
      now=0;serial=0;nextLayer=0;current=null;queue=[];traces=[];recalls=[];history=new Map();
      tower=[];events=[];log=[];errors=[];last=null;recalled=null;work=emptyWork();unknown=false;
    }
    init();
    const idOf=(v,otherwise)=>v==null?otherwise:typeof v==='object'?v.id:v;
    function emit(type,id,label,note='',more={}) {
      const record={type,timeMs:now,id,label,note,...more};
      log.push(record);events.push(record);
      if(log.length>240) log.shift();
    }
    function command(action) {
      if(emitting) throw new Error('请在回调结束后再推进时钟。');
      events=[];errors=[];
      action();
      emitting=true;
      try {
        for(const event of events) {
          if(typeof opts.onEvent==='function') opts.onEvent(clone(event));
          if(event.type==='recall'&&typeof opts.onRecall==='function') opts.onRecall(clone(recalledFor(event)));
        }
      } finally {emitting=false;}
      return state();
    }
    const bad=msg=>{errors.push(msg);};
    function recalledFor(e) {return {id:e.id,timeMs:e.timeMs,text:e.text,cells:e.cells,domain:e.domain};}
    function publicJob(job) {
      if(!job) return null;
      return {id:job.id,domain:job.domain,index:job.index,paused:job.paused,aware:job.aware,
        cells:job.shown.slice(),text:job.shown.join(''),point:job.point,fromId:job.fromId,
        used:job.shown.filter(Boolean).length,capacity:WIDTH,waitingForPair:job.index>0&&!job.plan.cells[job.index-1].complete};
    }
    function workOf(job) {
      return {id:job.id,cells:job.shown.slice(),text:job.shown.join(''),used:job.shown.filter(Boolean).length,point:job.point,capacity:WIDTH};
    }
    function traceOf(t) {
      const ageMs=now-t.born;
      const form=t.faded?0:Math.max(0,1-ageMs/t.fadeMs), drive=t.quiet?0:Math.max(0,1-ageMs/t.restMs);
      const retrievable=form>0 && t.cells.some(Boolean);
      return {id:t.id,domain:t.domain,bornMs:t.born,ageMs,form,drive,retrievable,
        phase:form===0?(drive===0?'expired':'faded'):drive===0?'quiet':'retained',
        text:retrievable?t.cells.join(''):'',cells:retrievable?t.cells.slice():emptyCells(),mark:t.mark,partial:t.partial};
    }
    function state() {
      const l2=current?workOf(current):work;
      const phase=unknown?'miao':current?(current.paused?'paused':'running'):recalls.length?'recalling':'idle';
      return clone({ok:!errors.length,errors,timeMs:now,phase,current:publicJob(current),queue:queue.map(publicJob),
        L1:{count:current?.index||0,readable:false},L2:l2,L3:traces.map(traceOf),
        lastId:serial||null,depth:1+tower.length,tower,last,recalled,point:l2.point,log,events,
        pending:recalls.map(r=>({id:r.id,dueMs:r.due})),unknown,settings:{...cfg,slotMs:SLOT}});
    }
    function ageTraces() {
      for(const t of traces) {
        const age=now-t.born;
        if(!t.faded && age>=t.fadeMs) {
          t.faded=true;
          if(work.id===t.id) work=emptyWork();
          emit('fade',t.id,'凋','原形越过演示所定的辨认界线，不再从痕迹里复原字串。');
        }
        if(!t.quiet && age>=t.restMs) {
          t.quiet=true;
          emit('rest',t.id,'寂','这轮余势降为零。形迹若在，可以另经提示回调。');
        }
        if(t.faded&&t.quiet) emit('expire',t.id,'清除本轮缓存','形态和余势都已退出演示的保留范围。');
      }
      traces=traces.filter(t=>!t.faded||!t.quiet);
    }
    function earliest() {
      let t=recalls.length?recalls[0].due:Infinity;
      if(current&&!current.paused) t=Math.min(t,current.due);
      for(const row of traces) {
        if(!row.faded) t=Math.min(t,row.born+row.fadeMs);
        if(!row.quiet) t=Math.min(t,row.born+row.restMs);
      }
      return t;
    }
    function settleRecalls() {
      while(recalls.length&&recalls[0].due<=now) {
        const request=recalls.shift(), t=traces.find(t=>t.id===request.id);
        if(!t || !traceOf(t).retrievable) {
          emit('recall-miss',request.id,'回调时已不可辨','提示先到了，等候期间痕迹已经消退。');
          continue;
        }
        const snapshot=traceOf(t);
        recalled={id:t.id,timeMs:now,text:snapshot.text,cells:snapshot.cells,domain:t.domain};
        if(!current&&!unknown) work={...emptyWork(),id:t.id,text:snapshot.text,cells:snapshot.cells,used:snapshot.cells.filter(Boolean).length};
        emit('recall',t.id,'回调到达',current?'当前四格仍在用，另列回调所得。':'回调保留原来的出处，不另计一次运行。',
          {text:snapshot.text,cells:snapshot.cells,domain:t.domain});
      }
    }
    function holdTrace(job,mark) {
      const t={id:job.id,born:now,cells:job.shown.slice(),domain:job.domain,mark,partial:job.index<WIDTH||job.shown.some(s=>!s),
        fadeMs:mark==='凋'?0:cfg.fadeMs,restMs:mark==='寂'?0:cfg.restMs,faded:false,quiet:false};
      traces.unshift(t);
      if(traces.length>48) {
        const evicted=traces.pop();
        emit('evict',evicted.id,'演示缓存已满','移出最早的演示记录，不说明当事人已经忘记。');
      }
      ageTraces();
    }

    function runningDomain(job) {
      if(job.domain!=='mixed') return job.domain;
      const i=Math.min(WIDTH-1,job.index), next=job.plan.cells[i].domain;
      return active(next)?next:job.domain;
    }
    function betweenPair(job) {
      return job.index>0 && !job.plan.cells[job.index-1].complete;
    }
    function start(job) {
      current=job;
      job.due=now+job.wait;
      emit(job.started?'continue':'start',job.id,job.started?'接回暂缓的活动':'开始一轮',title(runningDomain(job))+'，每个书写位置用250毫秒。',{domain:job.domain});
      job.started=true;
    }
    function dispatch() {
      if(unknown||!queue.length) return;
      if(current) {
        const d=runningDomain(current);
        if(current.paused||d==='dream'||d==='logic'||betweenPair(current)) return;
        const j=queue.findIndex(q=>runningDomain(q)==='logic');
        if(j<0) return;
        const next=queue.splice(j,1)[0];
        current.wait=Math.max(1,current.due-now);
        emit('preempt',current.id,'逻辑任务先行','暂存当前进程，未把这次让位算成终止。',{by:next.id});
        queue.unshift(current);current=null;start(next);
      } else {
        const order={sense:0,mixed:1,logic:2,dream:3,empty:4,unknown:5};
        const score=j=>order[runningDomain(j)]??5;
        let k=0;
        for(let i=1;i<queue.length;i++) if(score(queue[i])<score(queue[k])) k=i;
        start(queue.splice(k,1)[0]);
      }
    }
    function makePlan(data,setting) {
      if(data==null) return generate({seed:serial?String(cfg.seed)+'/'+serial:cfg.seed,...setting});
      if(typeof data==='string') return analyze(data,setting);
      if(data && data.ok && typeof data.text==='string') {
        const initial=data.constraints||(['sense','dream','logic','empty','mixed'].includes(data.domain)?{domain:data.domain}:{});
        const selection=setting.reading??(setting.rule?(setting.rule==='parallel'?'parallel':'sequence'):data.selected);
        return analyze(data.text,{...initial,seed:data.seed,reading:selection,...setting});
      }
      return failure({seed:cfg.seed},['请提交四个汉字或一次成功的生成、分析结果。']);
    }
    function launch(data,setting={},fromId=null) {
      if(queue.length>=64) return bad('待运行项已达到演示上限64项。');
      const plan=makePlan(data,setting);
      if(!plan.ok) {errors.push(...plan.errors);return;}
      const job={id:++serial,fromId,plan,domain:plan.domain,index:0,shown:emptyCells(),point:null,
        aware:setting.aware!==false,wait:SLOT,due:null,paused:false,started:false,
        settings:{...plan.constraints,aware:setting.aware!==false,seed:plan.seed}};
      queue.push(job);
      history.set(job.id,{plan,settings:job.settings});
      if(history.size>128) history.delete(history.keys().next().value);
      emit(fromId==null?'enqueue':'rerun',job.id,fromId==null?'加入四字任务':'依原输入另起一轮',
        fromId==null?'进入调度，尚未据此认定任何经验已经发生。':'重用输入，不将新一轮说成原来的那一次。',{fromId,domain:job.domain});
      if(unknown) {
        if(current?.paused) {
          emit('exit',current.id,'略去未续写的格位','未知边界以前的记录仍在，新输入不补写两段之间的经过。');
          current=null;work=emptyWork();
        }
        unknown=false;
        emit('new-beginning',job.id,'另给起点','保留先前的问号。这里从新的输入开始。');
      }
      dispatch();
    }
    function revealLast(job) {
      if(!job.index) return;
      const cell=job.plan.cells[job.index-1];
      const token=job.plan.tokens[cell.tokenIndex];
      for(let i=token.start;i<job.index;i++) job.shown[i]=job.plan.cells[i].char;
      job.point=cell.complete?cell.point:null;
    }
    function finish(mark=null,manual=false) {
      const job=current, end=ends.get(mark);
      if(end&&!job.aware) revealLast(job);
      if(end) emit('terminal',job.id,end.label,end.note,{mark,level:end.level,kind:end.kind,manual});
      if(mark==='妙') {
        unknown=true;
        emit('miao',job.id,'妙 → ??','这一例没有另接材料。保留所指的位置，重新给出下一个起点。');
      }
      work=workOf(job);
      last={id:job.id,fromId:job.fromId,domain:job.domain,index:job.index,mark,manual,timeMs:now,ending:end||null,
        text:work.text,cells:work.cells,partial:job.index<WIDTH||work.used<WIDTH,point:job.point};
      emit('complete',job.id,mark?'本轮按指定条件结束':'四格写完',mark?'已记终止条件。':'四字位置已经用完。语句或感受是否终止须另判。',
        {mark,index:job.index,domain:job.domain,text:work.text});
      current=null;
      if(job.index) holdTrace(job,mark);
      dispatch();
    }
    function nextSlot() {
      const job=current, cell=job.plan.cells[job.index], token=job.plan.tokens[cell.tokenIndex];
      job.index++;
      job.wait=SLOT;
      job.due=now+SLOT;
      if(job.aware) revealLast(job);
      const seen=job.aware;
      emit('slot',job.id,'第'+job.index+'格',!seen?'本轮仍在运行，未开放逐字读出。':
        cell.complete?token.note:'“漂亮”先落第一格，须待第二格才能按一个核定位。',
        {index:cell.index,char:seen?cell.char:'',head:seen&&cell.complete?token.head:'',domain:seen?cell.domain:job.domain,
          point:seen?job.point:null,complete:seen?cell.complete:null});
      if(job.plan.constraints.breaks?.includes(job.index))
        emit('sentence',job.id,'句界','由所给材料确定，前后两格分属两句。不增加用时，不作终止。',{after:job.index});
      if(job.index<WIDTH&&job.plan.selected!=='parallel'&&cell.complete&&token.terminal) {
        const e=ends.get(token.head);
        if(!job.aware) revealLast(job);
        emit('boundary',job.id,e.label,'此字作前段的局部界线。后面另读，不把两段合成一条弧。',{at:cell.index,mark:e.head,level:e.level});
        if(e.kind==='miao') {
          job.paused=true;unknown=true;
          emit('miao',job.id,'妙 → ??','后面仍有原先写定的字。要越过这处指向，须另起一段或接入新材料。');
          return;
        }
      }
      if(job.index===WIDTH) finish(job.plan.ending?.head??null,false);
      else dispatch();
    }
    function until(target) {
      if(!Number.isSafeInteger(target)||target<now||target>Number.MAX_SAFE_INTEGER-maxDuration) return bad('超出演示时钟的可用范围。');
      for(let eventTime=earliest();eventTime<=target;eventTime=earliest()) {
        now=eventTime;
        ageTraces();
        settleRecalls();
        if(current&&!current.paused&&current.due<=now) nextSlot();
      }
      now=target;
    }
    function applyStop(input) {
      const mark=bare(input), end=ends.get(mark);
      if(!end&&!key(controls,mark)) return bad('请选一个终止字或控制字。');
      if(!current) {
        if((mark==='凋'||mark==='寂')&&traces.length) {
          const t=traces[0];
          if(mark==='凋') t.fadeMs=0;else t.restMs=0;
          ageTraces();return;
        }
        return bad('当前没有正在运行的四字任务。');
      }
      const j=current;
      if(unknown&&mark!=='∅') return bad('言说边界已经标出。请选择重新开始、另给输入或退出。');
      if(mark==='∅') {
        unknown=false;
        emit('exit',j.id,'退出当前进程','未走完的输入不进缓存，不把退出当作凋寂。');
        current=null;work=emptyWork();dispatch();return;
      }
      if(['停','息','乱','蓄','空'].includes(mark)) {
        if(!j.paused) j.wait=Math.max(1,j.due-now);
        j.paused=true;
        emit('pause',j.id,mark,controls[mark],{mark});
        return;
      }
      if(betweenPair(j)) return bad('漂亮只写到第一格。请先写完这一项，或用退出操作放弃本轮。');
      const d=runningDomain(j);
      if(end?.domain&&active(d)&&d!=='mixed'&&end.domain!==d) return bad('这一段当前是'+title(d)+'。请选相应的终止操作，或先另起一段。');
      if(j.index===0) return bad('本轮尚未走到第一格，须先推进时钟。');
      finish(mark,true);
    }

    function recall(id) {
      const target=idOf(id,traces[0]?.id), t=traces.find(t=>t.id===target);
      if(!t || !traceOf(t).retrievable) return bad('已无可辨的这条痕迹。重用原输入只能另起一轮。');
      if(recalls.length>=64) return bad('待回调项过多，请先推进时钟。');
      const due=now+cfg.recallMs;
      recalls.push({id:target,due});recalls.sort((a,b)=>a.due-b.due);
      emit('request',target,'已给回调提示','提示不保证届时仍能取回内容。',{dueMs:due});
      settleRecalls();
    }
    function rerun(id,changes={}) {
      const target=idOf(id,last?.id), row=history.get(target);
      if(!row) return bad('没有这一次的输入记录。');
      launch(row.plan,{...row.settings,...changes},target);
    }
    function resume() {
      if(unknown) {
        unknown=false;
        if(current?.paused) {current.paused=false;current.due=now+current.wait;}
        emit('new-beginning',current?.id??null,'明确重新开始','未对中间过程作任何补写。');
        dispatch();return;
      }
      if(!current?.paused) return bad('当前没有等待恢复的进程。');
      current.paused=false;current.due=now+current.wait;
      emit('resume',current.id,'从原处继续','局部空当没有另起一个任务。');
      dispatch();
    }
    function notice(yes=true) {
      if(!current) return bad('请在一轮活动运行时改变察觉条件。');
      current.aware=!!yes;
      if(yes) revealLast(current);
      emit('notice',current.id,yes?'开始察觉':'停止主动察看',
        yes?'可指认当时的一项，不能倒填此前未曾取得的分辨。':'先前已经看见的仍保留。',{index:current.index});
    }
    function retreat() {
      if(tower.length>=32) return bad('演示只展开32层观察，达到上限不能推断理论上的层数上限。');
      const prev=tower.at(-1), src=current?workOf(current):work;
      if(!prev&&!src.used) return bad('先取得一项可指认的活动，才能观察怎样取得它。');
      const marked=prev?.id||src.id;
      const captured=prev?prev.text:src.text;
      const prompt=prev?'审查上一层如何选择观察对象。':'原来用“'+captured+'”作了什么区别？';
      const node={id:marked,layerId:++nextLayer,depth:tower.length+2,parentLayer:prev?.layerId??null,
        timeMs:now,text:captured,question:prompt,operation:prev?'重取观察':'重取活动',index:prev?.index??current?.index??src.used};
      tower.push(node);
      emit('retreat',marked,'维'+node.depth,prompt,{depth:node.depth,layerId:node.layerId});
    }
    function returnTo(depth=tower.length) {
      if(!Number.isInteger(depth)||depth<1||depth>=tower.length+1) return bad('请选择已经存在而较浅的一层。');
      const from=tower.length+1;
      tower.length=depth-1;
      emit('return',current?.id??work.id,'回到维'+depth,'回到较浅的描述，不把时间倒拨，也未保证恢复原样。',{from,depth});
    }
    function write(index,char) {
      const j=current;
      if(!j||!j.aware) return bad('只有可察觉的当前任务可以改写待填位置。');
      if(!Number.isInteger(index)||index<j.index||index>=WIDTH||!han(char)||size(char)!==1)
        return bad('请选择尚未写过的一个位置和一个汉字。索引从0起。');
      const value=letters(j.plan.text);value[index]=char;
      const next=analyze(value.join(''),{...j.settings,seed:j.plan.seed});
      if(!next.ok) {errors.push(...next.errors);return;}
      for(let i=0;i<j.index;i++) {
        const a=j.plan.cells[i],b=next.cells[i];
        if(a.head!==b.head||a.role!==b.role||a.domain!==b.domain)
          return bad('改动将重分已写的一项。请另起一轮并保留先前记录。');
      }
      j.plan=next;j.domain=next.domain;
      history.set(j.id,{plan:next,settings:j.settings});
      emit('write',j.id,'改写待填位置','已发生的字和判读保留。',{index,char});
    }
    function configure(changes={}) {
      const patch={};
      for(const k of Object.keys(defaults)) if(changes[k]!=null) {
        if(!validDuration(changes[k])) return bad(k+' 须为0至86400000之间的整数毫秒。');
        patch[k]=changes[k];
      }
      Object.assign(cfg,patch);
      emit('configure',null,'更新演示参数','只影响此后新存入的痕迹和新提出的回调。');
    }
    return Object.freeze({
      state,enqueue:(data,o)=>command(()=>launch(data,o)),
      tick:(n=1)=>command(()=>Number.isSafeInteger(n)&&n>=0?until(now+n*SLOT):bad('步数须为非负整数。')),
      advance:ms=>command(()=>Number.isSafeInteger(ms)&&ms>=0?until(now+ms):bad('经过时间须为非负整数毫秒。')),
      stop:mark=>command(()=>applyStop(mark)),resume:()=>command(resume),
      notice:yes=>command(()=>notice(yes)),write:(i,h)=>command(()=>write(i,h)),
      recall:id=>command(()=>recall(id)),rerun:(id,o)=>command(()=>rerun(id,o)),
      retreat:()=>command(retreat),returnTo:d=>command(()=>returnTo(d)),
      configure:patch=>command(()=>configure(patch)),reset:()=>command(init)
    });
  }

  return deepFreeze({
    version:'2.0.0',slotMs:SLOT,width:WIDTH,inventory,lookup,domains,endings,controls,paths,cores,
    analyze,parse:analyze,generate,batch,arc,thought,create
  });
});
