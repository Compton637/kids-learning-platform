// The steering plane is normalised to the viewport. Depth 1 crosses the
// player. The course and the renderer use precisely the same gate centres.
import { h } from '../core/dom.js';
import { tl } from '../core/i18n.js';
import { getSettings } from '../core/storage.js';
import { sfx } from '../core/audio.js';
import { stamp, token } from './paint.js';

const tau=Math.PI*2;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const craft={fox:'sun',princess:'dragon',robot:'rocket',unicorn:'unicorn4',penguin:'whale'};
const emblems={fox:'pin3',unicorn:'pin0',princess:'pin1',robot:'pin2',penguin:'pin7'};
export function slalom(id,seed=0,difficulty='normal') {
  const scale=difficulty==='easy' ? .74 : difficulty==='hard' ? 1.15 : 1;
  const pace=difficulty==='easy' ? 1.2 : difficulty==='hard' ? .85 : 1;
  const phase=Object.keys(craft).indexOf(id)*1.32+seed*2.39;
  return Array.from({length:7},(_,i)=>({
    x:.5+(i ? .28*scale : 0)*Math.sin(i*1.52+phase),
    y:.5+(i ? .22*scale : 0)*Math.cos(i*2.14-phase),
    time:2.1+(i*1.4-i*i*.026)*pace,
  }));
}
export function approach(gate,time) {
  return 1/(1+Math.max(-.88,gate.time-time)*1.88);
}
export function through(x,y,gate,w,h) {
  return Math.hypot((x-gate.x)*w,(y-gate.y)*h)<=Math.min(w,h)*.167;
}
export function steer(body,target,dt) {
  // Analytic critically damped spring, preserving momentum across direction changes.
  for(const key of ['x','y']) {
    const v='v'+key, lag=body[key]-target[key], rate=16;
    const c=body[v]+rate*lag, fade=Math.exp(-rate*dt);
    body[key]=target[key]+(lag+c*dt)*fade;
    body[v]=(body[v]-rate*c*dt)*fade;
  }
}

