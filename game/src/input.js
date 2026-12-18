// Ember Court: pointer and keyboard input. Hit-testing uses the same
// rectangles render.js paints with, so a click lands where the eye sees it.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import {
  boardCardRect, endTurnRect, handCardRect, heroRect, playAgainRect,
  titlePlayRect,
} from './render.js';
import { legalTargets } from './engine.js';

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w
    && point.y >= rect.y && point.y <= rect.y + rect.h;
}

// The hand fans right over left: test the last card first, so the visible
// sliver of each card is what its click hits.
function handHit(game, ui, point) {
  const hand = game.players[0].hand;
  for (let i = hand.length - 1; i >= 0; i -= 1) {
    const raised = ui.hoverHand === i || ui.selectedHand === i ? 26 : 0;
    if (inside(point, handCardRect(i, hand.length, raised))) return i;
  }
  return -1;
}

export function createInput(canvas, getGame, ui, actions) {
  function toGamePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
      y: (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
    };
  }

  function clickTitle(point) {
    if (inside(point, titlePlayRect())) actions.onStartGame();
  }

  function clickEnd(point) {
    if (inside(point, playAgainRect())) actions.onPlayAgain();
  }

  function clickPlay(point) {
    const game = getGame();
    // End Turn.
    if (inside(point, endTurnRect())) {
      if (game.active === 0 && !ui.aiBusy) actions.onEndTurn();
      return;
    }
    // Your hand: select, or play the selected card.
    const handPos = handHit(game, ui, point);
    if (handPos >= 0) {
      if (ui.selectedHand === handPos) {
        actions.onPlayCard(handPos);
        ui.selectedHand = null;
      } else {
        ui.selectedHand = handPos;
        ui.selectedAttacker = null;
        ui.legalTargets = [];
      }
      return;
    }
    // Your board: select an attacker.
    const you = game.players[0].board;
    for (let i = you.length - 1; i >= 0; i -= 1) {
      if (inside(point, boardCardRect(0, i, you.length))) {
        const minion = you[i];
        if (minion.canAttack && game.active === 0) {
          ui.selectedAttacker = { side: 0, pos: i };
          ui.legalTargets = legalTargets(game, 0, i);
          ui.selectedHand = null;
        }
        return;
      }
    }
    // An attack target: enemy minion or hero.
    if (ui.selectedAttacker) {
      const foe = game.players[1].board;
      for (let i = foe.length - 1; i >= 0; i -= 1) {
        if (inside(point, boardCardRect(1, i, foe.length))) {
          const target = ui.legalTargets.find((t) => !t.hero && t.pos === i);
          if (target) {
            actions.onAttack(ui.selectedAttacker, target);
            ui.selectedAttacker = null;
            ui.legalTargets = [];
          }
          return;
        }
      }
      if (inside(point, heroRect(1))) {
        const target = ui.legalTargets.find((t) => t.hero);
        if (target) {
          actions.onAttack(ui.selectedAttacker, target);
          ui.selectedAttacker = null;
          ui.legalTargets = [];
        }
        return;
      }
    }
    // Clicked empty table: clear selection.
    ui.selectedHand = null;
    ui.selectedAttacker = null;
    ui.legalTargets = [];
  }

  canvas.addEventListener('pointerdown', (event) => {
    const game = getGame();
    const point = toGamePoint(event);
    if (game.screen === 'title') clickTitle(point);
    else if (game.screen === 'win' || game.screen === 'loss') clickEnd(point);
    else clickPlay(point);
  });

  canvas.addEventListener('pointermove', (event) => {
    const game = getGame();
    const point = toGamePoint(event);
    if (game.screen === 'play' && game.active === 0) {
      ui.hoverHand = handHit(game, ui, point);
    } else {
      ui.hoverHand = null;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') {
      ui.selectedHand = null;
      ui.selectedAttacker = null;
      ui.legalTargets = [];
      return;
    }
    if (event.code !== 'Space' && event.code !== 'Enter') return;
    event.preventDefault();
    const game = getGame();
    if (game.screen === 'title') actions.onStartGame();
    else if (game.screen === 'win' || game.screen === 'loss') actions.onPlayAgain();
    else if (game.screen === 'play' && game.active === 0 && !ui.aiBusy) actions.onEndTurn();
  });

  return {};
}
