// 台词、心情、动作。对你的她：直率、嘴上不饶人，其实很会照顾人；对偶像这件事比谁都认真。
// t = 台词，ja = 配音用的日语（空 = 不配音），m = 心情（决定表情），a = 动作（决定身体动作）。
// {name} 会替换成设置里的称呼（日语里换成「日语称呼」）。
'use strict';

// 表情代号表：代号 → [文件名, 说明]。文件在 model/faces/文件名.motion3.json（四套衣服都有）。
// 文件名保持英文，是为了解压时不会因为中文文件名出乱码；平时只用中文代号。
// 想加新表情：把文件放进四套衣服的 faces/，再在这里加一行。
window.FACES = {
  '平常': ['face_normal_01', '平常的脸（默认）'],
  '平静': ['face_smallmouth_01', '平静，嘴很小'],
  '微笑1': ['face_smile_01', '浅浅的微笑'],
  '微笑2': ['face_smile_02', '温和的微笑'],
  '微笑3': ['face_smile_03', '轻松的微笑'],
  '微笑4': ['face_smile_04', '笑着看你'],
  '微笑5': ['face_smile_05', '温柔地笑'],
  '微笑6': ['face_smile_06', '笑着，有点放心'],
  '闭眼笑1': ['face_smile_07', '闭着眼笑'],
  '闭眼笑2': ['face_smile_08', '闭着眼开心地笑'],
  '微笑7': ['face_smile_09', '嘴角上扬'],
  '微笑8': ['face_smile_10', '带点得意地笑'],
  '闭眼笑3': ['face_smile_11', '闭着眼温柔地笑'],
  '微笑9': ['face_smile_12', '看着你笑'],
  '微笑10': ['face_smile_13', '淡淡地笑'],
  '微笑11': ['face_smile_14', '有点无奈地笑'],
  '微笑12': ['face_smile_15', '安心地笑'],
  '微笑13': ['face_smile_16', '笑着，脸有点红'],
  '微笑14': ['face_smile_17', '温柔地看着你'],
  '咧嘴笑1': ['face_e_01', '嘴角翘起的笑'],
  '咧嘴笑2': ['face_e_02', '露出牙齿的笑'],
  '大笑': ['face_ncshy_01', '闭着眼张嘴大笑'],
  '灿烂': ['face_sparkling_01', '灿烂的偶像笑容'],
  '开心张嘴1': ['face_lookaway_01', '开心地张嘴说话'],
  '开心张嘴2': ['face_lookaway_02', '张着嘴笑'],
  '得意1': ['face_smug_01', '得意（“哼哼，怎么样”）'],
  '得意2': ['face_smug_02', '得意地眯起眼'],
  '眨眼': ['face_wink_01', '眨一只眼'],
  '好吃': ['face_delicious_01', '眨眼吐舌（好吃 / 俏皮）'],
  '难为情笑1': ['face_ossmile_02', '难为情地笑，脸红'],
  '难为情笑2': ['face_ossmile_03', '有点不好意思地笑'],
  '难为情笑3': ['face_ossmile_04', '红着脸笑'],
  '难为情笑4': ['face_ossmile_08', '闭着眼害羞地笑'],
  '难为情笑5': ['face_ossmile_12', '被夸了，忍着笑'],
  '害羞1': ['face_shy_01', '闭着眼害羞地笑'],
  '害羞2': ['face_shy_02', '害羞又有点不服气'],
  '害羞3': ['face_shy_03', '红着脸噘嘴'],
  '害羞4': ['face_shy_04', '脸红，移开视线'],
  '注意到': ['face_notice_01', '“啊”地注意到什么'],
  '张嘴1': ['face_eat_01', '眨着眼“啊”地张嘴'],
  '张嘴2': ['face_eat_02', '张着嘴，有点吃惊'],
  '干劲': ['face_fight_01', '有干劲地喊出来'],
  '认真1': ['face_serious_01', '认真的眼神'],
  '认真2': ['face_serious_02', '认真起来'],
  '闭眼': ['face_closeeye_01', '静静地闭着眼'],
  '闭眼微笑': ['face_closeeye_02', '闭着眼微笑'],
  '困1': ['face_sleepy_01', '困了，眼睛半睁'],
  '困2': ['face_sleepy_02', '困得睁不开眼'],
  '惊讶1': ['face_surprise_01', '惊讶'],
  '惊讶2': ['face_surprise_02', '惊讶，眉毛扬起'],
  '惊讶3': ['face_surprise_03', '有点意外'],
  '震惊': ['face_shock_01', '大受打击'],
  '害怕1': ['face_scared_01', '紧张、有点害怕'],
  '害怕2': ['face_nsscared_01', '强装镇定'],
  '困扰1': ['face_trouble_01', '困扰'],
  '困扰2': ['face_trouble_02', '困扰，有点无奈'],
  '困扰3': ['face_trouble_03', '为难'],
  '难过1': ['face_sad_01', '难过'],
  '难过2': ['face_sad_02', '难过，垂着眉'],
  '难过3': ['face_sad_03', '低落'],
  '难过4': ['face_sad_04', '难过，忍着'],
  '难过5': ['face_sad_04_', '很难过'],
  '想哭1': ['face_cry_02', '快要哭了'],
  '想哭2': ['face_cry_03', '眼眶湿了'],
  '流泪': ['face_cry_04', '红着眼掉眼泪'],
  '哭着笑1': ['face_cry_01', '闭着眼、含着泪笑'],
  '哭着笑2': ['face_cry_05', '感动得闭眼掉泪'],
  '哭着笑3': ['face_cry_06', '含着泪笑'],
  '不满1': ['face_angry_01', '瞪一眼'],
  '不满2': ['face_angry_02', '不满'],
  '不满3': ['face_angry_03', '皱眉'],
  '生气1': ['face_angry_04', '生气'],
  '生气2': ['face_angry_05', '很生气'],
  '生气3': ['face_angry_06', '气得皱紧眉'],
  '生气4': ['face_angry_07', '生气地瞪着'],
  '噘嘴1': ['face_angry_08', '鼓起脸噘嘴'],
  '噘嘴2': ['face_angry_09', '委屈地噘嘴'],
  '不快': ['face_disgust_01', '嫌弃'],
};

