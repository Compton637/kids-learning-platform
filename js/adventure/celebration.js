// The end of a level: a full-screen show over the world's own painting.
// The answers fly into a treasure chest, it bursts open, the earned stars
// rise and the sky fills with fireworks and one spectacle per world.
// The scene is a function of time and seed. `celebrate` owns the dialog.
import { h } from '../core/dom.js';
import { tl } from '../core/i18n.js';
import { show } from '../core/audio.js';
import { cells, stamp, sizes, sheetOf } from './paint.js';
import { follower } from './procession.js';
import { effects, spray, ring, glow, rays, custom, firework, patterns, outline, halo, noise,
  tints, gold, tau, span, smooth, outCubic, outBack, hop } from './fx.js';

const {sin,cos,PI,min,max,floor,atan2}=Math;
const deck={fox:45,princess:34,penguin:27,unicorn:36,robot:12};
const dusk={fox:.56,unicorn:.6,princess:.5,robot:.3,penguin:.3};
const acts={unicorn:['rainbow','meteors'],princess:['lanterns','dragon'],robot:['rocket','saucer'],
  fox:['fireflies','hearts'],penguin:['aurora','whale']};
const OPEN=2;

// A vertical strip of light for the aurora, drawn once per colour.
const strips=new Map();
function strip(color) {
  if(strips.has(color)) return strips.get(color);
  let sheet=null;
  const el=typeof document!=='undefined'&&document.createElement?.('canvas');
  if(el?.getContext) {
    el.width=2; el.height=64;
    const g=el.getContext('2d'), paint=g.createLinearGradient(0,0,0,64);
    paint.addColorStop(0,color+'00');
    paint.addColorStop(.25,color+'cc');
    paint.addColorStop(.5,color+'66');
    paint.addColorStop(1,color+'00');
    g.fillStyle=paint;
    g.fillRect(0,0,2,64);
    sheet=el;
  }
  strips.set(color,sheet);
  return sheet;
}

const followers=new Map();
function friend(id) {
  if(typeof Image==='undefined') return null;
  if(!followers.has(id)) {
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" '
      +'viewBox="-26 -26 52 52" width="156" height="156" stroke-linecap="round" stroke-linejoin="round">'
      +follower(id)+'</svg>');
    followers.set(id,img);
  }
  const img=followers.get(id);
  return img.complete&&img.naturalWidth?img:null;
}

