// The light layer of a crossing. It reads the same timeline, anchors and
// camera as the SVG scene and adds what flat shapes cannot: glow, sparks,
// dust and trails. Times are seconds on the wall clock of the clip.
import { effects, spray, ring, glow, outline, tints, gold, tau } from './fx.js';

const {PI}=Math;
const trails={
  unicorn:{shape:'star',size:[3.4,6.4],gravity:50,life:[.55,1.05],twinkle:.35,light:false,edge:'#8a4fb799',
    colors:['#ff9ecb','#ffd84f','#8fe3ff','#c7a2ff','#ffffff']},
  princess:{shape:'star',size:[2.5,5],gravity:40,life:[.45,.9],twinkle:.5},
  robot:{shape:'glow',size:[1.6,3],gravity:-20,life:[.25,.5]},
  fox:{shape:'petal',size:[3,5.5],gravity:130,life:[.6,1.1],sway:9,light:false},
  penguin:{shape:'snow',size:[2,4.5],gravity:70,life:[.5,1],sway:6,light:false},
};
const dusts={robot:['#cfe6ff','#9fb7d6'],princess:['#ffe9d0','#e9c9b0'],fox:['#e8dcae','#b9a57c'],
  unicorn:['#ffffff','#ffe1f4'],penguin:['#ffffff','#d7f6ff']};

// The light that belongs to each kind of burst a crossing can place.
const waters=['#ffffff','#bff3ff','#7fe3ff'];
function echo(mark,T,id,seed,solid={}) {
  const {kind,start,scale=1}=mark, t0=start*T;
  const value=n=>typeof n==='function'?n(start):n;
  const at=[value(mark.x),value(mark.y)], k=Math.max(.6,scale);
  if(!Number.isFinite(at[0])||!Number.isFinite(at[1])) return [];
  const tint=mark.color||{sparks:'#ffc660',stars:'#ffed82',shards:'#b8e4ff',leaves:'#a7e779'}[kind];
  if(kind==='sparks') return [
    glow({t0,t1:t0+.2,at,radius:u=>(20+26*u)*k,color:tint,alpha:u=>.8*(1-u)}),
    spray({seed,t0,count:Math.round(14*k),at,speed:[70*k,260*k],drag:2.6,gravity:340,life:[.25,.6],
      size:[1.4,2.6],colors:[tint,'#ffffff'],shape:'spark',trail:.05})];
  if(kind==='stars') return [
    glow({t0,t1:t0+.4,at,radius:u=>(26+30*u)*k,color:tint,alpha:u=>.6*(1-u),soft:true}),
    ring({t:t0,life:.36,at,r:[5,44*k],color:tint,width:2.5}),
    spray({seed,t0,count:Math.round(11*k),at,speed:[30*k,150*k],drag:1.8,gravity:-24,life:[.5,1],
      size:[2.4,5.2],colors:[tint,'#ffffff',...gold],shape:'star',twinkle:.7,...solid})];
  if(kind==='shards') return [
    glow({t0,t1:t0+.22,at,radius:u=>(26+40*u)*k,color:'#ffffff',alpha:u=>.75*(1-u),soft:true}),
    spray({seed,t0,count:Math.round(12*k),at,speed:[90*k,300*k],angle:[PI*1.1,PI*1.9],drag:1.6,gravity:560,
      life:[.5,.95],size:[2.6,5],colors:[tint,'#ffffff'],spin:9}),
    spray({seed:seed+1,t0,count:Math.round(12*k),at,speed:[80*k,280*k],drag:3,gravity:300,life:[.25,.6],
      size:[1.3,2.4],colors:['#ffffff',tint],shape:'spark',trail:.04})];
  if(kind==='splash') return [
    ring({t:t0,life:.6,at,r:[8,70*k],color:'#e6fdff',width:3,flat:.2}),
    spray({seed,t0,count:Math.round(18*k),at,speed:[130*k,340*k],angle:[-PI*.8,-PI*.2],gravity:660,
      life:[.5,.95],size:[2,4.4],colors:waters,shape:'drop'}),
    spray({seed:seed+1,t0,count:6,at,speed:[10,60],angle:[PI,tau],drag:2,life:[.5,.9],size:[9,16],
      grow:1.3,colors:['#ffffff','#dff8ff'],shape:'puff',alpha:.38,fade:1})];
  if(kind==='leaves') return [
    spray({seed,t0,count:Math.round(9*k),at,speed:[30,130],angle:[PI*1.05,PI*1.95],gravity:150,drag:1.2,
      life:[.7,1.3],size:[3,5.5],colors:[tint,'#ffd36b','#fff8c4'],shape:'petal',sway:9,light:false})];
  // Dust and smoke.
  return [spray({seed,t0,count:Math.round(6*k),at,speed:[14,70],angle:[PI,tau],drag:2.2,life:[.5,1],
    size:[8*k,15*k],grow:1.3,colors:mark.color?[mark.color,'#ffffff']:dusts[id],shape:'puff',alpha:.42,fade:1})];
}

