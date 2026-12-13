import { stage, at, group, turn, path, oval, dot, star, glint, line, repeat, jump, sin, cos, tau, ease, span } from './stage.js';
import { princess, robot, panel, bolt, gear, drone, firefly } from './characters.js';
import { flower, heart, balloon, rainbow, sky, cloud, sparkles, colors, flame, castle } from './art.js';
import { planet, skyline } from './scenery.js';

// A shared unlock has a different story in each world. Never store translated names.
const names = {
  leap: ['Balettihyppy','Ballet leap','Jousihyppy','Spring jump'],
  bow: ['Hoviniiaus','A royal curtsy','Robottitervehdys','Robot salute'],
  wave: ['Taikaviuhka','Magic fan','Tutka käyntiin','Radar sweep'],
  butterfly: ['Kiiltomato','Firefly friend','Pikku kopteri','Little drone'],
  bubbles: ['Lauluhetki','Sing along','Piip piip!','Beep beep!'],
  love: ['Sydänsade','Heart shower','Pikselisydän','Pixel heart'],
  garden: ['Ruusupolku','Rose trail','Rataskone','Gear machine'],
  sneeze: ['Kukkasade','Petal shower','Kipinöitä','Spark shower'],
  spin: ['Silkkipyörre','Silk swirl','Laserkehä','Laser hoops'],
  balloon: ['Sydänpallot','Heart balloons','Ilmalaiva','Airship'],
  disco: ['Hovivalssi','Palace waltz','Robottitanssi','Robot dance'],
  nap: ['Kuun keinu','Moon cradle','Lataustauko','Recharge'],
  spell: ['Kukkataika','Flower spell','Supermagneetti','Super magnet'],
  board: ['Taikamatto','Magic carpet','Leijulauta','Hoverboard'],
  catch: ['Timanttikoppi','Catch a gem','Energiakoppi','Catch a charge'],
  rope: ['Sydänhypyt','Skipping hearts','Sähköhypyt','Jump the current'],
  flip: ['Kukkavoltti','Flower flip','Rakettivoltti','Rocket flip'],
  cake: ['Lahjapaketti','Palace present','Työkalupakki','Toolbox surprise'],
  flight: ['Perhoslento','Butterfly flight','Suihkureppu','Jetpack'],
  juggle: ['Jalokivisirkus','Jewel circus','Ratasjonglööri','Gear juggler'],
  egg: ['Salainen ystävä','A secret friend','Uusi apuri','Building a buddy'],
  moon: ['Matka kuuhun','Moonlight voyage','Lento Saturnukseen','To Saturn'],
  reef: ['Sateenkaarilähde','Rainbow fountain','Kaupunki syttyy','City of lights'],
  royal: ['Linnan tanssiaiset','The royal ball','Robottiparaati','Robot parade'],
};

export function performanceTitle(item, theme) {
  if (theme === 'unicorn') return item.title;
  const i = theme === 'robot' ? 2 : 0;
  return { fi:names[item.id][i], en:names[item.id][i+1] };
}

const gem = path('M-21 -5 L-12 -16 H12 L21 -5 L0 19Z','#33d6ea','#544595',2.4)
  +path('M-19 -5 L0 -15 L-7 -5 L0 16Z','#c5ffff')+path('M0 16 L7 -5 H19Z','#458df5');
const rose = flower('#ef4779')+group(at(0,0,.62,32),flower('#ff9eb4'));
const note = dot(-7,9,7,'#762d91')+line('M-2 10 V-14 L11 -9','#762d91',5);
const pixel = ['0110110','1111111','1111111','0111110','0011100','0001000']
  .map((row,y)=>repeat(row.length,x=>row[x]==='1'?panel(6*x-21,6*y-18,5.7,5.7,1,'#ff577b'):'')).join('');
const carpet = path('M-104 0 L-82 -12 H82 L104 0 L80 12 H-80Z','#ad3da5','#ffbf41',5)
  +repeat(9,i=>dot(i*20-80,1,4,'#ffec82'));
