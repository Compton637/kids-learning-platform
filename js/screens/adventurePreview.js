// A read-only view of the same scenes used in lessons. No rounds or rewards.
import { h } from '../core/dom.js';
import { tl, t } from '../core/i18n.js';
import { go } from '../core/app.js';
import { crossingSound } from '../core/audio.js';
import { chase } from '../adventure/comet.js';
import { cast, portrait, figure } from '../adventure/cast.js';
import { anchor } from '../adventure/paint.js';
import { plan, routeScene } from '../adventure/route.js';
import { fxCanvas } from '../adventure/crossfx.js';
import { celebrate } from '../adventure/celebration.js';
import { stillMode } from '../rewards/player.js';
import { stage, line, dot } from '../rewards/stage.js';

const tr=(fi,en)=>tl({fi,en});
const names={
  pulse:['Äänipora','Sonic drill'],magnet:['Magneettisilta','Magnetic bridge'],
  jet:['Rakettikengät','Rocket boots'],cut:['Valoleikkuri','Light cutter'],grapple:['Koukkukyyti','Grapple ride'],
  dragon:['Lohikäärme','Dragon'],bloom:['Kukkasilta','Flower bridge'],braid:['Taikaletti','Magic braid'],
  carpet:['Lentävä matto','Flying carpet'],drawbridge:['Laskusilta','Drawbridge'],musicbox:['Soittorasia','Music box'],
  crystal:['Kristalliportaat','Crystal steps'],rainbow:['Sateenkaari','Rainbow'],cloud:['Pilvihyppy','Cloud bounce'],
  wings:['Siivet','Wings'],bubble:['Saippuakupla','Bubble ride'],'unicorn:gate':['Jalokivipotku','Gem kick'],
  whale:['Valaskyyti','Whale ride'],slide:['Jäämäki','Ice slide'],wave:['Jääaalto','Frozen wave'],
  'penguin:raft':['Jäälautta','Ice floe'],'penguin:gate':['Jäämuuri','Ice wall'],aurora:['Revontulet','Aurora'],
  'fox:gate':['Temppeliovi','Temple door'],'fox:raft':['Tukkikyyti','Log roll'],trap:['Ansa','Trap'],
  stairs:['Kilpikonnat','Turtle steps'],swing:['Liaani','Vine swing'],mushroom:['Pomppusieni','Spring mushroom'],
};

function inspect(id) {
  const pins=[['feet','#95ffe0','Jalat','Feet'],['head','#ffd372','Pää','Head'],
    ['mouth','#f890da','Suu','Mouth'],['hand','#ff936d','Käsi','Hand'],['back','#90baff','Selkä','Back']];
  if(id==='unicorn') pins.push(['horn','#f8fbff','Sarvi','Horn']);
  const views=[
    ['rest','Lepo','Rest'],['run1','Askel 1','Stride 1'],['run3','Askel 2','Stride 2'],
    ['run4','Askel 3','Stride 3'],['leap','Hyppy','Leap'],['act','Toiminta','Action'],
    id==='unicorn'?['kick','Potku','Kick']:id==='penguin'?['belly','Liuku','Slide']:['ride','Kyydissä','Ride'],
    ['cheer','Tuuletus','Cheer'],
  ];
  return h('div',{class:'pose-board'},views.map(([name,fi,en])=>{
    const s=stage();
    let art=figure(s,id,name);
    for(const [key,color] of pins) {
      const {x,y}=anchor(id,name,key);
      art+='<g transform="translate('+x+' '+y+')">'+dot(0,0,6,'#07162b',color,1.3)+
        line('M-10 0h20M0 -10v20',color,2)+'</g>';
    }
    return h('figure',{},h('div',{innerHTML:s.compose(art,'-120 -190 240 214').still(0)}),
      h('figcaption',{},tr(fi,en)));
  }),h('div',{class:'pin-key'},pins.map(([,color,fi,en])=>h('span',{style:{color}},'⊕ '+tr(fi,en)))));
}