const confetti=['#ff7aa8','#ffd84f','#7fe0ff','#b9f57a','#c7a2ff','#ffffff'];
// Solid shapes with a rim, so they read in the daylight worlds as well.
const sunny={colors:['#ffc21a','#ffa51a','#fff0a8'],edge:'#a2590099',light:false};
const rosy={colors:['#ff5f9e','#ff8fb8','#ffd0e2'],edge:'#b0155499',light:false};
function flourish(kind,t0,star,feet,seed) {
  // A star or a heart drawn in small shapes above the guide.
  if(kind===0||kind===2) {
    const shape=kind?'heart':'star', n=30;
    return [spray({seed,t0,count:n,at:[star[0],star[1]-30],drag:3.2,gravity:22,life:[.85,1.15],size:kind?[3.6,5.4]:[4,6.4],
      ...(kind?rosy:sunny),shape,spin:2,fade:3,
      init:k=>{ const [x,y]=outline(shape,(k+.5)/n); return {vx:x*250,vy:y*250}; }})];
  }
  // A spiral of stars climbs around the guide.
  if(kind===1) return [spray({seed,t0,t1:t0+.55,count:30,at:feet,life:[.7,.95],size:[3.6,6.4],...sunny,
    shape:'star',fadeIn:.12,fade:3,
    init:(k,r,born)=>{ const a=(born-t0)*19, w=40; return {x:Math.cos(a)*w,y:-4-(born-t0)*30,
      vx:-Math.sin(a)*46,vy:-165}; }})];
  // Two paper cannons, one on each side.
  return [-1,1].map(side=>spray({seed:seed+side,t0,count:24,at:[feet[0]+side*46,feet[1]-4],speed:[200,440],
    angle:side<0?[-PI*.56,-PI*.36]:[-PI*.64,-PI*.44],drag:1.6,gravity:520,life:[.85,1.35],size:[3.2,5.8],
    colors:confetti,shape:'confetti',spin:10,sway:5,light:false}));
}

