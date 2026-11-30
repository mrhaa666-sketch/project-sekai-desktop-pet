# 实乃里桌宠（源码）

需要先装 Node.js（18 以上）。在这个文件夹里打开命令行：

    npm install electron@33
    npx electron .

## 文件
- src/lines.js    台词；表情代号表（FACES）；心情 → 表情代号（MOODS）；动作 → 身体动作（ACTIONS）；站姿表（MOTION_STANCE）
- src/model/        校服模型（v2_05_minori_uniform_t05）
- src/model_lesson/ 训练服模型（v2_05_minori_lesson_t05）
- src/model_unit/   队服模型（MORE MORE JUMP!，v2_05_minori_unit_t05）
- src/model_casual/ 常服模型（v2_05_minori_casual_t06）
  四套的结构一样：faces/ 是 89 个表情（文件名保持英文，代号和文件名的对应在 lines.js 的 FACES 里），motions/ 是身体动作
- 表情代号对照.png / .txt  每个代号长什么样、对应的原文件名
- src/renderer.js 动画、点击、拖动、提醒气泡、聊天框；动作的站姿衔接也在这里
- src/motion.js   读取 .motion3.json、按时间求值；两个动作之间平滑过渡
- src/jianpu.js   简谱解析（写词窗口的曲子分析还在用）
- dance.js        3D 舞台（主进程）：舞台窗口、编舞面板、读模型 / vmd / 音乐、让聊天模型编舞、检查舞单
- src/dance.html / dance-ui.js        舞台窗口（透明）
- src/dance-panel.html / dance-panel.js  编舞面板
- src/lib3d/      打包好的 3D 舞台（stage3d.bundle.js：three.js r171 + MMD 读取 + 物理 + 舞步 + 防穿模）、ammo.js 物理引擎、舞步清单 moves.json
- src/stage3d-src/  3D 舞台的源码和重新打包的方法（见里面的说明.txt）
- models3d/minori/  3D 模型（花里实乃里 MMD 模型；原作者规约见 read me.txt：禁止二次配布、禁止商用）
- memory.js       长期记忆和资料库：调用 /embeddings 算向量，本地存 memory.json，余弦相似度检索；切段导入资料
- src/memory.html / memory.js  “她的记忆”窗口
- affection.js    好感值（affection.json，模型给 delta，单次/每日上限）和心情余韵（半衰期回落）
- src/affection.html / affection.js  好感调试窗口
- dnd.js          免打扰：Windows 上用常驻 PowerShell 查询 SHQueryUserNotificationState 和前台窗口是否全屏
- screen.js       看屏幕：截图（只在内存里）、“不看”名单、给看图模型的描述要求
- llm.js          聊天请求：OpenAI 兼容 / Claude / Gemini 三种接口，统一成同一种结果；读取模型列表
- brain.js        聊天大脑：拼提示词、记对话，默认人设也在这里；开语音时让它同时给出日语
- asr.js          语音识别：OpenAI 兼容的 /audio/transcriptions（默认硅基流动 SenseVoice），分段识别、过滤无效结果
- src/call.js     语音通话：说话检测、轮流对话、按句配音与字幕、停止/静音/挂断、过期结果丢弃
- src/vad-worklet.js 把麦克风声音切成 20ms 一帧
- voice.js        语音：把日语交给 MiniMax（T2A v2）用你的音色 ID 念出来，结果缓存在本地；心情 → 语气的对照也在这里
- main.js         窗口、托盘菜单、提醒计时、按时间换衣服、设置
- cover.js        翻唱：窗口、人声分离任务、识别歌词、转假名、用 MiniMax 念每个音节、保存
- cover-worker.js 人声分离（后台线程）：STFT（n_fft 7680 = 512×15 的混合基 FFT，hop 1024）→ MDX-Net → 逆变换
- src/cover-dsp.js 翻唱的声音处理：YIN 音高跟踪、切音符和乐句、歌词切音节、动态规划对齐、PSOLA 改音高和长度、混音
- src/cover.html / cover-ui.js  翻唱窗口
- models/Kim_Vocal_2.onnx  人声分离模型（UVR 公开模型，见 models/模型说明.txt）
- node_modules/onnxruntime-web、onnxruntime-common  运行 ONNX 模型（只留了 Node 用的 WebAssembly 版本）

