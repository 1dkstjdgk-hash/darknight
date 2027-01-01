// Cliffside wooden walkway (x = -1900..-330) extending left from the mine yard (WEST = -330, GY = 706).
import { dot, GY, WEST } from './pit.js';

const { sin, cos, PI, min, max, abs, floor, pow, hypot } = Math;
const clamp = (v, a, b) => min(b, max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = q => q * q * (3 - 2 * q);

const X0 = -2560, X1 = -280, W = X1 - X0; // wide enough for the camera at the far end of the path
const WARM = '255,178,92', TORCH = '255,82,34';
const LAMPS = [[-1980, 192], [-1430, 192], [-860, 192]]; // [world x, height above GY]

const cv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  return [c, c.getContext('2d')];
};
const seeded = s => () => {
  s = (s + 0x6D2B79F5) | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const R0 = seeded(67), TAB = Float32Array.from({ length: 4096 }, R0);
const at = (i, j) => TAB[((j & 63) << 6) + (i & 63)];
const no = (u, v) => {
  const i = floor(u), j = floor(v), a = u - i, b = v - j;
  const p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
  return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q);
};
const fbm = (u, v, n = 4) => {
  let s = 0, a = .5;
  for (let k = 0; k < n; k++) { s += no(u + k * 11.3, v + k * 7.9) * a; a *= .5; u *= 2; v *= 2; }
  return s;
};
const lg = (x, y0, y1, ...stops) => {
  const g = x.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
};
const flat = (im, col) => {
  const [c, x] = cv(im.width, im.height);
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  return c;
};
const rim = (im, dx, dy, col, a) => {
  const [e, q] = cv(im.width, im.height);
  q.drawImage(im, 0, 0);
  q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, e.width, e.height);
  q.globalCompositeOperation = 'destination-out'; q.drawImage(im, dx, dy);
  const x = im.getContext('2d');
  x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.drawImage(e, 0, 0); x.restore();
  return im;
};
const plank = (x, X, Y, w, h, R, col = '#15202e') => {
  x.fillStyle = col; x.fillRect(X, Y, w, h);
  x.fillStyle = 'rgba(155,184,208,.11)';
  if (w > h) {
    for (let i = 0; i < w / 24; i++) x.fillRect(X + R() * w * .78, Y + R() * h, 12 + R() * w * .22, 1);
    x.fillStyle = 'rgba(180,208,232,.38)'; x.fillRect(X, Y, w, 1.4);
  } else {
    for (let i = 0; i < h / 24; i++) x.fillRect(X + R() * w, Y + R() * h * .78, 1, 12 + R() * h * .22);
    x.fillStyle = 'rgba(0,0,0,.36)'; x.fillRect(X + w * .68, Y, w * .32, h);
  }
};
const beam = (x, x1, y1, x2, y2, w, R, col = '#121c29') => {
  x.save(); x.translate(x1, y1); x.rotate(Math.atan2(y2 - y1, x2 - x1));
  plank(x, 0, -w / 2, hypot(x2 - x1, y2 - y1), w, R, col);
  x.restore();
};

