'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const W = require('./DocRoot/engine.js');

// Rule values come from DEVELOPMENT.md, DATA.md and ART.md.
const root = path.join(__dirname, 'DocRoot');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const still = () => 0.99;
const zero = () => 0;
const encode = game => W.encode(game.s);

function reload(game) {
  const resumed = new W.Adventure(game.rng);
  resumed.restore(W.decode(encode(game)));
  const asState = state => ({ ...state, explored: new Set(state.explored) });
  assert.deepEqual(asState(resumed.s), asState(game.s));
  return resumed;
}

function unchanged(game, action) {
  const before = structuredClone(game.s);
  action();
  assert.deepEqual(game.s, before);
}

// Place a fixture near an event when the route itself is outside the scenario.
function explorer(town, level = 1, marker = level === 1 ? 'E' : '<', rng = still) {
  const game = new W.Adventure(rng);
  const floor = W.townFloors[town][level - 1];
  const [x, y] = W.findTile(floor, marker);
  Object.assign(game.s, { scene: 'dungeon', town, floor, x, y });
  game.reveal();
  return game;
}

function routes(rows, x, y) {
  const start = [x, y, []];
  const queue = [start];
  const seen = new Set([`${x},${y}`]);
  for (const [cx, cy, route] of queue) {
    for (const [direction, [dx, dy]] of [[0, -1], [1, 0], [0, 1], [-1, 0]].entries()) {
      const nextX = cx + dx;
      const nextY = cy + dy;
      const cell = rows[nextY]?.[nextX];
      const key = `${nextX},${nextY}`;
      if (!cell || cell === '#' || seen.has(key)) continue;
      seen.add(key);
      queue.push([nextX, nextY, [...route, direction]]);
    }
  }
  return queue;
}

function walk(game, marker) {
  const { floor, x, y } = game.s;
  const { rows, id } = W.floors[floor];
  const destination = routes(rows, x, y).find(([tx, ty]) => rows[ty][tx] === marker);
  assert.ok(destination, `階ID ${id} の ${marker} まで到達できる`);
  for (const direction of destination[2]) {
    game.turn(direction - game.s.direction);
    assert.equal(game.move(), true);
  }
}

