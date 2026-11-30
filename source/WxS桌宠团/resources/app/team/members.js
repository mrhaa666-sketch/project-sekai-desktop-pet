'use strict';

const roster = [
  {
    "id": "tsukasa",
    "name": "天马司",
    "short": "司",
    "color": "#ffaa00",
    "role": "座长、演员",
    "oldData": [
      "VBSDesktopPets/Tsukasa"
    ]
  },
  {
    "id": "emu",
    "name": "凤笑梦",
    "short": "笑梦",
    "color": "#ff66bb",
    "role": "演员",
    "oldData": [
      "VBSDesktopPets/Emu"
    ]
  },
  {
    "id": "nene",
    "name": "草薙宁宁",
    "short": "宁宁",
    "color": "#33dd99",
    "role": "音乐剧演员",
    "oldData": [
      "VBSDesktopPets/Nene"
    ]
  },
  {
    "id": "rui",
    "name": "神代类",
    "short": "类",
    "color": "#bb88ed",
    "role": "导演、演员",
    "oldData": [
      "VBSDesktopPets/Rui"
    ]
  }
];

module.exports = roster.map(member => {
  const persona = require('../members/' + member.id + '/persona');
  return {
    ...member,
    brief: persona.text,
    jaTone: persona.voice,
    moods: ['calm', 'soft', 'warm', 'happy', 'shy', 'flustered', 'proud', 'think', 'serious', 'sad', 'hurt', 'troubled', 'worried', 'surprised', 'sleepy', 'sulky', 'angry'],
    actions: ['none', 'nod', 'tilt', 'think', 'shy', 'glad', 'proud', 'look_down', 'sigh', 'trouble', 'shake', 'look_away', 'surprise', 'angry', 'sleep'],
  };
});
