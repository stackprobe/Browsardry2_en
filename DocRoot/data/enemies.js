'use strict';
// IDs are permanent save identifiers. Do not reuse a retired ID.
const BrowsardryEnemies = [
  {
    "id": 0,
    "name": "洞穴ねずみ",
    "town": 0,
    "boss": false,
    "health": 16,
    "attack": 6,
    "experience": 14,
    "gold": 18,
    "image": "./assets/enemies/cave-rat.png"
  },
  {
    "id": 1,
    "name": "骨の兵士",
    "town": 0,
    "boss": false,
    "health": 28,
    "attack": 10,
    "experience": 22,
    "gold": 28,
    "image": "./assets/enemies/bone-soldier.png"
  },
  {
    "id": 2,
    "name": "夜の盗賊",
    "town": 0,
    "boss": false,
    "health": 42,
    "attack": 15,
    "experience": 30,
    "gold": 38,
    "image": "./assets/enemies/night-thief.png"
  },
  {
    "id": 3,
    "name": "墓守の騎士",
    "town": 0,
    "boss": true,
    "health": 460,
    "attack": 100,
    "experience": 110,
    "gold": 230,
    "image": "./assets/enemies/grave-knight.png"
  },
  {
    "id": 12,
    "name": "王都の魔猟犬",
    "town": 1,
    "boss": false,
    "health": 210,
    "attack": 70,
    "experience": 26,
    "gold": 32,
    "image": "./assets/enemies/royal-hound.png"
  },
  {
    "id": 13,
    "name": "空ろな近衛",
    "town": 1,
    "boss": false,
    "health": 255,
    "attack": 80,
    "experience": 38,
    "gold": 46,
    "image": "./assets/enemies/hollow-sentinel.png"
  },
  {
    "id": 14,
    "name": "宮廷の亡霊",
    "town": 1,
    "boss": false,
    "health": 305,
    "attack": 91,
    "experience": 48,
    "gold": 56,
    "image": "./assets/enemies/court-shade.png"
  },
  {
    "id": 15,
    "name": "誓約の摂政",
    "town": 1,
    "boss": true,
    "health": 850,
    "attack": 147,
    "experience": 200,
    "gold": 340,
    "image": "./assets/enemies/oathbound-regent.png"
  },
  {
    "id": 16,
    "name": "灰の香炉",
    "town": 2,
    "boss": false,
    "health": 440,
    "attack": 116,
    "experience": 45,
    "gold": 55,
    "image": "./assets/enemies/ash-censer.png"
  },
  {
    "id": 17,
    "name": "堕ちた巡礼者",
    "town": 2,
    "boss": false,
    "health": 501,
    "attack": 125,
    "experience": 58,
    "gold": 70,
    "image": "./assets/enemies/fallen-pilgrim.png"
  },
  {
    "id": 18,
    "name": "砕翼の聖像",
    "town": 2,
    "boss": false,
    "health": 567,
    "attack": 135,
    "experience": 76,
    "gold": 88,
    "image": "./assets/enemies/broken-seraph.png"
  },
  {
    "id": 19,
    "name": "灰の祭司王",
    "town": 2,
    "boss": true,
    "health": 1760,
    "attack": 252,
    "experience": 420,
    "gold": 700,
    "image": "./assets/enemies/ashen-hierophant.png",
    "finalBoss": true
  },
  {
    "id": 20,
    "name": "墓穴の大蜘蛛",
    "town": 0,
    "boss": false,
    "health": 60,
    "attack": 21,
    "experience": 35,
    "gold": 44,
    "image": "./assets/enemies/crypt-spider.png"
  },
  {
    "id": 21,
    "name": "棺の亡者",
    "town": 0,
    "boss": false,
    "health": 82,
    "attack": 28,
    "experience": 40,
    "gold": 50,
    "image": "./assets/enemies/coffin-wight.png"
  },
  {
    "id": 22,
    "name": "墓荒らしの頭目",
    "town": 0,
    "boss": false,
    "health": 125,
    "attack": 43,
    "experience": 46,
    "gold": 58,
    "image": "./assets/enemies/tomb-raider.png"
  },
  {
    "id": 23,
    "name": "骸骨の重衛兵",
    "town": 0,
    "boss": false,
    "health": 175,
    "attack": 62,
    "experience": 52,
    "gold": 66,
    "image": "./assets/enemies/bone-guardian.png"
  },
  {
    "id": 24,
    "name": "弔鐘の亡霊",
    "town": 0,
    "boss": false,
    "health": 230,
    "attack": 78,
    "experience": 60,
    "gold": 74,
    "image": "./assets/enemies/mourning-wraith.png"
  },
  {
    "id": 25,
    "name": "納骨堂の死霊術師",
    "town": 0,
    "boss": false,
    "health": 285,
    "attack": 90,
    "experience": 70,
    "gold": 84,
    "image": "./assets/enemies/ossuary-necromancer.png"
  },
  {
    "id": 26,
    "name": "王印の魔道書",
    "town": 1,
    "boss": false,
    "health": 360,
    "attack": 103,
    "experience": 58,
    "gold": 68,
    "image": "./assets/enemies/royal-grimoire.png"
  },
  {
    "id": 27,
    "name": "封庫の擬態箱",
    "town": 1,
    "boss": false,
    "health": 410,
    "attack": 112,
    "experience": 70,
    "gold": 82,
    "image": "./assets/enemies/vault-mimic.png"
  },
  {
    "id": 28,
    "name": "鎖の獄吏",
    "town": 1,
    "boss": false,
    "health": 465,
    "attack": 123,
    "experience": 84,
    "gold": 98,
    "image": "./assets/enemies/chain-jailer.png"
  },
  {
    "id": 29,
    "name": "黒冠の近衛長",
    "town": 1,
    "boss": false,
    "health": 525,
    "attack": 135,
    "experience": 100,
    "gold": 118,
    "image": "./assets/enemies/black-crown-captain.png"
  },
  {
    "id": 30,
    "name": "燭台の侍者",
    "town": 2,
    "boss": false,
    "health": 638,
    "attack": 147,
    "experience": 88,
    "gold": 102,
    "image": "./assets/enemies/candle-acolyte.png"
  },
  {
    "id": 31,
    "name": "贖罪の鎖僧",
    "town": 2,
    "boss": false,
    "health": 715,
    "attack": 160,
    "experience": 100,
    "gold": 118,
    "image": "./assets/enemies/penitent-monk.png"
  },
  {
    "id": 32,
    "name": "聖骸の番人",
    "town": 2,
    "boss": false,
    "health": 798,
    "attack": 173,
    "experience": 116,
    "gold": 136,
    "image": "./assets/enemies/reliquary-keeper.png"
  },
  {
    "id": 33,
    "name": "沈黙の聖歌隊",
    "town": 2,
    "boss": false,
    "health": 886,
    "attack": 188,
    "experience": 134,
    "gold": 156,
    "image": "./assets/enemies/silent-chorister.png"
  },
  {
    "id": 34,
    "name": "断罪の司祭",
    "town": 2,
    "boss": false,
    "health": 979,
    "attack": 200,
    "experience": 154,
    "gold": 178,
    "image": "./assets/enemies/judgment-priest.png"
  },
  {
    "id": 35,
    "name": "聖灰の巨兵",
    "town": 2,
    "boss": false,
    "health": 1078,
    "attack": 213,
    "experience": 176,
    "gold": 202,
    "image": "./assets/enemies/sacred-ash-colossus.png"
  },
  {
    "id": 36,
    "name": "封印の熾天使",
    "town": 2,
    "boss": false,
    "health": 1183,
    "attack": 227,
    "experience": 200,
    "gold": 230,
    "image": "./assets/enemies/sealed-seraph.png"
  },
  {
    "id": 37,
    "name": "灰冠の預言者",
    "town": 2,
    "boss": false,
    "health": 1293,
    "attack": 242,
    "experience": 228,
    "gold": 262,
    "image": "./assets/enemies/ash-crown-prophet.png"
  },
  {
    "id": 38,
    "name": "ブロンズゴーレム",
    "town": 2,
    "boss": false,
    "health": 3000,
    "attack": 65,
    "experience": 88,
    "gold": 10000,
    "image": "./assets/enemies/bronze-golem.png",
    "rareEncounter": {
      "order": 1,
      "minFloor": 3
    }
  },
  {
    "id": 39,
    "name": "シルバーゴーレム",
    "town": 2,
    "boss": false,
    "health": 4500,
    "attack": 80,
    "experience": 116,
    "gold": 15000,
    "image": "./assets/enemies/silver-golem.png",
    "rareEncounter": {
      "order": 2,
      "minFloor": 5
    }
  },
  {
    "id": 40,
    "name": "ゴールドゴーレム",
    "town": 2,
    "boss": false,
    "health": 6000,
    "attack": 95,
    "experience": 154,
    "gold": 30000,
    "image": "./assets/enemies/gold-golem.png",
    "rareEncounter": {
      "order": 3,
      "minFloor": 7
    }
  }
];
if(typeof module!=='undefined')module.exports=BrowsardryEnemies;
