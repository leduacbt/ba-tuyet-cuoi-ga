window.GAME_SPRITES = (function () {
  const HERO_PALETTE = {
    ".": null,
    "K": "#1a1418",
    "H": "#1c1b24",
    "h": "#43455c",
    "u": "#222126",
    "S": "#f8d0b0",
    "s": "#dfab85",
    "C": "#f28b8b",
    "W": "#ffffff",
    "M": "#7c1d28",
    "m": "#e05866",
    "G": "#4d8536",
    "g": "#6eab4e",
    "d": "#2c541f",
    "P": "#282a3b",
    "p": "#424561",
    "N": "#c78342",
    "F": "#fff8e7",
    "f": "#edd5aa",
    "q": "#c8a779",
    "A": "#f09a2b",
    "a": "#ffd15c",
    "R": "#e0242c",
    "r": "#ff6254",
    "Y": "#ffaa1c",
    "y": "#ffe16b",
    "o": "#c96810",
    "T": "#1a6156",
    "t": "#32967f",
    "E": "#10292d"
};
  const HERO_MID = [
    ".................KKKKKK.......................",
    "...............KKHHHHHHKK.....................",
    "..............KHHhHHHhHHHK....................",
    ".............KHHHhHHHhHHHHK...................",
    ".............KHHHHHSSHHHHHK...................",
    "............KHHHHHSSSSHHHHHK..................",
    "..........hHKHHSSSSSSSSSHHHK..................",
    "........HHHHKHHSKKSSSSKKSHHK..................",
    ".........HHHKHHKSSKSSKSSKHHK..................",
    "..........HHKHSSSSSSsSSSSSHK..................",
    ".............KSCCSSSSSSCCSK...................",
    "..............KSsWWWMWWsSK....................",
    "..............KSSWMmmMWSSK....................",
    "...............KSSmmmmSSK.....................",
    "................KssssssK......................",
    ".................KKKKKK.....KK................",
    "................KKsSSsK....KSSK...............",
    ".....KK........KggsuusgK...KSSK..KK.KK........",
    "....KTTK......KgGdgKKgdGK.KSSsSKKrrKrrK.......",
    "...KtTK......KgGGGGdGGGGGKKSSssKrRRrRRrK......",
    "..KEtTEK.....KgGGGGdGGGGGGGSSsKKRRRRRRRK......",
    ".KEEtTTEK....KGGGGGuGGGGGGGKssKKRRRRRRK.......",
    "KEEtTTTEK....KGGGGGdGGGdGGK.KKKaAAWWKK........",
    "KETTTETtEK...KdGGGGuGGGGGK...KKAAWWWKKKKK.....",
    ".KEETTTtEKKKKKKddGGGGGGdK...KAKAAWWKKyyyYK....",
    "..KETTTTKKAAAAAKKKPPpPPK....KAKAAAWWWYYYYyK...",
    "...KETTKaAAAAAAAAKPPpPPK....KAKAAAaaKoooYK....",
    "....KEKAAaAAAAAAAKPPPPK....KAFFKKKKKrRKKK.....",
    ".....KAAaAAaKKKKKKKPPPK...KAAFFFFFKRRRK.......",
    ".....KAAAAAKFFFFFFFKPPKK.KAAAaAAAaKKRRK.......",
    ".....KAAAFKFFFFFFFFfKKFFKFFFFFFFAAK.KK........",
    ".....KFFFKFFFFfffffFKKFFFFFFFFFFFFK...........",
    ".....KFFFFKFfffqqffKKFFFFFFFFFFFFfK...........",
    ".....KFFFFFKqqKKqqKFFFFFFFFFFFFFfK............",
    ".....KFFFFFFKKFFKKFFFFFFFFFFFFFffK............",
    "......KfFFFFFFFFFFFFFFFFFFFFFFffK.............",
    ".......KffFFFFFFFFFFFFFFFFFFfffK..............",
    "........KfffffFFFFFFFFFFfffffqK...............",
    ".........KKqqqqqffffffqqqqqqKK................",
    "...........KKKqqqqqqqqqqqKKK..................",
    "..............KKKKKKKKKKK.....................",
    "...............KoYK.KoYK......................",
    "...............KYYyKKYYyK.....................",
    "................KKK..KKK......................",
    "..............................................",
    ".............................................."
];
  const HERO_DOWN = [
    "...............KKHHHHHHKK.....................",
    "..............KHHhHHHhHHHK....................",
    ".............KHHHhHHHhHHHHK...................",
    ".............KHHHHHSSHHHHHK...................",
    "............KHHHHHSSSSHHHHHK..................",
    ".........hHHKHHSSSSSSSSSHHHK..................",
    ".......HHHHHKHHSKKSSSSKKSHHK..................",
    "........HHHHKHHKSSKSSKSSKHHK..................",
    ".........HH.KHSSSSSSsSSSSSHK..................",
    ".............KSCCSSSSSSCCSK...................",
    "..............KSsWWWMWWsSK....................",
    "..............KSSWMmmMWSSK....................",
    "...............KSSmmmmSSK.....................",
    "................KssssssK....KK................",
    ".................KKKKKK....KSSK...............",
    "................KKsSSsK....KSSK...............",
    ".....KK........KggsuusgK..KSSsSK..............",
    "....KTTK......KgGdgKKgdGK.KSSssK.KK.KK........",
    "...KtTK......KgGGGGdGGGGGKKSSsK.KrrKrrK.......",
    "..KEtTEK.....KgGGGGdGGGGGGGKssKKrRRrRRrK......",
    ".KEEtTTEK....KGGGGGuGGGGGGGKKK.KRRRRRRRK......",
    "KEEtTTTEK....KGGGGGdGGGdGGK....KRRRRRRK.......",
    "KETTTETtEK...KdGGGGuGGGGGK....KaAAWWKKKKK.....",
    ".KEETTTtEK....KddGGGGGGdK....KKAAWWWKyyyYK....",
    "..KETTTTEKKKKKKKKKPPpPPK....KAKAAWWKKYYyyyK...",
    "...KETTTKKAAAAAAKKPPpPPK....KAKAAAWWWMMMMK....",
    "....KETKaAAAAAAAAKPPPPK.....KAKAAAaaKoooYK....",
    ".....KKAAaAAAAAAAKPPPPK....KAFFKKKKKrRYYK.....",
    ".....KAAaAAaAKKKKKKPPPK...KAAFFFFFKRRRKK......",
    ".....KAAAAAAKFFFFFKKNKKK.KAAAaAAAaKKRRK.......",
    ".....KAAAFFKFFFFFFKNNKFFKFFFFFFFAAK.KK........",
    ".....KFFFFKFFFFFFFKKKFFFFFFFFFFFFFK...........",
    ".....KFFFKFFFFFfffKFFFFFFFFFFFFFFfK...........",
    ".....KFFKFFFFFfffKFFFFFFFFFFFFFFfK............",
    ".....KFKFFFFffffKFFFFFFFFFFFFFFffK............",
    "......KKFFFffffKFFFFFFFFFFFFFFffK.............",
    ".......KKFFfffKFFFFFFFFFFFFFfffK..............",
    "........KKqqqKFFFFFFFFFFfffffqK...............",
    ".........KKKKqqqffffffqqqqqqKK................",
    "...........KKKqqqqqqqqqqqKKK..................",
    "..............KKKKKKKKKKK.....................",
    "...............KoYK.KoYK......................",
    "..............KYYyKKYYyK......................",
    "...............KKK..KKK.......................",
    "..............................................",
    ".............................................."
];
  const HERO_UP = [
    "..............................................",
    ".................KKKKKK.......................",
    "...............KKHHHHHHKK.....................",
    "..............KHHhHHHhHHHK....................",
    ".............KHHHhHHHhHHHHK...................",
    ".............KHHHHHSSHHHHHK...................",
    "............KHHHHHSSSSHHHHHK..................",
    "..........hHKHHSSSSSSSSSHHHK..................",
    "........HHHHKHHSKKSSSSKKSHHK..................",
    ".........HHHKHHKSSKSSKSSKHHK..................",
    "..........HHKHSSSSSSsSSSSSHK..................",
    ".............KSCCSSSSSSCCSK...................",
    "..............KSsWWWMWWsSK....................",
    "..............KSSWMmmMWSSK....................",
    "...............KSSmmmmSSK.....................",
    "................KssssssK......................",
    ".........KKK.....KKKKKK.....KK................",
    "........KFFFK...KKsSSsK....KSSK..KK.KK........",
    ".....KKKFFFfFK.KggsuusgK...KSSK.KrrKrrK.......",
    "....KTKFFFFFFKKgGdgKKgdGK.KSSsSKrRRrRRrK......",
    "...KtTKFFFFffKgGGGGdGGGGGKKSSssKRRRRRRRK......",
    "..KEtTEKFFfffKgGGGGdGGGGGGGSSsKKRRRRRRK.......",
    ".KEEtTTEKffffKGGGGGuGGGGGGGKssKaAAWWKK........",
    "KEEtTTTEKKKKKKGGGGGdGGGdGGK.KKKAAWWWKKKKK.....",
    "KETTTETtEKKKKKdGGGGuGGGGGK..KAKAAWWKKyyyYK....",
    ".KEETTTtKKAAAAKddGGGGGGdK...KAKAAAWWWYYYYyK...",
    "..KETTTKaAAAAAAKKKPPpPPK....KAKAAAaaKoooYK....",
    "...KETKAAaAAAAAAAKPPpPPK...KAFFKKKKKrRKKK.....",
    "....KKAAaAAaAAFFFKPPPPK...KAAFFFFFKRRRK.......",
    ".....KAAAAAAAKKKAKPPPPKK.KAAAaAAAaKKRRK.......",
    ".....KAAAFFFKFFFKFKPPPKFKFFFFFFFAAK.KK........",
    ".....KFFFFFKFFFffKFKNKFFFFFFFFFFFFK...........",
    ".....KFFFFFFKfffKFKNNKFFFFFFFFFFFfK...........",
    ".....KFFFFFFFKKKFFFKKFFFFFFFFFFFfK............",
    ".....KFFFFFFFFFFFFFFFFFFFFFFFFFffK............",
    "......KfFFFFFFFFFFFFFFFFFFFFFFffK.............",
    ".......KffFFFFFFFFFFFFFFFFFFfffK..............",
    "........KfffffFFFFFFFFFFfffffqK...............",
    ".........KKqqqqqffffffqqqqqqKK................",
    "...........KKKqqqqqqqqqqqKKK..................",
    "..............KKKKKKKKKKK.....................",
    "...............KoYK.KoYK......................",
    "...............KYYYKKYYYK.....................",
    "................KKK..KKK......................",
    "..............................................",
    ".............................................."
];
  const HERO_HURT = [
    ".................KKKKKK.......................",
    "...............KKHHHHHHKK.....................",
    "..............KHHhHHHhHHHK....................",
    ".............KHHHhHHHhHHHHK...................",
    ".............KHHHHHSSHHHHHK...................",
    "............KHHHHSSSSSSHHHHK..................",
    "..........hHKHHHSSSSSSSSHHHK..................",
    "........HHHHKHHSKSKSSKSKSHHK..................",
    ".........HHHKHHSSKSSSSKSSHHK..................",
    "..........HHKHSSKSKSSKSKSSHK..................",
    ".............KSCSSSSSSSSCSK...................",
    "..............KSSSSKKKSSSK....................",
    "..............KSSSKMMMKSSK....................",
    "...............KSSKmmmKSK.....................",
    "................KssKKKsK......................",
    ".................KKKKKK.....KK................",
    "................KKsSSsK....KSSK...............",
    ".....KK........KggsuusgK...KSSK..KK.KK........",
    "....KTTK......KgGdgKKgdGK.KSSsSKKrrKrrK.......",
    "...KtTK......KgGGGGdGGGGGKKSSssKrRRrRRrK......",
    "..KEtTEK.....KgGGGGdGGGGGGGSSsKKRRRRRRRK......",
    ".KEEtTTEK....KGGGGGuGGGGGGGKssKKRRRRRRK.......",
    "KEEtTTTEK....KGGGGGdGGGdGGK.KKKaAWWWWWKKK.....",
    "KETTTETtEK...KdGGGGuGGGGGK...KKAAWKWKWyyYK....",
    ".KEETTTtEKKKKKKddGGGGGGdK...KAKAAWWKWWYyyyK...",
    "..KETTTTKKAAAAAKKKPPpPPK....KAKAAWKWKWMMMK....",
    "...KETTKaAAAAAAAAKPPpPPK....KAKAAWWWWWooYK....",
    "....KEKAAaAAAAAAAKPPPPK....KAFFKKKKKrRYYK.....",
    ".....KAAaAAaKKKKKKKPPPK...KAAFFFFFKRRRKK......",
    ".....KAAAAAKFFFFFFFKPPKK.KAAAaAAAaKKRRK.......",
    ".....KAAAFKFFFFFFFFfKKFFKFFFFFFFAAK.KK........",
    ".....KFFFKFFFFfffffFKKFFFFFFFFFFFFK...........",
    ".....KFFFFKFfffqqffKKFFFFFFFFFFFFfK...........",
    ".....KFFFFFKqqKKqqKFFFFFFFFFFFFFfK............",
    ".....KFFFFFFKKFFKKFFFFFFFFFFFFFffK............",
    "......KfFFFFFFFFFFFFFFFFFFFFFFffK.............",
    ".......KffFFFFFFFFFFFFFFFFFFfffK..............",
    "........KfffffFFFFFFFFFFfffffqK...............",
    ".........KKqqqqqffffffqqqqqqKK................",
    "...........KKKqqqqqqqqqqqKKK..................",
    "..............KKKKKKKKKKK.....................",
    "...............KoYK.KoYK......................",
    "...............KYYyKKYYyK.....................",
    "................KKK..KKK......................",
    "..............................................",
    ".............................................."
];

  const DIAMOND_PALETTE = {
    '.': null,
    'K': '#0e2d4a',
    'C': '#3ed2ff',
    'c': '#1c96db',
    'L': '#aef4ff',
    'W': '#ffffff',
    'D': '#1661ab',
  };
  const DIAMOND_GRID = [
    '..............',
    '...KKKKKKKK...',
    '..KLLWWWWCCK..',
    '.KLLWWCCCCccK.',
    'KLLLLCCCCCCccK',
    'KKKKKKKKKKKKKK',
    'KcCCLLLLCCccDK',
    '.KcCCLLCCccDK.',
    '..KcCCCCCCDDK.',
    '...KcCCCCDDK..',
    '....KcCCDDK...',
    '.....KCDDK....',
    '......KKK.....',
    '..............',
  ];

  const DRUMSTICK_PALETTE = {
    '.': null,
    'K': '#3b1e0a',
    'B': '#fff5df',
    'b': '#e0cdb0',
    'G': '#e88b25',
    'g': '#ffb647',
    'h': '#ffe08a',
    'D': '#b05114',
  };
  const DRUMSTICK_GRID = [
    '................',
    '.......KKKKK....',
    '.....KKghhhhKK..',
    '....KgghhgGGGGK.',
    '....KggggGGGGDK.',
    '...KggggGGGGDDK.',
    '...KGGGgGGGGDDK.',
    '..KKKKGGGGGGDK..',
    '.KBBbKGGGGGDDK..',
    '.KBBbKDDDDDDK...',
    '..KKbKKKDDKK....',
    '.KBBbK..KK......',
    '..KKK...........',
    '................',
  ];

  const FEATHER_PALETTE = {
    '.': null,
    'K': '#856e52',
    'W': '#fff7e2',
    'f': '#ecd4aa',
  };
  const FEATHER_GRID = [
    '..KKK..',
    '.KWWfK.',
    'KWWfffK',
    '.KfffK.',
    '..KKK..',
  ];

  const SPARKLE_PALETTE = {
    '.': null,
    'W': '#ffffff',
    'Y': '#ffe866',
  };
  const SPARKLE_GRID = [
    '...Y...',
    '...W...',
    '..YMY..',
    'YWWWWWY',
    '..YMY..',
    '...W...',
    '...Y...',
  ].map(r => r.replace(/M/g, 'W'));

  // Compile matrix to an offscreen crisp canvas
  function compileSprite(rows, palette) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const color = palette[ch];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return canvas;
  }

  // Generate crisp pixel-art medal canvases
  function compileMedal(tier) {
    const palettes = {
      bronze: { o: '#4a2610', a: '#d4823d', b: '#f5b26b', c: '#8f4d1e', w: '#ffe3bd' },
      silver: { o: '#2f3847', a: '#a9b6c7', b: '#e1e9f2', c: '#6e7b8f', w: '#ffffff' },
      gold:   { o: '#5c3c09', a: '#f0b624', b: '#ffe778', c: '#b87b0b', w: '#fff9d6' },
      diamond:{ o: '#0e2d4a', a: '#3ed2ff', b: '#aef4ff', c: '#1661ab', w: '#ffffff' },
    };
    const p = palettes[tier];
    const grid = [
      '......OOOOOOOO......',
      '....OOBBBBBBBBOO....',
      '...OBBAAAAAAAAABO...',
      '..OBAAWWWWWWAAABCO..',
      '.OBAWAAAAAAAAABACCO.',
      '.OBAAWWAAAAAWWAACCO.',
      'OBAWWAAWWWWWAAAWACCO',
      'OBAWAAWWAAAWWAAWACCO',
      'OBAWAAWAAAAAWAAWACCO',
      'OBAWAAWAAWAAWAAWACCO',
      'OBAWAAWAAAAAWAAWACCO',
      'OBAWAAWWAAAWWAAWACCO',
      'OBAAWAAWWWWWAAWACCCO',
      '.OBAAWAAAAAAAACCCO..',
      '.OBBAAAWWWWWCCCCCO..',
      '..OBBAACCCCCCCCCO...',
      '...OBBCCCCCCCCOO....',
      '....OOCCCCCCCCO.....',
      '......OOOOOOOO......',
    ];
    if (tier === 'diamond') {
      // Replace center with shiny diamond emblem inside medal
      const d = DIAMOND_GRID;
      const canvas = compileSprite(grid, { '.': null, O: p.o, A: p.a, B: p.b, C: p.c, W: p.w });
      const ctx = canvas.getContext('2d');
      const dImg = compileSprite(d, DIAMOND_PALETTE);
      ctx.drawImage(dImg, 3, 3);
      return canvas;
    }
    return compileSprite(grid, { '.': null, O: p.o, A: p.a, B: p.b, C: p.c, W: p.w });
  }

  return {
    compileAll() {
      return {
        hero: {
          mid: compileSprite(HERO_MID, HERO_PALETTE),
          down: compileSprite(HERO_DOWN, HERO_PALETTE),
          up: compileSprite(HERO_UP, HERO_PALETTE),
          hurt: compileSprite(HERO_HURT, HERO_PALETTE),
        },
        diamond: compileSprite(DIAMOND_GRID, DIAMOND_PALETTE),
        drumstick: compileSprite(DRUMSTICK_GRID, DRUMSTICK_PALETTE),
        feather: compileSprite(FEATHER_GRID, FEATHER_PALETTE),
        sparkle: compileSprite(SPARKLE_GRID, SPARKLE_PALETTE),
        medals: {
          bronze: compileMedal('bronze'),
          silver: compileMedal('silver'),
          gold: compileMedal('gold'),
          diamond: compileMedal('diamond'),
        },
      };
    },
  };
})();
