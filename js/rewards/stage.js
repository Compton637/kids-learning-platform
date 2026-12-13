// A 480 x 300 picture book. Only authored artwork goes into the SVG strings.
// Keep the artwork in place and touch only moving attributes on each frame.
export const { sin, cos, PI } = Math;
export const tau = 2 * PI;
export const clamp = x => Math.max(0, Math.min(1, x));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (t, a = 0, b = 1) => {
  const x = span(t, a, b);
  return x * x * (3 - 2 * x);
};
export const jump = x => 4 * x * (1 - x);
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
export const at = (x, y, s = 1, r = 0, sy = s) =>
  `translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})`;
export const turn = (a, x = 0, y = 0) => `rotate(${a} ${x} ${y})`;
export const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
export const path = (d, fill, stroke = 'none', w = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const line = (d, stroke, w = 3) => path(d, 'none', stroke, w);
export const oval = (x, y, rx, ry, fill, stroke = 'none', w = 3) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
export const dot = (x, y, r, color) => oval(x, y, r, r, color);
export const ink = '#523471';
export const star = (x, y, s = 1, fill = '#ffdb58') => group(at(x, y, s),
  path('M-4 -9 Q0 -20 4 -9 L6 -5 L12 -4 Q18 -3 13 3 L9 7 L10 13 Q11 19 4 16 L0 14 L-6 17 Q-12 19 -10 12 L-9 7 L-14 2 Q-19 -4 -11 -4 L-6 -5Z', fill, '#ef9145', 1.7)
  + line('M-5 -2 L-2 -3 L0 -8', '#fffac8', 2.6));
export const glint = (x, y, s, color = '#fff') => group(at(x, y, s),
  path('M0 -16 Q2 -2 12 0 Q2 1 0 16 Q-2 2 -12 0 Q-2 -2 0 -16', color));

let serial = 0;
export function stage() {
  const prefix = 'tale' + serial++ + '-';
  const tracks = [];
  let defs = '';
  function gradient(colors, horizontal = false) {
    const id = prefix + 'paint' + defs.length;
    defs += `<linearGradient id="${id}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">`
      + colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')
      + '</linearGradient>';
    return 'url(#' + id + ')';
  }
  function track(fn) {
    const index = tracks.push(fn) - 1;
    return 'data-track="' + index + '"';
  }
  const move = (fn, art) => `<g ${track(t => ({ transform: fn(t) }))}>${art}</g>`;
  const fade = (fn, art) => `<g ${track(t => ({ opacity: clamp(fn(t)) }))}>${art}</g>`;
  function compose(art, box = '0 0 480 300') {
    if (box === '0 0 480 300') {
      defs += `<clipPath id="${prefix}frame"><rect width="480" height="300" rx="20"/></clipPath>`;
      art = `<g clip-path="url(#${prefix}frame)">${art}</g>`;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="${box}" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${art}</svg>`;
    // A still uses exactly the same poses as the player, including reduced motion.
    function still(t) {
      return svg.replace(/data-track="(\d+)"/g, (_, i) =>
        Object.entries(tracks[i](t)).map(([key, val]) => key + '="' + val + '"').join(' '));
    }
    function play(host, ms, end, onFrame) {
      host.innerHTML = svg;
      const nodes = [...host.querySelectorAll('[data-track]')].map(el => [el, tracks[el.dataset.track]]);
      let frame, start;
      function draw(now) {
        start ??= now;
        const t = clamp((now - start) / ms);
        for (const [el, fn] of nodes) {
          for (const [key, val] of Object.entries(fn(t))) el.setAttribute(key, val);
        }
        onFrame?.(t);
        if (t < 1) frame = requestAnimationFrame(draw);
        else end?.();
      }
      draw(performance.now());
      return () => cancelAnimationFrame(frame);
    }
    return { still, play };
  }
  return { gradient, move, fade, track, compose };
}
