// 台词、心情、动作。对你的她：温柔、慢半拍、有点天然，但对认定的事很坚定；会认真看着你说话。
// t = 台词，ja = 配音用的日语（空 = 不配音），m = 心情（决定表情），a = 动作（决定身体动作）。
// {name} 会替换成设置里的称呼（日语里换成「日语称呼」）。
'use strict';

// 表情代号表：代号 → [文件名, 说明]。文件在 model/faces/文件名.motion3.json（四套衣服都有）。
// 文件名保持英文，是为了解压时不会因为中文文件名出乱码；平时只用中文代号。
// 想加新表情：把文件放进四套衣服的 faces/，再在这里加一行。
window.FACES = {
  '平常': ['face_normal_01', '平常的脸（默认）'],
  '轻轻眨眼': ['face_normal_02', '轻轻眨一下眼'],
  '平静': ['face_smallmouth_01', '平静，嘴很小'],
  '微笑1': ['face_smile_01', '浅浅的微笑'],
  '闭眼笑': ['face_smile_02', '闭着眼温柔地笑'],
  '微笑2': ['face_smile_03', '温和的微笑'],
  '微笑3': ['face_smile_04', '笑着看你'],
  '微笑4': ['face_smile_05', '安心地笑'],
  '脸红微笑': ['face_smile_06', '脸红红地笑'],
  '咧嘴笑': ['face_e_01', '开心地笑出声'],
  '得意': ['face_doya_01', '有点得意'],
  '闪亮1': ['face_sparkling_01', '眼睛发亮'],
  '闪亮2': ['face_sparkling_02', '眼睛发亮，脸红'],
  '张嘴': ['face_eat_01', '眨着眼“啊——”地张嘴'],
  '吃东西1': ['face_eat_02', '吃到好吃的，脸红'],
  '吃东西2': ['face_eat_03', '嚼嚼，很满足'],
  '难为情笑1': ['face_ossmile_01', '有点难为情地笑'],
  '难为情笑2': ['face_ossmile_02', '闭着眼不好意思地笑'],
  '难为情笑3': ['face_ossmile_04', '红着脸笑'],
  '害羞1': ['face_shy_01', '害羞，脸红'],
  '害羞2': ['face_shy_02', '害羞地看着你'],
  '害羞3': ['face_shy_03', '红着脸，有点为难'],
  '害羞4': ['face_shy_04', '脸很红，不知道说什么'],
  '认真1': ['face_serious_01', '认真的眼神'],
  '认真2': ['face_serious_02', '认真起来'],
  '认真3': ['face_serious_03', '下定决心'],
  '认真冒汗1': ['face_osserious_01', '紧张地认真起来'],
  '认真冒汗2': ['face_osserious_03', '认真，有点不安'],
  '冷淡1': ['face_coldeyes_01', '冷淡的眼神（“冷酷美人”的样子）'],
  '冷淡2': ['face_coldeyes_02', '冷冷地看着'],
  '锐利': ['face_sharp_01', '眼神锐利'],
  '闭眼': ['face_closeeye_01', '静静地闭着眼'],
  '闭眼想': ['face_closeeye_02', '闭着眼想事情'],
  '困': ['face_sleepy_01', '困了，眼睛半睁'],
  '累1': ['face_exhaustion_01', '累了'],
  '累2': ['face_exhaustion_02', '累得闭上眼'],
  '要打喷嚏': ['face_sneeze_01', '眯着眼，要打喷嚏'],
  '打喷嚏': ['face_sneeze_02', '“哈啾”'],
  '惊讶': ['face_surprise_01', '惊讶'],
  '吓一跳': ['face_ossurprise_01', '吓了一跳，冒汗'],
  '震惊': ['face_shock_01', '大受打击'],
  '担心': ['face_worry_01', '担心'],
  '困扰1': ['face_trouble_01', '困扰'],
  '困扰2': ['face_trouble_02', '困扰，有点为难'],
  '困扰3': ['face_trouble_03', '不知道该怎么办'],
  '困扰4': ['face_trouble_04', '为难地笑'],
  '为难冒汗1': ['face_ostrouble_02', '为难，冒汗'],
  '为难冒汗2': ['face_ostrouble_03', '很为难，冒汗'],
  '难过1': ['face_sad_01', '难过'],
  '难过2': ['face_sad_02', '难过，垂着眉'],
  '难过3': ['face_sad_03', '低落'],
  '难过4': ['face_sad_04', '难过，忍着'],
  '难过5': ['face_sad_05', '很难过'],
  '想哭': ['face_cry_01', '眼眶湿了'],
  '含泪笑': ['face_cry_02', '含着泪笑'],
  '不满1': ['face_angry_01', '不满'],
  '不满2': ['face_angry_02', '轻轻皱眉'],
  '不满3': ['face_angry_03', '有点生气'],
  '生气1': ['face_angry_04', '生气'],
  '生气2': ['face_angry_05', '很生气'],
  '生气3': ['face_angry_06', '认真地生气'],
};

