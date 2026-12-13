import { at, group, path, line, dot, glint, repeat, stage } from './stage.js';

const place = (x,y,k,art,r=0) => group(at(x,y,k,r),art);
export function planet({gradient}) {
  return dot(0,0,88,gradient(['#ffdda0','#ff8894','#9d5bd8']))
    +path('M-85 -19 Q-32 -36 84 -26 L88 -9 Q-52 -16 -88 5Z','#ffe3bd77')
    +path('M-67 57 Q-9 31 84 26 Q20 106 -67 57','#7336b654')
    +line('M-89 -27 C-266 -5 -74 56 105 27 Q207 7 87 -23','#fff1b1',13)+glint(117,24,1.7);
}

export function skyline({gradient}) {
  const tower = gradient(['#4078cb','#222673']);
  return repeat(16,i=>place(i*99,0,.7+(i*17%7)*.09,
    path('M-55 0 V-207 L-32 -238 H36 L55 -217 V0Z',tower,'#5edff5',3)
    +line('M-24 -226 H26 M0 -237 V-278','#5af2ff',5)+dot(0,-280,8,'#ffc450')
    +repeat(6,j=>line('M-30 '+(j*31-189)+' h20 m22 0h19',j%3?'#59baff':'#ffd888',9))));
}


// Independent lights in the sky and foreground keep the painted figures still.
export function scenery(id) {
  const s = stage();
  const light = id==='robot' ? '#9aebff' : id==='princess' ? '#ffd0aa' : '#ffe499';
  const sky = repeat(3,n => '<g class="stardust dust-'+n+'">'
    + repeat(14,i => glint((71+389*i+224*n)%1440,(107*i+57*n)%480,.14+i%3*.09,'#f3fcff'))
    + '</g>');
  const embers = repeat(4,n => '<g class="embers dust-'+n+'">'
    + repeat(11,i => place((277*i+165*n)%1440,480+(79*i+n*56)%435,.55+i%5*.18,
      dot(0,0,9,light+'10')+dot(0,0,4,light+'30')+dot(0,0,1.6,light)))
    + '</g>');
  const meteor = '<g class="meteor">'+group(at(1045,28,1,-17),
    path('M0 0L212 -1L0 2Z',s.gradient(['#fff9de','#fcdc9b00'],true))+glint(0,0,.49,light))+'</g>';
  return s.compose(sky+embers+meteor,'0 0 1440 900').still(0)
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ');
}
