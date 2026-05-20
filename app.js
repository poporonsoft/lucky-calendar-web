/**
 * app.js — 開運カレンダー メインロジック
 * LocalStorage管理・チェックリスト・カレンダー・エフェクト制御
 */

'use strict';

// ===================================
// 定数定義
// ===================================

const STORAGE_KEY = 'kaiun_calendar_v1';

/** テスト用の日付オフセット（日数） */
let debugDayOffset = 0;

/** 今日の日付文字列（YYYY-MM-DD）。デバッグ時はオフセット分だけ進む */
function getTodayStr() {
  const d = new Date();
  d.setDate(d.getDate() + debugDayOffset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** 日付文字列をフォーマットするヘルパー */
function formatDateStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** 今日の開運メッセージ一覧 */
const DAILY_MESSAGES = [
  'カーテンを開けて、朝の光を浴びてみましょう。それだけで体がシャキッとしますよ ☀️',
  '今日も「ありがとう」を声に出してみてください。言葉は心を変える魔法です 💖',
  '背筋をスッと伸ばすだけで、気持ちもシャンとしてきます。今すぐやってみて！',
  '深呼吸を3回。ゆっくり吸って、ゆっくり吐く。それだけで自律神経が整います 🌬️',
  '「疲れた」の代わりに「今日もよく頑張った」と言い換えると、自己肯定感が上がりますよ ✨',
  '玄関をさっと整えると、出かけるときも帰ってくるときも気持ちよくなれます 🚪',
  '好きな音楽を1曲聴いてみましょう。機嫌を自分でとることが最大の開運です 🎵',
  '窓を少し開けて換気を。新鮮な空気は新鮮なエネルギーを運んでくれます 🌿',
  '笑顔は作るものでもいい。口角を少し上げるだけで、脳が「楽しい」と感じます 😊',
  '水回りをさっと掃除すると、流れが良くなって運気もアップします 💧',
  '今日「好き」だと思うものを1つ思い浮かべてみてください。それが人生の羅針盤です 🌟',
  '普段と違う道を通ってみると、新しい発見があるかもしれません。小さな冒険を楽しんで 🗺️',
  'スマホをしばらく置いて、ぼーっとする時間を作ってみましょう。直感が冴えてきますよ 🌙',
  '何かを「作る」ことに集中してみましょう。その時間があなたの心を整えてくれます 🎨',
  '心と言葉と行動を一致させると、不思議なくらい物事がうまく回り始めます ⚡',
  '今日も、あなたはただそこにいるだけで十分です。まず自分を認めてあげましょう 🤗',
  '水を一杯飲んでみましょう。シンプルなことが、体も心もリセットしてくれます 💙',
  '今日出会う人に、心の中で「ありがとう」と伝えてみてください。不思議な縁が生まれます',
  'くつろぐことは怠けではありません。しっかり休むことが、次の活力につながります 🛋️',
  'あなたが「好き」と思うものを大切にしてください。それがあなたの輝きの源です 💎',
];

/** カテゴリとカラーのマッピング（グリーン系・彩度を抑えた柔らかいトーン） */
const CATEGORY_COLORS = {
  '御魂磨き':     { color: '#9e8a7a', bg: 'rgba(158,138,122,0.1)' },
  'セロトニン':   { color: '#c4a97d', bg: 'rgba(196,169,125,0.1)' },
  '健康':         { color: '#7dab8a', bg: 'rgba(125,171,138,0.1)' },
  '自律神経':     { color: '#7d9ab5', bg: 'rgba(125,154,181,0.1)' },
  '人生':         { color: '#9a8aab', bg: 'rgba(154,138,171,0.1)' },
  '心':           { color: '#ab8a9a', bg: 'rgba(171,138,154,0.1)' },
  '生活':         { color: '#7aab9e', bg: 'rgba(122,171,158,0.1)' },
  'マインド':     { color: '#b5a07d', bg: 'rgba(181,160,125,0.1)' },
  'マイアクション': { color: '#8a9a8e', bg: 'rgba(138,154,142,0.1)' },
};

/** デフォルトのアクション一覧 */
const DEFAULT_ACTIONS = [
  // ログイン達成（最初の1件・特別扱い）
  { id: 'login', label: '今日もアプリを開いてえらい！', category: '心', isLogin: true, isDefault: true, enabled: true },
  // 御魂磨き
  { id: 'd01', label: '心と言葉と行動を一致させる', category: '御魂磨き', isDefault: true, enabled: true },
  { id: 'd02', label: 'さわやかな心でいる',          category: '御魂磨き', isDefault: true, enabled: true },
  // セロトニン
  { id: 'd03', label: '朝カーテンを開ける',    category: 'セロトニン', isDefault: true, enabled: true },
  { id: 'd04', label: '朝日を浴びる',          category: 'セロトニン', isDefault: true, enabled: true },
  // 健康
  { id: 'd05', label: '背筋を伸ばす',          category: '健康', isDefault: true, enabled: true },
  { id: 'd06', label: '笑顔（口角を上げる）',  category: '健康', isDefault: true, enabled: true },
  // 自律神経
  { id: 'd07', label: '深呼吸をする',           category: '自律神経', isDefault: true, enabled: true },
  { id: 'd08', label: 'くつろぐ（リラックス）', category: '自律神経', isDefault: true, enabled: true },
  // 人生
  { id: 'd09', label: '自分のために何かをする', category: '人生', isDefault: true, enabled: true },
  { id: 'd10', label: '「好き」を大事にする',  category: '人生', isDefault: true, enabled: true },
  // 心
  { id: 'd11', label: 'ありがとうと言う（思う）', category: '心', isDefault: true, enabled: true },
  // 生活
  { id: 'd12', label: '換気をする',      category: '生活', isDefault: true, enabled: true },
  { id: 'd13', label: '玄関を整える',    category: '生活', isDefault: true, enabled: true },
  { id: 'd14', label: '水回りの掃除をする', category: '生活', isDefault: true, enabled: true },
  // マインド
  { id: 'd15', label: '「疲れた」→「今日もよく頑張った」と言い換える', category: 'マインド', isDefault: true, enabled: true },
  { id: 'd16', label: '新しい変化を楽しむ',            category: 'マインド', isDefault: true, enabled: true },
  { id: 'd17', label: 'デジタルデトックスの時間を作る', category: 'マインド', isDefault: true, enabled: true },
  { id: 'd18', label: '好きな音楽を聴く',              category: 'マインド', isDefault: true, enabled: true },
  { id: 'd19', label: '手仕事や創作に没頭する',         category: 'マインド', isDefault: true, enabled: true },
];

// ===================================
// LocalStorage 管理
// ===================================

/** 保存データを読み込む */
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('データの読み込みに失敗しました:', e);
  }
  // 初期データ
  return {
    generation: 1,
    startDate: getTodayStr(),
    loginDays: [],
    checkHistory: {},
    flowerColor: null,  // 開花時に確定
    actions: JSON.parse(JSON.stringify(DEFAULT_ACTIONS)), // ディープコピー
    calendarYear: new Date().getFullYear(),
    calendarMonth: new Date().getMonth(),
  };
}

