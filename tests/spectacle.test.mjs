import assert from 'node:assert/strict';
import { cast } from '../js/adventure/cast.js';
import { plan, routeScene } from '../js/adventure/route.js';
import { finaleScene } from '../js/adventure/celebration.js';
import { show } from '../js/core/audio.js';
import { effects, firework, noise, patterns, spray } from '../js/adventure/fx.js';

// A recording canvas. Every number that reaches it must be finite, and
// opacity must stay in range. The log makes two drawings comparable.
function recorder() {
  const log=[];
  const check=(name,values)=>{
    for(const value of values) {
      if(typeof value==='number') assert.ok(Number.isFinite(value),name+' received '+value);
    }
  };
  const gradient={addColorStop(stop) { assert.ok(stop>=0&&stop<=1,'colour stop '+stop); }};
  const ctx=new Proxy({},{
    get(target,key) {
      if(key in target) return target[key];
      if(key==='createLinearGradient'||key==='createRadialGradient') {
        return (...values)=>{ check(key,values); return gradient; };
      }
      return (...values)=>{
        check(String(key),values);
        log.push(String(key)+':'+values.filter(value=>typeof value==='number')
          .map(value=>value.toFixed(2)).join(','));
      };
    },
    set(target,key,value) {
      if(key==='globalAlpha') assert.ok(value>=0&&value<=1,'opacity '+value);
      if(typeof value==='number') assert.ok(Number.isFinite(value),String(key)+' set to '+value);
      target[key]=value;
      return true;
    },
  });
  return {ctx,log};
}
function drawn(item,time) {
  const {ctx,log}=recorder();
  item.draw(ctx,time);
  return log;
}

// The engine has no state: a moment looks the same whenever it is drawn.
const values=Array.from({length:400},(_,k)=>noise(7,k,3));
assert.ok(values.every(value=>value>=0&&value<1));
assert.ok(new Set(values.map(value=>value.toFixed(4))).size>380,'noise repeats too often');
const burst=effects().add(spray({seed:4,t0:1,count:30,gravity:200,drag:2,shape:'star',twinkle:.5}));
assert.deepEqual(drawn(burst,1.3),drawn(burst,1.3));
assert.equal(drawn(burst,.9).length,0,'a burst must not draw before it starts');
assert.equal(drawn(burst,burst.end+.01).length,0,'a burst must end');
for(const pattern of patterns) {
  const shell=effects().add(firework({seed:3,t:0,from:[100,800],to:[300,200],pattern}));
  assert.ok(shell.end>1.5&&shell.end<4.5,pattern+' lasts '+shell.end);
  for(let time=0;time<shell.end;time+=.11) drawn(shell,time);
  assert.ok(drawn(shell,1).length>100,pattern+' is too thin');
}

// Every crossing gets a light layer that follows its own timeline.
const round=(length,extra={})=>({seed:5,steps:Array.from({length},()=>({quantity:6,groupSize:null,
  streak:0,firstTry:false,...extra}))});
let crossings=0;
for(const hero of cast) {
  for(let offset=0;offset<hero.route.length;offset++) {
    const segments=plan(hero,5,offset);
    for(const index of [0,4]) {
      const plain=routeScene(hero,segments,index,{},round(5));
      const clean=routeScene(hero,segments,index,{},round(5,{firstTry:true,streak:1}));
      const streak=routeScene(hero,segments,index,{},round(5,{firstTry:true,streak:3}));
      const label=hero.id+' '+segments[index];
      const length=plain.ms/1000;
      assert.ok(plain.fx.size>=12,label+' has too little light');
      assert.ok(clean.fx.size>plain.fx.size,label+' needs a flourish for a first try');
      assert.ok(streak.fx.size>clean.fx.size,label+' needs a fountain for a streak');
      assert.ok(streak.fx.end<=length+1.6,label+' keeps sparks for too long');
      let marks=0;
      for(let k=0;k<=44;k++) {
        const time=(length+1.7)*k/44;
        marks+=drawn(streak.fx,time).length;
        const view=streak.view(Math.min(1,time/length));
        for(const key of ['tx','ty','zoom','left','floor']) assert.ok(Number.isFinite(view[key]),label+' '+key);
      }
      assert.ok(marks>400,label+' draws almost nothing');
      assert.equal(drawn(streak.fx,streak.fx.end+.05).length,0,label+' must finish');
      const again=routeScene(hero,segments,index,{},round(5,{firstTry:true,streak:3}));
      const moment=length*plain.timeline.hit[0]+.1;
      assert.deepEqual(drawn(again.fx,moment),drawn(streak.fx,moment),label+' must replay exactly');
      if(index===4) assert.ok(drawn(plain.fx,length*plain.timeline.finale[0]+.6).length>20,label+' finale');
    }
    crossings++;
  }
}
assert.equal(crossings,29);

