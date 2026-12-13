// IDs are save keys. Speeds are world units per second. Gap is half the
// tunnel height before difficulty and leg adjustments. Guests cycle from
// 0 (rabbit), 1 (bear) or 2 (kitten) and change after each landing.
const meadow={
  id:'meadow', title:{fi:'Pilvipartio',en:'Cloud patrol'},
  hint:{fi:'Väistä pilviä',en:'Dodge the clouds'},
  speed:202, gap:0, storms:true, guest:0,
};
const canyon={
  id:'canyon', title:{fi:'Kidekanjoni',en:'Crystal canyon'},
  hint:{fi:'Lennä tunnelissa',en:'Fly through the tunnel'},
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
export const flights=[meadow,canyon,arctic];
export const games=[...flights,memory];
export const bonusRotation=[meadow,memory,canyon,arctic];
