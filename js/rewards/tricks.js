import { at, group, ink, path, oval, line, dot, star, glint, repeat, tau, sin, cos, jump, ease, span, stage } from './stage.js';
import { themedFilm } from './performances.js';
import { pony } from './unicorn.js';
import { rainbow, cloud, balloon, bubble, heart, butterfly, flower, colors, cake, sky, sparkles } from './art.js';
import { adventure } from './tales.js';
import { tales } from './catalog.js';

// Each action sets the pony's path and joint angles. Props can pass in front
// of or behind her. t is a fraction of the action, independent of frame rate.
export function film(item, growth = {}, theme = 'unicorn') {
  if (theme === 'princess' || theme === 'robot') return themedFilm(item.id, growth, theme);
  if (tales.includes(item)) return adventure(item.id, growth);
  const scene = stage();
  const { move, fade, track, compose } = scene;
  const id = item.id;
  const kind = ['disco','catch','juggle'].includes(id) ? 'night'
    : ['garden','rope','board','butterfly'].includes(id) ? 'garden'
    : ['nap','spell','flight'].includes(id) ? 'dream' : 'peach';
  const background = sky(scene, kind);
  const pose = { ...growth };
  const arc = t => jump(span(t,.07,.9));
  const sway = t => sin(tau*t);
  let x = () => 230, y = () => 253, size = 1, angle = () => 0;
  let front = '', back = '', shadow = true;

  switch (id) {
    case 'leap':
      x = t => 130 + 202 * ease(t);
      y = t => 253 - 36*arc(t);
      pose.lift = arc;
      angle = t => -10*sway(t);
      back = move(t => at(240,259,.95*ease(t,0,.4)),rainbow);
      break;
    case 'bow':
      pose.nod = t => 33*arc(t);
      pose.happy = t => arc(t) > .6;
      angle = t => 8*arc(t);
      back = [-1,1].map(side => move(t => at(235+side*156,190-90*arc(t),1.6*arc(t),side*20),star(0,0))).join('');
      break;
    case 'wave':
      pose.wave = t => (69+22*sin(tau*3*t))*arc(t);
      angle = t => -12*arc(t);
      front = move(t => at(368,164-42*t,1.3*arc(t),12*sway(t)), heart);
      break;
    case 'butterfly':
      x = () => 201;
      pose.nod = t => -6*ease(t,0,.4);
      pose.happy = t => t>.61 && t<.84;
      front = move(t => at(450-148*ease(t,0,.62)+66*ease(t,.78,1),
        48+81*ease(t,0,.65)+12*sin(2*t*tau)-95*ease(t,.75,1),1.2,12*sway(t)),butterfly(scene));
      break;
    case 'bubbles':
    case 'love': {
      x = () => 172;
      pose.nod = t => -10*arc(t);
      const kisses = id === 'love';
      pose.happy = t => kisses && arc(t)>.72;
      front = repeat(6,i => move(t => {
        const f = span(t,.09*i,.54+.09*i);
        return at(254+f*(95+i*19),158-f*(126-i*23),(.75+i%3*.25)*jump(f),18*sin(tau*f+i));
      },kisses ? heart : bubble));
      break;
    }
    case 'garden':
      size = .82;
      x = t => 102 + 271*t;
      y = t => 246 - 35*jump(t*2%1);
      pose.stride = t => 30*sin(t*tau*2);
      back = repeat(8,i => move(t => at(41+i*44,246+i%3*9,1.3*ease(t,i*.12,i*.12+.19),7*sway(t)),
        line('M0 0 V-42','#219b80',5)+oval(-8,-14,9,5,'#3ec47a')+group(at(0,-42),flower(colors[i%6]))));
      break;
    case 'sneeze':
      x = () => 190;
      pose.nod = t => -18*ease(t,0,.4)+36*ease(t,.4,.52)-18*ease(t,.6,.92);
      pose.happy = t => t>.36 && t<.66;
      front = repeat(14,i => move(t => {
        const f = span(t,.46,1);
        return at(285+f*(130+i%4*29),188+f*(i*16-148),jump(f),360*f);
      }, i%2 ? star(0,0,.7) : glint(0,0,1.1)));
      break;
    case 'spin':
      pose.wave = t => 65*arc(t);
      angle = t => -14*arc(t);
      y = t => 249-14*arc(t);
      // A ribbon curls around the dancer, passing behind her on the return.
      for (let i=0; i<10; i++) {
        const a = t => (t*1.7-i*.028)*tau;
        const ribbon = move(t => at(232+154*cos(a(t)),179+52*sin(a(t))-65*arc(t),1-i*.055, i*12),
          i ? dot(0,0,13,colors[i%6]) : star(0,0,1.3));
        back += fade(t => sin(a(t))<0 ? 1:0, ribbon);
        front += fade(t => sin(a(t))>=0 ? 1:0, ribbon);
      }
      break;
    case 'balloon':
      x = t => 230+13*sway(t);
      y = t => 275-49*arc(t);
      size = .77;
      pose.lift = t => .65*arc(t);
      back = move(t => at(x(t)-23,y(t)-61), repeat(3,i => group(at(0,0,1,(i-1)*21),
        line('M0 0 L-26 -97',ink,2)+group(at(-26,-122,1.15),balloon(colors[i*2])))));
      break;
    case 'disco':
      angle = t => 13*sin(tau*2*t);
      pose.wave = t => 35+33*sin(tau*t*2);
      pose.happy = () => true;
      back = repeat(6,i => move(t => at(37+80*i,285,1,0,1+.8*sin(i+tau*2*t)),path('M-29 0V-36H29V0Z',colors[i])));
      front = repeat(4,i => move(t => at(52+i%2*354,154+i%3*40-89*t,1,14*sway(t)),
        path('M0 0V-28L23 -34V-9H19V-24L4 -20V0Z',colors[i])+dot(-3,0,7,colors[i])+dot(16,-9,7,colors[i])));
      break;
    case 'nap':
      shadow = false;
      pose.happy = () => true;
      pose.nod = t => 15+4*sway(t);
      size = .81;
      y = t => 238-18*sway(t);
      front = move(t => at(234,y(t)+8,2.4,0,1.05),cloud)
        + repeat(3,i => move(t => at(331+i*31,128-68*t-i*22,.7+.3*i,-10),
          line('M-8 -9H8L-8 9H8',ink,4)));
      break;
    case 'spell':
      x = () => 180;
      pose.wave = t => 48*arc(t);
      front = move(t => at(216+28*arc(t),235-15*arc(t),1,60-33*arc(t)),
        line('M0 10 V-112',ink,9)+line('M0 10 V-112','#ffc073',4)+star(0,-112,1.25))
        + repeat(5,i => move(t => at(376+50*sin(i*1.25+t*4),100+55*cos(i*1.25+t*4),ease(t,.22,.52),120*t),
          i%2 ? star(0,0) : flower('#ff83bd')));
      break;
    case 'board':
      size = .87;
      x = t => 105+270*t;
      y = t => 240-49*arc(t);
      angle = t => -16*sway(t);
      front = move(t => at(x(t),y(t)+3,1,angle(t)),
        line('M-85 -10 Q-82 1 -66 1 H66 Q82 1 85 -11',ink,13)
        + line('M-85 -10 Q-82 1 -66 1 H66 Q82 1 85 -11','#45e0e2',7)
        + [-56,56].map(i => dot(i,15,12,ink)+dot(i,15,6,'#ed87db')).join(''));
      break;
    case 'catch':
      x = () => 196;
      y = t => 255-30*jump(span(t,.31,.81));
      pose.lift = t => jump(span(t,.31,.81));
      pose.happy = t => t>.61;
      front = move(t => {
        const f = ease(t,0,.54);
        return at(461-182*f,8+(y(t)-194)*f,1.3,360*f);
      }, star(0,0)+glint(-5,-5,.56));
      break;
    case 'rope': {
      const hop = t => jump((t*3)%1);
      size = .83;
      y = t => 244-43*hop(t);
      pose.lift = t => hop(t)*.5;
      pose.beat = t => 3*t;
      const rope = `<path ${track(t => ({ d: 'M124 159 Q240 '+ (159-220*cos(3*tau*t)) +' 356 159' }))} fill="none" stroke="#ad3687" stroke-width="7"/>`;
      back = fade(t => sin(tau*3*t)<0 ? 1:0,rope);
      front = fade(t => sin(tau*3*t)>=0 ? 1:0,rope) + [124,356].map(i => move(t => at(i,159,.94+.14*sin(3*tau*t)),
        dot(0,0,20,'#fff6b589')+star(0,0,.81)+glint(-13,-12,.52))).join('');
      x = () => 240;
      break;
    }
    case 'flip': {
      const bounce = t => jump(span(t,.16,.83));
      size = .73;
      y = t => 222-31*bounce(t)+14*sin(4*tau*t)*(1-bounce(t));
      angle = t => -360*ease(t,.19,.8);
      pose.lift = bounce;
      shadow = false;
      back = line('M142 226V265 M327 226V265',ink,10)+oval(235,228,124,23,'#54478a','#fb639b',10);
      break;
    }
    case 'cake':
      size = .76;
      y = t => 403-242*ease(t,.27,.54)+40*ease(t,.53,.74);
      pose.wave = t => 53+25*sin(t*4*tau);
      front = move(t => at(230,260,1.23,t<.29 ? 3*sin(t*tau*6):0),cake);
      back = repeat(10,i => move(t => {
        const f = span(t,.27,1);
        return at(230+(i-4.5)*50*f,193-(110+i%3*35)*jump(f)+47*f,jump(f),270*f);
      },star(0,0)));
      break;
    case 'flight':
      shadow = false;
      size = .8;
      x = t => 122+230*ease(t);
      y = t => 220+33*sin(t*2*tau);
      angle = t => 8*cos(t*2*tau);
      pose.lift = () => .65;
      front = move(t => at(x(t),y(t)+7,1.85,0,.81),cloud);
      back = repeat(4,i => move(t => at(525-640*((t+i/4)%1),55+i*57,.67),cloud));
      break;
    case 'juggle':
      pose.wave = t => 51+30*sin(t*tau*4);
      size = .72;
      pose.nod = t => -15+7*sin(t*4*tau);
      front = repeat(3,i => move(t => {
        const f = (t*2+i/3)%1;
        return at(101+278*f,191-168*jump(f),1.18,360*f);
      },star(0,0,1,colors[i])));
      break;
    default: throw new Error('Missing trick: ' + id);
  }

  const ground = shadow ? move(t => at(x(t),254,size*(1-.35*arc(t))),oval(0,0,86,11,'#56357836')) : '';
  const actor = move(t => {
    return at(x(t),y(t)-88*size,size,angle(t))+' translate(0 88)';
  },pony(scene,pose));
  return compose(background+ground+back+actor+front+sparkles(scene,7));
}