function storyboard(clip,id,quiet) {
  const {act,react,cross,land}=clip.timeline;
  const mid=([a,b])=>(a+b)/2;
  const before=clip.contact-85/clip.ms;
  const times=quiet?[before,clip.contact,mid(land)]:
    [0,mid(act),before,clip.contact,mid(react),cross[0],mid(cross),mid(land),1];
  return h('div',{class:'storyboard'},times.map((time,i)=>h('figure',{},
    h('div',{class:'landscape',dataset:{place:id},innerHTML:clip.still(time).replace(/tale\d+-/g,'frame'+i+'-$&')}),
    h('figcaption',{},(time*clip.ms/1000).toFixed(2)+' s'))));
}

function measure(meter,frames) {
  if(!frames.length) return;
  const avg=frames.reduce((a,b)=>a+b)/frames.length,worst=Math.max(...frames);
  const slow=frames.filter(x=>x>25).length;
  meter.dataset.grade=slow>frames.length*.1?'red':slow?'amber':'green';
  meter.textContent=tr('Keskiarvo','Average')+' '+avg.toFixed(1)+' ms   ·   '+
    tr('Pisin','Worst')+' '+worst.toFixed(1)+' ms   ·   '+tr('Yli','Over')+' 25 ms   '+slow+' / '+frames.length;
}

