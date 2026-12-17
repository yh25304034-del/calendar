/* =========================================================================
   コヨミン モックアップ Claude-2（閲覧専用）
   - ダミーデータは sql/02_dummy_data.sql（山田 太郎 / user_id = 1）に準拠
   - 「今日」は 2026-12-15（火）10:30 JST に固定
   - 予定の作成・編集・削除の UI はありません
   ========================================================================= */
'use strict';

(() => {
  /* ------------------------------------------------------------ 基準日時 */
  const NOW = new Date(2026, 11, 15, 10, 30);
  const TODAY = startOfDay(NOW);
  const WEATHER_DAYS = 14; // users.weather_days（今日から14日分）

  /* ------------------------------------------------------------ カレンダー（calendar_members.display_color / is_visible） */
  const CALENDARS = [
    { id: 1,  name: 'マイカレンダー',             type: 'PERSONAL', color: '#4A90D9', visible: true,  role: 'OWNER' },
    { id: 8,  name: 'ゼミ（情報システム研究室）', type: 'SHARED',   color: '#27AE60', visible: true,  role: 'OWNER' },
    { id: 9,  name: 'フットサルサークル',         type: 'SHARED',   color: '#16A085', visible: true,  role: 'EDITOR' },
    { id: 12, name: '情報学部 学年暦',            type: 'PUBLIC',   color: '#7F8C8D', visible: true,  role: 'VIEWER（購読）' },
    { id: 13, name: '新宿エリア イベント情報',    type: 'PUBLIC',   color: '#D35400', visible: false, role: 'VIEWER（購読）' },
  ];
  const TYPE_LABEL = { PERSONAL: '個人', SHARED: '共有', PUBLIC: '公開' };

  /* ------------------------------------------------------------ 予定（events、日時は JST） */
  // imp: 1=低 2=中 3=高 / repeat: NONE・DAILY・WEEKLY・MONTHLY / until: repeat_until（その日を含む）
  const EVENTS = [
    // カレンダー1：マイカレンダー
    { id: 101, cal: 1, title: 'バイト', start: '2026-11-03 17:00', end: '2026-11-03 22:00', color: '#E67E22', imp: 2, addr: '東京都新宿区西新宿1丁目', memo: 'カフェ（新宿西口店）のシフト', repeat: 'WEEKLY', remind: 60 },
    { id: 102, cal: 1, title: 'バイト', start: '2026-11-07 10:00', end: '2026-11-07 15:00', color: '#E67E22', imp: 2, addr: '東京都新宿区西新宿1丁目', repeat: 'WEEKLY', remind: 60 },
    { id: 103, cal: 1, title: 'ランニング', start: '2026-12-01 06:30', end: '2026-12-01 07:00', color: '#95A5A6', imp: 1, repeat: 'DAILY', until: '2026-12-31' },
    { id: 104, cal: 1, title: '家賃の支払い', start: '2026-10-27 00:00', end: '2026-10-27 23:59', allDay: true, imp: 3, memo: '口座から振り込む', repeat: 'MONTHLY' },
    { id: 105, cal: 1, title: '家計簿の月末締め', start: '2026-10-31 21:00', end: '2026-10-31 21:30', imp: 1, repeat: 'MONTHLY' },
    { id: 106, cal: 1, title: '健康診断', start: '2026-11-20 09:00', end: '2026-11-20 10:00', imp: 2, addr: '東京都新宿区高田馬場1丁目', memo: '朝食を抜いて行く', remind: 1440 },
    { id: 108, cal: 1, title: 'ゼミ発表準備', start: '2026-12-15 13:00', end: '2026-12-15 15:00', imp: 3, memo: 'スライドを最終確認する', remind: 15 },
    { id: 109, cal: 1, title: '就活セミナー', start: '2026-12-17 10:00', end: '2026-12-17 12:00', color: '#2C3E50', imp: 3, addr: '東京都千代田区丸の内1丁目', memo: 'スーツで参加', remind: 30 },
    { id: 110, cal: 1, title: '歯医者', start: '2026-12-18 16:00', end: '2026-12-18 16:30', imp: 2, addr: '東京都新宿区高田馬場2丁目', remind: 1440 },
    { id: 111, cal: 1, title: 'ライブ', start: '2026-12-20 18:00', end: '2026-12-20 21:00', color: '#8E44AD', imp: 2, addr: 'Zepp DiverCity（東京都江東区青海1-1-10）', memo: '電子チケット', remind: 60 },
    { id: 112, cal: 1, title: '期末レポート提出（データベース論）', start: '2026-12-22 00:00', end: '2026-12-22 23:59', allDay: true, color: '#C0392B', imp: 3, memo: 'ER図と正規化の説明を入れる', remind: 1440 },
    { id: 113, cal: 1, title: 'クリスマス会', start: '2026-12-24 18:00', end: '2026-12-24 21:00', color: '#C0392B', imp: 2, addr: '東京都渋谷区道玄坂2丁目', memo: 'プレゼント交換（1,000円まで）', remind: 60 },
    { id: 114, cal: 1, title: '大掃除', start: '2026-12-28 00:00', end: '2026-12-28 23:59', allDay: true, imp: 1 },
    { id: 115, cal: 1, title: '帰省', start: '2026-12-29 00:00', end: '2027-01-03 23:59', allDay: true, imp: 2, addr: '静岡県静岡市葵区' },
    { id: 116, cal: 1, title: '初詣', start: '2027-01-01 10:00', end: '2027-01-01 12:00', imp: 1, addr: '静岡県静岡市葵区宮ケ崎町' },
    // カレンダー8：ゼミ
    { id: 801, cal: 8, title: 'ゼミ', start: '2026-10-01 14:40', end: '2026-10-01 16:20', imp: 2, addr: '東京都千代田区神田駿河台1丁目', memo: '毎週木曜 4限', repeat: 'WEEKLY', until: '2027-01-28' },
    { id: 802, cal: 8, title: '中間発表', start: '2026-12-17 14:40', end: '2026-12-17 16:20', color: '#E74C3C', imp: 3, addr: '東京都千代田区神田駿河台1丁目', memo: '1人15分＋質疑5分', remind: 60 },
    { id: 803, cal: 8, title: 'ゼミ忘年会', start: '2026-12-22 19:00', end: '2026-12-22 21:00', imp: 1, addr: '東京都千代田区神田須田町1丁目', memo: '会費 4,000円', remind: 60 },
    { id: 804, cal: 8, title: '卒論提出締切', start: '2027-01-15 00:00', end: '2027-01-15 23:59', allDay: true, color: '#E74C3C', imp: 3, memo: 'PDFとWordの両方を提出', remind: 1440 },
    // カレンダー9：フットサルサークル
    { id: 901, cal: 9, title: '練習', start: '2026-11-01 10:00', end: '2026-11-01 12:00', imp: 1, addr: '埼玉県さいたま市大宮区高鼻町4丁目', memo: '雨天中止', repeat: 'WEEKLY' },
    { id: 902, cal: 9, title: '練習試合 vs 他大学', start: '2026-12-20 13:00', end: '2026-12-20 16:00', color: '#E74C3C', imp: 3, addr: '埼玉県さいたま市大宮区高鼻町4丁目', memo: '12:30集合', remind: 60 },
    { id: 903, cal: 9, title: 'サークル忘年会', start: '2026-12-26 18:30', end: '2026-12-26 21:00', imp: 2, addr: '埼玉県さいたま市大宮区宮町1丁目', remind: 60 },
    // カレンダー12：情報学部 学年暦（PUBLIC）
    { id: 1201, cal: 12, title: '冬季休業', start: '2026-12-26 00:00', end: '2027-01-06 23:59', allDay: true, imp: 1 },
    { id: 1202, cal: 12, title: '授業再開', start: '2027-01-07 00:00', end: '2027-01-07 23:59', allDay: true, imp: 2 },
    { id: 1203, cal: 12, title: '後期定期試験', start: '2027-01-25 00:00', end: '2027-02-05 23:59', allDay: true, color: '#C0392B', imp: 3 },
    { id: 1204, cal: 12, title: '卒業論文発表会', start: '2027-02-15 09:00', end: '2027-02-15 17:00', imp: 2, addr: '東京都千代田区神田駿河台1丁目', memo: '一般公開あり' },
    // カレンダー13：新宿エリア イベント情報（PUBLIC・初期は非表示）
    { id: 1301, cal: 13, title: 'イルミネーション', start: '2026-11-20 00:00', end: '2026-12-25 23:59', allDay: true, imp: 1, addr: '東京都新宿区西新宿2丁目', memo: '17:00〜23:00 点灯' },
    { id: 1302, cal: 13, title: 'クリスマスマーケット', start: '2026-12-19 11:00', end: '2026-12-19 20:00', color: '#C0392B', imp: 2, addr: '東京都新宿区新宿3丁目' },
    { id: 1303, cal: 13, title: 'カウントダウンイベント', start: '2026-12-31 22:00', end: '2027-01-01 01:00', imp: 2, addr: '東京都新宿区歌舞伎町1丁目' },
    { id: 1304, cal: 13, title: '朝市', start: '2026-11-08 08:00', end: '2026-11-08 11:00', imp: 1, addr: '東京都新宿区新宿6丁目', memo: '毎月8日', repeat: 'MONTHLY', until: '2027-03-31' },
  ];

  /* ------------------------------------------------------------ 祝日（holidays） */
  const HOLIDAYS = {
    '2026-01-01': '元日', '2026-01-12': '成人の日', '2026-02-11': '建国記念の日', '2026-02-23': '天皇誕生日',
    '2026-03-20': '春分の日', '2026-04-29': '昭和の日', '2026-05-03': '憲法記念日', '2026-05-04': 'みどりの日',
    '2026-05-05': 'こどもの日', '2026-05-06': '休日', '2026-07-20': '海の日', '2026-08-11': '山の日',
    '2026-09-21': '敬老の日', '2026-09-22': '休日', '2026-09-23': '秋分の日', '2026-10-12': 'スポーツの日',
    '2026-11-03': '文化の日', '2026-11-23': '勤労感謝の日',
    '2027-01-01': '元日', '2027-01-11': '成人の日', '2027-02-11': '建国記念の日', '2027-02-23': '天皇誕生日',
    '2027-03-21': '春分の日', '2027-03-22': '休日', '2027-04-29': '昭和の日', '2027-05-03': '憲法記念日',
    '2027-05-04': 'みどりの日', '2027-05-05': 'こどもの日',
  };

  /* ------------------------------------------------------------ 天気（weather_caches・WMO コード） */
  // 地点は設計書 7.5 に従い「その日の予定の場所 → 個人カレンダーのデフォルト位置（新宿区）」で決めた想定
  const WEATHER = {
    '2026-12-15': { code: 0,  max: 13.2, min: 3.8, prob: 0,  place: '東京都新宿区' },
    '2026-12-16': { code: 2,  max: 12.5, min: 4.5, prob: 10, place: '東京都新宿区' },
    '2026-12-17': { code: 3,  max: 11.0, min: 6.1, prob: 30, place: '東京都千代田区' },
    '2026-12-18': { code: 61, max: 9.4,  min: 6.2, prob: 70, place: '東京都新宿区' },
    '2026-12-19': { code: 1,  max: 11.6, min: 3.1, prob: 10, place: '東京都新宿区' },
    '2026-12-20': { code: 0,  max: 12.3, min: 1.4, prob: 0,  place: '埼玉県さいたま市大宮区' },
    '2026-12-21': { code: 2,  max: 11.0, min: 3.5, prob: 20, place: '東京都新宿区' },
    '2026-12-22': { code: 1,  max: 10.4, min: 2.9, prob: 10, place: '東京都新宿区' },
    '2026-12-23': { code: 2,  max: 9.8,  min: 2.6, prob: 20, place: '東京都新宿区' },
    '2026-12-24': { code: 3,  max: 8.9,  min: 3.9, prob: 40, place: '東京都渋谷区' },
    '2026-12-25': { code: 0,  max: 10.2, min: 1.8, prob: 0,  place: '東京都新宿区' },
    '2026-12-26': { code: 1,  max: 9.5,  min: 2.2, prob: 10, place: '東京都新宿区' },
    '2026-12-27': { code: 61, max: 7.6,  min: 4.1, prob: 80, place: '埼玉県さいたま市大宮区' },
    '2026-12-28': { code: 1,  max: 9.9,  min: 2.4, prob: 10, place: '東京都新宿区' },
  };
  const WX_LABEL = { 0: '快晴', 1: '晴れ', 2: '晴れ時々くもり', 3: 'くもり', 61: '雨' };

  /* ------------------------------------------------------------ 通知（notifications・user_id = 1） */
  const NOTIFICATIONS = [
    { id: 2,  type: 'IMPORTANT',     msg: '【重要】今日の予定：13:00〜 ゼミ発表準備', read: false, at: '2026-12-15 07:00' },
    { id: 9,  type: 'EVENT_CHANGED', msg: '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました', read: true, at: '2026-12-12 09:00' },
    { id: 6,  type: 'EVENT_CHANGED', msg: '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました', read: false, at: '2026-12-10 20:00' },
    { id: 4,  type: 'REMINDER',      msg: 'リマインダー：12/8 17:00〜 バイト', read: true, at: '2026-12-08 16:00' },
    { id: 1,  type: 'IMPORTANT',     msg: '【重要】今日の予定：家賃の支払い', read: true, at: '2026-11-27 07:00' },
    { id: 13, type: 'INVITATION',    msg: '鈴木 一郎さんから「フットサルサークル」に招待されました', read: true, at: '2026-11-01 12:00' },
  ];
  const NOTIF_META = {
    IMPORTANT: { ico: '⭐', label: '重要な予定' },
    REMINDER: { ico: '⏰', label: 'リマインダー' },
    EVENT_CHANGED: { ico: '✏️', label: '予定の変更' },
    INVITATION: { ico: '💌', label: '招待' },
  };

  /* ------------------------------------------------------------ 状態 */
  const state = {
    view: 'month',
    cursor: new Date(TODAY),
    imp: { 3: true, 2: true, 1: true },
  };
  const calById = Object.fromEntries(CALENDARS.map(c => [c.id, c]));
  const DOW = ['日', '月', '火', '水', '木', '金', '土'];
  const DAY_MS = 86400000;
  let occIndex = new Map(); // key → occurrence（クリック用）

  /* ------------------------------------------------------------ 日付ユーティリティ */
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes()); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function hm(d) { return `${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  function parse(s) {
    const [date, time = '00:00'] = s.split(' ');
    const [y, m, d] = date.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    return new Date(y, m - 1, d, h, mi);
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function dayDiff(a, b) { return Math.round((startOfDay(b) - startOfDay(a)) / DAY_MS); }
  function jpDate(d, withYear) { return `${withYear ? d.getFullYear() + '年' : ''}${d.getMonth() + 1}月${d.getDate()}日(${DOW[d.getDay()]})`; }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /* ------------------------------------------------------------ 色ユーティリティ（パステル化） */
  function hexToRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mix(hex, target, t) {
    const [r, g, b] = hexToRgb(hex), [R, G, B] = hexToRgb(target);
    return `rgb(${Math.round(r + (R - r) * t)}, ${Math.round(g + (G - g) * t)}, ${Math.round(b + (B - b) * t)})`;
  }
  function colorVars(hex) {
    const [r, g, b] = hexToRgb(hex);
    return `--c:${hex};--soft:${mix(hex, '#FFFFFF', 0.84)};--ink-c:${mix(hex, '#2A2340', 0.45)};--shadow-c:rgba(${r},${g},${b},.55)`;
  }
  const evColor = o => o.ev.color || o.cal.color;

  /* ------------------------------------------------------------ 繰り返しの展開（設計書 7.3） */
  function occurrencesBetween(from, to) {
    const out = [];
    for (const ev of EVENTS) {
      const cal = calById[ev.cal];
      if (!cal.visible || !state.imp[ev.imp]) continue;
      const s0 = parse(ev.start), e0 = parse(ev.end);
      const dur = e0 - s0;
      const until = ev.until ? addDays(parse(ev.until), 1) : null; // repeat_until の翌日 0:00（含まない）
      const push = s => {
        const e = new Date(s.getTime() + dur);
        if (s < to && e > from) out.push({ ev, cal, start: s, end: e, key: `${ev.id}@${ymd(s)}` });
      };
      const rule = ev.repeat || 'NONE';
      if (rule === 'NONE') { push(s0); continue; }
      for (let k = 0; k < 3000; k++) {
        let s;
        if (rule === 'DAILY') s = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + k, s0.getHours(), s0.getMinutes());
        else if (rule === 'WEEKLY') s = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + 7 * k, s0.getHours(), s0.getMinutes());
        else {
          s = new Date(s0.getFullYear(), s0.getMonth() + k, s0.getDate(), s0.getHours(), s0.getMinutes());
          if (s.getDate() !== s0.getDate()) continue; // その月にない日はスキップ（未決事項 No.4）
        }
        if (s >= to || (until && s >= until)) break;
        push(s);
      }
    }
    return out;
  }
  // 重要度の高い順 → 開始時刻の順
  const byPriority = (a, b) => (b.ev.imp - a.ev.imp) || (a.start - b.start) || a.ev.title.localeCompare(b.ev.title, 'ja');
  function occsOnDay(occs, day) {
    const ds = startOfDay(day), de = addDays(ds, 1);
    return occs.filter(o => o.start < de && o.end > ds).sort(byPriority);
  }
  function registerOccs(occs) { occIndex = new Map(occs.map(o => [o.key, o])); }

  /* ------------------------------------------------------------ アイコン */
  const ICONS = {
    PERSONAL: '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="8.5" r="3.6" fill="currentColor"/><path d="M4.8 19.5c.8-3.6 3.8-5.6 7.2-5.6s6.4 2 7.2 5.6" fill="currentColor"/></svg>',
    SHARED: '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="9" cy="9" r="3.2" fill="currentColor"/><circle cx="16.5" cy="9.8" r="2.6" fill="currentColor" opacity=".7"/><path d="M2.8 19c.7-3.2 3.2-5 6.2-5s5.5 1.8 6.2 5z" fill="currentColor"/><path d="M14.6 14.4c2.8-.5 5.6.9 6.4 4.6h-4.4" fill="currentColor" opacity=".7"/></svg>',
    PUBLIC: '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.8 12h16.4M12 3.8c2.4 2.4 3.4 5.2 3.4 8.2s-1 5.8-3.4 8.2c-2.4-2.4-3.4-5.2-3.4-8.2s1-5.8 3.4-8.2z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    repeat: '<svg viewBox="0 0 24 24" width="11" height="11" aria-label="繰り返し"><path d="M4 11V9a3 3 0 0 1 3-3h11l-3-3M20 13v2a3 3 0 0 1-3 3H6l3 3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const pips = imp => `<span class="pips p${imp}" aria-label="重要度${['', '低', '中', '高'][imp]}"><i></i><i></i><i></i></span>`;

  function weatherIcon(code) {
    const sun = (cx, cy, r) => `
      <g stroke="#FFB627" stroke-width="2.4" stroke-linecap="round">
        ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
          const rad = a * Math.PI / 180, r1 = r + 3.5, r2 = r + 7;
          return `<line x1="${(cx + Math.cos(rad) * r1).toFixed(1)}" y1="${(cy + Math.sin(rad) * r1).toFixed(1)}" x2="${(cx + Math.cos(rad) * r2).toFixed(1)}" y2="${(cy + Math.sin(rad) * r2).toFixed(1)}"/>`;
        }).join('')}
      </g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFC94D"/>
      <circle cx="${cx - r * .3}" cy="${cy - r * .3}" r="${r * .35}" fill="#FFE08A"/>`;
    const cloud = (dx, dy, fill, s = 1) => `
      <g transform="translate(${dx} ${dy}) scale(${s})">
        <path d="M10 34h26a8 8 0 0 0 0-16 11 11 0 0 0-21-2.5A8.5 8.5 0 0 0 10 34z" fill="${fill}"/>
        <path d="M12 33h24" stroke="rgba(255,255,255,.7)" stroke-width="1.5" stroke-linecap="round"/>
      </g>`;
    let body;
    if (code === 0) body = sun(24, 24, 9);
    else if (code === 1) body = sun(22, 22, 8.5) + cloud(16, 16, '#EAF2FB', .62);
    else if (code === 2) body = sun(17, 17, 7.5) + cloud(5, 8, '#DCE8F5', .95);
    else if (code === 3) body = cloud(8, 2, '#C7D3E2', .8) + cloud(1, 9, '#E1E9F3', 1);
    else body = cloud(1, -2, '#B9C8DB', 1) +
      `<g stroke="#4F95E0" stroke-width="2.6" stroke-linecap="round"><line x1="15" y1="38" x2="13" y2="43"/><line x1="24" y1="38" x2="22" y2="44"/><line x1="33" y1="38" x2="31" y2="43"/></g>`;
    return `<svg viewBox="0 0 48 48" aria-label="${WX_LABEL[code] || ''}" role="img">${body}</svg>`;
  }
  function weatherFor(day) {
    const diff = dayDiff(TODAY, day);
    if (diff < 0 || diff >= WEATHER_DAYS) return null; // 今日から weather_days 日以内のみ
    return WEATHER[ymd(day)] || null;
  }
  const r0 = n => Math.round(n);

  /* ------------------------------------------------------------ 共通 DOM */
  const $ = sel => document.querySelector(sel);
  const main = $('#main');

  /* ------------------------------------------------------------ サイドバー */
  function renderCalendarList() {
    $('#calList').innerHTML = CALENDARS.map(c => `
      <li class="cal-item ${c.visible ? '' : 'is-off'}" style="${colorVars(c.color)}">
        <label>
          <input type="checkbox" class="check" data-cal="${c.id}" ${c.visible ? 'checked' : ''}>
          <span class="check-box" aria-hidden="true">${ICONS.check}</span>
          <span class="cal-type" title="${c.type}">${ICONS[c.type]}</span>
          <span class="cal-text">
            <span class="cal-name">${esc(c.name)}</span>
            <span class="cal-sub">${TYPE_LABEL[c.type]}・${esc(c.role)}</span>
          </span>
        </label>
      </li>`).join('');
  }
  function renderImpList() {
    const items = [[3, '高', 'リボンつき', '#F2577A'], [2, '中', '', '#F5A524'], [1, '低', '', '#7FC8A9']];
    $('#impList').innerHTML = items.map(([v, l, sub, c]) => `
      <li class="imp-item" style="--c:${c}">
        <label>
          <input type="checkbox" class="check" data-imp="${v}" ${state.imp[v] ? 'checked' : ''}>
          <span class="check-box" aria-hidden="true">${ICONS.check}</span>
          <span class="imp-text">${l}${sub ? `<span class="imp-sub">${sub}</span>` : ''}</span>
          ${pips(v)}
        </label>
      </li>`).join('');
    $('#lgRepeat').innerHTML = ICONS.repeat.replace('width="11" height="11"', 'width="14" height="14"');
    $('#lgImp').innerHTML = pips(3) + pips(2) + pips(1);
  }
  function renderTodayCard() {
    const w = WEATHER[ymd(TODAY)];
    const todays = occsOnDay(occurrencesBetween(TODAY, addDays(TODAY, 1)), TODAY);
    const next = todays.filter(o => !o.ev.allDay && o.end > NOW).sort((a, b) => a.start - b.start)[0];
    $('#todayCard').innerHTML = `
      <div class="tc-top">
        <div class="tc-date"><small>きょう</small><span class="num">${TODAY.getMonth() + 1}/${TODAY.getDate()}</span>（${DOW[TODAY.getDay()]}）</div>
        ${w ? `<div class="tc-wx">${weatherIcon(w.code)}<div class="tc-temp"><span style="color:var(--tmax)">${w.max.toFixed(1)}°</span> / <span style="color:var(--tmin)">${w.min.toFixed(1)}°</span></div><div class="tc-place">${WX_LABEL[w.code]}・${esc(w.place.replace('東京都', ''))}</div></div>` : ''}
      </div>
      ${next ? `<button class="tc-next" data-key="${next.key}" style="${colorVars(evColor(next))}">
          <span class="lbl">つぎの予定</span>
          <b><span class="num">${hm(next.start)}</span> ${esc(next.ev.title)}</b>
          <span style="color:var(--ink-c)">${esc(next.cal.name)}</span>
        </button>` : ''}
      <div class="tc-count">表示中の今日の予定：<b class="num">${todays.length}</b> 件</div>`;
  }

  /* ------------------------------------------------------------ ヘッダー */
  function weekStart(d) { const s = startOfDay(d); return addDays(s, -s.getDay()); }
  function renderPeriod() {
    const c = state.cursor;
    let html;
    if (state.view === 'month') {
      html = `<span class="num">${c.getFullYear()}</span>年<span class="num">${c.getMonth() + 1}</span>月`;
    } else {
      const s = weekStart(c), e = addDays(s, 6);
      html = `<span class="num">${s.getFullYear()}</span>年<span class="num">${s.getMonth() + 1}</span>月<span class="num">${s.getDate()}</span>日 〜 ` +
        (s.getMonth() === e.getMonth() ? '' : `<span class="num">${e.getMonth() + 1}</span>月`) + `<span class="num">${e.getDate()}</span>日`;
    }
    $('#periodLabel').innerHTML = html;
    const unit = state.view === 'month' ? '月' : '週';
    $('#btnPrev').title = `前${unit}`; $('#btnPrev').setAttribute('aria-label', `前${unit}`);
    $('#btnNext').title = `翌${unit}`; $('#btnNext').setAttribute('aria-label', `翌${unit}`);
    document.querySelectorAll('.seg-btn').forEach(b => {
      const on = b.dataset.view === state.view;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on);
    });
    $('.seg').dataset.view = state.view;
  }

  /* ------------------------------------------------------------ 予定チップ（月表示） */
  function chipHtml(o, day) {
    const isAll = !!o.ev.allDay;
    const multi = isAll && !sameDay(o.start, o.end);
    const contL = multi && !sameDay(o.start, day);
    const contR = multi && !sameDay(o.end, day);
    const startsToday = sameDay(o.start, day);
    const time = !isAll ? (startsToday ? hm(o.start) : '〜' + hm(o.end)) : '';
    const cls = ['chip', isAll ? 'is-allday' : '', o.ev.imp === 3 ? 'is-high' : '', contL ? 'cont-l' : '', contR ? 'cont-r' : ''].join(' ');
    const label = `${o.ev.title}（${isAll ? '終日' : time}・${o.cal.name}・重要度${['', '低', '中', '高'][o.ev.imp]}${o.ev.repeat && o.ev.repeat !== 'NONE' ? '・繰り返し' : ''}）`;
    return `<li><button class="${cls}" data-key="${o.key}" data-day="${ymd(day)}" style="${colorVars(evColor(o))}" title="${esc(label)}" aria-label="${esc(label)}">
      ${contL ? '<span class="arr">◀</span>' : ''}
      ${time ? `<span class="t">${time}</span>` : ''}
      <span class="ttl">${esc(o.ev.title)}</span>
      ${o.ev.repeat && o.ev.repeat !== 'NONE' ? `<span class="rep">${ICONS.repeat}</span>` : ''}
      ${pips(o.ev.imp)}
      ${contR ? '<span class="arr">▶</span>' : ''}
    </button></li>`;
  }

  /* ------------------------------------------------------------ 月表示（S-04） */
  function renderMonth() {
    const y = state.cursor.getFullYear(), m = state.cursor.getMonth();
    const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
    const gridStart = addDays(first, -first.getDay());
    const gridEnd = addDays(last, 7 - last.getDay());
    const weeks = Math.round(dayDiff(gridStart, gridEnd) / 7);
    const occs = occurrencesBetween(gridStart, gridEnd);
    registerOccs(occs);

    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(gridStart, i);
      const key = ymd(d), hol = HOLIDAYS[key], w = weatherFor(d);
      const list = occsOnDay(occs, d);
      const shown = list.slice(0, 3), rest = list.length - shown.length;
      const cls = ['day-cell',
        d.getMonth() !== m ? 'is-other' : '',
        sameDay(d, TODAY) ? 'is-today' : '',
        d.getDay() === 0 ? 'is-sun' : '', d.getDay() === 6 ? 'is-sat' : '',
        hol ? 'is-holiday' : ''].join(' ');
      cells += `
        <div class="${cls}" data-date="${key}">
          <div class="day-head">
            <button class="day-num" data-open-day="${key}" aria-label="${jpDate(d, true)}の予定一覧">${d.getDate()}</button>
            ${sameDay(d, TODAY) ? '<span class="today-tag">TODAY</span>' : ''}
            ${hol ? `<span class="holiday" title="${esc(hol)}">${esc(hol)}</span>` : ''}
            ${w ? `<span class="wx" title="${WX_LABEL[w.code]} 最高${w.max}° / 最低${w.min}°">${weatherIcon(w.code)}<span class="tmax">${r0(w.max)}°</span><span class="sl">/</span><span class="tmin">${r0(w.min)}°</span></span>` : ''}
          </div>
          <ul class="chips">${shown.map(o => chipHtml(o, d)).join('')}</ul>
          ${rest > 0 ? `<button class="more" data-open-day="${key}">他${rest}件</button>` : ''}
        </div>`;
    }
    main.innerHTML = `
      <section class="month" aria-label="月表示">
        <div class="dow-row">${DOW.map((n, i) => `<div class="dow ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${n}</div>`).join('')}</div>
        <div class="month-grid" style="grid-template-rows:repeat(${weeks}, minmax(118px, 1fr))">${cells}</div>
      </section>`;
    main.querySelector('.month').style.overflow = 'auto';
  }

  /* ------------------------------------------------------------ 週表示（S-05） */
  function renderWeek() {
    const ws = weekStart(state.cursor), we = addDays(ws, 7);
    const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    const occs = occurrencesBetween(ws, we);
    registerOccs(occs);
    const HOUR = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hour-h')) || 48;

    // 日付ヘッダー
    const head = days.map(d => {
      const key = ymd(d), hol = HOLIDAYS[key], w = weatherFor(d);
      const cls = ['wday', sameDay(d, TODAY) ? 'is-today' : '', d.getDay() === 0 ? 'is-sun' : '', d.getDay() === 6 ? 'is-sat' : '', hol ? 'is-holiday' : ''].join(' ');
      return `<button class="${cls}" data-open-day="${key}" aria-label="${jpDate(d, true)}の予定一覧">
        <div class="wd-dow">${DOW[d.getDay()]}</div>
        <div class="wd-num">${d.getDate()}</div>
        <div class="wd-hol">${hol ? esc(hol) : (sameDay(d, TODAY) ? '<span style="color:var(--peach-deep)">きょう</span>' : '')}</div>
        <div class="wd-wx">${w ? `${weatherIcon(w.code)}<span class="tmax">${r0(w.max)}°</span><span class="sl">/</span><span class="tmin">${r0(w.min)}°</span>` : '<span class="wd-nowx">― 予報なし ―</span>'}</div>
      </button>`;
    }).join('');

    // 終日レーン（複数日はまたいで表示）
    const allDay = occs.filter(o => o.ev.allDay).sort((a, b) => (a.start - b.start) || (b.end - b.start) - (a.end - a.start) || (b.ev.imp - a.ev.imp));
    const rows = [];
    const bars = allDay.map(o => {
      const s = Math.max(0, dayDiff(ws, o.start));
      const e = Math.min(6, dayDiff(ws, new Date(o.end.getTime() - 1)));
      let r = rows.findIndex(row => row.every(([a, b]) => e < a || s > b));
      if (r < 0) { r = rows.length; rows.push([]); }
      rows[r].push([s, e]);
      const contL = o.start < ws, contR = o.end > we;
      const cls = ['chip', 'is-allday', o.ev.imp === 3 ? 'is-high' : '', contL ? 'cont-l' : '', contR ? 'cont-r' : ''].join(' ');
      return `<button class="${cls}" data-key="${o.key}" data-day="${ymd(addDays(ws, s))}" style="grid-column:${s + 1} / ${e + 2};grid-row:${r + 1};${colorVars(evColor(o))}" title="${esc(o.ev.title + '（終日・' + o.cal.name + '）')}">
        ${contL ? '<span class="arr">◀</span>' : ''}<span class="ttl">${esc(o.ev.title)}</span>${o.ev.repeat && o.ev.repeat !== 'NONE' ? `<span class="rep">${ICONS.repeat}</span>` : ''}${pips(o.ev.imp)}${contR ? '<span class="arr">▶</span>' : ''}
      </button>`;
    }).join('');

    // 時間軸の予定
    const cols = days.map(d => {
      const ds = startOfDay(d), de = addDays(ds, 1);
      const segs = occs.filter(o => !o.ev.allDay && o.start < de && o.end > ds).map(o => ({
        o, s: Math.max(o.start, ds), e: Math.min(o.end, de),
      }));
      layoutColumns(segs);
      const evs = segs.map(({ o, s, e, col, cols }) => {
        const top = (s - ds) / 3600000 * HOUR;
        const h = Math.max(22, (e - s) / 3600000 * HOUR - 2);
        const short = h < 40;
        const w = 100 / cols;
        return `<button class="ev ${short ? 'is-short' : ''} ${o.ev.imp === 3 ? 'is-high' : ''}" data-key="${o.key}" data-day="${ymd(d)}"
            style="top:${top + 1}px;height:${h}px;left:calc(${col * w}% + 3px);width:calc(${w}% - 6px);${colorVars(evColor(o))}"
            title="${esc(`${o.ev.title}（${hm(o.start)}〜${hm(o.end)}・${o.cal.name}）`)}">
          ${short
            ? `<div class="ev-top"><span class="ev-time">${hm(o.start)}</span><span class="ev-ttl">${esc(o.ev.title)}</span>${o.ev.repeat && o.ev.repeat !== 'NONE' ? ICONS.repeat : ''}${pips(o.ev.imp)}</div>`
            : `<div class="ev-top"><span class="ev-ttl">${esc(o.ev.title)}</span>${o.ev.repeat && o.ev.repeat !== 'NONE' ? ICONS.repeat : ''}${pips(o.ev.imp)}</div>
               <div class="ev-time">${hm(o.start)}〜${hm(o.end)}</div>
               ${o.ev.addr && h > 60 ? `<div class="ev-loc">📍 ${esc(o.ev.addr)}</div>` : ''}`}
        </button>`;
      }).join('');
      const nowLine = sameDay(d, TODAY) ? `<div class="now-line" style="top:${(NOW - ds) / 3600000 * HOUR}px" title="現在 ${hm(NOW)}"></div>` : '';
      const cls = ['col', sameDay(d, TODAY) ? 'is-today' : '', d.getDay() === 0 ? 'is-sun' : '', d.getDay() === 6 ? 'is-sat' : '', HOLIDAYS[ymd(d)] ? 'is-holiday' : ''].join(' ');
      return `<div class="${cls}" data-date="${ymd(d)}">${evs}${nowLine}</div>`;
    }).join('');

    const times = Array.from({ length: 24 }, (_, h) => h === 0 ? '' : `<span style="top:${h * HOUR}px">${pad(h)}:00</span>`).join('');

    main.innerHTML = `
      <section class="week" aria-label="週表示">
        <div class="wk-row wk-head"><div class="gut"></div>${head}</div>
        <div class="wk-row wk-allday" style="column-gap:8px">
          <div class="gut-label">終日</div>
          <div class="allday-grid">${bars || '<span class="allday-empty">終日の予定はありません</span>'}</div>
        </div>
        <div class="wk-scroll" id="wkScroll">
          <div class="wk-body"><div class="times">${times}</div>${cols}</div>
        </div>
      </section>`;
    // 初期スクロールは 07:00（今日を含む週なら現在時刻の少し前）
    const sc = $('#wkScroll');
    const inWeek = TODAY >= ws && TODAY < we;
    sc.scrollTop = (inWeek ? Math.max(7, NOW.getHours() - 3) : 7) * HOUR;
  }
  function layoutColumns(segs) {
    segs.sort((a, b) => (a.s - b.s) || (b.e - b.s) - (a.e - a.s) || (b.o.ev.imp - a.o.ev.imp));
    let cluster = [], clusterEnd = 0;
    const flush = () => {
      const colEnds = [];
      cluster.forEach(seg => {
        let i = colEnds.findIndex(end => end <= seg.s);
        if (i < 0) { i = colEnds.length; colEnds.push(0); }
        colEnds[i] = seg.e; seg.col = i;
      });
      cluster.forEach(seg => { seg.cols = colEnds.length; });
      cluster = []; clusterEnd = 0;
    };
    segs.forEach(seg => {
      if (cluster.length && seg.s >= clusterEnd) flush();
      cluster.push(seg); clusterEnd = Math.max(clusterEnd, +seg.e);
    });
    if (cluster.length) flush();
  }

  /* ------------------------------------------------------------ ドロワー（閲覧専用） */
  const drawer = $('#drawer'), scrim = $('#scrim'), drawerInner = $('#drawerInner');
  let lastFocus = null;
  function openDrawer(html) {
    if (drawer.hidden) lastFocus = document.activeElement;
    drawerInner.innerHTML = html;
    drawer.hidden = false; scrim.hidden = false;
    drawer.querySelector('.dr-close')?.focus();
  }
  function closeDrawer() {
    drawer.hidden = true; scrim.hidden = true;
    lastFocus?.focus?.();
  }
  function weatherCard(day) {
    const w = weatherFor(day);
    if (!w) return `<div class="wx-card none">☁️ この日の天気予報はありません（今日から${WEATHER_DAYS}日以内のみ表示）</div>`;
    return `<div class="wx-card">${weatherIcon(w.code)}
      <div>
        <div class="wc-lbl">${jpDate(day)}の天気</div>
        <div class="wc-main">${WX_LABEL[w.code]}　<span class="wc-temp"><span class="tmax">${w.max.toFixed(1)}°</span> / <span class="tmin">${w.min.toFixed(1)}°</span></span></div>
        <div class="wc-sub">☔ 降水確率 ${w.prob}%　📍 ${esc(w.place)}</div>
      </div></div>`;
  }
  function repeatText(ev, start) {
    switch (ev.repeat) {
      case 'DAILY': return '毎日' + (ev.until ? `（${parse(ev.until).getMonth() + 1}/${parse(ev.until).getDate()}まで）` : '');
      case 'WEEKLY': return `毎週${DOW[start.getDay()]}曜日` + (ev.until ? `（${ev.until.replace(/-/g, '/')}まで）` : '');
      case 'MONTHLY': return `毎月${start.getDate()}日` + (ev.until ? `（${ev.until.replace(/-/g, '/')}まで）` : '') + '　※その日がない月はスキップ';
      default: return null;
    }
  }
  function remindText(m) {
    if (!m) return null;
    if (m % 1440 === 0) return `${m / 1440}日前`;
    if (m % 60 === 0) return `${m / 60}時間前`;
    return `${m}分前`;
  }
  function whenText(o) {
    if (o.ev.allDay) {
      return sameDay(o.start, o.end)
        ? `${jpDate(o.start, true)}　終日`
        : `${jpDate(o.start, true)} 〜 ${jpDate(o.end, o.start.getFullYear() !== o.end.getFullYear())}　終日`;
    }
    return sameDay(o.start, o.end)
      ? `${jpDate(o.start, true)}　<span class="num">${hm(o.start)} 〜 ${hm(o.end)}</span>`
      : `${jpDate(o.start, true)} <span class="num">${hm(o.start)}</span> 〜 ${jpDate(o.end)} <span class="num">${hm(o.end)}</span>`;
  }
  function info(ico, lbl, val) {
    return `<div class="info"><span class="info-ico">${ico}</span><div><div class="info-lbl">${lbl}</div><div class="info-val ${val ? '' : 'muted'}">${val ? esc(val) : '―'}</div></div></div>`;
  }
  function showDetail(key, day, fromDay) {
    const o = occIndex.get(key);
    if (!o) return;
    const { ev, cal } = o;
    const weatherDay = day ? parse(day) : startOfDay(o.start); // クリックした日の天気
    const rep = repeatText(ev, o.start);
    openDrawer(`
      <div class="dr-hero" style="${colorVars(evColor(o))}">
        <div class="dr-bar">
          ${fromDay ? `<button class="dr-back" data-back-day="${fromDay}" aria-label="その日の一覧へ戻る">${ICONS.back}</button>` : ''}
          <span class="dr-cal" style="${colorVars(cal.color)}"><span class="cal-type">${ICONS[cal.type]}</span>${esc(cal.name)}</span>
          <span class="spacer"></span>
          <span class="dr-readonly">👀 閲覧のみ</span>
          <button class="dr-close" aria-label="閉じる">${ICONS.close}</button>
        </div>
        <h2 class="dr-title" id="drawerTitle">${esc(ev.title)}</h2>
        <div class="dr-when">${whenText(o)}</div>
        <div class="dr-tags">
          <span class="tag imp-${ev.imp}">${pips(ev.imp)} 重要度：${['', '低', '中', '高'][ev.imp]}</span>
          ${ev.allDay ? '<span class="tag">🌈 終日</span>' : ''}
          ${rep ? `<span class="tag">${ICONS.repeat} 繰り返し</span>` : ''}
          <span class="tag">${ICONS[cal.type].replace(/width="1\d" height="1\d"/, 'width="13" height="13"')} ${TYPE_LABEL[cal.type]}カレンダー</span>
        </div>
      </div>
      <div class="dr-body">
        ${weatherCard(weatherDay)}
        ${info('📍', '場所', ev.addr)}
        ${info('📝', 'メモ', ev.memo)}
        ${rep ? info('🔁', '繰り返し', rep) : ''}
        ${info('⏰', 'リマインダー', remindText(ev.remind))}
        ${info('🗂️', 'カレンダー', `${cal.name}（${TYPE_LABEL[cal.type]}・あなたは ${cal.role}）`)}
      </div>`);
  }
  function showDay(key) {
    const day = parse(key);
    const occs = occsOnDay(occurrencesBetween(startOfDay(day), addDays(startOfDay(day), 1)), day);
    occs.forEach(o => occIndex.set(o.key, o));
    const hol = HOLIDAYS[key];
    const items = occs.map(o => {
      const time = o.ev.allDay ? '終日' : `${sameDay(o.start, day) ? hm(o.start) : '前日〜'}<small>〜${sameDay(o.end, day) ? hm(o.end) : '翌日'}</small>`;
      return `<li><button class="dl-item" data-key="${o.key}" data-day="${key}" style="${colorVars(evColor(o))}">
        <span class="dl-time">${time}</span>
        <span><div class="dl-ttl">${esc(o.ev.title)}</div>
          <div class="dl-sub">${esc(o.cal.name)}${o.ev.repeat && o.ev.repeat !== 'NONE' ? ` ${ICONS.repeat}` : ''}${o.ev.addr ? '・📍' : ''}</div></span>
        ${pips(o.ev.imp)}
      </button></li>`;
    }).join('');
    openDrawer(`
      <div class="dr-hero day">
        <div class="dr-bar">
          <span class="dr-readonly">📅 その日の予定</span>
          <span class="spacer"></span>
          <button class="dr-close" aria-label="閉じる">${ICONS.close}</button>
        </div>
        <h2 class="dr-title" id="drawerTitle">${jpDate(day, true)}</h2>
        <div class="dr-tags">
          ${hol ? `<span class="tag" style="background:#FFE5EA;color:var(--sunday)">🎌 ${esc(hol)}</span>` : ''}
          ${sameDay(day, TODAY) ? '<span class="tag" style="background:var(--peach);color:#fff">きょう</span>' : ''}
          <span class="tag">予定 ${occs.length} 件（重要度の高い順）</span>
        </div>
      </div>
      <div class="dr-body">
        ${weatherCard(day)}
        <div class="section-lbl">予定</div>
        ${occs.length ? `<ul class="day-list">${items}</ul>` : '<div class="dl-empty">🌿 表示中のカレンダーに予定はありません</div>'}
      </div>`);
  }

  /* ------------------------------------------------------------ 通知ポップオーバー（閲覧専用） */
  function renderNotifications() {
    const unread = NOTIFICATIONS.filter(n => !n.read).length;
    $('#bellBadge').textContent = unread;
    $('#bellBadge').hidden = unread === 0;
    $('#btnBell').setAttribute('aria-label', `通知（未読 ${unread} 件）`);
    const fmt = s => {
      const d = parse(s);
      const diff = dayDiff(d, TODAY);
      const t = `${d.getHours()}:${pad(d.getMinutes())}`;
      return diff === 0 ? `今日 ${t}` : diff === 1 ? `昨日 ${t}` : `${d.getMonth() + 1}/${d.getDate()} ${t}`;
    };
    $('#notifPop').innerHTML = `
      <div class="np-head"><h3>🔔 通知</h3><span class="np-count">未読 ${unread} 件</span></div>
      <ul class="np-list">${NOTIFICATIONS.map(n => `
        <li class="np-item ${n.read ? '' : 'is-unread'}">
          <span class="np-ico t-${n.type}">${NOTIF_META[n.type].ico}</span>
          <div><div class="np-msg">${esc(n.msg)}</div>
            <div class="np-meta"><span class="np-type">${NOTIF_META[n.type].label}</span><span>${fmt(n.at)}</span></div></div>
        </li>`).join('')}</ul>
      <div class="np-foot">モックアップのため閲覧のみ（既読操作はできません）</div>`;
  }

  /* ------------------------------------------------------------ 描画 */
  function render() {
    renderPeriod();
    renderTodayCard();
    if (state.view === 'month') renderMonth(); else renderWeek();
    main.style.animation = 'none'; void main.offsetWidth; main.style.animation = '';
  }

  /* ------------------------------------------------------------ イベント */
  function move(dir) {
    const c = state.cursor;
    state.cursor = state.view === 'month'
      ? new Date(c.getFullYear(), c.getMonth() + dir, 1)
      : addDays(c, 7 * dir);
    render();
  }
  $('#btnPrev').addEventListener('click', () => move(-1));
  $('#btnNext').addEventListener('click', () => move(1));
  $('#btnToday').addEventListener('click', () => { state.cursor = new Date(TODAY); render(); });
  document.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => {
    if (state.view === b.dataset.view) return;
    if (b.dataset.view === 'week') {
      const c = state.cursor;
      // 月 → 週：表示中の月に「今日」があれば今日の週、なければ月初の週
      const hasToday = c.getFullYear() === TODAY.getFullYear() && c.getMonth() === TODAY.getMonth();
      state.cursor = hasToday ? new Date(TODAY) : new Date(c.getFullYear(), c.getMonth(), 1);
    }
    state.view = b.dataset.view;
    render();
  }));

  // サイドバーのチェックボックス（リアルタイム反映）
  $('.sidebar').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.cal) {
      calById[t.dataset.cal].visible = t.checked;
      t.closest('.cal-item').classList.toggle('is-off', !t.checked);
      toast(`${calById[t.dataset.cal].name} を${t.checked ? '表示' : '非表示に'}しました`);
    } else if (t.dataset.imp) {
      state.imp[t.dataset.imp] = t.checked;
    } else return;
    render();
  });

  // 予定・他○件・日付
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-key], [data-open-day], .dr-close, [data-back-day], [data-dummy]');
    if (!t) return;
    if (t.matches('.dr-close')) return closeDrawer();
    if (t.dataset.backDay) return showDay(t.dataset.backDay);
    if (t.dataset.dummy) { closePops(); return toast(`「${t.dataset.dummy}」はモックアップのため遷移しません`); }
    if (t.dataset.key) return showDetail(t.dataset.key, t.dataset.day, t.closest('.drawer') ? t.dataset.day : null);
    if (t.dataset.openDay) return showDay(t.dataset.openDay);
  });
  scrim.addEventListener('click', closeDrawer);

  // ポップオーバー
  const pops = [[$('#btnBell'), $('#notifPop')], [$('#btnMenu'), $('#menuPop')]];
  function closePops() { pops.forEach(([b, p]) => { p.hidden = true; b.setAttribute('aria-expanded', 'false'); }); }
  pops.forEach(([btn, pop]) => btn.addEventListener('click', e => {
    e.stopPropagation();
    const willOpen = pop.hidden;
    closePops();
    if (willOpen) { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.pop-anchor')) closePops(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!drawer.hidden) closeDrawer(); closePops(); return; }
    if (!drawer.hidden || e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
    if (e.key === 't' || e.key === 'T') { state.cursor = new Date(TODAY); render(); }
  });

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg; el.hidden = false;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  /* ------------------------------------------------------------ 起動 */
  renderCalendarList();
  renderImpList();
  renderNotifications();
  // 確認用のハッシュ：#week / #day=2026-12-17 / #notif
  const hash = location.hash.slice(1);
  if (/week/.test(hash)) state.view = 'week';
  render();
  const dm = hash.match(/day=(\d{4}-\d{2}-\d{2})/);
  if (dm) showDay(dm[1]);
  if (/notif/.test(hash)) $('#btnBell').click();
})();
