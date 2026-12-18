// Ember Court: everything on screen, drawn on one canvas. Layout helpers
// are exported so input hit-testing uses the same rectangles the painter
// uses; there is one source of truth for where things sit.
import {
  BOARD_CARD_H, BOARD_CARD_W, COLORS, ELEMENT_COLORS, HAND_CARD_H,
  HAND_CARD_W, MAX_MANA, VIEW_HEIGHT, VIEW_WIDTH,
} from './config.js';
import { CARDS } from './cards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSS = 'loss';

const HAND_Y = 516;
const BOARD_AI_Y = 148;
const BOARD_YOU_Y = 366;

// The hand fans in the free strip right of the player hero box, so it
// never covers the hero's health and mana.
export function handCardRect(index, count, raised = 0) {
  const regionX = 340;
  const regionW = VIEW_WIDTH - 36 - regionX;
  const step = count <= 1 ? 0 : Math.min(112, (regionW - HAND_CARD_W) / (count - 1));
  const total = HAND_CARD_W + step * (count - 1);
  const x = regionX + (regionW - total) / 2 + index * step;
  return { x, y: HAND_Y - raised, w: HAND_CARD_W, h: HAND_CARD_H };
}

export function boardCardRect(side, index, count) {
  const gap = 14;
  const total = BOARD_CARD_W * count + gap * (count - 1);
  const x = (VIEW_WIDTH - total) / 2 + index * (BOARD_CARD_W + gap);
  return { x, y: side === 1 ? BOARD_AI_Y : BOARD_YOU_Y, w: BOARD_CARD_W, h: BOARD_CARD_H };
}

export function heroRect(side) {
  return side === 1
    ? { x: 36, y: 20, w: 420, h: 100 }
    : { x: 36, y: 548, w: 300, h: 150 };
}

export function endTurnRect() {
  return { x: 1052, y: 316, w: 192, h: 56 };
}

export function playAgainRect() {
  return { x: 540, y: 470, w: 200, h: 60 };
}

