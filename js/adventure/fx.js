// Light and particle effects on a Canvas layer. Every particle is a closed
// form of time and seed. Nothing is stored between frames, so a scene can be
// scrubbed, replayed, cancelled or sampled in a test and always looks the same.
const {sin,cos,PI,exp,min,max,atan2,floor,sqrt}=Math;
export const tau=2*PI;
export const clamp=x=>max(0,min(1,x));
export const span=(t,a,b)=>clamp((t-a)/(b-a));
export const smooth=x=>x*x*(3-2*x);
export const outCubic=x=>1-(1-x)**3;
export const outBack=(x,s=1.70158)=>x<=0?0:x>=1?1:1+(s+1)*(x-1)**3+s*(x-1)**2;
export const hop=x=>4*x*(1-x);

// One guide, one family of colours. Gold and white belong to every reward.
export const tints={
  robot:['#7ffaff','#4fb8ff','#b9a2ff','#ffffff'],
  princess:['#ffd677','#ff9ec4','#ffb36b','#fff3c4'],
  fox:['#b4ff98','#ffe27a','#ffb14a','#eaffd0'],
  unicorn:['#ff9ad5','#9ad7ff','#c9a6ff','#a8ffcf','#ffe27a'],
  penguin:['#adf3ff','#7fd0ff','#e2d4ff','#ffffff'],
};
export const gold=['#ffe27a','#ffc53d','#fff6c8'];

export function noise(seed,k,channel=0) {
  let x=Math.imul(seed|0,0x9e3779b1)^Math.imul((k+1)|0,0x85ebca6b)^Math.imul((channel+1)|0,0xc2b2ae35);
  x^=x>>>16; x=Math.imul(x,0x7feb352d); x^=x>>>15; x=Math.imul(x,0x846ca68b); x^=x>>>16;
  return (x>>>0)/4294967296;
}
const pick=(v,r)=>Array.isArray(v)?v[0]+(v[1]-v[0])*r:v;
const where=(p,t)=>typeof p==='function'?p(t):p;
const value=(v,u)=>typeof v==='function'?v(u):v;

// A soft disc per colour is drawn once and reused for every glowing mote.
const discs=new Map();
function disc(color,soft) {
  const key=color+(soft?'~':'');
  if(discs.has(key)) return discs.get(key);
  let sheet=null;
  const el=typeof document!=='undefined'&&document.createElement?.('canvas');
  if(el?.getContext) {
    el.width=el.height=64;
    const g=el.getContext('2d'), paint=g.createRadialGradient(32,32,0,32,32,32);
    // A hard disc has a white core for motes. A soft one is a wash of light.
    if(soft) {
      paint.addColorStop(0,color+'cc');
      paint.addColorStop(.35,color+'55');
    } else {
      paint.addColorStop(0,'#ffffff');
      paint.addColorStop(.2,color);
      paint.addColorStop(.5,color+'55');
    }
    paint.addColorStop(1,color+'00');
    g.fillStyle=paint;
    g.fillRect(0,0,64,64);
    sheet=el;
  }
  discs.set(key,sheet);
  return sheet;
}
export function halo(ctx,x,y,r,color,soft=false) {
  const sheet=disc(color,soft);
  if(sheet) ctx.drawImage(sheet,x-r,y-r,2*r,2*r);
  else {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r*.4,0,tau);
    ctx.fill();
  }
}

function glint(ctx,s) {
  ctx.beginPath();
  ctx.moveTo(0,-s);
  ctx.quadraticCurveTo(s*.12,-s*.12,s*.75,0);
  ctx.quadraticCurveTo(s*.12,s*.12,0,s);
  ctx.quadraticCurveTo(-s*.12,s*.12,-s*.75,0);
  ctx.quadraticCurveTo(-s*.12,-s*.12,0,-s);
  ctx.fill();
}
function heart(ctx,s) {
  ctx.beginPath();
  ctx.moveTo(0,s*.9);
  ctx.bezierCurveTo(-s*1.5,-s*.2,-s*.7,-s*1.2,0,-s*.4);
  ctx.bezierCurveTo(s*.7,-s*1.2,s*1.5,-s*.2,0,s*.9);
  ctx.fill();
}
// A darker rim keeps a pale shape readable against a bright daytime sky.
function rim(ctx,s,edge) {
  ctx.strokeStyle=edge;
  ctx.lineWidth=max(.6,s*.16);
  ctx.lineJoin='round';
  ctx.stroke();
}
const lights=new Set(['glow','spark','star','heart']);

