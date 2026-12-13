// Four world finales, each with a beginning, a reveal and a hold on the last pose.
import { at, group, ink, path, oval, line, dot, star, glint, repeat, tau, sin, jump, ease, span, stage } from './stage.js';
import { pony } from './unicorn.js';
import { sky, balloon, bubble, colors, heart, rainbow, sparkles, castle, flame, rocket } from './art.js';

function hatch(s, growth) {
  const { move, fade } = s;
  const wiggle = t => sin(14*tau*t) * ease(t,.17,.42) * (1-ease(t,.45,.56));
  const egg = oval(0,0,49,62,s.gradient(['#fff9c9','#ffb9cf']),ink,4)
    + star(-23,-17,.75) + star(21,8,.95) + star(-14,33,.88)
    + line('M-34 -33 Q-28 -44 -14 -48','white',7);
  const mother = move(t => at(115+36*ease(t,0,.24),246-21*jump((t*3)%1)*(1-ease(t,.22,.33)),.96),
    pony(s,{ ...growth, beat:t=>7*t, nod:t=>17*jump(span(t,.23,.5))-12*jump(span(t,.48,.78)),
      stride:t=>26*sin(4*tau*t)*(1-ease(t,.21,.3)), happy:t=>t>.76 }));
  const shell = fade(t => 1-ease(t,.48,.55),move(t => at(340,186,1,16*wiggle(t)),
    egg + fade(t => ease(t,.31,.43),line('M-47 -1 L-29 12 L-9 -5 L8 11 L30 -8 L47 2','#a75581',4))));
  const chick = move(t => at(340,246-62*jump(span(t,.52,.76))-19*jump(span(t,.76,.9)),
    -.54*ease(t,.47,.58),0,.54*ease(t,.47,.58)),pony(s,{beat:t=>9*t,wave:t=>42*ease(t,.7,.85)}));
  const pieces = [-1,1].map(side => move(t => {
    const f = span(t,.48,.76);
    return at(340+side*87*f,185-91*jump(f)+66*f,.9*jump(f),side*236*f);
  },path('M-46 0 L-21 -12 L-3 2 L17 -12 L46 0 Q38 83 -18 54 Q-43 44 -46 0Z','#ffd4cd',ink,4)+star(0,28))).join('');
  return sky(s) + group(at(233,255,1.19),rainbow) + mother + chick + shell + pieces
    + move(t => at(266,93+6*sin(4*tau*t),2*ease(t,.71,.83)),heart);
}

function moonTrip(s, growth) {
  const { move, fade } = s;
  const blast = t => ease(t,.27,.54);
  const pilot = group(at(-8,-72,.22),pony(s,{beat:t=>6*t}));
  const ship = move(t => at(332-141*blast(t)+330*ease(t,.52,.69),
    255-49*blast(t)-251*ease(t,.53,.69),1, -8*jump(blast(t))+44*ease(t,.44,.66)),
    move(t => at(0,0,1,0,ease(t,.22,.29)*(.87+.16*sin(t*24*tau))),flame)
    + rocket + fade(t => ease(t,.18,.23),pilot));
  const rider = move(t => {
    const f = ease(t,.05,.22);
    return at(99+225*f,255-95*jump(f)-98*f,.79-.65*f,-12*jump(f));
  },pony(s,{...growth,beat:t=>7*t,lift:t=>jump(span(t,.05,.22))}));
  const earth = dot(0,0,48,'#6be4ff')+dot(0,0,43,'#367ceb')
    +path('M-41 -11 Q-24 -44 -4 -39 L7 -27 L-14 -14 L4 -3 L-1 14 L-15 33 L-22 8Z M28 -29 Q52 -6 33 22 L12 8 L14 -9Z','#72e9b7')
    +line('M-30 -19 Q-11 -26 1 -21 M-4 17 Q17 11 22 17','#fff',4);
  const landing = move(t=>at(0,305*(1-ease(t,.55,.72))),
    oval(240,400,331,188,'#c7c4f4','#fff4ff',5)
    +oval(90,265,50,12,'#999ad3')+oval(367,241,30,7,'#aaa6dc')+oval(289,286,61,14,'#b1afea')
    +group(at(72,235,.61,-9),rocket));
  const flag = move(t=>at(339,249,1,0,ease(t,.76,.87)),line('M0 0 V-148','#fff',6)
    + repeat(6,i=>path('M3 '+(-145+i*9)+' q20 -8 42 0 t44 0 v10 q-22 8 -44 0 t-42 0Z',colors[i]))+dot(0,-149,6,'#ffe85c'));
  const astronaut = move(t => at(145+94*ease(t,.64,.85),249-47*jump(span(t,.66,.85)),.87),
    pony(s,{...growth,wings:true,beat:t=>7*t,wave:t=>60*ease(t,.76,.91),happy:t=>t>.89}));
  return sky(s,'night') + fade(t=>1-ease(t,.25,.42),sky(s,'dream'))
    + move(t=>at(387,374-309*ease(t,.28,.54),.85),earth)
    + fade(t=>1-ease(t,.18,.22),rider)+ship+landing+flag+fade(t=>ease(t,.62,.7),astronaut);
}