// Ridged noise: the same kind of stone as the mountain behind the yard.
const rid = (u, v) => { let s = 0, a = .55, f = 1; for (let k = 0; k < 6; k++) { const n = 1 - abs(no(u * f + k * 17, v * f + k * 9) * 2 - 1); s += n * n * a; a *= .5; f *= 2.07; } return s; };
/** One wall of wet rock. low(wx) is how far down it reaches; lit is the colour of its edges, haze how much mist hangs in it. */
function wall(H, low, seed, dark, lit, haze) {
  const K = 2, w = W / K, h = H / K, [c, x] = cv(w, h), im = x.createImageData(c.width, c.height), n = c.width;
  const f = (i, j) => { const u = i * K / 330, v = j * K / 520; return rid(seed + u * 1.9 + v * .9, seed + v * 2.1 - u * .35); };
  for (let i = 0; i < n; i++) { const end = low(X0 + i * K) / K; for (let j = 0; j < min(c.height, end); j++) {
    const d = end - j, l = clamp(.42 + (f(i, j) - f(i + 1.4, j - 1.3)) * 4.6, 0, 1), q = pow(clamp(j / end, 0, 1), 2.4) * haze, o = (j * n + i) * 4;
    for (let k = 0; k < 3; k++) im.data[o + k] = lerp(lerp(dark[k], lit[k], l), [74, 102, 124][k], q);
    im.data[o + 3] = 255 * clamp(d / 3, 0, 1);
  } }
  x.putImageData(im, 0, 0); const [o, y] = cv(W, H); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, W, H); return o;
}
// The cliff over the path: two walls of rock, the nearer one darker; both end before the yard.
function makeCliff() {
  const H = 640, [c, x] = cv(W, H); // drawn at y = -20 (world -20..620)
  const shape = (y, amp, s, from) => wx => lerp(y + (fbm(wx * .0052 + s, 1.4, 5) - .5) * amp + (fbm(wx * .03 + s, 6, 3) - .5) * 34, -30, ease(clamp((wx - from) / 420, 0, 1)) );
  x.drawImage(wall(H, shape(560, 190, 30, -900), 3, [15, 26, 39], [66, 92, 114], .95), 0, 0);
  x.drawImage(wall(H, shape(400, 260, 47, -1050), 11, [8, 15, 25], [44, 64, 84], .5), 0, 0);
  return rim(c, 1.5, 2.6, '#8bb0cb', .5);
}

// Bright blue mist behind fighter silhouettes (world y = 470..735, brightest in y = 520..706).
function makeMistBand() {
  const H = 265, [c, x] = cv(W, H); // drawn at y = 470
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(98,130,152,0)');
  g.addColorStop(.2, 'rgba(110,142,164,.76)');
  g.addColorStop(.62, 'rgba(116,148,170,.9)');
  g.addColorStop(.9, 'rgba(104,136,158,.78)');
  g.addColorStop(1, 'rgba(84,114,136,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // Soften right edge into yard (-500..-280)
  x.globalCompositeOperation = 'destination-out';
  const r = x.createLinearGradient(W - 240, 0, W, 0);
  r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)');
  x.fillStyle = r; x.fillRect(W - 240, 0, 240, H);
  return c;
}

// Seamless drifting mist strip for slow parallax motion behind fighters.
function makeDrift() {
  const dw = 900, dh = 180, [c, x] = cv(dw, dh), im = x.createImageData(dw, dh);
  for (let i = 0; i < dw; i++) for (let j = 0; j < dh; j++) {
    const u = i / dw, v = j / dh, k = ease(clamp((u - .7) / .3, 0, 1));
    const q = lerp(fbm(4 + u * 5, v * 2.2 + 4, 4), fbm(4 + (u - 1) * 5, v * 2.2 + 4, 4), k);
    const o = (j * dw + i) * 4;
    im.data[o] = 132; im.data[o + 1] = 164; im.data[o + 2] = 186;
    im.data[o + 3] = 255 * clamp((q - .42) * 3.1, 0, 1) * pow(sin(PI * v), .85);
  }
  x.putImageData(im, 0, 0);
  return c;
}