// `spray` covers bursts (t1 equals t0) and streams (particles born from t0
// to t1 at a moving point). `init` may displace or aim a single particle.
export function spray(o) {
  const {seed=1,t0,t1=t0,count,at=[0,0],angle=[0,tau],speed=[40,120],gravity=0,drag=0,life=[.5,1],
    size=[2,4],colors=['#ffffff'],shape='glow',spin=4,sway=0,grow=0,twinkle=0,trail=.045,
    init,alpha=1,fadeIn=.08,fade=2,jitter=.03,edge}=o;
  const light=o.light??lights.has(shape);
  const end=t1+(Array.isArray(life)?life[1]:life)+jitter;
  return {start:t0,end,draw(ctx,time) {
    ctx.globalCompositeOperation=light?'lighter':'source-over';
    for(let k=0;k<count;k++) {
      const r=c=>noise(seed,k,c);
      const born=t1>t0?t0+(t1-t0)*(k+r(0))/count:t0+jitter*r(0);
      const age=time-born, L=pick(life,r(1));
      if(age<0||age>=L) continue;
      const u=age/L;
      let [x,y]=where(at,born);
      const a=pick(angle,r(2)), v=pick(speed,r(3));
      let vx=cos(a)*v, vy=sin(a)*v;
      if(init) {
        const s=init(k,r,born);
        if(s.x!=null) { x+=s.x; y+=s.y; }
        if(s.vx!=null) { vx=s.vx; vy=s.vy; }
      }
      const slow=drag?exp(-drag*age):1, f=drag?(1-slow)/drag:age;
      const px=x+vx*f+(sway?sway*sin(age*(3+4*r(4))+tau*r(5)):0);
      const py=y+vy*f+(drag?gravity*(age-f)/drag:gravity*age*age/2);
      const wx=vx*slow, wy=vy*slow+(drag?gravity*(1-slow)/drag:gravity*age);
      let op=alpha*min(1,u/fadeIn)*(1-u**fade);
      if(twinkle) op*=1-twinkle*(.5+.5*sin(time*(17+15*r(6))+tau*r(7)));
      if(op<=.004) continue;
      const s=pick(size,r(8))*(1+grow*u);
      const color=colors[floor(r(9)*colors.length)%colors.length];
      ctx.globalAlpha=min(1,op);
      if(shape==='glow'||shape==='puff'||shape==='snow') {
        halo(ctx,px,py,s*(shape==='glow'?3:2),color);
        continue;
      }
      if(shape==='spark') {
        ctx.strokeStyle=color;
        ctx.lineWidth=s;
        ctx.lineCap='round';
        ctx.beginPath();
        ctx.moveTo(px-wx*trail,py-wy*trail);
        ctx.lineTo(px,py);
        ctx.stroke();
        halo(ctx,px,py,s*2.4,color);
        continue;
      }
      ctx.save();
      ctx.translate(px,py);
      ctx.fillStyle=color;
      const turn=tau*r(10)+spin*age*(r(11)-.5)*2;
      if(shape==='drop') {
        ctx.rotate(atan2(wy,wx)+PI/2);
        ctx.beginPath();
        ctx.ellipse(0,0,s*.55,s*1.5,0,0,tau);
        ctx.fill();
        ctx.fillStyle='#ffffff';
        ctx.globalAlpha*=.7;
        ctx.beginPath();
        ctx.arc(-s*.15,-s*.5,s*.22,0,tau);
        ctx.fill();
      } else if(shape==='star') {
        halo(ctx,0,0,s*1.7,color);
        ctx.rotate(turn);
        glint(ctx,s);
        if(edge) rim(ctx,s,edge);
      } else if(shape==='heart') {
        ctx.rotate(.3*sin(turn));
        heart(ctx,s);
        if(edge) rim(ctx,s,edge);
      } else if(shape==='confetti') {
        ctx.rotate(turn);
        ctx.scale(1,cos(age*(7+9*r(12))+tau*r(13)));
        ctx.fillRect(-s,-s*.55,2*s,s*1.1);
      } else if(shape==='petal') {
        ctx.rotate(turn+.9*sin(age*3+tau*r(12)));
        ctx.beginPath();
        ctx.ellipse(0,0,s,s*.5,0,0,tau);
        ctx.fill();
      } else if(shape==='bubble') {
        ctx.strokeStyle=color;
        ctx.lineWidth=max(1,s*.12);
        ctx.beginPath();
        ctx.arc(0,0,s,0,tau);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-s*.35,-s*.35,s*.18,0,tau);
        ctx.fill();
      } else {
        ctx.rotate(turn);
        ctx.beginPath();
        ctx.moveTo(-s,-s*.6);
        ctx.lineTo(s*.8,-s);
        ctx.lineTo(s*.3,s);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }};
}

// An expanding ring. `flat` below 1 lays it on the ground.
export function ring({t,life=.45,at,r=[8,70],color='#ffffff',width=4,flat=1,light=true}) {
  return {start:t,end:t+life,draw(ctx,time) {
    const u=span(time,t,t+life), [x,y]=where(at,time), radius=r[0]+(r[1]-r[0])*outCubic(u);
    ctx.globalCompositeOperation=light?'lighter':'source-over';
    const fade=(1-u)**1.6, wide=max(.5,width*(1-.7*u));
    ctx.strokeStyle=color;
    ctx.beginPath();
    ctx.ellipse(x,y,radius,radius*flat,0,0,tau);
    // A wide faint stroke under a narrow bright one reads as a soft shock wave.
    ctx.globalAlpha=fade*.25;
    ctx.lineWidth=wide*3.6;
    ctx.stroke();
    ctx.globalAlpha=fade;
    ctx.lineWidth=wide;
    ctx.stroke();
  }};
}

// A soft light that follows a point. Radius and alpha may be functions of
// progress through the window.
export function glow({t0,t1,at,radius=30,color='#ffffff',alpha=1,soft=false}) {
  return {start:t0,end:t1,draw(ctx,time) {
    const u=span(time,t0,t1), [x,y]=where(at,time);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(value(alpha,u));
    halo(ctx,x,y,max(.1,value(radius,u)),color,soft);
  }};
}

// A line of light between two moving points, with a white core.
export function beam({t0,t1,from,to,color='#ffffff',width=6,alpha=1}) {
  return {start:t0,end:t1,draw(ctx,time) {
    const u=span(time,t0,t1), [x,y]=where(from,time), [p,q]=where(to,time), a=clamp(value(alpha,u));
    ctx.globalCompositeOperation='lighter';
    ctx.lineCap='round';
    for(const [w,c,k] of [[width*2.6,color,.22],[width,color,.7],[width*.35,'#ffffff',1]]) {
      ctx.globalAlpha=a*k;
      ctx.strokeStyle=c;
      ctx.lineWidth=w;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(p,q);
      ctx.stroke();
    }
  }};
}

// Slowly turning rays behind a treasure.
export function rays({t0,t1,at,count=14,inner=20,outer=260,color='#ffe27a',alpha=1,turn=.25}) {
  return {start:t0,end:t1,draw(ctx,time) {
    const u=span(time,t0,t1), [x,y]=where(at,time), a=clamp(value(alpha,u)), reach=value(outer,u);
    ctx.globalCompositeOperation='lighter';
    const paint=ctx.createRadialGradient(x,y,inner,x,y,max(inner+1,reach));
    paint.addColorStop(0,color);
    paint.addColorStop(.35,color+'66');
    paint.addColorStop(1,color+'00');
    ctx.fillStyle=paint;
    for(let i=0;i<count;i++) {
      const dir=i*tau/count+time*turn*(i%2?1:-.6), wide=tau/count*(i%2?.16:.27);
      ctx.globalAlpha=a*(i%2?.34:.22);
      ctx.beginPath();
      ctx.moveTo(x+cos(dir)*inner,y+sin(dir)*inner);
      ctx.lineTo(x+cos(dir-wide)*reach,y+sin(dir-wide)*reach);
      ctx.lineTo(x+cos(dir+wide)*reach,y+sin(dir+wide)*reach);
      ctx.closePath();
      ctx.fill();
    }
  }};
}

export const custom=(start,end,draw)=>({start,end,draw(ctx,time) {
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;
  draw(ctx,time,span(time,start,end));
}});

// Unit outlines for shaped bursts. `m` runs from 0 to 1 around the figure.
export function outline(shape,m) {
  if(shape==='heart') {
    const a=m*tau;
    return [16*sin(a)**3/17,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/17];
  }
  const n=m*10, i=floor(n), f=n-i;
  const corner=j=>{
    const a=j*tau/10-PI/2, d=j%2?.45:1;
    return [cos(a)*d,sin(a)*d];
  };
  const [x,y]=corner(i), [p,q]=corner(i+1);
  return [x+(p-x)*f,y+(q-y)*f];
}

export const patterns=['peony','ring','star','willow','double','heart'];
// A shell climbs with a tail of embers, then opens into a pattern.
export function firework({seed=1,t,from,to,rise=.75,colors=gold,pattern='peony',power=1,count=170}) {
  const path=time=>{
    const u=outCubic(span(time,t,t+rise));
    return [from[0]+(to[0]-from[0])*u+7*sin(u*9+seed),from[1]+(to[1]-from[1])*u];
  };
  const pop=t+rise, S=560*power, willow=pattern==='willow';
  const init=(k,r)=>{
    if(pattern==='star'||pattern==='heart') {
      const [x,y]=outline(pattern,(k+.5)/count), j=.94+.12*r(20);
      return {vx:x*S*j,vy:y*S*j};
    }
    const a=pattern==='ring'||pattern==='double'?k*tau/count:tau*r(21);
    const v=pattern==='ring'?S*(.96+.08*r(22)):pattern==='double'?S*(k%2?1:.55)
      :S*(.25+.75*sqrt(r(22)));
    return {vx:cos(a)*v,vy:sin(a)*v};
  };
  return [
    spray({seed:seed+1,t0:t,t1:pop,count:26,at:path,speed:[5,40],angle:[.2*PI,.8*PI],gravity:160,
      life:[.25,.5],size:[1.2,2.4],colors:gold,shape:'spark'}),
    glow({t0:t,t1:pop,at:path,radius:16,color:gold[0],alpha:.9}),
    glow({t0:pop,t1:pop+.4,at:to,radius:u=>(190+260*u)*power,color:colors[0],alpha:u=>.75*(1-u),soft:true}),
    glow({t0:pop,t1:pop+.18,at:to,radius:u=>(46+40*u)*power,color:'#fff6d8',alpha:u=>.9*(1-u)*(1-u),soft:true}),
    // The whole sky takes the colour of the burst for a moment.
    custom(pop,pop+.3,(ctx,time,u)=>{
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.07*(1-u);
      ctx.fillStyle=colors[0];
      ctx.fillRect(-4000,-4000,9000,9000);
    }),
    spray({seed:seed+2,t0:pop,count,at:to,init,drag:willow?1.1:2.2,gravity:willow?250:130,
      life:willow?[1.7,2.6]:[1.1,1.9],size:[3,5.2],colors:willow?gold:colors,shape:'spark',
      trail:willow?.12:.07,twinkle:.35,fade:willow?1.5:3}),
    spray({seed:seed+3,t0:pop+.3,t1:pop+.9,count:46,at:to,speed:[0,2],life:[.3,.7],size:[3,7],
      colors:['#ffffff',...colors],shape:'star',twinkle:.9,
      init:(k,r)=>{ const a=tau*r(30), d=S*.42*sqrt(r(31)); return {x:cos(a)*d,y:sin(a)*d+50}; }}),
  ];
}

// An ordered set of effects with one draw call per frame.
export function effects() {
  const items=[];
  return {
    add(...more) {
      items.push(...more.flat(3).filter(Boolean));
      return this;
    },
    get end() { return items.reduce((m,item)=>max(m,item.end),0); },
    get size() { return items.length; },
    draw(ctx,time) {
      for(const item of items) {
        if(time<item.start||time>item.end) continue;
        ctx.globalAlpha=1;
        item.draw(ctx,time);
      }
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-over';
    },
  };
}
