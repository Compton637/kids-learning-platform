// IDs are save keys. Speeds are world units per second. Gap is half the
// tunnel height before difficulty and leg adjustments. `storms` chooses what
// floats in the way (thunderclouds or crystal boulders). `guest` shifts which
// of the six animals wait on the islands.
const meadow={
  id:'meadow', title:{fi:'Pilvipartio',en:'Cloud patrol'},
  hint:{fi:'Pilviä ja timantteja',en:'Clouds and gems'},
  speed:202, gap:0, storms:true, guest:0,
};
const canyon={
  id:'canyon', title:{fi:'Kidekanjoni',en:'Crystal canyon'},
  hint:{fi:'Luolia ja kivenlohkareita',en:'Caverns and boulders'},
  speed:230, gap:130, storms:false, guest:1,
};
const arctic={
  id:'arctic', title:{fi:'Revontuliretki',en:'Polar rescue'},
  hint:{fi:'Jäätunneli ja myrsky',en:'Ice tunnel and storms'},
  speed:255, gap:110, storms:true, guest:2,
};
export const memory={
  id:'pairs', title:{fi:'Muistipeli',en:'Matching pairs'},
  hint:{fi:'Etsi parit',en:'Match the friends'},
};
// The rocket has its own rules and its own three stages (see rocket.js).
export const rocket={
  id:'rocket', title:{fi:'Rakettiretki',en:'Rocket run'},
  hint:{fi:'Asteroideja ja ufoja',en:'Asteroids and UFOs'},
};
export const flights=[meadow,canyon,arctic];
export const games=[...flights,rocket,memory];
export const bonusRotation=[meadow,rocket,memory,canyon,arctic];

// Paint for the plane. A plane opens for good once that many gems have been
// collected in total. Gems are never spent. `body` and `trim` are gradients
// from top to bottom and `trail` is what the plane leaves behind it.
export const planes=[
  {id:'sun', title:{fi:'Aurinko',en:'Sunny'}, cost:0,
    body:['#ffe36d','#ffba31','#ef7127'], trim:['#ff7868','#d82f4d'], trail:'puff'},
  {id:'berry', title:{fi:'Vadelma',en:'Raspberry'}, cost:40,
    body:['#ffd0ea','#ff86c2','#d9408f'], trim:['#b07cf5','#6a3bc4'], mark:'heart', trail:'heart'},
  {id:'unicorn', title:{fi:'Yksisarvinen',en:'Unicorn'}, cost:150,
    body:['#ffffff','#f6ecff','#d8c4f7'], trim:['#ff9fd0','#c95bd6'], rainbow:true, horn:true, trail:'star'},
  {id:'mint', title:{fi:'Minttu',en:'Minty'}, cost:300,
    body:['#dcfff2','#7fe8c7','#2fb59b'], trim:['#5fb2f7','#2a61c9'], trail:'bubble'},
  {id:'night', title:{fi:'Tähtiyö',en:'Starry night'}, cost:500,
    body:['#7b86f0','#4346b4','#27246f'], trim:['#ffe07a','#f09a26'], mark:'moon', shine:true, trail:'glint'},
  {id:'gold', title:{fi:'Kultasiipi',en:'Goldwing'}, cost:750,
    body:['#fff8c4','#ffd447','#e89c1c'], trim:['#ffffff','#ffe39a'], shine:true, trail:'star'},
];
/** The chosen plane if it is open, otherwise the first one. */
export const planeFor=wallet=>planes.find(p=>p.id===wallet.plane && p.cost<=wallet.gems) || planes[0];
/** Planes that opened when the gem total rose from `before` to `after`. */
export const opened=(before,after)=>planes.filter(p=>p.cost>before && p.cost<=after);
export const nextPlane=gems=>planes.find(p=>p.cost>gems) || null;