export function titlePlayRect() {
  return { x: 490, y: 500, w: 300, h: 64 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

// One bold icon per card, drawn in cream on the element colour. Simple
// shapes, so the art still reads at thumbnail size.
function drawArt(ctx, art, cx, cy, size, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.09;
  ctx.lineCap = 'round';
  const s = size;
  switch (art) {
    case 'imp': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.32, -s * 0.1);
      ctx.lineTo(-s * 0.42, -s * 0.42);
      ctx.lineTo(-s * 0.12, -s * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.32, -s * 0.1);
      ctx.lineTo(s * 0.42, -s * 0.42);
      ctx.lineTo(s * 0.12, -s * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-s * 0.11, 0, s * 0.06, 0, Math.PI * 2);
      ctx.arc(s * 0.11, 0, s * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'pup': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.15);
      ctx.lineTo(-s * 0.38, -s * 0.45);
      ctx.lineTo(-s * 0.08, -s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.3, -s * 0.15);
      ctx.lineTo(s * 0.38, -s * 0.45);
      ctx.lineTo(s * 0.08, -s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, s * 0.16, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wisp': {
      for (let i = 0; i < 3; i += 1) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * s * 0.38, -Math.sin(a) * s * 0.38);
        ctx.lineTo(Math.cos(a) * s * 0.38, Math.sin(a) * s * 0.38);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sprout': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.4);
      ctx.quadraticCurveTo(0, 0, 0, -s * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-s * 0.2, -s * 0.12, s * 0.24, s * 0.12, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(s * 0.2, -s * 0.22, s * 0.24, s * 0.12, 0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'falcon': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, s * 0.25);
      ctx.quadraticCurveTo(0, -s * 0.45, s * 0.4, s * 0.1);
      ctx.quadraticCurveTo(s * 0.1, s * 0.05, 0, s * 0.3);
      ctx.quadraticCurveTo(-s * 0.2, s * 0.35, -s * 0.4, s * 0.25);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s * 0.18, -s * 0.08, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'golem': {
      ctx.fillRect(-s * 0.32, -s * 0.28, s * 0.64, s * 0.24);
      ctx.fillRect(-s * 0.22, -s * 0.06, s * 0.44, s * 0.22);
      ctx.fillRect(-s * 0.3, s * 0.14, s * 0.6, s * 0.24);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-s * 0.16, -s * 0.2, s * 0.09, s * 0.09);
      ctx.fillRect(s * 0.07, -s * 0.2, s * 0.09, s * 0.09);
      break;
    }
    case 'serpent': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, s * 0.3);
      ctx.bezierCurveTo(-s * 0.4, -s * 0.1, s * 0.4, s * 0.1, s * 0.35, -s * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s * 0.35, -s * 0.3, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s * 0.38, -s * 0.33, s * 0.04, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'phoenix': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.35, -s * 0.1, s * 0.15, s * 0.3);
      ctx.quadraticCurveTo(0, s * 0.1, -s * 0.15, s * 0.3);
      ctx.quadraticCurveTo(-s * 0.35, -s * 0.1, 0, -s * 0.4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, -s * 0.05, s * 0.08, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'colossus': {
      ctx.fillRect(-s * 0.28, -s * 0.42, s * 0.56, s * 0.3);
      ctx.fillRect(-s * 0.36, -s * 0.14, s * 0.72, s * 0.2);
      ctx.fillRect(-s * 0.3, s * 0.04, s * 0.6, s * 0.32);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-s * 0.1, -s * 0.34, s * 0.2, s * 0.08);
      break;
    }
    case 'dragon': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, s * 0.3);
      ctx.lineTo(-s * 0.1, -s * 0.42);
      ctx.lineTo(s * 0.05, s * 0.05);
      ctx.lineTo(s * 0.4, -s * 0.3);
      ctx.lineTo(s * 0.2, s * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(-s * 0.05, -s * 0.1, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'fireball': {
      ctx.beginPath();
      ctx.arc(0, s * 0.08, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.42);
      ctx.quadraticCurveTo(s * 0.22, -s * 0.05, s * 0.08, s * 0.12);
      ctx.quadraticCurveTo(-s * 0.05, -s * 0.05, -s * 0.12, s * 0.08);
      ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s * 0.42);
      ctx.fill();
      break;
    }
    case 'mend': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.34);
      ctx.bezierCurveTo(-s * 0.42, 0, -s * 0.3, -s * 0.4, 0, -s * 0.14);
      ctx.bezierCurveTo(s * 0.3, -s * 0.4, s * 0.42, 0, 0, s * 0.34);
      ctx.fill();
      break;
    }
    case 'insight': {
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.38, s * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'quake': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, -s * 0.35);
      ctx.lineTo(-s * 0.1, -s * 0.05);
      ctx.lineTo(-s * 0.3, s * 0.15);
      ctx.lineTo(0, s * 0.4);
      ctx.moveTo(s * 0.35, -s * 0.35);
      ctx.lineTo(s * 0.12, 0);
      ctx.lineTo(s * 0.3, s * 0.3);
      ctx.stroke();
      break;
    }
    default: {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCostGem(ctx, x, y, r, cost, affordable) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = affordable ? '#2f7fd0' : '#5a6a7d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f4ead2';
  ctx.stroke();
  text(ctx, String(cost), x, y + 1, `bold ${Math.round(r * 1.05)}px sans-serif`, '#ffffff');
}

function drawStatBadge(ctx, x, y, value, kind) {
  // kind: 'attack' (sword, gold) or 'health' (shield, red).
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'attack') {
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(10, -6);
    ctx.lineTo(10, 6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-10, 6);
    ctx.lineTo(-10, -6);
    ctx.closePath();
    ctx.fillStyle = '#e8b64c';
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(-13, 4, -11, -10);
    ctx.lineTo(11, -10);
    ctx.quadraticCurveTo(13, 4, 0, 14);
    ctx.closePath();
    ctx.fillStyle = '#d84a35';
  }
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f4ead2';
  ctx.stroke();
  text(ctx, String(value), 0, 1, 'bold 17px sans-serif', '#ffffff');
  ctx.restore();
}