test('配信地形の外周・イベント数・全通路の到達性と敵編成', () => {
  for (const town of W.towns) {
    const floors = W.townFloors[town.id];
    assert.ok(floors.length, town.name);
    let previous;
    for (const [index, floor] of floors.entries()) {
      const map = W.floors[floor];
      const { rows, generation, encounterEnemies } = map;
      const cells = rows.join('');
      const first = index === 0;
      const last = index === floors.length - 1;
      const counts = { E: first ? 1 : 0, '<': first ? 0 : 1, '>': last ? 0 : 1, B: last ? 1 : 0, O: 1, C: generation.chests };
      assert.equal(map.level, index + 1);
      assert.equal(rows.length, generation.height, map.name);
      assert.ok(rows.every(row => row.length === generation.width && /^#[#.E<>COB]*#$/.test(row)), `階ID ${map.id} の行`);
      assert.ok(/^#+$/.test(rows[0]) && /^#+$/.test(rows.at(-1)), `階ID ${map.id} の外周`);
      for (const [marker, count] of Object.entries(counts)) {
        assert.equal(cells.split(marker).length - 1, count, `階ID ${map.id} の ${marker}`);
      }
      const entrance = cells.indexOf(first ? 'E' : '<');
      const reachable = routes(rows, entrance % generation.width, Math.floor(entrance / generation.width));
      assert.equal(reachable.length, cells.replaceAll('#', '').length, `階ID ${map.id} の到達性`);

      assert.equal(encounterEnemies.length, 3, `階ID ${map.id} の通常敵数`);
      assert.equal(new Set(encounterEnemies).size, encounterEnemies.length, `階ID ${map.id} の通常敵の重複`);
      if (previous) assert.deepEqual(encounterEnemies.slice(0, 2), previous.slice(1));
      const enemies = encounterEnemies.map(id => W.enemyById[id]);
      for (const [slot, enemy] of enemies.entries()) {
        assert.ok(enemy && enemy.town === town.id && !enemy.boss && !enemy.rareEncounter);
        if (slot > 0) {
          for (const stat of ['health', 'attack', 'experience', 'gold']) {
            assert.ok(enemy[stat] > enemies[slot - 1][stat], `階ID ${map.id} の ${stat}`);
          }
        }
      }
      previous = encounterEnemies;
    }
  }
});

test('全階を進み、取得を保存し、二つの討伐で最後の封印を解く', () => {
  let game = new W.Adventure(still);
  Object.assign(game.s, { level: 99, weapon: 999, armor: 999, hp: 918, mp: 306 });
  let ore = 0;
  for (const town of [0, 1, 2]) {
    if (town !== 2) {
      const sealed = explorer(2, 9, 'B');
      sealed.s.bosses = [...game.s.bosses];
      unchanged(sealed, () => sealed.interact());
    }
    if (game.s.town !== town) {
      game.visit('travel');
      game.travel(town);
    }
    game.enter();
    const floors = W.townFloors[town];
    for (const [index, floor] of floors.entries()) {
      assert.equal(game.s.floor, floor);
      walk(game, 'O');
      game.interact();
      assert.equal(game.s.ore, ++ore);
      walk(game, 'C');
      const { x, y, gold, potions } = game.s;
      const [entryX, entryY] = W.findTile(floor, index === 0 ? 'E' : '<');
      game.interact();
      assert.equal(game.s.gold - gold, 55 + index * 45 + 5 * (Math.abs(x - entryX) + Math.abs(y - entryY)));
      assert.equal(game.s.potions, potions + 1);
      game = reload(game);
      unchanged(game, () => game.interact());
      walk(game, 'O');
      unchanged(game, () => game.interact());

      if (index + 1 < floors.length) {
        walk(game, '>');
        game.interact();
        assert.equal(game.s.floor, floors[index + 1]);
        game.interact();
        assert.equal(game.s.floor, floor);
        game.interact();
      } else {
        walk(game, 'B');
        assert.equal(game.s.scene, 'battle');
        assert.equal(game.s.enemy.boss, true);
        game.act(0);
        assert.equal(game.s.scene, 'dungeon');
        assert.ok(game.s.bosses.includes(`boss:${W.floors[floor].id}`));
        assert.equal(game.s.cleared, town === 2);
        game.recall();
        assert.equal(game.s.scene, 'town');
      }
    }
  }
  assert.equal(reload(game).s.bosses.length, 3);
});

test('街道・購入・強化と宿屋の救済', () => {
  const game = new W.Adventure(still);
  game.visit('travel');
  game.s.gold = 44;
  unchanged(game, () => game.travel(2));
  game.s.gold = 45;
  game.travel(2);
  assert.deepEqual([game.s.town, game.s.gold], [2, 0]);

  game.visit('pharmacy');
  unchanged(game, () => game.buyPotion());
  game.s.gold = 20;
  game.buyPotion();
  assert.deepEqual([game.s.gold, game.s.potions], [0, 4]);
  game.visit('smith');
  game.s.gold = 400;
  unchanged(game, () => game.upgrade(true));
  game.s.ore = 1;
  const attack = game.power;
  game.upgrade(true);
  assert.deepEqual([game.s.gold, game.s.ore, game.s.weapon, game.power - attack], [0, 0, 1, 6]);

  game.s.gold = 45;
  Object.assign(game.s, { hp: 1, mp: 2 });
  game.visit('inn');
  game.rest();
  assert.deepEqual([game.s.gold, game.s.hp, game.s.mp], [25, 36, 12]);
  const resumed = reload(game);
  unchanged(resumed, () => resumed.workInn());
  resumed.leave();
  resumed.visit('inn');
  resumed.workInn();
  assert.equal(resumed.s.gold, 75);
  unchanged(resumed, () => resumed.workInn());
});

test('通常遭遇率は階別に減少し、転移と再開で保持し、退出で戻る', () => {
  const game = new W.Adventure(still);
  game.enter();
  const second = W.townFloors[0][1];
  const secondId = W.floors[second].id;
  unchanged(game, () => game.warp(secondId));
  assert.equal(game.encounterRate, 0.10);
  const checkpoints = new Map([[1, 0.095], [17, 0.015], [18, 0.014], [27, 0.005], [28, 0.005]]);
  for (let defeats = 1; defeats <= 28; defeats++) {
    game.battle(false);
    game.s.enemy.hp = 1;
    game.act(0);
    if (checkpoints.has(defeats)) assert.equal(game.encounterRate, checkpoints.get(defeats));
  }
  walk(game, '>');
  game.interact();
  assert.equal(game.encounterRate, 0.10);
  game.interact();
  const resumed = reload(game);
  assert.equal(resumed.encounterRate, 0.005);
  const mp = resumed.s.mp;
  resumed.warp(secondId);
  assert.equal(resumed.s.floor, second);
  assert.deepEqual([resumed.s.x, resumed.s.y], W.findTile(second, '<'));
  assert.equal(resumed.s.mp, mp - 1);
  assert.equal(resumed.encounterRate, 0.10);
  resumed.recall();
  assert.deepEqual(resumed.s.floorEncounterDefeats, {});
  resumed.enter();
  assert.equal(resumed.encounterRate, 0.10);
});

test('通常歩行で遭遇し、直前の敵を一度だけ引き直す', () => {
  const game = new W.Adventure(() => { assert.fail('安全なマスでの抽選'); });
  game.enter();
  const [entryX, entryY, direction] = [game.s.x, game.s.y, game.s.direction];
  game.turn(2);
  assert.equal(game.move(), false);
  game.turn(2);
  const pool = W.floors[game.s.floor].encounterEnemies;
  const encounter = (run, rolls, enemy) => {
    run.rng = () => {
      assert.ok(rolls.length, '余分な抽選');
      return rolls.shift();
    };
    assert.equal(run.move(), true);
    assert.equal(rolls.length, 0);
    assert.equal(run.s.enemy?.kind, enemy);
    run.rng = zero;
    run.act(5);
    assert.deepEqual([run.s.scene, run.s.x, run.s.y, run.s.direction], ['dungeon', entryX, entryY, direction]);
  };
  encounter(game, [0.0999, 0], pool[0]);
  const resumed = reload(game);
  encounter(resumed, [0, 0, 0.5], pool[1]);
  encounter(resumed, [0, 0.5, 0.5], pool[1]);
  resumed.rng = () => 0.1;
  resumed.move();
  assert.equal(resumed.s.scene, 'dungeon');
});

test('レアゴーレムの出現階・討伐順・逃走リセットと報酬', () => {
  let defeated = [];
  for (const [id, level, reward] of [[38, 3, 10000], [39, 5, 15000], [40, 7, 30000]]) {
    const shallow = explorer(2, level - 1, '<', zero);
    shallow.s.rareDefeats = [...defeated];
    shallow.battle(false);
    assert.deepEqual(shallow.s.rareEncounters, {});

    let game = explorer(2, level, '<', zero);
    game.s.armor = 100;
    game.s.rareDefeats = [...defeated];
    game.battle(false);
    assert.deepEqual(game.s.rareEncounters, { [id]: 5 });
    game.act(5);
    game.s.rareEncounters[id] = 499;
    game.rng = still;
    game.battle(false);
    assert.equal(game.s.rareEncounters[id], 500);
    game.rng = zero;
    game.act(5);
    game.battle(false);
    assert.equal(game.s.enemy.kind, id);
    game = reload(game);
    game.act(5);
    assert.equal(game.s.rareEncounters[id], 0);
    assert.deepEqual(game.s.rareDefeats, defeated);

    game.battle(false);
    game.act(5);
    game.battle(false);
    const gold = game.s.gold;
    game.s.enemy.hp = 501;
    game.act(1);
    assert.equal(game.s.enemy.hp, 1);
    assert.equal(game.s.mp, 8);
    game.act(0);
    assert.equal(game.s.gold - gold, reward);
    defeated = [...defeated, id];
    assert.deepEqual(reload(game).s.rareDefeats, defeated);
  }
  const complete = explorer(2, 9, '<', zero);
  complete.s.rareDefeats = defeated;
  complete.s.rareEncounters = { 38: 500, 39: 500, 40: 500 };
  complete.battle(false);
  assert.ok(!W.enemyById[complete.s.enemy.kind].rareEncounter);
});

test('旧セーブの移行と地形更新をまたいで取得記録を守る', () => {
  for (const [version, bitmapSize, chests] of [[1, 143, []], [2, 414, ['0:2:1']]]) {
    const legacy = [version, 'battle', 0, 0, 1, 1, 1, 10, 5, 80, 20, 1234, 7, 2, 1, false,
      '0'.repeat(bitmapSize), [15], [0], { kind: 0, hp: 1, boss: false }];
    const state = W.decode(JSON.stringify(legacy));
    assert.deepEqual([state.scene, state.enemy, state.level, state.gold, state.potions, state.weapon, state.armor],
      ['town', null, 10, 1234, 7, 2, 1]);
    assert.deepEqual(state.chests, chests);
    assert.deepEqual(state.bosses, ['boss:0']);
  }

  const game = explorer(0, 2);
  walk(game, 'O');
  game.interact();
  const legacy = JSON.parse(encode(game));
  const { floor, ores } = legacy;
  delete legacy.floorEncounterDefeats;
  delete legacy.reachedFloors;
  Object.assign(legacy, { ore: 2, oreBag: ores, encounterDefeats: 17 });
  const migrated = W.decode(JSON.stringify(legacy));
  assert.equal(migrated.ore, 3);
  assert.deepEqual(migrated.floorEncounterDefeats, { [floor]: 17 });
  assert.ok(migrated.reachedFloors.includes(floor));
  const current = W.encode(migrated);
  assert.deepEqual(W.decode(current), migrated);

  const relocated = W.decode(JSON.stringify({ ...JSON.parse(current), floorLayout: 'obsolete' }));
  assert.equal(relocated.scene, 'town');
  assert.equal(relocated.ore, 3);
  assert.deepEqual(relocated.ores, ores);
  assert.ok(relocated.reachedFloors.includes(floor));
  assert.deepEqual(relocated.floorEncounterDefeats, {});
  assert.throws(() => W.decode(JSON.stringify({ ...legacy, gold: -1 })));
});

test('宿泊・仕事・敗北の未反映結果は再開後に一度だけ確定する', () => {
  for (const [kind, before, after] of [
    ['rest', ['town', 89, 1, 2], ['town', 89, 36, 12]],
    ['work', ['town', 0, 1, 2], ['town', 20, 1, 2]],
    ['death', ['town', 101, 0, 3], ['town', 51, 36, 12]],
  ]) {
    const game = new W.Adventure(zero);
    Object.assign(game.s, { gold: kind === 'work' ? 0 : 101, hp: 1, mp: 2 });
    if (kind === 'death') {
      game.enter();
      game.battle(false);
      game.act(4, true);
    } else {
      game.visit('inn');
      if (kind === 'rest') game.rest(true);
      else game.workInn(true);
    }
    const resumed = reload(game);
    const status = () => [resumed.s.scene, resumed.s.gold, resumed.s.hp, resumed.s.mp];
    assert.equal(resumed.s.pendingOutcome, kind);
    assert.deepEqual(status(), before, kind);
    assert.equal(resumed.finishOutcome(), true);
    assert.deepEqual(status(), after, kind);
    assert.equal(resumed.s.pendingOutcome, null);
    const done = reload(resumed);
    unchanged(done, () => assert.equal(done.finishOutcome(), false));
  }
});

test('配信画像の参照先・JPEG/PNG形式・用途別の寸法・背景の同期', () => {
  function png(file, width, height, { alpha = false, bounded = false } = {}) {
    assert.ok(/^\.\/[\w/.-]+\.png$/.test(file) && !file.includes('..'), file);
    const bytes = fs.readFileSync(path.join(root, file));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file);
    const [w, h] = [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
    if (bounded) assert.ok(w > 0 && w <= width && h > 0 && h <= height, file);
    else assert.deepEqual([w, h], [width, height], file);
    if (alpha) assert.equal(bytes[25], 6, file);
  }
  const sceneryRoot = path.join(root, 'assets/scenery');
  const files = (dir, extension) => fs.readdirSync(dir, { recursive: true })
    .filter(file => path.extname(file) === extension && fs.statSync(path.join(dir, file)).isFile())
    .map(file => file.split(path.sep).join('/')).sort();
  const originals = files(path.join(sceneryRoot, 'png'), '.png');
  const jpegFiles = files(path.join(sceneryRoot, 'jpg'), '.jpg');
  assert.deepEqual(jpegFiles, originals.map(file => file.replace(/\.png$/, '.jpg')).sort());
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools/scenery-hashes.json'), 'utf8'));
  assert.equal(manifest.quality, 90);
  assert.deepEqual(Object.keys(manifest.files).sort(), originals);
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const referenced = new Set();
  function jpeg(file, width, height) {
    assert.ok(/^\.\/assets\/scenery\/jpg\/[\w/.-]+\.jpg$/.test(file) && !file.includes('..'), file);
    const relative = file.slice('./assets/scenery/jpg/'.length);
    referenced.add(relative);
    const source = relative.replace(/\.jpg$/, '.png');
    png(`./assets/scenery/png/${source}`, width, height);
    const original = fs.readFileSync(path.join(sceneryRoot, 'png', source));
    const bytes = fs.readFileSync(path.join(root, file));
    assert.deepEqual(manifest.files[source], { png: hash(original), jpg: hash(bytes) }, file);
    assert.equal(bytes.readUInt16BE(0), 0xffd8, file);
    assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9, file);
    // Pillow emits baseline JPEG. Read its frame header for the actual dimensions.
    let offset = 2;
    while (offset < bytes.length) {
      assert.equal(bytes[offset], 0xff, file);
      const marker = bytes[offset + 1];
      assert.notEqual(marker, 0xda, `Missing JPEG frame: ${file}`);
      const length = bytes.readUInt16BE(offset + 2);
      assert.ok(length >= 2, file);
      if (marker === 0xc0) {
        assert.deepEqual([bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)], [width, height], file);
        return;
      }
      offset += 2 + length;
    }
    assert.fail(`Missing JPEG frame: ${file}`);
  }
  const title = read('game.js').match(/\btitleImage\s*=\s*['"]([^'"]+)['"]/);
  assert.ok(title, 'Title background reference');
  jpeg(title[1], 960, 580);
  for (const { image, travelImage, facilities } of W.towns) {
    const { tavern, smith, pharmacy, inn } = facilities;
    const guests = [...tavern.guests, tavern.endingGuest];
    for (const scenery of [image, travelImage, tavern.endingGuest.ending.image, ...Object.values(facilities).map(f => f.image)]) {
      jpeg(scenery, 720, 400);
    }
    for (const person of [...guests, smith.owner, pharmacy.owner, inn.owner]) png(person.image, 480, 720, { alpha: true });
  }
  assert.deepEqual([...referenced].sort(), jpegFiles);
  for (const wall of new Set(W.floors.map(floor => floor.wallTexture))) png(wall, 512, 512);
  const bossImages = new Set(W.enemies.filter(enemy => enemy.boss).map(enemy => enemy.image));
  for (const image of new Set(W.enemies.map(enemy => enemy.image))) {
    png(image, bossImages.has(image) ? 360 : 310, 268, { alpha: true, bounded: true });
  }
});

// Exercise the deployed script order, buttons, storage and transitions in Node.
// The playtest checklist covers browser layout and image rendering.
const html = read('index.html');
const scripts = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(([, src]) => read(src)).join('\n');
const saveKey = 'browsardry2en_save';
const backupKey = 'browsardry2en_save_backup';

function page(records = new Map()) {
  let now = 0;
  let frame;
  let timerId = 0;
  const timers = new Map();
  const events = {};
  const context = new Proxy({ measureText: text => ({ width: text.length * 10 }) }, {
    get: (target, key) => target[key] ?? (key.startsWith('create') ? () => ({ addColorStop() {} }) : () => {}),
  });
  const element = () => ({
    hidden: false, style: {}, dataset: {}, children: [], open: false, isConnected: true, offsetWidth: 720,
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; },
    querySelector() { return this.children[0] ?? (this.children[0] = element()); },
    get textContent() { return (this.text ?? '') + this.children.map(child => child.textContent).join(''); },
    set textContent(value) { this.text = String(value); this.children = []; },
    getContext: () => context,
    addEventListener(type, fn) { this[`on${type}`] = fn; },
    setAttribute(name, value) { this[name] = value; },
    focus() { document.activeElement = this; },
    scrollIntoView() {},
    showModal() { this.open = true; },
    close() { this.open = false; this.onclose?.(); },
  });
  const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, element()]));
  const localStorage = { getItem: key => records.get(key) ?? null, setItem: (key, value) => records.set(key, value) };
  const document = {
    body: element(), hidden: false, cookie: '', getElementById: id => elements.get(id), createElement: element,
    querySelectorAll: () => [], addEventListener: (type, fn) => { events[type] = fn; },
  };
  vm.runInNewContext(scripts, {
    document, console, location: { protocol: 'http:', hostname: 'localhost' },
    window: { localStorage, addEventListener: (type, fn) => { events[type] = fn; }, matchMedia: () => ({ matches: true }) },
    Math: Object.assign(Object.create(Math), { random: still }),
    Image: class { set src(value) { this.onerror?.(); } removeAttribute() {} },
    performance: { now: () => now }, requestAnimationFrame: fn => { frame = fn; },
    setTimeout(fn, ms) { timers.set(++timerId, { time: now + ms, fn }); return timerId; },
    clearTimeout: id => timers.delete(id),
  });
  return {
    el: id => elements.get(id),
    state: () => W.decode(records.get(saveKey)),
    click(id) { elements.get(id).onclick(); },
    command(label) {
      const button = elements.get('commands').children.find(item => item.text === label);
      assert.ok(button && !button.disabled, label);
      button.onclick();
    },
    key(key) {
      events.keydown({ key, preventDefault() {} });
      events.keyup?.({ key });
    },
    hide() { document.hidden = true; events.visibilitychange(); events.pagehide(); },
    tick(ms) {
      const end = now + ms;
      for (let count = 0; ; count++) {
        const next = [...timers].sort((a, b) => a[1].time - b[1].time)[0];
        if (!next || next[1].time > end) break;
        assert.ok(count < 1000, 'タイマーが停止する');
        const [id, timer] = next;
        timers.delete(id);
        now = timer.time;
        timer.fn();
      }
      now = end;
      frame(now);
    },
  };
}

