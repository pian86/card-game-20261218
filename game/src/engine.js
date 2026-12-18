// Ember Court: the rules, with no drawing and no input in here. Two heroes,
// 30 Health each. A turn: gain 1 max Mana (to 10), refill, draw a card,
// play cards, attack with minions, then End Turn. Creatures cannot attack
// the turn they are played unless they have Charge. Taunt minions must be
// attacked before anything else on their side. The first hero at 0 loses.
import {
  HERO_START_HP, MAX_BOARD, MAX_HAND, MAX_MANA, START_HAND,
} from './config.js';
import { CARDS, DECK_LIST } from './cards.js';
import { createRandom, shuffle } from './random.js';

let uidCounter = 1;

export function makeMinion(cardId, overrides = {}) {
  const def = CARDS[cardId];
  return {
    uid: uidCounter,
    id: cardId,
    attack: def.attack,
    health: def.health,
    maxHealth: def.health,
    canAttack: (def.keywords || []).includes('charge'),
    keywords: (def.keywords || []).slice(),
    ...overrides,
  };
}

export function makeHandCard(cardId) {
  return { uid: uidCounter, id: cardId };
}

function newPlayer(name, deck) {
  return {
    name,
    hp: HERO_START_HP,
    maxHp: HERO_START_HP,
    mana: 0,
    maxMana: 0,
    deck: deck.slice(),
    hand: [],
    board: [],
  };
}

export function createGame(seed) {
  uidCounter = 1;
  const random = createRandom(seed);
  const game = {
    seed,
    random,
    screen: 'title',
    turn: 0,
    active: 0,
    winner: null,
    log: 'Welcome to Ember Court.',
    stats: { turns: 0, cardsPlayed: 0, damageDealt: 0 },
    players: [
      newPlayer('Ember Keeper', shuffle(DECK_LIST, random)),
      newPlayer('Ashen Oracle', shuffle(DECK_LIST, random)),
    ],
  };
  for (let i = 0; i < START_HAND; i += 1) {
    drawCard(game, 0, true);
    drawCard(game, 1, true);
  }
  return game;
}

export function startGame(game) {
  game.screen = 'play';
  game.turn = 1;
  game.active = 0;
  game.stats.turns = 1;
  beginTurn(game, 0);
  game.log = 'Your turn. Play a card, then attack.';
}

export function drawCard(game, side, quiet = false) {
  const player = game.players[side];
  if (player.deck.length === 0) return null;
  const id = player.deck.pop();
  if (player.hand.length >= MAX_HAND) {
    if (!quiet) game.log = `${player.name} burns a card: hand full.`;
    return null;
  }
  const card = makeHandCard(id);
  player.hand.push(card);
  return card;
}

function beginTurn(game, side) {
  const player = game.players[side];
  player.maxMana = Math.min(MAX_MANA, player.maxMana + 1);
  player.mana = player.maxMana;
  for (const minion of player.board) minion.canAttack = true;
  drawCard(game, side);
}

export function endTurn(game) {
  if (game.screen !== 'play') return;
  game.active = 1 - game.active;
  if (game.active === 0) {
    game.turn += 1;
    game.stats.turns = game.turn;
  }
  beginTurn(game, game.active);
  game.log = game.active === 0
    ? 'Your turn. Play a card, then attack.'
    : 'The Ashen Oracle is thinking…';
}

export function canPlayCard(game, side, handPos) {
  const player = game.players[side];
  const card = player.hand[handPos];
  if (!card) return false;
  const def = CARDS[card.id];
  if (player.mana < def.cost) return false;
  if (def.kind === 'creature' && player.board.length >= MAX_BOARD) return false;
  return true;
}

function removeDead(game, side) {
  const player = game.players[side];
  const before = player.board.length;
  player.board = player.board.filter((m) => m.health > 0);
  return before - player.board.length;
}

function checkWin(game) {
  if (game.players[0].hp <= 0 || game.players[1].hp <= 0) {
    game.winner = game.players[1].hp <= 0 ? 0 : 1;
    game.screen = game.winner === 0 ? 'win' : 'loss';
    game.log = game.winner === 0
      ? 'Victory! The Ashen Oracle falls.'
      : 'Defeat. The Ashen Oracle prevails.';
    return true;
  }
  return false;
}