/** 保存データを書き込む */
function saveData(data) {
  // デバッグ（仮想日付）進行中は、カレンダーデータを汚さないように保存をスキップする
  if (debugDayOffset > 0) {
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('データの保存に失敗しました:', e);
  }
}

// ===================================
// 経過日数の計算
// ===================================

/** startDate から今日までの経過日数を返す（1始まり） */
function calcDayCount(startDate) {
  const start = new Date(startDate);
  const today = new Date(getTodayStr());
  const diff = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  return Math.min(diff + 1, 100); // 最大100日
}

// ===================================
// アプリ状態
// ===================================
let appData = null;
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();

/** デバッグ用：仮想日付の表示 */
function getDebugDateDisplay() {
  const d = new Date();
  d.setDate(d.getDate() + debugDayOffset);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// ===================================
// 初期化
// ===================================
document.addEventListener('DOMContentLoaded', () => {
  appData = loadData();

  // カレンダー表示月を復元
  calYear = appData.calendarYear || new Date().getFullYear();
  calMonth = appData.calendarMonth || new Date().getMonth();

  // ログイン処理（今日初回アクセスなら記録）
  handleDailyLogin();

  // 各UI描画
  renderAll();

  // イベントリスナー設定
  bindEvents();
});

// ===================================
// ログイン処理
// ===================================
function handleDailyLogin() {
  const today = getTodayStr();

  if (!appData.loginDays.includes(today)) {
    // 今日が初アクセス
    appData.loginDays.push(today);

    // ログインアクションを自動チェック
    if (!appData.checkHistory[today]) {
      appData.checkHistory[today] = [];
    }
    if (!appData.checkHistory[today].includes('login')) {
      appData.checkHistory[today].push('login');
    }

    saveData(appData);

    // 入場エフェクト（少し遅延させて画面が描画されてから）
    setTimeout(() => launchWelcomeEffect(), 600);

    // 100日目に達した場合は開花演出
    const day = calcDayCount(appData.startDate);
    if (day >= 100 && !appData.flowerColor) {
      appData.flowerColor = FlowerModule.pickRandomFlowerColor();
      saveData(appData);
      setTimeout(() => showBloomModal(), 1800);
    }
  }
}

// ===================================
// 全体描画
// ===================================
function renderAll() {
  const day = calcDayCount(appData.startDate);

  renderGenerationBadge(day);
  renderFlower(day);
  renderProgressBar(day);
  renderDailyMessage();
  renderActionList();
  renderCalendar();
}

/** 世代バッジの更新 */
function renderGenerationBadge(day) {
  const badge = document.getElementById('generation-badge');
  if (badge) {
    const debugLabel = debugDayOffset > 0 ? ` (仮想: ${getDebugDateDisplay()})` : '';
    badge.textContent = `第${appData.generation}世代 ${day}/100日目${debugLabel}`;
  }
}

/** お花の描画 */
function renderFlower(day) {
  const svg = document.getElementById('flower-svg');
  if (svg) {
    FlowerModule.drawFlower(svg, day, appData.flowerColor);
  }
}

/** 進捗バーの更新 */
function renderProgressBar(day) {
  const bar = document.getElementById('progress-bar');
  const text = document.getElementById('progress-text');
  if (bar) {
    const pct = Math.max(1, (day / 100) * 100);
    bar.style.width = `${pct}%`;
  }
  if (text) {
    const stage = FlowerModule.getStage(day);
    text.textContent = `${day}日目 / 100日目 — ${stage.label}`;
  }
}

/** 今日の開運メッセージ（日付ベースで固定） */
function renderDailyMessage() {
  const el = document.getElementById('daily-message-text');
  if (!el) return;
  const today = getTodayStr();
  // 日付から一貫したインデックスを決定
  const seed = today.split('-').reduce((a, b) => a + parseInt(b), 0);
  const idx = seed % DAILY_MESSAGES.length;
  el.textContent = DAILY_MESSAGES[idx];
}

// ===================================
// チェックリスト描画
// ===================================
function renderActionList() {
  const list = document.getElementById('action-list');
  if (!list) return;

  const today = getTodayStr();
  const todayChecks = appData.checkHistory[today] || [];

  list.innerHTML = '';

  // 表示するアクションのみフィルタ
  const visible = appData.actions.filter(a => a.enabled !== false);

  visible.forEach(action => {
    const isChecked = todayChecks.includes(action.id);
    const li = document.createElement('li');
    li.className = `action-item${isChecked ? ' checked' : ''}${action.isLogin ? ' is-login' : ''}`;
    li.dataset.id = action.id;

    const catColor = CATEGORY_COLORS[action.category] || CATEGORY_COLORS['マイアクション'];

    li.innerHTML = `
      <span class="category-dot" style="background:${catColor.color}" title="${action.category}"></span>
      <button class="action-check-btn${isChecked ? ' checked-btn' : ''}"
              aria-label="${action.label}を${isChecked ? '解除' : 'チェック'}"
              data-id="${action.id}">
        ${isChecked ? '✓' : ''}
      </button>
      <span class="action-label">${action.label}</span>
      <span class="action-category-tag" style="color:${catColor.color}">${action.category}</span>
    `;

    list.appendChild(li);
  });
}

/** アクションのチェック切り替え */
function toggleActionCheck(actionId) {
  const today = getTodayStr();

  if (!appData.checkHistory[today]) {
    appData.checkHistory[today] = [];
  }

  const checks = appData.checkHistory[today];
  const idx = checks.indexOf(actionId);

  if (idx === -1) {
    // チェックを追加
    checks.push(actionId);
    launchCheckEffect();
  } else {
    // ログインアクションは外せない
    if (actionId === 'login') return;
    checks.splice(idx, 1);
  }

  saveData(appData);
  renderActionList();
  renderCalendar(); // カレンダーのスタンプも更新
}

// ===================================
// カレンダー描画
// ===================================
function renderCalendar() {
  const grid = document.getElementById('calendar-grid');
  const title = document.getElementById('calendar-title');
  if (!grid || !title) return;

  title.textContent = `${calYear}年${calMonth + 1}月`;
  grid.innerHTML = '';

  // 曜日ヘッダー
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const classes  = ['sun', '', '', '', '', '', 'sat'];
  weekdays.forEach((w, i) => {
    const d = document.createElement('div');
    d.className = `cal-weekday ${classes[i]}`;
    d.textContent = w;
    d.setAttribute('aria-hidden', 'true');
    grid.appendChild(d);
  });

  // 月の初日の曜日と日数
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = getTodayStr();

  // 空白セル
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    empty.setAttribute('aria-hidden', 'true');
    grid.appendChild(empty);
  }

  // 日付セル
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dow = (firstDay + d - 1) % 7;
    const isToday = dateStr === today;
    const isLogged = appData.loginDays.includes(dateStr);
    const checks = appData.checkHistory[dateStr] || [];

    const cell = document.createElement('div');
    const dowClass = dow === 0 ? 'sun' : dow === 6 ? 'sat' : '';
    cell.className = `cal-day ${dowClass}${isToday ? ' today' : ''}${isLogged ? ' logged' : ''}`;
    cell.setAttribute('role', 'gridcell');
    cell.setAttribute('aria-label', `${calYear}年${calMonth + 1}月${d}日`);

    // 日付の数字
    const numSpan = document.createElement('span');
    numSpan.className = 'day-num';
    numSpan.textContent = d;
    cell.appendChild(numSpan);

    // スタンプエリア
    if (isLogged || checks.length > 0) {
      const stamps = document.createElement('div');
      stamps.className = 'cal-stamps';
      stamps.setAttribute('aria-hidden', 'true');

      // ログインスタンプ（双葉）
      if (isLogged) {
        const s = document.createElement('span');
        s.className = 'cal-stamp';
        s.textContent = '🌱';
        stamps.appendChild(s);
      }

      // チェックアクションのスタンプ
      const nonLoginChecks = checks.filter(id => id !== 'login');
      const maxStamps = 4; // 最大表示スタンプ数
      const stampEmojis = ['💖', '✨', '🌸', '⭐'];

      nonLoginChecks.slice(0, maxStamps).forEach((_, i) => {
        const s = document.createElement('span');
        s.className = 'cal-stamp';
        s.textContent = stampEmojis[i % stampEmojis.length];
        stamps.appendChild(s);
      });

      // 多すぎる場合は省略表示
      if (nonLoginChecks.length > maxStamps) {
        const more = document.createElement('span');
        more.className = 'cal-stamp';
        more.style.fontSize = '0.5rem';
        more.textContent = `+${nonLoginChecks.length - maxStamps}`;
        stamps.appendChild(more);
      }

      cell.appendChild(stamps);
    }

    grid.appendChild(cell);
  }
}

