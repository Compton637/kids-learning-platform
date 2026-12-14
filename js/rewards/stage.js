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
    function mount(host) {
      host.innerHTML = svg;
      const nodes = [...host.querySelectorAll('[data-track]')].map(el => [el, tracks[el.dataset.track], {}]);
      return t => {
        for (const [el, fn, last] of nodes) {
          const values = fn(t);
          for (const key in values) {
            if (values[key] === last[key]) continue;
            el.setAttribute(key, values[key]);
            last[key] = values[key];
          }
        }
      };
    }
    function play(host, ms, end, onFrame) {
      const render = mount(host);
      let frame, start;
      function draw(now) {
        start ??= now;
        const t = clamp((now - start) / ms);
        render(t);
        onFrame?.(t,now);
        if (t < 1) frame = requestAnimationFrame(draw);
        else end?.();
      }
      draw(performance.now());
      return () => cancelAnimationFrame(frame);
    }
    return { still, play, mount };
  }
  return { gradient, move, fade, track, compose, prefix };
}
// A key's easing applies on the way into that key. Time outside the track
// stays at the closest endpoint, so clips can also be evaluated backwards.
export const outCubic=x=>1-(1-x)**3;
export const inCubic=x=>x**3;
export const outBack=(x,s=1.70158)=>x===0||x===1?x:1+(s+1)*(x-1)**3+s*(x-1)**2;
export const inBack=(x,s=1.70158)=>(s+1)*x**3-s*x**2;
export const outElastic=x=>x===0||x===1 ? x : 2**(-10*x)*sin((10*x-.75)*tau/3)+1;
export const settle=(x,k=6,w=12)=>1-Math.exp(-k*x)*cos(w*x);
export function outBounce(x) {
  const d=2.75, n=7.5625;
  if(x<1/d) return n*x*x;
  if(x<2/d) return n*(x-1.5/d)**2+.75;
  if(x<2.5/d) return n*(x-2.25/d)**2+.9375;
  return n*(x-2.625/d)**2+.984375;
}

export const keys=frames=>t=>{
  if(t<=frames[0][0]) return frames[0][1];
  for(let i=1;i<frames.length;i++) {
    const [end,value,curve]=frames[i];
    if(t>end) continue;
    const [start,from]=frames[i-1];
    const x=span(t,start,end);
    return from+(value-from)*(curve?curve(x):x);
  }
  return frames.at(-1)[1];
};

// Beats are authored in milliseconds. Physics and stateless SVG tracks use
// fractional time. Audio, impact light and shake use the unwarped clock.
export function beats(lengths) {
  const total=Object.values(lengths).reduce((sum,n)=>sum+n,0);
  const windows={total};
  let elapsed=0;
  for(const [name,n] of Object.entries(lengths)) {
    windows[name]=[elapsed/total,(elapsed+=n)/total];
  }
  windows.progress=(name,t)=>span(t,...windows[name]);
  windows.warp=t=>windows.hit && t>=windows.hit[0] && t<windows.hit[1] ? windows.hit[0] : t;
  return windows;
}
