// Pixel-art characters. Each letter is a colour from the skin's palette and "." is empty.
// Rows 8 wide are the left half of a symmetrical drawing. Side views face right.
// "e" is an eye, and "lid" is the colour that covers it in a blink.
// To add a skin, add an entry here. The popup and the page pick it up from this list.
// The canvas leaves a pixel on each side for the white edge.
FW.SPRITE = { w: 18, h: 21 };

FW.skins = {
  cat: {
    name: 'Cat', motion: 'walk', lid: 'o', feet: 'w',
    fidgets: ['look', 'dance'], taunt: 'Hiss!',
    colors: { e: '#2b1d2e', k: '#2b1d2e', o: '#f59a45', d: '#c86a22', w: '#fff0dc', p: '#f7a3a0', n: '#d4526e' },
    front: [
      '..kk....', '..kpk...', '..kpokkk', '..kooodo', '.koooodo', '.kooeooo', '.kooeoow', '.kpoowwn',
      '..koowww', '...kkkkk', '...kooww', '..koooww', '..kdooww', '...kkkkk'],
    back: [
      '..kk....', '..kok...', '..kookkk', '..kooodo', '.koooodo', '.koooodo', '.koooooo', '.koooooo',
      '..kooooo', '...kkkkk', '...koodd', '..koookd', '..kdookd', '...kkkkk'],
    side: [
      '.....kk...kk....', '.....kok..kpk...', '.....kookkkok...', '....koodooooook.', '....koodoooooook', '....koooooooeook',
      '.kk.koooooooeook', 'kook.kooooowwwnk', 'kok..koooowwwwk.', 'kookkkkkkkkkkk..', '.koooooooowwk...', '..kooodoodowk...',
      '...koooooowwk...', '...kkkkkkkkkk...'],
  },
  kid: {
    name: 'Kid', motion: 'walk', lid: 's', feet: 'b',
    fidgets: ['march', 'look'], taunt: 'Nyah nyah!',
    colors: { e: '#241a2b', k: '#241a2b', r: '#e0474c', m: '#a82c3a', h: '#5a3626', s: '#f2c39c', p: '#ea9a86', y: '#f6c945', g: '#cf9a22', w: '#fffaf0', b: '#3f5fb0' },
    front: [
      '....kkkk', '...krrrr', '..krrrrr', '..kmmmmm', '..khhshh', '..khssss', '..kssess', '..kpsess',
      '...kssss', '....kkkk', '...kyyyw', '..kyyyyw', '..ksgyyy', '...kkkkk'],
    back: [
      '....kkkk', '...krrrr', '..krrrrr', '..kmmmmm', '..khhhhh', '..khhhhh', '..khhhhh', '..khhhhh',
      '...khhhh', '....kkkk', '...kybbb', '..kyybbb', '..ksgbbb', '...kkkkk'],
    side: [
      '.....kkkkkk.....', '....krrrrrrk....', '...krrrrrrrrk...', '...kmmmmmmmmmkk.', '...khhhhhsssk...', '...khhhhssssk...',
      '...khhhsssesk...', '...khhhsssesk...', '....khhspsssk...', '.....kkkkkkk....', '...kkkyyyywk....', '..kbbkyyyyyk....',
      '..kbbkygssyk....', '...kkkkkkkk.....'],
  },
  frog: {
    name: 'Frog', motion: 'hop', lid: 'w', feet: 'd',
    fidgets: ['hop', 'look'], taunt: 'Ribbit!',
    colors: { e: '#1c3123', k: '#1c3123', g: '#7fcc58', d: '#4d9a3d', l: '#e3f5bd', w: '#ffffff', p: '#f2a08c' },
    front: [
      '..kkk...', '.kwwwk..', '.kwewkkk', '.kwewggg', '.kgggggg', 'kggggggg', 'kppggggg', 'kppkgggg',
      'kgggkkkk', '.kgggggg', '..kkklll', '..kgllll', '.kdgllll', '..kkkkkk'],
    back: [
      '..kkk...', '.kgggk..', '.kggggkk', '.kgggggg', '.kgggggg', 'kgggdggg', 'kggggggg', 'kggggggd',
      'kggggggg', '.kgggggg', '..kkkkkk', '..kggggg', '.kdggdgg', '..kkkkkk'],
    side: [
      '........kkk.....', '.......kwwwk....', '....kkkkwewkk...', '...kggggwewggk..', '..kgggggggggggk.', '..kggdgggggggggk',
      '.kggggggggppgggk', '.kgggdggggppgkkk', '.kggggggggkkkggk', '..kgggggggggggk.', '...kkkkkkkkkkk..', '..kgggggglllk...',
      '.kddggggllllk...', '..kkkkkkkkkkk...'],
  },
  ghost: {
    name: 'Ghost', motion: 'float', lid: 'w',
    fidgets: ['spin', 'look'], taunt: 'Boo!',
    colors: { e: '#3b3560', k: '#3b3560', w: '#fbfaff', s: '#cdc6ee', b: '#f5a9c4' },
    front: [
      '.....kkk', '...kkwww', '..kwwwww', '..kwwwww', '.kwwwwww', '.kwweeww', '.kwweeww', '.kbbwwww',
      '.kwwwwwk', '.kwwwwwk', '.kwwwwww', '.kswwwsw', '.kssksss', '..kk.kkk'],
    back: [
      '.....kkk', '...kkwww', '..kwwwww', '..kwwwww', '.kwwwwww', '.kwwwwww', '.kwwwwww', '.kwwwwww',
      '.kwwwwww', '.kwwwwww', '.kswwwws', '.kswwsws', '.kssksss', '..kk.kkk'],
    side: [
      '.....kkkkkk.....', '...kkwwwwwwkk...', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '.kwwwwwwwwwwwwk.', '.kwwwwwwweeweek.',
      '.kwwwwwwweeweek.', '.kswwwwwbbwwwwk.', '.kswwwwwwwwkwwk.', 'ksswwwwwwwwwwwk.', 'ksswwwwwwwwwwwk.', 'kssswwwswwwswwk.',
      '.ksskssskssssk..', '..kk.kkk.kkkk...'],
  },
  robot: {
    name: 'Robot', motion: 'walk', lid: 'v', feet: 'h',
    fidgets: ['look', 'spin'], taunt: 'Beep boop',
    colors: { e: '#62e6ff', k: '#1d2433', g: '#c3cedb', h: '#8593a6', v: '#22304a', c: '#62e6ff', r: '#ff5d5d', y: '#ffd166' },
    front: [
      '.......r', '.......k', '..kkkkkk', '.kgggggg', '.kgvvvvv', 'khgveevv', 'khgveevv', '.kgvvvvv',
      '.kgggggg', '..kkkkkk', '.kkggggg', 'khkgygvv', 'khkghgvv', '.kkkkkkk'],
    back: [
      '.......r', '.......k', '..kkkkkk', '.kgggggg', '.kgggggg', 'khgghhhh', 'khgggggg', '.kgghhhh',
      '.kgggggg', '..kkkkkk', '.kkggggg', 'khkgvvvv', 'khkgvccc', '.kkkkkkk'],
    side: [
      '.......rr.......', '.......kk.......', '...kkkkkkkkkk...', '..kggggggggggk..', '..kggggggvvvvk..', '..kgghhggvveevk.',
      '..kgghhggvveevk.', '..kggggggvvvvk..', '..kggggggggggk..', '...kkkkkkkkkk...', '....kggggggk....', '....kgkhhkgk....',
      '....kgkhhkgk....', '....kkkkkkkk....'],
  },
  slime: {
    name: 'Slime', motion: 'hop', lid: 't',
    fidgets: ['hop', 'spin'], taunt: 'Blorp!',
    colors: { e: '#4a1f56', k: '#4a1f56', t: '#d977d2', l: '#f6c1f0', d: '#a94ba8', w: '#ffffff', m: '#7a2b78' },
    front: [
      '......kkkk......', '....kkttttkk....', '...kttttttttk...', '..ktlltttttttk..', '..ktlttttttttk..', '.kttttttttttttk.',
      '.kttteetteetttk.', 'ktttteetteettttk', 'ktttttttttttttdk', 'kttttttkktttttdk', 'kdttttttttttttdk', '.kddddddddddddk.', '..kkkkkkkkkkkk..'],
    back: [
      '......kkkk......', '....kkttttkk....', '...kttttttttk...', '..kttttttttltk..', '..kttttttttltk..', '.kttttttttttttk.',
      '.kttttttttttttk.', 'kttttttttttttttk', 'kdtttttttttttttk', 'kdtttttttttttttk', 'kdttttttttttttdk', '.kddddddddddddk.', '..kkkkkkkkkkkk..'],
    side: [
      '......kkkk......', '....kkttttkk....', '...kttttttttk...', '..ktlltttttttk..', '..ktlttttttttk..', '.kttttttttttttk.',
      '.kttttttteeteek.', 'ktttttttteeteetk', 'kttttttttttttttk', 'kdtttttttttkkttk', 'kddttttttttttttk', '.kddddddddddddk.', '..kkkkkkkkkkkk..'],
  },
  bunny: {
    name: 'Bunny', motion: 'hop', feet: 'w', lid: 'w',
    fidgets: ['hop', 'march'], taunt: 'Thump thump',
    colors: { e: '#3a2b3a', k: '#3a2b3a', w: '#fdf6f0', s: '#e0cdca', p: '#f5a3b5', n: '#d9627a', t: '#3fa79b' },
    front: [
      '...kkk..', '...kpk..', '...kpk..', '...kpkkk', '..kwwwww', '.kwwwwww', '.kwwewww', '.kwwewww',
      '.kpwwwwn', '..kwwwww', '..kttttt', '..kswwww', '..kswwww', '...kkkkk'],
    back: [
      '...kkk..', '...kwk..', '...kwk..', '...kwkkk', '..kwwwww', '.kwwwwww', '.kwwwwww', '.kwwwwww',
      '.kwwwwww', '..kwwwww', '..kttttt', '..kwwwks', '..kwwkss', '...kkkkk'],
    side: [
      '......kkk.......', '.....kwpk.......', '.....kwpkkk.....', '.....kwpkwpk....', '.....kwwwwwkk...', '....kwwwwwwwwk..',
      '....kwwwwwwewk..', '....kwwwwwwewwk.', '....kwwwwwpwwnk.', '.....kwwwwwwwk..', '..kkktttttttk...', '.kwwkswwwwwwk...',
      '.kwwkswwwwwwk...', '..kkkkkkkkkkk...'],
  },
  penguin: {
    name: 'Penguin', motion: 'walk', feet: 'o', lid: 'w',
    fidgets: ['dance', 'look'], taunt: 'Honk!',
    colors: { e: '#1b2233', k: '#1b2233', b: '#3b4f78', w: '#fbfbff', o: '#ffab3d', p: '#f7b3bd' },
    front: [
      '........', '....kkkk', '..kkbbbb', '..kbbbbb', '.kbbwwbb', '.kbwwwwb', '.kbwewww', '.kbwewwo',
      '.kbpwwoo', '.kbbwwww', 'kbkbwwww', 'kbkwwwww', '.kkwwwww', '..kkkkkk'],
    back: [
      '........', '....kkkk', '..kkbbbb', '..kbbbbb', '.kbbbbbb', '.kbbbbbb', '.kbbbbbb', '.kbbbbbb',
      '.kbbbbbb', '.kbbbbbb', 'kbkbbbbb', 'kbkbbbbb', '.kkbbbbb', '..kkkkkk'],
    side: [
      '................', '......kkkkk.....', '....kkbbbbbkk...', '....kbbbbbbbk...', '...kbbbbbwwwk...', '...kbbbbwwwwwk..',
      '...kbbbbwwewwk..', '...kbbbbwwewooo.', '...kbbbbbpwwook.', '...kbbbbbbwwwk..', '..kbbkbbbwwwwk..', '..kbbbkbwwwwwk..',
      '.kkbbbkbwwwwk...', '..kkkkkkkkkkk...'],
  },
  wizard: {
    name: 'Wizard', motion: 'walk', feet: 'd', lid: 's',
    fidgets: ['spin', 'dance'], taunt: 'Behold!',
    colors: { e: '#231b3d', k: '#231b3d', v: '#7a5cd6', d: '#5238a0', y: '#ffd75e', s: '#f2c39c', p: '#ea9a86', w: '#f4f1fa' },
    front: [
      '......kk', '.....kvv', '.....kvv', '....kvvy', '...kvvvv', '.kkddddd', 'kvvvvvvv', '.kkkssss',
      '..kwsess', '..kwsess', '..kwwwwp', '..kwwwww', '.kvvkwww', '..kkkkkk'],
    back: [
      '......kk', '.....kvv', '.....kvv', '....kvvv', '...kvvvv', '.kkddddd', 'kvvvvvvv', '.kkkwwww',
      '..kwwwww', '..kwwwww', '..kwwwww', '..kvwwww', '.kvvvwww', '..kkkkkk'],
    side: [
      '...kkk..........', '..kvvvkk........', '..kkkvvvk.......', '....kvvyvk......', '...kvvvvvvk.....', '..kdddddddddk...',
      '.kvvvvvvvvvvvk..', '..kkkwwssskkk...', '...kwwwssesk....', '...kwwwssessk...', '...kwwwwwwppk...', '...kvvwwwwwwk...',
      '..kvvvsvwwwwk...', '..kkkkkkkkkkk...'],
  },
  dino: {
    name: 'Dino', motion: 'walk', feet: 't', lid: 't',
    fidgets: ['march', 'dance'], taunt: 'Rawr!',
    colors: { e: '#123a3a', k: '#123a3a', t: '#45bfae', d: '#2c8f86', l: '#e6f7c8', o: '#ff9d4d', p: '#f59a9a' },
    front: [
      '......ko', '...kkkko', '..kttttt', '.ktttttt', '.ktttttt', '.kttettt', '.kttettt', '.kpttttt',
      '.kttlkll', '..kkllll', '..kttkkk', '.kdttlll', '..kttlll', '..kkkkkk'],
    back: [
      '......ko', '...kkkko', '..ktttto', '.kttttto', '.ktttttt', '.kttttto', '.kttttto', '.ktttttt',
      '.kttttto', '..kkttto', '..kttttt', '.kdtttto', '..ktttto', '..kkkkkk'],
    side: [
      '......o.kkkkkk..', '......okttttttk.', '.....okttttettk.', '.....okttttettk.', '....okttttpttttk', '....oktttttkkkkk',
      '...okttttllllk..', '...okttttkkkk...', '..okttttllk.....', 'k.okttttllkkk...', 'ktkttttttlldk...', 'kttttttttllk....',
      '.kttttttlllk....', '..kkkkkkkkkk....'],
  },
  lumi: {
    name: 'Lumi', motion: 'float', lid: 'c',
    fidgets: ['spin', 'hop'], taunt: 'Catch me!',
    colors: { e: '#2a1a2e', k: '#2a1a2e', c: '#f6e0b4', d: '#cf9c58', r: '#b8577a', y: '#ffd66b' },
    front: [
      '.k.k....', '..kk....', '...kk...', '....kkkk', '...kcccc', '..kccccc', '..kceecc', '..kceecc',
      'kkkccccc', 'krrkdddd', 'kryrkckk', 'krrrkkyy', '.krykkyy', '..kkkkkk'],
    back: [
      '.k.k....', '..kk....', '...kk...', '....kkkk', '...kcccc', '..kccccc', '..kccccc', '..kccccc',
      'kkkkdddd', 'krrrrkcc', 'kryyrrkc', 'kryyrrkc', '.krrrrkc', '..kkkkkk'],
    side: [
      '...........k.k..', '...........kk...', '..........kk....', '......kkkkk.....', '.....kccccckk...', '....kcccccccck..',
      '....kcccccceek..', '.kkkkcccccceek..', 'krrrrkcccccck...', 'kryyrrkdddddk...', 'kryyrrkccckkk...', '.krrrrkcckyyyk..',
      '..kkkkkcckyyyk..', '....kkkkkkkkkk..'],
  },
  brio: {
    name: 'Brio', motion: 'walk', feet: 'd', lid: 'k',
    fidgets: ['march', 'spin'], taunt: 'Have at you!',
    colors: { e: '#ffcf5c', k: '#14222b', g: '#2fa596', h: '#8ae8d2', d: '#1f7277', y: '#f2b134', s: '#aebfcc' },
    front: [
      '....kk..', '....kdkk', '.....kdd', '...kkkdd', '..kggggggggggk.s', '.kghgggggggghgks', '.kgkkkkkkkkkkgks', '.kgkkekkkkekkgks',
      '.kgkkekkkkekkgks', '..kggggggggggk.s', '.kkyyyyyyyyyykyy', 'kgkgghddddhggkgk', 'kgkggddddddggkgk', '..kkkkkk'],
    back: [
      '....kk..', '....kdkk', '.....kdd', '...kkkdd', '..kggggg', '.kghgggg', '.kgggggg', '.kgggggg',
      '.kgggggg', '..kggggg', '.kkyyyyy', 'kgkghggk', 'kgkgggdk', '..kkkkkk'],
    side: [
      '............kk..', '.........kkkdk..', '........kdddk...', '.....kkkkdkk....', '....kggggggk....', '...kghgggggkk...',
      '...kgggggkkkk...', '...kgggggkkek...', '...kgggggkkek...', '....kggggggk....', '..kkkyyyyyyk....', '.khgggkggdgkysss',
      '.kgggdkgddk.....', '..kkkkkkkkk.....'],
  },
};

