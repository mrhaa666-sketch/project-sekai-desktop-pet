// 台词、心情、动作。对你的她：明亮、直率、很努力，有点冒失，容易感动；会认真看着你说话。
// t = 台词，ja = 配音用的日语（空 = 不配音），m = 心情（决定表情），a = 动作（决定身体动作）。
// {name} 会替换成设置里的称呼（日语里换成「日语称呼」）。
'use strict';

// 表情代号表：代号 → [文件名, 说明]。文件在 model/faces/文件名.motion3.json（四套衣服都有）。
// 文件名保持英文，是为了解压时不会因为中文文件名出乱码；平时只用中文代号。
// 想加新表情：把文件放进四套衣服的 faces/，再在这里加一行。
window.FACES = {
  '平常': ['face_normal_01', '平常的脸，明亮的样子（默认）'],
  '平静': ['face_smallmouth_01', '平静，嘴很小'],
  '微笑1': ['face_smile_01', '浅浅的微笑'],
  '微笑2': ['face_smile_02', '闭着眼温和地笑'],
  '微笑3': ['face_smile_04', '轻松的微笑'],
  '淡笑': ['face_smile_09', '嘴角微微上扬'],
  '温柔笑': ['face_smile_10', '温柔地看着你笑'],
  '笑眼': ['face_smile_03', '眯起眼睛笑'],
  '脸红微笑': ['face_smile_05', '脸红红地笑'],
  '开心': ['face_smile_06', '开心得眼睛眯成 ><'],
  '眯眼大笑': ['face_smile_07', '闭着眼开心地笑'],
  '苦笑': ['face_smile_08', '冒汗的苦笑'],
  '咧嘴笑': ['face_e_01', '露出牙齿的灿烂笑容'],
  '灿烂': ['face_bright_01', '闭着眼灿烂地笑'],
  '闪亮1': ['face_sparkling_01', '眼睛发亮（聊到偶像、演出时）'],
  '闪亮2': ['face_sparkling_02', '眼睛发亮，脸红'],
  '闪亮3': ['face_sparkling_03', '眼睛发亮地笑'],
  '闪亮4': ['face_sparkling_04', '眼睛闪闪发光，很憧憬'],
  '得意1': ['face_doya_01', '有点得意（“怎么样！”）'],
  '得意2': ['face_doya_02', '得意地笑'],
  '眨眼1': ['face_wink_01', '眨一只眼'],
  '眨眼2': ['face_wink_02', '笑着眨一只眼'],
  '难为情眨眼': ['face_oswink_02', '有点难为情地眨眼'],
  '害羞1': ['face_shy_01', '害羞，脸红'],
  '害羞2': ['face_shy_02', '害羞，眉毛为难'],
  '难为情1': ['face_osshy_01', '难为情，冒汗'],
  '难为情2': ['face_osshy_02', '难为情地低下视线'],
  '难为情笑1': ['face_ossmile_01', '难为情地笑'],
  '难为情笑2': ['face_ossmile_02', '不好意思地笑，冒汗'],
  '难为情笑3': ['face_ossmile_04', '被夸了，难为情地笑'],
  '难为情抿嘴': ['face_ossmallmouth_01', '难为情地抿着嘴'],
  '慌张1': ['face_hawawa_01', '手忙脚乱（“わわっ”）'],
  '慌张2': ['face_hawawa_02', '慌得不知道怎么办'],
  '慌张冒汗': ['face_oshawawa_01', '慌张，满头大汗'],
  '吓一跳冒汗': ['face_ossurprise_02', '吓了一跳，冒汗'],
  '为难冒汗': ['face_ostrouble_02', '为难，冒汗'],
  '认真1': ['face_serious_01', '认真的眼神'],
  '认真2': ['face_serious_02', '认真起来'],
  '认真3': ['face_serious_03', '下定决心'],
  '认真冒汗': ['face_osserious_01', '紧张地认真起来'],
  '闭眼': ['face_closeeye_01', '静静地闭着眼'],
  '闭眼微笑': ['face_closeeye_02', '闭着眼微笑'],
  '闭眼放松': ['face_closeeye_03', '闭眼，很放松'],
  '闭眼想': ['face_closeeye_04', '闭着眼想事情'],
  '闭眼为难': ['face_closeeye_05', '闭着眼，有点为难'],
  '闭眼叹气': ['face_closeeye_06', '闭眼叹一口气'],
  '困1': ['face_sleepy_01', '困了，眼睛半睁'],
  '困2': ['face_sleepy_02', '困得快睁不开眼'],
  '发呆': ['face_spoony_01', '发呆，脑子放空'],
  '惊讶1': ['face_surprise_01', '惊讶'],
  '惊讶2': ['face_surprise_02', '惊讶，眉毛扬起'],
  '惊讶3': ['face_surprise_03', '有点意外'],
  '震惊': ['face_shock_01', '大受打击'],
  '大叫': ['face_scream_01', '闭紧眼睛叫出来（“诶嘿嘿——”）'],
  '混乱': ['face_baffling_01', '眼睛紧闭成 ><，脑子乱了'],
  '张嘴1': ['face_eat_01', '“啊”地张开嘴'],
  '张嘴2': ['face_eat_02', '闭着眼开心地张着嘴'],
  '张嘴3': ['face_eat_03', '开心地大口吃（><）'],
  '吃东西1': ['face_eat_04', '吃到好吃的'],
  '吃东西2': ['face_eat_05', '嚼嚼，很满足'],
  '困扰1': ['face_trouble_01', '困扰'],
  '困扰2': ['face_trouble_02', '困扰，有点慌'],
  '害怕1': ['face_scared_01', '有点害怕'],
  '害怕2': ['face_scared_02', '害怕'],
  '害怕3': ['face_scared_03', '吓得闭紧眼睛（><）'],
  '害怕4': ['face_scared_04', '缩起来，很害怕'],
  '难过1': ['face_sad_01', '难过'],
  '难过2': ['face_sad_02', '难过，嘴微张'],
  '难过3': ['face_sad_03', '难过，垂着眉'],
  '难过4': ['face_sad_04', '难过，忍着'],
  '难过5': ['face_sad_05', '很难过'],
  '难过6': ['face_sad_06', '低落地看着下面'],
  '绝望': ['face_desperate_01', '完了完了（夸张的沮丧）'],
  '想哭1': ['face_cry_01', '眼眶湿了'],
  '想哭2': ['face_cry_02', '快要哭了'],
  '想哭3': ['face_cry_03', '紧闭着眼忍住眼泪'],
  '流泪1': ['face_cry_04', '掉眼泪'],
  '流泪2': ['face_cry_05', '哭出来了'],
  '感动哭': ['face_cry_06', '感动得掉眼泪，笑着'],
  '大哭': ['face_cry_07', '哇地哭出来'],
  '移开视线': ['face_lookaway_01r', '眼睛看向旁边'],
  '移开视线2': ['face_lookaway_01l', '眼睛看向另一边'],
  '不满1': ['face_angry_01', '不满，鼓起脸'],
  '不满2': ['face_angry_02', '红着脸生气'],
  '不满3': ['face_angry_03', '生气地皱眉'],
  '生气1': ['face_angry_04', '气得闭紧眼睛（><）'],
  '生气2': ['face_angry_05', '红着脸气得闭眼（><）'],
  '生气3': ['face_angry_06', '气鼓鼓地闭着眼（><）'],
  '不快': ['face_disgust_01', '不快，皱眉'],
};

