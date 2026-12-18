// Ember Court: the screenshot scenes behind ?shot=start|play|win|loss.
// Each scene is a real game state, built with the same constructors the
// live game uses, so the frame is what a game really looks like and the
// same seed always gives the same frame.
import { DECK_LIST } from './cards.js';
import {
  createGame, makeHandCard, makeMinion,
} from './engine.js';
import { SCREEN_LOSS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

function baseUi() {
  return {
    selectedHand: null,
    selectedAttacker: null,
    legalTargets: [],
    hoverHand: null,
    aiBusy: false,
    attackLunge: null,
  };
}

function fillDeck(game, side, count) {
  game.players[side].deck = DECK_LIST.slice(0, count);
}

function stagePlay(seed) {
  const game = createGame(seed);
  game.screen = 'play';
  game.turn = 6;
  game.active = 0;
  game.stats.turns = 6;
  game.stats.cardsPlayed = 9;
  game.stats.damageDealt = 12;
  const you = game.players[0];
  const foe = game.players[1];
  you.hp = 24;
  you.mana = 7;
  you.maxMana = 8;
  you.hand = ['stone-golem', 'fireball', 'tide-serpent', 'gale-falcon', 'mend'].map(makeHandCard);
  you.board = [
    makeMinion('thorn-sprout'),
    makeMinion('frost-wisp'),
    makeMinion('ember-imp'),
  ];
  fillDeck(game, 0, 11);
  foe.hp = 18;
  foe.mana = 6;
  foe.maxMana = 8;
  foe.hand = ['cinder-pup', 'quake', 'frost-wisp', 'mend'].map(makeHandCard);
  foe.board = [
    makeMinion('stone-golem'),
    makeMinion('cinder-pup'),
    makeMinion('tide-serpent'),
  ];
  foe.board[0].health = 4;
  // A fresh turn: every minion on the board can attack.
  for (const m of [...you.board, ...foe.board]) m.canAttack = true;
  fillDeck(game, 1, 12);
  game.log = 'Your turn. Play a card, then attack.';
  const ui = baseUi();
  ui.selectedHand = 2;
  return { game, screen: SCREEN_PLAY, ui, best: 0 };
}

function stageWin(seed) {
  const game = createGame(seed);
  game.screen = 'win';
  game.turn = 9;
  game.active = 0;
  game.winner = 0;
  game.stats.turns = 9;
  game.stats.cardsPlayed = 14;
  game.stats.damageDealt = 30;
  const you = game.players[0];
  const foe = game.players[1];
  you.hp = 11;
  you.mana = 3;
  you.maxMana = 9;
  you.hand = ['mend', 'insight'].map(makeHandCard);
  you.board = [
    makeMinion('storm-dragon'),
    makeMinion('blaze-phoenix'),
  ];
  for (const m of you.board) m.canAttack = true;
  fillDeck(game, 0, 6);
  foe.hp = 0;
  foe.mana = 0;
  foe.maxMana = 9;
  foe.hand = ['ember-imp'].map(makeHandCard);
  foe.board = [];
  fillDeck(game, 1, 7);
  game.log = 'Victory! The Ashen Oracle falls.';
  return { game, screen: SCREEN_WIN, ui: baseUi(), best: 1 };
}

function stageLoss(seed) {
  const game = createGame(seed);
  game.screen = 'loss';
  game.turn = 8;
  game.active = 1;
  game.winner = 1;
  game.stats.turns = 8;
  game.stats.cardsPlayed = 11;
  game.stats.damageDealt = 19;
  const you = game.players[0];
  const foe = game.players[1];
  you.hp = 0;
  you.mana = 2;
  you.maxMana = 8;
  you.hand = ['cinder-pup', 'thorn-sprout'].map(makeHandCard);
  you.board = [makeMinion('frost-wisp')];
  you.board[0].health = 1;
  you.board[0].canAttack = true;
  fillDeck(game, 0, 8);
  foe.hp = 14;
  foe.mana = 5;
  foe.maxMana = 8;
  foe.hand = ['fireball', 'stone-golem'].map(makeHandCard);
  foe.board = [
    makeMinion('tide-serpent'),
    makeMinion('iron-colossus'),
  ];
  for (const m of foe.board) m.canAttack = true;
  fillDeck(game, 1, 9);
  game.log = 'Defeat. The Ashen Oracle prevails.';
  return { game, screen: SCREEN_LOSS, ui: baseUi(), best: 0 };
}

/**
 * Set the game to the named scene (start, play, win or loss; any other name
 * is start) and return the screen to draw, the ui state and the best record.
 */
export function stageShot(name, seed) {
  if (name === 'play') return stagePlay(seed);
  if (name === 'win') return stageWin(seed);
  if (name === 'loss') return stageLoss(seed);
  const game = createGame(seed);
  return { game, screen: SCREEN_TITLE, ui: baseUi(), best: 0 };
}