// ===================================
// パーティクルエフェクト
// ===================================

/** アプリ起動時の歓迎エフェクト */
function launchWelcomeEffect() {
  const emojis = ['✨', '💖', '🌸', '⭐', '🌟', '💕', '🎀', '🌺'];
  const container = document.getElementById('particles-container');
  if (!container) return;

  // 20個のパーティクルを生成
  for (let i = 0; i < 20; i++) {
    setTimeout(() => {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = `${Math.random() * 100}vw`;
      p.style.top = `${Math.random() * 60}vh`;
      p.style.fontSize = `${0.8 + Math.random() * 1.2}rem`;
      p.style.animationDuration = `${1.5 + Math.random() * 2}s`;
      p.style.animationDelay = `${Math.random() * 0.5}s`;
      container.appendChild(p);

      // アニメーション完了後に削除
      p.addEventListener('animationend', () => p.remove());
    }, i * 60);
  }
}

/** チェック時のエフェクト */
function launchCheckEffect() {
  const emojis = ['✨', '💖', '⭐', '🌸'];
  const container = document.getElementById('particles-container');
  if (!container) return;

  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = `${30 + Math.random() * 40}vw`;
      p.style.top = `${20 + Math.random() * 40}vh`;
      p.style.fontSize = `${0.7 + Math.random() * 0.8}rem`;
      p.style.animationDuration = `${1.2 + Math.random() * 1}s`;
      container.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }, i * 40);
  }
}

