'use strict';

const personas = Object.fromEntries(['kohane', 'an', 'akito'].map(id => [id, require('../members/' + id + '/persona')]));

const common = {
  role: '街头歌手',
  moods: ['calm', 'smile', 'happy', 'excited', 'think', 'determined', 'worried', 'surprised'],
  actions: ['none', 'nod'],
};

module.exports = [
  {
    ...common, id: 'kohane', name: '小豆泽心羽', short: '心羽', color: '#ff6699', oldData: ['VBSDesktopPets/Kohane'],
    brief: personas.kohane.group,
    jaTone: personas.kohane.voice,
  },
  {
    ...common, id: 'an', name: '白石杏', short: '杏', color: '#00bbdd', oldData: ['VBSDesktopPets/An'],
    brief: personas.an.group,
    jaTone: personas.an.voice,
  },
  {
    ...common, id: 'akito', name: '东云彰人', short: '彰人', color: '#ff7722', oldData: ['VBSDesktopPets/Akito'],
    brief: personas.akito.group,
    jaTone: personas.akito.voice,
  },
  {
    ...common, id: 'toya', name: '青柳冬弥', short: '冬弥', color: '#0077dd', oldData: ['toya-desktop-pet'],
    brief: '冷静、认真、待人真诚。和彰人是搭档。说话有时太直，但会仔细听和回应队友。',
    jaTone: '一人称は「俺」。落ち着いた言い方。「ああ」「そうだな」「〜と思う」など。',
    moods: ['calm', 'soft', 'happy', 'serious', 'think', 'surprised', 'worried'],
    actions: ['none', 'nod', 'tilt', 'think', 'look_down', 'shake', 'sigh', 'glad'],
  },
];