export function finaleScene(id,{stars=3,seed=1,steps=8,parade=4,first=false}={},vw=1600,vh=900) {
  stars=max(1,min(3,stars));
  const cx=vw/2, ground=vh*.8, colors=tints[id];
  const length=stars>=3?9.4:7.9;
  const sky=effects(), mid=effects(), front=effects(), live=effects(), cues=[];
  const gx=cx-190, K=2, chestX=cx+100, CW=220;
  const chestCell=cells.get('chest'), CH=CW*chestCell.h/chestCell.w, chestTop=ground+8-CH, seam=.47;
  const mouth=[chestX,chestTop+CH*seam-6];
  const R=c=>noise(seed,c,91);

  // The lights earned during the level wait in the sky, then dive into the chest.
  const gapX=min(118,vw*.78/steps);
  const lights=Array.from({length:steps},(_,i)=>{
    const from=[cx+(i-(steps-1)/2)*gapX,vh*.11+34*(i%2)+12*sin(i*2.7)];
    const t0=.42+i*(OPEN-.42-.62)/max(1,steps-1), t1=t0+.56;
    const path=time=>{
      const u=smooth(span(time,t0,t1)), v=1-u;
      const bend=[(from[0]+mouth[0])/2+(i%2?90:-90),min(from[1],mouth[1])-40];
      return [v*v*from[0]+2*v*u*bend[0]+u*u*mouth[0],v*v*from[1]+2*v*u*bend[1]+u*u*mouth[1]];
    };
    cues.push([t1,'rise',i]);
    front.add(
      glow({t0:0,t1,at:path,radius:u=>20+6*sin(u*40+i),color:colors[i%colors.length],alpha:u=>min(1,u*12)}),
      glow({t0:0,t1,at:path,radius:7,color:'#ffffff',alpha:1}),
      spray({seed:seed+i,t0,t1,count:22,at:path,speed:[5,50],gravity:90,life:[.3,.6],size:[2,4.5],
        colors:[colors[i%colors.length],...gold],shape:'star',twinkle:.5}),
      ring({t:t1,life:.3,at:mouth,r:[6,54],color:colors[i%colors.length],width:3}));
    return {from,t0,t1};
  });

  // The chest trembles, leaks light and opens.
  sky.add(
    rays({t0:OPEN,t1:length,at:mouth,count:16,inner:30,outer:u=>vh*1.05*outCubic(min(1,u*9)),
      color:gold[0],alpha:u=>min(1,u*14)*(1-span(u,.9,1))}),
    custom(OPEN,length,(ctx,time,u)=>{
      const a=min(1,u*12)*(1-span(u,.88,1))*(.42+.06*sin(time*9)), wide=CW*.34;
      ctx.globalCompositeOperation='lighter';
      const paint=ctx.createLinearGradient(0,mouth[1],0,mouth[1]-vh*.75);
      paint.addColorStop(0,'#fff3b0');
      paint.addColorStop(1,'#fff3b000');
      ctx.globalAlpha=a;
      ctx.fillStyle=paint;
      ctx.beginPath();
      ctx.moveTo(mouth[0]-wide,mouth[1]);
      ctx.lineTo(mouth[0]-wide*3.4,mouth[1]-vh*.75);
      ctx.lineTo(mouth[0]+wide*3.4,mouth[1]-vh*.75);
      ctx.lineTo(mouth[0]+wide,mouth[1]);
      ctx.fill();
    }));
  front.add(
    glow({t0:.5,t1:OPEN,at:mouth,radius:u=>36+70*u*u,color:gold[0],alpha:u=>.15+.75*u*u}),
    glow({t0:OPEN,t1:OPEN+.55,at:mouth,radius:u=>220+vh*.5*u,color:'#fff3b0',alpha:u=>1-u,soft:true}),
    glow({t0:OPEN,t1:OPEN+.3,at:mouth,radius:130,color:'#ffffff',alpha:u=>1-u}),
    ring({t:OPEN,life:.6,at:mouth,r:[20,vh*.5],color:'#ffffff',width:7}),
    ring({t:OPEN+.08,life:.7,at:mouth,r:[20,vh*.7],color:gold[0],width:4}),
    spray({seed:seed+40,t0:OPEN,count:110,at:mouth,speed:[420,1150],angle:[-PI*.78,-PI*.22],gravity:980,
      drag:.5,life:[1.3,2.3],size:[4,9],colors:[...gold,...colors,'#ffffff'],shape:'star',twinkle:.5}),
    spray({seed:seed+41,t0:OPEN,count:90,at:mouth,speed:[380,1000],angle:[-PI*.85,-PI*.15],gravity:760,
      drag:1.1,life:[2,3.4],size:[8,14],colors:[...colors,...gold,'#ff7b9c','#6fe3ff'],shape:'confetti',sway:14}),
    spray({seed:seed+42,t0:OPEN+.2,t1:length-1.2,count:floor(46*(length-OPEN)),at:mouth,speed:[380,820],
      angle:[-PI*.62,-PI*.38],gravity:900,life:[.9,1.5],size:[1.8,3.4],colors:gold,shape:'spark',trail:.05}));
  cues.push([OPEN,'open'],[OPEN+.2,'fanfare']);

  // Only the stars that were earned rise. They take their places in turn.
  const prizes=Array.from({length:stars},(_,i)=>{
    const t0=OPEN+.32+i*.34, t1=t0+.72;
    const to=[cx+(i-(stars-1)/2)*min(210,vw*.22),vh*.2-(stars===3&&i===1?40:0)];
    cues.push([t1,'star',i]);
    front.add(
      spray({seed:seed+50+i,t0,t1,count:26,at:time=>prize(i,time).slice(0,2),speed:[10,70],gravity:160,
        life:[.35,.7],size:[2.5,5],colors:gold,shape:'star',twinkle:.4}),
      ring({t:t1,life:.5,at:to,r:[20,150],color:gold[0],width:5}),
      spray({seed:seed+60+i,t0:t1,count:44,at:to,speed:[150,460],drag:2.4,gravity:240,life:[.5,1.1],
        size:[2,3.6],colors:[...gold,'#ffffff'],shape:'spark'}));
    sky.add(glow({t0:t1,t1:length,at:to,radius:u=>170+14*sin(u*60+i),color:gold[1],alpha:u=>.7*min(1,u*20),soft:true}));
    return {t0,t1,to};
  });
  function prize(i,time) {
    const {t0,t1,to}=prizes[i], u=outCubic(span(time,t0,t1)), v=1-u;
    const bend=[(mouth[0]+to[0])/2+(i-1)*60,min(to[1],mouth[1])-vh*.2];
    const pop=1+.35*hop(span(time,t1-.05,t1+.3));
    return [v*v*mouth[0]+2*v*u*bend[0]+u*u*to[0],v*v*mouth[1]+2*v*u*bend[1]+u*u*to[1]+(u===1?7*sin(time*2.2+i):0),
      (46+124*u)*pop,u===1?.07*sin(time*1.7+i*2):(1-u)*tau*(i%2?1:-1)];
  }

  // Fireworks. More stars and a first completion earn a longer show.
  const shells=5+2*stars+(first?2:0), from=OPEN+.95, until=length-2.25;
  for(let k=0;k<shells+3;k++) {
    const salvo=k>=shells;
    const t=salvo?until+.12*(k-shells):from+(until-from)*(k+R(k)*.7)/shells;
    const x=salvo?vw*(.2+.3*(k-shells)):vw*(.07+.86*R(k+20));
    const to=[x,vh*(salvo?.16+.05*((k-shells)%2):.1+.3*R(k+40))];
    const pair=[colors[floor(R(k+60)*colors.length)],colors[floor(R(k+80)*colors.length)],'#ffffff'];
    sky.add(firework({seed:seed*7+k*11,t,from:[x+(R(k+100)-.5)*120,vh+20],to,
      colors:salvo?[...gold,'#ffffff']:pair,pattern:patterns[floor(R(k+120)*patterns.length)],
      power:(salvo?1.3:.8+.45*R(k+140))*min(1.15,vh/900),count:salvo?210:170}));
    cues.push([t,'launch'],[t+.75,'burst',k]);
  }

  // One spectacle per world. Three stars bring both.
  const order=seed%2?[...acts[id]].reverse():acts[id];
  const programme=stars>=3?order:[order[0]];
  const special={
    rainbow(S) {
      const Rr=min(vw*.47,vh*.72), cy=ground+70, band=Rr*.034;
      const bands=['#ff5d6c','#ff9a3d','#ffe14a','#5fe37d','#49c6ff','#6a7dff','#c77dff'];
      const head=time=>{
        const a=PI+PI*outCubic(span(time,S,S+1.5));
        return [cx+cos(a)*(Rr-3*band),cy+sin(a)*(Rr-3*band)];
      };
      sky.add(custom(S,length,(ctx,time)=>{
        const g=outCubic(span(time,S,S+1.5));
        ctx.globalCompositeOperation='lighter';
        ctx.lineCap='butt';
        bands.forEach((color,j)=>{
          ctx.globalAlpha=.5+.08*sin(time*3+j);
          ctx.strokeStyle=color;
          ctx.lineWidth=band+1;
          ctx.beginPath();
          ctx.arc(cx,cy,Rr-j*band,PI,PI+PI*g);
          ctx.stroke();
        });
        ctx.globalAlpha=.9;
        if(g<1) halo(ctx,...head(time),band*8,'#ffffff',true);
      }),spray({seed:seed+200,t0:S,t1:S+1.5,count:170,at:head,speed:[10,110],gravity:150,life:[.6,1.3],
        size:[3,7],colors:bands,shape:'star',twinkle:.6}));
      cues.push([S,'shimmer']);
    },
    meteors(S) {
      for(let i=0;i<11;i++) {
        const t0=S+i*.27+.1*R(300+i), a=[vw*(.05+.75*R(310+i)),vh*(.02+.22*R(320+i))];
        const d=[vw*.3,vh*.3], at=time=>{ const u=span(time,t0,t0+.8); return [a[0]+d[0]*u,a[1]+d[1]*u]; };
        sky.add(custom(t0,t0+.8,(ctx,time,u)=>{
          const [x,y]=at(time), tail=min(u,.3)/.3*230, n=Math.hypot(...d);
          const paint=ctx.createLinearGradient(x,y,x-d[0]/n*tail,y-d[1]/n*tail);
          paint.addColorStop(0,'#ffffff');
          paint.addColorStop(1,'#9ad7ff00');
          ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=1-u**3;
          ctx.strokeStyle=paint;
          ctx.lineWidth=5;
          ctx.lineCap='round';
          ctx.beginPath();
          ctx.moveTo(x,y);
          ctx.lineTo(x-d[0]/n*tail,y-d[1]/n*tail);
          ctx.stroke();
          halo(ctx,x,y,26,'#ffffff');
        }),spray({seed:seed+330+i,t0,t1:t0+.8,count:18,at,speed:[5,40],gravity:60,life:[.4,.9],size:[2,5],
          colors:[...colors,'#ffffff'],shape:'star',twinkle:.7}));
        if(i%3===0) cues.push([t0,'whoosh']);
      }
    },
    lanterns(S) {
      const n=floor(vw/36);
      sky.add(custom(S,length,(ctx,time)=>{
        for(let k=0;k<n;k++) {
          const r=c=>noise(seed+400,k,c), age=time-S-2.6*r(0);
          if(age<0) continue;
          const s=13+17*r(1), x=vw*(.02+.96*r(2))+22*sin(age*(.6+.5*r(3))+tau*r(4));
          const y=ground+30+90*r(5)-(50+75*r(6))*age*(s/30+.5);
          const lit=min(1,age*2.5)*(.8+.2*sin(time*(8+6*r(7))+tau*r(8)));
          ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=.75*lit;
          halo(ctx,x,y,s*3.4,'#ffa53d');
          ctx.globalCompositeOperation='source-over';
          ctx.globalAlpha=min(1,age*2.5);
          ctx.fillStyle='#ffcf70';
          ctx.beginPath();
          ctx.moveTo(x-s*.42,y-s*.8);
          ctx.quadraticCurveTo(x-s*.72,y,x-s*.5,y+s*.75);
          ctx.lineTo(x+s*.5,y+s*.75);
          ctx.quadraticCurveTo(x+s*.72,y,x+s*.42,y-s*.8);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle='#fff4c4';
          ctx.beginPath();
          ctx.ellipse(x,y+s*.18,s*.3,s*.42,0,0,tau);
          ctx.fill();
          ctx.fillStyle='#b9552a';
          ctx.fillRect(x-s*.5,y+s*.72,s,s*.14);
        }
      }));
      cues.push([S,'shimmer'],[S+1.3,'chime']);
    },
    dragon(S) {
      const at=time=>{
        const u=span(time,S,S+2.9);
        return [-300+(vw+600)*u,vh*.3+vh*.07*sin(u*tau*1.15)];
      };
      mid.add(custom(S,S+2.9,(ctx,time)=>{
        const [x,y]=at(time), [p,q]=at(time+.03);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(atan2(q-y,p-x)*.6);
        ctx.scale(1,1+.05*sin(time*14));
        stamp(ctx,'dragon',0,0,470);
        ctx.restore();
      }));
      front.add(spray({seed:seed+500,t0:S,t1:S+2.9,count:330,at:time=>{ const [x,y]=at(time); return [x+150,y-30]; },
        speed:[30,190],angle:[PI*.7,PI*1.3],gravity:110,life:[.6,1.4],size:[2.2,4.4],
        colors:['#ffb347','#ff7b5c','#ffe27a','#ff9ec4'],shape:'spark',trail:.07,twinkle:.4}),
        spray({seed:seed+501,t0:S,t1:S+2.9,count:70,at,speed:[10,60],gravity:60,life:[.8,1.6],size:[3,7],
          colors:[...gold,'#ff9ec4'],shape:'star',twinkle:.7}));
      cues.push([S,'whoosh'],[S+1.4,'whoosh']);
    },
    rocket(S) {
      const rx=cx+285, wide=112, tall=wide*cells.get('rocket').h/cells.get('rocket').w;
      const lift=time=>-620*max(0,time-S-.4)**2.3;
      const base=time=>[rx+(time>S&&time<S+.5?2.5*sin(time*60):0),ground+lift(time)];
      mid.add(custom(0,S+2.2,(ctx,time)=>{
        const [x,y]=base(time);
        stamp(ctx,'rocket',x,y-tall/2,wide);
      }));
      front.add(
        spray({seed:seed+600,t0:S+.08,t1:S+2.1,count:300,at:base,speed:[220,480],angle:[PI*.42,PI*.58],
          life:[.18,.42],size:[4,9],colors:['#fff6c8','#ffb347','#7ffaff'],shape:'glow'}),
        spray({seed:seed+601,t0:S+.05,t1:S+1,count:46,at:[rx,ground],speed:[60,260],angle:[PI,tau],drag:2.2,
          life:[.9,1.7],size:[18,36],grow:1.5,colors:['#eef3ff','#b9c4dd'],shape:'puff',alpha:.5,fade:1}),
        glow({t0:S+.08,t1:S+2.1,at:base,radius:60,color:'#ffb347',alpha:.8}));
      sky.add(firework({seed:seed+602,t:S+1.72,rise:.06,from:[rx,vh*.2],to:[rx-30,vh*.2],colors:['#7ffaff','#ffffff'],
        pattern:'star',power:1.5,count:220}));
      cues.push([S,'thrusters'],[S+1.78,'burst',2]);
    },
    saucer(S) {
      const at=time=>{
        const u=span(time,S,S+3.3);
        const x=u<.3?-220+(cx+220)*outCubic(u/.3):u<.74?cx+70*sin((u-.3)*14):cx+(vw+300-cx)*((u-.74)/.26)**2;
        return [x,vh*.19+20*sin(time*4.4)];
      };
      const hover=time=>smooth(span(time,S+.95,S+1.2))*(1-smooth(span(time,S+2.2,S+2.45)));
      mid.add(custom(S,S+3.3,(ctx,time)=>{
        const [x,y]=at(time), on=hover(time);
        if(on>0) {
          ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=.3*on*(.8+.2*sin(time*24));
          ctx.fillStyle='#7ffaff';
          ctx.beginPath();
          ctx.moveTo(x-46,y+30);
          ctx.lineTo(x-190,ground);
          ctx.lineTo(x+190,ground);
          ctx.lineTo(x+46,y+30);
          ctx.fill();
          ctx.globalCompositeOperation='source-over';
          ctx.globalAlpha=1;
        }
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(.1*sin(time*3.7));
        stamp(ctx,'saucer',0,0,310);
        ctx.restore();
      }));
      front.add(spray({seed:seed+700,t0:S+1,t1:S+2.3,count:150,at:time=>{ const [x,y]=at(time); return [x,y+34]; },
        speed:[20,150],angle:[PI*.2,PI*.8],gravity:330,life:[.8,1.5],size:[3,7],colors:[...colors,...gold],
        shape:'star',twinkle:.6}));
      cues.push([S,'hum'],[S+1,'shimmer']);
    },
    fireflies(S,figure='star') {
      const n=230, mark=[figure==='star'?vw*.21:vw*.79,vh*.4], reach=min(vh*.23,vw*.16);
      sky.add(custom(0,length,(ctx,time)=>{
        const join=smooth(span(time,S+.2,S+1.5))*(1-smooth(span(time,S+3.5,S+4.4)));
        ctx.globalCompositeOperation='lighter';
        for(let k=0;k<n;k++) {
          const r=c=>noise(seed+800,k,c);
          const wx=38*sin(time*(.6+r(0))+tau*r(1)), wy=28*cos(time*(.8+r(2))+tau*r(3));
          const [ox,oy]=outline(figure,k/n);
          const x=(vw*r(4)+wx)*(1-join)+(mark[0]+ox*reach+wx*.12)*join;
          const y=(vh*(.04+.62*r(5))+wy)*(1-join)+(mark[1]+oy*reach+wy*.12)*join;
          ctx.globalAlpha=min(1,time*1.5)*(.35+.55*join)*(.55+.45*sin(time*(3+5*r(6))+tau*r(7)));
          halo(ctx,x,y,7+7*r(8)+5*join,['#d8ff7a','#fff59a','#9dffb0'][k%3]);
        }
      }));
      cues.push([S+1.4,'chime']);
    },
    hearts(S) {
      special.fireflies(S,'heart');
      front.add(spray({seed:seed+900,t0:S,t1:S+3.4,count:170,at:[0,-30],speed:[20,70],angle:[PI*.4,PI*.6],
        gravity:42,drag:.5,sway:34,life:[3.2,5],size:[6,12],colors:['#ffb7d5','#ffffff','#ffe27a','#ff8fb3'],
        shape:'petal',fade:4,init:(k,r)=>({x:vw*r(40),y:-40*r(41)})}));
      cues.push([S,'shimmer']);
    },
    aurora(S) {
      const veils=['#62ffb0','#4fe0ff','#b58cff'];
      sky.add(custom(S,length,(ctx,time,u)=>{
        const on=min(1,u*5)*(1-span(u,.92,1));
        ctx.globalCompositeOperation='lighter';
        veils.forEach((color,b)=>{
          const sheet=strip(color);
          for(let x=0;x<vw;x+=14) {
            const top=vh*(.05+.07*b)+44*sin(x*.004+time*.55+b*2)+24*sin(x*.011-time*.8+b);
            const tall=vh*.3*(.55+.45*sin(x*.007+time*.9+b*1.7));
            ctx.globalAlpha=on*(.3+.2*sin(x*.02+time*2.2+b));
            if(sheet) ctx.drawImage(sheet,x,top,15,tall);
            else { ctx.fillStyle=color; ctx.fillRect(x,top,15,tall); }
          }
        });
      }),spray({seed:seed+1000,t0:S,t1:S+3.2,count:150,at:[0,0],speed:[10,40],angle:[PI*.4,PI*.6],gravity:26,
        sway:22,life:[3,4.6],size:[2.5,5.5],colors:['#ffffff','#d7f6ff'],shape:'snow',fade:4,
        init:(k,r)=>({x:vw*r(40),y:-30*r(41)})}));
      cues.push([S,'shimmer']);
    },
    whale(S) {
      const at=time=>{
        const u=span(time,S,S+2.4);
        return [cx-680+1280*u,vh+190-vh*.82*hop(u)];
      };
      mid.add(custom(S,S+2.4,(ctx,time)=>{
        const [x,y]=at(time), [p,q]=at(time+.02);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(max(-.9,min(.9,atan2(q-y,p-x))));
        stamp(ctx,'whale',0,0,540);
        ctx.restore();
      }));
      for(const [t,x] of [[S+.18,cx-590],[S+2.2,cx+500]]) {
        front.add(spray({seed:seed+1100+floor(t*10),t0:t,count:130,at:[x,vh],speed:[320,900],angle:[-PI*.82,-PI*.18],
          gravity:1000,life:[.8,1.6],size:[3,7.5],colors:['#d9fcff','#8fe6ff','#ffffff'],shape:'drop'}),
          ring({t,life:.7,at:[x,vh-8],r:[30,300],color:'#d9fcff',width:5,flat:.2}));
        cues.push([t,'splash']);
      }
      front.add(spray({seed:seed+1102,t0:S+1,t1:S+1.5,count:70,at:time=>{ const [x,y]=at(time); return [x+70,y-70]; },
        speed:[260,520],angle:[-PI*.62,-PI*.38],gravity:820,life:[.6,1.1],size:[2.5,5.5],
        colors:['#ffffff','#bff3ff'],shape:'drop'}));
    },
  };
  programme.forEach((name,i)=>special[name](OPEN+1+i*3.1));
  cues.sort((a,b)=>a[0]-b[0]);

  function part(ctx,key,f0,f1,x,y,w,tall) {
    const c=cells.get(key), img=sheetOf(key);
    if(img?.naturalWidth) ctx.drawImage(img,c.x,c.y+c.h*f0,c.w,c.h*(f1-f0),x,y,w,tall);
  }
  function sprites(ctx,time) {
    // Ledge and chest.
    const W=680, ledge=cells.get(id), tall=W*ledge.h/ledge.w;
    stamp(ctx,id,cx,ground-deck[id]*W/500+tall/2,W);
    const open=outBack(span(time,OPEN,OPEN+.4)), fear=span(time,.5,OPEN)**2*(time<OPEN?1:0);
    const sx=chestX+5*fear*sin(time*72), sy=chestTop+2*fear*sin(time*91);
    const hinge=sy+CH*seam;
    if(open>0) {
      ctx.fillStyle='#2b1606';
      ctx.beginPath();
      ctx.ellipse(sx,hinge+2,CW*.43,20*min(1,open),0,0,tau);
      ctx.fill();
      ctx.globalCompositeOperation='lighter';
      halo(ctx,sx,hinge,CW*.62,'#ffd866');
      ctx.globalCompositeOperation='source-over';
    }
    part(ctx,'chest',seam,1,sx-CW/2,hinge,CW,CH*(1-seam));
    ctx.save();
    ctx.translate(sx-CW*.04*open,hinge-30*open);
    ctx.rotate(-.1*open);
    ctx.scale(1,1-.68*min(1,open));
    part(ctx,'chest',0,seam,-CW/2,-CH*seam,CW,CH*seam);
    ctx.restore();
    // Followers bounce in a wave behind the guide.
    const img=friend(id), high=id==='fox'||id==='robot'||id==='unicorn';
    if(img) for(let i=0;i<parade;i++) {
      const beat=(time*1.15-i*.17)%1, up=time>OPEN?hop(span(beat,0,.55)):0;
      // A narrow screen has room for two on each side of the ledge.
      const right=vw<1300&&i>1;
      const x=right?chestX+175+(i-2)*78:gx-165-i*78, y=ground-(high?120:44)-up*70-9*sin(time*3+i);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(.25*up*(i%2?1:-1));
      if(right) ctx.scale(-1,1);
      ctx.drawImage(img,-64,-64,128,128);
      ctx.restore();
    }
    // The guide crouches as the lid lifts, then jumps for joy.
    let lift=0, pose=0, squash=1;
    const n=(time-OPEN-.1)/1.15, beat=n-floor(n);
    if(n>0&&time<length-.7) {
      if(beat<.56) { const a=beat/.56; lift=170*hop(a); pose=a>.08&&a<.92?4:0; squash=1+.05*hop(a); }
      else if(beat<.72) squash=1-.1*hop((beat-.56)/.16);
    } else if(time>OPEN-.32&&n<=0) squash=1-.09*hop(span(time,OPEN-.32,OPEN+.1));
    const c=cells.get(id+pose), s=sizes[id]*K;
    ctx.save();
    ctx.translate(gx,ground-lift);
    ctx.scale(1/squash,squash);
    stamp(ctx,id+pose,(c.x-c.pivot+c.w/2)*s,(6-c.h/2)*s,c.w*s);
    ctx.restore();
    // Earned stars.
    for(let i=0;i<stars;i++) {
      if(time<prizes[i].t0) continue;
      const [x,y,wide,turn]=prize(i,time);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(turn);
      stamp(ctx,'goldStar',0,0,wide);
      ctx.restore();
    }
  }

  return {
    duration:length,cues,programme,open:OPEN,mouth,
    // A tap in the sky sends up one more shell. The scene stays replayable:
    // each one is an ordinary effect with a fixed birth time.
    launch(x,y,time) {
      if(time<OPEN+.4||time>length-1.6||live.size>=90) return false;
      const k=live.size;
      live.add(firework({seed:seed*13+k*7+floor(time*100),t:time,rise:.5,from:[x+(noise(seed,k,7)-.5)*160,vh+20],
        to:[x,min(y,vh*.62)],colors:[colors[k%colors.length],...gold,'#ffffff'],
        pattern:patterns[floor(noise(seed,k,8)*patterns.length)],power:min(1.15,vh/900),count:150}));
      return true;
    },
    draw(ctx,time) {
      ctx.setTransform?.(...(this.matrix||[1,0,0,1,0,0]));
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=dusk[id]*smooth(span(time,0,1.7));
      ctx.fillStyle='#050a2a';
      ctx.fillRect(0,0,vw,vh);
      ctx.globalAlpha=1;
      const jolt=(1-span(time,OPEN,OPEN+.5))**2*(time>=OPEN?16:0);
      ctx.save();
      ctx.translate(jolt*sin(time*80),jolt*cos(time*67)*.6);
      for(let i=0;i<steps;i++) if(time<lights[i].t0) {
        const [x,y]=lights[i].from;
        ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=min(1,time*3);
        halo(ctx,x,y,34+9*sin(time*5+i),colors[i%colors.length]);
      }
      sky.draw(ctx,time);
      live.draw(ctx,time);
      mid.draw(ctx,time);
      sprites(ctx,time);
      front.draw(ctx,time);
      ctx.restore();
      const veil=max(1-span(time,0,.4),span(time,length-.45,length));
      if(veil>0) {
        ctx.globalAlpha=veil;
        ctx.fillStyle='#081b35';
        ctx.fillRect(0,0,vw,vh);
        ctx.globalAlpha=1;
      }
    },
  };
}