test('タイトルから開始・探索し、壊れた主記録から予備記録で再開する', () => {
  const saves = new Map();
  const game = page(saves);
  game.click('start');
  assert.equal(game.state().scene, 'town');
  game.command('Enter Dungeon');
  const entered = game.state();
  assert.equal(entered.scene, 'dungeon');
  game.key('w');
  game.tick(1000);
  const moved = game.state();
  assert.equal(Math.abs(moved.x - entered.x) + Math.abs(moved.y - entered.y), 1);
  assert.deepEqual(W.decode(saves.get(backupKey)), entered);

  const continued = page(new Map(saves));
  continued.click('continue');
  assert.deepEqual(continued.state(), moved);
  saves.set(saveKey, 'broken');
  const recovered = page(saves);
  recovered.click('continue');
  assert.deepEqual(recovered.state(), entered);
});

test('レベル99に到達するとEXP欄をハイフンで表示し、再開時も同じ表示になる', () => {
  const battle = explorer(0, 7, 'B');
  Object.assign(battle.s, { level: 98, xp: 4409 });
  battle.interact();
  battle.s.enemy.hp = 1;
  const saves = new Map([[saveKey, encode(battle)]]);
  const game = page(saves);
  game.click('continue');
  assert.equal(game.el('xp').textContent, 'EXP 4409 / 4410');
  game.tick(1100);
  game.key('1');
  game.tick(850);
  assert.equal(game.state().level, 99);
  assert.equal(game.el('xp').textContent, 'EXP - / -');

  const resumed = page(new Map(saves));
  resumed.click('continue');
  assert.equal(resumed.el('xp').textContent, 'EXP - / -');
});

