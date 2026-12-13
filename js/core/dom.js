// Tiny DOM helpers. The whole app is plain DOM, no framework.

import { rand, pick } from './random.js';

/**
 * Create an element.
 *   h('button', { class: 'btn', onclick: fn }, 'Play')
 * Props: `class`, `style` (object), `dataset` (object), `on*` listeners,
 * anything else is set as a property when the element has it, else as an attribute.
 */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'style' && typeof value === 'object') {
      for (const [prop, v] of Object.entries(value)) {
        if (prop.startsWith('--')) el.style.setProperty(prop, v);
        else el.style[prop] = v;
      }
    } else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2), value);
    else if (key in el) el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const child of children) {
    if (child == null || child === false) continue;
    if (Array.isArray(child)) append(el, child);
    else el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A burst of emoji flying out from a point (viewport coordinates). */
export function burst(x, y, emojis, count = 10) {
  const layer = document.getElementById('fx');
  if (!layer || reducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + rand(-0.3, 0.3);
    const dist = rand(60, 150);
    const p = h('span', {
      class: 'particle',
      style: {
        left: `${x}px`,
        top: `${y}px`,
        '--dx': `${Math.cos(angle) * dist}px`,
        '--dy': `${Math.sin(angle) * dist}px`,
        '--rot': `${rand(-200, 200)}deg`,
        fontSize: `${rand(1, 1.9)}rem`,
      },
    }, pick(emojis));
    p.addEventListener('animationend', () => p.remove());
    layer.append(p);
  }
}

/** Burst from the middle of an element. */
export function burstFrom(el, emojis, count) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, emojis, count);
}

/** Emoji confetti falling down the whole screen. */
export function confetti(emojis, count = 36) {
  const layer = document.getElementById('fx');
  if (!layer || reducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const p = h('span', {
      class: 'confetti',
      style: {
        left: `${rand(0, 100)}%`,
        '--dx': `${rand(-80, 80)}px`,
        '--rot': `${rand(-360, 360)}deg`,
        '--t': `${rand(1.8, 3.6)}s`,
        animationDelay: `${rand(0, 0.9)}s`,
        fontSize: `${rand(1.2, 2.4)}rem`,
      },
    }, pick(emojis));
    p.addEventListener('animationend', () => p.remove());
    layer.append(p);
  }
}

export function clearFx() {
  const layer = document.getElementById('fx');
  if (layer) layer.replaceChildren();
}