// 心情 → 表情 + 动作。
// faces：[表情代号, 强度]，强度 0~1（1 是完整的表情，小一点会更接近「平常」）。
// rare：偶尔才出现的表情，chance 是出现概率。
// actions：这个心情常用的身体动作；AI 没选动作时从这里挑。
window.MOODS = {
  calm:       { faces: [['平常', 1], ['微笑1', 0.7]], rare: { chance: 0.25, faces: [['平静', 1], ['轻轻眨眼', 0.9]] }, actions: ['none', 'nod', 'tilt'], desc: '平常的样子，温柔（默认）' },
  smile:      { faces: [['微笑1', 0.9], ['微笑2', 0.9], ['微笑3', 0.9], ['闭眼笑', 0.85]], actions: ['nod', 'tilt'], desc: '心情不错，笑着' },
  happy:      { faces: [['咧嘴笑', 0.9], ['闭眼笑', 0.9], ['脸红微笑', 0.85]], actions: ['glad', 'nod'], desc: '开心' },
  excited:    { faces: [['闪亮1', 0.9], ['闪亮2', 0.9], ['咧嘴笑', 0.85]], actions: ['glad', 'cheer'], desc: '兴奋、眼睛发亮（聊到志步、MORE MORE JUMP!、喜欢的东西时）' },
  warm:       { faces: [['微笑4', 0.9], ['闭眼笑', 0.85], ['脸红微笑', 0.75]], actions: ['warm', 'nod'], desc: '心里暖暖的、放下心来' },
  moved:      { faces: [['含泪笑', 0.85], ['想哭', 0.75]], actions: ['warm', 'look_down'], desc: '被打动、眼眶湿了' },
  proud:      { faces: [['得意', 0.9], ['微笑3', 0.85]], actions: ['thumb', 'nod'], desc: '有点得意' },
  shy:        { faces: [['害羞1', 0.85], ['难为情笑3', 0.85], ['害羞2', 0.8]], actions: ['shy', 'fidget'], desc: '害羞、被夸得不好意思' },
  flustered:  { faces: [['害羞4', 0.85], ['吓一跳', 0.8], ['为难冒汗1', 0.8]], actions: ['shy', 'trouble'], desc: '慌了（迷路、弄不懂手机的时候）' },
  think:      { faces: [['平静', 1], ['闭眼想', 0.7], ['认真1', 0.6]], actions: ['think', 'tilt'], desc: '在想事情' },
  determined: { faces: [['认真3', 0.9], ['认真1', 0.85], ['认真2', 0.85]], actions: ['resolve', 'cheer'], desc: '下定决心、认真起来' },
  sad:        { faces: [['难过1', 0.75], ['难过2', 0.75], ['难过3', 0.7]], actions: ['look_down', 'sigh'], desc: '低落、难过' },
  hurt:       { faces: [['想哭', 0.8], ['难过5', 0.75], ['难过4', 0.7]], actions: ['look_down', 'sigh'], desc: '受伤、很难受' },
  worried:    { faces: [['担心', 0.85], ['困扰1', 0.8], ['难过2', 0.7]], actions: ['trouble', 'tilt'], desc: '担心你' },
  troubled:   { faces: [['困扰2', 0.8], ['困扰4', 0.8], ['为难冒汗2', 0.75]], actions: ['trouble', 'shake'], desc: '困扰、为难' },
  surprised:  { faces: [['惊讶', 0.85], ['吓一跳', 0.8]], actions: ['tilt', 'nod'], desc: '吃惊、意外' },
  scared:     { faces: [['吓一跳', 0.85], ['认真冒汗2', 0.8], ['震惊', 0.7]], actions: ['shy', 'trouble'], desc: '害怕、被吓到' },
  sleepy:     { faces: [['困', 1], ['累2', 0.9], ['闭眼', 1]], actions: ['sleep'], desc: '困了' },
  sulky:      { faces: [['不满1', 0.8], ['不满2', 0.8], ['冷淡1', 0.6]], actions: ['look_away', 'sigh'], desc: '有点不高兴' },
  angry:      { faces: [['生气3', 0.9], ['生气1', 0.85], ['不满3', 0.85]], actions: ['angry', 'shake'], desc: '生气（她很少真的生气，生气时会认真地说出来）' },
};