// Main walkway: chasm backdrop (covers pit.js ground completely for x=-1900..-380, y=700..1000),
// diagonal timber struts, planks with top edge at y=GY (706), low back railing, and lamp posts.
function makeBridge() {
  const TOP = 480, H = 580, gy = GY - TOP; // world y = 480..1060, plank top at gy = 226
  const [c, x] = cv(W, H), R = seeded(31);
  const cutYard = -380 - X0; // x = -380 in canvas coords

  // 1) Opaque deep chasm under the walkway (-2050..-380, y=702..1060) to fully cover pit.js ground
  x.fillStyle = lg(x, gy - 4, H, [0, '#091019'], [.14, '#0c1622'], [.48, '#1a2d3e'], [.82, '#2d475a'], [1, '#3d5a6f']);
  x.fillRect(0, gy - 4, cutYard + 26, H - (gy - 4));

  // Faint cliff wall dropping down into the left chasm
  for (let i = 0; i < W / 124; i++) {
    const px = i * 124 + (R() - .5) * 30, pw = 56 + R() * 68;
    x.fillStyle = lg(x, gy, H, [0, 'rgba(6,11,18,.68)'], [.65, 'rgba(18,30,42,.34)'], [1, 'rgba(45,71,90,0)']);
    x.fillRect(px, gy, pw, H - gy);
  }

  // Right abutment (-445..-280): earthen slope blending seamlessly into yard ground
  const ab0 = -445 - X0, ab1 = -290 - X0;
  x.save();
  x.beginPath();
  x.moveTo(ab0, H); x.lineTo(ab0 + 36, gy + 10); x.lineTo(ab0 + 82, gy - 3);
  x.lineTo(ab1, gy - 3); x.lineTo(ab1, H); x.closePath();
  x.fillStyle = lg(x, gy - 3, gy + 240, [0, '#33495a'], [.06, '#22323f'], [.32, '#131d28'], [1, '#05080e']);
  x.fill();
  x.strokeStyle = 'rgba(150,180,204,.35)'; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(ab0 + 36, gy + 10); x.lineTo(ab0 + 82, gy - 3); x.stroke();
  x.restore();

  // Separate structure canvas so silhouette mode renders crisp walkway beams without the chasm fill
  const [sc, sx] = cv(W, H);

  // 2) Diagonal support struts & vertical pilings reaching down into the chasm
  const spanEnd = -370 - X0;
  for (let px = 40; px < spanEnd; px += 168) {
    // Vertical piling
    plank(sx, px - 6, gy + 14, 12, H - gy - 14, R, '#0f1824');
    // Slanted cliff-bracing strut (45-deg cantilever feel)
    beam(sx, px - 58, gy + 18, px + 8, gy + 148, 10, R, '#131f2e');
    beam(sx, px + 62, gy + 18, px - 6, gy + 132, 9, R, '#101a27');
    // Cross-tie beam
    if (px + 168 < spanEnd) {
      plank(sx, px + 6, gy + 86, 156, 7, R, '#0e1723');
      beam(sx, px + 8, gy + 18, px + 162, gy + 86, 5, R, '#0d1520');
    }
  }

  // 3) Low back-edge railing posts & sagging rope (kept below y=674 so fighters are never cluttered)
  const railTop = gy - 32;
  for (let px = 70; px < spanEnd - 30; px += 155) {
    const h = 28 + (R() < .35 ? -8 : 6);
    plank(sx, px - 3, gy - h, 6, h + 4, R, '#121c2a');
    if (px + 155 < spanEnd - 30 && R() > .22) {
      sx.strokeStyle = 'rgba(128,150,170,.42)'; sx.lineWidth = 1.6;
      sx.beginPath(); sx.moveTo(px, railTop + 8);
      sx.quadraticCurveTo(px + 77, railTop + 20, px + 155, railTop + 8);
      sx.stroke();
    }
  }

  // 4) Lamp posts along the back edge of the walkway
  for (const [wx, lh] of LAMPS) {
    const px = wx - X0;
    plank(sx, px - 4, gy - lh - 36, 8, lh + 40, R, '#131d2b');
    plank(sx, px - 4, gy - lh - 36, 38, 5, R, '#131d2b');
    beam(sx, px + 4, gy - lh - 8, px + 22, gy - lh - 34, 4, R, '#101825');
  }

  // 5) Longitudinal stringers & uneven wet wooden planks with top surface at y = GY (gy)
  const endDeck = -342 - X0;
  plank(sx, 0, gy + 10, endDeck, 12, R, '#111a26');
  plank(sx, 0, gy + 22, endDeck, 6, R, '#0b121c');
  for (let px = 0; px < endDeck; ) {
    const pw = 18 + floor(R() * 14);
    const dy = (R() - .5) * 1.8, ph = 11 + R() * 2;
    const shade = R() < .5 ? '#1b2838' : '#162231';
    plank(sx, px, gy + dy, pw - 1.5, ph, R, shade);
    // Bright rain-wet rim along y = GY
    sx.fillStyle = `rgba(184,214,236,${.44 + R() * .2})`;
    sx.fillRect(px, gy + dy, pw - 1.5, 1.6);
    // Tiny iron nail heads
    sx.fillStyle = 'rgba(190,216,238,.45)';
    sx.fillRect(px + 3, gy + dy + 3.5, 1.6, 1.6);
    if (pw > 22) sx.fillRect(px + pw - 6, gy + dy + 3.5, 1.6, 1.6);
    px += pw;
  }

  // Stone curb right where planks meet the yard mud
  sx.fillStyle = '#253647';
  sx.fillRect(endDeck - 6, gy - 1, 22, 16);
  sx.fillStyle = 'rgba(182,210,232,.48)';
  sx.fillRect(endDeck - 6, gy - 1, 22, 1.6);

  const rimmed = rim(sc, 1.6, 2.4, '#8fb2cc', .55);
  x.drawImage(rimmed, 0, 0);

  // Soft valley mist rising over the lower struts
  x.fillStyle = lg(x, gy + 110, H, [0, 'rgba(66,94,116,0)'], [.55, 'rgba(72,102,124,.46)'], [1, 'rgba(92,124,146,.76)']);
  x.fillRect(0, gy + 110, cutYard + 18, H - (gy + 110));

  return { bridge: c, structSil: flat(rimmed, '#2a3644'), TOP, cutYard };
}

