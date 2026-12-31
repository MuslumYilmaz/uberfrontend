#!/usr/bin/env node
// Draws the covers of the guides in feed-guides.xml. Every cover is a map with an island in the
// shape of the guide's subject; the drawings are committed, so a build needs no browser.
// After adding a guide to the feed, add its island to COVERS and run:
//   node scripts/generate-guide-covers.mjs [part of a guide's route]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { GUIDES, coverPath } from './generate-guide-feed.mjs';

const sourceDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src');

// Runs inside the browser page.
function createAtlas() {
  const W = 1200;
  const H = 800;
  const SIZE = W * H;
  // Share of the highest point at which each land colour starts.
  const BANDS = [0, 0.17, 0.38, 0.6, 0.8];
  // Width of the shallow water around the coast.
  const SHELF = 20;
  // Distance of each water line from the coast, and its opacity.
  const WATER_LINES = [[37, 0.62], [55, 0.42], [76, 0.27], [100, 0.15]];

  const PALETTES = {
    preparation: { sea: '#0f5f66', shelf: '#2f8a8b', foam: '#c9ece2', ink: '#06272c', land: ['#fff1cf', '#fbdc8f', '#f4c15d', '#e89b3f', '#fffaf0'] },
    behavioral: { sea: '#6a2c56', shelf: '#99487a', foam: '#f6cfe0', ink: '#2a0d22', land: ['#ffe6d6', '#ffc6a3', '#f79a72', '#f4c15d', '#fff8e6'] },
    coding: { sea: '#1f4fa8', shelf: '#4a7fd3', foam: '#d3e6ff', ink: '#0a1f4a', land: ['#f2f8d8', '#c4e29a', '#7fc27c', '#f4c15d', '#fffbea'] },
    design: { sea: '#c2571f', shelf: '#e08447', foam: '#ffe2c7', ink: '#451a05', land: ['#fff4dc', '#bfe0cd', '#6fb7a4', '#f4c15d', '#fffbea'] },
  };

  const WEEK = [[415, 190], [540, 190], [665, 190], [790, 190], [717, 338], [643, 487], [570, 635]];
  const TREE = [[600, 180], [385, 390], [815, 390], [262, 612], [498, 612], [702, 612], [938, 612]];
  const SCORES = [1, 0, 0, 2, 1, 0];

  // land: the coast. low: land that stays flat. sign: what is drawn on top of the map.
  // lowBands: land colours of the flat part. wobble: how ragged the coast is. hill: how uneven the hills are. seed: picks another coast.
  const COVERS = {
    'interview-blueprint/intro': {
      palette: 'preparation', seed: 11, wobble: 1.7,
      land: (p) => { p.isle(262, 560, 78, 0.4); p.isle(470, 360, 92, 2.2); p.isle(690, 540, 102, 5.6); p.isle(925, 300, 128, 1.1); },
      sign: (s) => {
        s.route('M262 560 C300 440 380 370 470 360 S600 560 700 540 S820 330 930 300');
        s.stop(262, 560); s.stop(470, 360); s.stop(700, 540); s.flag(930, 300);
        s.boat(452, 668);
      },
    },
    'interview-blueprint/resume': {
      palette: 'preparation', seed: 23, wobble: 0.5, hill: 0.2,
      land: (p) => {
        p.poly([[420, 130], [660, 130], [790, 260], [790, 668], [420, 668]], 26);
        p.cut(() => {
          p.line([[676, 92], [676, 250], [840, 250]], 16);
          p.line([[474, 238], [600, 238]], 36);
          [[338, 738], [408, 700], [478, 738], [548, 716], [618, 610]].forEach(([y, x]) => p.line([[472, y], [x, y]], 20));
        });
      },
      sign: (s) => s.boat(238, 520),
    },
    'behavioral/intro': {
      palette: 'behavioral', seed: 5,
      land: (p) => p.poly(Array.from({ length: 10 }, (_, i) => {
        const angle = ((i - 2.5) * Math.PI) / 5;
        const radius = i % 2 ? 136 : 272;
        return [600 + radius * Math.cos(angle), 425 + radius * Math.sin(angle)];
      }), 28),
      sign: (s) => s.boat(1000, 588, -1),
    },
    'behavioral/prep': {
      palette: 'behavioral', seed: 31,
      land: (p) => p.line([WEEK[0], WEEK[3], WEEK[6]], 150),
      sign: (s) => { s.route('M415 190 L790 190 L570 635'); WEEK.forEach(([x, y]) => s.stop(x, y, 15)); s.boat(352, 520); },
    },
    'behavioral/common-questions': {
      palette: 'behavioral', seed: 47,
      land: (p) => { p.curve('M448 292 C448 92 756 92 756 290 C756 412 606 400 606 508', 136); p.disc(606, 668, 70); },
      sign: (s) => s.boat(905, 600, -1),
    },
    'behavioral/big-picture': {
      palette: 'behavioral', seed: 61, wobble: 0.7, lowBands: 2,
      land: (p) => {
        p.box(205, 135, 440, 300, 84); p.poly([[300, 410], [400, 425], [282, 536]], 16);
        p.box(640, 372, 350, 246, 80); p.poly([[830, 590], [915, 575], [944, 694]], 14);
        p.cut(() => { p.line([[560, 470], [650, 350], [700, 330]], 26); [320, 425, 530].forEach((x) => p.disc(x, 285, 27)); });
      },
      low: (p) => p.box(180, 110, 450, 440, 0),
      sign: (s) => s.boat(430, 610),
    },
    'behavioral/evaluation-areas': {
      palette: 'behavioral', seed: 73,
      land: (p) => { for (let i = 0; i < 6; i++) p.box(222 + i * 129, 535 - i * 82, 108, 120 + i * 82, 42); },
      sign: (s) => s.boat(330, 330),
    },
    'interview-blueprint/coding-interviews': {
      palette: 'coding', seed: 83,
      land: (p) => {
        p.line([[395, 215], [205, 400], [395, 585]], 124);
        p.line([[676, 165], [524, 635]], 124);
        p.line([[805, 215], [995, 400], [805, 585]], 124);
      },
      sign: (s) => s.boat(420, 410),
    },
    'interview-blueprint/javascript-interviews': {
      palette: 'coding', seed: 97,
      land: (p) => {
        p.curve('M470 178 L470 500 C470 668 244 660 236 520', 130);
        p.curve('M925 262 C885 130 655 140 655 280 C655 420 943 380 943 524 C943 672 675 670 637 530', 130);
      },
      sign: (s) => s.boat(290, 330),
    },
    'interview-blueprint/ui-interviews': {
      palette: 'coding', seed: 109, wobble: 0.8,
      land: (p) => {
        p.box(235, 130, 690, 460, 50);
        p.cut(() => {
          p.line([[222, 246], [940, 246]], 18);
          [300, 352, 404].forEach((x) => p.disc(x, 188, 15));
          p.poly([[690, 385], [690, 705], [770, 638], [830, 765], [905, 730], [846, 604], [950, 592]], 36);
        });
        p.poly([[706, 418], [706, 672], [774, 612], [834, 740], [884, 716], [826, 590], [918, 580]], 13);
      },
      sign: (s) => s.boat(1040, 430, -1),
    },
    'interview-blueprint/dsa-for-fe': {
      palette: 'coding', seed: 127,
      land: (p) => {
        TREE.slice(1).forEach((node, i) => p.line([TREE[i >> 1], node], 30));
        TREE.forEach(([x, y], i) => p.disc(x, y, i ? 82 : 94));
      },
      sign: (s) => s.boat(270, 215),
    },
    'interview-blueprint/quiz': {
      palette: 'coding', seed: 139,
      land: (p) => p.line([[330, 425], [520, 610], [870, 215]], 158),
      sign: (s) => s.boat(910, 560, -1),
    },
    'interview-blueprint/system-design': {
      palette: 'design', seed: 151, wobble: 0.8,
      land: (p) => {
        p.box(165, 215, 400, 350, 44);
        p.cut(() => { p.line([[150, 302], [580, 302]], 17); [214, 260, 306].forEach((x) => p.disc(x, 259, 13)); });
        p.disc(770, 262, 62); p.disc(850, 206, 88); p.disc(945, 246, 74); p.box(708, 246, 311, 82, 41);
        p.box(728, 494, 264, 146, 0); p.oval(860, 494, 132, 46); p.oval(860, 640, 132, 46);
        p.cut(() => { p.curve('M716 520 C740 578 980 578 1004 520', 15); p.curve('M716 594 C740 652 980 652 1004 594', 15); });
      },
      sign: (s) => { s.route('M584 360 C640 352 660 320 694 296'); s.route('M860 350 L860 436'); s.boat(640, 606); },
    },
    'system-design-blueprint/intro': {
      palette: 'design', seed: 163,
      land: (p) => { p.ring(540, 340, 188, 104); p.line([[694, 494], [850, 650]], 128); p.disc(540, 340, 70); },
      sign: (s) => s.boat(930, 300, -1),
    },
    'system-design-blueprint/evaluation': {
      palette: 'design', seed: 179, wobble: 0.75,
      land: (p) => SCORES.forEach((_, i) => [0, 1, 2].forEach((row) => p.box(193 + i * 138, 160 + row * 138, 122, 122, 28))),
      low: (p) => SCORES.forEach((score, i) => [0, 1, 2].forEach((row) => row !== score && p.box(185 + i * 138, 152 + row * 138, 138, 138, 0))),
      sign: (s) => s.boat(600, 660),
    },
  };

  const clamp = (value) => Math.min(1, Math.max(0, value));
  const smooth = (from, to, value) => { const t = clamp((value - from) / (to - from)); return t * t * (3 - 2 * t); };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const fade = (hex, alpha) => `rgb(${rgb(hex).join(' ')} / ${alpha})`;

  // The solid part of a drawing, 0 to 1 per pixel.
  function silhouette(shape) {
    const ctx = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const trace = (points) => { ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y)); };
    const stroke = (width) => { ctx.lineWidth = width; ctx.stroke(); };
    const pen = {
      line: (points, width) => { trace(points); stroke(width); },
      poly: (points, round) => { trace(points); ctx.closePath(); ctx.fill(); stroke(2 * round); },
      curve: (d, width) => { ctx.lineWidth = width; ctx.stroke(new Path2D(d)); },
      ring: (x, y, r, width) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); stroke(width); },
      oval: (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); },
      disc: (x, y, r) => pen.oval(x, y, r, r),
      box: (x, y, width, height, round) => { ctx.beginPath(); ctx.roundRect(x, y, width, height, round); ctx.fill(); },
      isle: (x, y, r, angle) => {
        pen.disc(x, y, r);
        pen.disc(x + 0.62 * r * Math.cos(angle), y + 0.62 * r * Math.sin(angle), 0.68 * r);
        pen.disc(x + 0.6 * r * Math.cos(angle + 2.5), y + 0.6 * r * Math.sin(angle + 2.5), 0.6 * r);
      },
      cut: (hole) => { ctx.globalCompositeOperation = 'destination-out'; hole(); ctx.globalCompositeOperation = 'source-over'; },
    };
    shape(pen);
    const { data } = ctx.getImageData(0, 0, W, H);
    return Float32Array.from({ length: SIZE }, (_, i) => data[i * 4 + 3] / 255);
  }

  // Exact distance to the nearest zero, one row or column at a time (Felzenszwalb and Huttenlocher).
  function distanceTo(squares) {
    const values = new Float64Array(W), hull = new Int32Array(W), limits = new Float64Array(W + 1);
    const pass = (start, step, length) => {
      for (let q = 0; q < length; q++) values[q] = squares[start + q * step];
      hull[0] = 0; limits[0] = -1e20; limits[1] = 1e20;
      for (let q = 1, k = 0; q < length; q++) {
        let cross;
        do { const r = hull[k]; cross = (values[q] - values[r] + q * q - r * r) / (q - r) / 2; } while (cross <= limits[k] && --k > -1);
        hull[++k] = q; limits[k] = cross; limits[k + 1] = 1e20;
      }
      for (let q = 0, k = 0; q < length; q++) {
        while (limits[k + 1] < q) k++;
        squares[start + q * step] = values[hull[k]] + (q - hull[k]) ** 2;
      }
    };
    for (let x = 0; x < W; x++) pass(x, W, H);
    for (let y = 0; y < H; y++) pass(y * W, 1, W);
    return squares.map(Math.sqrt);
  }

  // Distance to the coast: positive on land, negative at sea.
  function coastDistance(solid) {
    const FAR = 1e20;
    const inside = distanceTo(Float64Array.from(solid, (a) => (a === 1 ? FAR : Math.max(0, a - 0.5) ** 2)));
    const outside = distanceTo(Float64Array.from(solid, (a) => (a === 0 ? FAR : Math.max(0, 0.5 - a) ** 2)));
    return Float32Array.from(inside, (d, i) => Math.min(400, d) - Math.min(400, outside[i]));
  }

  function blur(field, radius) {
    const line = new Float32Array(W);
    const pass = (start, step, length) => {
      const at = (i) => field[start + Math.min(length - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < length; i++) { line[i] = sum / (2 * radius + 1); sum += at(i + radius + 1) - at(i - radius); }
      for (let i = 0; i < length; i++) field[start + i * step] = line[i];
    };
    for (let round = 0; round < 3; round++) {
      for (let y = 0; y < H; y++) pass(y * W, 1, W);
      for (let x = 0; x < W; x++) pass(x, W, H);
    }
    return field;
  }

  // Smooth random values from -1 to 1; the same seed always gives the same map.
  function noise(seed) {
    let state = seed;
    const grid = Float32Array.from({ length: 65536 }, () => { state = (state * 1103515245 + 12345) & 0x7fffffff; return (state / 0x7fffffff) * 2 - 1; });
    const at = (x, y) => grid[((y & 255) << 8) | (x & 255)];
    return (x, y) => {
      const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
  }

  // Levels patches that rise above the level but are too small to read as land or as open water.
  function dropSmall(field, level, minimum) {
    const seen = new Uint8Array(SIZE);
    for (let start = 0; start < SIZE; start++) {
      if (seen[start] || field[start] <= level) continue;
      const patch = [start];
      seen[start] = 1;
      for (let n = 0; n < patch.length; n++) {
        const i = patch[n], x = i % W;
        for (const next of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
          if (next >= 0 && next < SIZE && !seen[next] && field[next] > level) { seen[next] = 1; patch.push(next); }
        }
      }
      if (patch.length < minimum) for (const i of patch) field[i] = level;
    }
  }

  // Height of the land, distance from the coast at sea, and a smoother copy of it for the water lines.
  function survey({ land, low, lowBands = 1, seed, wobble = 1, hill = 0.42 }) {
    const coast = blur(coastDistance(silhouette(land)), 3);
    const wide = blur(Float32Array.from(coast), 13);
    const [east, south, rough, hills] = [0, 91, 173, 307].map((offset) => noise(seed + offset));
    const height = new Float32Array(SIZE), depth = new Float32Array(SIZE);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const px = Math.min(W - 1.01, Math.max(0, x + (east(x / 74, y / 74) * 8 + east(x / 27, y / 27) * 3) * wobble));
        const py = Math.min(H - 1.01, Math.max(0, y + (south(x / 74, y / 74) * 8 + south(x / 27, y / 27) * 3) * wobble));
        const i = Math.floor(px), j = Math.floor(py), u = px - i, v = py - j, at = j * W + i;
        const read = (field) => (field[at] * (1 - u) + field[at + 1] * u) * (1 - v) + (field[at + W] * (1 - u) + field[at + W + 1] * u) * v;
        const rise = read(coast) + (rough(x / 46, y / 46) * 3 + rough(x / 15 + 40, y / 15) * 1.3) * wobble;
        height[y * W + x] = rise > 0 ? rise * (1 + hill * hills(x / 118, y / 118)) : rise;
        depth[y * W + x] = -read(wide);
      }
    }
    const top = height.reduce((a, b) => Math.max(a, b));
    const levels = BANDS.map((share) => share * top);
    if (low) silhouette(low).forEach((flat, i) => { if (flat > 0.5) height[i] = Math.min(height[i], levels[lowBands] - 1); });
    levels.forEach((level, band) => dropSmall(height, level - 1, band ? 1100 : 150));
    const water = height.map((value) => -value);
    dropSmall(water, SHELF - 1, 1100);
    WATER_LINES.forEach(([distance]) => dropSmall(depth, distance - 1.6, 9000));
    return { height, water, depth, levels };
  }

  // How far a pixel is from the line where the field crosses the level.
  function toLine(field, level, i) {
    const x = i % W;
    const dx = field[x < W - 1 ? i + 1 : i] - field[x > 0 ? i - 1 : i];
    const dy = field[i + W < SIZE ? i + W : i] - field[i >= W ? i - W : i];
    return (field[i] - level) / Math.max(0.2, Math.hypot(dx, dy) / 2);
  }

  function paintMap(ctx, { height, water, depth, levels }, palette) {
    const image = ctx.createImageData(W, H);
    const { data } = image;
    const [sea, shelf, foam, ink] = [palette.sea, palette.shelf, palette.foam, palette.ink].map(rgb);
    const mix = (i, color, alpha) => { if (alpha > 0) for (let c = 0; c < 3; c++) data[i * 4 + c] += (color[c] - data[i * 4 + c]) * alpha; };
    const gridLine = (value) => clamp(1.1 - Math.abs((((value % 150) + 150) % 150) - 75));

    for (let i = 0; i < SIZE; i++) {
      const x = i % W, y = Math.floor(i / W);
      data.set([...sea, 255], i * 4);
      if (height[i] > 1) continue;
      const meridian = (x - 600) * (1 - (y - 400) * 0.00012), parallel = y - 400 + ((x - 600) / 600) ** 2 * 26;
      mix(i, foam, Math.max(gridLine(meridian), gridLine(parallel)) * 0.2 * smooth(96, 150, depth[i]));
      mix(i, shelf, clamp(SHELF + 0.5 - water[i]));
      const border = smooth(0, 46, Math.min(x, y, W - x, H - y));
      if (water[i] > SHELF + 1) WATER_LINES.forEach(([distance, alpha]) => mix(i, foam, clamp(1.45 - Math.abs(toLine(depth, distance, i))) * alpha * border));
    }

    levels.forEach((level, band) => {
      const cover = Float32Array.from({ length: SIZE }, (_, i) => clamp(toLine(height, level, i) + 0.5));
      const shadow = blur(Float32Array.from(cover), 4);
      const color = rgb(palette.land[band]);
      for (let i = 0; i < SIZE; i++) {
        const x = i % W, y = Math.floor(i / W);
        if (cover[i] < 1) mix(i, ink, shadow[Math.max(0, y - 9) * W + Math.max(0, x - 5)] * 0.32);
        mix(i, color, cover[i]);
        if (band) mix(i, ink, clamp(1.15 - Math.abs(toLine(height, level, i) - 0.4)) * 0.22);
      }
    });
    ctx.putImageData(image, 0, 0);
  }

  function signs(ctx, { ink, foam }) {
    const shape = (points, color) => { ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); };
    const lifted = (x, y, draw) => {
      ctx.save();
      Object.assign(ctx, { shadowColor: fade(ink, 0.48), shadowBlur: 9, shadowOffsetX: x, shadowOffsetY: y });
      draw();
      ctx.restore();
    };
    const dot = (x, y, r, color) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); };
    ctx.lineCap = 'round';
    return {
      route: (d) => {
        ctx.save();
        ctx.setLineDash([1, 17]);
        [[10, fade(ink, 0.35)], [7, '#fff']].forEach(([width, color]) => { ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke(new Path2D(d)); });
        ctx.restore();
      },
      stop: (x, y, r = 13) => { lifted(2, 4, () => dot(x, y, r, '#fff')); dot(x, y, r / 2, ink); },
      flag: (x, y) => lifted(4, 6, () => {
        ctx.lineWidth = 7; ctx.strokeStyle = ink; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 92); ctx.stroke();
        shape([[x + 3, y - 92], [x + 66, y - 70], [x + 3, y - 46]], '#fff');
      }),
      boat: (x, y, heading = 1) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1.3 * heading, 1.3);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = fade(foam, 0.8);
        [[-38, -62, 9], [-32, -50, 17]].forEach(([from, to, at]) => { ctx.beginPath(); ctx.moveTo(from, at); ctx.lineTo(to, at); ctx.stroke(); });
        lifted(5, 9, () => shape([[0, -42], [17, -8], [36, -15], [21, 14], [-21, 14], [-36, -15], [-17, -8]], '#fff'));
        shape([[0, -42], [17, -8], [0, -8]], '#d9dde6');
        shape([[-36, -15], [0, -4], [36, -15], [21, 14], [-21, 14]], '#fff');
        shape([[0, -4], [36, -15], [21, 14], [0, 14]], '#e6e9f0');
        ctx.restore();
      },
    };
  }

  return {
    names: Object.keys(COVERS),
    draw: (name) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
      const ctx = canvas.getContext('2d');
      const cover = COVERS[name], palette = PALETTES[cover.palette];
      paintMap(ctx, survey(cover), palette);
      cover.sign(signs(ctx, palette));
      return canvas.toDataURL('image/jpeg', 0.88).split(',')[1];
    },
  };
}

const wanted = process.argv[2] ?? '';
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.evaluate(`window.atlas = (${createAtlas})()`);
  const names = await page.evaluate(() => window.atlas.names);
  const routes = GUIDES.map(([route]) => route.replace('/guides/', ''));
  const unmatched = [...routes.filter((name) => !names.includes(name)), ...names.filter((name) => !routes.includes(name))];
  if (unmatched.length) throw new Error(`The feed and the covers list different guides: ${unmatched.join(', ')}`);
  const chosen = names.filter((name) => name.includes(wanted));
  if (!chosen.length) throw new Error(`No guide route contains "${wanted}".`);
  for (const name of chosen) {
    const file = path.join(sourceDir, coverPath(`/guides/${name}`));
    const image = Buffer.from(await page.evaluate((item) => window.atlas.draw(item), name), 'base64');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, image);
    console.log(`[guide-covers] ${path.relative(sourceDir, file)} ${Math.round(image.length / 1024)} KB`);
  }
} finally {
  await browser.close();
}
