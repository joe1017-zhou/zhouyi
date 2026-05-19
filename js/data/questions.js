// 周易问卦 - 48道问卦题（4选项版）
// 每选项：3=纯阳 2=偏阳 1=偏阴 0=纯阴
// 每维度8题，满分24，≥12为阳爻

const QUIZ_QUESTIONS = [
  // ===== 初爻·元 — 先天禀赋与生命力 =====
  { dimension:0, label:'初爻·元', text:'清晨醒来，你通常感受到的是？', options:[
    { text:'体内一股冲劲，立刻想开启新的一天', value:3 },
    { text:'精神不错，按计划有条不紊地开始', value:2 },
    { text:'需要一点时间缓冲，慢慢进入状态', value:1 },
    { text:'享受清晨的静谧，不急着开始任何事', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'《易经》云"天行健，君子以自强不息"。你的理解是？', options:[
    { text:'人生就该不断突破上限，永不止步', value:3 },
    { text:'自强是积极进取，但要张弛有度', value:2 },
    { text:'自强更多是内在修为的精进', value:1 },
    { text:'真正的自强是顺应天道，不勉强自己', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'遇到一个全新领域，你的第一反应是？', options:[
    { text:'兴奋！立刻深入探索，边做边学', value:3 },
    { text:'感兴趣，先了解大概框架再决定投入', value:2 },
    { text:'保持观望，看看别人怎么做再说', value:1 },
    { text:'审慎对待，先研究清楚边界和风险', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'如果给你一颗种子（一个全新机会），你会？', options:[
    { text:'立刻找最好的土壤种下，相信它会成材', value:3 },
    { text:'先了解这是什么种子，选合适时机播种', value:2 },
    { text:'不着急，等条件充分成熟了再行动', value:1 },
    { text:'先研究透彻再决定种不种、怎么种', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'面对重大逆境时，你内心的声音是？', options:[
    { text:'"这是老天考验我，越难越要证明自己"', value:3 },
    { text:'"困难是暂时的，找到突破口就能过去"', value:2 },
    { text:'"先稳住阵脚，观察形势变化再说"', value:1 },
    { text:'"逆境是天道的一部分，顺应它等待转机"', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'在人群中，你的能量状态通常是？', options:[
    { text:'人越多越兴奋，自然成为焦点或推动者', value:3 },
    { text:'能自如切换——该表现时表现，该倾听时倾听', value:2 },
    { text:'保持观察者姿态，在合适的时机才发声', value:1 },
    { text:'安静地待在舒适区，享受观察的乐趣', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'朋友形容你的生命力，最接近哪个意象？', options:[
    { text:'燎原之火——热烈、扩张、不可阻挡', value:3 },
    { text:'奔腾之河——有方向有力量，顺势而行', value:2 },
    { text:'深潭之水——表面平静，深处暗流涌动', value:1 },
    { text:'巍峨之山——沉稳固守，以不变应万变', value:0 }
  ]},
  { dimension:0, label:'初爻·元', text:'关于"竞争"，你最认同哪种？', options:[
    { text:'竞争激发潜能，没有对手就没有进步', value:3 },
    { text:'适度的竞争是好事，但不能被竞争绑架', value:2 },
    { text:'竞争只是手段之一，合作往往更有效', value:1 },
    { text:'真正的对手只有自己，外在竞争如浮云', value:0 }
  ]},

  // ===== 二爻·亨 — 思维模式与通达 =====
  { dimension:1, label:'二爻·亨', text:'做重大决定时，你的判断主要来自？', options:[
    { text:'逻辑推演——像解卦一样层层分析利弊', value:3 },
    { text:'理性为主，但也会参考直觉的提示', value:2 },
    { text:'直觉为先，然后用逻辑去验证它', value:1 },
    { text:'听从内心——最正确的答案往往最先浮现', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'读《道德经》"大智若愚"，你的理解是？', options:[
    { text:'最高明的智慧是看透不说透，精准行动', value:3 },
    { text:'真正的聪明人不炫耀，但该出手时出手', value:2 },
    { text:'智慧在于知道什么时候该"愚"', value:1 },
    { text:'回归赤子之心，用最本真的方式看世界', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'朋友向你倾诉困境，你首先想到的是？', options:[
    { text:'帮他梳理因果——为什么会发生、怎么解决', value:3 },
    { text:'先理解情况，再给他一些实用的建议', value:2 },
    { text:'先感受他的情绪——此刻需要的是陪伴', value:1 },
    { text:'不需要说什么——安静地陪在他身边就够了', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'面对复杂问题，你的思考习惯是？', options:[
    { text:'像庖丁解牛一样，找到骨骼缝隙精准切入', value:3 },
    { text:'先画一张思维导图，理清结构再深入', value:2 },
    { text:'先整体感受问题的"气"，再逐步拆解', value:1 },
    { text:'让问题在大脑中自然发酵，灵感会自己来', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'《易经》讲"变易"，你的看法是？', options:[
    { text:'变化有规律可循，掌握规律就能驾驭变化', value:3 },
    { text:'变化大多可预测，但总有意外需要灵活应对', value:2 },
    { text:'变化无常，与其分析不如修炼适应力', value:1 },
    { text:'万物皆流，接受变化比对抗变化更智慧', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'学习新知识时，你的方式接近？', options:[
    { text:'系统拆解——从原理到应用搭建知识框架', value:3 },
    { text:'偏系统学习，但也会用案例来加深理解', value:2 },
    { text:'偏实践体验——在运用中自然领悟原理', value:1 },
    { text:'沉浸式感受——先和知识"相处"，让理解自然发生', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'有人提出与你完全相反的观点，你的反应是？', options:[
    { text:'辩论——真理越辩越明，用逻辑检验双方', value:3 },
    { text:'先倾听再回应——理解对方的逻辑后表达自己', value:2 },
    { text:'换个角度思考——不同观点可能是不同维度的真相', value:1 },
    { text:'感受对方的能量——有时候对错之外还有更重要的东西', value:0 }
  ]},
  { dimension:1, label:'二爻·亨', text:'夜深人静时，你的思绪更倾向于？', options:[
    { text:'复盘一天的事，分析得失规划明天策略', value:3 },
    { text:'回顾重要的事，其他的随它去', value:2 },
    { text:'放空自己，让思绪自由飘荡', value:1 },
    { text:'感受当下的宁静，与自己深度对话', value:0 }
  ]},

  // ===== 三爻·利 — 处世之道与交游 =====
  { dimension:2, label:'三爻·利', text:'《易经》讲"同声相应，同气相求"。在社交中你？', options:[
    { text:'主动寻找同频者，用自己的能量吸引同类', value:3 },
    { text:'适度主动——释放信号，等有缘人靠近', value:2 },
    { text:'不刻意寻找——真正的同频不需要用力', value:1 },
    { text:'静候缘分——相信对的人会在对的时机出现', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'参加一个全是陌生人的聚会，你的状态是？', options:[
    { text:'主动破冰——像阳光一样照亮角落认识每个人', value:3 },
    { text:'先和身边的人聊，再慢慢扩大范围', value:2 },
    { text:'择人而交——观察气场只与有缘人深入交流', value:1 },
    { text:'找一个安静的角落，享受观察的乐趣', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'你如何看待"人脉"这件事？', options:[
    { text:'人脉是资源——广结善缘关键时刻四通八达', value:3 },
    { text:'人脉很重要，但重质不重量才有意义', value:2 },
    { text:'三五知己胜过泛泛之交，深耕少而精', value:1 },
    { text:'人脉是缘分——刻意经营不如自然相遇', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'独处一整天后，你的感受是？', options:[
    { text:'能量明显下降，迫切想找人交流', value:3 },
    { text:'还好，但晚上还是想和朋友聊几句', value:2 },
    { text:'挺舒服的，偶尔独处是一种享受', value:1 },
    { text:'能量满满——独处是最好的充电方式', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'在团队中，你的角色更接近？', options:[
    { text:'引领者——提出方向推动大家前进', value:3 },
    { text:'推动者——积极贡献想法并推动落实', value:2 },
    { text:'调和者——关注每个人的状态维护和谐', value:1 },
    { text:'观察者——在关键节点给出深思熟虑的建议', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'有人说了让你不舒服的话，你的反应是？', options:[
    { text:'当场表达——坦诚比表面和谐重要', value:3 },
    { text:'点到为止地回应，不让情绪升级', value:2 },
    { text:'先消化情绪，选合适时机再聊', value:1 },
    { text:'不急于回应——有些话时间会给出答案', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'你更欣赏哪种处世哲学？', options:[
    { text:'"修身齐家治国平天下"——从自身出发影响世界', value:3 },
    { text:'"穷则独善其身，达则兼济天下"——看情况', value:2 },
    { text:'"和其光，同其尘"——与万物和谐共处', value:1 },
    { text:'"无为而无不为"——以不争之争成大事', value:0 }
  ]},
  { dimension:2, label:'三爻·利', text:'朋友遇到困难来求助，你的做法是？', options:[
    { text:'立刻出手帮忙——行动比言语有力量', value:3 },
    { text:'先了解情况，再给具体的解决方案', value:2 },
    { text:'先深入倾听——理解根源才能真正帮到', value:1 },
    { text:'陪伴和倾听本身就是最好的帮助', value:0 }
  ]},

  // ===== 四爻·贞 — 决断之道与定力 =====
  { dimension:3, label:'四爻·贞', text:'《易经》占卜讲究"贞"字（正固），面对抉择时？', options:[
    { text:'当机立断——想清楚就行动，拖延错失时机', value:3 },
    { text:'果断但不鲁莽——关键信息齐了就做决定', value:2 },
    { text:'反复参详——贞固的前提是想清楚', value:1 },
    { text:'让时间来验证——不急于一时做决定', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'两个机会：A稳妥但普通，B冒险但回报高。你选？', options:[
    { text:'选B——人生难得几回搏，错过比失败遗憾', value:3 },
    { text:'倾向B，但会先评估风险再做最终决定', value:2 },
    { text:'倾向A——稳中求进，根基不牢走不远', value:1 },
    { text:'选A——宁可不赚也不错，安全第一', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'购物时看到心仪但不在计划内的东西，你会？', options:[
    { text:'心动即行动——缘分到了就该把握', value:3 },
    { text:'如果真的很喜欢，偶尔破例也无妨', value:2 },
    { text:'先放一放——如果过几天还想买再回来', value:1 },
    { text:'坚守计划——真正的需要和冲动是两回事', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'关于"后悔"，你最认同哪种态度？', options:[
    { text:'宁可做了后悔，也不错过了遗憾', value:3 },
    { text:'大事上敢赌，小事上保守', value:2 },
    { text:'宁可错过也不错——有些错误代价太大', value:1 },
    { text:'后悔没有意义——每个选择都是当时最好的', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'旅行时你的风格更接近？', options:[
    { text:'说走就走——大方向对了就行，随遇而安', value:3 },
    { text:'有个大概计划，但留足自由探索的空间', value:2 },
    { text:'做足攻略——了解每一站的来龙去脉', value:1 },
    { text:'详细的行程表是安全感的来源', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'遇到需要"赌一把"的事，你的态度是？', options:[
    { text:'人生如卦，变数中藏机遇，敢赌才有大赢', value:3 },
    { text:'可以赌，但要算好最坏结果能否承受', value:2 },
    { text:'卦象再吉也需人事配合，不做无把握之事', value:1 },
    { text:'不赌——财富靠积累不靠运气', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'你更喜欢哪种做事节奏？', options:[
    { text:'先冲再说——在行动中调整，等想清楚就晚了', value:3 },
    { text:'快速启动，但过程中会定期复盘调整', value:2 },
    { text:'谋定后动——方向比速度重要，想清楚事半功倍', value:1 },
    { text:'充分准备再出发——磨刀不误砍柴工', value:0 }
  ]},
  { dimension:3, label:'四爻·贞', text:'关于"原则"，你的看法是？', options:[
    { text:'原则是底线——触碰底线绝不妥协', value:3 },
    { text:'核心原则不能动，次要的可以灵活', value:2 },
    { text:'原则是方向——具体执行可以变通', value:1 },
    { text:'没有绝对的原则——情境比规则重要', value:0 }
  ]},

  // ===== 五爻·天 — 格局视野与天道 =====
  { dimension:4, label:'五爻·天', text:'《易经》"仰以观于天文，俯以察于地理"，你更关注？', options:[
    { text:'观天文——关注大势、规律和长远未来', value:3 },
    { text:'偏宏观，但也会定期落地检查细节', value:2 },
    { text:'偏微观——做好当下每件事，未来自然来', value:1 },
    { text:'察地理——关注脚下每一步，细节决定成败', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'思考人生方向时，你首先想到的是？', options:[
    { text:'我要在这个世界上留下什么痕迹', value:3 },
    { text:'我要做一份有意义的事业，同时过好生活', value:2 },
    { text:'我要怎样过好每一个真实的当下', value:1 },
    { text:'人生最重要的是内心的安宁和喜悦', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'关于"成功"，你的定义接近？', options:[
    { text:'功成名就——在更大舞台上发挥影响力', value:3 },
    { text:'做出一番成绩，同时生活也精彩', value:2 },
    { text:'过自己想要的生活就是最大的成功', value:1 },
    { text:'成功是内心的自洽——与自己和解才是终点', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'你如何理解"天命"？', options:[
    { text:'天命是方向——找到它、追随它、完成它', value:3 },
    { text:'天命是天赋与机遇的交汇，需要主动把握', value:2 },
    { text:'天命在日常——做好每件小事就是顺应天命', value:1 },
    { text:'天命不可强求——顺其自然就是最好的安排', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'给你一年的自由时间，你会？', options:[
    { text:'做一件大事——创业、著书或改变一个行业', value:3 },
    { text:'做一个有影响力的项目，同时提升自己', value:2 },
    { text:'深入一个领域，成为真正的行家', value:1 },
    { text:'放慢脚步——体验不同的生活方式和人生可能', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'你对"趋势"的态度是？', options:[
    { text:'造势——真正的强者引领趋势', value:3 },
    { text:'借势——看清趋势后积极布局占领先机', value:2 },
    { text:'顺势——看清天时地利在正确时机出手', value:1 },
    { text:'守势——不追风口，做好自己的事最重要', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'聊天时什么话题最让你投入？', options:[
    { text:'天下大势、文明走向、人类未来——宏大命题', value:3 },
    { text:'行业趋势、社会变化——有一定格局的话题', value:2 },
    { text:'生活智慧、人情冷暖——触手可及的事', value:1 },
    { text:'具体的经验、实用的技巧——能落地的才有意义', value:0 }
  ]},
  { dimension:4, label:'五爻·天', text:'你如何规划自己的人生？', options:[
    { text:'有清晰的长期蓝图，每一步都朝目标前进', value:3 },
    { text:'有大致方向，阶段性目标会定期调整', value:2 },
    { text:'有大方向但保持灵活，根据际遇不断调整', value:1 },
    { text:'不设限——最好的规划是拥抱不确定性', value:0 }
  ]},

  // ===== 上爻·道 — 精神追求与境界 =====
  { dimension:5, label:'上爻·道', text:'六十四卦以"未济"收尾，你的理解是？', options:[
    { text:'人生永远在"进行中"——不断设定新目标永不止步', value:3 },
    { text:'完成一个阶段就开启下一阶段——生生不息', value:2 },
    { text:'"未完成"是常态——接受不完满在过程中找圆满', value:1 },
    { text:'最终未济是最高智慧——回归本源的开始', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'面对生老病死这些终极问题，你的态度是？', options:[
    { text:'正因为有限才更要抓紧时间创造价值', value:3 },
    { text:'在有限的时间里尽量活得精彩有意义', value:2 },
    { text:'生命意义不在长度而在每一刻的体验深度', value:1 },
    { text:'生死自然——接受这个事实反而获得最大自由', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'你更向往哪种人生状态？', options:[
    { text:'立功立德立言——在世间留下不朽贡献', value:3 },
    { text:'有所成就的同时也享受生活的美好', value:2 },
    { text:'天人合一——与道同行逍遥于天地之间', value:1 },
    { text:'返璞归真——在简单中找到最深的满足', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'"富有"和"丰富"之间只能选一个，你选？', options:[
    { text:'富有——物质基础决定上层建筑', value:3 },
    { text:'偏富有，但精神世界也不能贫瘠', value:2 },
    { text:'偏丰富——精神世界的丰盈比物质重要', value:1 },
    { text:'丰富——内心的丰盛才是真正的财富', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'关于"命运"，你的看法是？', options:[
    { text:'我命由我不由天——努力可以改变命运', value:3 },
    { text:'命运有框架，但框架内的空间靠自己争取', value:2 },
    { text:'尽人事听天命——尽力而为然后顺其自然', value:1 },
    { text:'命运是一条河——不逆流而上而是顺势而下', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'你欣赏哪种类型的古人？', options:[
    { text:'诸葛亮——运筹帷幄建功立业', value:3 },
    { text:'苏东坡——才华横溢又豁达通透', value:2 },
    { text:'庄子——超然物外逍遥自在', value:1 },
    { text:'陶渊明——归隐田园返璞归真', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'经历重大挫折后，你通常？', options:[
    { text:'把挫折当燃料——痛苦让我更强大', value:3 },
    { text:'痛苦是暂时的——从中汲取教训继续前行', value:2 },
    { text:'把挫折当老师——痛苦让我更深刻', value:1 },
    { text:'顺其自然地消化——每个经历都有它的意义', value:0 }
  ]},
  { dimension:5, label:'上爻·道', text:'用一个词形容你追求的人生最高境界？', options:[
    { text:'"建功"——在世界上留下有形的成就', value:3 },
    { text:'"圆满"——事业与生活双丰收', value:2 },
    { text:'"悟道"——在心灵上达到无形的通透', value:1 },
    { text:'"自在"——不为外物所累来去自由', value:0 }
  ]}
];

const DIMENSION_NAMES = ['初爻·元（生命力）','二爻·亨（思维通达）','三爻·利（处世交游）','四爻·贞（决断定力）','五爻·天（格局视野）','上爻·道（精神境界）'];
const DIMENSION_YANG = ['元气充沛，如日初升','理性通达，条分缕析','主动外拓，以光引路','当机立断，果敢前行','仰望星空，胸怀天下','建功立业，自强不息'];
const DIMENSION_YIN  = ['元气内敛，以静养动','感性通透，心领神会','静观其变，以心交心','谋定后动，慎始敬终','脚踏实地，见微知著','悟道修心，天人合一'];

if(typeof module!=='undefined'&&module.exports){module.exports={QUIZ_QUESTIONS,DIMENSION_NAMES,DIMENSION_YANG,DIMENSION_YIN};}
