// Pictures of a fact. They are help, not the default: the play screen only
// shows one when the child asks for it or has missed twice.
//
//   up to 20:  ten-frames (two rows of five).
//              In a sum the first number is one solid block with its numeral on
//              it, and only the second number is drawn as single counters. So the
//              total cannot be found by counting everything: the child has to
//              start from the first number and count on, or see how the
//              counters fill the ten. Things taken away are red dashed outlines; the unknown
//              part is grey dashed outlines.
//   above 20:  base-ten blocks (rods of ten and single ones).

import { t } from '../../core/i18n.js';
import { h } from '../../core/dom.js';

const many = (kind, count) => Array(Math.max(0, count)).fill(kind);

function cellsFor(d) {
  if (d.op === '+') {
    if (d.blank === 'b') return [...many('block', d.a), ...many('ghost', d.b)];
    if (d.blank === 'a') return [...many('ghost', d.a), ...many('B', d.b)];
    return [...many('block', d.a), ...many('B', d.b)];
  }
  // a − b = c: c counters stay, b are taken away
  if (d.blank === 'b') return [...many('A', d.c), ...many('ghost', d.b)];
  return [...many('A', d.c), ...many('gone', d.b)];
}

// For a crossing with a known starting point, split the change at ten.
// A missing operand is a different task. Do not give away its value.
export function bridgeSteps(d) {
  if (d.blank !== 'r' || Math.max(d.a, d.b, d.c) > 20) return null;
  if (d.op === '+' && d.a < 10 && d.b < 10 && d.c > 10) return [10 - d.a, d.c - 10];
  if (d.op === '-' && d.a > 10 && d.b < 10 && d.c < 10) return [10 - d.a, d.c - 10];
  return null;
}

function bridge(d, steps) {
  const jump = n => h('span', { class: 'bridge-jump' },
    h('span', null, n < 0 ? '−' : '+', String(Math.abs(n))),
    h('span', { class: 'bridge-arrow', 'aria-hidden': 'true' }));
  return h('div', { class: 'bridge' },
    h('span', { class: 'bridge-start' }, String(d.a)),
    jump(steps[0]),
    h('span', { class: 'bridge-ten' }, '10'),
    jump(steps[1]),
    h('span', { class: 'bridge-end' }, h('span', { class: 'bridge-blank' }, '?'),
      h('span', { class: 'bridge-result' }, String(d.c))));
}

function tenFrames(d) {
  const cells = cellsFor(d);
  const frames = cells.length > 10 ? 2 : 1;
  const wrap = h('div', { class: 'tenframes' });
  for (let f = 0; f < frames; f++) {
    const part = cells.slice(f * 10, f * 10 + 10);
    const frame = h('div', { class: 'tf' });
    for (let i = 0; i < 10; i++) {
      const kind = part[i];
      frame.append(kind === 'block'
        ? h('div', { class: 'cell block' })
        : h('div', { class: 'cell' }, kind && h('span', { class: `dot ${kind}` })));
    }
    // The numeral sits on the block: "10" on a full frame, "2" on the two cells beside it.
    const blocks = part.filter((kind) => kind === 'block').length;
    if (blocks) {
      frame.append(h('span', {
        class: 'block-label',
        style: { width: `${Math.min(blocks, 5) * 20}%`, height: blocks === 10 ? '100%' : '50%' },
      }, String(blocks)));
    }
    wrap.append(frame);
  }
  const steps = bridgeSteps(d);
  return steps ? h('div', { class: 'bridge-hint' }, wrap, bridge(d, steps)) : wrap;
}

function numberBlocks(n, kind, goneTens = 0, goneOnes = 0) {
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  const group = h('div', { class: `bgroup ${kind}` });
  for (let i = 0; i < tens; i++) {
    // a rod is ten units stuck together, the same size as the loose ones
    group.append(h('span', { class: `rod${i >= tens - goneTens ? ' gone' : ''}` },
      Array.from({ length: 10 }, () => h('span', { class: 'unit' }))));
  }
  if (ones) {
    const units = h('div', { class: 'units' });
    for (let i = 0; i < ones; i++) units.append(h('span', { class: `unit${i >= ones - goneOnes ? ' gone' : ''}` }));
    group.append(units);
  }
  return group;
}

function blocks(d) {
  const wrap = h('div', { class: 'blocks' });
  if (d.op === '+') {
    wrap.append(numberBlocks(d.a, 'A'), h('span', { class: 'bsign' }, '+'), numberBlocks(d.b, 'B'));
  } else {
    const goneTens = Math.min(Math.floor(d.b / 10), Math.floor(d.a / 10));
    const goneOnes = Math.min(d.b % 10, d.a % 10);
    wrap.append(numberBlocks(d.a, 'A', goneTens, goneOnes));
  }
  return wrap;
}

export function renderVisual(d) {
  if (d.op === '*' || d.op === '/') {
    const divide = d.op === '/';
    const groups = divide ? d.b : d.a, size = divide ? d.c : d.b;
    return h('div', { class: 'equal-groups' }, h('strong',null,t(divide?'shareHint':'groupsHint')),Array.from({length:groups}, (_,i) =>
      h('span', { class: 'basket' + (divide && i===0 ? ' count-this' : ''),
        style:{gridTemplateColumns:'repeat('+Math.min(2,size)+',1fr)'} },
        Array.from({length:size}, () => h('i')))));
  }
  return Math.max(d.a, d.b, d.c) > 20 ? blocks(d) : tenFrames(d);
}