function reef(s,growth) {
  const { move,fade } = s;
  const corals = repeat(6,i=>group(at([6,50,88,398,436,475][i],286,.6+i%3*.29),
    line('M0 0 Q-12 -67 3 -91 M-5 -44 Q-34 -46 -29 -69 M-5 -24 Q24 -30 20 -56',colors[i],14)
      +dot(3,-91,7,'#fff5b4')+star(12,-7,.88)));
  const fish = path('M-22 0 L-39 -16 V16Z','#ffd451',ink,2)+oval(0,0,26,17,'#ff8973',ink,2)
    +line('M-6 -13 Q-15 0 -6 13','#fff9da',7)+dot(13,-3,4,ink);
  const shoal = repeat(4,i=>move(t=>at(-86+670*span(t,i*.065,.68+i*.065),72+(i%2)*111+19*sin(i+tau*t*2),.73+i%2*.31),fish));
  const swim = t=>at(83+224*ease(t,.02,.71)-91*ease(t,.72,.95),198+25*sin(2*tau*t),.78,11*sin(3*tau*t));
  const friend = (magic) => move(swim,pony(s,{...growth,hair:magic?growth.hair:undefined,
    beat:t=>6*t,lift:()=>.67,happy:t=>t>.68 && t<.86}));
  const pearl = move(t=>at(330,226-136*ease(t,.24,.55),1+1.85*jump(span(t,.44,.73))),
    oval(0,0,19,19,s.gradient(['#fff','#ffcff5','#9eb6ff']),'white',2)+glint(-7,-8,.6));
  const ring = fade(t=>1-ease(t,.56,.78),repeat(6,i=>move(t=>at(333,94,ease(t,.48+i*.012,.74)*4),
    oval(0,0,87,87,'none',colors[i],5))));
  return sky(s,'sea') + shoal + fade(t=>t < .57 ? 1 : 0, friend(false)) + fade(t=>ease(t,.52,.57),friend(true))
    + fade(t=>1-ease(t,.53,.59),pearl)+ring+corals
    +repeat(13,i=>move(t=>at(14+i*38+8*sin(i+4*tau*t),330-390*((t*1.6+i*.37)%1),.26+i%4*.18),bubble));
}

function coronation(s,growth) {
  const { move,fade } = s;
  const parade = move(t=>at(87+135*ease(t,0,.44),251-15*jump((t*7)%1)*(1-ease(t,.4,.48)),.94),
    pony(s,{...growth,crown:false,beat:t=>7*t,stride:t=>28*sin(t*7*tau)*(1-ease(t,.4,.48)),
      nod:t=>20*jump(span(t,.4,.64)),happy:t=>t>.67,wave:t=>63*ease(t,.7,.86)}));
  const crown = move(t=>at(250,-30+126*ease(t,.38,.65)+4*sin(t*7*tau),.95,-8),
    path('M-28 4 L-36 -27 L-13 -14 L0 -40 L14 -14 L35 -27 L27 4Z','#ffd64e',ink,3)
    +dot(0,-14,8,'#f9588b')+glint(0,-16,.53)+dot(-34,-26,5,'#fff880')+dot(34,-26,5,'#fff880'));
  return sky(s,'dream') + move(t=>at(355-30*t,222,.83-.22*t),castle)
    + path('M300 219 H353 L454 300 H27Z','#ea74a2','#ffdd75',5)
    + repeat(7,i=>move(t=>at(29+i*72+12*sin(i+t*8),350-414*span(t,.48+.03*i,.96+.03*i),.74),balloon(colors[i%6])))
    +parade+crown+fade(t=>ease(t,.62,.79),move(t=>at(376,254-25*jump(t*6%1),-.48,0,.48),pony(s,{beat:t=>10*t})))
    +fade(t=>ease(t,.66,.85),group(at(103,140,1.38),heart));
}

export function adventure(id,growth) {
  const s = stage();
  const story = {egg:hatch,moon:moonTrip,reef,royal:coronation}[id];
  return s.compose(story(s,growth)+sparkles(s,13));
}
