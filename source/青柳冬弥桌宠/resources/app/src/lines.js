// 台词、心情、动作。
// 冬弥冷静、话不多，表情不夸张但比看上去柔和：会有淡淡的笑，认真时会托下巴想事情。
// t = 台词，ja = 配音用的日语（空 = 不配音），m = 心情（决定表情），a = 动作（决定身体动作）。
// {name} 会替换成设置里的称呼（日语里换成「日语称呼」）。
'use strict';

// 表情代号表：代号 → [文件名, 说明]。文件在 model/faces/文件名.motion3.json。
// 文件名保持英文，是为了解压时不会因为中文文件名出乱码；平时只用中文代号。
// 吃东西、唱歌、打喷嚏这类特殊场合的表情没有收进来。想加新表情：把文件放进 model/faces/，再在这里加一行。
window.FACES = {
  '平静': ['face_normal_01', '平常脸（默认）'],
  '平静2': ['face_dcnormal_01', '平常脸，眼神更柔和一点'],
  '闭眼': ['face_closeeye_01', '静静地闭着眼'],
  '闭眼2': ['face_closeeye_02', '闭着眼，放松'],
  '淡笑1': ['face_smile_03', '淡淡的笑'],
  '淡笑2': ['face_smile_04', '淡淡的笑，眼睛弯一点'],
  '淡笑3': ['face_smile_05', '放松的浅笑'],
  '微笑': ['face_dcsmile_01', '温和的微笑'],
  '开心': ['face_smile_01', '明显地笑了'],
  '开心2': ['face_smile_02', '开心地笑'],
  '眼睛发亮': ['face_sparkling_01', '眼睛发亮（听到喜欢的东西）'],
  '眼睛发亮2': ['face_sparkling_02', '眼睛发亮，很期待'],
  '害羞': ['face_shy_01', '脸红，有点不好意思'],
  '害羞2': ['face_shy_02', '脸红，移开一点视线'],
  '得意': ['face_doya_01', '有点得意'],
  '认真': ['face_serious_01', '认真'],
  '认真2': ['face_serious_02', '认真，皱一点眉'],
  '认真3': ['face_dcserious_01', '认真地注视'],
  '思考': ['face_serious_03', '在想事情'],
  '思考2': ['face_dctrouble_04', '想不明白，有点困惑'],
  '为难1': ['face_trouble_01', '为难'],
  '为难2': ['face_trouble_02', '为难，想说什么'],
  '困扰': ['face_trouble_03', '困扰'],
  '困扰2': ['face_trouble_04', '困扰，冒一点汗'],
  '苦笑': ['face_trouble_06', '为难地笑'],
  '担心': ['face_worry_01', '担心'],
  '低落1': ['face_sad_01', '低落'],
  '低落2': ['face_sad_02', '低落，嘴微张'],
  '低落3': ['face_sad_05', '低落，垂着眼'],
  '难过': ['face_sad_07', '难过'],
  '难过2': ['face_dcsad_01', '难过，有阴影'],
  '惊讶': ['face_surprise_01', '惊讶'],
  '惊讶2': ['face_surprise_02', '惊讶，睁大眼睛'],
  '吓到': ['face_scared_01', '被吓到（比如往高处看）'],
  '不满': ['face_disgust_01', '不满，皱眉'],
  '生气1': ['face_angry_01', '生气'],
  '生气2': ['face_angry_02', '生气，皱眉'],
  '生气3': ['face_angry_04', '很生气'],
  '移开视线': ['face_lookaway_01l', '眼睛看向一边'],
  '移开视线2': ['face_lookaway_01r', '眼睛看向另一边'],
  '一言难尽': ['face_e_01', '一言难尽，说不出话'],
  '愣住': ['face_smallmouth_01', '愣了一下'],
  '投入': ['face_fever_03', '很投入，脸有点红'],
};

