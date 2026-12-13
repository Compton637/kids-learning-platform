import { at, group, turn, line, path, oval, dot, glint, repeat, tau, sin, cos, jump, ease, span } from '../rewards/stage.js';
import { panel, bolt, gear } from '../rewards/characters.js';

const deep='#141e49', aqua='#4bfff8', gold='#ffc04f';
const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const glow=(x,y,r,color)=>dot(x,y,r,color+'22')+dot(x,y,r*.61,color+'55')+dot(x,y,r*.35,'#fffada');
export const pulse=(p,a,b)=>ease(p,a,a+(b-a)*.15)*(1-ease(p,a+(b-a)*.77,b));

export function scatter(s,time,x,y,reach,color,stones=false,n=15) {
  return s.fade(t=>pulse(time(t),0,1), repeat(n,i=>{
    const angle=i*2.4, r=reach*(.45+i*13%9/14);
    return s.move(t=>{
      const p=time(t), speed=1-(1-p)**2;
      return at(x+r*speed*cos(angle),y+r*speed*sin(angle)+(stones?115*p*p:-28*p),
        (.35+(i%5)*.16)*(1-p*p),p*450+i*53);
    },stones && i%3 ? path('M-11 -7L9 -11 14 2 0 15 -7 7Z',i%2?color:'#e075ce',deep,1.3)
      +path('M-11 -7L9 -11 0 2Z','#ffd4d7') : glint(0,0,.92,i%2?color:'#fff'));
  }));
}

export function pad(s,i) {
  const rim=s.gradient(['#fffbed','#bdccdb','#627e94','#2b4460']);
  const metal=s.gradient(['#526380','#233955','#101927']);
  return path('M-87 5L-74 65 -52 91 -48 152H48L52 91 74 65 87 5Z',metal,deep,3)
    +path('M-40 23V66L-22 87V140H22V87L42 65V23Z','#131d49','#6361ac',3)
    +line('M-66 37L-58 64 -33 84V132 M66 37L58 64 33 84V132','#a8b7c8',4)
    +repeat(3,j=>panel(-19+15*j,60+j%2*13,6,81,3,j===1?'#e3b976':'#3793b6'))
    +path('M-91 -1L-99 10 -77 34H-39L-24 47H24L39 34H77L99 10 91 -1Z',rim,deep,3)
    +panel(-91,-3,182,12,5,'#e1ffff',deep,3)
    +panel(-78,10,156,15,7,deep)
    +repeat(8,j=>line('M'+(-68+j*18)+' 20l5 -6',i%2||j%2?aqua:gold,5))
    +place(0,32,.74,dot(0,0,20,deep)+oval(0,0,15,15,'#2b3891',aqua,2)+bolt);
}

const rail=panel(-87,0,174,14,5,'#526bb4',deep,3)
  +line('M-83 0H82','#9ffff5',4)+repeat(8,j=>line('M'+(-79+j*21)+' 8h9','#18295a',4));
const target=(s)=>path('M-32 0L-49 -43 -28 -78 -19 -68 -5 -123 16 -106 24 -64 42 -87 50 -30 36 0Z',
  s.gradient(['#ffe5ee','#ff60be','#8c2480','#3d255f']),deep,3)
  +path('M-32 0L-49 -43 -31 -58 -17 -16 -6 -123 6 -89 2 -12 42 -87 32 -5Z','#fff2ff61')
  +line('M-49 -43L-28 -78 -20 -69 M-5 -122L16 -106 23 -68 M34 -76L42 -87','#fff9cd',3)
  +path('M-9 -45L4 -57 16 -45 4 -29Z','#fffcc9')+glint(4,-45,1.35);
const hatch=(s)=>panel(-13,-116,26,116,7,s.gradient(['#b2cfff','#3764a6','#202458'],true),deep,3)
  +line('M0 -102V-22',gold,5)+repeat(3,j=>line('M-11 '+(-28-j*30)+'l22 -13',deep,6));
const magnet=path('M0 -14H-15a14 14 0 0 0 0 28H0V5H-15a5 5 0 0 1 0 -10H0Z','#f33e62',deep,2)
  +panel(-3,-14,9,10,2,'#cffaff',deep,1.5)+panel(-3,5,9,10,2,'#cffaff',deep,1.5);