// Low broken front railings strictly at y >= 690 (never obscures fighter bodies).
function makeFrontRail() {
  const TOP = 690, H = 80, gy = GY - TOP; // world y = 690..770
  const [c, x] = cv(W, H), R = seeded(83);
  const spots = [-2290, -2040, -1760, -1480, -1210, -930, -650, -455];
  for (let i = 0; i < spots.length; i++) {
    const px = spots[i] - X0;
    const topY = 1 + (i % 3) * 3; // y = 691..697
    plank(x, px - 4, topY, 8, gy + 28 - topY, R, '#0d1520');
    // Splintered top bevel
    x.fillStyle = '#0d1520';
    x.beginPath(); x.moveTo(px - 4, topY); x.lineTo(px + 2, topY - 1); x.lineTo(px + 4, topY + 6); x.closePath(); x.fill();
    // Half of the posts carry a snapped hanging rail plank below y = 696
    if (i % 2 === 0) {
      beam(x, px + 2, topY + 7, px + 54 + R() * 24, gy + 18 + R() * 14, 6, R, '#0f1826');
    } else {
      x.strokeStyle = 'rgba(130,156,178,.36)'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(px + 3, topY + 6);
      x.quadraticCurveTo(px + 20, gy + 16, px + 34, gy + 28);
      x.stroke();
    }
  }
  const out = rim(c, 1.4, 2, '#7fa4bf', .45);
  return { front: out, frontSil: flat(out, '#2a3644'), TOP };
}

export function buildPath() {
  const cliff = makeCliff();
  const mistBand = makeMistBand();
  const drift = makeDrift();
  const { bridge, structSil, TOP: bridgeY, cutYard } = makeBridge();
  const { front, frontSil, TOP: frontY } = makeFrontRail();
  return {
    cliff, cliffSil: flat(cliff, '#8d9dad'),
    mistBand, drift,
    bridge, structSil, bridgeY, cutYard,
    front, frontSil, frontY,
  };
}

