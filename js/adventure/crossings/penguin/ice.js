// Local coordinates are relative to the penguin's departure ledge.
// Let the sea follow the mean height of the ledges, even on uphill routes.
import { at, group, path, line, oval, dot, repeat, span, jump, sin } from '../../../rewards/stage.js';

export const surface = c => 32 + c.dy * .5;
export const when = (c, beat, f = 0) => {
  const [a,b] = c.timeline[beat];
  return a + f * (b-a);
};

// The light shelf at the surface hides the submerged part of swimmers.
export function sea(c, swimmer = '') {
  const water = c.s.gradient(['#64d6ed','#1b8abf','#214288','#152260']);
  const lip = c.s.gradient(['#aafcff','#41b4d7ba','#0345898c']);
  const y = surface(c);
  const channel = 'M8 1 Q75 -9 145 0 T294 1 L290 27 278 56 270 42 264 86 256 59 241 100 204 117 137 138 67 114 54 68 39 91 35 62 25 73 18 42Z';
  const basin = c.uid('basin');
  const inside = '<defs><clipPath id="'+basin+'"><rect x="7" y="-120" width="288" height="'+(130+y)+'"/></clipPath></defs>';
  const berg = path('M7 1L62 -4 L28 20 24 46 12 27 M64 -3L90 0 64 6 50 25Z M293 1L256 2 273 18 281 29Z','#d4f4ff99');
  return group(at(0,y),path(channel,water) +
      line('M8 1 Q75 -9 145 0 T294 1','#cefdfb',3)) +
    inside+'<g clip-path="url(#'+basin+')">'+swimmer+'</g>' +
    group(at(0,y), path(channel,lip) + berg +
      line('M55 8 q30 4 54 -1 m19 3 q18 -3 44 0 m21 -5 q21 5 38 1 M161 20 h23 M85 28 h35','#affdff9c',2) +
      line('M104 1 q20 -1 33 0 m49 3 q16 1 36 -1','#f4ffff',3));
}

export function bubbles(c, x, t0, duration) {
  return repeat(7,i=>{
    const f=t=>span(t,t0+i*.013,t0+i*.013+duration);
    return c.s.fade(t=>jump(f(t)),c.s.move(t=>at(x+22*sin(13*i+f(t)*2),surface(c)+24-41*f(t)),
      dot(0,0,2+i%4,'#86eaff74')+oval(0,0,2+i%4,2+i%4,'none','#ebffff',1.2)+dot(-.7,-1,1,'white')));
  });
}

export function ripple(c,x,y,start,duration,size=1) {
  const f=t=>span(t,start,start+duration);
  return c.s.fade(t=>jump(f(t)),c.s.move(t=>at(x,y,size*(.14+f(t))),
    oval(0,0,47,9,'none','#82e9fc',3)+oval(0,0,35,6,'none','#f8ffff',1.8)));
}

export function seal(c) {
  const coat = c.s.gradient(['#fff9e4','#95adaf','#596e8c']);
  return path('M-29 13 C-35 -1 -26 -29 -5 -29 Q15 -29 18 -15 C28 -14 27 1 17 4 Q10 9 10 16Z',coat,'#284568',1.4) +
    path('M-8 12 Q-12 -14 13 -15 Q28 -16 19 -2 Q7 5 4 13Z','#fff2d6') +
    oval(0,-16,3.8,4.4,'#101d45')+dot(1,-17.5,1.3,'white')+
    oval(20,-12,4.1,3,'#211934')+line('M20 -10 q-3 9 -10 3','#3d2749',1.4)+
    line('M9 -10 L-3 -10 M9 -8 L-3 -5 M9 -6 L-1 -1','#5c5b7f',1)+
    oval(-9,-10,5,2.4,'#ed829388')+dot(-21,-6,2.7,'#617894')+dot(-16,1,1.8,'#617894');
}

export function flake(x,y,k=1) {
  const arm='M0 0 V-12 M-3 -9 L0 -6 L3 -9';
  return group(at(x,y,k),repeat(6,i=>group('rotate('+60*i+')',line(arm,'#edffff',1.9))));
}
