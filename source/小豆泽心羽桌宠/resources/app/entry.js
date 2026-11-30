'use strict';
const path = require('node:path');
const characters = require('./characters.json');
const id = characters[path.basename(process.execPath, '.exe')];
if (!id) throw new Error('请通过各角色的桌宠程序启动。');
require('./members/' + id + '/main.js');