const board = panel(-97,-8,194,16,8,'#34f7ff','#162c68',4)+panel(-73,2,146,9,4,'#fff');
const wave = t => sin(tau*t);
const arc = t => jump(span(t,.09,.91));
const sides = fn => fn(-1)+fn(1);

export function themedFilm(id, growth, theme) {
  const tech = theme==='robot', draw = tech?robot:princess;
  const s = stage(), {move,fade,gradient} = s;
  const buddy = tech?drone:firefly, prize = tech?bolt:gem, bloom = tech?gear:rose;
  const glow = tech?'#61faff':'#fff59b', ride = tech?board:carpet;
  const pose = {growth, arms: t=>27+20*arc(t), tilt:t=>6*wave(t), happy:t=>t>.7};
  let x=()=>235, y=()=>260, scale=()=>.86, angle=()=>0, squash=()=>1;
  let front='', back='', shadow=true;
  const night = ['nap','disco','moon','royal'].includes(id);
  let bg = tech ? path('M0 0H480V300H0Z',gradient(['#12245a','#3c48ad','#31c6f4']))
    +group(at(0,235,.32),skyline(s))+panel(0,235,480,65,0,'#1c2263')
    +repeat(5,i=>line('M0 '+(236+i*i*4)+' H480','#4574bd',2))
    +repeat(13,i=>line('M240 191 L'+(i*87-265)+' 306','#4972c5',2))
    : sky(s,night?'night':'peach')+group(at(70,227,.44),castle);
  // A burst expands from one point and fades before the next beat.
  function burst(cx,cy,start,end,art,n=9,radius=108) {
    return repeat(n,i=>{
      const a=i*tau/n, u=t=>ease(t,start,end);
      return move(t=>at(cx+radius*cos(a)*u(t),cy+radius*sin(a)*u(t),.86*jump(u(t)),i*36+90*u(t)),art);
    });
  }
  switch (id) {
    case 'leap':
      x=t=>tech?235:126+230*ease(t);
      y=t=>260-(tech?88:69)*arc(t);
      scale=()=>.71;
      pose.arms=t=>(tech?88:70)*arc(t);
      pose.step=t=>60*arc(t);
      angle=t=>tech?0:14*wave(t);
      back=tech?move(t=>at(235,263,1,0,.08+arc(t)),line('M0 0 l-28 -10 56 -14 -56 -14 56 -14 -56 -14 56 -14 -28 -10','#61faff',7))
        :repeat(9,i=>move(t=>at(109+i*31,259-48*jump(i/8),ease(t,i*.08,i*.08+.21),t*95),rose));
      break;
    case 'bow':
      squash=t=>1-(tech ? .09:.26)*arc(t);
      pose.tilt=t=>(tech?-12:16)*arc(t);
      pose.happy=t=>arc(t)>.74;
      pose.arms=(t,d)=>(tech?(d===1?97:5):52)*arc(t);
      front=sides(d=>move(t=>at(235+d*119,154-56*arc(t),1.52*arc(t),d*25*arc(t)),tech?bolt:heart));
      break;
    case 'wave': {
      x=()=>189;
      pose.arms=(t,d)=>d===1?90+24*wave(2*t):13;
      const fan=repeat(9,i=>group(turn(14*i-56),path('M0 0 L-11 -64 Q0 -78 11 -64Z',i%2?'#ff8b93':'#ffeba0','#b74571',2)));
      const radar=dot(0,0,49,'#37ebf644')+repeat(3,i=>oval(0,0,15+i*16,15+i*16,'none',glow,2))
        +move(t=>turn(540*t),path('M0 0 V-48 L27 -38Z',glow))+dot(24,-24,5,'white');
      front=move(t=>at(tech?349:252,tech?129:171-17*wave(2*t),1,tech?0:37+26*wave(2*t)),tech?radar:fan);
      break;
    }
    case 'butterfly':
      pose.tilt=t=>13*wave(t);
      pose.arms=(t,d)=>d===1?69*ease(t,.44,.74):18;
      front=move(t=>at(43+287*ease(t,0,.76),176-148*arc(t)+13*wave(t*2),1.28,19*wave(t)),buddy);
      break;
    case 'bubbles':
    case 'love': {
      const love=id==='love';
      const glyph=love?(tech?pixel:heart):(tech?panel(-19,-15,38,30,9,'#28edff')+line('M-14 0h7l4 -8 6 16 4 -8h7','#123671',3):note);
      pose.arms=t=>65+21*wave(2*t);
      pose.happy=t=>t>.23;
      front=repeat(8,i=>{
        const u=t=>span(t,i*.065,i*.065+.52);
        return move(t=>at(235+(i%2?1:-1)*(57+96*u(t)),182-163*u(t),jump(u(t))*(love?1.21:.91),18*wave(u(t))),glyph);
      });
      break;
    }
    case 'garden':
      x=t=>69+337*ease(t);
      y=t=>tech?220+6*wave(t*2):242-13*Math.abs(wave(t*2));
      pose.step=t=>34*wave(2*t);
      back=repeat(8,i=>move(t=>at(59+48*i,254,ease(t,i*.11,i*.11+.18),tech?(i%2?-1:1)*180*t:12*wave(t)),tech?gear:line('M0 0v42','#319859',5)+rose));
      break;
    case 'sneeze':
      squash=t=>1-.18*jump(span(t,0,.38));
      y=t=>260-36*jump(span(t,.38,.91));
      pose.arms=t=>108*jump(span(t,.32,.94));
      front=burst(235,161,.28,1,tech?bolt:rose,13,163);
      break;
    case 'spin':
      pose.arms=()=>77;
      angle=t=>10*wave(t);
      front=repeat(3,i=>move(t=>at(235,213-27*wave(t+i*.33),1,10*wave(t)),
        oval(0,0,126,21,'none',tech?['#6bfdff','#fc69fd','#ffe47e'][i]:colors[i],5)
        +move(t=>at(126*cos(t*tau+i),21*wave(t+i/tau),.86),prize)));
      break;
    case 'balloon':
      scale=()=>.67; y=t=>279-68*arc(t);
      x=t=>230+18*wave(t);
      back=sides(d=>move(t=>at(x(t)+d*106,y(t)-152,1,8*d*wave(t)),line('M0 0 L'+(-d*66)+' 95','#6c5283',3)
        +(tech?oval(0,0,50,27,'#86eaff','#193e7c',3)+panel(-33,-9,66,18,8,'#1761a9')+bolt:group(at(0,0,1.42),balloon(d===1?'#ffa46e':'#ff89c6'))+heart)));
      break;
    case 'disco':
      x=t=>tech?235+45*Math.tanh(3*wave(t)):234+52*wave(t);
      angle=t=>13*(tech?Math.tanh(4*wave(t*2)):wave(2*t));
      pose.arms=(t,d)=>tech?57+41*d*Math.tanh(4*wave(t*2)):67+42*d*wave(t*2);
      pose.step=t=>31*wave(2*t);
      back=sides(d=>move(t=>at(237+150*d,0,1,d*24+26*wave(t)),path('M0 0 L-88 296 H88Z',tech?'#65f6ff77':'#ffce7466')));
      front=repeat(5,i=>move(t=>at(51+i*94,258+18*wave(t*2+i/5),.72),tech?bolt:note));
      break;
    case 'nap':
      pose.happy=t=>t<.84;
      pose.tilt=t=>17*arc(t); pose.arms=()=>0;
      y=t=>230+9*wave(t); scale=()=>.74;
      back=tech?panel(318,85,91,47,9,'#172968',glow,4)+panel(409,99,9,18,4,glow)
        +repeat(4,i=>move(t=>at(327+i*19,93,ease(t,i*.2,i*.2+.18),0,1),panel(0,0,15,31,3,'#65ff97')))
        :move(t=>at(234,y(t)-73,1,8*wave(t)),path('M75 -120 A134 134 0 1 0 144 15 Q-16 153 75 -120','#ffe67c'));
      front=move(t=>at(235,y(t)+19,1.65),tech?board:cloud);
      break;
    case 'spell':
      x=()=>157; pose.arms=(t,d)=>d===1?60+13*wave(t):20;
      front=move(t=>at(213,169,1,38+20*wave(t)),tech?line('M-16 -57V-32 A16 16 0 0 0 16 -32 V-57','#ff5054',13)+line('M-16 -61v10 M16 -61v10','white',13):line('M0 0V-64','#b76c16',6)+star(0,-65,1.35))
        +repeat(5,i=>move(t=>at(tech?433-136*ease(t,.09*i,.75+.05*i):347+49*cos(i*tau/5),
          129+52*sin(i*tau/5)+37*(1-ease(t)),tech ? .72:1.13*ease(t,i*.11,.36+i*.11),t*180),bloom));
      break;
    case 'board':
      x=t=>91+302*ease(t);
      y=t=>249-49*arc(t); scale=()=>.77;
      angle=t=>-17*wave(t); pose.arms=()=>81;
      back=move(t=>at(x(t),y(t),.95,angle(t)),ride);
      break;
    case 'catch':
      x=()=>194;pose.arms=(t,d)=>d===1?76*ease(t,0,.54):16;
      front=move(t=>at(435-169*ease(t,0,.61),45+104*ease(t,0,.61),1.52,360*ease(t,0,.61)),prize)
        +burst(266,149,.5,1,glint(0,0,1.3,glow));
      break;
    case 'rope':
      y=t=>251-62*wave(t*1.5)**2;scale=()=>.7;pose.arms=()=>59;
      front=move(t=>at(235,190,1,0,-cos(t*tau*3)),path('M-66 0 Q0 178 66 0','none',glow,7)+group(at(0,86,.74),tech?bolt:heart));
      break;
    case 'flip':
      scale=()=>.67;
      angle=t=>360*ease(t,.13,.86);
      x=t=>235-80*sin(angle(t)*tau/360);
      y=t=>166-49*arc(t)+80*cos(angle(t)*tau/360);
      back=tech?move(t=>at(235,244,.66*arc(t),180),flame):group(at(235,256,2,0,.86),rose);
      front=burst(235,126,.19,.92,star(0,0,.84));
      break;
    case 'cake':
    case 'egg': {
      const tale=id==='egg', open=t=>ease(t,tale ? .32:.23,tale ? .49:.54);
      x=()=>146; pose.tilt=t=>12*wave(t); pose.arms=t=>83*open(t);
      const box=panel(-59,-51,118,55,9,tech?'#2685d4':'#f46192','#562e63',4)+panel(-9,-50,18,54,1,'#ffcf51');
      const lid=panel(-65,-14,130,23,6,tech?'#85eeff':'#ffada0','#562e63',4)+group(at(0,-7,.9),tech?gear:heart);
      front=move(t=>at(333,243,1,6*wave(4*t)*(1-open(t))),box)
        +move(t=>at(333+89*open(t),192+46*open(t)-84*jump(open(t)),1,77*open(t)),lid)
        +burst(333,168,.23,.7,glint(0,0,1.5,glow))
        +move(t=>at(333-83*ease(t,.56,.94),187-92*open(t)+72*ease(t,.76,.98)+16*wave(3*t),open(t)*1.62,21*wave(2*t)),tale?buddy:prize);
      if(tale) {
        back=repeat(6,i=>move(t=>at(332+65*cos(tau*i/6+tau*t),154+66*sin(tau*i/6+tau*t),jump(span(t,0,.47))*.82,t*270),bloom));
        front+=burst(242,146,.78,1,tech?bolt:heart,6,74);
      }
      break;
    }
    case 'flight':
    case 'moon': {
      const voyage=id==='moon';
      const lift=t=>voyage?jump(span(t,.08,.91)):arc(t);
      shadow=false;scale=()=>.62;
      x=t=>voyage?111+156*ease(t,.11,.8)+32*wave(t*2):87+305*ease(t);
      y=t=>257-90*lift(t);angle=t=>9*wave(t*2);
      pose.arms=t=>83*lift(t);
      if(voyage) {
        bg=sky(s,'night')+move(t=>at(508-368*ease(t,.18,.84),129+124*ease(t,.56,.9),.48+.65*ease(t,.18,.89),-16),
          tech?planet(s):dot(0,0,87,'#fff5b4')+dot(40,-29,21,'#ffd991')+dot(-37,16,15,'#ffd991'))
          +repeat(6,i=>move(t=>at(563+i*143-1330*ease(t,.07,.87),52+i*69%219,1.3),cloud));
        front=burst(262,149,.78,1,prize);
      }
      back=move(t=>at(x(t),y(t),.87,angle(t)),(tech?board:voyage?carpet:'')
        +sides(d=>tech?group(at(d*42,0,.58),panel(-22,-86,44,86,10,'#4fc8ff','#22265b',4)
          +move(t=>at(0,0,1,0,lift(t)*(.9+.13*wave(8*t))),flame))
          :voyage?'':move(t=>at(0,-62,d*(.77+.22*wave(4*t)),0,1),oval(62,-15,62,41,'#ffa6ca','#ffe979',4)+oval(57,34,41,23,'#bc89f8','#fff3ad',4))));
      break;
    }
    case 'juggle':
      pose.arms=(t,d)=>68+d*27*wave(t*2); scale=()=>.66;
      front=repeat(3,i=>move(t=>at(235+104*cos(t*tau+i*tau/3),118+83*sin(t*tau+i*tau/3),1,420*t),tech?gear:gem));
      break;
    case 'reef': {
      x=t=>95+135*ease(t,.19,.58);scale=()=>.72;
      pose.arms=t=>77*ease(t,.14,.4);pose.happy=t=>t>.46;
      bg=sky(s,'night');
      const build=t=>ease(t,.22,.63);
      back=move(t=>at(240,260,1,0,build(t)),tech?group(at(-240,0,.33),skyline(s)):group(at(0,0,1.26),rainbow))
        +repeat(15,i=>move(t=>at(240+(i-7)*30,250-(85+i*79%125)*build(t)+15*wave(t*3+i/7),build(t)*.67,t*180),
          tech?bolt:flower(colors[i%6])));
      front=burst(230,161,.41,.76,star(0,0,1),12,145)
        +sides(d=>burst(240+d*138,120,.69,1,tech?bolt:rose,8,90));
      break;
    }
    case 'royal':
      scale=()=>.74;x=t=>102+138*ease(t,0,.39)+26*wave(t*3);
      pose.step=t=>32*wave(5*t); pose.arms=(t,d)=>60+32*d*wave(3*t);
      angle=t=>9*wave(3*t);
      back=group(at(240,237,.85),tech?group(at(-240,0,.34),skyline(s)):castle)
        +sides(d=>move(t=>at(240+d*(310-179*ease(t,.21,.56)),252-29*Math.abs(wave(t*3)),.47,12*d*wave(t*3)),draw(s,{arms:t=>70+24*wave(t*3),happy:()=>true})));
      front=repeat(5,i=>burst(95+i*193%302,75+i%2*32,.21+i*.13,.47+i*.13,glint(0,0,1.4,colors[i]),12,85))
        +move(t=>at(x(t),242-204*ease(t,.66,.91),1.16*ease(t,.63,.88)),star(0,0,1));
      break;
    default: throw Error('Missing performance '+id);
  }
  const shade=shadow?move(t=>at(x(t),263,scale(t)),oval(0,0,86,12,'#20135240')):'';
  const actor=move(t=>at(x(t),y(t),scale(t),angle(t),scale(t)*squash(t)),draw(s,pose));
  return s.compose(bg+shade+back+actor+front+sparkles(s,7));
}
