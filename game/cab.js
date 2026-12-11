(() => {
  'use strict';

  const railway = globalThis.Railway;
  const art = globalThis.CinderArt;
  const sound = globalThis.CinderSound;
  const $ = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const requestedSeed = query.get('seed');
  function freshSeed() {
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }
  let run = railway.newRun(requestedSeed && /^\d+$/.test(requestedSeed) ? Number(requestedSeed) : freshSeed());
  let paintedRoom = '';
  let transition = null;
  const kindLabel = { battle: 'Battle', elite: 'Elite', rest: 'Service', cache: 'Salvage', boss: 'Boss' };
  const kindIcon = { battle: '✦', elite: '◆', rest: '✚', cache: '▣', boss: '◈' };
  const formatSeed = seed => seed.toString(16).toUpperCase().padStart(8, '0');

  function cardButton(id, index, reward = false) {
    const card = railway.cards[id];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card ' + card.kind.toLowerCase();
    if (!reward && card.cost > run.energy) button.classList.add('unaffordable');
    const boosted = !reward && railway.canBoost(run, card);
    const marked = !reward && card.burnMark && run.enemy.marked;
    const ready = boosted ? 'Boost ready' : marked ? 'Mark ready' : '';
    if (ready) button.classList.add('combo-ready');
    button.dataset.card = id;
    button.setAttribute('aria-label', card.name + ', ' + card.cost + ' energy. ' + card.text + (ready ? ' ' + ready + '.' : ''));
    if (!reward) button.disabled = card.cost > run.energy;
    button.innerHTML =
      '<span class="card-top"><span class="cost">' + card.cost + '</span><span>' + (ready || card.kind) + '</span>' +
      (reward ? '' : '<kbd>' + (index + 1) + '</kbd>') + '</span>' +
      '<canvas width="200" height="90" aria-hidden="true"></canvas>' +
      '<span class="card-copy"><strong>' + card.name + '</strong><span>' + card.text + '</span></span>';
    art.cardArt(button.querySelector('canvas'), card);
    button.addEventListener('click', () => reward ? takeReward(id) : playCard(index));
    return button;
  }

  function vitals(name, hp, maxHp, block, marked, enemy = false) {
    return '<div class="actor-name"><strong>' + name + '</strong>' +
      (block ? '<span class="chip shield">▣ ' + block + ' BLOCK</span>' : '') +
      (marked ? '<span class="chip marked">◎ MARKED</span>' : '') +
      '</div><div class="hp ' + (enemy ? 'enemy-hp' : '') + '" role="meter" aria-label="' + name + ' hull" aria-valuemin="0" aria-valuemax="' + maxHp + '" aria-valuenow="' + hp +
      '"><i style="width:' + (hp / maxHp * 100) + '%"></i><span>' + hp + ' / ' + maxHp + ' HP</span></div>';
  }

  function render() {
    const fighting = run.phase === 'battle';
    const enemy = run.enemy;
    $('sector').textContent = 'SECTOR ' + String(run.depth + 1).padStart(2, '0') + ' / 06  ·  ' + kindLabel[run.room.kind].toUpperCase();
    $('location').textContent = run.room.name;
    $('live-text').textContent = fighting ? 'BATTLE IN PROGRESS' : run.phase === 'won' ? 'LINE OPEN' : run.phase === 'lost' ? 'SIGNAL LOST' : 'DISPATCH READY';
    $('field').classList.toggle('quiet', !fighting);
    if (paintedRoom !== run.room.id) {
      paintedRoom = run.room.id;
      art.landscape($('terrain'), ['elite', 'boss'].includes(run.room.kind));
    }
    $('actors').hidden = !enemy;
    $('enemy').classList.toggle('defeated', Boolean(enemy && !enemy.hp));
    $('intent').hidden = !fighting;
    $('engine-info').innerHTML = vitals('Engine 07', run.hp, run.maxHp, run.block);
    $('field').classList.remove('enraged');
    if (enemy) {
      $('enemy-info').innerHTML = vitals(enemy.name, enemy.hp, enemy.maxHp, enemy.block, enemy.marked, true);
      const intent = railway.intent(enemy);
      const angry = fighting && intent.angry;
      $('field').classList.toggle('enraged', angry);
      const enemyArt = enemy.model + (angry ? '-angry' : '');
      if ($('enemy').dataset.model !== enemyArt) {
        art.hostile($('enemy'), enemy.model, angry);
        $('enemy').dataset.model = enemyArt;
      }
      const verb = { attack: 'ATTACK', guard: 'FORTIFY', surge: 'OVERLOAD', jam: 'JAM' }[intent.kind];
      $('intent').className = 'intent ' + intent.kind;
      const intentLabel = intent.angry ? 'ENRAGED INTENT' : 'ENEMY INTENT';
      $('intent').title = intent.steam ? 'Overload bonus: +' + intent.steam + ' to attacks.' : verb;
      $('intent').innerHTML = '<small>' + intentLabel + '</small><strong>' +
        (intent.kind === 'guard' ? '▣' : '↯') + ' ' + intent.number + ' ' + verb + '</strong>' +
        (intent.drain ? '<span>Vents up to ' + intent.drain + ' Pressure</span>' : '');
    }
    $('status').textContent = fighting ? run.log[0] : run.phase === 'map' ? 'Choose the next signal on the route.' : 'Engine hull ' + run.hp + ' / ' + run.maxHp;
    $('round').textContent = fighting ? 'TURN ' + String(run.turn).padStart(2, '0') : '';
    $('energy').innerHTML = '<div class="energy-dial">' + (fighting ? run.energy : '–') + '</div><div><strong>ENERGY</strong><small>' +
      run.maxEnergy + ' PER TURN</small></div>';
    $('deck').innerHTML = 'Deck <strong>' + run.deck.length + '</strong>';
    $('piles').textContent = fighting ? 'Draw ' + run.draw.length + '  /  Discard ' + run.discard.length : '';
    $('pressure').hidden = !fighting;
    if (fighting) {
      let pips = '';
      for (let i = 0; i < railway.pressureCap; i++) pips += '<i' + (i < run.pressure ? ' class="filled"' : '') + '></i>';
      const module = railway.modules[run.module];
      $('pressure').innerHTML = '<div class="pressure-meter"><strong>Pressure <span>' + run.pressure + '/' + railway.pressureCap +
        '</span></strong><span class="pressure-pips" aria-hidden="true">' + pips + '</span></div>' +
        '<small>Bank up to ' + railway.bankLimit(run) + ' spare energy</small>' +
        (module ? '<span class="fitted-module"><strong>' + module.name + '</strong><small>' +
         (module.markPressure ? (run.dynamoUsed ? 'Used this turn' : '+1 Pressure on first Mark spent') : 'Bank limit +1') +
         '</small></span>' : '');
    }
    $('hand').replaceChildren(...(fighting ? run.hand.map((id, index) => cardButton(id, index)) : []));
    $('hand').style.setProperty('--hand-count', Math.max(5, run.hand?.length || 0));
    $('end-turn').disabled = !fighting;
    $('log').replaceChildren(...(run.log || []).slice(0, 4).map(entry => {
      const row = document.createElement('li');
      row.textContent = entry;
      return row;
    }));
    $('manifest').textContent = 'RUN ' + formatSeed(run.seed);
    renderRoute($('mini-route'), false);
  }

  function floatText(text, side) {
    const label = document.createElement('strong');
    label.className = 'float ' + side;
    label.textContent = text;
    $('effects').append(label);
    setTimeout(() => label.remove(), 820);
  }

  function playCard(index) {
    if (transition) return;
    const result = railway.play(run, index);
    if (!result) return;
    sound.cue(result.kind);
    render();
    if (result.damage) {
      floatText('−' + result.damage, 'enemy-side');
      impact($('enemy'), 5);
    }
    if (result.block) floatText('+' + result.block + ' BLOCK', 'player-side');
    if (run.phase !== 'battle') queuePhase();
    return true;
  }

  function endTurn() {
    if (transition) return;
    const result = railway.endTurn(run);
    if (!result) return;
    sound.cue({ guard: 'Guard', jam: 'jam' }[result.kind] || 'enemy');
    render();
    if (result.kind !== 'guard') {
      const feedback = result.damage ? '−' + result.damage : 'BLOCKED';
      floatText(feedback + (result.drained ? ' / −' + result.drained + ' PRESSURE' : ''), 'player-side');
      if (result.damage) impact($('engine'), -5);
    }
    if (run.phase !== 'battle') queuePhase();
  }

  function queuePhase() {
    transition = setTimeout(() => { transition = null; showPhase(); }, 340);
  }

  function impact(canvas, direction) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    canvas.animate([
      { transform: 'translateX(' + direction + 'px)', filter: 'brightness(1.65)' },
      { transform: 'translateX(0)', filter: 'brightness(1)' }
    ], { duration: 180, easing: 'ease-out' });
  }

  function position(depth, lane) {
    const split = railway.route[depth].length === 2;
    return { x: split ? [26,74][lane] : 50, y: 8.5 + depth * 16.6 };
  }

  function renderRoute(container, useButtons) {
    container.replaceChildren();
    const ready = railway.legalRooms(run).map(room => room.id);
    const chart = document.createElement('canvas');
    chart.width = 400;
    chart.height = 400;
    chart.setAttribute('aria-hidden', 'true');
    container.append(chart);
    const ctx = chart.getContext('2d');
    railway.route.slice(0, -1).forEach((row, depth) => row.forEach((node, lane) => {
      const from = position(depth, lane);
      railway.route[depth + 1].forEach((destination, nextLane) => {
        if (!railway.links[node.id].includes(destination.id)) return;
        const to = position(depth + 1, nextLane);
        const onRoute = run.visited.includes(node.id) && run.visited.includes(destination.id);
        const isNext = run.room.id === node.id && ready.includes(destination.id) && useButtons;
        ctx.beginPath();
        ctx.moveTo(from.x * 4, from.y * 4);
        ctx.lineTo(to.x * 4, to.y * 4);
        ctx.lineWidth = onRoute || isNext ? 3 : 2;
        ctx.strokeStyle = onRoute || isNext ? '#eab37b' : '#617276';
        ctx.setLineDash(onRoute || isNext ? [] : [4, 6]);
        ctx.stroke();
      });
    }));
    railway.route.forEach((row, depth) => row.forEach((node, lane) => {
      const { x, y } = position(depth, lane);
      const available = ready.includes(node.id) && run.phase === 'map';
      const current = node.id === run.room.id;
      const marker = document.createElement(useButtons && available ? 'button' : 'div');
      marker.className = 'map-node ' + node.kind + (current ? ' current' : '') +
        (run.visited.includes(node.id) && !current ? ' visited' : '') + (available ? ' available' : '');
      marker.style.left = x + '%';
      marker.style.top = y + '%';
      marker.innerHTML = '<span aria-hidden="true">' + kindIcon[node.kind] + '</span><strong>' + node.name + '</strong>' +
        (useButtons ? '<small>' + kindLabel[node.kind] + '</small>' : '');
      if (marker.tagName === 'BUTTON') {
        marker.dataset.room = node.id;
        marker.addEventListener('click', () => {
          if (!railway.travel(run, node.id)) return;
          sound.cue('travel');
          render();
          showPhase();
        });
      }
      container.append(marker);
    }));
  }

  function showPanel(name, kicker, title, body, locked = false) {
    $('dialog').dataset.panel = name;
    $('dialog-kicker').textContent = kicker;
    $('dialog-title').textContent = title;
    $('dialog-body').innerHTML = body;
    $('close').hidden = locked;
    if (!$('dialog').open) $('dialog').showModal();
    const firstAction = $('dialog-body').querySelector('button:not([disabled])');
    (firstAction || $('close')).focus({ preventScroll: true });
  }

  function showMap() {
    showPanel('map', 'RAIL DISPATCH', 'Choose your line',
      '<p class="dialog-note">' + (run.phase === 'map' ? 'Select a lit station.' : 'Clear the current station to travel.') +
      ' Both lines end at the Black Beacon.</p><div id="full-route" class="route full-route"></div>', run.phase === 'map');
    renderRoute($('full-route'), true);
    $('full-route').querySelector('button')?.focus({ preventScroll: true });
  }

  function takeReward(id) {
    if (!railway.chooseReward(run, id)) return;
    sound.cue('Signal');
    render();
    showPhase();
  }

  function showModules() {
    showPanel('module', 'SWITCHYARD WORKSHOP', 'Fit a locomotive module',
      '<p class="dialog-note">Choose one permanent module for this run.</p><div class="module-options"></div>', true);
    const choices = $('dialog-body').querySelector('.module-options');
    for (const [id, module] of Object.entries(railway.modules)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'module-choice ' + id;
      button.dataset.module = id;
      button.innerHTML = '<canvas width="240" height="104" aria-hidden="true"></canvas>' +
        '<span class="eyebrow">' + module.label + '</span><strong>' + module.name + '</strong>' +
        '<span>' + module.text + '</span>';
      art.moduleArt(button.querySelector('canvas'), id);
      button.onclick = () => {
        if (!railway.installModule(run, id)) return;
        sound.cue('travel');
        render();
        showMap();
      };
      choices.append(button);
    }
    choices.querySelector('button').focus({ preventScroll: true });
  }

  function showPhase() {
    switch (run.phase) {
      case 'battle':
        $('dialog').close();
        break;
      case 'reward':
        showPanel('reward', run.eliteDraft ? 'ELITE SALVAGE' : 'SALVAGE DRAFT', run.rewardTitle,
          '<p class="dialog-note">Take one card into your deck.' + (run.repaired ? ' Field repairs restored ' + run.repaired + ' HP.' : '') +
          (run.eliteDraft ? ' The recovered turbine adds +1 energy every turn.' : '') +
          '</p><div id="reward-cards" class="reward-cards"></div><button id="skip" class="tool secondary">Skip card</button>', true);
        $('reward-cards').replaceChildren(...run.rewards.map((id, index) => cardButton(id, index, true)));
        $('reward-cards').querySelector('button').focus({ preventScroll: true });
        $('skip').onclick = () => takeReward(null);
        break;
      case 'map':
        showMap();
        break;
      case 'module':
        showModules();
        break;
      case 'rest':
        showPanel('rest', 'SERVICE BAY', 'Back in the shed',
          '<p class="dialog-note">The crew has time for one job. Hull ' + run.hp + ' / ' + run.maxHp + '.</p>' +
          '<div class="service-actions"><button id="repair" class="primary">Repair · +22 HP</button>' +
          '<button id="refit" class="tool">Refit · Rail Spike → Clinker Shot</button></div>', true);
        for (const action of ['repair','refit']) $(action).onclick = () => {
          if (!railway.serviceEngine(run, action)) return;
          render();
          showMap();
        };
        break;
      default:
        showResults();
    }
  }

  function showResults() {
    const win = run.phase === 'won';
    if (win) sound.cue('won');
    showPanel('results', win ? 'LINE OPEN · VICTORY' : 'SIGNAL LOST · DEFEAT', win ? 'The line is yours.' : 'Engine 07 is down.',
      '<p class="dialog-note">' + (win ? 'The Black Beacon falls silent. The way through is clear.' : 'Your run ended at ' + run.room.name + '.') +
      '</p>' + (run.module ? '<p class="result-module">Fitted module · ' + railway.modules[run.module].name + '</p>' : '') +
      '<dl class="run-stats"><div><dt>Sector</dt><dd>' + (run.depth + 1) + ' / 6</dd></div><div><dt>Hostiles down</dt><dd>' + run.kills +
      '</dd></div><div><dt>Cards played</dt><dd>' + run.played + '</dd></div></dl><div class="service-actions">' +
      '<button id="restart" class="primary">New run</button><button id="retry" class="tool">Replay seed ' + formatSeed(run.seed) + '</button></div>', true);
    $('restart').onclick = () => restart(freshSeed());
    $('retry').onclick = () => restart(run.seed);
  }

  function restart(seed) {
    run = railway.newRun(seed);
    paintedRoom = '';
    $('effects').replaceChildren();
    render();
    $('dialog').close();
    $('hand').querySelector('button').focus();
  }

  function showGuide() {
    showPanel('guide', 'ENGINE 07 FIELD GUIDE', 'Keep the line alive',
      '<p class="dialog-note">Take the Black Beacon offline before Engine 07 loses its hull.</p>' +
      '<dl class="guide"><div><dt>01 · Read the intent</dt><dd>Attack deals the shown damage. Fortify adds enemy block. Overload hits and adds 2 to later attacks. At half hull the Beacon can Jam, draining up to 2 Pressure after you bank.</dd></div>' +
      '<div><dt>02 · Spend energy</dt><dd>Click cards or press 1–8. End turn to discard your hand. Your next turn resets block and energy and draws 5. The discard pile reshuffles when the draw pile runs out.</dd></div>' +
      '<div><dt>03 · Mark and strike</dt><dd>Signal Flare marks an enemy. Boiler Ram and other cards with a Marked bonus consume that mark for extra damage.</dd></div>' +
      '<div><dt>04 · Build Pressure</dt><dd>End a turn with spare energy to bank up to 2 Pressure. Stoke adds 1. Steam Lance automatically spends 2 to hit harder. Pressure resets each battle.</dd></div>' +
      '<div><dt>05 · Pick your route</dt><dd>Choose a permanent module after Switchyard. Draft a card after battles or salvage. Elites add 1 energy per turn. Service bays repair or refit.</dd></div></dl>');
  }

  function showDeck() {
    const counts = new Map();
    for (const cardId of run.deck) counts.set(cardId, (counts.get(cardId) || 0) + 1);
    const list = Array.from(counts, ([id, count]) => '<li><strong>' + count + '×</strong><span>' +
      railway.cards[id].name + '<small>' + railway.cards[id].text + '</small></span></li>').join('');
    showPanel('deck', 'ENGINE 07 INVENTORY', 'Deck · ' + run.deck.length, '<ul class="deck-list">' + list + '</ul>');
  }

  $('end-turn').onclick = endTurn;
  $('map').onclick = () => { if (!transition) showMap(); };
  $('rules').onclick = () => { if (!transition) showGuide(); };
  $('deck').onclick = () => { if (!transition) showDeck(); };
  $('sound').onclick = () => {
    const enabled = sound.toggle();
    $('sound').textContent = enabled ? 'Sound on' : 'Sound off';
    $('sound').setAttribute('aria-pressed', String(enabled));
  };
  $('close').onclick = () => $('dialog').close();
  $('dialog').addEventListener('cancel', event => { if ($('close').hidden) event.preventDefault(); });
  document.addEventListener('keydown', event => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || transition) return;
    const key = event.key.toLowerCase();
    if ($('dialog').open) {
      if (key === 'm' && $('dialog').dataset.panel === 'map' && !$('close').hidden) $('dialog').close();
      return;
    }
    if (/^[1-8]$/.test(key)) {
      if (playCard(Number(key) - 1) && document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
    }
    else if (key === ' ' && !(document.activeElement instanceof HTMLButtonElement)) {
      event.preventDefault();
      endTurn();
    } else if (key === 'm') showMap();
  });

  art.engine($('engine'));
  render();
})();