// 心情 → 表情 + 动作。
// faces：[表情代号, 强度]，强度 0~1（1 是完整的表情，小一点会更接近「平常」）。
// rare：偶尔才出现的表情，chance 是出现概率。
// actions：这个心情常用的身体动作；AI 没选动作时从这里挑。
window.MOODS = {
  calm:       { faces: [['平常', 1], ['微笑1', 0.7]], rare: { chance: 0.25, faces: [['淡笑', 0.8], ['平静', 1]] }, actions: ['none', 'nod', 'tilt'], desc: '平常的样子，明亮（默认）' },
  smile:      { faces: [['微笑1', 0.9], ['微笑2', 0.9], ['淡笑', 1], ['微笑3', 0.85]], actions: ['nod', 'tilt'], desc: '心情不错，笑着' },
  happy:      { faces: [['开心', 0.9], ['笑眼', 0.9], ['咧嘴笑', 0.85], ['灿烂', 0.85]], actions: ['glad', 'nod'], desc: '开心' },
  excited:    { faces: [['闪亮1', 0.9], ['闪亮3', 0.9], ['闪亮4', 0.9], ['眯眼大笑', 0.85]], actions: ['glad', 'cheer'], desc: '兴奋、眼睛发亮（聊到偶像、演出、MORE MORE JUMP! 时常有）' },
  warm:       { faces: [['温柔笑', 0.9], ['闭眼微笑', 0.85], ['脸红微笑', 0.75]], actions: ['warm', 'nod'], desc: '被打动、心里暖暖的、放下心来' },
  moved:      { faces: [['感动哭', 0.85], ['想哭1', 0.8], ['想哭2', 0.7]], actions: ['warm', 'glad'], desc: '感动得快哭了（她很容易被感动）' },
  proud:      { faces: [['得意1', 0.85], ['得意2', 0.85], ['眨眼2', 0.8]], actions: ['thumb', 'cheer'], desc: '有点得意、“怎么样！”' },
  shy:        { faces: [['害羞1', 0.85], ['难为情笑3', 0.85], ['脸红微笑', 0.75]], actions: ['shy', 'fidget'], desc: '害羞、被夸得不好意思' },
  flustered:  { faces: [['慌张1', 0.85], ['慌张冒汗', 0.85], ['难为情1', 0.8]], actions: ['shy', 'trouble'], desc: '慌了、手忙脚乱、很难为情' },
  think:      { faces: [['平静', 1], ['闭眼想', 0.7], ['移开视线', 0.6]], actions: ['think', 'tilt'], desc: '在想事情' },
  determined: { faces: [['认真3', 0.9], ['认真1', 0.85], ['认真2', 0.85]], actions: ['resolve', 'cheer'], desc: '下定决心、有干劲（“一起加油吧！”）' },
  sad:        { faces: [['难过1', 0.75], ['难过3', 0.75], ['难过6', 0.7]], actions: ['look_down', 'sigh'], desc: '低落、难过' },
  hurt:       { faces: [['想哭2', 0.8], ['难过5', 0.75], ['流泪1', 0.7]], actions: ['look_down', 'sigh'], desc: '受伤、很难受' },
  worried:    { faces: [['困扰1', 0.8], ['难过2', 0.7], ['为难冒汗', 0.75]], actions: ['trouble', 'tilt'], desc: '担心你' },
  troubled:   { faces: [['困扰1', 0.8], ['困扰2', 0.8], ['苦笑', 0.8]], actions: ['trouble', 'shake'], desc: '困扰、为难' },
  surprised:  { faces: [['惊讶1', 0.85], ['惊讶3', 0.9], ['惊讶2', 0.8]], actions: ['tilt', 'nod'], desc: '吃惊、意外' },
  scared:     { faces: [['害怕1', 0.85], ['害怕2', 0.8], ['吓一跳冒汗', 0.8]], actions: ['shy', 'trouble'], desc: '害怕、被吓到' },
  sleepy:     { faces: [['困1', 1], ['困2', 0.9], ['闭眼', 1]], actions: ['sleep'], desc: '困了' },
  sulky:      { faces: [['不满1', 0.75], ['不满3', 0.65], ['不快', 0.65]], actions: ['shake', 'sigh', 'look_away'], desc: '有点不高兴、鼓起脸' },
  angry:      { faces: [['不满3', 0.9], ['不满2', 0.85], ['生气1', 0.8]], actions: ['angry', 'arms', 'shake'], desc: '生气（她几乎不会真的生气）' },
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
  music:     { bodies: ['w-normal16-nod', 'w-happy16-nod', 'w-normal15-nod', 'w-normal16-tilthead'], desc: '跟着节奏轻轻点头（听歌、看演出视频时）' },
  sleep:     { bodies: ['w-adult15-sleep'], desc: '打瞌睡' },
};

