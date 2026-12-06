'use strict';
// IDs are permanent save identifiers. Do not reuse a retired ID.
const BrowsardryEnemies = [
  {
    "id": 0,
    "name": "Cave Rat",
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
    "name": "Bone Soldier",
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
    "name": "Night Thief",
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
    "name": "Grave Knight",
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
    "name": "Royal Hound",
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
    "name": "Hollow Sentinel",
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
    "name": "Court Shade",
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
    "name": "Oathbound Regent",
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
    "name": "Ash Censer",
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
    "name": "Fallen Pilgrim",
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
    "name": "Broken Seraph",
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
    "name": "Ashen Priest-King",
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
    "name": "Crypt Spider",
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
    "name": "Coffin Wight",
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
    "name": "Tomb Raider Chief",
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
    "name": "Bone Guardian",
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
    "name": "Mourning Wraith",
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
    "name": "Ossuary Necromancer",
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
    "name": "Royal Grimoire",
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
    "name": "Vault Mimic",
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
    "name": "Chain Jailer",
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
    "name": "Black Crown Captain",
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
    "name": "Candle Acolyte",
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
    "name": "Penitent Monk",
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
    "name": "Reliquary Keeper",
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
    "name": "Silent Chorister",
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
    "name": "Judgment Priest",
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
    "name": "Sacred Ash Colossus",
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
    "name": "Sealed Seraph",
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
    "name": "Ash Crown Prophet",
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
    "name": "Bronze Golem",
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
    "name": "Silver Golem",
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
    "name": "Gold Golem",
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