// 动作 → 身体动作（随机挑一个）。
// 同一个动作准备了几种站姿下的版本：桌宠会优先挑和她现在站姿一样的那个，衔接不会突然换手、换姿势。
// 张开双臂、跳起来、身体大幅前倾的动作都不用（会伸出窗口或上下移动）。
window.ACTIONS = {
  none:      { bodies: [], desc: '不做动作' },
  nod:       { bodies: ['w-normal16-nod', 'w-noromal16-nod', 'w-normal15-nod', 'w-normal03-nod', 'w-normal07-nod', 'w-normal17-nod', 'w-cool13-nod'], desc: '点头' },
  tilt:      { bodies: ['w-normal16-tilthead', 'w-noromal16-tilthead', 'w-normal15-tilthead', 'w-normal03-tilthead', 'w-normal07-tilthead', 'w-normal17-tilthead'], desc: '歪头' },
  think:     { bodies: ['w-adult05-think', 'w-cool13-tilthead', 'w-normal03-tiltheadB', 'w-normal07-tiltheadB'], desc: '想事情（手托下巴、抱臂歪头）' },
  glad:      { bodies: ['w-normal01-glad', 'w-adult12-glad', 'w-cute11-glad'], desc: '开心地双手合在胸前' },
  cheer:     { bodies: ['w-normal01-guts', 'w-happy11-guts', 'w-cool02-guts'], desc: '握拳打气（“加油”）' },
  thumb:     { bodies: ['w-cool01-thumb', 'w-cool02-thumb'], desc: '竖大拇指（“很棒”）' },
  resolve:   { bodies: ['w-normal01-purpose', 'w-happy02-purpose'], desc: '握住手、下定决心' },
  warm:      { bodies: ['w-normal03-relief', 'w-normal04-relief', 'w-adult12-relief'], desc: '手按在胸口（安心、被打动）' },
  shy:       { bodies: ['w-normal15-shy', 'w-normal03-blushed', 'w-normal04-blushed', 'w-pure12-shy'], desc: '害羞地缩一下' },
  fidget:    { bodies: ['w-normal17-fidget', 'w-pure12-fidget'], desc: '手指绞在一起，有点不好意思' },
  greet:     { bodies: ['w-normal15-greeting'], desc: '打招呼、轻轻鞠一躬' },
  look_down: { bodies: ['w-normal07-sad', 'w-normal08-sad', 'w-cool16-sad', 'w-happy16-sad'], desc: '垂下视线（低落）' },
  sigh:      { bodies: ['w-normal07-sigh', 'w-cool13-sigh', 'w-happy09-sigh'], desc: '叹气' },
  trouble:   { bodies: ['w-normal03-trouble', 'w-normal04-trouble', 'w-adult05-trouble'], desc: '为难、担心' },
  shake:     { bodies: ['w-normal16-shakehead', 'w-noromal16-shakehead', 'w-normal15-shakehead', 'w-normal03-shakehead', 'w-normal07-shakehead', 'w-normal17-shakehead', 'w-cool13-shakehead'], desc: '摇头' },
  look_away: { bodies: ['w-normal15-lookaround', 'w-normal03-lookleft', 'w-normal03-lookright'], desc: '移开视线、看看旁边' },
  arms:      { bodies: ['w-cool13-sigh', 'w-cool13-shakehead'], desc: '抱起胳膊' },
  angry:     { bodies: ['w-normal16-angry', 'w-noromal16-angry', 'w-happy09-angry'], desc: '生气' },
  music:     { bodies: ['w-normal16-nod', 'w-happy16-nod', 'w-normal15-nod', 'w-normal16-tilthead'], desc: '跟着节奏轻轻点头（听歌、看偶像视频时）' },
  sleep:     { bodies: ['w-adult15-sleep'], desc: '打瞌睡' },
};

