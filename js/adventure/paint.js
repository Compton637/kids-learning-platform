// Coordinates are in the native sheets. SVG and canvas share the same crops.
// The last number on a pose is its ground anchor, independent of hair and capes.
export const cells = new Map();
function row(sheet, keys, boxes) {
  keys.split(' ').forEach((name, i) => {
    const [x,y,right,bottom,pivot] = boxes[i];
    cells.set(name, { sheet,x,y,w:right-x,h:bottom-y,pivot });
  });
}
row('royal','robot0 robot1 robot2 robot3 robot4', [
  [27,21,250,415,178],[346,54,690,387,556],[727,51,974,400,893],
  [1067,54,1395,385,1257],[1427,16,1753,325,1610],
]);
row('royal','princess0 princess1 princess2 princess3 princess4', [
  [8,442,290,879,180],[315,482,708,845,551],[720,481,997,857,900],
  [1046,477,1409,841,1259],[1418,439,1760,799,1618],
]);
row('wild','fox0 fox1 fox2 fox3 fox4', [
  [26,6,328,280,200],[347,41,713,256,565],[716,43,1043,280,910],
  [1048,45,1407,280,1260],[1428,0,1761,251,1620],
]);
row('wild','unicorn0 unicorn1 unicorn2 unicorn3 unicorn4', [
  [0,280,334,562,180],[334,305,713,560,522],[713,298,1057,560,897],
  [1057,305,1424,560,1268],[1424,279,1774,536,1608],
]);
row('wild','penguin0 penguin1 penguin2 penguin3 penguin4', [
  [26,585,276,875,176],[366,600,656,861,560],[729,600,992,862,892],
  [1071,600,1360,855,1245],[1450,579,1749,830,1635],
]);
row('terrain','fox princess penguin unicorn robot bridge chest goldStar sapphire', [
  [3,75,511,316],[525,84,1025,324],[1040,96,1536,315],[5,409,505,624],
  [520,433,1026,601],[1035,453,1536,559],[66,690,465,974],[598,665,939,985],[1094,695,1476,988],
]);
row('props','sun berry pearl mint night gold rocket saucer dragon whale croc carpet meteor crystal lotus storm', [
  [2,47,380,230],[386,47,764,230],[770,47,1148,230],[1154,47,1532,230],
  [2,303,380,486],[386,303,764,486],[882,254,1038,508],[1156,289,1533,471],
  [1,510,383,740],[385,558,766,730],[767,594,1149,700],[1156,559,1535,725],
  [34,769,344,1020],[417,766,709,1020],[784,775,1130,1007],[1150,769,1534,1014],
]);

row('field','pet0 pet1 pet2 pet3 pet4 pet5 nest egg book', [
  [123,1,397,331],[605,1,902,333],[1114,0,1390,333],[118,339,405,684],
  [590,339,905,684],[1105,335,1382,681],[19,692,511,1018],[650,705,884,1011],[1101,689,1465,1019],
]);

const pins = [...'🦄👑🤖🦊🌈🌹⚡🐧🌸🎀🔧🐊🦋💎🚀🦜🧚🦢🛸🐚🍭🏰⚙🗺🔮👸🦾🧭⭐'];
row('enamel',pins.map((_,i)=>'pin'+i).join(' '),[
  [20,10,261,240],[266,8,506,233],[512,25,724,230],[734,14,939,231],
  [945,49,1186,207],[1190,20,1400,234],[1448,20,1607,234],
  [21,249,199,474],[209,253,441,472],[445,267,668,468],[668,254,805,470],
  [805,277,1040,470],[1040,269,1269,448],[1269,274,1466,448],[1466,250,1645,466],
  [7,479,200,712],[212,477,444,706],[445,488,668,695],[669,509,954,676],
  [955,483,1183,684],[1204,483,1365,700],[1399,466,1644,699],
  [7,712,237,939],[237,731,494,923],[509,708,682,935],[701,684,919,938],
  [925,699,1163,935],[1165,700,1399,938],[1404,700,1648,930],
]);

// Keep one decoded source per sheet. Only the small references travel with a scene.
const sources = new Map();
export function installPaint() {
  const defs = document.getElementById('paint');
  for (const element of defs.querySelectorAll('image')) {
    const img = new Image();
    img.src = element.getAttribute('href');
    sources.set(element.id.slice(6), img);
  }
  let symbols = '';
  for (const [key,c] of cells) {
    symbols += '<symbol id="art-'+key+'" viewBox="'+[c.x,c.y,c.w,c.h].join(' ')+'" overflow="hidden">'
      + '<use href="#sheet-'+c.sheet+'"/></symbol>';
  }
  defs.insertAdjacentHTML('beforeend', symbols);
}

export function sprite(key,x,y,w,h=w*cells.get(key).h/cells.get(key).w) {
  // A symbol clips to its viewport. Fit the viewport to the crop so
  // neighbouring artwork cannot leak into letterboxing on Safari.
  const c=cells.get(key);
  const k=Math.min(w/c.w,h/c.h);
  x+=(w-c.w*k)/2; y+=(h-c.h*k)/2;
  w=c.w*k; h=c.h*k;
  return '<use href="#art-'+key+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
}

export function pose(id,frame,scale) {
  const c=cells.get(id+frame);
  return sprite(id+frame,(c.x-c.pivot)*scale,(6-c.h)*scale,c.w*scale);
}

