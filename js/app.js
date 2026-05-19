// 周易问卦 - 主应用 v4.0
const TOTAL_Q=48, QPD=8;
let cq=0, answers=new Array(TOTAL_Q).fill(null), userHex=null, userDS=null;
let soundOn=false;

// ===== 音效 =====
function toggleSound(){soundOn=!soundOn;const b=document.getElementById('sound-btn');b.textContent=soundOn?'🔊':'🔇';}
function playSound(freq,dur){if(!soundOn)return;try{const ctx=new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(0.1,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+dur);o.start(ctx.currentTime);o.stop(ctx.currentTime+dur);}catch(e){}}

// ===== 屏幕切换 =====
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));const t=document.getElementById('screen-'+id);if(t){t.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}}

function startQuiz(){cq=0;answers=new Array(TOTAL_Q).fill(null);userHex=null;userDS=null;showScreen('quiz');renderQuestion();}

// ===== 起卦动画 =====
function showQigua(cb){showScreen('calc');playSound(220,0.5);setTimeout(()=>playSound(330,0.5),500);setTimeout(()=>playSound(440,0.8),1000);const c=document.getElementById('screen-calc');c.innerHTML='<div class="calculating"><div style="font-size:60px;margin-bottom:20px;animation:pulse 0.8s ease infinite;">☯</div><p class="calc-text" style="font-size:18px;color:var(--gold);">演算卦象中……</p><p style="color:var(--text-secondary);font-size:14px;margin:8px 0;">太极生两仪 · 两仪生四象 · 四象生八卦</p><div style="display:flex;justify-content:center;gap:4px;margin-top:24px;"><div class="qigua-coin">⚊</div><div class="qigua-coin">⚋</div><div class="qigua-coin">⚊</div></div><p style="color:var(--text-muted);font-size:12px;margin-top:16px;" id="qigua-text">三枚铜钱，演绎天地造化</p></div>';let p=0;const coins=['⚊','⚋','⚊','⚋','⚊','⚋'];const phrases=['三枚铜钱，演绎天地造化','阴阳交错，卦象渐显……','六爻定位，本卦将成……','天地定位，山泽通气……','雷风相薄，水火不相射……','八卦相荡，鼓之以雷霆……','润之以风雨，日月运行……','一阴一阳之谓道……'];const iv=setInterval(()=>{p++;document.querySelectorAll('.qigua-coin').forEach((el,i)=>{el.textContent=coins[(p+i)%6];el.style.transform='rotateY('+((p+i)*60)+'deg)';});const t=document.getElementById('qigua-text');if(t)t.textContent=phrases[Math.min(p,phrases.length-1)];if(p>=8){clearInterval(iv);setTimeout(cb,600);}},350);}

// ===== 渲染题目（4选项渐变版）=====
const OPT_CLASSES=['opt-yin-strong','opt-yin-mild','opt-yang-mild','opt-yang-strong'];const OPT_LABELS=['纯阴','偏阴','偏阳','纯阳'];
function renderQuestion(){const q=QUIZ_QUESTIONS[cq];const wd=(cq%QPD)+1;const pct=(cq/TOTAL_Q*100).toFixed(0);document.getElementById('progress-bar').style.width=pct+'%';document.getElementById('progress-label').textContent='第 '+(cq+1)+' / '+TOTAL_Q+' 问';document.getElementById('dimension-label').textContent=DIMENSION_NAMES[q.dimension];document.getElementById('dimension-tag').textContent=DIMENSION_NAMES[q.dimension];const cont=document.getElementById('question-container');cont.innerHTML='';const card=document.createElement('div');card.className='question-card';card.innerHTML='<div class="question-number">'+DIMENSION_NAMES[q.dimension]+' · 第'+wd+'问 <span style="float:right;color:var(--text-muted);font-size:11px;cursor:pointer;" onclick="reviewAnswers()">📋 查看已答</span></div><div class="question-text">'+q.text+'</div><div class="question-options"></div>';const od=card.querySelector('.question-options');q.options.forEach((opt,i)=>{const btn=document.createElement('button');btn.className='option-btn '+OPT_CLASSES[i];if(answers[cq]===opt.value)btn.classList.add('selected');btn.innerHTML='<span class="option-marker">'+(answers[cq]===opt.value?'✓':'')+'</span><span>'+opt.text+'</span><span class="option-label">'+OPT_LABELS[i]+'</span>';btn.addEventListener('click',()=>selectOption(opt.value));od.appendChild(btn);});cont.appendChild(card);document.getElementById('btn-prev').style.visibility=cq>0?'visible':'hidden';const nb=document.getElementById('btn-next');nb.disabled=answers[cq]===null;nb.textContent=cq===TOTAL_Q-1?'起卦演算 ✨':'下一问 →';}