// Two landings in a row never use the same flourish.
for(const hero of cast) {
  const segments=plan(hero,5,0);
  const kinds=[0,1,2,3,4].map(index=>{
    const clip=routeScene(hero,segments,index,{},round(5,{firstTry:true}));
    const bare=routeScene(hero,segments,index,{},round(5));
    const landed=clip.ms/1000*clip.timeline.land[0]+.5;
    return drawn(clip.fx,landed).length-drawn(bare.fx,landed).length;
  });
  assert.ok(kinds.every(count=>count>0),hero.id+' flourish missing');
}

// The level ending.
const worlds={unicorn:['rainbow','meteors'],princess:['lanterns','dragon'],robot:['rocket','saucer'],
  fox:['fireflies','hearts'],penguin:['aurora','whale']};
let shows=0;
for(const hero of cast) {
  const seen=new Set();
  for(const stars of [1,2,3]) {
    for(let seed=0;seed<6;seed++) {
      for(const [wide,tall] of [[1600,1118],[1000,1432]]) {
        const options={stars,seed,steps:5+seed%4,parade:seed%5,first:seed%2===0};
        const scene=finaleScene(hero.id,options,wide,tall);
        const label=hero.id+' '+stars+' stars, seed '+seed;
        assert.ok(scene.duration>=7&&scene.duration<=10,label+' lasts '+scene.duration);
        assert.equal(scene.programme.length,stars===3?2:1,label+' programme');
        assert.ok(scene.programme.every(name=>worlds[hero.id].includes(name)),label+' borrowed a spectacle');
        scene.programme.forEach(name=>seen.add(name));
        let before=0;
        for(const [time,name] of scene.cues) {
          assert.ok(time>=before,label+' cues out of order');
          assert.ok(time>=0&&time<scene.duration,label+' cue '+name+' at '+time);
          assert.equal(typeof show[name],'function',label+' has no sound for '+name);
          before=time;
        }
        const count=name=>scene.cues.filter(cue=>cue[1]===name).length;
        assert.equal(count('open'),1,label);
        assert.equal(count('star'),stars,label+' must show the stars that were earned');
        assert.equal(count('rise'),options.steps,label+' must send one light per answer');
        assert.ok(count('burst')>=5,label+' has too few fireworks');
        assert.equal(scene.cues.find(cue=>cue[1]==='open')[0],scene.open);
        // Nothing is given away before the chest opens.
        assert.ok(scene.cues.filter(cue=>cue[1]==='star').every(cue=>cue[0]>scene.open),label);
        if(seed<2) {
          let busiest=0;
          for(let time=0;time<=scene.duration+.2;time+=.19) busiest=Math.max(busiest,drawn(scene,time).length);
          assert.ok(busiest>250,label+' is too quiet');
          assert.deepEqual(drawn(finaleScene(hero.id,options,wide,tall),4.2),drawn(scene,4.2),label+' must replay');
        }
        // A tap adds a shell, but only while the sky is open and within a limit.
        assert.equal(scene.launch(400,200,scene.open),false,label+' launched before the chest opened');
        assert.equal(scene.launch(400,200,scene.duration-.5),false,label+' launched during the fade');
        const quiet=drawn(scene,5.4).length;
        let accepted=0;
        for(let k=0;k<40;k++) if(scene.launch(100+k*20,150+k*9,4.4)) accepted++;
        assert.ok(accepted>=10&&accepted<40,label+' accepted '+accepted+' shells');
        assert.ok(drawn(scene,5.4).length>quiet,label+' ignored a tap');
        shows++;
      }
    }
  }
  assert.equal(seen.size,2,hero.id+' never shows one of its spectacles');
  // The order of a three-star show changes from one level to the next.
  const order=seed=>finaleScene(hero.id,{stars:3,seed}).programme.join();
  assert.notEqual(order(1),order(2),hero.id+' always plays the same order');
  assert.notEqual(drawn(finaleScene(hero.id,{stars:3,seed:1}),5).join(),
    drawn(finaleScene(hero.id,{stars:3,seed:3}),5).join(),hero.id+' repeats the same sky');
}

console.log('Light and level endings passed for '+crossings+' crossings and '+shows+' shows.');