function applySpell(game, side, def) {
  const foe = game.players[1 - side];
  const self = game.players[side];
  if (def.id === 'fireball') {
    foe.hp -= 4;
    game.stats.damageDealt += side === 0 ? 4 : 0;
    game.log = `${self.name} hurls a Fireball for 4!`;
  } else if (def.id === 'mend') {
    self.hp = Math.min(self.maxHp, self.hp + 6);
    game.log = `${self.name} mends 6 Health.`;
  } else if (def.id === 'insight') {
    drawCard(game, side);
    drawCard(game, side);
    game.log = `${self.name} draws 2 cards.`;
  } else if (def.id === 'quake') {
    for (const m of foe.board) m.health -= 2;
    removeDead(game, 1 - side);
    game.log = `${self.name} shakes the board: 2 to all enemy minions.`;
  }
  checkWin(game);
}

export function playCard(game, side, handPos) {
  const player = game.players[side];
  const card = player.hand[handPos];
  if (!card || !canPlayCard(game, side, handPos)) return false;
  const def = CARDS[card.id];
  player.hand.splice(handPos, 1);
  player.mana -= def.cost;
  game.stats.cardsPlayed += 1;
  if (def.kind === 'creature') {
    const minion = makeMinion(card.id);
    player.board.push(minion);
    game.log = `${player.name} plays ${def.name} (${def.attack}/${def.health}).`;
  } else {
    applySpell(game, side, def);
    if (game.screen !== 'play') return true;
  }
  return true;
}

function sideHasTaunt(game, side) {
  return game.players[side].board.some((m) => m.keywords.includes('taunt'));
}

export function legalTargets(game, atkSide, atkPos) {
  const attacker = game.players[atkSide].board[atkPos];
  if (!attacker || !attacker.canAttack) return [];
  const defSide = 1 - atkSide;
  const targets = [];
  if (sideHasTaunt(game, defSide)) {
    game.players[defSide].board.forEach((m, i) => {
      if (m.keywords.includes('taunt')) targets.push({ side: defSide, pos: i, hero: false });
    });
    return targets;
  }
  game.players[defSide].board.forEach((m, i) => {
    targets.push({ side: defSide, pos: i, hero: false });
  });
  targets.push({ side: defSide, pos: -1, hero: true });
  return targets;
}

export function attack(game, atkSide, atkPos, target) {
  const attacker = game.players[atkSide].board[atkPos];
  if (!attacker || !attacker.canAttack) return false;
  const legal = legalTargets(game, atkSide, atkPos);
  const ok = legal.some((t) => t.side === target.side && t.pos === target.pos && t.hero === target.hero);
  if (!ok) return false;
  attacker.canAttack = false;
  const atkName = CARDS[attacker.id].name;
  if (target.hero) {
    const foe = game.players[target.side];
    foe.hp -= attacker.attack;
    if (atkSide === 0) game.stats.damageDealt += attacker.attack;
    game.log = `${atkName} strikes the ${foe.name} for ${attacker.attack}!`;
    checkWin(game);
    return true;
  }
  const defender = game.players[target.side].board[target.pos];
  if (!defender) return false;
  const defName = CARDS[defender.id].name;
  defender.health -= attacker.attack;
  attacker.health -= defender.attack;
  game.log = `${atkName} hits ${defName} for ${attacker.attack} (takes ${defender.attack} back).`;
  removeDead(game, 0);
  removeDead(game, 1);
  checkWin(game);
  return true;
}

