/**
 * flower.js — コスモス風のお花SVG描画モジュール
 * 成長ステージ（1〜100日）に応じてSVGを動的生成する
 */

// ===================================
// ランダムカラーの定義とレア度
// ===================================
const FLOWER_COLORS = [
  // 通常（高確率）
  { name: 'さくらピンク',        petals: ['#f9a8c9', '#f472b6'], center: '#fbbf24', probability: 30 },
  { name: 'アプリコットオレンジ', petals: ['#fed7aa', '#fb923c'], center: '#fde047', probability: 25 },
  { name: 'ピュアホワイト',       petals: ['#f1f5f9', '#e2e8f0'], center: '#fde68a', probability: 20 },
  // レア（中確率）
  { name: 'オーキッドパープル',   petals: ['#ddd6fe', '#a78bfa'], center: '#fde047', probability: 12 },
  { name: 'ルビーレッド',         petals: ['#fca5a5', '#f87171'], center: '#fbbf24', probability:  8 },
  // 超レア（低確率）
  { name: 'ハッピーゴールド',     petals: ['#fef08a', '#facc15'], center: '#f97316', probability:  4 },
  { name: 'レインボー',           petals: ['rainbow'],            center: '#ffffff', probability:  1 },
];

/**
 * 確率に基づいてランダムな花色を決定する
 * @returns {Object} 花色オブジェクト
 */
function pickRandomFlowerColor() {
  const total = FLOWER_COLORS.reduce((sum, c) => sum + c.probability, 0);
  let rand = Math.random() * total;
  for (const color of FLOWER_COLORS) {
    rand -= color.probability;
    if (rand <= 0) return color;
  }
  return FLOWER_COLORS[0];
}

// ===================================
// 成長ステージの定義
// ===================================
const STAGES = [
  { minDay: 1,  maxDay: 5,  name: '発芽',   label: '土から双葉が出てきた！' },
  { minDay: 6,  maxDay: 20, name: '成長1',  label: '茎が伸びて葉が増えてきた' },
  { minDay: 21, maxDay: 40, name: '成長2',  label: 'しっかりとした株になってきた' },
  { minDay: 41, maxDay: 60, name: 'つぼみ', label: 'つぼみがついた！' },
  { minDay: 61, maxDay: 80, name: '開花前', label: 'つぼみが膨らんできた！もうすぐ...' },
  { minDay: 81, maxDay: 99, name: '半開き', label: '花びらが見えてきた！あと少し！' },
  { minDay: 100,maxDay: 100,name: '満開',   label: '🌸 幸せのコスモスが咲きました！' },
];

/**
 * 日数からステージ情報を取得する
 */
function getStage(day) {
  return STAGES.find(s => day >= s.minDay && day <= s.maxDay) || STAGES[0];
}

// ===================================
// SVG描画メイン関数
// ===================================

/**
 * お花のSVGを描画する
 * @param {SVGElement} svg - 描画対象のSVG要素
 * @param {number} day - 現在の日数（1〜100）
 * @param {Object|null} flowerColor - 開花済みの場合、確定した花色オブジェクト
 */
function drawFlower(svg, day, flowerColor) {
  // SVGを一旦クリア
  svg.innerHTML = '';

  const stage = getStage(day);

  // 土と鉢を常に描画
  drawPot(svg);

  if (day < 1) return;

  // 成長ステージごとに描画
  if (stage.name === '発芽') {
    drawSeedling(svg, day);
  } else if (stage.name === '成長1') {
    drawGrowing1(svg, day);
  } else if (stage.name === '成長2') {
    drawGrowing2(svg, day);
  } else if (stage.name === 'つぼみ') {
    drawWithBud(svg, day);
  } else if (stage.name === '開花前') {
    drawBudSwelling(svg, day);
  } else if (stage.name === '半開き') {
    drawHalfBloom(svg, day, flowerColor);
  } else if (stage.name === '満開') {
    drawFullBloom(svg, flowerColor);
  }
}

// ===================================
// 部品描画関数群
// ===================================

