import { at, group, path, dot, repeat, span } from '../../rewards/stage.js';

// Give each row its own colour and a wider joint at each end. The
// stepping positions, contact times and number of notes stay the same.
export function band({quantity,groupSize},i) {
  const grouped=quantity && groupSize;
  return {
    amber:grouped && Math.floor(i/groupSize)%2===1,
    left:grouped && i>0 && i%groupSize===0 ? 2 : 0,
    right:grouped && i+1<quantity && (i+1)%groupSize===0 ? 2 : 0,
  };
}

// Once the deck is complete, the lights beneath it repeat the same
// groups as an array. Keep every light clear of the guide's feet.
export function arrayLights(c,top) {
  const {s,b,dy,groupSize,quantity}=c;
  if(!groupSize || !quantity) return '';
  const rows=quantity/groupSize;
  const w=groupSize*12+7,h=rows*11+6;
  const mount=top>=20?group(at(w/2,0),path('M-3 -7H3V1H-3Z','#bad8ee','#182541',1.4)):'';
  const frame=path('M6 0h'+(w-12)+'q6 0 6 6v'+(h-12)+'q0 6 -6 6h-'+(w-12)+
    'q-6 0 -6 -6v-'+(h-12)+'q0 -6 6 -6Z','#182541','#dfebff',1.6);
  const lights=repeat(rows,row=>{
    const color=row%2?'#ffcd56':'#83f5ff';
    const start=row*.085;
    return s.fade(t=>span(b('cross',t),start,start+.08),
      '<g data-row="'+row+'">'+repeat(groupSize,i=>dot(9.5+12*i,8.5+11*row,4.1,color))+'</g>');
  });
  return s.fade(t=>span(b('cross',t),0,.08),group(at(151-w/2,dy/2+top),mount+frame+lights));
}