// The Ashen Oracle's plan: play what it can, then attack. It plans against
// a throwaway copy of the board, so the real game only changes when the
// actions are played out one by one. Deterministic: a seeded game always
// plays the same way.
export function aiPlan(game) {
  const clone = {
    players: game.players.map((p) => ({
      name: p.name,
      hp: p.hp,
      maxHp: p.maxHp,
      mana: p.mana,
      maxMana: p.maxMana,
      deck: p.deck.slice(),
      hand: p.hand.map((c) => ({ uid: c.uid, id: c.id })),
      board: p.board.map((m) => ({ ...m, keywords: m.keywords.slice() })),
    })),
  };
  const actions = [];
  const side = 1;
  const self = clone.players[side];
  const foe = clone.players[0];

  function cloneHasTaunt(s) {
    return clone.players[s].board.some((m) => m.keywords.includes('taunt'));
  }
  function cloneRemoveDead(s) {
    clone.players[s].board = clone.players[s].board.filter((m) => m.health > 0);
  }
  function clonePlayCreature(pos) {
    const card = self.hand[pos];
    const def = CARDS[card.id];
    self.hand.splice(pos, 1);
    self.mana -= def.cost;
    self.board.push(makeMinion(card.id));
  }
  function clonePlaySpell(pos) {
    const card = self.hand[pos];
    const def = CARDS[card.id];
    self.hand.splice(pos, 1);
    self.mana -= def.cost;
    if (def.id === 'fireball') foe.hp -= 4;
    else if (def.id === 'mend') self.hp = Math.min(self.maxHp, self.hp + 6);
    else if (def.id === 'insight') {
      for (let i = 0; i < 2 && self.deck.length > 0; i += 1) {
        const id = self.deck.pop();
        if (self.hand.length < MAX_HAND) self.hand.push(makeHandCard(id));
      }
    } else if (def.id === 'quake') {
      for (const m of foe.board) m.health -= 2;
      cloneRemoveDead(0);
    }
  }
  function cloneAttack(from, target) {
    const attacker = self.board[from];
    if (!attacker || !attacker.canAttack) return;
    attacker.canAttack = false;
    if (target.hero) {
      foe.hp -= attacker.attack;
      return;
    }
    const defender = foe.board[target.pos];
    if (!defender) return;
    defender.health -= attacker.attack;
    attacker.health -= defender.attack;
    cloneRemoveDead(0);
    cloneRemoveDead(1);
  }

  // Play: biggest affordable creature first, then useful spells.
  let played = true;
  while (played) {
    played = false;
    let bestPos = -1;
    let bestCost = -1;
    self.hand.forEach((card, pos) => {
      const def = CARDS[card.id];
      if (def.kind !== 'creature') return;
      if (self.mana >= def.cost && self.board.length < MAX_BOARD && def.cost > bestCost) {
        bestCost = def.cost;
        bestPos = pos;
      }
    });
    if (bestPos >= 0) {
      actions.push({ type: 'play', handPos: bestPos });
      clonePlayCreature(bestPos);
      played = true;
      continue;
    }
    for (let pos = 0; pos < self.hand.length; pos += 1) {
      const card = self.hand[pos];
      const def = CARDS[card.id];
      if (def.kind !== 'spell' || self.mana < def.cost) continue;
      let useful = false;
      if (def.id === 'fireball') useful = true;
      if (def.id === 'mend') useful = self.hp <= 22;
      if (def.id === 'insight') useful = self.hand.length <= 4;
      if (def.id === 'quake') useful = foe.board.filter((m) => m.health <= 2).length >= 2;
      if (useful) {
        actions.push({ type: 'play', handPos: pos });
        clonePlaySpell(pos);
        played = true;
        break;
      }
    }
  }
  // Attack: lethal first, then favourable trades, then face. Walk the
  // attackers by uid, so a minion that dies mid-plan never shifts the rest.
  const attackerUids = self.board.filter((m) => m.canAttack).map((m) => m.uid);
  for (const uid of attackerUids) {
    const pos = self.board.findIndex((m) => m.uid === uid);
    if (pos < 0) continue;
    const minion = self.board[pos];
    if (!minion.canAttack) continue;
    const liveTotal = self.board
      .filter((m) => m.canAttack)
      .reduce((sum, m) => sum + m.attack, 0);
    if (liveTotal >= foe.hp && !cloneHasTaunt(0)) {
      const t = { side: 0, pos: -1, hero: true };
      actions.push({ type: 'attack', from: pos, to: t });
      cloneAttack(pos, t);
      continue;
    }
    let target = null;
    foe.board.forEach((enemy, i) => {
      if (enemy.health <= minion.attack && enemy.attack < minion.health) {
        if (!target || enemy.attack < foe.board[target.pos].attack) {
          target = { side: 0, pos: i, hero: false };
        }
      }
    });
    if (target && !cloneHasTaunt(0)) {
      actions.push({ type: 'attack', from: pos, to: target });
      cloneAttack(pos, target);
      continue;
    }
    if (cloneHasTaunt(0)) {
      const tauntPos = foe.board.findIndex((m) => m.keywords.includes('taunt'));
      if (tauntPos >= 0) {
        const t = { side: 0, pos: tauntPos, hero: false };
        actions.push({ type: 'attack', from: pos, to: t });
        cloneAttack(pos, t);
      }
      continue;
    }
    const heroTarget = { side: 0, pos: -1, hero: true };
    actions.push({ type: 'attack', from: pos, to: heroTarget });
    cloneAttack(pos, heroTarget);
  }
  actions.push({ type: 'end' });
  return actions;
}