export function adventurePreview(root) {
  const quiet=stillMode(), close=()=>go('parent');
  const view=h('div',{class:'landscape','aria-hidden':'true'});
  const screen=h('div',{class:'course-view'},view);
  const choices=h('div',{class:'crossing-options'});
  const meter=h('output',{class:'frame-meter'});
  const time=h('output',{class:'clip-time'});
  let stop,hero,flight,clip,render,index,mode=quiet?'frames':'play',speed=1,final=false,party,partySeed=0;
  const light=quiet?null:fxCanvas(screen);
  const button=(label,fn)=>h('button',{class:'studio-button',onclick:fn},label);
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const selectAt=(parent,i)=>[...parent.children].forEach((el,j)=>pressed(el,j===i));
  const scrub=h('input',{type:'range',min:0,max:1000,step:1,'aria-label':tr('Ajankohta','Position'),
    oninput:()=>{
      pause();
      render??=clip.mount(view);
      const f=Number(scrub.value)/1000;
      render(f);
      light?.draw(clip,Math.min(f,.9999));
      update(f);
    }});
  function update(f) {
    scrub.value=Math.round(f*1000);
    time.textContent=(f*clip.ms/1000).toFixed(2)+' / '+(clip.ms/1000).toFixed(2)+' s';
  }
  function pause() {
    stop?.();
    stop=null;
    light?.clear();
    view.dataset.motion='off';
  }
  function play() {
    pause();
    render=null;
    meter.textContent='';
    delete meter.dataset.grade;
    const sound=crossingSound(clip),frames=[];
    let last;
    view.dataset.motion='on';
    stop=clip.play(view,clip.ms/speed,()=>{
      pause();
      measure(meter,frames);
    },(f,now)=>{
      if(last!=null&&now>last) frames.push(now-last);
      last=now;
      update(f);
      sound(f);
      light?.draw(clip,f);
    });
  }
  const speeds=h('div',{class:'studio-row'},[1,.5,.25].map((rate,i)=>button(rate+'×',()=>{
    speed=rate;
    selectAt(speeds,i);
    play();
  })));
  selectAt(speeds,0);
  const count=h('select',{'aria-label':tr('Esimerkkivastaus','Sample answer'),onchange:()=>show(index)},
    Array.from({length:9},(_,i)=>h('option',{value:String(i+2)},String(i+2))),
    h('option',{value:'groups'},'2 × 3'),h('option',{value:'reverse'},'3 × 2'));
  count.value='5';
  const sample=h('label',{class:'studio-count'},tr('Vastaus','Answer'),count);
  const transport=h('div',{class:'studio-row transport'},
    button('↻ '+tr('Toista','Replay'),play),scrub,time,speeds);
  const finale=button(tr('Loppuhuipennus','Finale'),()=>{ final=!final; show(index); });
  // The full level ending for this guide, without a round or a save.
  const stars=h('select',{'aria-label':tr('Tähdet','Stars')},[1,2,3].map(n=>h('option',{value:String(n)},'★'.repeat(n))));
  stars.value='3';
  const encore=button('🎆 '+tr('Tason loppujuhla','Level ending'),()=>{
    if(party||flight) return;
    pause();
    party=celebrate(hero.id,{stars:Number(stars.value),seed:++partySeed,steps:8,parade:4,first:partySeed%2===1},
      ()=>{ party=null; });
  });
  const tabs=[...(quiet?[]:[['play',tr('Toisto','Playback')]]),
    ['frames',tr('Kuvasarja','Frames')],['pins',tr('Kiintopisteet','Anchors')]];
  const modes=h('div',{class:'studio-row'},tabs.map(([key,label])=>button(label,()=>{
    mode=key;
    show(index);
  })));
  function show(i,animate=true) {
    pause();
    index=i;
    const segments=plan(hero,8,i);
    const step=final?7:0;
    if(final) {
      // Preview a real route ending with this action. Avoid adjacent repeats.
      const last=segments.indexOf(hero.route[i],hero.route.length);
      if(last!==-1) [segments[last],segments[step]]=[segments[step],segments[last]];
      else segments[step]=hero.route[i];
    }
    clip=routeScene(hero,segments,step,{},{
      steps:segments.map(()=>({quantity:Number(count.value)||6,
        groupSize:count.value==='groups'?3:count.value==='reverse'?2:null,
        streak:final?4:1,firstTry:true}))});
    selectAt(choices,index);
    selectAt(modes,tabs.findIndex(([key])=>key===mode));
    pressed(finale,final);
    transport.hidden=meter.hidden=mode!=='play';
    choices.hidden=finale.hidden=mode==='pins';
    sample.hidden=mode==='pins'||!['magnet','drawbridge','crystal'].includes(hero.route[i]);
    screen.classList.toggle('gallery',mode!=='play');
    meter.textContent='';
    delete meter.dataset.grade;
    if(mode==='pins') screen.replaceChildren(inspect(hero.id));
    else if(mode==='frames') screen.replaceChildren(storyboard(clip,hero.id,quiet));
    else {
      screen.replaceChildren(view,...(light?[light.canvas]:[]));
      if(animate) play();
      else {
        render=clip.mount(view);
        render(clip.contact);
        update(clip.contact);
      }
    }
  }
  function select(c) {
    hero=c;
    view.dataset.place=c.id;
    people.forEach((el,i)=>pressed(el,cast[i]===hero));
    choices.replaceChildren(...hero.route.map((kind,i)=>{
      const label=names[hero.id+':'+kind]||names[kind];
      return h('button',{class:'btn white',onclick:()=>show(i)},tr(...label));
    }));
    show(0,false);
  }
  const people=cast.map(c=>h('button',{'aria-label':tl(c.title),onclick:()=>select(c),innerHTML:portrait(c.id)}));
  const tryFlight=h('button',{class:'btn try-flight',onclick:()=>{
    if(flight) return;
    pause();
    flight=chase(hero.id,0,()=>{flight=null;});
  }},'✦ ',tr('Tähtilento','Star flight'));
  root.append(h('header',{class:'topbar'},h('button',{class:'icon-btn','aria-label':t('close'),onclick:close},'✕'),
    h('h1',{class:'topbar-title'},tr('Seikkailujen esikatselu','Adventure preview')),!quiet&&tryFlight),
    h('main',{class:'adventure-preview'},h('div',{class:'studio-row'},
      h('div',{class:'cast-options'},people),modes,finale,sample,!quiet&&encore,!quiet&&stars),screen,transport,choices,meter));
  select(cast.find(c=>c.id==='robot'));
  const key=e=>{ if(!flight&&!party&&e.key==='Escape') close(); };
  document.addEventListener('keydown',key);
  return ()=>{ flight?.(); party?.(); pause(); light?.dispose(); document.removeEventListener('keydown',key); };
}