/** 開花時のフラワーシャワー */
function launchBloomEffect() {
  const emojis = ['🌸', '🌺', '💮', '🌹', '💐', '✨', '🌟', '💖', '🎊', '🎉'];
  const container = document.getElementById('particles-container');
  if (!container) return;

  for (let i = 0; i < 40; i++) {
    setTimeout(() => {
      const p = document.createElement('span');
      p.className = 'particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      p.style.left = `${Math.random() * 100}vw`;
      p.style.top = `${Math.random() * 80}vh`;
      p.style.fontSize = `${1 + Math.random() * 1.5}rem`;
      p.style.animationDuration = `${2 + Math.random() * 2}s`;
      p.style.animationDelay = `${Math.random() * 1}s`;
      container.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }, i * 50);
  }
}

// ===================================
// モーダル制御
// ===================================

/** 設定モーダルを開く */
function openSettingsModal() {
  const modal = document.getElementById('settings-modal');
  if (!modal) return;
  modal.hidden = false;
  renderSettingsActionList();
  renderStats();
  // フォーカス移動（アクセシビリティ）
  modal.querySelector('.modal-close-btn')?.focus();
}

/** 設定モーダルを閉じる */
function closeSettingsModal() {
  const modal = document.getElementById('settings-modal');
  if (modal) modal.hidden = true;
}