// The robot aims before running. All coordinates are relative to its starting pad.
export function machine(s,kind,p,dy) {
  const base=(art)=>place(151,dy/2,1,art,Math.atan2(dy,302)*180/Math.PI);
  const energy=kind==='cut'?'#ff774a':'#64fafa';
  const power=t=>pulse(p(t),.1,.52);
  const charge=s.move(t=>at(55,-47,power(t)),glow(0,0,26,energy)+glint(0,0,1.1));
  if(kind==='jet') {
    const fan=repeat(8,i=>group(turn(i*45),path('M0 -12Q-13 -27 -17 -45Q5 -53 18 -41L6 -16Z','#f9a744',deep,2)
      +line('M-7 -40l12 -2','#ffe7a4',4)));
    return base(s.move(t=>turn(p(t)*720),oval(0,0,51,51,'#343c82',deep,5)+fan+dot(0,0,19,deep)+place(0,0,.72,bolt)));
  }
  if(kind==='magnet') {
    // Bridge sections slide from the far socket, with the leading end following the field.
    const tip=t=>211-130*ease(p(t),.18,.5);
    return base(repeat(4,j=>s.move(t=>at(68+j*42+(3-j)*42*(1-ease(p(t),.18,.5))-151,0),
      panel(-8,-2,50,21,4,'#5988c6',deep,3)+line('M-2 2H36',aqua,4)+dot(1,11,3,gold))))
      +s.fade(t=>power(t),repeat(3,j=>'<path '+s.track(t=>({
        d:'M59 -46 Q'+(tip(t)*.5+30)+' '+(-77+j*32+4*sin(44*p(t)))+' '+tip(t)+' '+(dy/2+4)
      }))+' stroke="'+(j===1?'#fff':aqua)+'" stroke-width="2.6" fill="none"/>'))
      +s.move(t=>at(57,-46,power(t),14),magnet)+scatter(s,t=>span(p(t),.47,.72),80,0,48,aqua,false,8);
  }
  if(kind==='cut') {
    const slice=t=>ease(p(t),.16,.45);
    const blade=t=>-110+110*slice(t)+dy/2;
    const beam=(color,width)=>'<path '+s.track(t=>({d:'M55 -47 L149 '+blade(t)}))
      +' stroke="'+color+'" stroke-width="'+width+'" fill="none"/>';
    return base(rail+repeat(2,j=>s.move(t=>at(0,j===0?-173*ease(p(t),.44,.61):132*ease(p(t),.44,.61)),
      s.fade(t=>1-ease(p(t),.46,.63),group(at(0,j*57-57,1.22,0,.5),hatch(s))))))
      +charge+s.fade(t=>pulse(p(t),.13,.49),beam('#ff796377',13)+beam('#ff8656',6)+beam('#ffffeb',2.4)
        +s.move(t=>at(149,blade(t),1,p(t)*910),glint(0,0,1.4)+repeat(7,j=>group(turn(j*51),
          line('M9 0h'+(j%3*8+4),gold,2.4)))))
      +scatter(s,t=>span(p(t),.44,.72),151,dy/2-48,76,gold,false,11);
  }
  const bolts=repeat(2,j=>{
    const start=.115+j*.145, end=start+.148;
    return s.move(t=>at(56+74*span(p(t),start,end),-47-j*6,pulse(p(t),start,end)),
      oval(0,0,31,11,'#57fff866')+oval(0,0,17,6,aqua)+oval(2,0,11,3,'white'))
      +scatter(s,t=>span(p(t),end-.03,end+.12),119,-49,48,aqua,false,7);
  });
  return base(rail+s.fade(t=>1-ease(p(t),.4,.445),
    s.move(t=>at(5*sin(119*p(t))*pulse(p(t),.24,.43),0),target(s)
      +s.fade(t=>ease(p(t),.24,.26),line('M-39 -44L-15 -51 -20 -38 3 -46 15 -62 35 -47','#fff5a8',3)))))
    +charge+bolts+scatter(s,t=>span(p(t),.39,.76),151,-57,113,'#bb7bff',true,20);
}

// A pair of independently flickering exhaust plumes, attached to the boots.
export function boosters(s,p) {
  return repeat(2,j=>s.move(t=>at(j?13:-13,-3,1,0,(.89+.14*sin(94*p(t)+j))*pulse(p(t),.09,.86)),
    path('M-12 0Q-25 16 0 84Q20 28 12 0','#2869ff80')
    +path('M-8 0Q-13 30 0 67Q14 21 8 0','#33ecff')+path('M-5 0Q-7 12 0 42Q9 11 5 0','#fffabd')
    +repeat(4,i=>glint(i*7-10,42+i*12,.29,'#ffeaf1'))));
}
