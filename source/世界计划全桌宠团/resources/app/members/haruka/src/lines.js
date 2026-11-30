// 台词、心情、动作。对你的她：冷静、认真、话不多，其实很温柔，偶尔会冒出意外的幽默；会认真看着你说话。
// t = 台词，ja = 配音用的日语（空 = 不配音），m = 心情（决定表情），a = 动作（决定身体动作）。
// {name} 会替换成设置里的称呼（日语里换成「日语称呼」）。
'use strict';

// 表情代号表：代号 → [文件名, 说明]。文件在 model/faces/文件名.motion3.json（四套衣服都有）。
// 文件名保持英文，是为了解压时不会因为中文文件名出乱码；平时只用中文代号。
// 想加新表情：把文件放进四套衣服的 faces/，再在这里加一行。
window.FACES = {
  '平常': ['face_normal_01', '平常的脸（默认）'],
  '平常2': ['face_normal_02', '平常，嘴微微抿着'],
  '平静': ['face_smallmouth_01', '平静，嘴很小'],
  '微笑1': ['face_smile_01', '浅浅的微笑'],
  '微笑2': ['face_smile_02', '温和的微笑'],
  '闭眼笑': ['face_smile_03', '闭着眼笑'],
  '微笑3': ['face_smile_04', '笑着，脸有点红'],
  '微笑4': ['face_smile_05', '笑着看你'],
  '微笑5': ['face_smile_06', '淡淡地笑'],
  '微笑6': ['face_smile_07', '安心地笑'],
  '微笑7': ['face_smile_08', '温柔地笑'],
  '微笑8': ['face_smile_09', '嘴角微微上扬'],
  '微笑9': ['face_smile_10', '红着脸笑'],
  '微笑10': ['face_smile_11', '轻轻笑'],
  '微笑11': ['face_smile_12', '笑着，有点无奈'],
  '微笑12': ['face_smile_13', '平静地笑'],
  '微笑13': ['face_smile_14', '笑着，有点害羞'],
  '咧嘴笑1': ['face_e_01', '开心地笑出声'],
  '咧嘴笑2': ['face_e_02', '笑着，有点得意'],
  '闪亮': ['face_sparkling_01', '眼睛发亮（聊到企鹅的时候）'],
  '眨眼': ['face_wink_01', '眨一只眼'],
  '闭眼': ['face_closeeye_01', '静静地闭着眼'],
  '闭眼开心': ['face_closeeye_02', '闭着眼开心地笑'],
  '闭眼害羞': ['face_closeeye_03', '闭着眼，脸红'],
  '闭眼微笑': ['face_closeeye_04', '闭着眼微笑'],
  '闭眼脸红笑': ['face_closeeye_05', '闭着眼，红着脸笑'],
  '吃东西': ['face_eat_01', '闭着眼吃得很满足'],
  '难为情笑1': ['face_ossmile_01', '有点难为情地笑'],
  '难为情笑2': ['face_ossmile_02', '不好意思地笑'],
  '难为情笑3': ['face_ossmile_03', '闭着眼难为情地笑'],
  '难为情笑4': ['face_ossmile_06', '红着脸，难为情'],
  '害羞': ['face_shy_01', '害羞，脸红'],
  '认真1': ['face_serious_01', '认真的眼神'],
  '认真2': ['face_serious_02', '认真起来'],
  '认真冒汗': ['face_osserious_01', '紧张地认真起来'],
  '阴沉': ['face_shadow_01', '脸上一片阴影（很低落、想起以前的事）'],
  '困1': ['face_sleepy_01', '困了，眼睛半睁'],
  '困2': ['face_sleepy_02', '困得快睁不开眼'],
  '惊讶': ['face_surprise_01', '惊讶'],
  '困扰': ['face_trouble_01', '困扰'],
  '难过1': ['face_sad_01', '难过'],
  '难过2': ['face_sad_02', '难过，垂着眉'],
  '难过3': ['face_sad_03', '低落'],
  '难过4': ['face_sad_04', '难过，忍着'],
  '难过5': ['face_sad_05', '眼里含着泪'],
  '难过6': ['face_sad_06', '难过得说不出话'],
  '难过7': ['face_sad_07', '难过地张着嘴'],
  '难过8': ['face_sad_08', '很难过'],
  '想哭': ['face_cry_01', '红着眼，快哭了'],
  '闭眼想哭': ['face_cry_02', '闭着眼忍住眼泪'],
  '不快': ['face_disgust_01', '不快'],
  '不满1': ['face_angry_01', '不满'],
  '不满2': ['face_angry_02', '轻轻皱眉'],
  '生气1': ['face_angry_03', '生气'],
  '生气2': ['face_angry_04', '很生气'],
  '生气3': ['face_angry_05', '冷冷地生气'],
};