## 衣服和时间
main.js 的 outfitByTime()：周一到周五 8:00–15:00 校服，周六、周日 8:00–17:00 训练服，其余时间常服。
isStageSunday()：按“1970 年以来第几周”做一次固定的哈希，约 1/4 的星期天是演出日，8:00–17:00 换成队服。
同样的算法（同一个常数 0x4d4d4a）放进其他 MMJ 成员的桌宠，同一个星期天大家会一起穿队服。
四套衣服共用同一个显示范围（renderer.js 的 REGIONS），换衣服时头和肩膀停在同一个位置。

## 自己接 AI
最简单：右键她 → 设置，填 API 地址、密钥、模型名，就能聊天。

想换成别的做法（本地模型、语音、加记忆等），只改 brain.js 里的 chat() 就行。
它收到：{ text: 你说的话, moods: {心情: 说明}, actions: {动作: 说明} }
它要返回：{ reply: "她说的话", mood: "心情", action: "动作", face: "表情代号（可省略）" }
face 填了有效代号就优先用它，否则按 mood 挑。
出错时返回 { error: "原因" }，没配置时返回 { error: "noapi" }。
mood / action / face 不在列表里时，桌宠会自动用 calm / none / 按心情挑。

## 语音（MiniMax）
设置里开启语音，填 MiniMax 密钥和音色 ID。流程：
聊天模型回复 { reply: 中文, ja: 日语, mood, ... } → voice.js 把 ja 交给 MiniMax → 桌宠播放并按音量对口型（参数 ParamMouthOpenY）。
固定台词的日语写在 src/lines.js 每句的 ja 里；每句第一次念时合成，之后读缓存（缓存在用户数据文件夹的 voice-cache 里）。

## 动作和衔接
src/lines.js 的 ACTIONS 里，同一个动作准备了好几种站姿下的版本（双手垂下、双手交握、手按胸口、抱臂……）。
- 每个身体动作开始、结束时更接近哪种站姿，是按手臂、手、腿的参数和各个 pose 比较算出来的，写在 MOTION_STANCE 里。
- 挑动作时，和她现在站姿一样的版本优先；动作做完就停在它结束时的站姿上，不会突然跳回固定的姿势。
  结束在不常待的姿势（还举着手之类）时，会用 1 秒多慢慢放回双手自然垂下的样子。
- 待机小动作（IDLE_MOVES）按站姿挑，里面有几个“换站姿”的动作（比如从双手垂下换到手按胸口），让她偶尔自然地换个姿势。
- 整个人的位移（ParamPositionX / ParamPositionY）每帧固定为 0：动作里自带的上下颠动、左右平移都去掉，她只在原地动。
- 张开双臂（会伸出窗口）、跳起来、身体大幅前倾的动作都没用。

## 语音通话（第一版：轮流对话）
你说话 → 说话检测（能量 + 自适应环境噪声，停顿超过设定时长算说完，太短的不提交，有单句上限）
→ asr.js 分段识别 → brain.js 以通话格式回复 { segments: [{ ja, zh }], mood, intensity, action, face }
→ 每句 ja 交给 voice.js 合成（下一句在上一句播放时就开始合成）→ 那句真正开始播放时显示对应的 zh 字幕。
- 通话和文字聊天共用同一份对话记录、同样的字段（reply = 中文、ja = 日语）；通话的记录带 via: "call"。
- 每次通话、每一轮都有编号；停止、挂断时取消还没回来的请求，迟到的结果因为编号对不上直接丢弃，也不会记进对话。
- 被打断的回复会在对话记录里标上 interrupted（说到第几句），模型下一轮就知道你没听完。
- 半双工：她说话、识别中、思考中都不收声，避免把她自己的声音当成输入；打断用“停止”按钮或“按住说话”。
- 各环节耗时（不含内容）写在用户数据文件夹的 call-timing.log。
以后再做：开口直接打断（需要可靠的回声消除）、流式识别和流式输出、逐字字幕对齐。

