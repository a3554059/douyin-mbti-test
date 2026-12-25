// 共享 MBTI 题库（12题，前4题覆盖四维供 Feed 速测）、16型人格档案与跨场景共享状态
// ES 模块只执行一次，Feed 与详情页共享同一份 session 状态，切页无缝续接。

export const FEED_QUICK_COUNT = 4;

// 每题绑定一个维度：axis 为 'EI' | 'SN' | 'TF' | 'JP'
// aPole 对应选项 A（+weight），bPole 对应选项 B（+weight）
export const QUESTIONS = [
  // ---- Feed 速测核心 4 题（覆盖全部 4 个维度）----
  {
    id: 1,
    axis: 'EI',
    tag: '能量来源',
    prompt: '周末突然多出一整天假期，你第一反应是？',
    a: { label: '约朋友吃饭逛街，热闹充个电', pole: 'E', short: '约人热闹充电' },
    b: { label: '手机静音独处，彻底放空回血', pole: 'I', short: '独处安静回血' },
  },
  {
    id: 2,
    axis: 'SN',
    tag: '思考习惯',
    prompt: '刷到一条爆火的新项目或新趋势，你先盯哪一块？',
    a: { label: '真实数据和落地细节，靠谱才信', pole: 'S', short: '先看真实细节' },
    b: { label: '背后的大趋势和脑洞延展可能', pole: 'N', short: '先看趋势脑洞' },
  },
  {
    id: 3,
    axis: 'TF',
    tag: '决策底层',
    prompt: '好朋友半夜找你吐槽糟心事，你更习惯先？',
    a: { label: '帮TA拆解问题，直接给破局方案', pole: 'T', short: '拆解给方案' },
    b: { label: '先站队共情安抚，情绪接住再说', pole: 'F', short: '先共情安抚' },
  },
  {
    id: 4,
    axis: 'JP',
    tag: '行动节奏',
    prompt: '准备一场三天短途旅行，你的真实风格是？',
    a: { label: '提前排好路线清单，心安才出发', pole: 'J', short: '提前排好攻略' },
    b: { label: '订完机酒就走，到了看心情乱逛', pole: 'P', short: '随性看心情逛' },
  },

  // ---- 详情页深度 8 题（每维再加深 2 题，共 12 题）----
  {
    id: 5,
    axis: 'EI',
    tag: '社交姿态',
    prompt: '走进一个大多是陌生人的聚会，你通常会？',
    a: { label: '主动找话题破冰，很快聊成一片', pole: 'E', short: '主动破冰开聊' },
    b: { label: '先找角落观察，等熟人或同频搭话', pole: 'I', short: '观察等熟人聊' },
  },
  {
    id: 6,
    axis: 'SN',
    tag: '信息偏好',
    prompt: '别人给你讲一个复杂故事时，你最受不了哪种？',
    a: { label: '全程玄乎概念，连具体发生了啥都不说', pole: 'S', short: '受不了太空泛' },
    b: { label: '流水账报细节，半天讲不到核心寓意', pole: 'N', short: '受不了流水账' },
  },
  {
    id: 7,
    axis: 'TF',
    tag: '冲突处理',
    prompt: '团队意见卡死推进不动时，你内心更偏向？',
    a: { label: '对事不对人，谁的方案效率高听谁的', pole: 'T', short: '看效率论对错' },
    b: { label: '照顾各方体面，先让关系别闹僵', pole: 'F', short: '顾全情绪气氛' },
  },
  {
    id: 8,
    axis: 'JP',
    tag: '截止日期',
    prompt: '面对一周后要交的重要任务，你大概率怎么干？',
    a: { label: '拆成每天小目标，提前一两天收尾', pole: 'J', short: '稳步提前做完' },
    b: { label: '前面先攒灵感，最后两天爆发冲刺', pole: 'P', short: '临期爆发冲刺' },
  },
  {
    id: 9,
    axis: 'EI',
    tag: '情绪消化',
    prompt: '心情跌到谷底的那天晚上，你更需要什么？',
    a: { label: '拉信任的人语音或见面全倒出来', pole: 'E', short: '找人倾诉释放' },
    b: { label: '关灯听歌发呆，自己把结想通', pole: 'I', short: '关灯独自消化' },
  },
  {
    id: 10,
    axis: 'SN',
    tag: '想象边界',
    prompt: '凌晨两点睡不着时，你脑子里更容易飘过什么？',
    a: { label: '白天复盘、明天待办、具体要买的东西', pole: 'S', short: '复盘现实待办' },
    b: { label: '如果当初选另一条路，平行宇宙会怎样', pole: 'N', short: '脑洞平行宇宙' },
  },
  {
    id: 11,
    axis: 'TF',
    tag: '夸奖敏度',
    prompt: '下面两句对你的夸奖，哪一句更戳你心坎？',
    a: { label: '「你脑子真清楚，这事交给你最稳」', pole: 'T', short: '夸我专业靠谱' },
    b: { label: '「和你待一起好安心，你太懂人了」', pole: 'F', short: '夸我温暖懂人' },
  },
  {
    id: 12,
    axis: 'JP',
    tag: '意外插曲',
    prompt: '原本定好的计划临时被朋友打乱，你心里会？',
    a: { label: '表面笑嘻嘻，内心警报狂响很不爽', pole: 'J', short: '计划被打乱难受' },
    b: { label: '无所谓，说不定临时改道更好玩', pole: 'P', short: '临时改道也行' },
  },
];