// 心情 → 表情 + 动作。
// faces：[表情代号, 强度]，强度 0~1。rare：偶尔才出现的表情，chance 是出现概率。
// actions：这个心情常用的身体动作；AI 没选动作时从这里挑。
window.MOODS = {
  calm:      { faces: [['平静', 1], ['平静2', 1]], actions: ['none', 'nod', 'tilt'], desc: '平静、平常的样子（默认）' },
  soft:      { faces: [['平静2', 1], ['淡笑1', 0.6]], rare: { chance: 0.25, faces: [['微笑', 0.6]] }, actions: ['nod', 'tilt'], desc: '心情不错、放松' },
  warm:      { faces: [['微笑', 0.7], ['淡笑3', 0.7]], actions: ['nod', 'glad'], desc: '心里暖和、被打动' },
  happy:     { faces: [['开心', 0.75], ['淡笑2', 0.8], ['眼睛发亮', 0.7]], actions: ['glad', 'nod'], desc: '开心（比如聊到音乐、咖啡、喜欢的书）' },
  shy:       { faces: [['害羞', 0.7], ['害羞2', 0.7]], actions: ['shy', 'look_away'], desc: '有点不好意思' },
  flustered: { faces: [['害羞2', 0.85], ['困扰2', 0.6]], actions: ['shy', 'look_away'], desc: '被说中、有点慌' },
  proud:     { faces: [['得意', 0.7], ['淡笑1', 0.7]], actions: ['proud', 'nod'], desc: '有自信、有点得意' },
  think:     { faces: [['思考', 0.7], ['平静', 1]], actions: ['think', 'tilt'], desc: '在想事情、不太确定' },
  serious:   { faces: [['认真', 0.8], ['认真3', 0.8]], actions: ['nod', 'think'], desc: '认真、专注（谈音乐或重要的事）' },
  sad:       { faces: [['低落1', 0.65], ['低落3', 0.65]], actions: ['look_down', 'sigh'], desc: '低落、难过' },
  hurt:      { faces: [['难过', 0.7], ['低落2', 0.7]], actions: ['look_down', 'sigh'], desc: '受伤、很难受' },
  troubled:  { faces: [['为难1', 0.65], ['困扰', 0.65], ['苦笑', 0.6]], actions: ['trouble', 'shake'], desc: '困扰、为难' },
  worried:   { faces: [['担心', 0.7]], actions: ['tilt', 'look_down'], desc: '担心对方' },
  surprised: { faces: [['惊讶', 0.7], ['愣住', 0.8]], actions: ['tilt', 'surprise'], desc: '有点吃惊' },
  sleepy:    { faces: [['闭眼', 1], ['闭眼2', 1]], actions: ['sleep'], desc: '困了、闭眼' },
  sulky:     { faces: [['不满', 0.6], ['移开视线', 0.7]], actions: ['shake', 'sigh', 'look_away'], desc: '有点不高兴' },
  angry:     { faces: [['生气1', 0.6], ['生气2', 0.6]], actions: ['shake', 'angry'], desc: '生气（冷下来的那种）' },
};

// 动作 → 身体动作（随机挑一个）
// 只用姿势比较安静的动作，不用举手、挥手这类夸张的。
window.ACTIONS = {
  none:      { bodies: [], desc: '不做动作' },
  nod:       { bodies: ['m-adult18-nod', 'm-adult18-nod', 'm-normal13-nod', 'm-normal16-nod', 'm-normal17-nod'], desc: '点头' },
  tilt:      { bodies: ['m-adult18-tilthead', 'm-adult18-tilthead', 'm-normal13-tilthead', 'm-normal16-tilthead'], desc: '歪头' },
  think:     { bodies: ['m-cool08-think', 'm-cool08-thinkB', 'm-adult09-pose'], desc: '托着下巴想事情' },
  shy:       { bodies: ['m-cool03-blushed', 'm-cool03-pose'], desc: '不好意思地摸后脑勺' },
  glad:      { bodies: ['m-normal17-nod', 'm-adult18-nod', 'm-proud07-nod'], desc: '高兴地点点头' },
  proud:     { bodies: ['m-normal13-pride', 'm-normal14-pride', 'm-normal17-smug'], desc: '有自信的样子' },
  look_down: { bodies: ['m-adult18-lookdown', 'm-normal13-lookdown', 'm-normal14-lookdown'], desc: '垂下视线' },
  sigh:      { bodies: ['m-normal13-sigh', 'm-normal14-sigh'], desc: '叹气' },
  trouble:   { bodies: ['m-cool03-trouble', 'm-adult18-trouble'], desc: '为难' },
  shake:     { bodies: ['m-normal13-shakehead', 'm-normal14-shakehead', 'm-normal16-shakehead'], desc: '摇头' },
  look_away: { bodies: ['m-normal14-lookaround'], desc: '移开视线、看看周围' },
  surprise:  { bodies: ['m-normal13-forward', 'm-normal17-forward'], desc: '身体往前一下（吃惊、在意）' },
  angry:     { bodies: ['m-normal13-angry', 'm-normal14-angry'], desc: '生气' },
  sleep:     { bodies: ['m-adult18-lookdown'], desc: '打瞌睡' },
};

