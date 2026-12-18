// Ember Court: boot and the one loop. The game is turn-based, so the loop
// paints every frame and steps the Oracle's planned actions on a timer.
// ?seed=N fixes the deal. ?shot=start|play|win|loss (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { createGame, startGame, endTurn, playCard, attack, aiPlan } from './engine.js';
import { createRenderer, SCREEN_PLAY } from './render.js';
import { boardCardRect, heroRect } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'ember-court-wins';
const AI_STEP_MS = 750;
const LUNGE_MS = 220;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

function runShot(name) {
  const staged = stageShot(name, seed);
  let painted = 0;
  function paint() {
    renderer.draw(staged.game, staged.screen, staged.ui, staged.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let game = createGame(seed);
  let best = readBest();
  const ui = {
    selectedHand: null,
    selectedAttacker: null,
    legalTargets: [],
    hoverHand: null,
    aiBusy: false,
    attackLunge: null,
  };
  let aiQueue = [];
  let aiNextAt = 0;

  function announce(message) {
    status.textContent = message;
  }

  function lunge(from, target) {
    const a = boardCardRect(from.side, from.pos, game.players[from.side].board.length);
    const b = target.hero
      ? heroRect(target.side)
      : boardCardRect(target.side, target.pos, game.players[target.side].board.length);
    const ax = a.x + a.w / 2;
    const ay = a.y + a.h / 2;
    const bx = b.x + b.w / 2;
    const by = b.y + b.h / 2;
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const attacker = game.players[from.side].board[from.pos];
    ui.attackLunge = {
      uid: attacker ? attacker.uid : -1,
      dx: ((bx - ax) / len) * 26,
      dy: ((by - ay) / len) * 26,
      until: performance.now() + LUNGE_MS,
    };
  }

  function doAttack(from, target) {
    lunge(from, target);
    attack(game, from.side, from.pos, target);
    announce(game.log);
  }

  const actions = {
    onStartGame() {
      game = createGame(Math.floor(Math.random() * 4294967296));
      startGame(game);
      countedWin = false;
      ui.selectedHand = null;
      ui.selectedAttacker = null;
      ui.legalTargets = [];
      announce('Playing. Your turn first.');
    },
    onPlayAgain() {
      actions.onStartGame();
    },
    onPlayCard(handPos) {
      if (game.active !== 0 || game.screen !== 'play') return;
      if (playCard(game, 0, handPos)) announce(game.log);
    },
    onAttack(from, target) {
      if (game.active !== 0 || game.screen !== 'play') return;
      doAttack(from, target);
    },
    onEndTurn() {
      if (game.active !== 0 || game.screen !== 'play' || ui.aiBusy) return;
      ui.selectedHand = null;
      ui.selectedAttacker = null;
      ui.legalTargets = [];
      endTurn(game);
      announce(game.log);
    },
  };

  createInput(canvas, () => game, ui, actions);

  let countedWin = false;
  function countWinOnce() {
    if (game.screen === 'win' && !countedWin) {
      countedWin = true;
      best += 1;
      saveBest(best);
    }
  }

  function stepAi(now) {
    if (game.screen !== 'play' || game.active !== 1) {
      ui.aiBusy = false;
      aiQueue = [];
      return;
    }
    if (aiQueue.length === 0) {
      aiQueue = aiPlan(game);
      aiNextAt = now + 500;
      ui.aiBusy = true;
      return;
    }
    if (now < aiNextAt) return;
    const action = aiQueue.shift();
    if (!action) return;
    if (action.type === 'play') {
      if (playCard(game, 1, action.handPos)) announce(game.log);
    } else if (action.type === 'attack') {
      doAttack({ side: 1, pos: action.from }, action.to);
    } else if (action.type === 'end') {
      endTurn(game);
      ui.aiBusy = false;
      aiQueue = [];
      announce(game.log);
      return;
    }
    aiNextAt = now + AI_STEP_MS;
    if (game.screen !== 'play') {
      ui.aiBusy = false;
      aiQueue = [];
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (ui.attackLunge && now > ui.attackLunge.until) ui.attackLunge = null;
    if (game.screen === 'play' && game.active === 1) stepAi(now);
    countWinOnce();
    renderer.draw(game, game.screen, ui, best);
  }

  announce('Ember Court. Click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