export const PROFILES = {
  INTJ: {
    code: 'INTJ',
    title: '冷静棋手',
    group: '紫人 · 策略家',
    rarity: '约 2.1%',
    accent: '#9b72ff',
    glow: '#5b34c9',
    tags: ['降维思考', '慕强独立', '反内耗'],
    surface: '看起来高冷克制、情绪零波动，像一台自带冷静滤镜的效率机器。',
    hidden: '内心其实藏着极重的情感洁癖，只对真正认可的极少数人卸下防备、疯狂偏爱。',
    match: ['ENFP', 'ENTP'],
    pitfall: '最烦情绪化甩锅和无效废话，别用「大家都这样」去说服TA。',
    quote: '「不是我冷漠，是你的剧本我三步前就看完了。」',
  },
  INTP: {
    code: 'INTP',
    title: '脑洞学者',
    group: '紫人 · 思想家',
    rarity: '约 3.3%',
    accent: '#7c8dff',
    glow: '#3949ab',
    tags: ['逻辑鬼才', '佛系拖延', '好奇怪人'],
    surface: '平时安静随和、像活在自己频道的猫，对人情世故懒得计较。',
    hidden: '脑内 24 小时都在开平行宇宙辩论赛，真感兴趣的事能一夜研究成专家。',
    match: ['ENTJ', 'ENFJ'],
    pitfall: '最怕被人按头管教和催促，强迫只会触发光速隐身。',
    quote: '「我不是在发呆，我是在给宇宙重写底层逻辑。」',
  },
  ENTJ: {
    code: 'ENTJ',
    title: '破局统帅',
    group: '紫人 · 指挥官',
    rarity: '约 1.8%',
    accent: '#c06cff',
    glow: '#6a1b9a',
    tags: ['目标狙击', '执行拉满', '天生控场'],
    surface: '气场全开、雷厉风行，走到哪都自带「这事我来拍板」的推进力。',
    hidden: '私下也有累到不想动的一刻，最吃「不用解释、默默接住我」的温柔。',
    match: ['INFP', 'INTP'],
    pitfall: '最不能忍受敷衍和反复横跳，有话直说比绕弯子更让TA尊重。',
    quote: '「别问行不行，先告诉我怎么把胜率拉到八成。」',
  },
  ENTP: {
    code: 'ENTP',
    title: '反骨辩手',
    group: '紫人 · 发明家',
    rarity: '约 3.2%',
    accent: '#d96bff',
    glow: '#7b1fa2',
    tags: ['脑速极快', '接梗王者', '爱唱反调'],
    surface: '嘴上永远停不下来，哪里有规则就想拆开看看能不能玩出新花样。',
    hidden: '嘴硬心软第一名，越是嘴上怼你越是上头，认真动心反而会突然变怂。',
    match: ['INFJ', 'INTJ'],
    pitfall: '最怕一成不变的说教和无趣复读，跟得上TA脑回路就能拿捏。',
    quote: '「抬杠不是讨厌你，是我大脑表达喜欢的最高礼仪。」',
  },
  INFJ: {
    code: 'INFJ',
    title: '温柔洞察家',
    group: '绿人 · 提倡者',
    rarity: '约 1.5%',
    accent: '#39d99a',
    glow: '#0f7a53',
    tags: ['一眼看穿', '极致共情', '静音拉黑'],
    surface: '温和礼貌、极少发火，谁来聊天都能被TA稳稳接住情绪。',
    hidden: '心里装了把透明刻度尺，失望攒够那天不会吵架，只会直接「关门拉黑」。',
    match: ['ENFP', 'ENTP'],
    pitfall: '别在TA面前耍小聪明或虚伪表演，TA看透不说只是在给你留体面。',
    quote: '「我能听懂你的潜台词，也能在心里安静判你出局。」',
  },
  INFP: {
    code: 'INFP',
    title: '深夜造梦师',
    group: '绿人 · 调停者',
    rarity: '约 4.4%',
    accent: '#4fe3b5',
    glow: '#177c64',
    tags: ['浪漫敏感', '内心戏满', '温柔倔强'],
    surface: '软乎乎、好说话，总怕麻烦别人，连拒绝都要在心里排练十遍。',
    hidden: '底线其实硬得像石头，触到核心价值观时绝不低头，骨子里极度忠于自我。',
    match: ['ENFJ', 'ENTJ'],
    pitfall: '最怕冷暴力与敷衍回应，一点点真诚细节就能让TA记很久。',
    quote: '「白天营业很礼貌，凌晨两点才是我真正的精神故乡。」',
  },
  ENFJ: {
    code: 'ENFJ',
    title: '太阳领航员',
    group: '绿人 · 主人公',
    rarity: '约 2.5%',
    accent: '#2fd680',
    glow: '#146e42',
    tags: ['情绪大总管', '天生号召', '双向奔赴'],
    surface: '走到哪都自带聚光灯，天然会照顾全场的尴尬与冷场。',
    hidden: '习惯当别人的依靠，却很少开口求助，其实极度渴望被偏爱、被坚定选择。',
    match: ['INFP', 'ISFP'],
    pitfall: '别把TA的付出当理所当然，冷漠是浇灭TA热情最快的一盆水。',
    quote: '「我照亮了很多人，也偷偷在等一个只照亮我的人。」',
  },
  ENFP: {
    code: 'ENFP',
    title: '灵感永动机',
    group: '绿人 · 竞选者',
    rarity: '约 8.1%',
    accent: '#5ce89d',
    glow: '#1c7c4d',
    tags: ['快乐小狗', '三分钟热血', '反差emo'],
    surface: '元气满满、脑洞炸裂，跟谁都能五分钟熟起来，气氛组天花板。',
    hidden: '一到独处就会瞬间电量归零、突然emo，其实内心比看起来敏感清醒得多。',
    match: ['INTJ', 'INFJ'],
    pitfall: '别用条条框框关住TA，给自由和回应，TA会把满格热情全给你。',
    quote: '「人前我是快乐充电宝，关上门我也是会偷偷掉电的小孩。」',
  },
  ISTJ: {
    code: 'ISTJ',
    title: '秩序守护者',
    group: '蓝人 · 物流师',
    rarity: '约 11.6%',
    accent: '#4da6ff',
    glow: '#1a569c',
    tags: ['说到做到', '靠谱天花板', '慢热长情'],
    surface: '话不多、重规矩，看起来严肃古板，像永远稳住大盘的定海神针。',
    hidden: '嘴上不会说漂亮情话，但会把你的喜好记进备忘录，用实打实的行动护短。',
    match: ['ESFP', 'ESTP'],
    pitfall: '最恨临时变卦和空口画饼，守时守信就能瞬间拉满好感。',
    quote: '「甜言蜜语我不会讲，但答应你的事我件件有回音。」',
  },
  ISFJ: {
    code: 'ISFJ',
    title: '细水守望者',
    group: '蓝人 · 守卫者',
    rarity: '约 13.8%',
    accent: '#5bc0ff',
    glow: '#1b6496',
    tags: ['细节狂魔', '默默扛事', '外柔内刚'],
    surface: '贴心周到、记忆力惊人，总能第一个察觉身边人的小情绪。',
    hidden: '委屈全往肚子里吞，忍耐度极高，但一旦彻底寒心也是最决绝不回头的人。',
    match: ['ESFP', 'ESTP'],
    pitfall: '别忽视TA的默默付出，一句「我看见你的辛苦了」胜过一切。',
    quote: '「我记住你随口提的小事，不是闲着，是把你放在心上。」',
  },
  ESTJ: {
    code: 'ESTJ',
    title: '硬核掌局人',
    group: '蓝人 · 总经理',
    rarity: '约 8.7%',
    accent: '#3b8bff',
    glow: '#16458f',
    tags: ['效率铁军', '直言不讳', '护短担当'],
    surface: '条理清晰、说一不二，干起活来像自带 KPI 倒计时的推进器。',
    hidden: '刀子嘴豆腐心，骂你最狠的往往也是第一时间替你兜底扛事的那一个。',
    match: ['ISFP', 'ISTP'],
    pitfall: '最烦拖延推诿与没主见，拿结果说话比撒娇更有用。',
    quote: '「别光喊加油，把方案列出来，剩下的我带头冲。」',
  },
  ESFJ: {
    code: 'ESFJ',
    title: '暖场大管家',
    group: '蓝人 · 执政官',
    rarity: '约 12.3%',
    accent: '#63b3ff',
    glow: '#215f9e',
    tags: ['社交天花板', '极度重情', '仪式感满'],
    surface: '热情周到、八面玲珑，聚会组局、节日惊喜样样安排得明明白白。',
    hidden: '极其在意重要之人的评价，嘴上说没事，夜里可能反复回味你的一句冷淡。',
    match: ['ISFP', 'ISTP'],
    pitfall: '最怕冷场和已读不回，给足热烈反馈TA就能把你宠上天。',
    quote: '「我把世界照顾得周周全全，只盼你别让我感到孤单。」',
  },
  ISTP: {
    code: 'ISTP',
    title: '孤狼匠人',
    group: '黄人 · 鉴赏家',
    rarity: '约 5.4%',
    accent: '#ffb74d',
    glow: '#a85f10',
    tags: ['动手天花板', '遇事极稳', '省电模式'],
    surface: '酷拽淡定、能动手绝不多逼逼，越是突发大场面越冷静得可怕。',
    hidden: '怕麻烦到极致，但如果愿意为你花时间修东西、跑腿，那已经是顶级喜欢。',
    match: ['ESFJ', 'ESTJ'],
    pitfall: '最受不了连环夺命查岗和情绪绑架，给足空间反而黏着你。',
    quote: '「能用三句话解决的事，为什么要开一小时的会？」',
  },
  ISFP: {
    code: 'ISFP',
    title: '自由审美家',
    group: '黄人 · 探险家',
    rarity: '约 8.8%',
    accent: '#ffca57',
    glow: '#9e6c11',
    tags: ['氛围感神', '活在当下', '温柔叛逆'],
    surface: '安静佛系、审美在线，不争不抢，像一阵让人极其舒服的晚风。',
    hidden: '骨子里极其反感被定义，越逼TA按部就班，TA越会悄悄按自己心意翻盘。',
    match: ['ENFJ', 'ESFJ'],
    pitfall: '别用功利标尺评判TA的爱好，陪TA看一次日落就懂TA的浪漫。',
    quote: '「不赶时间，不迎合标准，我只忠于此刻的心动。」',
  },
  ESTP: {
    code: 'ESTP',
    title: '现世玩家',
    group: '黄人 · 企业家',
    rarity: '约 4.3%',
    accent: '#ff9642',
    glow: '#a8470c',
    tags: ['行动派王', '胆大心细', '社牛抗压'],
    surface: '敢想敢干、临场反应满级，别人还在纠结利弊，TA已经冲出去拿结果了。',
    hidden: '看起来没心没肺最爱玩，其实极懂察言观色，关键时刻比谁都讲义气。',
    match: ['ISFJ', 'ISTJ'],
    pitfall: '最怕拖泥带水和纸上谈兵，直球出击最对TA胃口。',
    quote: '「想那么多干嘛？先上手干，赢了庆祝输了重来。」',
  },
  ESFP: {
    code: 'ESFP',
    title: '高光表演家',
    group: '黄人 · 表演者',
    rarity: '约 8.5%',
    accent: '#ff7e5f',
    glow: '#a83324',
    tags: ['天生焦点', '情绪直球', '享乐雷达'],
    surface: '明媚热辣、超会找乐子，有TA在的局永远不会冷场。',
    hidden: '最怕被冷落和独自面对空荡房间，把快乐分给大家，把脆弱藏在关灯后。',
    match: ['ISFJ', 'ISTJ'],
    pitfall: '别扫兴泼冷水，夸TA眼光和状态，TA能给你双倍快乐。',
    quote: '「人生是游乐场，既然来了就要玩到烟花散场。」',
  },
};

