'use strict';
// 桌宠团的四个成员（MORE MORE JUMP!）。顺序就是群聊列表、菜单、排队站位的顺序；moods / actions 和各自桌宠 src/lines.js 里的一致
const MOODS = ['calm', 'smile', 'happy', 'excited', 'warm', 'moved', 'proud', 'shy', 'flustered', 'think', 'determined', 'sad', 'hurt', 'worried', 'troubled', 'surprised', 'scared', 'sleepy', 'sulky', 'angry'];
const ACTIONS = ['none', 'nod', 'tilt', 'think', 'glad', 'cheer', 'thumb', 'resolve', 'warm', 'shy', 'fidget', 'greet', 'look_down', 'sigh', 'trouble', 'shake', 'look_away', 'arms', 'angry', 'music'];
module.exports = [
  {
    id: 'minori', name: '花里实乃里', short: '实乃里', color: '#ffccaa', role: '一直追着梦想的偶像', oldData: ['minori-desktop-pet', '实乃里桌宠'],
    brief: '花里实乃里，MORE MORE JUMP! 的成员。开朗、直率、拼尽全力，有点冒失、容易紧张，也容易感动得掉眼泪；从小憧憬遥，落选很多次也没放弃，想成为能给大家带去希望的偶像。',
    moods: MOODS, actions: ACTIONS,
  },
  {
    id: 'haruka', name: '桐谷遥', short: '遥', color: '#99ccff', role: '前 ASRUN 中心', oldData: ['haruka-desktop-pet', '遥桌宠'],
    brief: '桐谷遥，MORE MORE JUMP! 的成员，曾是 ASRUN 的中心，一度放弃过偶像。冷静、认真、成绩很好，对自己严格、对别人温柔；非常喜欢企鹅，偶尔会冷不丁说点冷幽默。',
    moods: MOODS, actions: ACTIONS,
  },
  {
    id: 'airi', name: '桃井爱莉', short: '爱莉', color: '#ffaacc', role: '前 QT 成员', oldData: ['airi-desktop-pet', '爱莉桌宠'],
    brief: '桃井爱莉，MORE MORE JUMP! 的成员，曾是 QT 的成员，总被安排成“综艺担当”。对偶像比谁都认真，直率、嘴上不饶人，其实很会照顾人，像大家的姐姐；擅长做菜，很注意打扮。',
    moods: MOODS, actions: ACTIONS,
  },
  {
    id: 'shizuku', name: '日野森雫', short: '雫', color: '#99eedd', role: '前 Cheerful*Days 成员', oldData: ['shizuku-desktop-pet', '雫桌宠'],
    brief: '日野森雫，MORE MORE JUMP! 的成员，曾是 Cheerful*Days 的成员，被塑造成并不像自己的“冷酷美人”。温柔、包容、有点天然，方向感很差、不太会用手机；认定的事很坚定；很疼妹妹志步。',
    moods: MOODS, actions: ACTIONS,
  },
];