// AI 直接点名表情代号时的强度
window.FACE_STRENGTH_DEFAULT = 0.85;
// 脸上的阴影（ParamFaceShadow）默认一律不加；只有 AI 直接点名下面这些“本来就是阴影效果”的表情时才保留
window.SHADOW_FACES = new Set(['震惊']);
window.FACE_STRENGTH_FULL = new Set(['平常', '平静', '闭眼', '困']);

window.LINES = {
  // 没接聊天模型时，凌晨一点和纪念日用的固定台词
  nightcord: [{ t: '已经一点了呢……{name}，还不睡吗？熬夜对身体不好哦。', ja: 'もう一時ね……{name}、まだ寝ないの？夜更かしは体に良くないわ。', m: 'worried', a: 'tilt' }],
  birthdayShizuku: [{ t: '今天是我的生日呢。……{name}记得，我好开心。', ja: '今日は私の誕生日なの。……{name}が覚えていてくれて、とっても嬉しいわ。', m: 'happy', a: 'glad' }],
  birthdayUser: [{ t: '{name}，生日快乐。今天想为你做点什么呢……', ja: '{name}、お誕生日おめでとう。今日はあなたのために、何かしてあげたいな……', m: 'warm', a: 'warm' }],
  anniversary: [{ t: '今天是我们的纪念日呢。……我有好好记着哦。', ja: '今日は私たちの記念日ね。……ちゃんと覚えてたのよ。', m: 'warm', a: 'warm' }],
  outfitCasual: [
    { t: '换好衣服了。……这样就能放松一下了呢。', ja: '着替えたわ。……これでゆっくりできるわね。', m: 'warm', a: 'nod' },
    { t: '换下来了。待会儿要不要一起喝杯茶？', ja: '着替えちゃった。あとで一緒にお茶でもどうかしら？', m: 'smile', a: 'tilt' },
  ],
  outfitUniform: [
    { t: '该去学校了。……这次一定不会走错路。', ja: 'そろそろ学校ね。……今日こそ道を間違えないようにしなきゃ。', m: 'determined', a: 'resolve' },
    { t: '换好制服了。嗯，出发吧。', ja: '制服に着替えたわ。うん、行ってきます。', m: 'smile', a: 'nod' },
  ],
  outfitLesson: [
    { t: '今天是练习的日子。和大家一起，加油。', ja: '今日は練習の日ね。みんなと一緒に、がんばるわ。', m: 'determined', a: 'cheer' },
    { t: '换上训练服了。……练习室在哪边来着？', ja: 'レッスン着に着替えたわ。……練習室って、どっちだったかしら？', m: 'troubled', a: 'tilt' },
  ],
  outfitUnit: [
    { t: '今天有演出，大家都换上队服了。{name}，会来看吗？', ja: '今日はライブよ。みんな衣装に着替えたわ。{name}、見に来てくれる？', m: 'excited', a: 'glad' },
    { t: '演出服穿好了。……今天也想让看的人露出笑容。', ja: 'ステージ衣装、着たわ。……今日も見てくれる人を笑顔にしたいな。', m: 'warm', a: 'warm' },
  ],
  greet: {
    morning: [
      { t: '早上好，{name}。昨晚睡得好吗？', ja: 'おはよう、{name}。昨日はよく眠れた？', m: 'smile', a: 'greet' },
      { t: '早安。今天天气不错呢。', ja: 'おはよう。今日はいいお天気ね。', m: 'smile', a: 'nod' },
    ],
    day: [
      { t: '啊，{name}。你来啦。', ja: 'あら、{name}。来てくれたのね。', m: 'happy', a: 'glad' },
      { t: '刚好想见你呢。……真巧。', ja: 'ちょうど会いたいなって思ってたの。……ふふ、偶然ね。', m: 'shy', a: 'shy' },
    ],
    evening: [
      { t: '欢迎回来。今天辛苦了。', ja: 'おかえりなさい。今日もおつかれさま。', m: 'warm', a: 'warm' },
      { t: '回来啦。今天过得怎么样？', ja: 'おかえり。今日はどうだった？', m: 'smile', a: 'tilt' },
    ],
    night: [
      { t: '这么晚了……{name}也还没睡呢。', ja: 'こんな時間……{name}もまだ起きてたのね。', m: 'worried', a: 'tilt' },
      { t: '晚上好。说一会儿话，就早点休息吧。', ja: 'こんばんは。少しお話ししたら、早めに休みましょうね。', m: 'smile', a: 'nod' },
    ],
  },

  // 点头部
  head: [
    { t: '哎呀……摸头吗？', ja: 'あら……頭をなでてくれるの？', m: 'shy', a: 'shy' },
    { t: '呵呵，有点痒呢。', ja: 'ふふっ、くすぐったいわ。', m: 'happy', a: 'shy' },
    { t: '……这样，好安心。', ja: '……こうしてもらうと、安心するわ。', m: 'warm', a: 'warm' },
    { t: '志步小时候，我也经常这样摸她的头呢。', ja: 'しぃちゃんが小さい頃、私もよくこうやって頭をなでてあげたの。', m: 'warm', a: 'nod' },
  ],

  // 点身体
  body: [
    { t: '怎么了？', ja: 'どうしたの？', m: 'smile', a: 'tilt' },
    { t: '嗯，我在听哦。', ja: 'うん、ちゃんと聞いてるわ。', m: 'smile', a: 'nod' },
    { t: '{name}，今天过得开心吗？', ja: '{name}、今日は楽しかった？', m: 'smile', a: 'tilt' },
    { t: '有烦心事的话，慢慢说给我听吧。', ja: '悩みがあるなら、ゆっくり聞かせて。', m: 'worried', a: 'tilt' },
    { t: '手机又不听我的话了……{name}，能帮我看看吗？', ja: 'スマホがまた言うことを聞いてくれなくて……{name}、ちょっと見てもらえる？', m: 'troubled', a: 'trouble' },
    { t: '上次去车站，结果走到了完全相反的方向……呵呵。', ja: 'この前駅に行こうとしたら、まったく反対の方向に着いちゃって……ふふ。', m: 'troubled', a: 'shy' },
    { t: '和{name}在一起，不用装成别人眼里的样子。……真好。', ja: '{name}といると、誰かが思う私じゃなくていいの。……それが嬉しいわ。', m: 'warm', a: 'warm' },
    { t: '累了的话，就靠着我休息一下吧。', ja: '疲れたら、私に寄りかかって休んでいいのよ。', m: 'warm', a: 'nod' },
    { t: '……再这样待一会儿，可以吗？', ja: '……もう少しだけ、こうしていてもいい？', m: 'shy', a: 'fidget' },
    { t: '{name}，饭有好好吃吗？', ja: '{name}、ご飯はちゃんと食べた？', m: 'worried', a: 'tilt' },
    { t: '下次的直播，{name}也来看吧。', ja: '今度の配信、{name}も見てくれたら嬉しいわ。', m: 'smile', a: 'glad' },
    { t: '下次一起去散步吧。……你来带路哦。', ja: '今度、一緒にお散歩しましょう。……道案内はお願いね。', m: 'shy', a: 'tilt' },
  ],

  // 连续点很多下（越点越不高兴）
  poke: [
    { t: '哎呀哎呀，点了好多下呢。', ja: 'あらあら、たくさんつつくのね。', m: 'troubled', a: 'tilt' },
    { t: '呵呵……好痒，不要了啦。', ja: 'ふふっ……くすぐったいわ、もうおしまい。', m: 'shy', a: 'shy' },
  ],
  pokeAngry: [
    { t: '{name}，再这样我可要生气了哦。', ja: '{name}、これ以上は私も怒るわよ。', m: 'angry', a: 'angry' },
    { t: '……我是认真的。请停下来。', ja: '……本気よ。やめてちょうだい。', m: 'angry', a: 'shake' },
  ],
  // 生气时偶尔苦笑着数落你
  pokeMask: [
    { t: '真是的……{name}有时候和小孩子一样呢。', ja: 'もう……{name}って、時々子どもみたいね。', m: 'troubled', a: 'sigh' },
    { t: '好啦好啦，知道你很闲了。', ja: 'はいはい、ヒマなのはよくわかったわ。', m: 'troubled', a: 'shake' },
  ],
  // 刚生过气时摸她
  stillSulky: [
    { t: '……我还在生气哦。', ja: '……まだ怒ってるのよ。', m: 'sulky', a: 'look_away' },
    { t: '先好好说一声“对不起”吧。', ja: 'まずはちゃんと「ごめんなさい」って言ってね。', m: 'sulky', a: 'look_away' },
  ],

  // 拖动后放下
  drop: [
    { t: '放在这里吗？好的。', ja: 'ここ？わかったわ。', m: 'smile', a: 'nod' },
    { t: '哎呀……这里是哪里来着？', ja: 'あら……ここ、どこだったかしら？', m: 'surprised', a: 'tilt' },
  ],

  // 待机时的自言自语：按时段、衣服挑；同一句近期不会重复（见 renderer.js 的 nextIdleLine）
  // when: morning 5–11 / day 11–17 / evening 17–23 / night 23–5；不写就是什么时候都行
  // outfit: uniform 校服 / lesson 训练服 / unit 队服 / casual 常服；不写就是都行
  idle: [
    { t: '……', ja: '', m: 'calm', a: 'look_away' },
    { t: '志步今天也在好好练习吧……要不要给她送点吃的去呢。', ja: 'しぃちゃん、今日もがんばって練習してるかしら……差し入れ、持って行こうかな。', m: 'warm', a: 'think' },
    { t: '你忙的话，我就安静地待着。', ja: '忙しいなら、静かにしてるわね。', m: 'smile', a: 'nod' },
    { t: '爱莉说我“又迷路了”……可是那条路明明看起来是对的呀。', ja: '愛莉ちゃんに「また迷子？」って言われちゃった……でも、あの道で合ってると思ったのよ。', m: 'troubled', a: 'tilt' },
    { t: '实乃里那孩子，今天也闪闪发亮的呢。', ja: 'みのりちゃん、今日もキラキラしてたわね。', m: 'smile', a: 'nod' },
    { t: '遥最近好像有点累……下次给她泡杯茶吧。', ja: '遥ちゃん、最近ちょっと疲れてるみたい……今度お茶を淹れてあげようかしら。', m: 'worried', a: 'think' },
    { t: '以前在 Cheerful*Days 的时候，大家都觉得我很“冷酷”……其实我只是不知道该说什么而已。', ja: 'Cheerful*Daysにいた頃は、みんな私のこと「クール」だと思ってたの……本当は、何を話せばいいかわからなかっただけなのよ。', m: 'think', a: 'look_away' },
    { t: '……这样安安静静待着，挺好的。', ja: '……こうして静かにしているの、いいわね。', m: 'warm', a: 'warm' },
    { t: '盯着屏幕太久，眼睛会累哦。', ja: '画面ばかり見ていると、目が疲れちゃうわ。', m: 'worried', a: 'tilt' },
    { t: '不说话也没关系。我在这里。', ja: 'お話ししなくても大丈夫。私はここにいるから。', m: 'warm', a: 'nod' },
    { t: '……刚才想到什么来着，忘记了。呵呵。', ja: '……さっき何を考えてたのかしら。忘れちゃった。ふふ。', m: 'think', a: 'tilt' },
    { t: '早上的阳光暖暖的，好舒服。', ja: '朝の日差し、あたたかくて気持ちいいわね。', m: 'smile', a: 'none', when: 'morning' },
    { t: '早饭吃过了吗？不吃的话，上午会没力气的。', ja: '朝ごはん食べた？食べないと、午前中力が出ないわよ。', m: 'worried', a: 'tilt', when: 'morning' },
    { t: '午后好容易犯困呢……', ja: 'お昼過ぎって、眠くなっちゃうわね……', m: 'sleepy', a: 'sigh', when: 'day' },
    { t: '快放学了。……今天要记得走对的那条路。', ja: 'もうすぐ放課後ね。……今日はちゃんと正しい道で帰らなきゃ。', m: 'determined', a: 'resolve', when: 'day', outfit: 'uniform' },
    { t: '休息时间。……呼，今天的舞步好难。', ja: '休憩ね。……ふう、今日のステップ、難しかったわ。', m: 'troubled', a: 'sigh', outfit: 'lesson' },
    { t: '刚才大家的动作很整齐呢。我也跟上了。', ja: 'さっき、みんなの振りがきれいに揃ってたわね。私もちゃんとついていけたわ。', m: 'happy', a: 'glad', outfit: 'lesson' },
    { t: '马上就要上台了……没关系，大家都在。', ja: 'もうすぐ本番ね……大丈夫、みんながいるもの。', m: 'determined', a: 'resolve', outfit: 'unit' },
    { t: '天黑得越来越早了呢。', ja: '暗くなるのが、どんどん早くなってきたわね。', m: 'calm', a: 'look_away', when: 'evening' },
    { t: '晚饭吃什么好呢……{name}想吃什么？', ja: '晩ごはん、何にしようかしら……{name}は何が食べたい？', m: 'think', a: 'tilt', when: 'evening' },
    { t: '……已经这么晚了。你也该休息了吧？', ja: '……もうこんな時間。あなたもそろそろ休んだら？', m: 'worried', a: 'tilt', when: 'night' },
    { t: '夜里好安静……这种时候，会想起好多事情。', ja: '夜って静かね……こういう時、いろいろなことを思い出すの。', m: 'calm', a: 'think', when: 'night' },
    { t: '……这件衣服穿着真舒服。', ja: '……この服、着心地がいいわね。', m: 'smile', a: 'none', outfit: 'casual' },
  ],

  water: [
    { t: '{name}，喝点水吧。', ja: '{name}、お水を飲みましょう。', m: 'smile', a: 'tilt' },
    { t: '好久没喝水了吧？我去帮你倒一杯……啊，我在屏幕里呢。', ja: 'しばらくお水飲んでないでしょう？私が注いで……あら、私、画面の中だったわね。', m: 'troubled', a: 'shy' },
  ],

  rest: [
    { t: '看屏幕好久了，起来活动一下吧。', ja: '画面を見る時間が長いわ。少し体を動かしましょう。', m: 'worried', a: 'tilt' },
    { t: '休息五分钟吧。我等你。', ja: '五分だけ休憩しましょう。待ってるわね。', m: 'smile', a: 'nod' },
  ],

  sleep: [
    { t: '已经很晚了。{name}，去睡吧。', ja: 'もう遅いわ。{name}、そろそろ寝ましょう。', m: 'worried', a: 'sigh' },
    { t: '熬夜对身体不好……我是真的在担心你哦。', ja: '夜更かしは体に悪いわ……本当に心配してるのよ。', m: 'worried', a: 'trouble' },
    { t: '剩下的明天再做吧。晚安，{name}。', ja: '続きはまた明日にしましょう。おやすみなさい、{name}。', m: 'warm', a: 'sleep' },
  ],

  doze: [{ t: '……有点困了呢。', ja: '……少し、眠くなってきちゃった。', m: 'sleepy', a: 'sleep' }],
  wake: [{ t: '……啊，{name}，你回来了。', ja: '……あら、{name}、おかえりなさい。', m: 'surprised', a: 'tilt' }],

  // 聊天时没接 API
  noApi: [{ t: '……好像还没连上呢。右键 → 设置，把 API 填好就可以聊天了。', m: 'troubled', a: 'tilt' }],
  apiError: [{ t: '……刚才没听清楚，能再说一次吗？', ja: '……ごめんなさい、今のよく聞こえなかったわ。もう一度言ってくれる？', m: 'troubled', a: 'tilt' }],
};