export function stamp(ctx,key,x,y,width) {
  const c=cells.get(key), image=sources.get(c.sheet);
  if (!image?.naturalWidth) return;
  const height=width*c.h/c.w;
  ctx.drawImage(image,c.x,c.y,c.w,c.h,x-width/2,y-height/2,width,height);
}

// The decoded sheet behind a crop, for Canvas scenes that draw part of one.
export const sheetOf=key=>sources.get(cells.get(key).sheet);

export function token(icon) {
  const i=pins.indexOf(icon.replaceAll('\uFE0F',''));
  const key=i<0 ? icon : 'pin'+i;
  return '<svg class="enamel" aria-hidden="true" viewBox="0 0 100 100">'+
    sprite(cells.has(key)?key:'goldStar',0,0,100,100)+'</svg>';
}
// In native image coordinates, taken from the visible fingers, nose or horn
// of each painting. Do not use the centre of a bounding box as an emitter.
export const sizes={robot:.39,princess:.37,unicorn:.52,fox:.41,penguin:.41};
const marks={
  // head, mouth, leading hand or hoof, back
  robot:[[188,59,208,84,235,248,134,173],[612,96,630,117,647,178,538,156],
    [944,98,952,122,954,212,879,151],[1306,95,1325,120,1338,182,1242,157],[1673,50,1686,75,1734,96,1594,119]],
  princess:[[196,480,206,498,243,665,144,560],[608,518,623,535,667,577,563,576],
    [948,519,960,536,980,580,884,580],[1303,519,1318,535,1360,579,1240,573],[1660,477,1677,495,1745,522,1614,528]],
  fox:[[282,54,322,76,281,265,186,148],[659,93,708,113,692,232,547,145],
    [990,94,1038,115,961,235,880,146],[1358,87,1397,112,1394,219,1246,146],[1716,48,1754,59,1712,164,1595,99]],
  unicorn:[[276,332,305,364,246,551,162,393],[650,357,679,390,661,543,525,406],
    [999,351,1019,389,943,548,886,410],[1373,357,1396,389,1406,510,1246,406],[1722,329,1745,363,1716,450,1590,386]],
  penguin:[[215,605,259,608,269,792,148,665],[592,622,644,624,646,746,511,685],
    [945,622,991,624,966,764,850,687],[1306,618,1350,620,1350,755,1196,680],[1684,595,1731,599,1741,699,1583,658]]
};
const horns=[[330,285],[709,317],[1051,306],[1423,316],[1772,286]];
const boots=[[[134,400],[216,382]],[[407,312],[655,353]],[[850,372],[851,298]],
             [[1107,339],[1359,352]],[[1514,299],[1626,236]]];
export const poseNames=['rest','ready','act','ride','leap','land','cheer','kick','belly','run1','run2','run3','run4','run5','run6'];
export function frameFor(id,name) {
  if(typeof name==='number') return name;
  if(name.startsWith('run')) return [1,1,2,3,3,2][+name.slice(3)-1];
  if(name==='leap'||name==='ride') return 4;
  if(name==='kick') return 1;
  if(name==='act'&&id==='penguin') return 2;
  if(name==='land'&&['fox','unicorn'].includes(id)) return 2;
  return 0;
}
export function localMark(id,i,x,y) {
  const box=cells.get(id+i),scale=sizes[id];
  return {x:(x-box.pivot)*scale,y:(y-box.y+6-box.h)*scale};
}
export function rotatePoint(p,x,y,angle) {
  const a=angle*Math.PI/180, u=p.x-x,v=p.y-y;
  return {x:x+Math.cos(a)*u-Math.sin(a)*v,y:y+Math.sin(a)*u+Math.cos(a)*v};
}
// The visual joints and the anchor solver use identical pivots.
export const joints={
  robot:{x:10,y:-107,angle:-75,outline:'M9 -114 Q27 -113 26 -68 L34 -54 23 -48 14 -65Z'},
  princess:{x:9,y:-119,angle:-76,outline:'M8 -125Q24 -123 25 -90L32 -74 22 -67 12 -94Z'},
  fox:{x:19,y:-60,angle:26,outline:'M-4 -99L12 -121 70 -122 71 -47 43 -46 14 -58Z'},
  unicorn:{x:20,y:-85,angle:32,outline:'M-8 -123L17 -150 90 -152 83 -82 48 -83 18 -86Z'}
};
export function anchor(id,name,key) {
  const i=frameFor(id,name);
  const a=marks[id][i];
  const mark=(x,y)=>localMark(id,i,x,y);
  if(key==='feet') return {x:0,y:0};
  if(key==='seat') return {x:0,y:-44};
  if(key==='tail') return {x:-58,y:-45};
  if(key==='hoof') return name==='kick'?mark(377,539):{x:-45,y:-6};
  if(id==='robot'&&key.startsWith('boot')) return mark(...boots[i][key==='bootL'?0:1]);
  const hand=['paw','hand','tool'].includes(key);
  let p=key==='horn'&&id==='unicorn'?mark(...horns[i])
    :hand?mark(a[4],a[5]):key==='back'?mark(a[6],a[7])
    :['mouth','beak'].includes(key)?mark(a[2],a[3]):mark(a[0],a[1]);
  const human=id==='robot'||id==='princess';
  if(joints[id] && (name==='act'||(name==='cheer'&&human)) &&
      (human?hand:!hand&&key!=='back')) {
    const j=joints[id];
    p=rotatePoint(p,j.x,j.y,name==='cheer'?-122:j.angle);
  }
  if(name==='belly') p=rotatePoint(p,0,-49,66),p.y+=12;
  return p;
}