// ===== 查看已答题 =====
function reviewAnswers(){const list=answers.map((a,i)=>{if(a===null)return null;const q=QUIZ_QUESTIONS[i];const opt=q.options.find(o=>o.value===a);return{num:i+1,dim:q.label,text:q.text.substring(0,20)+'…',ans:opt?opt.text.substring(0,15)+'…':'?',val:a};}).filter(x=>x!==null);if(list.length===0){showToast('还没有回答任何题目');return;}let rHTML='<div style="max-height:60vh;overflow-y:auto;">';rHTML+='<p style="color:var(--text-muted);font-size:12px;margin-bottom:12px;">已答 '+list.length+' / '+TOTAL_Q+' 题（点击跳转）</p>';list.forEach(item=>{rHTML+='<div style="background:var(--bg-secondary);padding:8px 12px;margin-bottom:4px;border-radius:6px;cursor:pointer;font-size:12px;" onclick="goToQuestion('+(item.num-1)+');closeModal();"><span style="color:var(--gold);">#'+item.num+'</span> <span style="color:var(--text-secondary);">'+item.ans+'</span></div>';});rHTML+='</div>';const modal=document.getElementById('payment-modal');document.getElementById('pay-panel').innerHTML=rHTML;document.getElementById('code-panel').style.display='none';document.getElementById('tab-pay').textContent='📋 已答列表';document.getElementById('tab-code').style.display='none';modal.style.display='flex';}
function goToQuestion(idx){cq=idx;document.getElementById('payment-modal').style.display='none';document.getElementById('tab-code').style.display='';document.getElementById('tab-pay').textContent='💰 扫码支付';showScreen('quiz');renderQuestion();}

function selectOption(v){answers[cq]=v;renderQuestion();}
function prevQuestion(){if(cq>0){cq--;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}}
function nextQuestion(){if(answers[cq]===null)return;if(cq<TOTAL_Q-1){cq++;renderQuestion();window.scrollTo({top:0,behavior:'smooth'});}else calculateResult();}

// ===== 计算 =====
function calculateResult(){showQigua(()=>{let yb='';userDS=[];for(let d=0;d<6;d++){let yc=0,ta=0;for(let i=d*QPD;i<(d+1)*QPD;i++){if(answers[i]!==null){ta++;yc+=answers[i];}}const pct=Math.round(yc/(ta*3)*100);const iy=pct>=50;yb=(iy?'1':'0')+yb;userDS.push({name:DIMENSION_NAMES[d],yangLabel:DIMENSION_YANG[d],yinLabel:DIMENSION_YIN[d],pct,isYang:iy,yangCount:yc,totalAns:ta});}userHex=HEXAGRAMS.find(h=>h.binary===yb)||HEXAGRAMS[0];recordTest();setTimeout(()=>showResult(userHex.id),400);});}

// ===== 变卦 =====
function getChangingHex(){if(!userDS)return null;let md=100,cd=0;userDS.forEach((d,i)=>{const dist=Math.abs(d.pct-50);if(dist<md){md=dist;cd=i;}});const binary=userHex.binary.split('');const ov=binary[cd];binary[cd]=ov==='1'?'0':'1';const nb=binary.join('');const ch=HEXAGRAMS.find(h=>h.binary===nb);return{hexagram:ch,changedDim:5-cd,dimName:DIMENSION_NAMES[cd],from:ov==='1'?'阳':'阴',to:ov==='1'?'阴':'阳',dimIndex:cd};}