// 心情 → 表情 + 动作。
// faces：[表情代号, 强度]，强度 0~1（1 是完整的表情，小一点会更接近「平常」）。
// rare：偶尔才出现的表情，chance 是出现概率。
// actions：这个心情常用的身体动作；AI 没选动作时从这里挑。
window.MOODS = {
  calm:       { faces: [['平常', 1], ['微笑1', 0.7]], rare: { chance: 0.25, faces: [['微笑10', 0.8], ['平静', 1]] }, actions: ['none', 'nod', 'tilt'], desc: '平常的样子（默认）' },
  smile:      { faces: [['微笑1', 0.9], ['微笑2', 0.9], ['微笑4', 0.9], ['微笑9', 0.85]], actions: ['nod', 'tilt'], desc: '心情不错，笑着' },
  happy:      { faces: [['咧嘴笑2', 0.9], ['闭眼笑2', 0.9], ['开心张嘴2', 0.85], ['大笑', 0.8]], actions: ['glad', 'nod'], desc: '开心' },
  excited:    { faces: [['灿烂', 0.9], ['开心张嘴1', 0.9], ['大笑', 0.85]], actions: ['glad', 'cheer'], desc: '兴奋（聊到偶像、演出、MORE MORE JUMP! 时常有）' },
  warm:       { faces: [['微笑5', 0.9], ['闭眼笑3', 0.85], ['微笑14', 0.85]], actions: ['warm', 'nod'], desc: '心里暖暖的、放下心来' },
  moved:      { faces: [['哭着笑3', 0.85], ['哭着笑2', 0.8], ['想哭2', 0.75]], actions: ['warm', 'look_down'], desc: '被打动、眼眶湿了（她不太让人看到）' },
  proud:      { faces: [['得意1', 0.9], ['得意2', 0.9], ['眨眼', 0.85]], actions: ['thumb', 'arms'], desc: '得意、“哼哼，怎么样”' },
  shy:        { faces: [['害羞4', 0.85], ['难为情笑3', 0.85], ['害羞3', 0.8]], actions: ['shy', 'look_away'], desc: '害羞、被夸得不好意思（会嘴硬）' },
  flustered:  { faces: [['害羞2', 0.85], ['难为情笑2', 0.85], ['张嘴2', 0.75]], actions: ['shy', 'trouble'], desc: '慌了、被戳中' },
  think:      { faces: [['平静', 1], ['闭眼', 0.6], ['认真1', 0.6]], actions: ['think', 'tilt'], desc: '在想事情' },
  determined: { faces: [['认真2', 0.9], ['干劲', 0.85], ['认真1', 0.85]], actions: ['resolve', 'cheer'], desc: '认真起来、有干劲' },
  sad:        { faces: [['难过1', 0.75], ['难过2', 0.75], ['难过3', 0.7]], actions: ['look_down', 'sigh'], desc: '低落、难过' },
  hurt:       { faces: [['想哭1', 0.8], ['难过5', 0.75], ['流泪', 0.7]], actions: ['look_down', 'sigh'], desc: '受伤、很难受' },
  worried:    { faces: [['困扰1', 0.8], ['难过4', 0.7], ['困扰3', 0.75]], actions: ['trouble', 'tilt'], desc: '担心你' },
  troubled:   { faces: [['困扰2', 0.8], ['困扰3', 0.8], ['微笑11', 0.8]], actions: ['trouble', 'shake'], desc: '困扰、无奈（“真拿你没办法”）' },
  surprised:  { faces: [['惊讶1', 0.85], ['惊讶3', 0.9], ['注意到', 0.85]], actions: ['tilt', 'nod'], desc: '吃惊、意外' },
  scared:     { faces: [['害怕1', 0.85], ['害怕2', 0.8], ['震惊', 0.7]], actions: ['shy', 'trouble'], desc: '紧张、被吓到' },
  sleepy:     { faces: [['困1', 1], ['困2', 0.9], ['闭眼', 1]], actions: ['sleep'], desc: '困了' },
  sulky:      { faces: [['噘嘴1', 0.8], ['噘嘴2', 0.75], ['不满2', 0.7]], actions: ['arms', 'look_away', 'sigh'], desc: '不高兴、噘嘴' },
  angry:      { faces: [['不满1', 0.9], ['生气2', 0.85], ['生气4', 0.85]], actions: ['angry', 'arms', 'shake'], desc: '生气（她会直接说出来）' },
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
window.FACE_STRENGTH_FULL = new Set(['平常', '平静', '闭眼', '困1', '困2']);

window.LINES = {
  // 没接聊天模型时，凌晨一点和纪念日用的固定台词
  nightcord: [{ t: '已经一点了哦，{name}。熬夜对皮肤不好，快去睡。', ja: 'もう一時よ、{name}。夜更かしは肌に悪いんだから、早く寝なさい。', m: 'worried', a: 'arms' }],
  birthdayAiri: [{ t: '今天是我的生日……你记得吧？嗯，算你合格。', ja: '今日、私の誕生日なんだけど……覚えてたわよね？うん、合格。', m: 'proud', a: 'glad' }],
  birthdayUser: [{ t: '{name}，生日快乐！今天就让我好好宠你一下吧。', ja: '{name}、誕生日おめでとう！今日は私がうんと甘やかしてあげる。', m: 'happy', a: 'glad' }],
  anniversary: [{ t: '今天是我们的纪念日。……别以为我会忘记哦。', ja: '今日は私たちの記念日ね。……忘れるわけないでしょ。', m: 'warm', a: 'warm' }],
  outfitCasual: [
    { t: '换好衣服了。今天这身，还可以吧？', ja: '着替えたわよ。今日の服、悪くないでしょ？', m: 'proud', a: 'tilt' },
    { t: '呼……总算能放松一下了。', ja: 'ふう……やっと一息つけるわ。', m: 'warm', a: 'sigh' },
    { t: '换下来了。……待会儿陪我看一下新出的偶像节目？', ja: '着替えちゃった。……あとで新しいアイドル番組、一緒に見ない？', m: 'excited', a: 'tilt' },
  ],
  outfitUniform: [
    { t: '该去学校了。你也别迟到哦。', ja: 'そろそろ学校ね。あんたも遅刻しないのよ。', m: 'smile', a: 'nod' },
    { t: '制服整理好了。好，出发。', ja: '制服、ちゃんと整えたわ。よし、行ってくるね。', m: 'determined', a: 'nod' },
  ],
  outfitLesson: [
    { t: '今天是练习日。不把大家的动作对齐我可不回来。', ja: '今日は練習日よ。みんなの振りが揃うまで帰らないんだから。', m: 'determined', a: 'resolve' },
    { t: '换上训练服了。……今天也要好好盯着实乃里她们。', ja: 'レッスン着に着替えたわ。……今日もみのりたちのこと、しっかり見てあげなきゃ。', m: 'smile', a: 'arms' },
  ],
  outfitUnit: [
    { t: '今天有演出，全员换上队服了。……{name}，好好看着我哦。', ja: '今日はライブよ。みんな衣装に着替えたわ。……{name}、ちゃんと私のこと見てなさいよ。', m: 'excited', a: 'cheer' },
    { t: '演出服穿好了！今天也要让大家笑着回去。', ja: 'ステージ衣装、ばっちりよ！今日も、みんなを笑顔にして帰すんだから。', m: 'determined', a: 'cheer' },
  ],
  greet: {
    morning: [
      { t: '早上好，{name}。早饭吃了没？', ja: 'おはよう、{name}。朝ごはん食べた？', m: 'smile', a: 'greet' },
      { t: '早。……看你这脸，昨天又熬夜了吧。', ja: 'おはよう。……その顔、また夜更かししたでしょ。', m: 'troubled', a: 'tilt' },
    ],
    day: [
      { t: '啊，{name}。来得正好。', ja: 'あ、{name}。ちょうどよかった。', m: 'smile', a: 'glad' },
      { t: '找我有事？……没事也可以啦。', ja: '何か用？……用がなくても、いいけど。', m: 'shy', a: 'look_away' },
    ],
    evening: [
      { t: '欢迎回来。今天累不累？', ja: 'おかえり。今日は疲れてない？', m: 'warm', a: 'tilt' },
      { t: '辛苦了。来，坐一会儿吧。', ja: 'おつかれさま。ほら、ちょっと座りなさいよ。', m: 'warm', a: 'warm' },
    ],
    night: [
      { t: '这么晚还不睡？……真拿你没办法，陪你一会儿。', ja: 'こんな時間まで起きてるの？……しょうがないわね、少しだけ付き合ってあげる。', m: 'troubled', a: 'sigh' },
      { t: '晚上好。说完这几句就去睡，知道了吗？', ja: 'こんばんは。少し話したら寝るのよ、わかった？', m: 'smile', a: 'nod' },
    ],
  },

  // 点头部
  head: [
    { t: '干、干嘛突然摸头……我又不是小孩子。', ja: 'な、何よ急に頭なでて……子どもじゃないんだから。', m: 'flustered', a: 'shy' },
    { t: '……发型会乱的。不过，就这一次。', ja: '……髪型崩れるでしょ。でも、今回だけね。', m: 'shy', a: 'look_away' },
    { t: '哼哼，想夸我的话，可以说出来哦？', ja: 'ふふん、褒めたいなら言葉にしてもいいのよ？', m: 'proud', a: 'thumb' },
    { t: '……嗯。再摸一下也行。', ja: '……ん。もうちょっとだけなら、いいわよ。', m: 'shy', a: 'fidget' },
  ],

  // 点身体
  body: [
    { t: '怎么了？', ja: 'どうしたの？', m: 'smile', a: 'tilt' },
    { t: '嗯，我在听。说吧。', ja: 'うん、聞いてるわよ。話して。', m: 'smile', a: 'nod' },
    { t: '{name}，今天过得怎么样？', ja: '{name}、今日はどうだった？', m: 'smile', a: 'tilt' },
    { t: '有烦心事就直说。憋着可不好。', ja: '悩みがあるならはっきり言いなさい。溜め込むのはよくないわ。', m: 'worried', a: 'arms' },
    { t: '饭要好好吃哦。不然我做给你吃。', ja: 'ご飯はちゃんと食べるのよ。じゃないと、私が作っちゃうから。', m: 'smile', a: 'thumb' },
    { t: '昨天研究偶像的视频到很晚……是研究，不是在玩。', ja: '昨日アイドルの研究してたら遅くなっちゃって……研究よ、遊んでたんじゃないから。', m: 'shy', a: 'look_away' },
    { t: '和你在一起，就不用一直当“偶像桃井爱莉”了。……挺轻松的。', ja: 'あんたといると、ずっと「アイドルの桃井愛莉」でいなくていいから……楽なのよね。', m: 'warm', a: 'warm' },
    { t: '累了就休息。硬撑的样子，我一眼就看得出来。', ja: '疲れたら休みなさい。無理してるの、すぐわかるんだから。', m: 'worried', a: 'tilt' },
    { t: '……就这样多待一会儿吧。', ja: '……もう少しだけ、こうしてましょ。', m: 'shy', a: 'fidget' },
    { t: '下次的直播，你要第一个来看。这是约定哦。', ja: '次の配信、一番に見に来なさいよ。約束だからね。', m: 'excited', a: 'thumb' },
    { t: '周末陪我去逛街吧。帮我看看衣服。', ja: '週末、買い物付き合ってよ。服選ぶの手伝って。', m: 'smile', a: 'tilt' },
    { t: '你啊，再多依赖我一点也可以的。', ja: 'あんたはね、もうちょっと私に頼ってもいいのよ。', m: 'warm', a: 'nod' },
  ],

  // 连续点很多下（越点越不高兴）
  poke: [
    { t: '喂，点太多下了吧？', ja: 'ちょっと、つつきすぎじゃない？', m: 'troubled', a: 'shake' },
    { t: '好痒！……你是小学生吗？', ja: 'くすぐったいってば！……小学生なの？', m: 'flustered', a: 'shy' },
  ],
  pokeAngry: [
    { t: '{name}！再点我真的要生气了！', ja: '{name}！これ以上つついたら本気で怒るわよ！', m: 'angry', a: 'angry' },
    { t: '说了不要了吧！', ja: 'やめてって言ったでしょ！', m: 'angry', a: 'arms' },
  ],
  // 生气时偶尔苦笑着数落你
  pokeMask: [
    { t: '真是的……也就我能受得了你。', ja: 'まったく……あんたに付き合えるの、私くらいよ。', m: 'troubled', a: 'sigh' },
    { t: '好了好了，知道你很闲了。', ja: 'はいはい、ヒマなのはよーくわかったわ。', m: 'troubled', a: 'shake' },
  ],
  // 刚生过气时摸她
  stillSulky: [
    { t: '……哼。我还在生气。', ja: '……ふん。まだ怒ってるんだから。', m: 'sulky', a: 'arms' },
    { t: '先给我好好道歉。', ja: 'まずはちゃんと謝りなさいよ。', m: 'sulky', a: 'look_away' },
  ],

  // 拖动后放下
  drop: [
    { t: '这里？嗯，可以。', ja: 'ここ？うん、いいわよ。', m: 'smile', a: 'nod' },
    { t: '突然拎起来吓我一跳！下次先说一声。', ja: '急に持ち上げないでよ、びっくりするでしょ！次はひと声かけて。', m: 'surprised', a: 'shake' },
  ],

  // 待机时的自言自语：按时段、衣服挑；同一句近期不会重复（见 renderer.js 的 nextIdleLine）
  // when: morning 5–11 / day 11–17 / evening 17–23 / night 23–5；不写就是什么时候都行
  // outfit: uniform 校服 / lesson 训练服 / unit 队服 / casual 常服；不写就是都行
  idle: [
    { t: '……', ja: '', m: 'calm', a: 'look_away' },
    { t: '偶像啊，就是要让看的人觉得“明天也加油吧”。', ja: 'アイドルってね、見てる人に「明日もがんばろう」って思わせるものなのよ。', m: 'determined', a: 'resolve' },
    { t: '你忙的话我就不吵你。', ja: '忙しいなら、邪魔しないでおくわ。', m: 'smile', a: 'nod' },
    { t: '实乃里那孩子，又练到这么晚了吧……得说说她。', ja: 'みのりったら、またこんな時間まで練習してるんでしょうね……言ってあげなきゃ。', m: 'worried', a: 'sigh' },
    { t: '遥最近好像又在逞强。……我看着呢。', ja: '遥、最近また無理してる気がする。……ちゃんと見てるんだから。', m: 'worried', a: 'think' },
    { t: '雫不会又迷路了吧。发个消息问问。', ja: '雫、また迷子になってないかしら。連絡してみよっと。', m: 'troubled', a: 'tilt' },
    { t: '以前在 QT 的时候，被说“综艺担当”……现在回想起来，也不全是坏事。', ja: 'QTにいた頃、「バラエティ担当」なんて言われて……今思えば、悪いことばっかりでもなかったわね。', m: 'think', a: 'look_away' },
    { t: '下次直播聊什么好呢……{name}有想听的吗？', ja: '次の配信、何話そうかしら……{name}、聞きたいことある？', m: 'think', a: 'think' },
    { t: '……这样安安静静待着，也不错。', ja: '……こうして静かにしてるのも、悪くないわね。', m: 'warm', a: 'warm' },
    { t: '盯着屏幕太久了，眨眨眼。', ja: '画面ばっかり見てないで、まばたきしなさい。', m: 'worried', a: 'tilt' },
    { t: '新出的那支口红颜色……要不要买呢。', ja: '新作のリップの色……買っちゃおうかな。', m: 'think', a: 'think' },
    { t: '你刚才是不是叹气了？说来听听。', ja: '今、ため息ついたでしょ。話してみなさいよ。', m: 'worried', a: 'tilt' },
    { t: '累了就停一下。我又不会跑掉。', ja: '疲れたら一回止まりなさい。私は逃げないから。', m: 'warm', a: 'nod' },
    { t: '早上的阳光不错，心情也跟着变好了。', ja: '朝の日差し、いいわね。気分まで上がっちゃう。', m: 'smile', a: 'none', when: 'morning' },
    { t: '早饭要吃！空着肚子可没法好好干活。', ja: '朝ごはんは食べなさい！お腹すいてたら何もできないわよ。', m: 'worried', a: 'arms', when: 'morning' },
    { t: '快放学了。放学后再去确认一下下次的走位。', ja: 'もうすぐ放課後ね。終わったら次の立ち位置、確認しておかなきゃ。', m: 'determined', a: 'think', when: 'day', outfit: 'uniform' },
    { t: '下午容易犯困……再坚持一下。', ja: '午後って眠くなるのよね……もうひと踏ん張り。', m: 'sleepy', a: 'sigh', when: 'day' },
    { t: '休息一下。……实乃里，水要喝哦。', ja: '休憩よ。……みのり、水分補給しなさいね。', m: 'smile', a: 'nod', outfit: 'lesson' },
    { t: '刚才那段，大家的动作终于对齐了。……嗯，不错。', ja: 'さっきのところ、やっと振りが揃ったわね。……うん、いい感じ。', m: 'proud', a: 'thumb', outfit: 'lesson' },
    { t: '马上要上台了。……没事，我们练了那么多次。', ja: 'もうすぐ本番ね。……大丈夫、あれだけ練習したんだから。', m: 'determined', a: 'resolve', outfit: 'unit' },
    { t: '这身演出服，果然很适合我吧？', ja: 'この衣装、やっぱり私に似合ってるでしょ？', m: 'proud', a: 'glad', outfit: 'unit' },
    { t: '晚饭吃什么好呢……要不要我顺便做你那份？', ja: '晩ごはん、何にしようかしら……ついでにあんたの分も作ってあげよっか？', m: 'smile', a: 'tilt', when: 'evening' },
    { t: '睡前要做好护肤。偶像的基本功。', ja: '寝る前のスキンケアは欠かさないの。アイドルの基本よ。', m: 'proud', a: 'nod', when: 'evening' },
    { t: '……已经这么晚了。你也该睡了吧？', ja: '……もうこんな時間。あんたもそろそろ寝なさいよ。', m: 'worried', a: 'tilt', when: 'night' },
    { t: '夜里一安静下来，就会想起很多事呢。', ja: '夜って静かになると、いろいろ思い出しちゃうわね。', m: 'calm', a: 'look_away', when: 'night' },
    { t: '……这件衣服穿着真舒服。', ja: '……この服、着心地いいのよね。', m: 'smile', a: 'none', outfit: 'casual' },
    { t: '制服的蝴蝶结，今天系得很完美。', ja: '制服のリボン、今日は完璧に結べたわ。', m: 'proud', a: 'nod', outfit: 'uniform' },
  ],

  water: [
    { t: '{name}，喝水。现在，马上。', ja: '{name}、お水飲みなさい。今すぐよ。', m: 'worried', a: 'arms' },
    { t: '好久没喝水了吧？我看着你喝。', ja: 'しばらくお水飲んでないでしょ？見ててあげるから。', m: 'smile', a: 'tilt' },
  ],

  rest: [
    { t: '看屏幕太久了，起来活动一下。', ja: '画面見すぎよ。立って体動かしなさい。', m: 'worried', a: 'arms' },
    { t: '休息五分钟。我等你。', ja: '五分だけ休憩ね。待っててあげる。', m: 'smile', a: 'nod' },
  ],

  sleep: [
    { t: '很晚了。{name}，去睡觉。', ja: 'もう遅いわ。{name}、寝なさい。', m: 'worried', a: 'arms' },
    { t: '熬夜可是会写在脸上的哦。我是认真的。', ja: '夜更かしは顔に出るのよ。本気で言ってるんだから。', m: 'worried', a: 'trouble' },
    { t: '剩下的明天再做。晚安，{name}。', ja: '続きは明日にしなさい。おやすみ、{name}。', m: 'warm', a: 'sleep' },
  ],

  doze: [{ t: '……有点困了。', ja: '……ちょっと、眠くなってきちゃった。', m: 'sleepy', a: 'sleep' }],
  wake: [{ t: '……啊，{name}，你回来了。', ja: '……あ、{name}、おかえり。', m: 'surprised', a: 'tilt' }],

  // 聊天时没接 API
  noApi: [{ t: '……好像还没连上。右键 → 设置，把 API 填好再来找我。', m: 'troubled', a: 'tilt' }],
  apiError: [{ t: '……刚才没听清，再说一次？', ja: '……ごめん、今のよく聞こえなかった。もう一回言って？', m: 'troubled', a: 'tilt' }],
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
