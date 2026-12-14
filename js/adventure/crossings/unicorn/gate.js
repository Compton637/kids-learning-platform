import { at, repeat, oval, line, path, glint, span, jump, inCubic, outCubic, outBack } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';
import { prism, moment, envelope } from './magic.js';

const splashX=181, water=44;
const splashTime=c=>moment(c,'react',.82);
export default {
  emitter:'hoof',exit:'moved',sound:'thud',
  beats:{ready:340,act:480,hit:78,react:500,cross:1230},
  cues:[['ready',.5,'whoosh'],['react',.82,'splash']],
  behind(c) {
    // The pool spills over a lower floating island, into the mist.
    const {s}=c;
    const falls=s.gradient(['#81eeff','#5597ddbd','#746ad900']);
    const foam=s.gradient(['#e3fffc','#befafa8c','#9adfff00']);
    return sprite('unicorn',27,28,246)
      +oval(151,water,106,13,s.gradient(['#3799cc','#6af5f3']),'#beffff',2)
      +path('M113 53Q148 56 195 54Q184 83 200 179H92Q120 97 113 53',falls)
      +line('M113 54Q119 83 103 154M125 54Q133 104 119 165M172 55Q162 82 176 172M193 53Q183 94 197 164',foam,4)
      +repeat(7,i=>oval(68+(i*51)%164,41+(17*i)%11,6+i%3*3,1.3,'#e1ffffc9'));
  },
  obstacle(c) {
    const {s,b,dy}=c;
    const length=Math.hypot(302,dy);
    const bridge=at(151,dy/2,1,Math.atan2(dy,302)*180/Math.PI);
    const planks=sprite('bridge',-length*.35,-6,length*.7);
    return '<g transform="'+bridge+'">'+planks+'</g>'
      +s.fade(t=>1-span(b('react',t),0,.38),oval(139,dy*.46+1,36,6,'#2816578c'));
  },
  act(c) {
    const {dy}=c;
    const touch=c.anchor('hoof',c.timeline.hit[0]);
    return c.effect('dust',18,0,moment(c,'ready',.48),.17,{count:5})
      +c.effect('sparks',touch.x,touch.y,c.timeline.react[0],.115,{color:'#ffe48d',count:8})
      +c.effect('dust',32,dy*.1,moment(c,'react',.6),.13,{count:5});
  },
  front(c) {
    // At impact the rough stone catches on an edge, then tumbles
    // towards the viewer over the front of the rope bridge.
    const {s,b,dy}=c;
    const touch=c.anchor('hoof',c.timeline.hit[0]);
    const startX=touch.x+34, startY=startX*dy/302-28;
    const gem=s.move(t=>{
      const r=b('react',t),roll=outCubic(span(r,0,.82));
      const fall=inCubic(span(r,.18,.82));
      return at(startX+(splashX-startX)*roll,startY+(water-startY)*fall
        -16*jump(span(r,0,.43))+205*span(r,.82,1),1,145*roll+138*fall);
    },sprite('sapphire',-40,-31,80)+glint(-5,-21,.6));
    const spray=c.effect('splash',splashX,water,splashTime(c),.23,{scale:1.13});
    const halo=s.fade(t=>envelope(t,splashTime(c),splashTime(c)+.04,
      splashTime(c)+.11,splashTime(c)+.2),repeat(6,i=>{
      const r=46-i*3;
      return line('M'+(splashX-r)+' 44q'+r+' '+(-2*r)+' '+(2*r)+' 0',prism[i],3.2);
    }));
    return gem+spray+halo;
  },
  cross(t,c) {
    const {b,dy}=c;
    const a=b('act',t),f=b('ready',t),r=b('react',t),u=b('cross',t);
    const push=outBack(span(a,.48,1),.43)*(1-span(r,0,.34));
    const x=17*f+18*push+(302-17)*u;
    const turn=jump(f)+jump(span(r,.3,.92));
    const state={x,y:dy*x/302-17*turn+(dy*.33-15)*push-6*Math.abs(Math.sin(u*Math.PI*5)),
      flip:f>=.5&&r<.61};
    if(a>.48&&r<.32) return {...state,pose:'kick',lean:-9*push};
    return state;
  }
};