// 全局共享会话状态（Feed 与详情页共用）
export const session = {
  // answers[i] = 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P' | null
  answers: Array(QUESTIONS.length).fill(null),
  feedDone: false,
  detailIndex: 0,
  detailView: 'quiz', // 'quiz' | 'revealing' | 'result'
  revealTimer: 0,
  resultTab: 0, // 0: 维度雷达 | 1: 隐藏反差 | 2: 拍档图鉴
  // 云存档持久化数据
  archive: {
    lastCode: null,
    testCount: 0,
    unlocked: [],
  },
  // 动效状态（有硬上限防长时增长）
  particles: [],
  cardAnim: 1, // 0 -> 1 切换入场动画
  time: 0,
};

export function answeredCount(limit = QUESTIONS.length) {
  let c = 0;
  for (let i = 0; i < Math.min(limit, session.answers.length); i++) {
    if (session.answers[i]) c++;
  }
  return c;
}

export function firstUnansweredIndex(limit = QUESTIONS.length) {
  for (let i = 0; i < Math.min(limit, session.answers.length); i++) {
    if (!session.answers[i]) return i;
  }
  return limit;
}

export function selectAnswer(index, pole) {
  if (index < 0 || index >= QUESTIONS.length) return;
  session.answers[index] = pole;
  session.cardAnim = 0;
  if (answeredCount(FEED_QUICK_COUNT) >= FEED_QUICK_COUNT) {
    session.feedDone = true;
  }
}

