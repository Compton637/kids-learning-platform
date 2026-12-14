import { sprite } from '../../adventure/paint.js';
import { shuffle, pick } from '../../core/random.js';
import { h } from '../../core/dom.js';
import { tl } from '../../core/i18n.js';
import { stage, repeat } from '../../rewards/stage.js';

const label=(a,b)=>a+' × '+b;

// A wrong choice changes exactly one feature. Never offer a reversed pair
// or a second expression with the same product.
export function matchQuestion(d,key) {
  const {a,b}=d, answer=label(a,b);
  const other=n=>n===1 ? 2 : n===4 ? 3 : n+pick([-1,1]);
  return { key, answer, data:d, input:'choice', match:true, tokens:[],
    choices:shuffle([answer,label(other(a),b),label(a,other(b))]) };
}

export function nestArt(n) {
  const s=stage();
  // The number of eggs is always generated from the question. Leave a
  // dark gap between adjacent shells, including the four-egg case.
  const bowl=sprite('nest',0,0,140)+repeat(n,i=>
    sprite('egg',63+(i-(n-1)/2)*25-10,23,21));
  return s.compose(n<0 ? sprite('egg',39,4,62) : bowl,'0 0 140 94').still(0);
}

const pictogram=n=>h('span',{class:'nest-art',innerHTML:nestArt(n),'aria-hidden':'true'});
export function nestPrompt(d,example=false) {
  const factor=(n,count,title)=>h('span',{class:'factor'},pictogram(n),h('strong',{},title),h('b',{},String(count)));
  const description=tl({
    fi:d.a+' pesää, jokaisessa '+(d.b===1 ? 'yksi muna' : d.b+' munaa'),
    en:d.a+' nests with '+d.b+(d.b===1 ? ' egg each' : ' eggs each'),
  });
  return h('div',{class:'nest-question'},
    h('strong',{},example ? description
      : tl({fi:'Mikä kertolasku sopii kuvaan?',en:'Which multiplication matches?'})),
    h('div',{class:'nest-row',role:'img','aria-label':description,'aria-hidden':example ? 'true' : null},
      Array.from({length:d.a},()=>pictogram(d.b))),
    h('div',{class:'nest-key'},
      factor(0,d.a,tl({fi:'Pesät',en:'Nests'})), h('span',{},'×'),
      factor(-1,d.b,tl({fi:'Munia pesässä',en:'Eggs per nest'}))));
}