export function crossFx(c,{gap=302,marks=[]}={}) {
  const {timeline,id,dy,seed}=c, T=timeline.total/1000, colors=tints[id];
  const win=name=>timeline[name].map(x=>x*T);
  const still=sec=>timeline.warp(Math.min(1,sec/T));
  const pin=sec=>{ const p=c.anchor(c.powerKey,still(sec)); return [p.x,p.y]; };
  const body=sec=>{ const p=c.point(still(sec)); return [p.x-8,p.y-34]; };
  const [,charged]=win('power'), [,acted]=win('act'), [hit]=win('hit');
  const [leave,arrive]=win('cross'), [landed]=win('land');
  const mark=c.origin(timeline.hit[0]), at=[mark.x,mark.y];
  const base=seed*97+c.step*13+7;
  const fx=effects();
  // Additive light vanishes against a bright sky, so the daylight worlds
  // draw their stars as solid shapes with a rim.
  const solid=id==='unicorn'||id==='fox'?{light:false,edge:'#a2590099',twinkle:.3}:{};

  // The answer lands in the tool and stays as a charge until the deed.
  fx.add(
    ring({t:charged-.03,life:.4,at:pin,r:[5,48],color:colors[0],width:3}),
    spray({seed:base,t0:charged-.02,count:16,at:pin,speed:[40,150],gravity:70,life:[.35,.7],
      size:[2.5,5],colors:[...gold,colors[0]],shape:'star',twinkle:.5,...solid}),
    glow({t0:charged-.08,t1:acted,at:pin,radius:u=>22+7*Math.sin(u*26),color:colors[0],
      alpha:u=>.75*Math.min(1,u*8)*(1-u**4)}),
    spray({seed:base+1,t0:charged,t1:Math.max(charged+.05,acted-.12),count:22,at:pin,life:[.28,.42],
      size:[1.4,2.6],colors,shape:'glow',fadeIn:.3,
      init:(k,r)=>{ const a=tau*r(20), d=26+22*r(21); return {x:Math.cos(a)*d,y:Math.sin(a)*d,
        vx:-Math.cos(a)*d*2.6,vy:-Math.sin(a)*d*2.6}; }}));

  // Contact. The amount of light and debris follows the kind of exit.
  const exit=c.entry.exit, heavy=exit==='broken', firm=exit==='opened'||exit==='moved';
  const magic=exit==='transformed'||exit==='befriended';
  fx.add(
    glow({t0:hit,t1:hit+.24,at,radius:u=>(heavy?70:44)+60*u,color:colors[0],alpha:u=>.85*(1-u)}),
    ring({t:hit,life:heavy?.5:.38,at,r:[8,heavy?105:62],color:'#ffffff',width:heavy?5:3}),
    spray({seed:base+2,t0:hit,count:heavy?40:firm?22:12,at,speed:[90,heavy?400:260],drag:3,gravity:320,
      life:[.3,.75],size:[1.6,3],colors:[...colors,'#ffffff'],shape:'spark',trail:.05}),
    (heavy||firm)&&spray({seed:base+3,t0:hit,count:heavy?12:8,at:[at[0],at[1]+18],speed:[20,90],
      angle:[PI,tau],drag:2.4,life:[.5,1],size:[9,17],grow:1.3,colors:dusts[id],shape:'puff',alpha:.5,fade:1}),
    (magic||exit==='bypassed')&&spray({seed:base+4,t0:hit,count:magic?44:16,at,speed:[30,170],drag:1.6,
      gravity:-36,life:[.6,1.25],size:[2.5,6],colors:[...colors,...gold],shape:'star',twinkle:.7,...solid}));

  marks.forEach((mark,i)=>fx.add(echo(mark,T,id,base+40+i*3,solid)));

  // A trail that belongs to the guide, strongest in mid-crossing.
  const trail=trails[id];
  fx.add(spray({seed:base+5,t0:leave+.05,t1:arrive,count:Math.round(46*(arrive-leave)),at:body,
    speed:[6,42],angle:[.1*PI,1.1*PI],colors:id==='fox'?['#8fdc6a','#d7f28c','#ffd36b']:colors,...trail}));

  // The star is caught and the feet meet the ledge.
  const star=[gap,dy-62], feet=[gap,dy];
  fx.add(
    ring({t:landed,life:.42,at:star,r:[6,58],color:gold[0],width:3}),
    spray({seed:base+6,t0:landed,count:24,at:star,speed:[70,250],drag:2.6,gravity:260,life:[.35,.8],
      size:[1.6,3],colors:gold,shape:'spark'}),
    spray({seed:base+7,t0:landed+.02,count:9,at:star,speed:[20,110],gravity:60,life:[.5,.9],
      size:[3,6],colors:[...gold,'#ffffff'],shape:'star',twinkle:.6,...solid}),
    ring({t:landed+.05,life:.5,at:feet,r:[12,78],color:'#ffffff',width:3,flat:.24,light:false}),
    spray({seed:base+8,t0:landed+.04,count:10,at:feet,speed:[30,110],angle:[PI*1.05,PI*1.95],drag:2.6,
      life:[.45,.85],size:[8,14],grow:1.2,colors:dusts[id],shape:'puff',alpha:.45,fade:1}));

  // An answer that was right first time gets one of four flourishes. The
  // seed already counts the steps, so two landings in a row never look alike.
  if(c.firstTry) fx.add(flourish(seed%4,landed+.08,star,feet,base+30));

  // A run of clean answers adds a fountain. The payout does not change.
  if(c.streak>=2) fx.add(spray({seed:base+9,t0:landed+.1,t1:landed+.45,count:18*Math.min(4,c.streak),
    at:feet,speed:[220,470],angle:[-PI*.68,-PI*.32],gravity:520,life:[.7,1.2],size:[3,6],
    colors:[...colors,...gold],shape:'star',twinkle:.5,...solid}));

  // The last landing calls the world to the party that follows.
  if(timeline.finale) {
    const [begin,end]=win('finale');
    for(let i=0;i<3;i++) fx.add(spray({seed:base+20+i,t0:begin+.1+i*.22,t1:end-.2,count:60,
      at:[gap-70+70*i,dy-4],speed:[260,520],angle:[-PI*.6,-PI*.4],gravity:560,life:[.7,1.3],
      size:[2,4],colors:[...colors,...gold],shape:'spark',trail:.05}));
  }
  return fx;
}

// One canvas over the lesson strip. `draw` follows the clip's own clock.
// After the last frame the remaining sparks are allowed to fall and fade.
export function fxCanvas(host) {
  const canvas=document.createElement('canvas');
  canvas.className='fx-layer';
  canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  const ctx=canvas.getContext?.('2d');
  let frame=0;
  function wipe() {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
  }
  function paint(clip,t,extra=0) {
    const dpr=Math.min(3,window.devicePixelRatio||1);
    const w=Math.round(canvas.clientWidth*dpr), hgt=Math.round(canvas.clientHeight*dpr);
    if(!w||!hgt) return;
    if(canvas.width!==w||canvas.height!==hgt) { canvas.width=w; canvas.height=hgt; }
    wipe();
    const k=w/960, v=clip.view(t);
    ctx.setTransform(k*v.zoom,0,0,k*v.zoom,k*(v.tx+v.left*v.zoom),k*(v.ty+v.floor*v.zoom));
    clip.fx.draw(ctx,t*clip.ms/1000+extra);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame=0;
  }
  return {
    canvas,
    // `after` paints a fixed moment past the end of the clip, for inspection.
    draw(clip,t,after) {
      if(!ctx||!clip.fx) return;
      stop();
      paint(clip,t,after||0);
      if(t<1||after!==undefined) return;
      const began=performance.now();
      const tail=now=>{
        const extra=(now-began)/1000;
        if(clip.ms/1000+extra>clip.fx.end) return wipe();
        paint(clip,1,extra);
        frame=requestAnimationFrame(tail);
      };
      frame=requestAnimationFrame(tail);
    },
    clear() { stop(); if(ctx) wipe(); },
    dispose() { stop(); canvas.remove(); },
  };
}
