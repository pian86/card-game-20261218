// Ember Court: the card set. Original names, art and text; nothing borrowed.
// kind: 'creature' (stays on the board, has Attack/Health) or 'spell' (one
// immediate effect, then gone). keywords: taunt (must be attacked first),
// charge (may attack the turn it is played).
export const CARDS = {
  'ember-imp': {
    id: 'ember-imp', name: 'Ember Imp', kind: 'creature', element: 'Fire',
    cost: 1, attack: 2, health: 1, art: 'imp',
    text: 'A spark with teeth.',
  },
  'cinder-pup': {
    id: 'cinder-pup', name: 'Cinder Pup', kind: 'creature', element: 'Fire',
    cost: 1, attack: 1, health: 3, art: 'pup',
    text: 'It fetches embers.',
  },
  'frost-wisp': {
    id: 'frost-wisp', name: 'Frost Wisp', kind: 'creature', element: 'Frost',
    cost: 2, attack: 2, health: 3, art: 'wisp',
    text: 'Cold that hums.',
  },
  'thorn-sprout': {
    id: 'thorn-sprout', name: 'Thorn Sprout', kind: 'creature', element: 'Leaf',
    cost: 2, attack: 1, health: 4, art: 'sprout', keywords: ['taunt'],
    text: 'Taunt. It does not move.',
  },
  'gale-falcon': {
    id: 'gale-falcon', name: 'Gale Falcon', kind: 'creature', element: 'Wind',
    cost: 3, attack: 4, health: 2, art: 'falcon', keywords: ['charge'],
    text: 'Charge. It strikes at once.',
  },
  'stone-golem': {
    id: 'stone-golem', name: 'Stone Golem', kind: 'creature', element: 'Stone',
    cost: 3, attack: 3, health: 5, art: 'golem', keywords: ['taunt'],
    text: 'Taunt. A wall that walks.',
  },
  'tide-serpent': {
    id: 'tide-serpent', name: 'Tide Serpent', kind: 'creature', element: 'Frost',
    cost: 4, attack: 4, health: 5, art: 'serpent',
    text: 'It remembers the flood.',
  },
  'blaze-phoenix': {
    id: 'blaze-phoenix', name: 'Blaze Phoenix', kind: 'creature', element: 'Fire',
    cost: 5, attack: 5, health: 4, art: 'phoenix',
    text: 'It burns, then returns.',
  },
  'iron-colossus': {
    id: 'iron-colossus', name: 'Iron Colossus', kind: 'creature', element: 'Stone',
    cost: 6, attack: 6, health: 7, art: 'colossus', keywords: ['taunt'],
    text: 'Taunt. The ground obeys it.',
  },
  'storm-dragon': {
    id: 'storm-dragon', name: 'Storm Dragon', kind: 'creature', element: 'Spark',
    cost: 7, attack: 7, health: 7, art: 'dragon',
    text: 'Thunder wears a crown.',
  },
  'fireball': {
    id: 'fireball', name: 'Fireball', kind: 'spell', element: 'Fire',
    cost: 3, art: 'fireball',
    text: 'Deal 4 damage to the enemy hero.',
  },
  'mend': {
    id: 'mend', name: 'Mend', kind: 'spell', element: 'Leaf',
    cost: 2, art: 'mend',
    text: 'Restore 6 Health to your hero.',
  },
  'insight': {
    id: 'insight', name: 'Insight', kind: 'spell', element: 'Spark',
    cost: 2, art: 'insight',
    text: 'Draw 2 cards.',
  },
  'quake': {
    id: 'quake', name: 'Quake', kind: 'spell', element: 'Stone',
    cost: 4, art: 'quake',
    text: 'Deal 2 damage to all enemy minions.',
  },
};

// The 20-card deck each hero plays: two copies of the early creatures, one
// of each late creature and spell.
export const DECK_LIST = [
  'ember-imp', 'ember-imp',
  'cinder-pup', 'cinder-pup',
  'frost-wisp', 'frost-wisp',
  'thorn-sprout', 'thorn-sprout',
  'gale-falcon', 'gale-falcon',
  'stone-golem', 'stone-golem',
  'tide-serpent', 'tide-serpent',
  'blaze-phoenix',
  'iron-colossus',
  'storm-dragon',
  'fireball',
  'mend',
  'insight',
  'quake',
];

export function cardDef(id) {
  return CARDS[id];
}