test('最終戦のレベル表示と回復待ちを経て、後日談では保存せずに全回復する', () => {
  const final = explorer(2, 9, 'B');
  Object.assign(final.s, { bosses: ['boss:4', 'boss:102'], level: 20, xp: 899, hp: 7, mp: 2 });
  final.interact();
  final.s.enemy.hp = 1;
  const saves = new Map([[saveKey, encode(final)]]);
  const game = page(saves);
  game.click('continue');
  game.tick(1100);
  game.key('1');
  const won = game.state();
  assert.deepEqual([won.cleared, won.level, won.hp, won.mp, won.pendingOutcome], [true, 21, 7, 2, 'levelUp']);

  const resumed = page(new Map(saves));
  resumed.click('continue');
  assert.match(resumed.el('hp-label').textContent, /HP 7 \/ 207/);
  resumed.tick(849);
  assert.deepEqual(resumed.state(), won);
  resumed.tick(1);
  assert.deepEqual([resumed.state().hp, resumed.state().mp, resumed.state().pendingOutcome], [216, 72, null]);
  game.tick(850);
  assert.deepEqual(game.state(), resumed.state());
  assert.match(game.el('dialog-body').textContent, /Clear Level: 20/);

  const tavern = W.townById[2].facilities.tavern;
  const endingCommand = `Talk to ${tavern.endingGuest.name}`;
  const locked = new W.Adventure(still);
  locked.visit('travel');
  locked.travel(2);
  locked.visit('tavern');
  const beforeVictory = page(new Map([[saveKey, encode(locked)]]));
  beforeVictory.click('continue');
  assert.ok(!beforeVictory.el('commands').textContent.includes(endingCommand));

  final.restore(game.state());
  final.recall();
  final.visit('tavern');
  Object.assign(final.s, { hp: 7, mp: 2 });
  saves.set(saveKey, encode(final));
  const epilogue = page(saves);
  epilogue.click('continue');
  epilogue.command(endingCommand);
  epilogue.key('1');
  epilogue.command('No');
  assert.equal(epilogue.el('hp-label').textContent, 'HP 7 / 216');
  assert.equal(epilogue.el('mp-label').textContent, 'MP 2 / 72');
  epilogue.command('End Conversation');
  epilogue.command(endingCommand);
  epilogue.key('1');
  const before = [...saves];
  epilogue.command('Yes');
  assert.equal(epilogue.el('hp-label').textContent, 'HP 216 / 216');
  assert.equal(epilogue.el('mp-label').textContent, 'MP 72 / 72');
  epilogue.command('Next');
  epilogue.command('Next');
  epilogue.key('F5');
  epilogue.hide();
  epilogue.command('Return to Title');
  assert.equal(epilogue.el('title-screen').hidden, false);
  assert.deepEqual([...saves], before);
});