## 3D 舞台（dance.js + src/stage3d-src/）
每一帧的顺序（stage.js 的 poseFrame）：
1. 当前这一段的姿势：手写舞步（moves.js，按拍子算）/ 自定义姿势 / vmd（AnimationMixer 取样）
   抽象姿势是“手放在哪（以肩为原点、手臂长为 1）、身体转多少、脚踩在哪”，rig.js 换算成骨骼：
   手臂用两节骨的解析 IK（摆动给“腕”、扭转给“腕捩”，前臂的扭转给“手捩”），脚用模型自带的足 IK
2. 换段时从切换那一刻的骨骼快照平滑过渡 0.45 秒（位置线性插值、旋转球面插值）
3. 腿的 IK（CCDIKSolver）→ 两条腿交叉就把脚分开
4. 手臂防穿模（collide.js）：碰撞体直接用模型里“跟随骨骼”的刚体（身体、头、腿、手臂的胶囊和球），
   每条手臂分上臂、前臂、手三段检查；插进去了就试几种“肘往外转 + 手往外推”，选插得最浅、改动最小的，
   手的朝向保持不变；需要修正时马上到位，不需要了再慢慢放开
5. 付与（扭转骨分担旋转）→ 物理（MMDPhysics，头发和裙子）→ 表情（morph，自动眨眼，跟着音乐张嘴）→ 描边渲染
音乐：beats.js 用分频段的起音强度做自相关估计 BPM（70–180，偏好 120 附近），再找第一拍的相位。
编舞：dance.js 把舞步清单（src/lib3d/moves.json）、导入的 vmd、自定义姿势的写法交给聊天模型，要求只输出 JSON；
回来的舞单逐项检查（不认识的舞步丢掉、拍数和角度限制在范围内）再交给舞台。

## 翻唱（用克隆音色唱给的歌）
MiniMax 的音乐翻唱接口不能用自己克隆的音色，所以这里是在本机做的：
1. 人声分离：cover-worker.js 在 worker_threads 里用 onnxruntime-web（wasm，多线程）跑 Kim_Vocal_2；伴奏 = 原曲 − 人声；结果按文件 SHA-1 缓存（用户数据/cover-cache，最多 3 首）
2. 原唱分析：降到 16kHz，YIN（FFT 自相关）每 10ms 一帧 → 有声判断、八度纠错、平滑 → 按音高跳变、音量起伏切音符，停顿 > 0.25 秒切乐句
3. 歌词 → 音节：日语按拍（拗音、促音并到前一拍，ー 记成拉长），中文按字；对齐用动态规划：一个音节占 1–8 个音符，跨乐句停顿代价大，换行尽量对上乐句
4. 合成：每种读音调一次 MiniMax（日语念“かー”这样带长音的，语速 0.9，不带语气），分析出辅音段和元音的周期标记；
   辅音原样贴在音符前，元音用 PSOLA 按原唱的音高曲线一个周期一个周期放（超出原长度时在元音中段来回取），音量跟着原唱
5. 混音：人声响度对齐原唱 → Freeverb 混响 → 加伴奏 → 柔和限幅到 -1dB

## 根据曲子写歌词（硅基流动）
- `lyrics.js`：主进程，写词窗口与硅基流动接口（/models、/chat/completions 流式、听曲用 audio_url、/audio/transcriptions），超时与取消
- `preload-lyrics.js`、`src/lyrics.html`、`src/lyrics-ui.js`：写词窗口
- `src/lyrics-analysis.js`：曲子分析（频谱/节拍/段落/调性），`src/lyrics-worker.js` 在后台线程里跑音频分析
- 离线检查：在本目录执行 `node --test test/*.test.js`（插件系统回归 + 写词分析，不联网）

