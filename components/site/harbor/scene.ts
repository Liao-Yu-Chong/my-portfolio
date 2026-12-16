export const liveries = [
  { name: '橘色', color: '#ff601c', button: '#ff773a', light: '#ffb849', low: '#d23812', edge: '#ffde8c' },
  { name: '薄荷綠', color: '#19c6aa', button: '#50e4c4', light: '#6cffe0', low: '#027a77', edge: '#dcfff3' },
  { name: '紫色', color: '#9468fa', button: '#b69aff', light: '#cfadff', low: '#5b30bb', edge: '#f2daff' },
] as const;

const glyphs: Record<string, number[]> = {
  E: [7, 4, 7, 4, 7],
  V: [5, 5, 5, 5, 2],
  A: [2, 5, 7, 5, 5],
  N: [9, 9, 13, 11, 9],
  L: [4, 4, 4, 4, 7],
  I: [7, 2, 2, 2, 7],
  O: [7, 5, 5, 5, 7],
  2: [7, 1, 7, 4, 7],
  6: [4, 4, 7, 5, 7],
};

/** A 180-pixel-high scene. CSS scales it up, while layout widens the harbor
 * around the center of the grid. Only the lights, car and smoke move. */
export function createScene(view: HTMLCanvasElement) {
  const scenery = document.createElement('canvas');
  const sprite = document.createElement('canvas');
  sprite.width = 200;
  sprite.height = 48;

  const screen = view.getContext('2d', { alpha: false })!;
  const sceneryContext = scenery.getContext('2d')!;
  const spriteContext = sprite.getContext('2d')!;
  let ctx = screen;
  let width = 0,
    center = 0,
    seed = 1278;
  let paint: (typeof liveries)[number] = liveries[0];
  let night = false;

  // The same windows, ripples and tarmac on every repaint.
  function rand(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  }

  function rect(x: number, y: number, width: number, height: number, color: string | CanvasGradient) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
  }

  function line(x: number, y: number, u: number, v: number, col: string, size = 1) {
    const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
    for (let i = 0; i <= n; i++) rect(x + ((u - x) * i) / n, y + ((v - y) * i) / n, size, size, col);
  }

  function disk(x: number, y: number, r: number, col: string) {
    for (let k = -r; k <= r; k++) {
      const a = Math.floor(Math.sqrt((r + 0.25) ** 2 - k * k));
      rect(x - a, y + k, 2 * a + 1, 1, col);
    }
  }

  // Scanline fill keeps diagonal edges on the same grid as the wheels and lights.
  function poly(col: string, ...p: number[]) {
    const ys = p.filter((_, i) => i % 2);
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const cut: number[] = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const t = (y + 0.5 - p[i + 1]) / (p[j + 1] - p[i + 1]);
        if (t >= 0 && t < 1) cut.push(Math.round(p[i] + t * (p[j] - p[i])));
      }
      cut.sort((a, b) => a - b);
      for (let i = 0; i < cut.length; i += 2) rect(cut[i], y, cut[i + 1] - cut[i], 1, col);
    }
  }

  function gradient(y: number, h: number, stops: string[]) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    stops.forEach((a, i) => g.addColorStop(i / (stops.length - 1), a));
    rect(0, y, width, h, g);
  }

  // Five rows of bit masks, three pixels wide except for N.
  function label(x: number, y: number, str: string, col: string) {
    for (const ch of str) {
      const width = ch === 'N' ? 4 : 3;
      const rows = glyphs[ch];
      if (rows) {
        rows.forEach((mask, i) => {
          for (let j = 0; j < width; j++) {
            if (mask & (1 << (width - 1 - j))) rect(x + j, y + i, 1, 1, col);
          }
        });
      }
      x += ch === ' ' ? 3 : width + 1;
    }
  }

  function tower(x: number) {
    const side = night ? '#222c54' : '#25506c',
      glass = night ? '#47537b' : '#479ab0',
      lit = night ? '#ec9d83' : '#c4e6db';
    const face = (u: number, y: number, a: number, b: number) => {
      rect(u, y, a, b, side);
      rect(u + 1, y, a - 4, b, glass);
      rect(u + 1, y, 1, b, lit);
      for (let j = y + 2; j < y + b - 1; j += 3) {
        rect(u + 1, j, a - 2, 1, side);
        if (rand(4) === 1) rect(u + rand(a - 3) + 1, j, 2, 1, lit);
      }
      rect(u + a - 4, y, 1, b, side);
    };
    rect(x, 23, 1, 19, side);
    rect(x - 1, 29, 3, 12, side);
    rect(x, 23, 1, 1, '#ff6037');
    face(x - 4, 34, 9, 27);
    face(x - 6, 40, 13, 23);
    rect(x - 9, 56, 19, 10, side);
    face(x - 14, 61, 11, 32);
    face(x + 4, 61, 11, 32);
    rect(x - 4, 58, 9, 10, side);
    rect(x - 3, 68, 7, 1, side);
    rect(x - 2, 69, 5, 1, side);
    rect(x - 15, 60, 7, 3, side);
    rect(x + 9, 60, 7, 3, side);
    rect(x - 7, 56, 15, 2, glass);
    rect(x - 5, 61, 11, 1, lit);
  }

  function crane(x: number, y: number, k: number) {
    const steel = night ? '#653655' : '#ad4755',
      hi = night ? '#ff976e' : '#fa6540',
      cable = night ? '#3a335b' : '#69445b';
    const dx = (t: number) => x + Math.round(t * k);
    for (const j of [-9, 9]) {
      line(dx(j), 90, dx(j * 0.4), y, steel, 2);
      line(dx(j) - 1, 90, dx(j * 0.4) - 1, y, hi);
      rect(dx(j) - 2, 88, 5, 3, cable);
    }
    line(dx(-8), y + 13, dx(8), y + 13, cable, 2);
    line(dx(-8), y + 13, dx(6), y, steel);
    line(x - 2, y, x, y - 16, steel, 2);
    line(x + 1, y - 15, dx(5), y, steel, 2);
    line(x, y - 15, dx(-29), y - 1, cable);
    line(x, y - 15, dx(-16), y - 1, cable);
    line(x + 1, y - 15, dx(13), y, cable);
    rect(dx(-33), y - 1, 48 * k, 3, steel);
    rect(dx(-33), y - 1, 48 * k, 1, hi);
    rect(dx(7), y - 4, 6 * k, 5, hi);
    rect(dx(8), y - 3, 3 * k, 1, cable);
    rect(dx(-23), y + 1, 1, 10, cable);
    rect(dx(-20), y + 1, 1, 10, cable);
    rect(dx(-25), y + 11, 8 * k, 2, steel);
    rect(x, y - 16, 2, 2, hi);
  }

  function background() {
    ctx = sceneryContext;
    seed = 1278;
    const light = <T>(a: T, b: T): T => (night ? b : a);
    gradient(
      0,
      94,
      night ? ['#26336c', '#735ba0', '#e57f99', '#ffba78'] : ['#58b6ea', '#a1dafa', '#ffe5ca', '#ffbd93'],
    );
    const sx = center + Math.round(center * 0.51),
      sy = center < 164 ? 62 : 54;
    if (night) for (let i = 0; i < 70; i++) rect(rand(width), rand(59), 1, 1, '#fff7c799');
    for (let r = 33; r > 17; r -= 5) disk(sx, sy, r, '#ffdeb422');
    disk(sx, sy, 18, light('#fff6ce', '#ffd884'));
    const cloud = light('#fff3de', '#f7a5a6'),
      edge = light('#fffdf1', '#ffd2ac'),
      shade = light('#f6cfc8', '#bb6f98');
    function puff(x: number, y: number, a: number) {
      for (let i = 0; i < a; i += 3) {
        const v = 1 - Math.abs(i / a - 0.5) * 2;
        const b = 1 + Math.round(v * v * a * 0.17) + rand(4);
        rect(x + i, y - b, 5, b, cloud);
        rect(x + i, y - b - 1, 5, 2, edge);
      }
      rect(x - 5, y - 1, a + 16, 2, cloud);
      rect(x + 7, y + 1, a * 0.62, 1, shade);
      rect(x - 12, y + 4, a * 0.32, 1, cloud);
    }
    puff(4, 42, 45);
    puff(23, 51, 88);
    puff(width - 63, 34, 70);
    puff(width - 103, 43, 60);
    puff(center - 38, 71, 65);
    for (let j = 0; j < 36; j++) rect(rand(width), 42 + rand(33), 4 + rand(27), 1, light('#fff5e08c', '#ffbbad8c'));
    for (let k = 0; k < 2; k++) {
      const mountain = k ? light('#879bb2', '#8d6487') : light('#aeaaca', '#ae789c');
      let y = 79;
      for (let i = 0; i < width; i += 2) {
        y = Math.max(63, Math.min(82, y + rand(5) - 2));
        const top = Math.round(0.58 * y + 32 + k * 6 + 6 * Math.sin(i / 21 + k * 5));
        rect(i, top, 2, 95 - top, mountain);
      }
    }

    // Skyline, 85 Sky Tower and container cranes.
    const skyline = light(['#7491a8', '#b1c8d3', '#f8e1c9'], ['#574972', '#92638a', '#f9ac8e']);
    for (let i = -1; i < width;) {
      const height = rand(14) + 3 + (i < center * 0.8 ? rand(15) : 0),
        a = 4 + rand(8),
        y = 93 - height;
      rect(i, y, a, height, skyline[0]);
      rect(i + 1, y + 1, a - 3, height - 1, skyline[1]);
      if (rand(2)) rect(i + 1, y - 3, a - 4, 3, skyline[0]);
      for (let j = y + 2; j < 91; j += 3) rect(i + 1, j, a - 3, 1, skyline[rand(4) ? 0 : 2]);
      i += a + rand(3);
    }
    tower(Math.floor(center * 0.34));
    const dock = light('#3c657d', '#36365c');
    rect(0, 89, width, 5, dock);
    for (let x = 0; x < width; x += 6) {
      const y = 84 + rand(5);
      rect(x, y, 7, 89 - y, dock);
      rect(x + 1, y, 4, 1, skyline[2]);
    }
    crane(width - 10, 69, 0.64);
    crane(width - 31, 61, 1);
    for (let i = 0; i < 14; i++) {
      const y = 86 - 3 * rand(2);
      rect(width - 80 + rand(80), y, 9, 3, [dock, '#c46046', '#bc8181'][rand(3)]);
    }

    // Harbor reflections and freighter.
    gradient(93, 18, night ? ['#a66e93', '#655c97', '#3f4078'] : ['#57b6c5', '#368ab1', '#256f94']);
    for (let i = 0; i < 110; i++) rect(rand(width), 93 + rand(17), rand(16) + 2, 1, light('#fffbdb71', '#e997b36b'));
    for (let j = 0; j < 17; j++) rect(sx - 14 + rand(16), 93 + j, 6 + rand(15), 1, light('#fff3bc', '#ffc295'));
    const boat = center + 31;
    poly(dock, boat, 95, boat + 47, 95, boat + 43, 99, boat + 5, 99);
    rect(boat + 5, 93, 36, 2, '#f46541');
    rect(boat + 8, 87, 7, 7, edge);
    rect(boat + 7, 88, 9, 2, dock);
    rect(boat + 11, 83, 1, 5, dock);
    for (let i = 0; i < 3; i++) {
      rect(boat + 17 + i * 8, 91, 7, 3, ['#df6945', dock, '#feaa50'][i]);
    }
    rect(boat - 13, 99, 57, 1, edge);
    for (const [x, y] of [
      [center - 59, 64],
      [center - 49, 60],
      [center - 43, 65],
      [sx - 12, 47],
      [sx - 20, 51],
    ]) {
      rect(x, y, 2, 1, dock);
      rect(x + 2, y + 1, 1, 1, dock);
      rect(x + 3, y, 2, 1, dock);
    }
    track();
  }

  function track() {
    const ink = '#151c32',
      asphalt = night ? '#343952' : '#4d5268';
    for (let i = 0; i < width; i += 26) {
      rect(i, 102, 2, 11, ink);
      rect(i, 102, 1, 10, '#778198');
    }
    rect(0, 102, width, 1, ink);
    rect(0, 106, width, 1, '#212d4cbd');
    rect(0, 111, width, 15, ink);
    rect(0, 110, width, 1, '#fff1d9');
    rect(0, 112, width, 1, '#546079');
    for (let i = -8; i < width + 50; i += 75) {
      for (let j = 0; j < 3; j++) line(i + j * 5, 121, i + 4 + j * 5, 115, paint.color, 2);
      label(i + 20, 116, 'EVAN LIAO', '#edf2fc');
      rect(i + 66, 114, 1, 10, '#3d4461');
    }
    rect(0, 126, width, 54, asphalt);
    rect(0, 126, width, 2, '#292c42');
    rect(0, 128, width, 2, '#e0dddf');
    for (let i = 0; i < width; i += 26) rect(i, 128, 13, 2, '#ef674a');
    for (let i = 0; i < 510; i++)
      rect(rand(width), 130 + rand(50), 1 + rand(5), 1, rand(2) ? '#ffffff18' : '#17193736');
    rect(0, 150, width, 1, '#14162b33');
    rect(0, 165, width, 2, '#ffffff18');
    for (let i = 0; i < 2; i++) rect(center - 108, 135 + i * 24, 209, 1 + i, '#eff2ed');
    rect(center + 99, 135, 2, 25, '#eff2ed');
    rect(center - 108, 135, 2, 6, '#eff2ed');
    rect(center - 108, 154, 2, 6, '#eff2ed');
    for (let i = 0; i < width; i += 60) rect(i, 170, 32, 2, '#d3d7dd');
    rect(0, 176, width, 4, ink);
    rect(0, 176, width, 1, '#6d7593');
    for (let i = -7; i < width; i += 33) {
      rect(i, 177, 33, 3, '#dfe4e7');
      rect(i, 177, 17, 3, '#e9553a');
    }

    // Cables and housing are static. The bulbs get repainted on each frame.
    for (const dir of [-1, 1]) {
      line(center + dir * 51, 14, center + dir * 82, -1, '#262c40', 2);
      line(center + dir * 45, 15, center + dir * 65, -1, '#262c40');
      rect(center + dir * 56, 8, 2, 9, '#262c40');
    }
    rect(center - 77, 14, 154, 36, '#121a31');
    rect(center - 74, 11, 148, 42, '#121a31');
    rect(center - 75, 13, 150, 2, '#697287');
    rect(center - 75, 46, 150, 4, '#070d1a');
    rect(center - 72, 50, 144, 1, '#333c50');
    for (const dx of [-73, 72]) for (const y of [18, 44]) rect(center + dx, y, 2, 2, '#8993a5');
    for (let i = -2; i <= 2; i++) {
      const x = center + 28 * i;
      rect(x - 13, 15, 27, 31, '#31394b');
      rect(x - 12, 15, 25, 1, '#555f74');
      disk(x, 31, 12, '#0c1121');
      disk(x, 32, 11, '#4e5260');
      disk(x, 31, 11, '#090e1c');
    }
  }

  function racer() {
    ctx = spriteContext;
    ctx.clearRect(0, 0, 200, 48);
    const { color: body, light, low, edge } = paint;
    const black = '#0a0f1f',
      grey = '#303c50',
      steel = '#66748c',
      white = '#f7f5e9';

    // Shadow and rear wing.
    rect(3, 44, 190, 2, '#10132777');
    rect(12, 43, 172, 2, '#090e23bb');
    rect(6, 9, 20, 4, black);
    rect(10, 15, 11, 18, black);
    rect(5, 18, 19, 3, black);
    poly(black, 1, 6, 26, 6, 22, 21, 9, 24, 1, 20);
    poly(body, 3, 7, 24, 7, 21, 16, 10, 19, 3, 17);
    rect(3, 7, 21, 2, light);
    rect(3, 7, 20, 1, edge);
    for (let i = 0; i < 3; i++) line(6 + i * 4, 15, 9 + i * 4, 10, black, 2);
    line(4, 22, 40, 39, black, 3);
    line(8, 33, 64, 27, black, 3);
    rect(9, 37, 119, 5, black);
    rect(8, 31, 9, 3, black);
    rect(7, 31, 3, 2, '#ff3642');
    rect(12, 35, 11, 2, steel);

    // Bodywork and team markings.
    // prettier-ignore
    poly(black, 20, 23, 47, 18, 74, 5, 85, 4, 89, 14, 103, 21, 127, 21, 155, 27,
      187, 34, 191, 40, 166, 40, 142, 35, 117, 33, 110, 42, 46, 42);
    poly(body, 20, 24, 51, 18, 77, 6, 83, 6, 88, 16, 100, 22, 127, 22, 139, 26, 113, 36, 54, 38);
    poly(low, 43, 23, 64, 17, 88, 15, 98, 21, 84, 23);
    poly(black, 42, 23, 63, 19, 83, 18, 93, 21, 85, 25, 58, 30);
    line(43, 21, 76, 6, light, 2);
    rect(76, 6, 8, 2, edge);
    rect(83, 6, 2, 7, black);
    rect(78, 2, 5, 2, black);
    rect(79, 2, 3, 1, '#ebff32');
    rect(80, 3, 1, 4, black);
    label(70, 11, '26', black);
    line(52, 22, 45, 35, body, 2);
    line(56, 21, 49, 35, body, 2);
    line(60, 21, 53, 35, body, 2);
    poly(body, 48, 39, 67, 23, 89, 21, 109, 24, 101, 33, 84, 37);
    poly(light, 55, 32, 68, 23, 93, 22, 92, 24, 68, 26);
    poly(low, 50, 38, 68, 34, 100, 31, 95, 35, 73, 38);
    poly(black, 91, 24, 107, 24, 104, 30, 93, 31);
    rect(94, 25, 10, 1, steel);
    label(68, 27, 'EVAN', black);
    rect(46, 40, 68, 1, body);
    rect(53, 38, 28, 1, grey);
    rect(80, 39, 30, 1, grey);
    poly(black, 103, 24, 105, 20, 110, 20, 123, 21, 154, 27, 183, 33, 190, 38, 178, 39, 129, 31, 107, 32);
    poly(body, 104, 23, 125, 22, 159, 29, 184, 34, 186, 37, 154, 33, 131, 30, 109, 32);
    line(113, 22, 128, 23, edge);
    line(128, 23, 179, 33, light);
    line(119, 28, 142, 29, low);
    rect(114, 25, 9, 2, black);

    // Cockpit, helmet and suspension.
    rect(98, 16, 12, 7, black);
    disk(103, 15, 6, black);
    disk(103, 15, 5, '#f3f6f3');
    rect(101, 10, 5, 2, '#ffcf40');
    rect(102, 13, 7, 4, black);
    rect(103, 14, 5, 1, '#49d9ed');
    rect(100, 18, 7, 2, '#f59726');
    line(92, 18, 98, 9, black, 2);
    line(98, 9, 112, 10, black, 2);
    line(113, 10, 117, 21, black, 2);
    line(96, 21, 116, 21, black, 2);
    rect(120, 18, 6, 3, black);
    rect(121, 18, 5, 1, body);
    rect(121, 20, 1, 4, black);
    line(108, 40, 150, 31, black, 2);
    line(117, 33, 146, 42, black, 2);
    line(111, 41, 143, 41, black, 2);
    line(124, 38, 146, 34, steel);
    rect(111, 33, 4, 6, black);
    rect(107, 34, 2, 6, body);

    // Front wing and wheels.
    rect(168, 40, 29, 4, black);
    rect(174, 38, 22, 2, grey);
    rect(183, 34, 10, 6, black);
    poly(black, 171, 35, 180, 35, 198, 40, 198, 44, 171, 44);
    poly(body, 173, 36, 180, 36, 196, 40, 196, 42, 173, 42);
    rect(174, 36, 8, 1, light);
    rect(175, 38, 6, 2, black);
    rect(186, 40, 10, 1, low);
    for (const [x, y, r] of [
      [35, 31, 15],
      [155, 32, 14],
    ]) {
      disk(x, y, r, black);
      disk(x, y, r - 1, '#30384a');
      disk(x, y + 1, r - 2, '#111727');
      disk(x, y, r - 3, '#ffbd40');
      disk(x, y, r - 4, '#0a0e1c');
      disk(x, y, 7, steel);
      disk(x, y, 6, black);
      disk(x, y, 5, grey);
      disk(x, y, 4, '#111627');
      disk(x, y, 2, steel);
      rect(x, y, 1, 1, black);
      rect(x - 3, y - r + 1, 7, 1, '#647086');
      rect(x - 3, y - r + 3, 7, 1, white);
      rect(x - 2, y + r - 3, 5, 1, white);
    }
  }

  function draw(lights: number, elapsedMs = 0) {
    if (!width) return;
    ctx = screen;
    ctx.drawImage(scenery, 0, 0);
    for (let i = 0; i < 5; i++) {
      const x = center + (i - 2) * 28,
        on = i < lights;
      if (on) {
        disk(x, 31, 14, '#ff3a3324');
        disk(x, 31, 12, '#ff1e2940');
        disk(x, 31, 10, '#a9192d');
        disk(x, 30, 9, '#ff2635');
        disk(x, 29, 7, '#ff4939');
        rect(x - 5, 25, 4, 1, '#ffb595');
        rect(x - 6, 26, 2, 2, '#ffbc96');
      } else {
        disk(x, 31, 10, '#242737');
        disk(x, 30, 9, '#111725');
        rect(x - 4, 24, 7, 1, '#45475b');
      }
      for (let j = -6; j <= 6; j += 3) {
        for (let k = -6; k <= 6; k += 3) {
          if (k * k + j * j <= 60) rect(x + j, 31 + k, 1, 1, on ? '#ff9580' : '#323648');
        }
      }
    }
    let offset = 0;
    if (elapsedMs > 0) {
      // Accelerate off the right edge, then ease back onto the grid from the left.
      if (elapsedMs < 620) offset = Math.round((center + 115) * (elapsedMs / 620) ** 2);
      else offset = -Math.round((center + 115) * Math.max(0, 1 - (elapsedMs - 620) / 615) ** 3);
      if (elapsedMs < 600) {
        const d = elapsedMs / 600;
        ctx.globalAlpha = (1 - d) * 0.7;
        for (let k = 0; k < 23; k++) {
          const x = center - 67 - ((k * 13) % 37) * d + Math.floor(k / 5) * 3;
          disk(
            Math.round(x),
            Math.round(153 - ((k * 23) % 29) * d),
            Math.round(2 + d * 6),
            k % 2 ? '#e9f3fb' : '#c5cbdb',
          );
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.drawImage(sprite, center - 100 + offset, 111);
  }

  function layout(team: number, dark: boolean) {
    const size = view.getBoundingClientRect();
    if (!size.width || !size.height) return;
    const nextCenter = Math.max(124, Math.round((90 * size.width) / size.height));
    const nextPaint = liveries[team] ?? liveries[0];
    if (nextCenter === center && paint === nextPaint && night === dark) return;
    center = nextCenter;
    width = center * 2;
    view.width = scenery.width = width;
    view.height = scenery.height = 180;
    night = dark;
    paint = nextPaint;
    background();
    racer();
  }

  return { layout, draw };
}