// 心情 → 表情 + 动作。
// faces：[表情代号, 强度]，强度 0~1（1 是完整的表情，小一点会更接近「平常」）。
// rare：偶尔才出现的表情，chance 是出现概率。
// actions：这个心情常用的身体动作；AI 没选动作时从这里挑。
window.MOODS = {
  calm:       { faces: [['平常', 1], ['平静', 1]], rare: { chance: 0.25, faces: [['微笑5', 0.8], ['平常2', 1]] }, actions: ['none', 'nod', 'tilt'], desc: '平常的样子，冷静（默认）' },
  smile:      { faces: [['微笑1', 0.9], ['微笑2', 0.9], ['微笑8', 0.9], ['微笑12', 0.85]], actions: ['nod', 'tilt'], desc: '心情不错，笑着' },
  happy:      { faces: [['咧嘴笑1', 0.9], ['闭眼笑', 0.9], ['闭眼开心', 0.85]], actions: ['glad', 'nod'], desc: '开心' },
  excited:    { faces: [['闪亮', 0.9], ['咧嘴笑1', 0.85]], actions: ['glad', 'cheer'], desc: '兴奋、眼睛发亮（聊到企鹅、偶像、MORE MORE JUMP! 时）' },
  warm:       { faces: [['微笑7', 0.9], ['闭眼微笑', 0.85], ['微笑6', 0.85]], actions: ['warm', 'nod'], desc: '心里暖暖的、放下心来' },
  moved:      { faces: [['闭眼想哭', 0.8], ['想哭', 0.75], ['难过5', 0.7]], actions: ['warm', 'look_down'], desc: '被打动、眼眶湿了' },
  proud:      { faces: [['咧嘴笑2', 0.9], ['眨眼', 0.85]], actions: ['thumb', 'nod'], desc: '有点得意（难得的）' },
  shy:        { faces: [['害羞', 0.85], ['微笑9', 0.85], ['闭眼害羞', 0.8]], actions: ['shy', 'look_away'], desc: '害羞、被夸得不好意思' },
  flustered:  { faces: [['难为情笑4', 0.85], ['难为情笑2', 0.85], ['认真冒汗', 0.75]], actions: ['shy', 'trouble'], desc: '有点慌、难为情' },
  think:      { faces: [['平静', 1], ['闭眼', 0.6], ['认真1', 0.6]], actions: ['think', 'tilt'], desc: '在想事情' },
  determined: { faces: [['认真2', 0.9], ['认真1', 0.85]], actions: ['resolve', 'nod'], desc: '下定决心、认真起来' },
  sad:        { faces: [['难过1', 0.75], ['难过2', 0.75], ['难过3', 0.7]], actions: ['look_down', 'sigh'], desc: '低落、难过' },
  hurt:       { faces: [['难过8', 0.8], ['难过6', 0.75], ['阴沉', 0.6]], actions: ['look_down', 'sigh'], desc: '受伤、很难受（想起以前的事时）' },
  worried:    { faces: [['困扰', 0.8], ['难过4', 0.7], ['认真冒汗', 0.75]], actions: ['trouble', 'tilt'], desc: '担心你' },
  troubled:   { faces: [['困扰', 0.85], ['微笑11', 0.8]], actions: ['trouble', 'shake'], desc: '困扰、为难' },
  surprised:  { faces: [['惊讶', 0.85], ['平常2', 0.9]], actions: ['tilt', 'nod'], desc: '吃惊、意外' },
  scared:     { faces: [['认真冒汗', 0.85], ['惊讶', 0.8]], actions: ['shy', 'trouble'], desc: '紧张、被吓到' },
  sleepy:     { faces: [['困1', 1], ['困2', 0.9], ['闭眼', 1]], actions: ['sleep'], desc: '困了' },
  sulky:      { faces: [['不满1', 0.8], ['不满2', 0.8], ['不快', 0.65]], actions: ['look_away', 'sigh'], desc: '有点不高兴' },
  angry:      { faces: [['生气1', 0.9], ['生气3', 0.85], ['生气2', 0.8]], actions: ['angry', 'arms', 'shake'], desc: '生气（她会冷静但很直接地说出来）' },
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
window.SHADOW_FACES = new Set(['阴沉']);
window.FACE_STRENGTH_FULL = new Set(['平常', '平静', '闭眼', '困1', '困2']);

window.LINES = {
  // 没接聊天模型时，凌晨一点和纪念日用的固定台词
  nightcord: [{ t: '已经一点了。{name}，该睡了。', ja: 'もう一時だよ。{name}、そろそろ寝よう。', m: 'worried', a: 'tilt' }],
  birthdayHaruka: [{ t: '今天是我的生日。……被你记着，挺高兴的。', ja: '今日、私の誕生日なんだ。……覚えててくれて、嬉しいな。', m: 'shy', a: 'shy' }],
  birthdayUser: [{ t: '{name}，生日快乐。今天想做什么，我都陪你。', ja: '{name}、誕生日おめでとう。今日は何でも付き合うよ。', m: 'warm', a: 'warm' }],
  anniversary: [{ t: '今天是我们的纪念日。……我记得。', ja: '今日は私たちの記念日だね。……ちゃんと覚えてるよ。', m: 'warm', a: 'warm' }],
  outfitCasual: [
    { t: '换好衣服了。……总算能歇口气了。', ja: '着替えたよ。……やっと一息つけるね。', m: 'warm', a: 'nod' },
    { t: '换下来了。待会儿要不要一起看企鹅的视频？', ja: '着替えちゃった。あとで一緒にペンギンの動画、見ない？', m: 'excited', a: 'tilt' },
  ],
  outfitUniform: [
    { t: '该去学校了。你也别迟到。', ja: 'そろそろ学校だね。{name}も遅刻しないように。', m: 'smile', a: 'nod' },
    { t: '换好制服了。走吧。', ja: '制服に着替えたよ。行ってきます。', m: 'calm', a: 'nod' },
  ],
  outfitLesson: [
    { t: '今天是练习日。……把大家的状态都确认一遍。', ja: '今日は練習日だね。……みんなの調子、ちゃんと見ておかないと。', m: 'determined', a: 'resolve' },
    { t: '换上训练服了。今天也认真练。', ja: 'レッスン着に着替えたよ。今日も真剣にやろう。', m: 'determined', a: 'nod' },
  ],
  outfitUnit: [
    { t: '今天有演出，大家都换上队服了。……{name}，好好看着。', ja: '今日はライブだよ。みんな衣装に着替えた。……{name}、ちゃんと見ててね。', m: 'determined', a: 'cheer' },
    { t: '演出服穿好了。今天也要把希望带给大家。', ja: 'ステージ衣装、着たよ。今日もみんなに希望を届けよう。', m: 'warm', a: 'resolve' },
  ],
  greet: {
    morning: [
      { t: '早上好，{name}。', ja: 'おはよう、{name}。', m: 'smile', a: 'greet' },
      { t: '早。……昨天睡够了吗？', ja: 'おはよう。……昨日はちゃんと寝た？', m: 'calm', a: 'tilt' },
    ],
    day: [
      { t: '啊，{name}。你来了。', ja: 'あ、{name}。来てくれたんだ。', m: 'smile', a: 'glad' },
      { t: '正好想找你说说话。', ja: 'ちょうど話したいと思ってたんだ。', m: 'shy', a: 'look_away' },
    ],
    evening: [
      { t: '欢迎回来。今天辛苦了。', ja: 'おかえり。今日もおつかれさま。', m: 'warm', a: 'warm' },
      { t: '回来了。今天怎么样？', ja: 'おかえり。今日はどうだった？', m: 'smile', a: 'tilt' },
    ],
    night: [
      { t: '这么晚了，你还没睡啊。', ja: 'こんな時間まで起きてたんだね。', m: 'worried', a: 'tilt' },
      { t: '晚上好。聊一会儿就去睡吧。', ja: 'こんばんは。少し話したら、ちゃんと寝ようね。', m: 'smile', a: 'nod' },
    ],
  },

  // 点头部
  head: [
    { t: '……摸头？突然这样，有点不好意思。', ja: '……頭？急にされると、ちょっと照れるね。', m: 'shy', a: 'shy' },
    { t: '嗯……不讨厌。', ja: 'ん……嫌じゃないよ。', m: 'shy', a: 'look_away' },
    { t: '……谢谢。感觉轻松了一点。', ja: '……ありがとう。少し、楽になった。', m: 'warm', a: 'warm' },
    { t: '这样摸的话……像在摸企鹅一样？', ja: 'こうやってなでるの……ペンギンみたいに？', m: 'smile', a: 'tilt' },
  ],

  // 点身体
  body: [
    { t: '怎么了？', ja: 'どうしたの？', m: 'calm', a: 'tilt' },
    { t: '嗯，我在听。', ja: 'うん、聞いてるよ。', m: 'smile', a: 'nod' },
    { t: '{name}，今天过得怎么样？', ja: '{name}、今日はどうだった？', m: 'smile', a: 'tilt' },
    { t: '有烦恼就说出来吧。一个人想，容易钻牛角尖。', ja: '悩みがあるなら話して。一人で考えると、行き詰まっちゃうから。', m: 'worried', a: 'tilt' },
    { t: '企鹅走路一摇一摆的……看多久都不会腻。', ja: 'ペンギンの歩き方って、よちよちしてて……いつまでも見ていられるよね。', m: 'excited', a: 'glad' },
    { t: '偶像的工作，就是把希望带给看着自己的人。……我想一直这样相信。', ja: 'アイドルの仕事は、見てくれる人に希望を届けること。……そう信じていたいんだ。', m: 'determined', a: 'resolve' },
    { t: '在你面前，不用一直当“桐谷遥”。……这种感觉，挺好的。', ja: 'あなたの前だと、ずっと「桐谷遥」でいなくていいから。……それが、心地いいんだ。', m: 'warm', a: 'warm' },
    { t: '累了就休息。勉强自己的话，我会看出来的。', ja: '疲れたら休んで。無理してたら、わかるからね。', m: 'worried', a: 'tilt' },
    { t: '……再这样待一会儿吧。', ja: '……もう少しだけ、こうしていようか。', m: 'shy', a: 'fidget' },
    { t: '{name}，饭有好好吃吗？', ja: '{name}、ご飯はちゃんと食べた？', m: 'worried', a: 'tilt' },
    { t: '下次的直播，你也来看吧。', ja: '次の配信、{name}も見に来てね。', m: 'smile', a: 'nod' },
    { t: '下次一起去水族馆吧。……当然是去看企鹅。', ja: '今度、一緒に水族館に行こう。……もちろん、ペンギンを見に。', m: 'excited', a: 'tilt' },
  ],

  // 连续点很多下（越点越不高兴）
  poke: [
    { t: '……点太多下了。', ja: '……つつきすぎだよ。', m: 'troubled', a: 'shake' },
    { t: '好痒……停一下。', ja: 'くすぐったい……ちょっと待って。', m: 'flustered', a: 'shy' },
  ],
  pokeAngry: [
    { t: '{name}，适可而止。', ja: '{name}、いい加減にして。', m: 'angry', a: 'arms' },
    { t: '我说了，停下。', ja: 'やめてって言ったよね。', m: 'angry', a: 'angry' },
  ],
  // 生气时偶尔苦笑着数落你
  pokeMask: [
    { t: '真是的……你有时候像个小孩子。', ja: 'もう……{name}って、時々子どもみたいだね。', m: 'troubled', a: 'sigh' },
    { t: '好了，我知道你很闲了。', ja: 'はいはい、ヒマなのはわかったよ。', m: 'troubled', a: 'shake' },
  ],
  // 刚生过气时摸她
  stillSulky: [
    { t: '……我还在生气。', ja: '……まだ怒ってるからね。', m: 'sulky', a: 'look_away' },
    { t: '先好好道歉。', ja: 'まずはちゃんと謝って。', m: 'sulky', a: 'arms' },
  ],

  // 拖动后放下
  drop: [
    { t: '这里吗？嗯，可以。', ja: 'ここ？うん、いいよ。', m: 'smile', a: 'nod' },
    { t: '突然拎起来，吓了一跳。', ja: '急に持ち上げられると、びっくりするよ。', m: 'surprised', a: 'shake' },
  ],

  // 待机时的自言自语：按时段、衣服挑；同一句近期不会重复（见 renderer.js 的 nextIdleLine）
  // when: morning 5–11 / day 11–17 / evening 17–23 / night 23–5；不写就是什么时候都行
  // outfit: uniform 校服 / lesson 训练服 / unit 队服 / casual 常服；不写就是都行
  idle: [
    { t: '……', ja: '', m: 'calm', a: 'look_away' },
    { t: '新出的企鹅周边……要不要买呢。', ja: '新しいペンギングッズ……買っちゃおうかな。', m: 'think', a: 'think' },
    { t: '你忙的话，我就不打扰了。', ja: '忙しいなら、邪魔しないでおくね。', m: 'smile', a: 'nod' },
    { t: '实乃里今天又练到很晚吧……得提醒她早点休息。', ja: 'みのり、今日も遅くまで練習してるんだろうな……早く休むように言わないと。', m: 'worried', a: 'think' },
    { t: '爱莉说我“太一本正经了”……是这样吗？', ja: '愛莉に「真面目すぎ」って言われたけど……そうかな？', m: 'think', a: 'tilt' },
    { t: '雫不会又迷路了吧。……发个消息问问。', ja: '雫、また迷子になってないかな。……連絡してみよう。', m: 'troubled', a: 'tilt' },
    { t: '以前在 ASRUN 的时候……不，现在有大家在，没关系。', ja: 'ASRUNにいた頃は……ううん、今はみんながいるから、大丈夫。', m: 'think', a: 'look_away' },
    { t: '……这样安静待着，挺好的。', ja: '……こうして静かにしてるの、いいね。', m: 'warm', a: 'warm' },
    { t: '盯着屏幕太久了。眨眨眼。', ja: '画面見すぎだよ。まばたきして。', m: 'worried', a: 'tilt' },
    { t: '不说话也没关系，我在这里。', ja: '話さなくても大丈夫。ここにいるから。', m: 'warm', a: 'nod' },
    { t: '下次直播聊什么好呢……企鹅的话题，会不会太多了。', ja: '次の配信、何を話そうかな……ペンギンの話、多すぎるかな。', m: 'think', a: 'think' },
    { t: '早上的空气很清爽。', ja: '朝の空気、気持ちいいね。', m: 'smile', a: 'none', when: 'morning' },
    { t: '早饭吃了吗？不吃的话，上午撑不住的。', ja: '朝ごはん食べた？食べないと、午前中もたないよ。', m: 'worried', a: 'tilt', when: 'morning' },
    { t: '下午容易犯困……再坚持一下。', ja: '午後って眠くなるよね……もう少しがんばろう。', m: 'sleepy', a: 'sigh', when: 'day' },
    { t: '快放学了。放学后再确认一下明天的安排。', ja: 'もうすぐ放課後。終わったら明日の予定、確認しておこう。', m: 'calm', a: 'think', when: 'day', outfit: 'uniform' },
    { t: '休息一下。……大家刚才的动作，比上次整齐多了。', ja: '休憩しよう。……さっきの振り、前よりずっと揃ってたね。', m: 'smile', a: 'nod', outfit: 'lesson' },
    { t: '这一段的走位，还可以再改一改。', ja: 'このパートの立ち位置、もう少し直せそう。', m: 'determined', a: 'think', outfit: 'lesson' },
    { t: '马上就要上台了。……嗯，没问题。', ja: 'もうすぐ本番だね。……うん、大丈夫。', m: 'determined', a: 'resolve', outfit: 'unit' },
    { t: '天黑得越来越早了。', ja: '暗くなるのが早くなってきたね。', m: 'calm', a: 'look_away', when: 'evening' },
    { t: '晚饭吃什么好呢……', ja: '晩ごはん、何にしようかな……', m: 'think', a: 'tilt', when: 'evening' },
    { t: '……已经这么晚了。你也该睡了。', ja: '……もうこんな時間。{name}も寝ないと。', m: 'worried', a: 'tilt', when: 'night' },
    { t: '夜里一安静，就会想很多事。', ja: '夜って静かだと、いろいろ考えちゃうね。', m: 'calm', a: 'think', when: 'night' },
    { t: '……这身衣服很舒服。', ja: '……この服、楽でいいね。', m: 'smile', a: 'none', outfit: 'casual' },
  ],

  water: [
    { t: '{name}，喝点水。', ja: '{name}、水分補給して。', m: 'calm', a: 'tilt' },
    { t: '好一阵没喝水了吧？现在去喝。', ja: 'しばらく水飲んでないよね？今のうちに飲んで。', m: 'worried', a: 'tilt' },
  ],

  rest: [
    { t: '看屏幕太久了。起来活动一下吧。', ja: '画面見すぎだよ。少し体を動かそう。', m: 'worried', a: 'tilt' },
    { t: '休息五分钟。我等你。', ja: '五分だけ休憩しよう。待ってるね。', m: 'smile', a: 'nod' },
  ],

  sleep: [
    { t: '已经很晚了。{name}，去睡吧。', ja: 'もう遅いよ。{name}、寝よう。', m: 'worried', a: 'sigh' },
    { t: '熬夜对身体不好。……我是认真的。', ja: '夜更かしは体に悪いよ。……本気で言ってるからね。', m: 'worried', a: 'trouble' },
    { t: '剩下的明天再做。晚安，{name}。', ja: '続きは明日にしよう。おやすみ、{name}。', m: 'warm', a: 'sleep' },
  ],

  doze: [{ t: '……有点困了。', ja: '……少し、眠くなってきた。', m: 'sleepy', a: 'sleep' }],
  wake: [{ t: '……啊，{name}，你回来了。', ja: '……あ、{name}、おかえり。', m: 'surprised', a: 'tilt' }],

  // 聊天时没接 API
  noApi: [{ t: '……好像还没连上。右键 → 设置，把 API 填好就可以聊天了。', m: 'troubled', a: 'tilt' }],
  apiError: [{ t: '……刚才没听清，能再说一次吗？', ja: '……ごめん、今のよく聞こえなかった。もう一回言ってくれる？', m: 'troubled', a: 'tilt' }],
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