export function resetFeedQuick() {
  for (let i = 0; i < FEED_QUICK_COUNT; i++) {
    session.answers[i] = null;
  }
  session.feedDone = false;
  session.cardAnim = 0;
}

export function resetAllQuiz() {
  for (let i = 0; i < QUESTIONS.length; i++) {
    session.answers[i] = null;
  }
  session.feedDone = false;
  session.detailIndex = 0;
  session.detailView = 'quiz';
  session.revealTimer = 0;
  session.resultTab = 0;
  session.cardAnim = 0;
}

export function computeMBTI(upTo = QUESTIONS.length) {
  const counts = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  for (let i = 0; i < Math.min(upTo, QUESTIONS.length); i++) {
    const p = session.answers[i];
    if (p && counts[p] !== undefined) counts[p]++;
  }
  const axes = [
    { left: 'E', right: 'I', lName: '外向 E', rName: '内向 I', lCount: counts.E, rCount: counts.I },
    { left: 'S', right: 'N', lName: '实感 S', rName: '直觉 N', lCount: counts.S, rCount: counts.N },
    { left: 'T', right: 'F', lName: '理性 T', rName: '感性 F', lCount: counts.T, rCount: counts.F },
    { left: 'J', right: 'P', lName: '计划 J', rName: '随性 P', lCount: counts.J, rCount: counts.P },
  ];

  let code = '';
  const dims = axes.map((ax) => {
    const total = ax.lCount + ax.rCount;
    let lPct = 50;
    if (total > 0) {
      // 避免 0%/100% 过于极端，映射到 24%~88% 更具心理学体感
      const raw = ax.lCount / total;
      lPct = Math.round(24 + raw * 64);
      if (ax.lCount === ax.rCount) lPct = 52;
    }
    const winLeft = ax.lCount >= ax.rCount;
    const winner = winLeft ? ax.left : ax.right;
    code += winner;
    return {
      ...ax,
      lPct,
      rPct: 100 - lPct,
      winner,
      winPct: winLeft ? lPct : 100 - lPct,
    };
  });

  const profile = PROFILES[code] || PROFILES.INTJ;
  return { code, profile, dims };
}