// AI 直接点名表情代号时的强度
window.FACE_STRENGTH_DEFAULT = 0.7;
// 脸上的阴影默认一律不加；只有 AI 直接点名下面这几个时才保留
window.SHADOW_FACES = new Set(['难过2', '吓到']);
window.FACE_STRENGTH_FULL = new Set(['平静', '平静2', '闭眼', '闭眼2']);

window.LINES = {
  // 没接聊天模型时，零点、生日和纪念日用的固定台词（零点这一句沿用旧的设置名 nightcord）
  nightcord: [{ t: '……零点了。日期换了。今天就到这里吧，{name}也早点休息。', ja: '……零時か。日付が変わったな。今日はここまでにしよう。{name}も早めに休んでくれ。', m: 'calm', a: 'nod' }],
  birthdaySelf: [{ t: '……今天是我的生日。被祝贺还是有点不好意思。不过，谢谢。', ja: '……今日は俺の誕生日なんだ。祝われるのは少し照れくさいな。でも、ありがとう。', m: 'shy', a: 'shy' }],
  birthdayUser: [{ t: '{name}，生日快乐。……我想了很久该说什么，结果还是只有这句。但是是真心的。', ja: '{name}、誕生日おめでとう。……何を言うか随分考えたが、結局これしか出てこなかった。だが、本心だ。', m: 'warm', a: 'glad' }],
  anniversary: [{ t: '今天是个特别的日子。……我记得的。', ja: '今日は特別な日だな。……ちゃんと覚えている。', m: 'warm', a: 'nod' }],
  // 你在小提琴窗口里写了谱子拉给他听
  synthListen: [
    { t: '……嗯，我在听。', ja: '……ああ、聴いている。', m: 'calm', a: 'nod' },
    { t: '是{name}写的吗。……我仔细听听。', ja: '{name}が書いたのか。……しっかり聴かせてもらう。', m: 'serious', a: 'tilt' },
    { t: '小提琴的声音……果然还是很好。', ja: 'バイオリンの音……やっぱりいいな。', m: 'soft', a: 'nod' },
    { t: '这里的旋律走向，很有意思。', ja: 'ここの旋律の流れ、面白いな。', m: 'happy', a: 'think' },
  ],
  outfitCasual: [
    { t: '换好了。……放学之后，还要去练歌。', ja: '着替えた。……放課後は、練習があるからな。', m: 'calm', a: 'nod' },
    { t: '今天的课结束了。', ja: '今日の授業は終わりだ。', m: 'calm', a: 'none' },
    { t: '换下制服了。……这样比较好活动。', ja: '制服を脱いだ。……こっちの方が動きやすい。', m: 'soft', a: 'nod' },
  ],
  outfitUnit: [
    { t: '换好队服了。……下次的演出，想再唱得好一点。', ja: '衣装に着替えた。……次のライブでは、もっといい歌を届けたい。', m: 'calm', a: 'nod' },
  ],
  outfitCasualAfterUnit: [
    { t: '……换回这身了。', ja: '……いつもの服に着替えた。', m: 'calm', a: 'none' },
  ],
  outfitUniform: [
    { t: '……该去学校了。', ja: '……そろそろ学校だな。', m: 'calm', a: 'nod' },
    { t: '换好制服了。今天轮到我值图书室的班。', ja: '制服に着替えた。今日は図書室の当番なんだ。', m: 'calm', a: 'none' },
  ],
  greet: {
    morning: [
      { t: '早上好。', ja: 'おはよう。', m: 'calm', a: 'nod' },
      { t: '早，{name}。……昨天睡得好吗。', ja: 'おはよう、{name}。……昨日はよく眠れたか？', m: 'soft', a: 'tilt' },
    ],
    day: [
      { t: '嗯，{name}来了啊。', ja: 'ああ、{name}か。', m: 'calm', a: 'nod' },
      { t: '{name}。来得正好，我刚想到一段旋律。', ja: '{name}。ちょうどよかった、今ひとつ旋律が浮かんだところだ。', m: 'happy', a: 'glad' },
    ],
    evening: [
      { t: '回来了。今天辛苦了。', ja: 'おかえり。今日もお疲れさま。', m: 'soft', a: 'nod' },
      { t: '刚和彰人练完歌。……{name}今天过得怎么样。', ja: 'さっき彰人との練習が終わった。……{name}は、今日どうだった？', m: 'calm', a: 'tilt' },
    ],
    night: [
      { t: '这个时间还醒着啊。', ja: 'こんな時間まで起きているのか。', m: 'calm', a: 'tilt' },
      { t: '已经很晚了。……不过，既然来了，就稍微聊一会儿吧。', ja: 'もう遅いな。……だが、来たのなら少しだけ話そう。', m: 'soft', a: 'nod' },
    ],
  },

  // 点头部
  head: [
    { t: '……头？怎么了。', ja: '……頭？　どうした。', m: 'surprised', a: 'tilt' },
    { t: '被摸头的话……有点不好意思。', ja: '頭を撫でられると……少し照れるな。', m: 'shy', a: 'shy' },
    { t: '头发上有什么东西吗。', ja: '髪に何かついているのか？', m: 'think', a: 'tilt' },
    { t: '……不讨厌。', ja: '……嫌じゃない。', m: 'soft', a: 'look_away' },
  ],

  // 点身体
  body: [
    { t: '怎么了。', ja: 'どうした。', m: 'calm', a: 'tilt' },
    { t: '嗯，我在听。', ja: 'ああ、聞いている。', m: 'calm', a: 'nod' },
    { t: '{name}，今天怎么样？', ja: '{name}、今日はどうだった？', m: 'calm', a: 'tilt' },
    { t: '在忙吗。我在旁边看书就好。', ja: '忙しいのか。俺は横で本でも読んでいる。', m: 'calm', a: 'nod' },
    { t: '要喝咖啡吗？……我刚好也想喝。', ja: 'コーヒー、飲むか？……ちょうど俺も飲みたかった。', m: 'soft', a: 'tilt' },
    { t: '最近在读一本推理小说。犯人到现在都没猜出来。', ja: '最近、推理小説を読んでいる。犯人がまだわからないんだ。', m: 'think', a: 'think' },
    { t: '和{name}待在一起，心里会很安静。', ja: '{name}といると、心が静かになる。', m: 'warm', a: 'nod' },
    { t: '累了就说。我不会觉得麻烦。', ja: '疲れたら言ってくれ。面倒だとは思わない。', m: 'calm', a: 'nod' },
    { t: '……再待一会儿也可以吗。', ja: '……もう少し、ここにいてもいいか？', m: 'shy', a: 'look_away' },
    { t: '{name}，饭吃了吗。要好好吃饭。', ja: '{name}、飯は食べたか？　ちゃんと食べないとだめだぞ。', m: 'worried', a: 'tilt' },
    { t: '要听我拉一段小提琴吗？', ja: 'バイオリン、少し弾こうか？', m: 'soft', a: 'tilt' },
  ],

  // 连续点很多下
  poke: [
    { t: '……有什么事吗。', ja: '……何か用か？', m: 'troubled', a: 'tilt' },
    { t: '这样戳的话，我没法专心。', ja: 'そうつつかれると、集中できないんだが。', m: 'troubled', a: 'trouble' },
  ],
  pokeAngry: [
    { t: '……够了。', ja: '……もういいだろう。', m: 'angry', a: 'shake' },
    { t: '请适可而止。', ja: 'いい加減にしてくれ。', m: 'angry', a: 'angry' },
  ],
  // 刚生过气时摸他
  stillSulky: [
    { t: '……现在先别。', ja: '……今はやめてくれ。', m: 'sulky', a: 'look_away' },
    { t: '……。', ja: '', m: 'sulky', a: 'look_away' },
  ],

  // 拖动后放下
  drop: [
    { t: '这里吗。嗯。', ja: 'ここか。ああ。', m: 'calm', a: 'nod' },
    { t: '……别把我举太高。我不擅长高的地方。', ja: '……あまり高く持ち上げないでくれ。高いところは苦手なんだ。', m: 'troubled', a: 'trouble' },
  ],

  // 待机时的自言自语：按时段、衣服挑；同一句近期不会重复（见 renderer.js 的 nextIdleLine）
  // when: morning 5–11 / day 11–17 / evening 17–23 / night 23–5；不写就是什么时候都行
  // outfit: uniform 校服 / unit 队服 / casual 常服；不写就是都行
  idle: [
    { t: '……', ja: '', m: 'calm', a: 'look_away' },
    { t: '副歌的地方……再改一下和声会更好吗。', ja: 'サビのところ……もう少しハーモニーを変えた方がいいか。', m: 'think', a: 'think' },
    { t: '{name}忙的话，我就安静待着。', ja: '{name}が忙しいなら、静かにしている。', m: 'calm', a: 'nod' },
    { t: '彰人说新歌的节奏要再狠一点。……“狠”是什么程度呢。', ja: '彰人に、新曲のリズムはもっと攻めろと言われた。……「攻める」とは、どの程度だろう。', m: 'think', a: 'tilt' },
    { t: '这本书的结局，还是没想到。', ja: 'この本の結末は、予想できなかったな。', m: 'think', a: 'look_down' },
    { t: '……这样待着，挺好的。', ja: '……こうしているのは、悪くない。', m: 'soft', a: 'nod' },
    { t: '司前辈又在计划很厉害的表演了。……听说这次要从高处跳下来。', ja: '司先輩がまたすごいショーを企画しているらしい。……今度は高いところから飛ぶそうだ。', m: 'troubled', a: 'trouble' },
    { t: '小豆沢最近进步很快。我也不能输。', ja: '小豆沢は最近ぐんぐん伸びている。俺も負けていられないな。', m: 'serious', a: 'nod' },
    { t: '白石说我太认真了。……认真不好吗。', ja: '白石に、真面目すぎると言われた。……真面目なのは、だめなのか？', m: 'think', a: 'tilt' },
    { t: '以前拉小提琴只是为了不让父亲失望。……现在，好像不一样了。', ja: '昔はバイオリンを、父さんを失望させないために弾いていた。……今は、少し違う気がする。', m: 'think', a: 'look_down' },
    { t: '{name}那边，现在安静吗。', ja: '{name}の方は、今静かか？', m: 'calm', a: 'tilt' },
    { t: '不说话也没关系。我在这里。', ja: '話さなくてもいい。俺はここにいる。', m: 'soft', a: 'nod' },
    { t: '屏幕看久了，眼睛会累的。', ja: '画面を見続けると、目が疲れるぞ。', m: 'worried', a: 'tilt' },
    { t: '想喝咖啡了。……再配一块曲奇。', ja: 'コーヒーが飲みたくなってきた。……クッキーもあるといい。', m: 'soft', a: 'look_away' },
    { t: '超越 RAD WEEKEND……还差得远。但一定会做到。', ja: 'RAD WEEKENDを超える……まだ遠い。だが、必ずやってみせる。', m: 'serious', a: 'nod' },
    { t: '……刚才那段，用小提琴拉出来应该会很好听。', ja: '……さっきのフレーズ、バイオリンで弾いたらきっと綺麗だ。', m: 'happy', a: 'think' },
    { t: '早上的空气很清爽。', ja: '朝の空気は澄んでいるな。', m: 'calm', a: 'none', when: 'morning' },
    { t: '早饭吃了吗。……我是认真问的。', ja: '朝飯は食べたか？……真面目に聞いている。', m: 'calm', a: 'tilt', when: 'morning' },
    { t: '午休去图书室还书吧。', ja: '昼休みに図書室へ本を返しに行こう。', m: 'calm', a: 'nod', when: 'day', outfit: 'uniform' },
    { t: '下午的阳光很适合看书。', ja: '午後の日差しは、読書にちょうどいい。', m: 'soft', a: 'look_away', when: 'day' },
    { t: '……这个时间，有点容易犯困。', ja: '……この時間は、少し眠くなるな。', m: 'sleepy', a: 'tilt', when: 'day' },
    { t: '今晚也要去练歌。', ja: '今夜も練習だ。', m: 'serious', a: 'nod', when: 'evening', outfit: 'casual' },
    { t: '天黑得越来越早了。', ja: '日が暮れるのが、早くなってきたな。', m: 'calm', a: 'look_away', when: 'evening' },
    { t: '晚饭……{name}打算吃什么？', ja: '夕飯は……{name}は何にするんだ？', m: 'calm', a: 'tilt', when: 'evening' },
    { t: '……已经这么晚了。{name}还不睡吗。', ja: '……もうこんな時間か。{name}はまだ寝ないのか？', m: 'worried', a: 'tilt', when: 'night' },
    { t: '夜里很安静，适合写曲子。', ja: '夜は静かで、曲を書くのにちょうどいい。', m: 'calm', a: 'think', when: 'night' },
    { t: '明天还要早起的话，别熬太晚。', ja: '明日も早いなら、あまり夜更かしするな。', m: 'worried', a: 'nod', when: 'night' },
    { t: '这身衣服比较方便，去街上练歌也不显眼。', ja: 'この服は動きやすいし、街で歌っても目立たない。', m: 'calm', a: 'none', outfit: 'casual' },
    { t: '制服的领带……今天系得还算整齐。', ja: '制服のネクタイ……今日はきちんと締められた。', m: 'calm', a: 'look_down', outfit: 'uniform' },
  ],

  water: [
    { t: '{name}，喝点水吧。', ja: '{name}、水を飲んだ方がいい。', m: 'calm', a: 'tilt' },
    { t: '很久没喝水了。……去倒一杯吧，我等你。', ja: 'しばらく水を飲んでいないだろう。……一杯取ってきてくれ。待っている。', m: 'worried', a: 'tilt' },
  ],

  rest: [
    { t: '一直盯着屏幕了。站起来活动一下吧。', ja: 'ずっと画面を見ているな。少し立って体を動かそう。', m: 'calm', a: 'tilt' },
    { t: '休息五分钟吧。练琴的时候也是，休息一下效率反而更高。', ja: '五分だけ休もう。練習も、休みを挟んだ方が捗るんだ。', m: 'soft', a: 'nod' },
  ],

  sleep: [
    { t: '已经很晚了。……{name}，去睡吧。', ja: 'もう遅い。……{name}、そろそろ寝よう。', m: 'worried', a: 'sigh' },
    { t: '熬夜对身体不好。……我也会注意的。', ja: '夜更かしは体に悪い。……俺も気をつける。', m: 'troubled', a: 'look_down' },
    { t: '剩下的明天再继续吧。晚安。', ja: '続きはまた明日にしよう。おやすみ。', m: 'sleepy', a: 'sleep' },
  ],

  doze: [{ t: '……有点困了。', ja: '……少し、眠くなってきた。', m: 'sleepy', a: 'sleep' }],
  wake: [{ t: '……啊。{name}回来了。', ja: '……ああ。{name}、戻ったのか。', m: 'surprised', a: 'tilt' }],

  // 聊天时没接 API
  noApi: [{ t: '……我还不能好好回答。右键 → 设置，填好 API 就可以了。', m: 'think', a: 'tilt' }],
  apiError: [{ t: '……刚才没听清。能再说一次吗。', ja: '……今のは聞き取れなかった。もう一度言ってくれるか？', m: 'troubled', a: 'tilt' }],
};

// 平时站着的姿势和表情（两手自然放下）
window.IDLE = { b: 'm-adult18-pose', f: '平静' };
// 偶尔的小动作（不说话）：歪头、换一下站姿、抱臂、托下巴
window.IDLE_MOVES = ['m-adult18-tilthead', 'm-adult18-tilthead', 'm-normal13-pose', 'm-normal16-pose', 'm-cool08-pose', 'm-normal14-lookaround'];