// How far the body lifts in each step of the walk cycle. Index 0 is standing.
const LIFT = { walk: [0, 1, 0, 1, 0], hop: [0, 1, 3, 2, 0], float: [2, 2, 3, 3, 2] };
const FEET = [4, 9]; // left edge of each foot

const full = (row) => [...(row.length === 8 ? row + [...row].reverse().join('') : row)];

/**
 * Returns draw(skin, facing, step, { blink, sit, ride }). Steps: 0 stands, -1 breathes, 1 to 4 walk.
 * `ride` is 1 or 2 for the two frames of the hoverboard the character uses while the page scrolls.
 */
FW.painter = (canvas) => {
  canvas.width = FW.SPRITE.w;
  canvas.height = FW.SPRITE.h;
  const g = canvas.getContext('2d');
  let drawn = '';

  return (id, facing, step, { blink = false, sit = false, ride = 0 } = {}) => {
    const wanted = [id, facing, step, blink, sit, ride].join();
    if (wanted === drawn) return;
    drawn = wanted;

    const skin = FW.skins[id] ?? FW.skins.cat;
    const sideways = facing === 'left' || facing === 'right';
    const rows = sideways ? skin.side : facing === 'up' ? skin.back : skin.front;
    const lift = ride ? (skin.feet ? 0 : 2) : sit ? (skin.feet ? -2 : 0) + (step ? 1 : 0) : step === -1 ? LIFT[skin.motion][0] - 1 : LIFT[skin.motion][step];
    const ground = FW.SPRITE.h - 2;

    const pixels = [];
    if (skin.feet && !sit && !ride) {
      FEET.forEach((left, i) => {
        const raised = skin.motion === 'hop' ? lift : step === 1 + i * 2 ? 1 : 0;
        const stride = sideways && skin.motion === 'walk' && step % 2 === 1 ? ((step === 1) === (i === 0) ? 1 : -1) : 0;
        for (let n = 0; n < 9; n++) {
          pixels.push([left + stride + (n % 3), ground - 3 - raised + Math.floor(n / 3), skin.colors[n === 4 ? skin.feet : 'k']]);
        }
      });
    }
    const top = ground - (skin.feet ? 2 : 0) - rows.length - lift;
    rows.forEach((row, y) => {
      full(row).forEach((c, x) => {
        // Closed eyes keep only their bottom row, which reads as a lid.
        const shut = blink && c === 'e' && rows[y + 1] && full(rows[y + 1])[x] === 'e';
        if (c !== '.') pixels.push([x, top + y, skin.colors[shut ? skin.lid : c]]);
      });
    });

    if (ride) {
      for (let x = 0; x < 16; x++) {
        const tip = x === 0 || x === 15;
        pixels.push([x, ground - (tip ? 3 : 2), '#22305c'], [x, ground - (tip ? 2 : 1), tip ? '#22305c' : x % 4 < 2 ? '#ff7eb6' : '#ffd166']);
      }
      for (const x of [3, 4, 11, 12]) pixels.push([x, ground, ride === 1 ? '#7be7ff' : '#ffffff']);
    }

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = 'rgb(20 16 30 / 0.3)';
    g.fillRect(4, ground - 1, 10, 2);
    g.fillRect(3, ground - 1, 12, 1);
    if (facing === 'left') g.setTransform(-1, 0, 0, 1, FW.SPRITE.w - 1, 0);
    else g.setTransform(1, 0, 0, 1, 1, 0);

    // A white edge keeps the dark outline visible on dark mode and on photos.
    g.fillStyle = '#fff';
    for (const [x, y] of pixels) {
      g.fillRect(x - 1, y, 3, 1);
      g.fillRect(x, y - 1, 1, 3);
    }
    for (const [x, y, color] of pixels) {
      g.fillStyle = color;
      g.fillRect(x, y, 1, 1);
    }
  };
};