// Opens the show as a modal dialog. `done` runs once, at the natural end or
// when the child continues. The returned function closes it without `done`.
export function celebrate(id,options={},done) {
  const canvas=h('canvas',{'aria-hidden':'true'});
  const skip=h('button',{class:'btn white encore-skip',onclick:finish},tl({fi:'Jatka',en:'Continue'}),'  ›');
  const modal=h('dialog',{class:'encore',dataset:{place:id},'aria-label':tl({fi:'Taso valmis',en:'Level complete'}),
    oncancel:e=>{ e.preventDefault(); finish(); },onkeydown:e=>e.stopPropagation()},canvas,skip);
  const ctx=canvas.getContext('2d');
  document.body.append(modal);
  modal.showModal();
  skip.focus({preventScroll:true});
  let scene,scale=1,vw=1600,frame=0,last,time=0,cue=0,ended=false;
  function resize() {
    const dpr=min(2.5,window.devicePixelRatio||1), w=canvas.clientWidth||1, tall=canvas.clientHeight||1;
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(tall*dpr);
    vw=w>=tall?1600:1000;
    scale=canvas.width/vw;
    // Keep the clock. Only the layout is rebuilt for the new shape.
    scene=finaleScene(id,options,vw,vw*tall/w);
    scene.matrix=[scale,0,0,scale,0,0];
  }
  function tick(now) {
    if(ended) return;
    if(last!=null&&!document.hidden) time+=min(.1,(now-last)/1000);
    last=now;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    scene.draw(ctx,time);
    while(cue<scene.cues.length&&scene.cues[cue][0]<=time) {
      const [at,name,arg]=scene.cues[cue++];
      if(time-at<.25) show[name]?.(arg);
    }
    if(time>=scene.duration) return finish();
    frame=requestAnimationFrame(tick);
  }
  function tap(e) {
    const box=canvas.getBoundingClientRect();
    if(scene.launch((e.clientX-box.left)*vw/box.width,(e.clientY-box.top)*vw/box.width,time)) {
      show.launch();
      setTimeout(()=>{ if(!ended) show.burst(cue); },500);
    }
  }
  function close() {
    ended=true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    if(modal.open) modal.close();
    modal.remove();
  }
  function finish() {
    if(ended) return;
    close();
    done?.();
  }
  if(!ctx) { finish(); return ()=>{}; }
  canvas.addEventListener('pointerdown',tap);
  window.addEventListener('resize',resize);
  resize();
  frame=requestAnimationFrame(tick);
  return ()=>{ if(!ended) close(); };
}