/** 設定内のアクション管理リスト描画 */
function renderSettingsActionList() {
  const list = document.getElementById('settings-action-list');
  if (!list) return;
  list.innerHTML = '';

  appData.actions.forEach(action => {
    if (action.isLogin) return; // ログインアクションは非表示にできない

    const li = document.createElement('li');
    li.className = 'settings-action-item';
    const catColor = CATEGORY_COLORS[action.category] || CATEGORY_COLORS['マイアクション'];

    li.innerHTML = `
      <label>
        <input type="checkbox" ${action.enabled !== false ? 'checked' : ''}
               data-action-id="${action.id}" />
        <span class="category-dot" style="background:${catColor.color};display:inline-block;width:8px;height:8px;border-radius:50%;flex-shrink:0"></span>
        ${action.label}
        <span style="font-size:0.65rem;color:${catColor.color};margin-left:4px">[${action.category}]</span>
      </label>
    `;

    li.querySelector('input').addEventListener('change', (e) => {
      const target = appData.actions.find(a => a.id === action.id);
      if (target) {
        target.enabled = e.target.checked;
        saveData(appData);
        renderActionList();
      }
    });

    list.appendChild(li);
  });
}

/** 統計情報を描画 */
function renderStats() {
  const grid = document.getElementById('stats-grid');
  if (!grid) return;

  const totalLogins = appData.loginDays.length;
  const day = calcDayCount(appData.startDate);
  const totalChecks = Object.values(appData.checkHistory)
    .reduce((sum, arr) => sum + arr.filter(id => id !== 'login').length, 0);
  const gen = appData.generation;

  grid.innerHTML = `
    <div class="stat-card">
      <div class="stat-value">${totalLogins}</div>
      <div class="stat-label">累計ログイン日数</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${day}</div>
      <div class="stat-label">現在${gen}世代目 / 日数</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${totalChecks}</div>
      <div class="stat-label">累計チェック数</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${gen}</div>
      <div class="stat-label">育てた世代数</div>
    </div>
  `;
}

/** アクション追加モーダルを開く */
function openAddActionModal() {
  const modal = document.getElementById('add-action-modal');
  if (!modal) return;
  modal.hidden = false;
  document.getElementById('new-action-text')?.focus();
}

/** アクション追加モーダルを閉じる */
function closeAddActionModal() {
  const modal = document.getElementById('add-action-modal');
  if (modal) {
    modal.hidden = true;
    const input = document.getElementById('new-action-text');
    if (input) input.value = '';
  }
}

/** 新しいアクションを保存する */
function saveNewAction() {
  const text = document.getElementById('new-action-text')?.value.trim();
  const category = document.getElementById('new-action-category')?.value || 'マイアクション';

  if (!text) {
    document.getElementById('new-action-text')?.focus();
    return;
  }

  const newAction = {
    id: `custom_${Date.now()}`,
    label: text,
    category,
    isDefault: false,
    enabled: true,
  };

  appData.actions.push(newAction);
  saveData(appData);
  renderActionList();
  closeAddActionModal();

  // 追加エフェクト
  launchCheckEffect();
}

/** 開花モーダルを表示する */
function showBloomModal() {
  const modal = document.getElementById('bloom-modal');
  if (!modal) return;

  const color = appData.flowerColor;
  if (color) {
    const subtitle = document.getElementById('bloom-subtitle');
    if (subtitle) {
      const rareTag = color.probability <= 1 ? ' 🌈【超ウルトラレア】' :
                      color.probability <= 4 ? ' 💛【スーパーレア】'  :
                      color.probability <= 12 ? ' 💜【レア】'          : '';
      subtitle.textContent = `${color.name}の幸せコスモスが咲きました！${rareTag}`;
    }
    const emoji = document.getElementById('bloom-emoji');
    if (emoji) {
      const emojiMap = {
        'さくらピンク':        '🌸',
        'アプリコットオレンジ': '🧡',
        'ピュアホワイト':       '🤍',
        'オーキッドパープル':   '💜',
        'ルビーレッド':         '❤️',
        'ハッピーゴールド':     '💛',
        'レインボー':           '🌈',
      };
      emoji.textContent = emojiMap[color.name] || '🌸';
    }
  }

  modal.hidden = false;
  launchBloomEffect();
}