// ===== 六爻精解 =====
function getYaoText(di,isYang,score){const iy=[{strong:'初爻阳盛，如潜龙腾渊——生命力蓬勃外放，是天生的开创者。这股力量让你在人群中自然成为焦点，但也需收敛锋芒。',mixed:'初爻阳中有阴——生命力时强时弱，如春日乍暖还寒。你需在"冲"与"守"之间找到节奏。',weak:'初爻阳力待发——行动力从被动向主动过渡，这是关键的蜕变期。'},{strong:'二爻阳盛，如明镜高悬——思维清晰有力，善逻辑分析。大脑是精密仪器，但偶尔让心做决定又何妨。',mixed:'二爻阴阳相济——理性与感性交替主导。既能冷静分析，又能温暖共情，难得的"全脑"人才。',weak:'二爻阳中带柔——思维正从感性向理性发展，如黎明前的微光，值得耐心等待。'},{strong:'三爻阳盛，如日中天——社交中自信从容，善连接人心。存在感很强，但不必一直照亮别人。',mixed:'三爻阴阳调和——热闹与安静间自如切换。既懂"入世"也懂"出世"，这是极高的人际智慧。',weak:'三爻阳象初显——正从内敛走向开放，每一步都值得庆祝。不急于成焦点，先享受连接。'},{strong:'四爻阳盛，如利剑出鞘——决策果断行动迅速，天生执行者。但剑出必见血，有些决定可慢一点。',mixed:'四爻阴阳参半——果断与谨慎间徘徊。不是犹豫，而是在寻找最佳出手时机。',weak:'四爻阳力待发——决断力在积蓄。谨慎是好，但有时"先跳再学游泳"比"想一万遍"有效。'},{strong:'五爻阳盛，如飞龙在天——格局宏大心怀天下。天生"看远方"的人，但脚下路也需一步步走。',mixed:'五爻阴阳相荡——仰望星空的胸怀+脚踏实地的务实。在理想与现实间找到最佳路径。',weak:'五爻阳辉初现——格局正从微观向宏观扩展，如登山——越高越见广阔。'},{strong:'上爻阳盛，如亢龙——追求建功立业留印记。但最高成就不是征服世界而是征服自己。',mixed:'上爻阴阳和合——"建业"与"修道"间寻求平衡。要事功也要境界。',weak:'上爻阳德渐长——从内心修炼走向外在实践。内圣才能外王，修行之路正展开。'}];const inY=[{strong:'初爻阴盛，如大地含藏——生命力内敛深沉，不张扬却厚实无比。"不鸣则已一鸣惊人"。',mixed:'初爻阴中带阳——内在力量被唤醒。有时冲动有时沉静——都是你，接纳这种双面性。',weak:'初爻阴力待深——可能在"想冲"和"想守"间矛盾。答案不在选哪边，在让两边对话。'},{strong:'二爻阴盛，如幽谷回响——用感受理解世界，直觉最可靠。别人用脑分析，你用心感知。',mixed:'二爻阴中有阳——感性是底色，也在学习用理性验证直觉。判断既温暖又可靠。',weak:'二爻阴力待深——直觉力等待更深开发。多给自己安静时间，让内心声音更清晰。'},{strong:'三爻阴盛，如月映深潭——人际中沉静深邃，不急于表达却处处用心。沉默不是空白，是最好的倾听。',mixed:'三爻阴中有光——安静外表下一颗温暖的心。适时表达让魅力翻倍——你的声音值得被听见。',weak:'三爻阴象初定——学习在独处与社交间找舒适位。不必勉强成为别人，安静就是力量。'},{strong:'四爻阴盛，如磐石不移——决策稳健思虑周全。不轻易出手，一旦决定不回头。这种"重"是最大资本。',mixed:'四爻阴中蓄阳——谨慎之下暗藏果断。情况明朗时决策速度惊人——你只是在等正确时机。',weak:'四爻阴力未满——谨慎有时让你错过。设"决策deadline"——过了时间不管想没想清都行动。'},{strong:'五爻阴盛，如沃土深耕——关注细节重视当下，每步都扎实。不是飞天龙，是大地最坚实行者。',mixed:'五爻阴中有天——既能深耕当下也能抬头看天。"上下兼顾"既现实又有远见。',weak:'五爻阴中待升——从细节丛林中找通往远方的路。偶尔放下手头事问自己：五年后想在哪？'},{strong:'上爻阴盛，如得道隐者——追求内心圆融精神超脱。真正成功不是别人看到的，是自己感受到的。',mixed:'上爻阴中有阳——心灵修炼和世间践行间游走。既想逍遥天地，也想留痕迹——两者可兼得。',weak:'上爻阴德初萌——精神追求在觉醒。路漫长但已迈出第一步。享受过程别只盯终点。'}];const t=isYang?iy:inY;let lvl;if(score>=80||score<=20)lvl='strong';else if(score>=65||score<=35)lvl='mixed';else lvl='weak';return{text:t[di][lvl],level:lvl};}

// ===== 五行雷达（SVG）=====
function drawWuxingRadar(hex){const wm={乾:'金',兑:'金',离:'火',震:'木',巽:'木',坎:'水',艮:'土',坤:'土'};const wv={金:0.8,木:0.6,水:0.5,火:0.7,土:0.65};const wc={金:'#e0c878',木:'#78c878',水:'#78a8e0',火:'#e07878',土:'#c8a060'};const main=wm[hex.upper]||'金';const second=wm[hex.lower]||'土';const names=['金','木','水','火','土'];const vals=names.map(n=>{if(n===main)return wv[n]+0.15;if(n===second)return wv[n]+0.05;return wv[n]-0.1;});vals.forEach((v,i)=>{if(v>1)vals[i]=1;if(v<0.1)vals[i]=0.1;});return{values:vals,names,colors:wc,main,second};}