/** 植木鉢と土を描画 */
function drawPot(svg) {
  // 土
  const soil = createEl('ellipse', { cx: 100, cy: 250, rx: 52, ry: 12, fill: '#8B6E52', opacity: '0.9' });
  // 鉢（台形っぽく）
  const pot = createEl('path', {
    d: 'M70 250 Q68 270 75 275 L125 275 Q132 270 130 250 Z',
    fill: '#c8a07a',
    stroke: '#a07850',
    'stroke-width': '1.5',
  });
  // 鉢のハイライト
  const potHighlight = createEl('path', {
    d: 'M78 253 Q76 265 80 270 L95 270 Q93 265 92 253 Z',
    fill: 'rgba(255,255,255,0.25)',
  });
  // 鉢のリム（縁）
  const rim = createEl('ellipse', { cx: 100, cy: 250, rx: 52, ry: 12, fill: '#d4a87c', stroke: '#a07850', 'stroke-width': '1' });

  svg.appendChild(soil);
  svg.appendChild(pot);
  svg.appendChild(potHighlight);
  svg.appendChild(rim);
}

/** 発芽ステージ（1〜5日） */
function drawSeedling(svg, day) {
  const progress = (day - 1) / 4; // 0〜1
  const stemH = 20 + progress * 20;
  const leafSize = 6 + progress * 6;

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'line', {
    x1: 100, y1: 248,
    x2: 100, y2: 248 - stemH,
    stroke: '#6abf69', 'stroke-width': '3', 'stroke-linecap': 'round'
  });

  // 左葉
  appendEl(g, 'ellipse', {
    cx: 100 - leafSize * 0.8, cy: 248 - stemH * 0.7,
    rx: leafSize, ry: leafSize * 0.5,
    fill: '#86efac', transform: `rotate(-40, ${100 - leafSize * 0.8}, ${248 - stemH * 0.7})`
  });
  // 右葉
  appendEl(g, 'ellipse', {
    cx: 100 + leafSize * 0.8, cy: 248 - stemH * 0.7,
    rx: leafSize, ry: leafSize * 0.5,
    fill: '#86efac', transform: `rotate(40, ${100 + leafSize * 0.8}, ${248 - stemH * 0.7})`
  });
}