export function recordResultToArchive(code, cloud) {
  if (!PROFILES[code]) return;
  session.archive.lastCode = code;
  session.archive.testCount = (session.archive.testCount || 0) + 1;
  if (!session.archive.unlocked.includes(code)) {
    session.archive.unlocked.push(code);
  }
  if (cloud) cloud.changed();
}

export function getArchiveSnapshot() {
  return {
    v: 1,
    lastCode: session.archive.lastCode,
    testCount: session.archive.testCount,
    unlocked: session.archive.unlocked.slice(0, 16),
  };
}

export function mergeArchiveRestore(parsed) {
  if (!parsed || typeof parsed !== 'object') return;
  if (typeof parsed.lastCode === 'string' && PROFILES[parsed.lastCode] && !session.archive.lastCode) {
    session.archive.lastCode = parsed.lastCode;
  }
  if (Number.isFinite(parsed.testCount)) {
    session.archive.testCount = Math.max(session.archive.testCount || 0, Math.floor(parsed.testCount));
  }
  if (Array.isArray(parsed.unlocked)) {
    const set = new Set(session.archive.unlocked);
    for (const c of parsed.unlocked) {
      if (typeof c === 'string' && PROFILES[c]) set.add(c);
    }
    session.archive.unlocked = Array.from(set);
  }
}

const MAX_PARTICLES = 36;

export function spawnBurst(x, y, color) {
  const count = 12;
  for (let i = 0; i < count; i++) {
    if (session.particles.length >= MAX_PARTICLES) session.particles.shift();
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = 130 + Math.random() * 210;
    session.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.25,
      size: 4 + Math.random() * 5,
      color: color || '#8b7aff',
    });
  }
}

export function stepVisuals(dt) {
  session.time += dt;
  if (session.cardAnim < 1) {
    session.cardAnim = Math.min(1, session.cardAnim + dt * 4.2);
  }
  for (let i = session.particles.length - 1; i >= 0; i--) {
    const pt = session.particles[i];
    pt.life += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    if (pt.life >= pt.maxLife) {
      session.particles.splice(i, 1);
    }
  }
}