// ===== 稀有度 =====
function getRarity(hexId){const tiers=['极其稀有（前5%）','较为稀有（前20%）','常见（中间50%）','普遍（后25%）'];const idx=hexId<=3?0:hexId<=13?1:hexId<=48?2:3;return tiers[idx];}

// ===== 历史记录 =====
function saveToHistory(){try{let hist=JSON.parse(localStorage.getItem('yj_history')||'[]');hist.unshift({id:userHex.id,name:userHex.name,unicode:userHex.unicode,tagline:userHex.tagline,time:new Date().toLocaleString('zh-CN'),scores:userDS});if(hist.length>3)hist=hist.slice(0,3);localStorage.setItem('yj_history',JSON.stringify(hist));}catch(e){}}
function loadHistory(){try{return JSON.parse(localStorage.getItem('yj_history')||'[]');}catch(e){return[];}}

// ===== 渲染结果 =====
function showResult(hexId){const hex=HEXAGRAMS.find(h=>h.id===hexId)||HEXAGRAMS[0];const isPaid=isPremium();showScreen('result');const cont=document.getElementById('result-content');const wm={乾:'金',兑:'金',离:'火',震:'木',巽:'木',坎:'水',艮:'土',坤:'土'};const wc={金:'#e0c878',木:'#78c878',水:'#78a8e0',火:'#e07878',土:'#c8a060'};const wxD={金:'刚毅果断，善于决断',木:'生机勃勃，富有创造力',水:'智慧深沉，善于变通',火:'热情奔放，富有感染力',土:'稳重厚实，善于承载'};const ln={金:[4,9],木:[3,8],水:[1,6],火:[2,7],土:[5,0]};const ld={金:'西',木:'东',水:'北',火:'南',土:'中'};const mw=wm[hex.upper]||'金';const sw=wm[hex.lower]||'土';const yaoNames=['上爻','五爻','四爻','三爻','二爻','初爻'];let hl='<div class="hex-lines">';for(let i=0;i<6;i++){const iy=hex.binary[i]==='1';hl+='<div class="hex-line" title="'+yaoNames[i]+': '+(iy?'阳爻':'阴爻')+'">';if(iy)hl+='<div class="hex-line-seg"></div>';else hl+='<div class="hex-line-seg broken"></div><div class="hex-line-seg gap"></div><div class="hex-line-seg broken"></div>';hl+='</div>';}hl+='</div>';

// 六维
let dh='<div class="dimension-grid">';userDS.forEach(d=>{dh+='<div class="dimension-item"><div class="dim-label">'+d.name+'</div><div class="dim-value">'+(d.isYang?d.yangLabel:d.yinLabel)+'</div><div class="dimension-bar"><div class="dimension-bar-fill '+(d.isYang?'yang':'yin')+'" style="width:'+d.pct+'%"></div></div></div>';});dh+='</div>';

// 稀有度
const rarity=getRarity(hex.id);

// 卦头
let html='<div class="result-hexagram"><span class="hex-symbol">'+hex.unicode+'</span><div class="hex-name">'+hex.name+'</div><div class="hex-tagline">'+hex.tagline+'</div><div style="color:var(--text-muted);font-size:12px;margin-bottom:4px;">上卦'+hex.upper+' · 下卦'+hex.lower+' ｜ '+rarity+'</div>'+hl+'</div>';

// 免费内容
html+='<div class="result-section" id="sec-overview"><h3><span class="icon">📜</span>卦象总览</h3><p>'+hex.personality.overview+'</p></div><div class="result-section" id="sec-dims"><h3><span class="icon">☯</span>六爻分析</h3>'+dh+'</div><div class="result-section" id="sec-wuxing"><h3><span class="icon">🔥</span>五行属性</h3><p style="text-align:center;"><span style="color:'+(wc[mw]||'#c9a84c')+';font-size:22px;font-weight:700;">'+mw+'</span><span style="color:var(--text-muted);">（主）</span>　<span style="color:'+(wc[sw]||'#c9a84c')+';font-size:18px;">'+sw+'</span><span style="color:var(--text-muted);">（辅）</span></p><p>'+wxD[mw]+'</p></div>';

if(isPaid){saveToHistory();
  // 付费墙提前结束，现在直接展示全部付费内容
  html+='<div class="result-section" id="sec-yao" style="border-color:var(--border-gold);"><h3><span class="icon">🔍</span>六爻精解</h3>';userDS.forEach((d,i)=>{const y=getYaoText(i,d.isYang,d.pct);html+='<div style="background:var(--bg-secondary);border-radius:8px;padding:12px 16px;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><span style="font-family:var(--font-cn);color:var(--gold);font-size:14px;">'+d.name+'</span><span style="font-size:20px;">'+(d.isYang?'⚊':'⚋')+'</span><span style="color:var(--text-muted);font-size:11px;">'+d.pct+'% '+(d.isYang?'阳':'阴')+'</span></div><p style="font-size:13px;color:var(--text-secondary);line-height:1.7;">'+y.text+'</p></div>';});html+='</div>';
  html+='<div class="result-section" id="sec-wxdetail"><h3><span class="icon">⭐</span>五行命盘</h3><div class="wuxing-radar" id="wuxing-chart"></div><div class="wuxing-legend"><span><span class="wuxing-dot" style="background:'+wc[mw]+';"></span>'+mw+'（主）</span><span><span class="wuxing-dot" style="background:'+wc[sw]+';"></span>'+sw+'（辅）</span></div></div>';
  html+='<div class="result-section" id="sec-strengths"><h3><span class="icon">💪</span>天赋优势</h3><div class="preview-items">'+hex.personality.strengths.map(s=>'<div class="preview-item"><span class="check">✦</span>'+s+'</div>').join('')+'</div></div>';
  html+='<div class="result-section" id="sec-weak"><h3><span class="icon">🌱</span>成长课题</h3><div class="preview-items">'+hex.personality.weaknesses.map(w=>'<div class="preview-item"><span class="check" style="color:var(--red-light);">◇</span>'+w+'</div>').join('')+'</div></div>';
  
  // 变卦
  const ch=getChangingHex();if(ch&&ch.hexagram){html+='<div class="result-section" id="sec-biangua" style="border-color:var(--border-gold);background:linear-gradient(135deg,rgba(201,168,76,0.03),rgba(181,52,58,0.03));"><h3><span class="icon">🔄</span>变卦推演</h3><p style="margin-bottom:12px;">你的<strong style="color:var(--gold);">'+ch.dimName+'</strong>处于阴阳交界——是为<strong style="color:var(--red-light);">动爻</strong>。当此爻由<strong>'+ch.from+'</strong>变<strong>'+ch.to+'</strong>：</p><div class="biangua-compare"><div class="biangua-col"><span class="bg-hex">'+hex.unicode+'</span><span class="bg-name">'+hex.name+'</span><span class="bg-tag">本卦</span></div><div class="biangua-arrow">→</div><div class="biangua-col"><span class="bg-hex">'+ch.hexagram.unicode+'</span><span class="bg-name">'+ch.hexagram.name+'</span><span class="bg-tag">变卦</span></div></div><p style="color:var(--text-secondary);font-size:13px;line-height:1.8;margin-top:12px;">💡 <strong>启示：</strong>你成长的关键，是在<strong style="color:var(--gold);">'+ch.dimName+'</strong>上寻找平衡。当你能在'+userDS[ch.dimIndex].yangLabel+'与'+userDS[ch.dimIndex].yinLabel+'之间自如切换，将迎来重大突破。</p></div>';}
  
  html+='<div class="result-section" id="sec-career"><h3><span class="icon">💼</span>事业运程</h3><p>'+hex.career+'</p></div><div class="result-section" id="sec-love"><h3><span class="icon">💕</span>姻缘感情</h3><p>'+hex.relationship+'</p></div>';
  
  // 流年
  const yf=getYearlyFortune(hex.id);html+='<div class="result-section" id="sec-yearly" style="border-color:var(--border-gold);"><h3><span class="icon">📅</span>2026流年运势</h3><p style="text-align:center;font-size:24px;font-weight:700;color:'+yf.color+';margin-bottom:8px;">'+yf.level+'</p><p>'+yf.desc+'</p></div>';
  
  html+='<div class="result-section" id="sec-luck"><h3><span class="icon">🍀</span>开运指南</h3><p>'+hex.advice+'</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;"><div style="background:var(--bg-secondary);padding:12px 8px;border-radius:6px;text-align:center;"><span style="color:var(--text-muted);font-size:10px;display:block;">幸运数字</span><span style="color:'+(wc[mw]||'#c9a84c')+';font-size:18px;font-weight:700;">'+(ln[mw]||[1,6]).join('、')+'</span></div><div style="background:var(--bg-secondary);padding:12px 8px;border-radius:6px;text-align:center;"><span style="color:var(--text-muted);font-size:10px;display:block;">吉位方向</span><span style="color:#c9a84c;font-size:18px;font-weight:700;">'+(ld[mw]||'中')+'方</span></div><div style="background:var(--bg-secondary);padding:12px 8px;border-radius:6px;text-align:center;"><span style="color:var(--text-muted);font-size:10px;display:block;">五行主色</span><span style="color:'+(wc[mw]||'#c9a84c')+';font-size:18px;font-weight:700;">'+mw+'</span></div></div></div>';
  
  html+='<div class="share-section" id="sec-share"><h4>分享你的卦象</h4><div class="share-card"><span class="share-hex">'+hex.unicode+'</span><div class="share-name">'+hex.name+'</div><div class="share-tagline">'+hex.tagline+'</div><div class="share-cta">扫码测测你的周易卦象 →</div></div><div class="share-actions"><button class="btn btn-outline" onclick="shareResult()">📤 分享给朋友</button><button class="btn btn-outline" onclick="copyShareText()">📋 复制文案</button></div></div>';
  
  // 历史
  const hist=loadHistory();if(hist.length>0){html+='<div class="history-section" id="sec-history"><h4 style="color:var(--text-secondary);font-size:14px;margin-bottom:12px;text-align:center;">📜 历史记录</h4>';hist.forEach((h,i)=>{html+='<div class="history-item" onclick="loadHistoryResult('+i+')"><span class="hist-hex">'+h.unicode+'</span><div class="hist-info"><div class="hist-name">'+h.name+'</div><div class="hist-time">'+h.time+'</div></div><span style="color:var(--text-muted);">→</span></div>';});html+='</div>';}
  
  // 枷锁解除动画
  html='<div class="seal-break">'+html+'</div>';
  
  // 显示恭喜弹窗
  setTimeout(()=>showCongratsOverlay(hex),600);
  
} else {
  // ===== 免费版：付费墙紧跟在卦象总览后 =====
  html+='<div class="paywall" id="sec-paywall"><span class="lock-icon">🔒</span><h4>解锁完整命卦解读</h4><div class="preview-items"><div class="preview-item"><span class="check">📖</span>卦辞详解 —— 上下卦体用分析</div><div class="preview-item"><span class="check">🔍</span>六爻精解 —— 逐爻个性化解读</div><div class="preview-item"><span class="check">🔄</span>变卦推演 —— 动爻翻转，预见成长方向</div><div class="preview-item"><span class="check">⭐</span>五行命盘 —— 金木水火土雷达图</div><div class="preview-item"><span class="check">📅</span>2026流年运势 —— 年度吉凶预报</div><div class="preview-item"><span class="check">🍀</span>开运指南 —— 数字·方位·颜色·宜忌</div><div class="preview-item"><span class="check">💼</span>事业运程 + 💕 姻缘感情深度解读</div></div><div class="price"><small>¥</small>29.9</div><div class="price-note">一次解锁 · 永久有效 · 微信/支付宝</div><button class="btn btn-primary btn-block" onclick="showPaymentModal('+hex.id+')">🔓 解锁完整解读</button><div style="margin-top:12px;display:flex;gap:8px;justify-content:center;"><button class="btn btn-outline" style="font-size:12px;padding:6px 14px;" onclick="switchPayTab(&quot;code&quot;);showPaymentModal('+hex.id+')">🔑 使用解锁码</button></div></div>';
}

html+='<div style="text-align:center;padding:20px 0;"><button class="btn btn-outline" onclick="startQuiz()">🔄 重新问卦</button></div><div class="app-footer"><p>基于《周易》六十四卦体系 · 仅供文化娱乐参考</p><p style="margin-top:4px;">© 2026 周易问卦</p></div>';
cont.innerHTML=html;
window.scrollTo({top:0,behavior:'smooth'});

// 构建导航锚点
buildResultNav(isPaid);

// 画五行雷达
if(isPaid){setTimeout(()=>{const radar=document.getElementById('wuxing-chart');if(radar){const rd=drawWuxingRadar(hex);const svg='<svg viewBox="0 0 200 200" style="width:200px;height:200px;"><polygon points="100,20 170,65 155,140 45,140 30,65" fill="none" stroke="#2a2838" stroke-width="1"/><polygon points="100,40 158,75 147,130 53,130 42,75" fill="none" stroke="#2a2838" stroke-width="1"/><polygon points="100,60 146,85 139,120 61,120 54,85" fill="none" stroke="#2a2838" stroke-width="1"/>'+rd.names.map((n,i)=>{const angle=-Math.PI/2+i*2*Math.PI/5;const r=rd.values[i]*60;const x=100+r*Math.cos(angle);const y=100+r*Math.sin(angle);return'<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+rd.colors[n]+'"/>';}).join('')+rd.names.map((n,i)=>{const angle=-Math.PI/2+i*2*Math.PI/5;const tx=100+85*Math.cos(angle);const ty=100+85*Math.sin(angle);return'<text x="'+tx+'" y="'+ty+'" text-anchor="middle" fill="'+rd.colors[n]+'" font-size="12">'+n+'</text>';}).join('')+'</svg>';radar.innerHTML=svg;}},400);}

// 动画
setTimeout(()=>{document.querySelectorAll('.dimension-bar-fill').forEach(el=>{el.style.width=el.style.width;});},300);}

// ===== 结果导航 =====
function buildResultNav(isPaid){const nav=document.getElementById('result-nav');const sections=[{id:'sec-overview',label:'卦象'},{id:'sec-dims',label:'六爻'},{id:'sec-wuxing',label:'五行'}];if(isPaid){sections.push({id:'sec-yao',label:'精解'},{id:'sec-wxdetail',label:'命盘'},{id:'sec-strengths',label:'优势'},{id:'sec-biangua',label:'变卦'},{id:'sec-career',label:'事业'},{id:'sec-yearly',label:'流年'},{id:'sec-luck',label:'开运'},{id:'sec-share',label:'分享'});}else{sections.push({id:'sec-paywall',label:'解锁'});}nav.innerHTML=sections.map(s=>'<a href="#" onclick="scrollToSec(\"\"+s.id+\"\");return false;">'+s.label+'</a>').join('');nav.style.display='flex';}
function scrollToSec(id){const el=document.getElementById(id);if(el){el.scrollIntoView({behavior:'smooth',block:'start'});}}

// ===== 恭喜弹窗 =====
function showCongratsOverlay(hex){const overlay=document.getElementById('congrats-overlay');overlay.innerHTML='<div class="congrats-card"><span class="unlock-icon">🎉</span><h3>命卦已解锁！</h3><span style="font-size:48px;display:block;margin:8px 0;">'+hex.unicode+'</span><p style="color:var(--gold);font-family:var(--font-cn);font-size:20px;">'+hex.name+'</p><p style="color:var(--text-secondary);font-size:13px;margin:8px 0 16px;">'+hex.tagline+'</p><div class="share-actions"><button class="btn btn-primary" onclick="shareResult();document.getElementById(\"congrats-overlay\").style.display=\"none\";">📤 分享卦象</button><button class="btn btn-outline" onclick="document.getElementById(\"congrats-overlay\").style.display=\"none\";">✕ 关闭</button></div></div>';overlay.style.display='flex';overlay.addEventListener('click',function(e){if(e.target===this)this.style.display='none';});}

// ===== 支付标签切换 =====
function switchPayTab(tab){document.getElementById('tab-pay').classList.toggle('active',tab==='pay');document.getElementById('tab-code').classList.toggle('active',tab==='code');document.getElementById('pay-panel').style.display=tab==='pay'?'block':'none';document.getElementById('code-panel').style.display=tab==='code'?'block':'none';}

// ===== 支付弹窗 =====
let currentHexId=null;
function showPaymentModal(hexId){currentHexId=hexId;const modal=document.getElementById('payment-modal');switchPayTab("pay");const qr=document.getElementById('qr-area');qr.innerHTML='<div style="padding:40px 0;"><div class="hex-spin" style="width:40px;height:40px;margin:0 auto;"></div><p style="color:var(--text-secondary);font-size:13px;margin-top:12px;">生成支付二维码…</p></div>';modal.style.display='flex';createPaymentOrder('wechat').then(r=>{if(r.success){showQRCode(r);startPolling(r.order_id);}else{qr.innerHTML='<p style="color:var(--red-light);padding:40px 20px;">'+(r.error||'创建订单失败')+'</p>';}});}

// ===== 流年运势 =====
function getYearlyFortune(hexId){const yn=2026%12;const c=(hexId+yn)%12;const f=[{level:'大吉',desc:'今年是你的运势巅峰期。事业有贵人助，感情有良缘。宜大胆行动、积极拓展。上半年尤佳，把握好每个机会。',color:'#4ec94e'},{level:'吉',desc:'运势稳中有升。适合深耕已有的事业和关系。积累的力量在年底显现。保持耐心，春种秋收。',color:'#8ec94e'},{level:'小吉',desc:'整体向好，但需注意细节。小疏忽可能导致大麻烦。重要决策前多与人商量。',color:'#c9a84c'},{level:'平',desc:'运势平稳。这是休养生息的一年——适合学习、充电、为未来准备。勿贪多求快。',color:'#a09888'},{level:'平',desc:'中规中矩。保持现有节奏，不被浮躁带偏。你的坚持会在未来回报——只是不在今年。',color:'#a09888'},{level:'小凶',desc:'需多加小心。投资和重大决策要格外审慎。小凶只是提醒你减速，不是停下。',color:'#d4a04b'},{level:'凶',desc:'挑战较多，也意味着成长机会。遇困难时记住：否极泰来。多与长辈交流。',color:'#d4704b'},{level:'凶',desc:'运势低迷。减少冒险行为，保守行事。每个低谷都是为高峰蓄力。守住底线。',color:'#d4454b'},{level:'大凶',desc:'不宜做重大决策。宜修身养性、韬光养晦。关注身体健康和内心修炼。大凶后必有大吉。',color:'#b5343a'},{level:'小吉',desc:'运势回暖。过去不顺正消散，新机会开始浮现。保持开放心态，好运自会来。',color:'#c9a84c'},{level:'吉',desc:'今年是收获之年。过去努力开始见成果。趁势而上但不要贪心——见好就收。',color:'#8ec94e'},{level:'大吉',desc:'万事亨通！事业感情财运全面开花。尽情享受，但得意留三分，为未来积福。',color:'#4ec94e'}];return f[c];}

// ===== 历史 =====
function loadHistoryResult(idx){const hist=loadHistory();if(hist[idx]){userHex=HEXAGRAMS.find(h=>h.id===hist[idx].id)||HEXAGRAMS[0];userDS=hist[idx].scores;showResult(userHex.id);}}

// ===== 分享 =====
function shareResult(){const h=userHex||HEXAGRAMS[0];const t='我在周易问卦中得卦「'+h.name+'」——'+h.tagline+'。你也来问一卦？';if(navigator.share){navigator.share({title:'周易问卦 - '+h.name,text:t,url:window.location.href}).catch(()=>{});}else{copyToClipboard(t+' '+window.location.href);showToast('📋 已复制！');}}
function copyShareText(){const h=userHex||HEXAGRAMS[0];copyToClipboard('我在周易问卦中得卦「'+h.name+'」——'+h.tagline+'。你也来问一卦？ '+window.location.href);showToast('📋 已复制！');}
function copyToClipboard(t){if(navigator.clipboard){navigator.clipboard.writeText(t);}else{const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;left:-9999px';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);}}

// ===== Toast =====
function showToast(m){const t=document.getElementById('toast');if(t._timeout)clearTimeout(t._timeout);t.textContent=m;t.style.display='block';t.style.animation='none';t.offsetHeight;t.style.animation='toastIn 0.3s ease, toastOut 0.3s ease 2.5s forwards';t._timeout=setTimeout(()=>{t.style.display='none';},2800);}

// ===== 管理 =====
function toggleAdmin(){const p=document.getElementById('admin-panel');p.classList.toggle('show');if(p.classList.contains('show')){const s=getStats();document.getElementById('stat-total').textContent=s.total;document.getElementById('stat-premium').textContent=s.premium;document.getElementById('stat-rate').textContent=s.total>0?Math.round(s.premium/s.total*100)+'%':'0%';}}

// ===== 键盘 =====
document.addEventListener('keydown',(e)=>{const qs=document.getElementById('screen-quiz');if(!qs.classList.contains('active'))return;if(e.key==='1'){const btns=document.querySelectorAll('.option-btn');if(btns[0]&&answers[cq]===null)btns[0].click();}else if(e.key==='2'){const btns=document.querySelectorAll('.option-btn');if(btns[1]&&answers[cq]===null)btns[1].click();}else if(e.key==='3'){const btns=document.querySelectorAll('.option-btn');if(btns[2]&&answers[cq]===null)btns[2].click();}else if(e.key==='4'){const btns=document.querySelectorAll('.option-btn');if(btns[3]&&answers[cq]===null)btns[3].click();}else if(e.key==='Enter'||e.key==='ArrowRight'){if(answers[cq]!==null)nextQuestion();}else if(e.key==='ArrowLeft'){prevQuestion();}});
document.getElementById('payment-modal').addEventListener('click',function(e){if(e.target===this){closeModal();document.getElementById('tab-code').style.display='';document.getElementById('tab-pay').textContent='💰 扫码支付';}});