/** 成長1ステージ（6〜20日） */
function drawGrowing1(svg, day) {
  const progress = (day - 6) / 14;
  const stemH = 60 + progress * 40;

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'path', {
    d: `M100 248 Q${95 - progress * 5} ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#5aaa5a', 'stroke-width': '4', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉（複数）
  const leafY = 248 - stemH * 0.4;
  drawLeaf(g, 100, leafY, -1, 14 + progress * 8);
  drawLeaf(g, 100, leafY, 1, 12 + progress * 7);

  const leafY2 = 248 - stemH * 0.7;
  drawLeaf(g, 100, leafY2, -1, 10 + progress * 5);
  drawLeaf(g, 100, leafY2, 1, 9 + progress * 4);
}

/** 成長2ステージ（21〜40日） */
function drawGrowing2(svg, day) {
  const progress = (day - 21) / 19;
  const stemH = 110 + progress * 30;

  const g = createGroup(svg);

  // メイン茎
  appendEl(g, 'path', {
    d: `M100 248 Q${96 - progress * 4} ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#4a9a4a', 'stroke-width': '4.5', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉（もっと多く）
  const positions = [0.3, 0.5, 0.65, 0.8];
  positions.forEach((ratio, i) => {
    const y = 248 - stemH * ratio;
    const dir = i % 2 === 0 ? -1 : 1;
    const size = 12 + i * 3 + progress * 4;
    drawLeaf(g, 100, y, dir, size);
    drawLeaf(g, 100, y + 5, -dir, size * 0.8);
  });
}

/** つぼみステージ（41〜60日） */
function drawWithBud(svg, day) {
  const progress = (day - 41) / 19;
  const stemH = 145 + progress * 20;

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'path', {
    d: `M100 248 Q95 ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#3d8c3d', 'stroke-width': '5', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉
  const positions = [0.25, 0.45, 0.6, 0.75];
  positions.forEach((ratio, i) => {
    const y = 248 - stemH * ratio;
    const dir = i % 2 === 0 ? -1 : 1;
    drawLeaf(g, 100, y, dir, 14 + i * 3);
  });

  // つぼみ
  const budY = 248 - stemH - 5;
  const budSize = 8 + progress * 10;
  // がく（緑の部分）
  appendEl(g, 'path', {
    d: `M100 ${budY} Q${100 - budSize * 0.4} ${budY - budSize * 0.3} ${100 - budSize * 0.3} ${budY - budSize}
        Q100 ${budY - budSize * 1.1} ${100 + budSize * 0.3} ${budY - budSize}
        Q${100 + budSize * 0.4} ${budY - budSize * 0.3} 100 ${budY}`,
    fill: '#6abf69', stroke: '#4a9a4a', 'stroke-width': '0.8'
  });
}

/** つぼみ膨らみステージ（61〜80日） */
function drawBudSwelling(svg, day) {
  const progress = (day - 61) / 19;
  const stemH = 165 + progress * 10;

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'path', {
    d: `M100 248 Q94 ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#3d8c3d', 'stroke-width': '5', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉
  [0.2, 0.38, 0.55, 0.7].forEach((ratio, i) => {
    const y = 248 - stemH * ratio;
    const dir = i % 2 === 0 ? -1 : 1;
    drawLeaf(g, 100, y, dir, 15 + i * 3);
  });

  // 大きくなったつぼみ
  const budY = 248 - stemH - 8;
  const budSize = 18 + progress * 12;
  const pinkProgress = progress * 0.5; // 少し花の色が透けてくる

  // がく
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const gx = 100 + Math.cos(angle) * budSize * 0.5;
    const gy = budY - budSize * 0.3 + Math.sin(angle) * budSize * 0.3;
    appendEl(g, 'ellipse', {
      cx: gx, cy: gy, rx: budSize * 0.35, ry: budSize * 0.6,
      fill: '#6abf69',
      transform: `rotate(${(angle * 180 / Math.PI)}, ${gx}, ${gy})`,
      opacity: '0.85'
    });
  }

  // つぼみ本体（少しピンクが見えてくる）
  appendEl(g, 'ellipse', {
    cx: 100, cy: budY - budSize * 0.3,
    rx: budSize * 0.45, ry: budSize * 0.5,
    fill: `rgba(249, 168, 201, ${0.3 + pinkProgress})`,
  });
}

/** 半開きステージ（81〜99日） */
function drawHalfBloom(svg, day, flowerColor) {
  const progress = (day - 81) / 18;
  const stemH = 175 + progress * 5;
  const color = flowerColor || FLOWER_COLORS[0]; // まだ確定していない場合はヒント色
  const petalColor = color.petals[0];

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'path', {
    d: `M100 248 Q93 ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#3d8c3d', 'stroke-width': '5', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉
  [0.18, 0.35, 0.52, 0.67].forEach((ratio, i) => {
    const y = 248 - stemH * ratio;
    const dir = i % 2 === 0 ? -1 : 1;
    drawLeaf(g, 100, y, dir, 15 + i * 3);
  });

  // 半開きの花びら（少し開いている）
  const flowerCenterY = 248 - stemH - 14;
  const openAngle = 0.3 + progress * 0.5; // 開き具合
  const petalLen = 18 + progress * 12;

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const px = 100 + Math.cos(angle) * petalLen * openAngle;
    const py = flowerCenterY + Math.sin(angle) * petalLen * openAngle;

    appendEl(g, 'ellipse', {
      cx: px, cy: py,
      rx: petalLen * 0.35, ry: petalLen * 0.55,
      fill: petalColor,
      transform: `rotate(${(angle * 180 / Math.PI) + 90}, ${px}, ${py})`,
      opacity: '0.9',
    });
  }

  // 花の中心
  appendEl(g, 'circle', { cx: 100, cy: flowerCenterY, r: 8, fill: '#f8de7e' });
}

/** 満開ステージ（100日目） */
function drawFullBloom(svg, flowerColor) {
  const color = flowerColor || FLOWER_COLORS[0];
  const stemH = 185;

  const g = createGroup(svg);

  // 茎
  appendEl(g, 'path', {
    d: `M100 248 Q92 ${248 - stemH * 0.5} 100 ${248 - stemH}`,
    stroke: '#3d8c3d', 'stroke-width': '5', fill: 'none', 'stroke-linecap': 'round'
  });

  // 葉
  [0.16, 0.33, 0.5, 0.65].forEach((ratio, i) => {
    const y = 248 - stemH * ratio;
    const dir = i % 2 === 0 ? -1 : 1;
    drawLeaf(g, 100, y, dir, 16 + i * 3);
  });

  const flowerCenterY = 248 - stemH - 20;
  const petalLen = 32;

  // レインボーの場合の特別処理
  if (color.petals[0] === 'rainbow') {
    drawRainbowFlower(g, 100, flowerCenterY, petalLen);
  } else {
    // 外側の花びら（8枚）
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const px = 100 + Math.cos(angle) * petalLen;
      const py = flowerCenterY + Math.sin(angle) * petalLen;

      // 花びらのグラデーション的な表現（外・内の2色）
      appendEl(g, 'ellipse', {
        cx: px, cy: py,
        rx: petalLen * 0.38, ry: petalLen * 0.65,
        fill: color.petals[0],
        transform: `rotate(${(angle * 180 / Math.PI) + 90}, ${px}, ${py})`,
        opacity: '0.85',
      });
    }

    // 内側の花びら（8枚、ずらして）
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + (Math.PI / 8);
      const px = 100 + Math.cos(angle) * (petalLen * 0.7);
      const py = flowerCenterY + Math.sin(angle) * (petalLen * 0.7);

      appendEl(g, 'ellipse', {
        cx: px, cy: py,
        rx: petalLen * 0.28, ry: petalLen * 0.5,
        fill: color.petals[1] || color.petals[0],
        transform: `rotate(${(angle * 180 / Math.PI) + 90}, ${px}, ${py})`,
        opacity: '0.95',
      });
    }
  }

  // 花の中心（黄色い芯）
  appendEl(g, 'circle', { cx: 100, cy: flowerCenterY, r: 14, fill: color.center });
  appendEl(g, 'circle', { cx: 100, cy: flowerCenterY, r: 10, fill: '#f97316', opacity: '0.6' });

  // 花粉の点々
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    appendEl(g, 'circle', {
      cx: 100 + Math.cos(a) * 6, cy: flowerCenterY + Math.sin(a) * 6,
      r: 2, fill: '#fef08a', opacity: '0.9'
    });
  }

  // ゴールドの場合：キラキラを追加
  if (color.name === 'ハッピーゴールド') {
    drawSparkles(g, 100, flowerCenterY);
  }
}

/** 葉っぱを描画するヘルパー */
function drawLeaf(parent, stemX, y, dir, size) {
  const lx = stemX + dir * size * 0.3;
  appendEl(parent, 'path', {
    d: `M${stemX} ${y} Q${lx - dir * size * 0.5} ${y - size * 0.3} ${stemX + dir * size * 1.1} ${y - size * 0.1}
        Q${lx} ${y + size * 0.2} ${stemX} ${y}`,
    fill: '#6abf69',
    opacity: '0.85',
  });
}

/** レインボー花を描画するヘルパー */
function drawRainbowFlower(parent, cx, cy, petalLen) {
  const rainbow = ['#f87171', '#fb923c', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', '#fb7185'];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const px = cx + Math.cos(angle) * petalLen;
    const py = cy + Math.sin(angle) * petalLen;

    appendEl(parent, 'ellipse', {
      cx: px, cy: py,
      rx: petalLen * 0.38, ry: petalLen * 0.65,
      fill: rainbow[i],
      transform: `rotate(${(angle * 180 / Math.PI) + 90}, ${px}, ${py})`,
      opacity: '0.9',
    });
  }
}

/** キラキラを描画するヘルパー */
function drawSparkles(parent, cx, cy) {
  const sparklePositions = [
    [-30, -30], [30, -30], [-35, 5], [35, 5], [0, -45]
  ];
  sparklePositions.forEach(([dx, dy]) => {
    const sx = cx + dx;
    const sy = cy + dy;
    const size = 4 + Math.random() * 4;
    appendEl(parent, 'path', {
      d: `M${sx} ${sy - size} L${sx + size * 0.3} ${sy - size * 0.3} L${sx + size} ${sy}
          L${sx + size * 0.3} ${sy + size * 0.3} L${sx} ${sy + size}
          L${sx - size * 0.3} ${sy + size * 0.3} L${sx - size} ${sy}
          L${sx - size * 0.3} ${sy - size * 0.3} Z`,
      fill: '#fde047',
      opacity: '0.9',
    });
  });
}

// ===================================
// SVGヘルパー関数
// ===================================

const SVG_NS = 'http://www.w3.org/2000/svg';

function createEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function appendEl(parent, tag, attrs) {
  const el = createEl(tag, attrs);
  parent.appendChild(el);
  return el;
}

function createGroup(svg) {
  const g = createEl('g', { class: 'flower-group' });
  svg.appendChild(g);
  return g;
}

// ===================================
// グローバルエクスポート
// ===================================
window.FlowerModule = {
  drawFlower,
  pickRandomFlowerColor,
  getStage,
  STAGES,
  FLOWER_COLORS,
};
