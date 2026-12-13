import { shuffle, pick } from '../../core/random.js';
import { h } from '../../core/dom.js';
import { tl } from '../../core/i18n.js';
import { stage, group, at, path, oval, line, repeat, dot } from '../../rewards/stage.js';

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
  const straw=s.gradient(['#ffdb79','#e89138','#9b4a2d']);
  const shell=s.gradient(['#fff9ce','#fffceb','#ffe5ab','#daa162'],true);
  const egg=path('M0 -36 C-12 -36 -17 -14 -12 -6 C-7 4 9 2 13 -7 C17 -17 10 -36 0 -36Z',shell,'#a86338',1.6)
    +oval(-5,-25,2.4,4.2,'#fff')+dot(5,-14,1.3,'#da9e5e')+dot(2,-11,1,'#da9e5e');
  const bowl=oval(70,80,54,6,'#73544e24')+oval(70,54,62,18,'#8e4432','#733b29',3)
    +path('M12 52 Q-2 44 2 37 Q18 37 22 51 M117 48 Q130 33 137 37 Q130 51 115 56','#75b858','#437347',2)
    +repeat(n,i=>group(at(70+(i-(n-1)/2)*29,57,1,(i-(n-1)/2)*6),egg))
    +path('M8 49 Q66 66 132 49 Q125 82 70 82 Q16 82 8 49Z',straw,'#833c2c',2.4)
    +repeat(3,j=>line('M'+(7+j*8)+' '+(51+j*7)+' q37 14 '+(81-j*6)+' 4',j===1?'#ae5623':'#ffce60',3)
      +line('M'+(129-j*4)+' '+(51+j*6)+' q-34 15 -67 13',j===1?'#ffde82':'#c06a30',3))
    +line('M12 48l19 8 M100 57l25 -13 M44 66l21 8 M75 79l25 -9','#ffde79',2.5);
  return s.compose(n<0 ? group(at(70,80,2),egg) : bowl,'0 10 140 80').still(0);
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