export function drawPathFar(c, g, P, s) {
  const now = s?.now || 0, sil = !!s?.sil;
  if (sil) {
    c.drawImage(P.cliffSil, X0, -20);
    return;
  }
  c.drawImage(P.cliff, X0, -20);
  c.drawImage(P.mistBand, X0, 470);

  // Slow drifting mist clipped to the walkway span
  c.save();
  c.beginPath(); c.rect(X0, 495, W - 120, 225); c.clip();
  c.globalAlpha = .34;
  const dw = P.drift.width, off = ((now * 14) % dw + dw) % dw;
  for (let x = X0 - off; x < X1; x += dw) c.drawImage(P.drift, x, 515);
  c.restore();

  // Left end (-1900): fades into thick mist and distant enemy torchlight
  const flick = .84 + .16 * sin(now * 8.5) * sin(now * 3.1);
  c.save();
  const fade = c.createLinearGradient(-2160, 0, -1690, 0);
  fade.addColorStop(0, 'rgba(20,32,44,.92)');
  fade.addColorStop(.55, 'rgba(54,78,96,.42)');
  fade.addColorStop(1, 'rgba(54,78,96,0)');
  c.fillStyle = fade;
  c.fillRect(X0, -300, 870, 1040);
  c.globalCompositeOperation = 'lighter';
  dot(c, -1910, 620, 210, TORCH, .24 * flick);
  dot(c, -1840, 650, 110, '255,134,58', .16 * flick);
  c.globalCompositeOperation = 'source-over';
  c.restore();
  if (g) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    dot(g, -1910, 620, 140, TORCH, .24 * flick);
    g.restore();
  }
}

export function drawPathNear(c, g, P, s) {
  const now = s?.now || 0, sil = !!s?.sil, lamps = s?.lamps ?? 1;
  if (sil) {
    // Cover pit.js ground in silhouette mode with bright background, then draw dark walkway
    c.fillStyle = '#e8f0f6';
    c.fillRect(X0, GY - 6, P.cutYard + 12, 360);
    c.drawImage(P.structSil, X0, P.bridgeY);
    return;
  }
  c.drawImage(P.bridge, X0, P.bridgeY);

  // Two swinging warm lanterns along the walkway
  for (const [lx, lh] of LAMPS) {
    const x = lx + 26, y = GY - lh - 20;
    const sw = sin(now * 1.4 + lx * .01) * .07 + (s?.gust || 0) * .6;
    const k = clamp(lamps, 0, 1) * (.86 + .14 * sin(now * 9 + lx));

    c.save();
    c.translate(x, y); c.rotate(sw);
    c.fillStyle = '#0d1420';
    c.fillRect(-.8, -14, 1.6, 16);
    c.beginPath(); c.moveTo(-8, 4); c.lineTo(0, -4); c.lineTo(8, 4); c.fill();
    c.fillRect(-7, 20, 14, 3);
    c.fillStyle = k > .02 ? `rgba(255,${190 + 40 * k},${120 + 60 * k},${.25 + .75 * k})` : '#1d2937';
    c.fillRect(-5.4, 4, 10.8, 16);
    c.fillStyle = '#0d1420'; c.fillRect(-.7, 4, 1.4, 16);
    c.restore();

    if (k > .02) {
      const gx = x - sin(sw) * 12, gy = y + 12;
      c.save();
      c.globalCompositeOperation = 'lighter';
      dot(c, gx, gy, 195, WARM, .46 * k);
      // Warm wet reflection along the planks
      c.translate(lx + 10, GY + 7); c.scale(1, .16);
      dot(c, 0, 0, 210, WARM, .34 * k);
      c.restore();
      if (g) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        dot(g, gx, gy, 62, WARM, .52 * k);
        g.restore();
      }
    }
  }
}

export function drawPathFront(c, g, P, s) {
  c.drawImage(s?.sil ? P.frontSil : P.front, X0, P.frontY);
}
