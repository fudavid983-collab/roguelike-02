(() => {
  'use strict';

  const cards = {
    spike: { name: 'Rail Spike', cost: 1, kind: 'Attack', art: 'spike', text: 'Deal 7 damage.', damage: 7 },
    lance: { name: 'Steam Lance', cost: 1, kind: 'Attack', art: 'lance', text: 'Deal 7 damage. Spend 2 Pressure for +6.', damage: 7, pressureDamage: 6 },
    bulkhead: { name: 'Bulkhead', cost: 1, kind: 'Guard', art: 'bulkhead', text: 'Gain 7 block.', block: 7 },
    flare: { name: 'Signal Flare', cost: 1, kind: 'Signal', art: 'flare', text: 'Deal 4 damage. Mark the enemy.', damage: 4, mark: true },
    ram: { name: 'Boiler Ram', cost: 2, kind: 'Attack', art: 'ram', text: 'Deal 14 damage. +6 if Marked.', damage: 14, burnMark: 6 },
    stoke: { name: 'Stoke', cost: 0, kind: 'Signal', art: 'stoke', text: 'Draw 1. Gain 1 energy and 1 Pressure.', draw: 1, energy: 1, pressure: 1 },
    shunt: { name: 'Shunt Battery', cost: 1, kind: 'Attack', art: 'ram', text: 'Deal 9 damage. Draw 1.', damage: 9, draw: 1 },
    grounding: { name: 'Grounding Rod', cost: 1, kind: 'Guard', art: 'spike', text: 'Gain 9 block. Mark the enemy.', block: 9, mark: true },
    echo: { name: 'Echo Charge', cost: 1, kind: 'Attack', art: 'flare', text: 'Deal 6 damage. +9 if Marked.', damage: 6, burnMark: 9 },
    loops: { name: 'Switchback', cost: 0, kind: 'Guard', art: 'bulkhead', text: 'Gain 5 block. Draw 1.', block: 5, draw: 1 },
    clinker: { name: 'Clinker Shot', cost: 1, kind: 'Attack', art: 'stoke', text: 'Deal 10 damage. Mark the enemy.', damage: 10, mark: true },
    brake: { name: 'Deadman Brake', cost: 1, kind: 'Guard', art: 'bulkhead', text: 'Gain 13 block.', block: 13 },
    relief: { name: 'Relief Valve', cost: 1, kind: 'Guard', art: 'valve', text: 'Gain 6 block. Spend 2 Pressure for +8.', block: 6, pressureBlock: 8 },
    redline: { name: 'Redline', cost: 2, kind: 'Attack', art: 'ram', text: 'Deal 22 damage. +8 if Marked.', damage: 22, burnMark: 8 },
    fuse: { name: 'Spare Fuse', cost: 0, kind: 'Signal', art: 'flare', text: 'Mark the enemy. Gain 1 energy.', mark: true, energy: 1 }
  };
  const starter = ['lance', 'bulkhead', 'flare', 'ram', 'stoke', 'spike', 'bulkhead', 'spike', 'bulkhead', 'flare'];
  const rewardPool = ['shunt', 'grounding', 'echo', 'loops', 'clinker', 'brake', 'redline', 'fuse', 'relief'];
  const modules = {
    economizer: { name: 'Economizer', label: 'BANK SPARE ENERGY', text: 'Bank up to 3 unused energy as Pressure at the end of each turn.', bankLimit: 3 },
    dynamo: { name: 'Signal Dynamo', label: 'CONVERT MARKS', text: 'Gain 1 Pressure the first time you spend a Mark each turn.', markPressure: 1 }
  };
  const enemies = {
    crawler: { name: 'Switchyard Crawler', model: 'crawler', hp: 42, moves: [['attack', 12], ['guard', 8], ['attack', 15]] },
    moth: { name: 'Catenary Moth', model: 'moth', hp: 47, moves: [['guard', 9], ['attack', 15], ['surge', 9], ['attack', 14]] },
    jack: { name: 'Ballast Jack', model: 'crawler', hp: 51, moves: [['attack', 11], ['surge', 10], ['guard', 11], ['attack', 16]] },
    warden: { name: 'Kiln Warden', model: 'warden', hp: 68, moves: [['attack', 15], ['guard', 12], ['attack', 21], ['surge', 12]] },
    beacon: { name: 'The Black Beacon', model: 'beacon', hp: 108, moves: [['attack', 17], ['guard', 14], ['surge', 14], ['attack', 24]], enraged: [['attack', 24], ['jam', 16], ['attack', 28]] }
  };
  const route = [
    [{ id: 'yard', name: 'Switchyard', kind: 'battle', enemy: 'crawler' }],
    [{ id: 'wire', name: 'Live Wires', kind: 'battle', enemy: 'moth' }, { id: 'shed', name: 'Fuse Shed', kind: 'cache' }],
    [{ id: 'kiln', name: 'The Kiln', kind: 'elite', enemy: 'warden' }, { id: 'silo', name: 'Ash Silo', kind: 'battle', enemy: 'jack' }],
    [{ id: 'service', name: 'Service Bay', kind: 'rest' }, { id: 'vault', name: 'Relay Vault', kind: 'cache' }],
    [{ id: 'viaduct', name: 'Broken Viaduct', kind: 'battle', enemy: 'moth' }, { id: 'crucible', name: 'Crucible', kind: 'elite', enemy: 'warden' }],
    [{ id: 'tower', name: 'Black Beacon', kind: 'boss', enemy: 'beacon' }]
  ];
  const links = {
    yard: ['wire', 'shed'], wire: ['kiln', 'silo'], shed: ['silo'], kiln: ['service', 'vault'],
    silo: ['service', 'vault'], service: ['viaduct', 'crucible'], vault: ['crucible'],
    viaduct: ['tower'], crucible: ['tower'], tower: []
  };

  function random(state) {
    state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
    return state.rng / 4294967296;
  }

  function shuffle(state, items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function draw(state, count) {
    while (count-- > 0 && state.hand.length < 8) {
      if (!state.draw.length && state.discard.length) {
        state.draw = shuffle(state, state.discard);
        state.discard = [];
      }
      if (!state.draw.length) break;
      state.hand.push(state.draw.shift());
    }
  }

  function addLog(state, message) {
    state.log.unshift(message);
    state.log.length = Math.min(state.log.length, 5);
  }

  const pressureCap = 4;
  const boostCost = 2;
  const jamDrain = 2;

  function bankLimit(state) {
    return modules[state.module]?.bankLimit || 2;
  }

  function canBoost(state, card) {
    return state.pressure >= boostCost && Boolean(card.pressureDamage || card.pressureBlock);
  }

  function bankPressure(state, amount) {
    const gained = Math.min(amount, pressureCap - state.pressure);
    state.pressure += gained;
    return gained;
  }

  function beginTurn(state) {
    state.turn++;
    state.energy = state.maxEnergy;
    state.block = 0;
    state.dynamoUsed = false;
    draw(state, 5);
  }

  function legalRooms(state) {
    return (route[state.depth + 1] || []).filter(room => links[state.room.id].includes(room.id));
  }

  function enter(state, room) {
    state.room = room;
    state.depth++;
    state.visited.push(room.id);
    state.enemy = null;
    state.repaired = 0;
    if (room.kind === 'cache') {
      grantDraft(state, false, 'Salvage recovered');
      return;
    }
    if (room.kind === 'rest') {
      state.phase = 'rest';
      return;
    }
    const enemy = enemies[room.enemy];
    const extraHp = room.id === 'crucible' ? 10 : room.id === 'viaduct' ? 8 : 0;
    state.enemy = { ...enemy, hp: enemy.hp + extraHp, maxHp: enemy.hp + extraHp, block: 0, marked: false, steam: 0, move: 0 };
    state.phase = 'battle';
    state.turn = 0;
    state.pressure = 0;
    state.hand = [];
    state.discard = [];
    state.draw = state.depth === 0
      ? starter.slice(0, 5).concat(shuffle(state, starter.slice(5)))
      : shuffle(state, state.deck);
    state.log = [];
    addLog(state, state.depth === 0 ? 'Signal lost. Hostile on the tracks.' : enemy.name + ' blocks the line.');
    beginTurn(state);
  }

  function newRun(seed) {
    const state = {
      seed: seed >>> 0, rng: seed >>> 0, hp: 64, maxHp: 64, maxEnergy: 3,
      deck: starter.slice(), depth: -1, visited: [], kills: 0, played: 0, upgrades: 0, module: null
    };
    enter(state, route[0][0]);
    return state;
  }

  function intent(enemy) {
    const angry = Boolean(enemy.enraged && enemy.hp <= enemy.maxHp / 2);
    const moves = angry ? enemy.enraged : enemy.moves;
    const [kind, number] = moves[enemy.move % moves.length];
    return {
      kind, number: number + (kind === 'guard' ? 0 : enemy.steam), angry,
      steam: enemy.steam, drain: kind === 'jam' ? jamDrain : 0
    };
  }

  function grantDraft(state, elite, title) {
    state.rewards = shuffle(state, rewardPool).slice(0, 3);
    state.eliteDraft = elite;
    state.rewardTitle = title;
    state.phase = 'reward';
  }

  function strike(target, amount) {
    const stopped = Math.min(target.block, amount);
    target.block -= stopped;
    target.hp = Math.max(0, target.hp - amount + stopped);
    return amount - stopped;
  }

  function play(state, slot) {
    if (state.phase !== 'battle') return null;
    const id = state.hand[slot];
    const card = cards[id];
    if (!card || card.cost > state.energy) return null;
    state.energy -= card.cost;
    state.played++;
    state.hand.splice(slot, 1);
    const enemy = state.enemy;
    const boosted = canBoost(state, card);
    if (boosted) state.pressure -= boostCost;
    let damage = 0;
    let markBonus = 0;
    if (card.damage) {
      markBonus = enemy.marked ? card.burnMark || 0 : 0;
      damage = strike(enemy, card.damage + markBonus + (boosted ? card.pressureDamage || 0 : 0));
      if (markBonus) enemy.marked = false;
    }
    if (card.mark) enemy.marked = true;
    const block = (card.block || 0) + (boosted ? card.pressureBlock || 0 : 0);
    state.block += block;
    state.energy += card.energy || 0;
    const pressure = bankPressure(state, card.pressure || 0);
    let dynamo = 0;
    if (markBonus && modules[state.module]?.markPressure && !state.dynamoUsed) {
      state.dynamoUsed = true;
      dynamo = bankPressure(state, modules[state.module].markPressure);
    }
    if (card.draw) draw(state, card.draw);
    state.discard.push(id);
    const effects = [
      card.damage && damage + ' damage', block && block + ' block',
      card.mark && 'enemy Marked', card.energy && '+' + card.energy + ' energy', markBonus && 'Mark spent',
      boosted && '−' + boostCost + ' Pressure', pressure && '+' + pressure + ' Pressure',
      dynamo && 'Dynamo +' + dynamo + ' Pressure'
    ].filter(Boolean);
    addLog(state, card.name + ' · ' + effects.join(' / '));
    if (!enemy.hp) {
      state.kills++;
      if (state.room.kind === 'boss') state.phase = 'won';
      else {
        const elite = state.room.kind === 'elite';
        const before = state.hp;
        state.hp = Math.min(state.maxHp, state.hp + (elite ? 9 : 6));
        state.repaired = state.hp - before;
        grantDraft(state, elite, 'Line secured');
      }
    }
    return { damage, block, kind: card.kind };
  }

  function endTurn(state) {
    if (state.phase !== 'battle') return null;
    const enemy = state.enemy;
    const next = intent(enemy);
    const banked = bankPressure(state, Math.min(bankLimit(state), state.energy));
    if (banked) addLog(state, 'Banked +' + banked + ' Pressure.');
    enemy.block = 0;
    let damage = 0;
    let drained = 0;
    if (next.kind === 'guard') {
      enemy.block = next.number;
      addLog(state, enemy.name + ' reinforced its armor.');
    } else {
      damage = strike(state, next.number);
      if (next.kind === 'surge') enemy.steam += 2;
      drained = Math.min(next.drain, state.pressure);
      state.pressure -= drained;
      const hit = damage ? enemy.name + ' hit for ' + damage : 'Blocked the incoming hit';
      addLog(state, hit + (drained ? ' · Jam vented ' + drained + ' Pressure.' : '.'));
    }
    if (!state.hp) state.phase = 'lost';
    else {
      enemy.move++;
      state.discard.push(...state.hand);
      state.hand = [];
      beginTurn(state);
    }
    return { damage, drained, kind: next.kind };
  }

  function chooseReward(state, id) {
    if (state.phase !== 'reward' || (id != null && !state.rewards.includes(id))) return false;
    if (id) state.deck.push(id);
    if (state.eliteDraft) {
      state.maxEnergy++;
      state.upgrades++;
    }
    state.phase = state.depth === 0 ? 'module' : 'map';
    return true;
  }

  function installModule(state, id) {
    if (state.phase !== 'module' || !Object.hasOwn(modules, id)) return false;
    state.module = id;
    state.phase = 'map';
    return true;
  }

  function serviceEngine(state, action) {
    if (state.phase !== 'rest') return false;
    if (action === 'repair') state.hp = Math.min(state.maxHp, state.hp + 22);
    else if (action === 'refit') {
      const spike = state.deck.indexOf('spike');
      if (spike === -1) return false;
      state.deck[spike] = 'clinker';
    } else return false;
    state.phase = 'map';
    return true;
  }

  function travel(state, roomId) {
    if (state.phase !== 'map') return false;
    const room = legalRooms(state).find(choice => choice.id === roomId);
    if (!room) return false;
    enter(state, room);
    return true;
  }

  globalThis.Railway = {
    cards, modules, route, links, pressureCap, bankLimit, canBoost, newRun, intent, legalRooms,
    play, endTurn, chooseReward, installModule, serviceEngine, travel
  };
})();
