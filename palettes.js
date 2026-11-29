'use strict';
/* Alike Arts — color sets. Curated sets are written as a few anchor colors and expanded into
   tints and shades; harmony sets are generated around the color wheel. */
(function () {
  const P = AA.PALETTES = [];
  const hx = s => s.trim().split(/\s+/).map(c => '#' + c.toLowerCase());
  const mix = (a, b, t) => { const p = hex2rgb(a), q = hex2rgb(b); return rgb2hex(lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)); };
  const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return rgb2hex(f(0) * 255, f(8) * 255, f(4) * 255); };
  const raw = (group, name, s) => P.push({ group, name, colors: hx(s) });
  /* anchors -> one row of light tints, the anchors, one row of deep shades */
  const set = (group, name, s) => { const a = hx(s); P.push({ group, name, colors: a.map(c => mix(c, '#ffffff', .45)).concat(a, a.map(c => mix(c, '#000000', .38))) }); };
  const many = (group, list) => { for (const line of list.trim().split('\n')) { const i = line.indexOf(':'); set(group, line.slice(0, i).trim(), line.slice(i + 1)); } };

  let g = 'Essentials';
  raw(g, 'Basic', '000000 3a3a3a 7a7a7a bdbdbd ffffff 7b1e1e e53935 ff7043 ffb300 fdd835 c0ca33 43a047 00897b 00acc1 1e88e5 3949ab 8e24aa d81b60 6d4c41 ffccbc ffe0b2 fff9c4 dcedc8 b2dfdb bbdefb d1c4e9 f8bbd0 4e342e 263238 ff5d5d 5b8cff 3ddc84');
  raw(g, 'Pastel', 'ffd1dc ffb3ba ffdfba ffffba baffc9 bae1ff d5baff f6c1ff c9f0ff e2f0cb fde2e4 fad2e1 cddafd dfe7fd bee1e6 f0efeb fff1e6 e2ece9 d8e2dc ece4db');
  raw(g, 'Vivid', 'ff0054 ff5400 ffbd00 9dff00 00f5d4 00bbf9 3a0ca3 9b5de5 f15bb5 fee440 06d6a0 118ab2 ef476f ffd166 073b4c e63946 2a9d8f 264653 f4a261 e76f51');
  raw(g, 'Rainbow', 'ff0000 ff4000 ff8000 ffbf00 ffff00 bfff00 80ff00 00ff00 00ff80 00ffff 00bfff 0080ff 0000ff 4000ff 8000ff bf00ff ff00ff ff0080');
  raw(g, 'Primary and secondary', 'ff0000 ff8000 ffff00 00a651 0000ff 8000ff ffffff 000000');
  raw(g, 'Web colors', '000000 808080 c0c0c0 ffffff 800000 ff0000 808000 ffff00 008000 00ff00 008080 00ffff 000080 0000ff 800080 ff00ff');

  many('Skin, hair and eyes', `
Skin, fair: f9e4d4 f3d0b9 e8b796 d99a78 c47f61
Skin, light warm: ffe0bd ffcd94 eac086 dba873 c68642
Skin, olive: e6c8a0 d2aa7d b98c5f 9c7248 7d5a36
Skin, tan: e0ac69 c68642 a9703c 8d5524 6f3f17
Skin, brown: b07a52 96623f 7b4b2a 623a1e 4a2a14
Skin, deep: 7a4a2b 643a20 4f2c17 3b2010 28150a
Skin, cool undertone: f6dcd6 e9bfb8 d79f9a b97f7d 946060
Skin, fantasy: a8e6cf 9ad0f5 d7b7f5 f5a9b8 b0b7c6
Blush and lips: f8c8c8 f29b9b e06c75 c94c5a 9e2f45
Hair, blonde: fbf2c0 f2da91 e0b95b c49a3a 9a7424
Hair, brown: b98b5e 96673c 744a26 573419 3b210e
Hair, black and gray: e6e6e6 a8a8a8 6b6b6b 2f2f33 0f0f12
Hair, red and auburn: f2a65a e07a3a c4552a 9a3b1e 6e2714
Hair, fantasy: ff8fd1 b28dff 6fd3ff 6ff0c0 ffe66f
Eyes: 6fa8dc 3d7ab8 5b9e6f 8a6a3a 3b2a1a`);
  raw('Skin, hair and eyes', 'Skin tones, all', '3b2219 5c3a21 7a4a2b 8d5524 a56b46 c68642 d9a066 e0ac69 f1c27d f6d2a8 ffdbac ffe6cc f7c5b0 e8a798 d98880 c06c6c ffb6a3 f4978e 8a4f4f 5e3434');

  many('Nature', `
Forest: 0b3d0b 1f6b2a 3c8d2f 86b049 c9e265
Rainforest: 0a3323 14573a 1f8a4c 66c16a d9f2a2
Meadow: 4c9a2a 7cc242 c6e377 fff3a3 f7c6d9
Foliage: 1b4d1b 2f7a2f 55a630 95c94a d6e88a
Autumn leaves: 7a2e0e b5471b e07b24 f2b134 fbe6a2
Flowers: e63946 f48fb1 ffb703 9b5de5 4caf50
Cherry blossom: f8c8dc f4a6c0 e67fa3 fff5f8 7a5c4a
Lavender field: 4b3f72 7a6bb0 b8a9e0 e6dcf7 8fb07a
Bamboo: 2f5d3a 5a8f4a 9bc46a dcecb0 f3efd6
Ocean: 03254c 0a4a80 1f7fc4 4fb8e0 b8ecf5
Deep sea: 010b1a 03224a 06406e 0b6b8a 2aa8a0
Coral reef: ff6f61 ff9a76 ffd28f 3fd0c9 1b7fa8
Tropical: 00a896 02c39a f0f3bd ff9f1c ff4e6a
Beach: f6e7c1 f2c98a 3ec1d3 1a8fb3 ff7e67
Desert: c2703d d99058 e8b77d f3d9a8 8c5a3c
Canyon: 6e2c1b a4472b c96b3c e39a5c f1c98e
Savanna: 8a6a2f b8923e d9b95c ecd58c 5d6b2f
Arctic: e8f6fb c5e4f0 93c6de 5b9bc0 2e6a94
Volcano: 1a0f0f 4a1410 9a2412 e8501a ffb238
Earth and soil: 2e1f14 4e3524 705034 96724a c2a077
Stone and rock: 2f3133 55585b 7d8185 a9adb0 d3d6d8
Peacock: 0b3c5d 1a7a8a 2bb39a d9b310 3a2f6b
Flamingo: ff8fa3 ffb3c1 ffe5ec 3fb6a8 2a6f77
Citrus: ffd60a ff9f1c ff5400 9bc53d f6f7d7
Berries: 4a0d3a 7a1f5c b02e7a e05a9f f6b6d6
Mushrooms: 5a3a2e 8a5a44 c9a27a f1e3c8 b23a2e`);

  many('Sky and weather', `
Sky, day: 1e6fd9 4a98e8 8fc3f5 c9e4fb ffffff
Sky, dusk: 1b1f4b 4b3f8f 9a5fb0 e98fa0 ffd3a0
Sunset: 2b1055 7a1e6c d53369 f9a03f ffe29a
Sunrise: 3a4a7a 8a6fa8 f29b9b ffc68a fff0c2
Night sky: 050816 0d1b3d 1f3b73 4a67a8 e9e3b4
Aurora: 0b132b 1c2f5a 2ec4b6 7df9aa c77dff
Storm: 1c2228 39444f 5d6b78 8c9aa6 c5ced6
Clouds: ffffff eef2f6 d5dde6 b3c0cf 8795a8
Fog: f2f3f1 dcdfdc c0c6c3 9da6a3 79837f
Rainy day: 2f3e46 52666f 84a0a8 b8cdd2 e3ecee
Galaxy: 0a0420 2a0f5a 6a1fa8 d04fd0 7fd8ff`);

  many('Seasons and holidays', `
Spring: f7c6d9 f9e2ae c8e6a0 8fd3c8 b5c7f2
Summer: ffd23f ff8c42 ee4266 3bceac 0ead69
Autumn: 7a3b12 b65c1c dd8a2a e9b44c 5a5a2a
Winter: f4f8fb d6e2ea a9bccb 6f8798 3f5464
Halloween: 1a1a1a 4b0f6b ff7518 9bc53d f2e9dc
Winter holiday: 0b6e2e c1121f f1d28a ffffff 14452f
Valentine: 8a1538 d7263d f46a9b f9c5d5 fff0f3
Easter: f9d5e5 fff2b2 c7ecc0 bde0fe d9c2f0
New year: 0b0b1a 1f1f4a c9a227 f4e9c9 e63946
Harvest: 6b2d0f a8501a d98a2b e8c15a 5c6b2a`);

  many('Places', `
Mediterranean: 0f4c81 1f8ac0 f2efe4 e07a3f c44536
Tokyo night: 0d0221 261447 f72585 4cc9f0 ffd60a
Nordic: 2e3440 4c566a 88c0d0 d8dee9 bf616a
City at night: 0b0c10 1f2833 45a29e 66fcf1 c5c6c7
Farm: c0392b e67e22 f1c40f 7f8c3a 8d6e4b
Marrakech: b23a1e e07a2a f2c14e 1f7a8c 4a2a6a
Santorini: ffffff e6f0fa 3f8fd8 1b4f9c f2c9a0
Savannah dusk: 2a1a3a 7a2e4a d9603a f2a65a f9dca0
Jungle temple: 1f3a1f 3f6a3a 8a8a4a c2b280 5a4a3a
Old town: 8a4b3a c97b5a e8c9a0 6b7b8a 3a3f4a`);

  many('Food and drink', `
Candy shop: ff6fb5 ffa5d8 ffd166 7bdff2 b2f7ef
Ice cream: fde2e4 fff1c1 d0f4de a9def9 e4c1f9
Coffee: 2b1a12 4b2e1e 7a4e2d b08968 e6ccb2
Wine: 2a0a12 5a1024 8e1b3a b8405e e6a4b4
Tea garden: 3a5a40 588157 a3b18a dad7cd e9c46a
Mint chocolate: 2b1b17 5a3a2e a8e6cf dcedc1 ffd3b6
Peach: ffb4a2 ffcdb2 ffe5d9 e5989b b5838d
Honey: 3d2b00 7a5600 c68a00 f2b705 ffe08a
Fruit bowl: e63946 ff9f1c ffd60a 6ab04c 8e44ad
Spices: 6e1f0a b5451a e08a1e f2c14e 5a3a1a`);

  many('Art styles', `
Renaissance: 3b2416 7a4a22 b8863b d9c08a 2f4a3a
Old master portrait: 1a130b 3d2b17 6b5a3a a39a6b d8c9a0
Dutch golden age: 0e0c0a 3b2a1a 7b5a2e c7a25a ede3c8
Baroque: 0f0a08 3a1d12 7a2e1a c9973f e8d9b0
Rococo: f6d6d6 f9e9c8 cfe8d5 c9d9f0 e8c8e8
Romantic landscape: 2a3a3a 5a6b5a a8a77a e0c58a c97b4a
Impressionist: 6f9fd8 a6c8ec f5d76e f29e8e 8fc49a
Post-impressionist: 1f4e9c f2c230 e0662a 3f8f4f 7a2d8a
Pointillist: f2d13a e86a2a 3a8fd8 3fa85a b84a9a
Expressionist: e63323 f7b500 1b3a8a 0e8a4f 111111
Fauvist: ff4d00 ffcf00 00a878 0057b8 d100d1
Ukiyo-e: 1d3557 457b9d e9d8a6 c44536 2a2a2a
Art nouveau: 7a8450 c2a557 d98e5f 8a4b52 3f5a5a
Art deco: 0d0d0d c9a227 f4e9c9 1f6f6f 8a1c2b
Bauhaus: e63323 f7b500 1b3a8a f2efe4 111111
Pop art: ff2e63 ffd400 08d9d6 252a34 ffffff
Gothic: 0a0a0c 2a1a2e 4b2e4f 7a1f2b b8b0a8
Fresco: c9a98a d8c3a5 a7b8a8 8aa1b5 b56a55
Stained glass: b5179e 3a0ca3 4cc9f0 f72585 ffd60a
Watercolor wash: a8d5e2 f9d5bb f6a6b2 b7d3a8 d7c0e8
Ink and paper: 111111 3a3a3a 8a8578 d9d0bd f4ecd8
Chalkboard: 2f4f4f 3e5c5c f2f2e9 f6d55c ed553b
Cave painting: 2b1a12 6e2f1a a8542a d9a05a e8d8b8
Byzantine gold: 3a0f1a 7a1f2b c9a227 f2d98a 1f3a5a`);

  many('Moods and eras', `
Retro 70s: 6b3e26 c1440e e8a33d f2d6a2 5a7d4a
Neon 80s: ff00a8 00e5ff 7a00ff ffe600 0d0221
Playful 90s: 00a6a6 f25f5c ffe066 247ba0 70c1b3
Vaporwave: ff71ce 01cdfe 05ffa1 b967ff fffb96
Cyberpunk: 0d0221 2de2e6 f6019d ff6c11 920075
Synthwave: 241734 2e2157 fd3777 fd1d53 f9c80e
Steampunk: 2b1d0e 5c4324 9a7a3a c9a55c 3f5a57
Noir: 000000 1c1c1c 4d4d4d 9a9a9a f2f2f2
Sepia: 2b1b0e 5a3c20 8f6a3f c2a070 ecdcb9
Vintage print: d9534f f0ad4e f7ecd0 5bc0be 3a506b
Dreamy: cdb4db ffc8dd ffafcc bde0fe a2d2ff
Cozy: 6b4226 a9674a d9a066 f2d0a4 7a8b6f
Moody: 1b1b2f 162447 1f4068 e43f5a 53354a
Horror: 0b0b0b 2a0000 5c0000 8a0303 c8c8b4
Fantasy: 2d1e5f 5a3ea8 9b7fe6 f2c14e 3ecf8e
Fairy tale: f6c1d5 c9b6f2 9fd8f2 b8ecc0 fff1a8
Sci-fi: 0b132b 1c2541 3a506b 5bc0be e0fbfc
Cute: ffb3c6 ffc8dd ffe5ec cdeac0 bde0fe
Earth tones: 5a3e2b 8a5a44 b08968 ddb892 7f5539
Jewel tones: 9b1d64 0b6e4f 1b4f9c 6a1b9a c99700
Neon signs: 39ff14 ff073a 00f0ff fff01f ff61f6
Muted: 8e9aaf cbc0d3 efd3d7 feeafa dee2ff
Military: 3b4a2b 5a6b3a 7f8a52 b5a67a 2e2a22
Nautical: 0b2545 13315c 8da9c4 eef4ed c1121f
Royal: 2a0a4a 5a189a c9a227 f4e9c9 7a0c2e
Rustic: 5c3d2e 8b5e3c b88b4a d9c5a0 6b7b4f
Toy box: e63946 f1c40f 2ecc71 3498db 9b59b6
Blueprint: 0a1f44 123a7a 2a66c8 7fb0f0 e6f0ff
Western: 5a2e12 a0522d d2a25a f0d9a0 3a5a6a
Pirate: 1a1a1a 5a1a1a a8862a e8d8a8 1f4a5a
Space opera: 05010f 1a0a3a 4a1f8a f25f5c ffd166
Zen: f3efe4 d8d2c0 a8b0a0 6b7b6a 2f3a33`);

  many('Materials', `
Gold: 3d2b00 8a6500 c99700 f2c230 fff0a6
Silver: 2a2d31 5c6268 9aa1a8 cfd4d9 f5f7f9
Copper and bronze: 2b140a 6e3a1c b06a2f d99255 f2c9a0
Steel: 1f262e 3d4955 64788a 9aadbd d0dbe4
Wood: 2b1a0e 5a3a1e 8a5a2e b8854a deb887
Leather: 2a140c 5a2e17 8b4a22 b06a3a d69a6a
Denim: 0f1c33 1f3a66 34599c 6b8fc7 b9cdea
Rust: 2a0f08 6e2a12 a8481a d07a3a e8b07a
Marble: f7f7f5 e3e3df c8c8c2 9c9c96 6a6a66
Glass: e8fbff c0f0f7 8fdbe8 5bbfd0 2f8fa3
Water: 0d3b66 1b6ca8 3fa7d6 8fd6ec d8f3f9
Fire: 3b0a00 a31d00 e8500a ff9e1a ffe66b
Ice: f2fbff d2eefa a6d8f0 74b9de 4c8fc0
Lava: 120504 4a0d05 b3260a ff6a00 ffd23f
Potion: 0b3d2e 1f8a5a 4cd98a b6f2c2 7a2fb8
Bone and ivory: fffaf0 f1e7d0 d9cbb0 b3a488 857a66
Pearl: fdfcfb f3eef0 e6dfe8 d5d8e6 c2cfe0
Jade: 0b3d2e 1a6b4f 3fa37a 8fd0b0 d8f0e0
Amethyst: 2a0f4a 5a2a8a 8f5fc0 c0a0e6 ece0f8
Ruby: 2a0008 6a0018 b00a2a e63a5a f8a8b8
Sapphire: 050f3a 0f2a7a 1f4fc0 5f8ae6 c0d4f8
Emerald: 02260f 0a5a2a 12984a 4fd088 c0f0d4
Obsidian: 000000 0f0f14 1f1f2a 34344a 5a5a7a
Brick and clay: 5a1f12 8f3a22 b85a3a d98a6a f0c8b0`);

  many('Comics and manga', `
Line art inks: 000000 1a1a2e 2b1b0e 5b8cff ff5d5d
Process colors: 00aeef ec008c fff200 231f20 ffffff
Golden age comics: e8262a f7d417 1f5fb4 2a9d4a f2e6c9
Newsprint: f4ecd8 e6dcc0 2a2a2a c0392b 1f5fb4
Superhero: d7263d 1b4f9c ffd400 1a1a1a f2f2f2
Action manga cover: ff5400 ffbd00 0077b6 1a1a1a ffffff
Romance manga cover: ffc2d1 ffe5ec cdb4db bde0fe fff3b0
Soft webcomic: f7d9c4 f2b5a0 c9ada7 9a8c98 4a4e69
Highlighters: fff200 39ff14 ff6ec7 00e5ff ff9f1c
Night scene: 0a0f2a 1a2a5a 3a4f8a 8a9fd0 f2e6a8
Sound effects: ff1f1f ffd400 ff7a00 00a0ff 111111`);
  raw('Comics and manga', 'Manga gray', '000000 111111 222222 333333 444444 555555 666666 808080 999999 b3b3b3 cccccc e0e0e0 f0f0f0 ffffff');
  raw('Comics and manga', 'Cool gray markers', 'f3f5f7 dfe4e8 c2cad1 9aa5ae 6f7b85 47525b 262d33');
  raw('Comics and manga', 'Warm gray markers', 'f6f3ef e6dfd6 cfc5b8 ada294 857b6e 5c544a 322d27');
  P.push({ group: 'Comics and manga', name: 'Screentone steps', colors: Array.from({ length: 11 }, (_, i) => hsl(0, 0, 100 - i * 10)) });

  g = 'Retro screens and pixel art';
  raw(g, 'Fantasy console 16', '000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa');
  raw(g, 'Handheld green', '0f380f 306230 8bac0f 9bbc0f');
  raw(g, 'Handheld gray', '000000 555555 aaaaaa ffffff');
  raw(g, 'PC 16 color', '000000 0000aa 00aa00 00aaaa aa0000 aa00aa aa5500 aaaaaa 555555 5555ff 55ff55 55ffff ff5555 ff55ff ffff55 ffffff');
  raw(g, 'Home computer 64', '000000 ffffff 68372b 70a4b2 6f3d86 588d43 352879 b8c76f 6f4f25 433900 9a6759 444444 6c6c6c 9ad284 6c5eb5 959595');
  raw(g, 'Home computer spectrum', '000000 0000d7 d70000 d700d7 00d700 00d7d7 d7d700 d7d7d7 0000ff ff0000 ff00ff 00ff00 00ffff ffff00 ffffff');
  raw(g, 'Pixel classic 16', '140c1c 442434 30346d 4e4a4e 854c30 346524 d04648 757161 597dce d27d2c 8595a1 6daa2c d2aa99 6dc2ca dad45e deeed6');
  raw(g, 'Pixel sweet 16', '1a1c2c 5d275d b13e53 ef7d57 ffcd75 a7f070 38b764 257179 29366f 3b5dc9 41a6f6 73eff7 f4f4f4 94b0c2 566c86 333c57');
  raw(g, 'One bit', '000000 ffffff');
  raw(g, 'Amber terminal', '1a0f00 4d2e00 b36b00 ffb000 ffd98a');
  raw(g, 'Green terminal', '001a00 004d00 00b300 33ff33 b3ffb3');
  P.push({ group: g, name: 'Gray 16', colors: Array.from({ length: 16 }, (_, i) => hsl(0, 0, i * 100 / 15)) });
  P.push({ group: g, name: 'Arcade 3-3-2', colors: (() => { const o = []; for (const r of [0, 109, 182, 255]) for (const gg of [0, 109, 182, 255]) for (const b of [0, 128, 255]) o.push(rgb2hex(r, gg, b)); return o; })() });

  /* ---- generated around the wheel ---- */
  const HUES = ['Red', 'Vermilion', 'Orange', 'Amber', 'Yellow', 'Lime', 'Chartreuse', 'Leaf green', 'Green', 'Emerald', 'Jade', 'Mint', 'Cyan', 'Sky blue', 'Azure', 'Cobalt', 'Blue', 'Indigo', 'Violet', 'Purple', 'Magenta', 'Fuchsia', 'Rose', 'Crimson'];
  const sat = h => (h > 40 && h < 200 ? 68 : 78);
  HUES.forEach((n, i) => { const h = i * 15; P.push({ group: 'Tints and shades', name: n + ' tints and shades', colors: [95, 88, 80, 72, 64, 56, 48, 40, 32, 24, 17, 10].map(l => hsl(h, sat(h) - Math.abs(l - 52) * .25, l)) }); });
  for (const [n, s, f] of [['Neutral grays', 0, 0], ['Warm grays', 8, 35], ['Cool grays', 10, 215], ['Green grays', 8, 130], ['Purple grays', 9, 280]]) P.push({ group: 'Tints and shades', name: n, colors: [97, 90, 82, 74, 66, 58, 50, 42, 34, 26, 18, 10].map(l => hsl(f, s, l)) });
  for (const [n, s, l] of [['Pastel wheel', 70, 84], ['Soft wheel', 55, 70], ['Bright wheel', 90, 55], ['Rich wheel', 75, 42], ['Deep wheel', 65, 28], ['Dark wheel', 55, 16], ['Neon wheel', 100, 60], ['Muted wheel', 28, 55], ['Dusty wheel', 22, 68], ['Earthy wheel', 40, 36]]) P.push({ group: 'Color wheels', name: n, colors: Array.from({ length: 18 }, (_, i) => hsl(i * 20, s, l)) });
  const SCHEMES = [['Analogous', [-30, -15, 0, 15, 30]], ['Complementary', [0, 180]], ['Split complementary', [0, 150, 210]], ['Triadic', [0, 120, 240]], ['Tetradic', [0, 90, 180, 270]]];
  for (const [sn, offs] of SCHEMES) HUES.forEach((n, i) => {
    const h = i * 15, cols = []; for (const l of [82, 66, 50, 34, 20]) for (const o of offs) cols.push(hsl(h + o, sat((h + o + 360) % 360) - Math.abs(l - 50) * .3, l));
    P.push({ group: sn + ' harmonies', name: n + ', ' + sn.toLowerCase(), colors: cols });
  });
  AA.PAL_GROUPS = [...new Set(P.map(p => p.group))];
})();