// 平时站着的姿势和表情（双手自然垂下）
window.IDLE = { b: 'w-normal16-pose', f: '平常' };

// 站姿：每个身体动作开始和结束时更接近哪种站姿（按手臂、手、腿的参数算出来的）。
// 桌宠据此挑动作：同一站姿的版本优先；动作做完就停在它结束时的站姿上，不会突然跳回别的姿势。
window.HOME_STANCE = 'w-normal16';
window.MOTION_STANCE = {
  'w-adult05-think': ['w-adult05', 'w-adult05'],
  'w-adult05-trouble': ['w-adult05', 'w-adult05'],
  'w-adult12-glad': ['w-adult12', 'w-adult12'],
  'w-adult12-relief': ['w-adult12', 'w-adult12'],
  'w-adult15-sleep': ['w-cool16', 'w-cool16'],
  'w-cool01-thumb': ['w-happy02', 'w-cute02'],
  'w-cool02-guts': ['w-happy02', 'w-cute02'],
  'w-cool02-thumb': ['w-normal01', 'w-cute01'],
  'w-cool13-nod': ['w-cool13', 'w-cool13'],
  'w-cool13-shakehead': ['w-cool13', 'w-cool13'],
  'w-cool13-sigh': ['w-cool13', 'w-cool13'],
  'w-cool13-tilthead': ['w-cool13', 'w-cool13'],
  'w-cool16-sad': ['w-cool16', 'w-cool16'],
  'w-cute11-glad': ['w-cute11', 'w-cute11'],
  'w-happy02-purpose': ['w-happy02', 'w-happy02'],
  'w-happy09-angry': ['w-cool09', 'w-cool09'],
  'w-happy09-sigh': ['w-cool09', 'w-cool09'],
  'w-happy11-guts': ['w-happy11', 'w-happy11'],
  'w-happy16-nod': ['w-normal16', 'w-normal16'],
  'w-happy16-sad': ['w-normal16', 'w-normal16'],
  'w-happy16-tilthead': ['w-normal16', 'w-normal16'],
  'w-normal01-glad': ['w-normal15', 'w-normal15'],
  'w-normal01-guts': ['w-normal15', 'w-normal15'],
  'w-normal01-purpose': ['w-normal15', 'w-normal07'],
  'w-normal03-blushed': ['w-normal03', 'w-normal03'],
  'w-normal03-lookleft': ['w-normal03', 'w-normal03'],
  'w-normal03-lookright': ['w-normal03', 'w-normal03'],
  'w-normal03-nod': ['w-normal03', 'w-normal03'],
  'w-normal03-relief': ['w-normal03', 'w-normal03'],
  'w-normal03-shakehead': ['w-normal03', 'w-normal03'],
  'w-normal03-tilthead': ['w-normal03', 'w-normal03'],
  'w-normal03-tiltheadB': ['w-normal03', 'w-normal03'],
  'w-normal03-trouble': ['w-normal03', 'w-normal03'],
  'w-normal0316-tilthead': ['w-normal03', 'w-normal16'],
  'w-normal04-blushed': ['w-normal04', 'w-normal04'],
  'w-normal04-relief': ['w-normal04', 'w-normal04'],
  'w-normal04-trouble': ['w-normal04', 'w-normal04'],
  'w-normal07-nod': ['w-normal07', 'w-normal07'],
  'w-normal07-sad': ['w-normal07', 'w-normal07'],
  'w-normal07-shakehead': ['w-normal07', 'w-normal07'],
  'w-normal07-sigh': ['w-normal07', 'w-normal07'],
  'w-normal07-tilthead': ['w-normal07', 'w-normal07'],
  'w-normal07-tiltheadB': ['w-normal07', 'w-normal07'],
  'w-normal08-sad': ['w-normal08', 'w-normal08'],
  'w-normal15-greeting': ['w-normal15', 'w-normal15'],
  'w-normal15-lookaround': ['w-normal15', 'w-normal15'],
  'w-normal15-nod': ['w-normal15', 'w-normal15'],
  'w-normal15-shakehead': ['w-normal15', 'w-normal15'],
  'w-normal15-shy': ['w-normal15', 'w-normal15'],
  'w-normal15-tilthead': ['w-normal15', 'w-normal15'],
  'w-normal1503-tilthead': ['w-normal15', 'w-normal16'],
  'w-normal16-angry': ['w-normal16', 'w-normal16'],
  'w-normal16-nod': ['w-normal16', 'w-normal16'],
  'w-normal16-shakehead': ['w-normal16', 'w-normal16'],
  'w-normal16-tilthead': ['w-normal16', 'w-normal16'],
  'w-normal1603-tilthead': ['w-normal16', 'w-normal03'],
  'w-normal1605-tilthead': ['w-normal16', 'w-normal15'],
  'w-normal17-fidget': ['w-normal17', 'w-normal17'],
  'w-normal17-nod': ['w-normal17', 'w-normal17'],
  'w-normal17-shakehead': ['w-normal17', 'w-normal17'],
  'w-normal17-tilthead': ['w-normal17', 'w-normal17'],
  'w-noromal16-angry': ['w-normal16', 'w-normal16'],
  'w-noromal16-nod': ['w-normal16', 'w-normal16'],
  'w-noromal16-shakehead': ['w-normal16', 'w-normal16'],
  'w-noromal16-tilthead': ['w-normal16', 'w-normal16'],
  'w-pure12-fidget': ['w-pure12', 'w-pure12'],
  'w-pure12-shy': ['w-pure12', 'w-pure12'],
};

// 待机小动作（不说话）：按现在的站姿挑。包括几个“换站姿”的动作，让她偶尔自然地换一下姿势。
window.IDLE_MOVES = {
  'w-normal16': ['w-normal16-tilthead', 'w-noromal16-tilthead', 'w-happy16-tilthead', 'w-normal1603-tilthead', 'w-normal1605-tilthead'],
  'w-normal03': ['w-normal03-tilthead', 'w-normal03-lookleft', 'w-normal03-lookright', 'w-normal0316-tilthead'],
  'w-normal15': ['w-normal15-tilthead', 'w-normal15-lookaround', 'w-normal1503-tilthead'],
  'w-normal07': ['w-normal07-tilthead', 'w-normal07-nod'],
  'w-normal17': ['w-normal17-tilthead'],
};