/** 次の世代へ移行する */
function nextGeneration() {
  appData.generation += 1;
  appData.startDate = getTodayStr();
  appData.flowerColor = null;
  // ログイン・チェック履歴はそのまま引き継ぎ（累計記録を保持）

  saveData(appData);

  const modal = document.getElementById('bloom-modal');
  if (modal) modal.hidden = true;

  renderAll();
}

/** リセット確認 */
function confirmReset() {
  if (!confirm('本当にリセットしますか？\n育てたお花の記録がすべて消えてしまいます。')) return;

  appData = {
    generation: 1,
    startDate: getTodayStr(),
    loginDays: [getTodayStr()],
    checkHistory: { [getTodayStr()]: ['login'] },
    flowerColor: null,
    actions: JSON.parse(JSON.stringify(DEFAULT_ACTIONS)),
    calendarYear: new Date().getFullYear(),
    calendarMonth: new Date().getMonth(),
  };
  calYear = new Date().getFullYear();
  calMonth = new Date().getMonth();

  saveData(appData);
  closeSettingsModal();
  renderAll();
}

// ===================================
// イベントリスナー設定
// ===================================
function bindEvents() {
  // 設定ボタン
  document.getElementById('settings-btn')?.addEventListener('click', openSettingsModal);
  document.getElementById('settings-close-btn')?.addEventListener('click', closeSettingsModal);

  // テスト用：日付送りボタン
  document.getElementById('debug-day-btn')?.addEventListener('click', () => {
    // 仮想日付を1日進める
    debugDayOffset++;

    // 進めた仮想日付でカレンダー表示月も自動追従
    const virtualDate = new Date();
    virtualDate.setDate(virtualDate.getDate() + debugDayOffset);
    calYear = virtualDate.getFullYear();
    calMonth = virtualDate.getMonth();
    appData.calendarYear = calYear;
    appData.calendarMonth = calMonth;

    // 新しい仮想「今日」のログイン処理（実際と同じ動作をシミュレート）
    handleDailyLogin();

    renderAll();

    // 成長のエフェクト
    launchCheckEffect();
  });

  // アクション追加ボタン
  document.getElementById('add-action-btn')?.addEventListener('click', openAddActionModal);
  document.getElementById('add-action-close-btn')?.addEventListener('click', closeAddActionModal);
  document.getElementById('save-action-btn')?.addEventListener('click', saveNewAction);

  // Enterキーでアクション追加
  document.getElementById('new-action-text')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveNewAction();
  });

  // リセットボタン
  document.getElementById('reset-btn')?.addEventListener('click', confirmReset);

  // 次の世代へボタン
  document.getElementById('bloom-next-btn')?.addEventListener('click', nextGeneration);

  // カレンダーナビ
  document.getElementById('prev-month-btn')?.addEventListener('click', () => {
    calMonth--;
    if (calMonth < 0) { calMonth = 11; calYear--; }
    appData.calendarYear  = calYear;
    appData.calendarMonth = calMonth;
    saveData(appData);
    renderCalendar();
  });

  document.getElementById('next-month-btn')?.addEventListener('click', () => {
    calMonth++;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    appData.calendarYear  = calYear;
    appData.calendarMonth = calMonth;
    saveData(appData);
    renderCalendar();
  });

  // チェックリストのチェックボタン（イベント委譲）
  document.getElementById('action-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.action-check-btn');
    if (!btn) return;
    const id = btn.dataset.id;
    if (id) {
      // バウンスアニメーション
      btn.classList.add('check-animate');
      btn.addEventListener('animationend', () => btn.classList.remove('check-animate'), { once: true });
      toggleActionCheck(id);
    }
  });

  // モーダルオーバーレイのクリックで閉じる
  document.getElementById('settings-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSettingsModal();
  });
  document.getElementById('add-action-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAddActionModal();
  });

  // Escキーでモーダルを閉じる
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSettingsModal();
      closeAddActionModal();
    }
  });
}