function drawCardFace(ctx, cardId, rect, opts = {}) {
  const def = CARDS[cardId];
  const { x, y, w, h } = rect;
  const color = ELEMENT_COLORS[def.element];
  const small = w < 120;
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#f4ead2';
  ctx.fill();
  ctx.lineWidth = opts.selected ? 4 : 2;
  ctx.strokeStyle = opts.selected ? COLORS.gold : color;
  ctx.stroke();
  // Element band with the name, centred clear of the cost gem.
  ctx.save();
  roundRect(ctx, x, y, w, small ? 26 : 32, 10);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.fillRect(x, y + (small ? 16 : 22), w, 10);
  ctx.restore();
  text(ctx, def.name, x + w / 2 + (small ? 8 : 10), y + (small ? 14 : 17), `bold ${small ? 11 : 13}px sans-serif`, '#ffffff');
  // Art.
  const artSize = small ? 44 : 62;
  const artY = y + (small ? 52 : 66);
  ctx.beginPath();
  ctx.arc(x + w / 2, artY, artSize / 2 + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#e9dfc8';
  ctx.fill();
  drawArt(ctx, def.art, x + w / 2, artY, artSize, color);
  // Cost gem.
  drawCostGem(ctx, x + 16, y + 16, small ? 13 : 16, def.cost, opts.affordable !== false);
  // Card text.
  ctx.font = `${small ? 10 : 11}px sans-serif`;
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrapText(ctx, def.text, w - 16);
  lines.forEach((line, i) => {
    ctx.fillText(line, x + w / 2, y + h - (small ? 34 : 40) + i * (small ? 11 : 13));
  });
  // Element label.
  text(ctx, def.element.toUpperCase(), x + w / 2, y + h - (small ? 14 : 16), `bold ${small ? 8 : 9}px sans-serif`, COLORS.muted);
  // Attack / Health for creatures; spells carry none, which is itself the tell.
  if (def.kind === 'creature') {
    drawStatBadge(ctx, x + 16, y + h - 16, def.attack, 'attack');
    // Health badge shows the minion's current health when given.
    drawStatBadge(ctx, x + w - 16, y + h - 16, opts.health ?? def.health, 'health');
  }
  // Taunt frame.
  if ((def.keywords || []).includes('taunt')) {
    roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#8d8578';
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawCardBack(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#3a2b22';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 1;
  ctx.stroke();
  drawArt(ctx, 'fireball', x + w / 2, y + h / 2, Math.min(w, h) * 0.5, COLORS.gold);
}

function drawMana(ctx, mana, maxMana, x, y) {
  text(ctx, 'MANA', x, y - 12, 'bold 10px sans-serif', COLORS.muted, 'left');
  for (let i = 0; i < MAX_MANA; i += 1) {
    const cx = x + 44 + i * 15;
    ctx.beginPath();
    ctx.arc(cx, y + 2, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < mana ? '#2f7fd0' : '#39404e';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = i < maxMana ? '#7fb6e8' : '#2c313d';
    ctx.stroke();
  }
  text(ctx, `${mana}/${maxMana}`, x + 44 + MAX_MANA * 15 + 8, y + 2, 'bold 14px sans-serif', COLORS.cream, 'left');
}

function drawHero(ctx, player, side, canTarget) {
  const r = heroRect(side);
  const isAI = side === 1;
  const px = r.x + (isAI ? 34 : 30);
  const py = isAI ? r.y + 50 : r.y + 48;
  const pr = isAI ? 30 : 26;
  const tx = r.x + (isAI ? 76 : 64);
  // Portrait.
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fillStyle = isAI ? '#4a3a4a' : '#7a4a22';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = canTarget ? COLORS.gold : COLORS.panelLine;
  ctx.stroke();
  drawArt(ctx, isAI ? 'wisp' : 'phoenix', px, py, pr * 1.3, isAI ? '#a86fd6' : '#e8823a');
  // Name and deck.
  text(ctx, `${player.name} · Deck ${player.deck.length}`, tx, r.y + (isAI ? 20 : 22), `bold ${isAI ? 17 : 15}px sans-serif`, COLORS.cream, 'left');
  // Health bar.
  const barX = tx;
  const barY = r.y + (isAI ? 32 : 34);
  const barW = isAI ? 200 : 170;
  const barH = isAI ? 22 : 20;
  roundRect(ctx, barX, barY, barW, barH, 6);
  ctx.fillStyle = '#1a1d24';
  ctx.fill();
  const hpFrac = Math.max(0, player.hp / player.maxHp);
  roundRect(ctx, barX, barY, Math.max(0, barW * hpFrac), barH, 6);
  ctx.fillStyle = hpFrac > 0.5 ? '#58a447' : hpFrac > 0.25 ? '#e8b64c' : '#d84a35';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#f4ead2';
  roundRect(ctx, barX, barY, barW, barH, 6);
  ctx.stroke();
  text(ctx, `${Math.max(0, player.hp)}  ♥`, barX + barW / 2, barY + barH / 2 + 1, 'bold 15px sans-serif', '#ffffff');
  // Mana row.
  drawMana(ctx, player.mana, player.maxMana, tx, r.y + (isAI ? 72 : 78));
  if (canTarget) {
    text(ctx, '▼ TARGET', r.x + r.w - 8, r.y + (isAI ? 20 : 22), 'bold 12px sans-serif', COLORS.gold, 'right');
  }
}

function drawButton(ctx, rect, label, enabled) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = enabled ? COLORS.button : '#4a4238';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = enabled ? COLORS.gold : '#5a5348';
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 'bold 20px sans-serif', enabled ? COLORS.buttonText : '#8a8378');
}

function drawTable(ctx) {
  ctx.fillStyle = COLORS.table;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Felt.
  ctx.fillStyle = COLORS.felt;
  ctx.fillRect(16, 16, VIEW_WIDTH - 32, VIEW_HEIGHT - 32);
  const grad = ctx.createRadialGradient(
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, 120,
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, 700,
  );
  grad.addColorStop(0, 'rgba(255,255,255,0.05)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(16, 16, VIEW_WIDTH - 32, VIEW_HEIGHT - 32);
  // Gold frame.
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.goldDim;
  ctx.strokeRect(16, 16, VIEW_WIDTH - 32, VIEW_HEIGHT - 32);
  // Centre emblem.
  ctx.save();
  ctx.globalAlpha = 0.16;
  drawArt(ctx, 'fireball', VIEW_WIDTH / 2, 335, 120, COLORS.gold);
  ctx.restore();
}

function drawBoardRow(ctx, game, side, ui) {
  const board = game.players[side].board;
  board.forEach((minion, i) => {
    const rect = boardCardRect(side, i, board.length);
    const selected = ui.selectedAttacker
      && ui.selectedAttacker.side === side && ui.selectedAttacker.pos === i;
    const targetable = ui.selectedAttacker && ui.selectedAttacker.side !== side
      && ui.legalTargets.some((t) => !t.hero && t.pos === i);
    const lx = rect.x + (ui.attackLunge && ui.attackLunge.uid === minion.uid ? ui.attackLunge.dx : 0);
    const ly = rect.y + (ui.attackLunge && ui.attackLunge.uid === minion.uid ? ui.attackLunge.dy : 0);
    drawCardFace(ctx, minion.id, { x: lx, y: ly, w: rect.w, h: rect.h }, {
      health: minion.health,
      dim: !minion.canAttack && game.active === side && game.screen === 'play',
      selected: selected || targetable,
    });
    // No "zzz": a minion that cannot attack is dimmed, and a label above the
    // row would collide with the log line.
  });
}

function drawHand(ctx, game, ui) {
  const hand = game.players[0].hand;
  hand.forEach((card, i) => {
    const raised = ui.hoverHand === i || ui.selectedHand === i ? 26 : 0;
    const rect = handCardRect(i, hand.length, raised);
    const def = CARDS[card.id];
    drawCardFace(ctx, card.id, rect, {
      affordable: game.players[0].mana >= def.cost,
      selected: ui.selectedHand === i,
    });
  });
}

function drawOpponentHand(ctx, game) {
  const count = game.players[1].hand.length;
  const w = 46;
  const h = 64;
  const step = 34;
  const total = w + step * (count - 1);
  const startX = (VIEW_WIDTH - total) / 2;
  for (let i = 0; i < count; i += 1) {
    drawCardBack(ctx, startX + i * step, 22, w, h);
  }
}

function drawEndScreen(ctx, game, won) {
  ctx.fillStyle = 'rgba(10,10,14,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const panel = { x: 340, y: 150, w: 600, h: 400 };
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.stroke();
  text(ctx, won ? 'VICTORY!' : 'DEFEAT', VIEW_WIDTH / 2, 235, 'bold 64px sans-serif', won ? COLORS.gold : '#d84a35');
  text(
    ctx,
    won ? 'The Ashen Oracle falls. The Court is yours.' : 'The Ashen Oracle prevails this time.',
    VIEW_WIDTH / 2, 300, '18px sans-serif', COLORS.cream,
  );
  text(ctx, `Turns played: ${game.stats.turns}`, VIEW_WIDTH / 2, 350, '17px sans-serif', COLORS.cream);
  text(ctx, `Cards played: ${game.stats.cardsPlayed}`, VIEW_WIDTH / 2, 380, '17px sans-serif', COLORS.cream);
  text(ctx, `Damage dealt: ${game.stats.damageDealt}`, VIEW_WIDTH / 2, 410, '17px sans-serif', COLORS.cream);
  drawButton(ctx, playAgainRect(), 'Play Again', true);
  text(ctx, 'Click Play Again or press Space.', VIEW_WIDTH / 2, 580, '14px sans-serif', COLORS.muted);
}

function drawTitleScreen(ctx, best) {
  drawTable(ctx);
  // Fanned sample cards behind the title.
  const sample = ['storm-dragon', 'blaze-phoenix', 'stone-golem', 'gale-falcon'];
  sample.forEach((id, i) => {
    ctx.save();
    const cx = VIEW_WIDTH / 2 + (i - 1.5) * 150;
    ctx.translate(cx, 300);
    ctx.rotate((i - 1.5) * 0.1);
    drawCardFace(ctx, id, { x: -64, y: -88, w: 128, h: 176 }, {});
    ctx.restore();
  });
  text(ctx, 'EMBER COURT', VIEW_WIDTH / 2, 110, 'bold 76px sans-serif', COLORS.gold);
  text(ctx, 'A duel of cards against the Ashen Oracle', VIEW_WIDTH / 2, 165, '22px sans-serif', COLORS.cream);
  text(ctx, 'Play creatures. Cast spells. Bring the Oracle to 0 Health.', VIEW_WIDTH / 2, 445, '17px sans-serif', COLORS.cream);
  text(ctx, 'Click a card to play it · Click a minion, then a target, to attack · Taunt must be attacked first', VIEW_WIDTH / 2, 472, '14px sans-serif', COLORS.muted);
  drawButton(ctx, titlePlayRect(), '▶  Click to Play', true);
  if (best > 0) text(ctx, `Best: ${best} win${best === 1 ? '' : 's'}`, VIEW_WIDTH / 2, 590, '15px sans-serif', COLORS.gold);
  else text(ctx, 'No wins yet — the Court awaits.', VIEW_WIDTH / 2, 590, '15px sans-serif', COLORS.muted);
  text(ctx, 'EMBER COURT · an original card game', VIEW_WIDTH / 2, 680, '13px sans-serif', COLORS.muted);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = 1;
  canvas.width = VIEW_WIDTH * dpr;
  canvas.height = VIEW_HEIGHT * dpr;
  ctx.scale(dpr, dpr);

  function draw(game, screen, ui, best) {
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (screen === SCREEN_TITLE) {
      drawTitleScreen(ctx, best);
      return;
    }
    drawTable(ctx);
    // Opponent: hand backs, hero, board.
    drawOpponentHand(ctx, game);
    const aiTargetable = !!ui.selectedAttacker && ui.selectedAttacker.side === 0
      && ui.legalTargets.some((t) => t.hero);
    drawHero(ctx, game.players[1], 1, aiTargetable);
    drawBoardRow(ctx, game, 1, ui);
    // Centre: turn banner + one line. A selection replaces the log line
    // with its hint, so the hint never collides with the raised card.
    const banner = game.screen === 'play'
      ? (game.active === 0 ? 'YOUR TURN' : "ORACLE'S TURN")
      : '';
    if (banner) {
      text(ctx, banner, VIEW_WIDTH / 2, 335, 'bold 20px sans-serif', game.active === 0 ? COLORS.gold : '#c9a0d6');
    }
    let centreLine = game.log;
    if (game.screen === 'play' && game.active === 0) {
      if (ui.selectedHand !== null && ui.selectedHand !== undefined) {
        const card = game.players[0].hand[ui.selectedHand];
        if (card) {
          centreLine = CARDS[card.id].kind === 'spell'
            ? 'Spell selected: click again to cast.'
            : 'Creature selected: click the board to summon.';
        }
      } else if (ui.selectedAttacker) {
        centreLine = 'Attacker selected: click an enemy minion or hero.';
      }
    }
    text(ctx, centreLine, VIEW_WIDTH / 2, 358, '14px sans-serif', COLORS.cream);
    drawButton(ctx, endTurnRect(), 'End Turn', game.screen === 'play' && game.active === 0 && !ui.aiBusy);
    // Player board, hero, hand.
    drawBoardRow(ctx, game, 0, ui);
    const youTargetable = !!ui.selectedAttacker && ui.selectedAttacker.side === 1
      && ui.legalTargets.some((t) => t.hero);
    drawHero(ctx, game.players[0], 0, youTargetable);
    drawHand(ctx, game, ui);
    if (screen === SCREEN_WIN) drawEndScreen(ctx, game, true);
    if (screen === SCREEN_LOSS) drawEndScreen(ctx, game, false);
  }

  return { draw };
}
