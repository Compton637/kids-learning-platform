import { h } from '../core/dom.js';
import { token } from './paint.js';
import { inCubic, outCubic, jump, span } from '../rewards/stage.js';

const center=el=>{
  const r=el.getBoundingClientRect();
  return {x:r.left+r.width/2,y:r.top+r.height/2};
};

// The answer and the star both use the crossing clock. SVG owns the
// projection to CSS pixels, including letterboxing in the lesson strip.
export function delivery(view,from,answer,diamond,clip) {
  const layer=document.getElementById('fx');
  const spark=h('span',{class:'answer-comet'},String(answer));
  const star=h('span',{class:'stamp-comet',innerHTML:token('goldStar')});
  layer.append(spark,star);
  let transform,origin,target;
  function update() {
    transform=view.querySelector('svg')?.getScreenCTM();
    origin=center(from);
    target=center(diamond);
    if(!target.x||!diamond.offsetWidth) target=center(diamond.parentNode.nextElementSibling);
  }
  window.addEventListener('resize',update);
  function project(p) {
    return {x:transform.a*p.x+transform.c*p.y+transform.e,
      y:transform.b*p.x+transform.d*p.y+transform.f};
  }
  function move(el,a,b,f,k,arc) {
    const x=a.x+(b.x-a.x)*f, y=a.y+(b.y-a.y)*f-jump(f)*arc;
    el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+k+')';
  }
  function tick(t) {
    if(!transform) update();
    if(!transform) return;
    const power=clip.timeline.progress('power',t);
    const land=clip.timeline.progress('land',t);
    if(power<1) move(spark,origin,project(clip.project(t).power),inCubic(power),1-.76*power,46);
    else spark.remove();
    if(land>0&&land<.93) {
      const f=outCubic(span(land,0,.93));
      move(star,project(clip.project(t).star),target,f,1-.6*f,47);
    } else if(land>=.93) star.remove();
  }
  return {tick,dispose(){
    window.removeEventListener('resize',update);
    spark.remove();star.remove();
  }};
}