export function chase(id,seed,onReturn) {
  const canvas=h('canvas',{'aria-hidden':'true'});
  const score=h('output',{'aria-live':'polite'},'0 / 7');
  const help=h('strong',null,tl({fi:'Ohjaa tähti renkaiden läpi',en:'Steer the star through the rings'}));
  const skip=h('button',{class:'btn white',onclick:finish},tl({fi:'Jatka',en:'Continue'}),'  ›');
  const modal=h('dialog',{class:'chase',dataset:{place:id},'aria-label':help.textContent,
    oncancel:e=>{e.preventDefault();finish();}},
    canvas,h('div',{class:'sky-hud'},h('div',null,h('span',{innerHTML:token('💎')}),score),help,skip));
  const ctx=canvas.getContext('2d');
  if(!ctx) { onReturn(0); return ()=>{}; }
  document.body.append(modal);
  modal.showModal();
  skip.focus({preventScroll:true});
  const gates=slalom(id,seed,getSettings().gameDifficulty);
  const target={x:.5,y:.5}, body={...target,vx:0,vy:0};
  const held=new Set(), sparks=[], trail=[];
  let w,hgt,unit,frame,last,time=0,next=0,caught=0,revealed=false,ended=false;
  const dust=Array.from({length:125},(_,i)=>[Math.cos(2.4*i),Math.sin(2.4*i),(i*.618)%1]);
  function resize() {
    const dpr=Math.min(2,window.devicePixelRatio||1);
    w=canvas.clientWidth; hgt=canvas.clientHeight; unit=Math.min(w,hgt);
    canvas.width=w*dpr; canvas.height=hgt*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    target.x=clamp((e.clientX-r.left)/w,.05,.95);
    target.y=clamp((e.clientY-r.top)/hgt,.12,.92);
  }
  function keys(e) {
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    if(e.type==='keydown') held.add(e.key);
    else held.delete(e.key);
  }
  function resetClock() { last=undefined; held.clear(); }
  function stop() {
    ended=true;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    window.removeEventListener('blur',resetClock);
    document.removeEventListener('visibilitychange',resetClock);
    modal.close();
    modal.remove();
  }
  function finish() {
    if(ended) return;
    stop();
    onReturn(caught);
  }
  function shower(x,y,n) {
    for(let i=0;i<n;i++) {
      const speed=(.12+Math.random()*.49)*unit;
      sparks.push({x,y,vx:Math.cos(i*2.4)*speed,vy:Math.sin(i*2.4)*speed,
        life:.38+Math.random()*.44,tint:i%3?'#ffe9a7':'#70f6ff'});
    }
  }
  function hoop(gate,i) {
    const z=approach(gate,time), r=unit*.149*z;
    const x=(.5+(gate.x-.5)*z)*w, y=(.5+(gate.y-.5)*z)*hgt;
    ctx.save();
    ctx.translate(x,y);
    ctx.globalAlpha=clamp(z*3-.19,0,1)*clamp(2-z,0,1);
    ctx.rotate(time*(i%2?.54:-.54));
    const bands=ctx.createRadialGradient(0,0,0,0,0,r*1.21);
    for(const [f,color] of [[0,'#1ccfff35'],[.7,'#81ffff35'],[.78,'#ffc9467a'],
      [.805,'#fffada'],[.83,'#d78425'],[.86,'#fff6b8'],[.88,'#81400f'],[1,'#ffd64b00']])
      bands.addColorStop(f,color);
    ctx.fillStyle=bands;
    ctx.fillRect(-1.22*r,-1.22*r,2.44*r,2.44*r);
    ctx.strokeStyle='#ffeca7';
    ctx.lineWidth=Math.max(1,r*.012);
    ctx.beginPath(); ctx.arc(0,0,r*1.09,0,tau); ctx.stroke();
    ctx.fillStyle='#fffbda';
    for(let j=0;j<20;j++) {
      ctx.rotate(tau/20);
      const a=j%5?.046:.143;
      ctx.beginPath();ctx.moveTo(-a*r*.38,r*1.083);ctx.lineTo(0,r*(1.08-a));
      ctx.lineTo(a*r*.38,r*1.083);ctx.lineTo(0,r*(1.08+a));ctx.fill();
    }
    ctx.rotate(-time*(i%2?.54:-.54));
    stamp(ctx,'pin13',0,0,r*.54);
    ctx.restore();
  }
  // A faint fixed sight shows where the nearest ring will reach the
  // steering plane. It becomes a comet flare as soon as the star lines up.
  function sight(gate) {
    const ready=through(body.x,body.y,gate,w,hgt);
    ctx.save();
    ctx.translate(w*gate.x,hgt*gate.y);
    ctx.rotate(-time*.9);
    ctx.strokeStyle=ready?'#8bffed':'#ffe6acb3';
    ctx.lineWidth=unit*.003;
    for(let i=0;i<4;i++) {
      ctx.rotate(tau/4);
      ctx.beginPath();ctx.arc(0,0,unit*.164,-.31,.31);ctx.stroke();
    }
    ctx.restore();
  }

  // The seven sockets live outside the course. Move this same emblem to
  // centre stage once the last captured star has reached its socket.
  function crest(age) {
    const entry=1-(1-clamp((age-.54)*2.25,0,1))**3;
    const r=unit*(.064+.176*entry);
    const x=(w-unit*.106)*(1-entry)+w*.5*entry;
    const y=(hgt-unit*.108)*(1-entry)+hgt*.48*entry;
    ctx.save();
    if(entry>0) {
      ctx.fillStyle='rgba(2,12,35,'+(.61*entry)+')';
      ctx.fillRect(0,0,w,hgt);
    }
    ctx.strokeStyle='#ffedb9'; ctx.lineWidth=unit*.002;
    ctx.fillStyle='#06132f80';
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.stroke();
    stamp(ctx,emblems[id],x,y,r*1.38);
    for(const [i,gate] of gates.entries()) {
      const angle=tau*i/gates.length-Math.PI/2;
      const sx=x+r*Math.cos(angle), sy=y+r*Math.sin(angle);
      const p=clamp((time-gate.time)/.54,0,1);
      const size=r*(.45-.13*entry);
      ctx.globalAlpha=gate.lit && p===1?1:.28;
      const pop=gate.lit?Math.max(0,1-Math.abs(time-gate.time-.55)*6):0;
      stamp(ctx,'goldStar',sx,sy,size*(1+pop*.8));
      if(!gate.lit || p===1) continue;
      for(let j=4;j>=0;j--) {
        const a=Math.max(0,p-j*.046);
        ctx.globalAlpha=j?.5-j*.09:1;
        stamp(ctx,'goldStar',gate.x*w*(1-a)+sx*a,gate.y*hgt*(1-a)+sy*a-unit*.7*a*(1-a),
          (size+unit*.064*(1-a))*(1-j*.16));
      }
    }
    ctx.restore();
  }

  function render(dt) {
    const x=w*body.x, y=hgt*body.y;
    ctx.clearRect(0,0,w,hgt);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const [dx,dy,offset] of dust) {
      const q=(time*.52+offset)%1, d=.058/(1.04-q);
      ctx.strokeStyle='rgba(181,227,255,'+(.78*q*q)+')';
      ctx.lineWidth=1+q;
      ctx.beginPath();ctx.moveTo(w*(.5+dx*d),hgt*(.5+dy*d));
      ctx.lineTo(w*(.5+dx*d*(1+d*.21)),hgt*(.5+dy*d*(1+d*.21)));ctx.stroke();
    }
    ctx.restore();
    for(let i=gates.length-1;i>=0;i--)
      if(time>gates[i].time-4 && time<gates[i].time+.27) hoop(gates[i],i);
    if(gates[next]) sight(gates[next]);
    // Slipstream. Sample by elapsed time, not by the number of frames.
    trail.unshift({x,y,time});
    while(trail.length && time-trail.at(-1).time>.38) trail.pop();
    ctx.lineCap='round';
    for(const [j,color] of ['#47dfff9c','#ffbd5de0','#fffde3'].entries()) {
      ctx.strokeStyle=color;
      ctx.beginPath();ctx.moveTo(x,y);
      for(const p of trail) {
        const a=(time-p.time)*2.6;
        ctx.lineTo(p.x+(j-1)*unit*.037*Math.sin(time*8+a*5)*a,p.y+unit*a*.45);
      }
      ctx.lineWidth=unit*(.018-j*.006);
      ctx.stroke();
    }
    const glow=ctx.createRadialGradient(x,y,0,x,y,unit*.127);
    glow.addColorStop(0,'#fffed9');glow.addColorStop(.4,'#ffb13e98');glow.addColorStop(1,'#ff9b1800');
    ctx.fillStyle=glow;ctx.fillRect(x-unit*.13,y-unit*.13,unit*.26,unit*.26);
    ctx.save();ctx.translate(x,y);ctx.rotate(body.vx*.6+.15*Math.sin(5*time));
    stamp(ctx,'goldStar',0,0,unit*.116);ctx.restore();
    ctx.save();
    const dive=clamp(time-gates.at(-1).time,0,1);
    ctx.translate(w*(.14+.6*dive)+unit*.035*Math.sin(time*2.1),hgt*(.8-.77*dive)+unit*.045*Math.sin(time*4));
    ctx.rotate(.1*Math.cos(time*4)+(id==='robot'?.46:-.17));
    stamp(ctx,craft[id],0,0,unit*(id==='robot'?.105:.255));
    ctx.restore();
    crest(time-gates.at(-1).time);
    for(let i=sparks.length-1;i>=0;i--) {
      const p=sparks[i];
      p.life-=dt;
      if(p.life<=0) { sparks.splice(i,1); continue; }
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=unit*.56*dt;
      const r=unit*.012*p.life;
      ctx.fillStyle=p.tint;
      ctx.fillRect(p.x-r,p.y-r/3,r*2,r*.66);
      ctx.fillRect(p.x-r/3,p.y-r,r*.66,r*2);
    }
  }
  function tick(now) {
    if(ended) return;
    const dt=last===undefined||document.hidden ? 0 : Math.min(.05,(now-last)/1000);
    last=now; time+=dt;
    const axis=(a,b)=>Number(held.has('Arrow'+a))-Number(held.has('Arrow'+b));
    target.x=clamp(target.x+dt*.74*axis('Right','Left'),.05,.95);
    target.y=clamp(target.y+dt*.91*axis('Down','Up'),.12,.92);
    steer(body,target,dt);
    const gate=gates[next];
    if(gate && time>=gate.time) {
      next++;
      if(through(body.x,body.y,gate,w,hgt)) {
        gate.lit=true;
        sfx.gem(caught++);
        shower(body.x*w,body.y*hgt,45);
        score.textContent=caught+' / '+gates.length;
      }
      if(next===gates.length) {
        help.textContent=tl({fi:'Tähtilento',en:'Star flight'})+'  ✦  '+caught;
      }
    }
    if(!revealed && time>=gates.at(-1).time+.76) {
      // Let the last rising pickup note finish before the emblem's chord.
      revealed=true;
      sfx.jewel();
      shower(w*.25,hgt*.42,70);shower(w*.75,hgt*.42,70);
    }
    render(dt);
    if(time>=gates.at(-1).time+1.56) return finish();
    frame=requestAnimationFrame(tick);
  }
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerdown',point);
  modal.addEventListener('keydown',keys);
  modal.addEventListener('keyup',keys);
  window.addEventListener('resize',resize);
  window.addEventListener('blur',resetClock);
  document.addEventListener('visibilitychange',resetClock);
  resize();
  frame=requestAnimationFrame(tick);
  return stop;
}