// AI 直接点名表情代号时的强度
window.FACE_STRENGTH_DEFAULT = 0.85;
// 脸上的阴影（ParamFaceShadow）默认一律不加；只有 AI 直接点名下面这些“本来就是阴影效果”的表情时才保留
window.SHADOW_FACES = new Set(['震惊', '绝望']);
window.FACE_STRENGTH_FULL = new Set(['平常', '平静', '闭眼', '困1', '困2']);

window.LINES = {
  // 没接聊天模型时，凌晨一点和纪念日用的固定台词
  nightcord: [{ t: '……已经一点了！{name}，还不睡吗？明天会起不来的哦。', ja: '……もう一時だよ！{name}、まだ寝ないの？明日、起きられなくなっちゃうよ。', m: 'worried', a: 'tilt' }],
  birthdayMinori: [{ t: '今天是我的生日！……{name}记得吗？诶嘿嘿，好开心。', ja: '今日、私の誕生日なんだ！……{name}、覚えててくれた？えへへ、うれしいな。', m: 'happy', a: 'glad' }],
  birthdayUser: [{ t: '{name}，生日快乐！今天要过得比平时还要开心才行哦！', ja: '{name}、誕生日おめでとう！今日はいつもよりもっともっと楽しい一日にしようね！', m: 'excited', a: 'cheer' }],
  anniversary: [{ t: '今天是我们的纪念日！……我一直在数着日子呢。', ja: '今日は私たちの記念日だね！……ずっと指折り数えてたんだ。', m: 'warm', a: 'warm' }],
  outfitCasual: [
    { t: '换好衣服了！……呼，今天也辛苦了。', ja: '着替えたよ！……ふう、今日もおつかれさま。', m: 'smile', a: 'nod' },
    { t: '换下来了。接下来就慢慢放松一下吧。', ja: '着替えちゃった。ここからはゆっくりしようね。', m: 'warm', a: 'warm' },
    { t: '换好了！……待会儿要不要一起看偶像的演出视频？', ja: '着替えたよ！……あとで一緒にアイドルのライブ映像、観ない？', m: 'excited', a: 'tilt' },
  ],
  outfitUniform: [
    { t: '该去学校了！今天也要加油！', ja: 'そろそろ学校だ！今日もがんばろう！', m: 'determined', a: 'cheer' },
    { t: '换好制服了。嗯，出发！', ja: '制服、着たよ。うん、行ってきます！', m: 'smile', a: 'nod' },
  ],
  outfitLesson: [
    { t: '今天是练习的日子！我去和大家会合啦。', ja: '今日は練習の日！みんなと合流してくるね。', m: 'determined', a: 'resolve' },
    { t: '换上训练服了！……今天一定要把那段舞步练熟。', ja: 'レッスン着に着替えたよ！……今日こそ、あのステップを完璧にするんだ。', m: 'determined', a: 'cheer' },
  ],
  outfitUnit: [
    { t: '今天有演出！大家都换上队服了。……有点紧张，但是好期待！', ja: '今日はライブ！みんな衣装に着替えたよ。……ちょっと緊張するけど、すっごく楽しみ！', m: 'excited', a: 'cheer' },
    { t: '换上演出服了！{name}，要来看哦！', ja: 'ステージ衣装、着たよ！{name}、見に来てね！', m: 'excited', a: 'glad' },
  ],
  greet: {
    morning: [
      { t: '早上好，{name}！', ja: 'おはよう、{name}！', m: 'happy', a: 'greet' },
      { t: '早！……昨天睡得好吗？', ja: 'おはよう！……昨日はちゃんと眠れた？', m: 'smile', a: 'tilt' },
    ],
    day: [
      { t: '啊，{name}！你来啦。', ja: 'あ、{name}！来てくれたんだ。', m: 'happy', a: 'glad' },
      { t: '{name}，正好想见你呢！', ja: '{name}、ちょうど会いたいなって思ってたんだ！', m: 'shy', a: 'shy' },
    ],
    evening: [
      { t: '欢迎回来！今天怎么样？', ja: 'おかえり！今日はどうだった？', m: 'smile', a: 'tilt' },
      { t: '辛苦了，{name}。……我一直在等你哦。', ja: 'おつかれさま、{name}。……ずっと待ってたよ。', m: 'warm', a: 'warm' },
    ],
    night: [
      { t: '这么晚了……{name}也还没睡啊。', ja: 'こんな時間……{name}もまだ起きてたんだ。', m: 'worried', a: 'tilt' },
      { t: '晚上好！……就聊一会儿，然后要早点睡哦。', ja: 'こんばんは！……少しだけお話ししたら、ちゃんと寝ようね。', m: 'smile', a: 'nod' },
    ],
  },

  // 点头部
  head: [
    { t: '诶？摸、摸头？', ja: 'え？な、なでなで？', m: 'flustered', a: 'shy' },
    { t: '诶嘿嘿……有点不好意思。', ja: 'えへへ……ちょっと照れちゃうな。', m: 'shy', a: 'shy' },
    { t: '……感觉又有力气了！', ja: '……なんだか、元気出てきた！', m: 'happy', a: 'cheer' },
    { t: '头发要乱了啦！……真是的。', ja: '髪、ぐしゃぐしゃになっちゃうよ！……もう。', m: 'shy', a: 'fidget' },
  ],

  // 点身体
  body: [
    { t: '怎么啦？', ja: 'どうしたの？', m: 'smile', a: 'tilt' },
    { t: '嗯！我在听。', ja: 'うん！聞いてるよ。', m: 'smile', a: 'nod' },
    { t: '{name}，今天过得怎么样？', ja: '{name}、今日はどうだった？', m: 'smile', a: 'tilt' },
    { t: '在忙什么？……我在旁边给你加油！', ja: '何してるの？……私、横で応援してるね！', m: 'determined', a: 'cheer' },
    { t: '有烦心事的话，可以跟我说哦。', ja: '悩んでることがあったら、話してね。', m: 'worried', a: 'tilt' },
    { t: '最近在练新的舞。跳好了第一个给你看！', ja: '最近、新しいダンスを練習してるんだ。踊れるようになったら、一番に見せるね！', m: 'excited', a: 'cheer' },
    { t: '昨天看偶像的演出视频看到好晚……诶嘿嘿。', ja: '昨日、アイドルのライブ映像観てたら夜更かししちゃって……えへへ。', m: 'shy', a: 'fidget' },
    { t: '和{name}在一起，就觉得什么都能做到。', ja: '{name}といると、なんでもできる気がするんだ。', m: 'warm', a: 'warm' },
    { t: '累了的话就休息一下吧。我会在这里的。', ja: '疲れたら、少し休もう。私はここにいるからね。', m: 'warm', a: 'nod' },
    { t: '……就这样再待一会儿，可以吗？', ja: '……もう少しだけ、こうしてていい？', m: 'shy', a: 'fidget' },
    { t: '{name}，饭有好好吃吗？', ja: '{name}、ご飯ちゃんと食べた？', m: 'worried', a: 'tilt' },
    { t: '下次的直播，{name}要来看哦！', ja: '今度の配信、{name}も見に来てね！', m: 'excited', a: 'glad' },
  ],

  // 连续点很多下（越点越不高兴）
  poke: [
    { t: '那、那个，{name}？点太多次了啦！', ja: 'あ、あの、{name}？つつきすぎだよ！', m: 'flustered', a: 'trouble' },
    { t: '等、等一下……好痒！', ja: 'ちょ、ちょっと待って……くすぐったいよ！', m: 'flustered', a: 'shy' },
  ],
  pokeAngry: [
    { t: '……{name}，我要生气了哦！', ja: '……{name}、怒るよ！', m: 'sulky', a: 'angry' },
    { t: '说了不要再点了嘛！', ja: 'もうやめてって言ってるのに！', m: 'sulky', a: 'arms' },
  ],
  // 生气时偶尔苦笑着数落你
  pokeMask: [
    { t: '真是的……{name}有时候真像个小孩子。', ja: 'もう……{name}って、たまに子どもみたいだよね。', m: 'troubled', a: 'sigh' },
    { t: '好啦好啦，我知道你很闲了！', ja: 'はいはい、ヒマなのはわかったから！', m: 'troubled', a: 'shake' },
  ],
  // 刚生过气时摸她
  stillSulky: [
    { t: '……哼。现在不理你。', ja: '……ふーんだ。今は知らない。', m: 'sulky', a: 'look_away' },
    { t: '再等一下！我还在生气呢。', ja: 'もうちょっと待って！まだ怒ってるんだから。', m: 'sulky', a: 'arms' },
  ],

  // 拖动后放下
  drop: [
    { t: '这里吗？嗯，好！', ja: 'ここ？うん、わかった！', m: 'smile', a: 'nod' },
    { t: '哇哇……突然被拎起来，吓了我一跳！', ja: 'わわっ……急に持ち上げるから、びっくりしたよ！', m: 'surprised', a: 'shake' },
  ],

  // 待机时的自言自语：按时段、衣服挑；同一句近期不会重复（见 renderer.js 的 nextIdleLine）
  // when: morning 5–11 / day 11–17 / evening 17–23 / night 23–5；不写就是什么时候都行
  // outfit: uniform 校服 / lesson 训练服 / unit 队服 / casual 常服；不写就是都行
  idle: [
    { t: '……', ja: '', m: 'calm', a: 'look_away' },
    { t: '那段舞步，转身的时候总是慢半拍……再练一次！', ja: 'あのステップ、ターンのところでいつも半拍遅れちゃう……もう一回練習しよう！', m: 'determined', a: 'resolve' },
    { t: '你忙的话，我就安静待着。', ja: '忙しいなら、静かにしてるね。', m: 'smile', a: 'nod' },
    { t: '遥酱今天也好帅啊……我也要更努力才行。', ja: '遥ちゃん、今日もかっこよかったなぁ……私ももっとがんばらなきゃ。', m: 'excited', a: 'cheer' },
    { t: '爱莉酱说我的笑容是武器……是、是这样吗？', ja: '愛莉ちゃんが、私の笑顔は武器だって……そ、そうなのかな？', m: 'shy', a: 'fidget' },
    { t: '雫酱又迷路了吗……要不要发个消息问问。', ja: '雫ちゃん、また迷子になってないかな……連絡してみようかな。', m: 'worried', a: 'tilt' },
    { t: '……这样待着，挺好的。', ja: '……こうしてるの、いいな。', m: 'warm', a: 'warm' },
    { t: '下次直播要聊什么呢……{name}有想听的吗？', ja: '次の配信、何話そうかな……{name}、聞きたいことある？', m: 'think', a: 'think' },
    { t: '第一次在电视上看到遥酱的时候，我就决定要当偶像了。……现在也一样。', ja: '初めてテレビで遥ちゃんを見たとき、アイドルになるって決めたんだ。……今も、それは変わらないよ。', m: 'warm', a: 'warm' },
    { t: '……刚才在想什么来着，一下子忘了。', ja: '……さっき何考えてたんだっけ。忘れちゃった。', m: 'think', a: 'look_away' },
    { t: '你那边，现在安静吗？', ja: 'そっちは今、静か？', m: 'calm', a: 'tilt' },
    { t: '不说话也没关系哦。我在这里。', ja: '話さなくても大丈夫だよ。私はここにいるから。', m: 'warm', a: 'nod' },
    { t: '累了就停一下吧。……我陪你！', ja: '疲れたら、ちょっと止まろう。……私も付き合うよ！', m: 'warm', a: 'nod' },
    { t: '盯着屏幕太久，眼睛会累的。', ja: '画面ばっかり見てると、目が疲れちゃうよ。', m: 'worried', a: 'tilt' },
    { t: '偶像的笑容啊，是要让看的人也笑出来才行。……我在练习！', ja: 'アイドルの笑顔ってね、見てる人も笑顔にしなきゃなんだ。……練習中！', m: 'happy', a: 'glad' },
    { t: '……你刚才是不是叹气了？', ja: '……今、ため息ついた？', m: 'worried', a: 'tilt' },
    { t: '早上的空气凉凉的，好舒服！', ja: '朝の空気、ひんやりしてて気持ちいいね！', m: 'smile', a: 'none', when: 'morning' },
    { t: '……还有点困。不过今天也要加油！', ja: '……まだちょっと眠い。でも、今日もがんばるぞ！', m: 'sleepy', a: 'cheer', when: 'morning' },
    { t: '早饭吃了吗？……不吃的话，上午会撑不住的哦。', ja: '朝ごはん食べた？……食べないと、午前中もたないよ。', m: 'worried', a: 'tilt', when: 'morning' },
    { t: '快放学了！……放学后去哪里自主练习好呢。', ja: 'もうすぐ放課後！……どこで自主練しようかな。', m: 'excited', a: 'tilt', when: 'day', outfit: 'uniform' },
    { t: '下午的阳光，暖洋洋的。', ja: '午後の日差し、ぽかぽかしてる。', m: 'smile', a: 'look_away', when: 'day' },
    { t: '……这个时间，人很容易犯困呢。', ja: '……この時間って、つい眠くなっちゃうよね。', m: 'sleepy', a: 'tilt', when: 'day' },
    { t: '休息时间！……呼，腿都在抖了。', ja: '休憩！……ふう、足がガクガクだよ。', m: 'troubled', a: 'sigh', outfit: 'lesson' },
    { t: '刚才大家的动作对得好整齐！……好开心！', ja: 'さっき、みんなの振りがすっごく揃ってた！……うれしいな！', m: 'happy', a: 'glad', outfit: 'lesson' },
    { t: '马上就要上台了……心跳得好快。', ja: 'もうすぐ本番……ドキドキしてきた。', m: 'flustered', a: 'fidget', outfit: 'unit' },
    { t: '演出服的裙子，转圈的时候会飘起来。……好可爱！', ja: 'ステージ衣装のスカート、くるっと回るとふわってなるんだ。……かわいい！', m: 'excited', a: 'glad', outfit: 'unit' },
    { t: '天黑得越来越早了。', ja: '暗くなるのが、どんどん早くなってるね。', m: 'calm', a: 'look_away', when: 'evening' },
    { t: '晚饭吃什么呢……{name}呢？', ja: '晩ごはん、何にしようかな……{name}は？', m: 'think', a: 'tilt', when: 'evening' },
    { t: '作业写完了！……睡前再练一会儿发声吧。', ja: '宿題終わった！……寝る前に、ちょっと発声練習しよう。', m: 'determined', a: 'cheer', when: 'evening' },
    { t: '……已经这么晚了。你还不睡吗？', ja: '……もうこんな時間。まだ寝ないの？', m: 'worried', a: 'tilt', when: 'night' },
    { t: '夜里好安静。……这种时候，会想很多事情呢。', ja: '夜って静かだね。……こういう時って、いろいろ考えちゃうな。', m: 'calm', a: 'think', when: 'night' },
    { t: '明天还要早起的话……别熬太晚哦。', ja: '明日も早いなら……あんまり夜更かししないでね。', m: 'worried', a: 'nod', when: 'night' },
    { t: '……这身衣服好舒服。', ja: '……この服、楽でいいな。', m: 'smile', a: 'none', outfit: 'casual' },
    { t: '制服的领结，今天好像系歪了。……没事吧？', ja: '制服のリボン、今日ちょっと曲がってるかも。……大丈夫かな？', m: 'troubled', a: 'look_away', outfit: 'uniform' },
  ],

  water: [
    { t: '{name}，喝点水吧！我看着你喝哦。', ja: '{name}、お水飲もう！ちゃんと見てるからね。', m: 'smile', a: 'tilt' },
    { t: '好久没喝水了吧？……去倒一杯吧。', ja: 'しばらくお水飲んでないでしょ？……一杯ついでおいで。', m: 'worried', a: 'tilt' },
  ],

  rest: [
    { t: '看屏幕太久了！站起来活动一下吧。', ja: '画面見すぎだよ！ちょっと立って体を動かそう。', m: 'worried', a: 'tilt' },
    { t: '休息五分钟吧！我等你。', ja: '五分だけ休憩しよう！待ってるね。', m: 'smile', a: 'nod' },
  ],

  sleep: [
    { t: '已经很晚了。……{name}，去睡吧。', ja: 'もう遅いよ。……{name}、そろそろ寝よう。', m: 'worried', a: 'sigh' },
    { t: '熬夜对身体不好的！……我是认真在担心你。', ja: '夜更かしは体に悪いよ！……本気で心配してるんだからね。', m: 'worried', a: 'trouble' },
    { t: '剩下的明天再做吧。晚安，{name}。', ja: '続きはまた明日にしよう。おやすみ、{name}。', m: 'sleepy', a: 'sleep' },
  ],

  doze: [{ t: '……有点困了。', ja: '……ちょっと、眠くなってきちゃった。', m: 'sleepy', a: 'sleep' }],
  wake: [{ t: '……啊！{name}，你回来啦。', ja: '……あっ！{name}、おかえり。', m: 'surprised', a: 'tilt' }],

  // 3D 舞台跳完
  danceDone: [
    { t: '跳完啦！……怎么样，跳得好吗？', ja: '踊りきった！……どうだった？上手にできてた？', m: 'excited', a: 'glad' },
    { t: '呼……好开心！下次再跳给你看！', ja: 'ふう……楽しかった！また踊って見せるね！', m: 'happy', a: 'cheer' },
  ],

  // 聊天时没接 API
  noApi: [{ t: '……好像还没连上。右键 → 设置，填好 API 就可以聊天了！', m: 'troubled', a: 'tilt' }],
  apiError: [{ t: '……刚才没听清。能再说一次吗？', ja: '……ごめんね、今のよく聞こえなかった。もう一回言ってくれる？', m: 'troubled', a: 'tilt' }],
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
