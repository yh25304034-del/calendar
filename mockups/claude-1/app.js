/* =============================================================
   コヨミン — カレンダー画面モックアップ（デザイン案 Claude-1）
   閲覧専用。予定の登録・編集・削除は含まない。
   データは sql/02_dummy_data.sql（山田 太郎 / user_id = 1）を元にしている。
   ============================================================= */
'use strict';

/* ------------------------------------------------------------
   基準日時（ダミーデータの「現在時刻」：2026-12-15（火）10:30 JST）
   ------------------------------------------------------------ */
const TODAY = new Date(2026, 11, 15);
const NOW = new Date(2026, 11, 15, 10, 30);
const WEATHER_DAYS = 14; // users.weather_days（今日から14日分）

/* ------------------------------------------------------------
   カレンダー（calendar_members の display_color / is_visible）
   ------------------------------------------------------------ */
const CALENDARS = [
  { id: 1,  name: 'マイカレンダー',             type: 'PERSONAL', color: '#4A90D9', visible: true,  role: 'オーナー', place: '東京都新宿区' },
  { id: 8,  name: 'ゼミ（情報システム研究室）', type: 'SHARED',   color: '#27AE60', visible: true,  role: 'オーナー', place: '東京都千代田区' },
  { id: 9,  name: 'フットサルサークル',         type: 'SHARED',   color: '#16A085', visible: true,  role: '編集者',   place: '埼玉県さいたま市大宮区' },
  { id: 12, name: '情報学部 学年暦',            type: 'PUBLIC',   color: '#7F8C8D', visible: true,  role: '購読中',   place: '東京都千代田区' },
  { id: 13, name: '新宿エリア イベント情報',    type: 'PUBLIC',   color: '#D35400', visible: false, role: '購読中',   place: '東京都新宿区' },
];
const calById = id => CALENDARS.find(c => c.id === id);

/* ------------------------------------------------------------
   予定（events）※論理削除済み（映画・輪読会）と、山田さんが見られないカレンダーは除外
   imp: 1=低 2=中 3=高 / color: event_color（null ならカレンダーの色）
   ------------------------------------------------------------ */
const EVENTS = [
  // カレンダー1：マイカレンダー
  { id: 101, cal: 1, title: 'バイト', start: '2026-11-03 17:00', end: '2026-11-03 22:00', color: '#E67E22', imp: 2, loc: '東京都新宿区西新宿1丁目', muni: '東京都新宿区', memo: 'カフェ（新宿西口店）のシフト', repeat: 'WEEKLY', remind: 60 },
  { id: 102, cal: 1, title: 'バイト', start: '2026-11-07 10:00', end: '2026-11-07 15:00', color: '#E67E22', imp: 2, loc: '東京都新宿区西新宿1丁目', muni: '東京都新宿区', repeat: 'WEEKLY', remind: 60 },
  { id: 103, cal: 1, title: 'ランニング', start: '2026-12-01 06:30', end: '2026-12-01 07:00', color: '#95A5A6', imp: 1, repeat: 'DAILY', until: '2026-12-31' },
  { id: 104, cal: 1, title: '家賃の支払い', start: '2026-10-27 00:00', end: '2026-10-27 23:59', allDay: true, imp: 3, memo: '口座から振り込む', repeat: 'MONTHLY' },
  { id: 105, cal: 1, title: '家計簿の月末締め', start: '2026-10-31 21:00', end: '2026-10-31 21:30', imp: 1, repeat: 'MONTHLY' },
  { id: 106, cal: 1, title: '健康診断', start: '2026-11-20 09:00', end: '2026-11-20 10:00', imp: 2, loc: '東京都新宿区高田馬場1丁目', muni: '東京都新宿区', memo: '朝食を抜いて行く', remind: 1440 },
  { id: 108, cal: 1, title: 'ゼミ発表準備', start: '2026-12-15 13:00', end: '2026-12-15 15:00', imp: 3, memo: 'スライドを最終確認する', remind: 15 },
  { id: 109, cal: 1, title: '就活セミナー', start: '2026-12-17 10:00', end: '2026-12-17 12:00', color: '#2C3E50', imp: 3, loc: '東京都千代田区丸の内1丁目', muni: '東京都千代田区', memo: 'スーツで参加', remind: 30 },
  { id: 110, cal: 1, title: '歯医者', start: '2026-12-18 16:00', end: '2026-12-18 16:30', imp: 2, loc: '東京都新宿区高田馬場2丁目', muni: '東京都新宿区', remind: 1440 },
  { id: 111, cal: 1, title: 'ライブ', start: '2026-12-20 18:00', end: '2026-12-20 21:00', color: '#8E44AD', imp: 2, loc: 'Zepp DiverCity（東京都江東区青海1-1-10）', muni: null, memo: '電子チケット', remind: 60 },
  { id: 112, cal: 1, title: '期末レポート提出（データベース論）', start: '2026-12-22 00:00', end: '2026-12-22 23:59', allDay: true, color: '#C0392B', imp: 3, memo: 'ER図と正規化の説明を入れる', remind: 1440 },
  { id: 113, cal: 1, title: 'クリスマス会', start: '2026-12-24 18:00', end: '2026-12-24 21:00', color: '#C0392B', imp: 2, loc: '東京都渋谷区道玄坂2丁目', muni: '東京都渋谷区', memo: 'プレゼント交換（1,000円まで）', remind: 60 },
  { id: 114, cal: 1, title: '大掃除', start: '2026-12-28 00:00', end: '2026-12-28 23:59', allDay: true, imp: 1 },
  { id: 115, cal: 1, title: '帰省', start: '2026-12-29 00:00', end: '2027-01-03 23:59', allDay: true, imp: 2, loc: '静岡県静岡市葵区', muni: '静岡県静岡市葵区' },
  { id: 116, cal: 1, title: '初詣', start: '2027-01-01 10:00', end: '2027-01-01 12:00', imp: 1, loc: '静岡県静岡市葵区宮ケ崎町', muni: '静岡県静岡市葵区' },

  // カレンダー8：ゼミ（情報システム研究室）
  { id: 801, cal: 8, title: 'ゼミ', start: '2026-10-01 14:40', end: '2026-10-01 16:20', imp: 2, loc: '東京都千代田区神田駿河台1丁目', muni: '東京都千代田区', memo: '毎週木曜 4限', repeat: 'WEEKLY', until: '2027-01-28', by: '山田 太郎' },
  { id: 802, cal: 8, title: '中間発表', start: '2026-12-17 14:40', end: '2026-12-17 16:20', color: '#E74C3C', imp: 3, loc: '東京都千代田区神田駿河台1丁目', muni: '東京都千代田区', memo: '1人15分＋質疑5分', remind: 60, by: '山田 太郎' },
  { id: 803, cal: 8, title: 'ゼミ忘年会', start: '2026-12-22 19:00', end: '2026-12-22 21:00', imp: 1, loc: '東京都千代田区神田須田町1丁目', muni: '東京都千代田区', memo: '会費 4,000円', remind: 60, by: '佐藤 花子' },
  { id: 804, cal: 8, title: '卒論提出締切', start: '2027-01-15 00:00', end: '2027-01-15 23:59', allDay: true, color: '#E74C3C', imp: 3, memo: 'PDFとWordの両方を提出', remind: 1440, by: '佐藤 花子' },

  // カレンダー9：フットサルサークル
  { id: 901, cal: 9, title: '練習', start: '2026-11-01 10:00', end: '2026-11-01 12:00', imp: 1, loc: '埼玉県さいたま市大宮区高鼻町4丁目', muni: '埼玉県さいたま市大宮区', memo: '雨天中止', repeat: 'WEEKLY', by: '鈴木 一郎' },
  { id: 902, cal: 9, title: '練習試合 vs 他大学', start: '2026-12-20 13:00', end: '2026-12-20 16:00', color: '#E74C3C', imp: 3, loc: '埼玉県さいたま市大宮区高鼻町4丁目', muni: '埼玉県さいたま市大宮区', memo: '12:30集合', remind: 60, by: '高橋 美咲' },
  { id: 903, cal: 9, title: 'サークル忘年会', start: '2026-12-26 18:30', end: '2026-12-26 21:00', imp: 2, loc: '埼玉県さいたま市大宮区宮町1丁目', muni: '埼玉県さいたま市大宮区', remind: 60, by: '鈴木 一郎' },

  // カレンダー12：情報学部 学年暦（PUBLIC）
  { id: 1201, cal: 12, title: '冬季休業', start: '2026-12-26 00:00', end: '2027-01-06 23:59', allDay: true, imp: 1 },
  { id: 1202, cal: 12, title: '授業再開', start: '2027-01-07 00:00', end: '2027-01-07 23:59', allDay: true, imp: 2 },
  { id: 1203, cal: 12, title: '後期定期試験', start: '2027-01-25 00:00', end: '2027-02-05 23:59', allDay: true, color: '#C0392B', imp: 3 },
  { id: 1204, cal: 12, title: '卒業論文発表会', start: '2027-02-15 09:00', end: '2027-02-15 17:00', imp: 2, loc: '東京都千代田区神田駿河台1丁目', muni: '東京都千代田区', memo: '一般公開あり' },

  // カレンダー13：新宿エリア イベント情報（PUBLIC・初期は非表示）
  { id: 1301, cal: 13, title: 'イルミネーション', start: '2026-11-20 00:00', end: '2026-12-25 23:59', allDay: true, imp: 1, loc: '東京都新宿区西新宿2丁目', muni: '東京都新宿区', memo: '17:00〜23:00 点灯' },
  { id: 1302, cal: 13, title: 'クリスマスマーケット', start: '2026-12-19 11:00', end: '2026-12-19 20:00', color: '#C0392B', imp: 2, loc: '東京都新宿区新宿3丁目', muni: '東京都新宿区' },
  { id: 1303, cal: 13, title: 'カウントダウンイベント', start: '2026-12-31 22:00', end: '2027-01-01 01:00', imp: 2, loc: '東京都新宿区歌舞伎町1丁目', muni: '東京都新宿区' },
  { id: 1304, cal: 13, title: '朝市', start: '2026-11-08 08:00', end: '2026-11-08 11:00', imp: 1, loc: '東京都新宿区新宿6丁目', muni: '東京都新宿区', memo: '毎月8日', repeat: 'MONTHLY', until: '2027-03-31' },
];

/* ------------------------------------------------------------
   祝日（holidays）
   ------------------------------------------------------------ */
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

/* ------------------------------------------------------------
   天気（weather_caches）。WMO コード：0 快晴 / 1 晴れ / 2 一部くもり / 3 くもり / 61 弱い雨
   新宿（既定位置）は 12/15〜12/21 が SQL と同じ値、それ以降はモック用に補完。
   ------------------------------------------------------------ */
const WX_BASE = { // 東京都新宿区
  '2026-12-15': [0, 13.2, 3.8, 0],   '2026-12-16': [2, 12.5, 4.5, 10],  '2026-12-17': [3, 10.8, 5.9, 30],
  '2026-12-18': [61, 9.4, 6.2, 70],  '2026-12-19': [1, 11.6, 3.1, 10],  '2026-12-20': [0, 12.9, 2.7, 0],
  '2026-12-21': [2, 11.0, 3.5, 20],  '2026-12-22': [1, 10.4, 2.9, 10],  '2026-12-23': [2, 9.8, 3.3, 20],
  '2026-12-24': [3, 8.6, 4.0, 40],   '2026-12-25': [1, 9.9, 2.4, 10],   '2026-12-26': [0, 10.7, 1.9, 0],
  '2026-12-27': [0, 11.3, 2.2, 0],   '2026-12-28': [2, 10.1, 2.8, 20],
};
const WX_EXACT = { // 地点ごとの実データ（SQL）
  '東京都千代田区':         { '2026-12-15': [0, 13.4, 4.1, 0], '2026-12-16': [2, 12.7, 4.8, 10], '2026-12-17': [3, 11.0, 6.1, 30] },
  '埼玉県さいたま市大宮区': { '2026-12-15': [0, 11.8, 0.9, 0], '2026-12-16': [2, 11.2, 1.6, 10], '2026-12-17': [3, 9.7, 3.4, 40] },
};
const WX_OFFSET = { '東京都千代田区': [0.2, 0.3], '埼玉県さいたま市大宮区': [-1.2, -2.6], '東京都渋谷区': [0.1, 0.2] };
const WX_NAME = { 0: '快晴', 1: '晴れ', 2: '晴れ時々くもり', 3: 'くもり', 61: '弱い雨' };

/* ------------------------------------------------------------
   通知（notifications, user_id = 1）
   ------------------------------------------------------------ */
const NOTIFICATIONS = [
  { type: 'IMPORTANT',     msg: '【重要】今日の予定：13:00〜 ゼミ発表準備', unread: true,  at: '2026-12-15 07:00', ev: 108, occ: '2026-12-15' },
  { type: 'EVENT_CHANGED', msg: '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました', unread: true, at: '2026-12-10 20:00', ev: 902, occ: '2026-12-20' },
  { type: 'EVENT_CHANGED', msg: '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました', unread: false, at: '2026-12-12 09:00' },
  { type: 'REMINDER',      msg: 'リマインダー：12/8 17:00〜 バイト', unread: false, at: '2026-12-08 16:00', ev: 101, occ: '2026-12-08' },
  { type: 'IMPORTANT',     msg: '【重要】今日の予定：家賃の支払い', unread: false, at: '2026-11-27 07:00', ev: 104, occ: '2026-11-27' },
  { type: 'INVITATION',    msg: '鈴木 一郎さんから「フットサルサークル」に招待されました', unread: false, at: '2026-11-01 12:00' },
];

/* ============================================================
   Utilities
   ============================================================ */
const $ = (sel, root = document) => root.querySelector(sel);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a, b) => ymd(a) === ymd(b);
const dayDiff = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const DOW_JA = ['日', '月', '火', '水', '木', '金', '土'];
const DOW_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const IMP_LABEL = { 3: '高', 2: '中', 1: '低' };
const REPEAT_LABEL = { DAILY: '毎日', WEEKLY: '毎週', MONTHLY: '毎月' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function parseDT(s) {
  const [date, time = '00:00'] = s.split(' ');
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  // 終日予定の終了は 23:59:59 として扱う
  return new Date(y, m - 1, d, hh, mm, hh === 23 && mm === 59 ? 59 : 0);
}

/** 暗背景で映えるよう、色相を保ったまま明度・彩度を持ち上げる */
const vividCache = {};
function vivid(hex) {
  if (vividCache[hex]) return vividCache[hex];
  let r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  l = Math.max(l, 0.62);
  s = s < 0.12 ? s : Math.min(1, Math.max(s, 0.55) * 1.05);
  const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const rgb = [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)].map(v => Math.round(v * 255));
  return (vividCache[hex] = { hex: `rgb(${rgb.join(',')})`, bg: `rgba(${rgb.join(',')},0.15)`, bg2: `rgba(${rgb.join(',')},0.25)` });
}
const evColor = ev => ev.color || calById(ev.cal).color;
const colorVars = (hex) => { const v = vivid(hex); return `--c:${v.hex};--cbg:${v.bg};--cbg2:${v.bg2}`; };

/* ============================================================
   Icons
   ============================================================ */
const ICON = {
  PERSONAL: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  SHARED:   '<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.6a3.1 3.1 0 0 1 0 5.8M17.5 13.8a6 6 0 0 1 3.5 5.7"/></svg>',
  PUBLIC:   '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5S14.4 18.1 12 20.5M12 3.5C9.6 5.9 8.4 8.7 8.4 12s1.2 6.1 3.6 8.5"/></svg>',
  check:    '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg>',
  repeat:   '<svg class="ic-repeat" viewBox="0 0 16 16" aria-label="繰り返し"><path d="M3 6.5a5 5 0 0 1 8.6-2.6L13 5.3M13 2.5v2.8h-2.8M13 9.5a5 5 0 0 1-8.6 2.6L3 10.7M3 13.5v-2.8h2.8"/></svg>',
  clock:    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  pin:      '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  note:     '<svg viewBox="0 0 24 24"><path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20z"/><path d="M14 3.5V8h4M9 12h6M9 15.5h6"/></svg>',
  bell:     '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
  user:     '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  lock:     '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  alert:    '<svg viewBox="0 0 24 24"><path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.3v.2"/></svg>',
  edit:     '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  mail:     '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
  drop:     '<svg viewBox="0 0 12 12" width="10" height="10"><path d="M6 1.5S2.5 5.6 2.5 7.6a3.5 3.5 0 0 0 7 0C9.5 5.6 6 1.5 6 1.5z" fill="currentColor"/></svg>',
};
const NOTIF_ICON = { IMPORTANT: ICON.alert, REMINDER: ICON.clock, EVENT_CHANGED: ICON.edit, INVITATION: ICON.mail };

function wxIcon(code) {
  const sun = (cx, cy, r, rays = true) => {
    let s = '';
    if (rays) for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 4) * i, r1 = r + 2.2, r2 = r + 4.4;
      s += `<line class="wx-ray" x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}"/>`;
    }
    return s + `<circle class="wx-sun" cx="${cx}" cy="${cy}" r="${r}"/>`;
  };
  const cloud = (cls, dx = 0, dy = 0, k = 1) =>
    `<path class="${cls}" transform="translate(${dx} ${dy}) scale(${k})" d="M7.5 21h12a4.5 4.5 0 0 0 .6-8.96A6 6 0 0 0 8.6 11.3 4.9 4.9 0 0 0 7.5 21z"/>`;
  let body;
  switch (code) {
    case 0:  body = sun(12, 12, 4.6); break;
    case 1:  body = sun(10.5, 10.5, 4.2) + cloud('wx-cloud', 6.5, 7.2, 0.62); break;
    case 2:  body = sun(9, 9, 3.6) + cloud('wx-cloud', 1.5, 2.2, 0.9); break;
    case 3:  body = cloud('wx-cloud-back', 4.5, -1.5, 0.78) + cloud('wx-cloud', -0.5, 1.2, 0.95); break;
    case 61: body = cloud('wx-cloud', 0, -3, 0.95) + '<line class="wx-drop" x1="9" y1="19.5" x2="8" y2="22.5"/><line class="wx-drop" x1="13.5" y1="19.5" x2="12.5" y2="22.5"/><line class="wx-drop" x1="18" y1="19.5" x2="17" y2="22.5"/>'; break;
    default: body = cloud('wx-cloud');
  }
  return `<svg class="wx-icon" viewBox="0 0 24 24" role="img" aria-label="${esc(WX_NAME[code] || '天気')}">${body}</svg>`;
}
const impBars = (imp) => `<span class="imp imp-${imp}" title="重要度：${IMP_LABEL[imp]}" aria-label="重要度 ${IMP_LABEL[imp]}"><i></i><i></i><i></i></span>`;

/* ============================================================
   State
   ============================================================ */
const state = {
  view: 'month',
  anchor: new Date(TODAY),
  imp: { 3: true, 2: true, 1: true },
};

/* ============================================================
   繰り返しの展開（設計書 7.3）
   ============================================================ */
function expand(ev, from, to) {
  const s0 = parseDT(ev.start), e0 = parseDT(ev.end), dur = e0 - s0;
  const until = ev.until ? addDays(parseDT(ev.until), 1) : null; // 排他的上限
  const out = [];
  const push = (s) => {
    const e = new Date(s.getTime() + dur);
    if (s < to && e > from) out.push({ ev, start: s, end: e, key: `${ev.id}@${ymd(s)}` });
  };
  const repeat = ev.repeat || 'NONE';
  if (repeat === 'NONE') { push(s0); return out; }
  for (let k = 0; k < 1200; k++) {
    let s;
    if (repeat === 'DAILY') s = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + k, s0.getHours(), s0.getMinutes(), s0.getSeconds());
    else if (repeat === 'WEEKLY') s = new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + 7 * k, s0.getHours(), s0.getMinutes(), s0.getSeconds());
    else {
      s = new Date(s0.getFullYear(), s0.getMonth() + k, s0.getDate(), s0.getHours(), s0.getMinutes(), s0.getSeconds());
      if (s.getDate() !== s0.getDate()) continue; // その月にない日はスキップ（未決事項 No.4）
    }
    if (s >= to || (until && s >= until)) break;
    push(s);
  }
  return out;
}

function occurrences(from, to, { ignoreFilters = false } = {}) {
  return EVENTS
    .filter(ev => ignoreFilters || (calById(ev.cal).visible && state.imp[ev.imp]))
    .flatMap(ev => expand(ev, from, to));
}
const occursOn = (o, day) => o.start < addDays(day, 1) && o.end > day;
const sortOcc = (a, b) => b.ev.imp - a.ev.imp || a.start - b.start || a.ev.title.localeCompare(b.ev.title, 'ja');
const dayEvents = (occs, day) => occs.filter(o => occursOn(o, day)).sort(sortOcc);

/* ============================================================
   天気（設計書 7.5：予定の場所 → カレンダーの既定位置）
   ============================================================ */
function weatherFor(day) {
  const diff = dayDiff(TODAY, day);
  if (diff < 0 || diff >= WEATHER_DAYS) return null;
  const key = ymd(day);
  const base = WX_BASE[key];
  if (!base) return null;
  // その日に場所つきの予定があれば、その場所（当日は現在時刻に最も近い予定、ほかの日は最初の予定）
  const located = occurrences(day, addDays(day, 1))
    .filter(o => o.ev.muni && !o.ev.allDay)
    .sort((a, b) => a.start - b.start);
  let place = '東京都新宿区', source = 'マイカレンダーの既定位置';
  if (located.length) {
    let pick = located[0];
    if (diff === 0) pick = located.slice().sort((a, b) => Math.abs(a.start - NOW) - Math.abs(b.start - NOW))[0];
    place = pick.ev.muni; source = `「${pick.ev.title}」の場所`;
  }
  let v = WX_EXACT[place]?.[key];
  if (!v) {
    const off = WX_OFFSET[place] || [0, 0];
    v = [base[0], +(base[1] + off[0]).toFixed(1), +(base[2] + off[1]).toFixed(1), base[3]];
  }
  return { code: v[0], max: v[1], min: v[2], pop: v[3], place, source };
}

/* ============================================================
   Formatting
   ============================================================ */
const mdJa = d => `${d.getMonth() + 1}月${d.getDate()}日（${DOW_JA[d.getDay()]}）`;
function whenText(o) {
  const { start, end, ev } = o;
  if (ev.allDay) {
    return sameDay(start, end) ? `${mdJa(start)} 終日` : `${mdJa(start)} 〜 ${mdJa(end)} 終日`;
  }
  if (sameDay(start, end)) return `${mdJa(start)} ${hm(start)} 〜 ${hm(end)}`;
  return `${mdJa(start)} ${hm(start)} 〜 ${mdJa(end)} ${hm(end)}`;
}
const remindText = m => m == null ? null : m >= 1440 ? `${m / 1440}日前` : m >= 60 ? `${m / 60}時間前` : `${m}分前`;
const tempHTML = w => `<b class="t-max">${Math.round(w.max)}°</b><span class="sep">/</span><span class="t-min">${Math.round(w.min)}°</span>`;

/* ============================================================
   Header
   ============================================================ */
function renderTitle() {
  const a = state.anchor;
  const el = $('#periodTitle');
  if (state.view === 'month') {
    el.innerHTML = `${a.getFullYear()}年 ${a.getMonth() + 1}月`;
  } else {
    const s = addDays(a, -a.getDay()), e = addDays(s, 6);
    const right = s.getMonth() === e.getMonth() ? `${e.getDate()}日` : `${e.getMonth() + 1}月${e.getDate()}日`;
    el.innerHTML = `${s.getFullYear()}年 ${s.getMonth() + 1}月${s.getDate()}日 – ${right}`;
  }
  const seg = $('.segmented');
  seg.dataset.active = state.view;
  seg.querySelectorAll('.seg-btn').forEach(b => {
    const on = b.dataset.view === state.view;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on);
  });
}

/* ============================================================
   Sidebar
   ============================================================ */
const TYPE_LABEL = { PERSONAL: '個人', SHARED: '共有', PUBLIC: 'パブリック' };
function renderSidebar() {
  $('#calList').innerHTML = CALENDARS.map(c => `
    <li>
      <label class="cal-item ${c.visible ? '' : 'off'}" style="--c:${vivid(c.color).hex}">
        <input type="checkbox" data-cal="${c.id}" ${c.visible ? 'checked' : ''} aria-label="${esc(c.name)} を表示">
        <span class="cal-check">${ICON.check}</span>
        <span class="cal-meta">
          <span class="cal-name" title="${esc(c.name)}">${esc(c.name)}</span>
          <span class="cal-sub">${TYPE_LABEL[c.type]}<span>·</span>${c.role}</span>
        </span>
        <span class="cal-type" title="${c.type}">${ICON[c.type]}</span>
      </label>
    </li>`).join('');
  $('#calCount').textContent = `${CALENDARS.filter(c => c.visible).length}/${CALENDARS.length}`;

  const IMP_COLOR = { 3: 'var(--imp-3)', 2: 'var(--imp-2)', 1: 'var(--imp-1)' };
  const IMP_EN = { 3: 'High', 2: 'Mid', 1: 'Low' };
  $('#impFilter').innerHTML = [3, 2, 1].map(i => `
    <label class="imp-toggle" style="--ic:${IMP_COLOR[i]}">
      <input type="checkbox" data-imp="${i}" ${state.imp[i] ? 'checked' : ''} aria-label="重要度 ${IMP_LABEL[i]} を表示">
      ${impBars(i)}
      <span class="imp-lbl">${IMP_LABEL[i]}</span>
      <span class="imp-en">${IMP_EN[i]}</span>
    </label>`).join('');
}

function renderTodayCard() {
  const w = weatherFor(TODAY);
  const occs = dayEvents(occurrences(TODAY, addDays(TODAY, 1)), TODAY);
  const next = occs.filter(o => !o.ev.allDay && o.end > NOW).sort((a, b) => a.start - b.start)[0];
  $('#todayCard').innerHTML = `
    <div class="tc-top">
      <div>
        <div class="tc-label">TODAY</div>
        <div class="tc-date">12/15<small>${DOW_JA[TODAY.getDay()]}曜日</small></div>
      </div>
      ${w ? `<div class="tc-wx">${wxIcon(w.code)}<div class="tc-temp">${tempHTML(w)}</div></div>` : ''}
    </div>
    ${w ? `<div class="tc-place">${ICON.pin}${esc(w.place)} · ${WX_NAME[w.code]} · 降水 ${w.pop}%</div>` : ''}
    ${next ? `
      <button class="tc-next" data-occ="${next.key}" style="${colorVars(evColor(next.ev))}">
        <span class="tc-next-bar"></span>
        <span>
          <span class="tc-next-k">次の予定 · 今日の予定 ${occs.length} 件</span><br>
          <span class="tc-next-t"><span>${hm(next.start)}</span>${esc(next.ev.title)}</span>
        </span>
        ${impBars(next.ev.imp)}
      </button>` : ''}`;
}

/* ============================================================
   Month view (S-04)
   ============================================================ */
let occIndex = new Map(); // key -> occurrence（クリック時の参照用）
const remember = list => list.forEach(o => occIndex.set(o.key, o));

function chipHTML(o, day) {
  const ev = o.ev;
  const repeat = ev.repeat && ev.repeat !== 'NONE' ? ICON.repeat : '';
  const cls = ['chip', ev.imp === 3 ? 'imp3-hl' : ''];
  if (ev.allDay) {
    cls.push('allday');
    if (!sameDay(o.start, day)) cls.push('cont-l');
    if (o.end >= addDays(day, 1)) cls.push('cont-r');
    return `<button class="${cls.join(' ')}" style="${colorVars(evColor(ev))}" data-occ="${o.key}" title="${esc(ev.title)}（終日）">
      <span class="c-title">${esc(ev.title)}</span>${repeat}${impBars(ev.imp)}</button>`;
  }
  const t = sameDay(o.start, day) ? hm(o.start) : '〜' + hm(o.end);
  return `<button class="${cls.join(' ')}" style="${colorVars(evColor(ev))}" data-occ="${o.key}" title="${esc(ev.title)}（${t}）">
    <span class="c-dot"></span><span class="c-time">${t}</span><span class="c-title">${esc(ev.title)}</span>${repeat}${impBars(ev.imp)}</button>`;
}

function renderMonth() {
  const y = state.anchor.getFullYear(), m = state.anchor.getMonth();
  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  const gridStart = addDays(first, -first.getDay());
  const gridEnd = addDays(last, 7 - last.getDay()); // 排他的
  const days = dayDiff(gridStart, gridEnd);
  const occs = occurrences(gridStart, gridEnd);
  remember(occs);

  let cells = '';
  for (let i = 0; i < days; i++) {
    const day = addDays(gridStart, i);
    const key = ymd(day);
    const hol = HOLIDAYS[key];
    const w = weatherFor(day);
    const list = dayEvents(occs, day);
    const shown = list.slice(0, 3);
    const rest = list.length - shown.length;
    const dow = day.getDay();
    const cls = ['mcell',
      day.getMonth() !== m ? 'out' : '',
      sameDay(day, TODAY) ? 'today' : '',
      dow === 0 ? 'sun weekend' : dow === 6 ? 'sat weekend' : '',
      hol ? 'holiday' : ''].filter(Boolean).join(' ');
    const dateLabel = day.getDate() === 1 ? `<span class="m1">${day.getMonth() + 1}/</span>${day.getDate()}` : day.getDate();
    cells += `
      <div class="${cls}" data-date="${key}">
        <div class="mhead">
          <button class="mdate" data-goweek="${key}" title="${mdJa(day)} の週を表示">${dateLabel}</button>
          ${hol ? `<span class="mhol" title="${esc(hol)}">${esc(hol)}</span>` : ''}
          ${w ? `<span class="mwx" title="${WX_NAME[w.code]}（${esc(w.place)}）最高 ${w.max}° / 最低 ${w.min}° · 降水 ${w.pop}%">${wxIcon(w.code)}${tempHTML(w)}</span>` : ''}
        </div>
        <div class="mchips">
          ${shown.map(o => chipHTML(o, day)).join('')}
          ${rest > 0 ? `<button class="more" data-day="${key}">他${rest}件</button>` : ''}
        </div>
      </div>`;
  }

  return `
    <div class="month">
      <div class="dow-row">${DOW_EN.map((d, i) => `<div class="dow ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${d}<span style="opacity:.6;margin-left:6px;letter-spacing:0">${DOW_JA[i]}</span></div>`).join('')}</div>
      <div class="month-grid" style="grid-template-rows:repeat(${days / 7}, minmax(112px, 1fr))">${cells}</div>
    </div>`;
}

/* ============================================================
   Week view (S-05)
   ============================================================ */
const HOUR_FROM = 6, HOUR_TO = 24;

function layoutDay(segs) {
  segs.sort((a, b) => a.s - b.s || b.e - a.e);
  const clusters = [];
  let cur = [], curEnd = -Infinity;
  for (const sg of segs) {
    if (cur.length && sg.s >= curEnd) { clusters.push(cur); cur = []; curEnd = -Infinity; }
    cur.push(sg); curEnd = Math.max(curEnd, sg.e);
  }
  if (cur.length) clusters.push(cur);
  for (const cl of clusters) {
    const cols = [];
    for (const sg of cl) {
      let c = cols.findIndex(end => end <= sg.s);
      if (c === -1) { c = cols.length; cols.push(sg.e); } else cols[c] = sg.e;
      sg.col = c;
    }
    cl.forEach(sg => sg.ncol = cols.length);
  }
  return segs;
}

function renderWeek() {
  const ws = addDays(state.anchor, -state.anchor.getDay());
  const we = addDays(ws, 7);
  const occs = occurrences(ws, we);
  remember(occs);
  const days = [...Array(7)].map((_, i) => addDays(ws, i));
  const H = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hour-h')) || 48;

  // ---- header
  const head = days.map(d => {
    const key = ymd(d), hol = HOLIDAYS[key], w = weatherFor(d), dow = d.getDay();
    const cls = ['wk-day', sameDay(d, TODAY) ? 'today' : '', dow === 0 ? 'sun' : dow === 6 ? 'sat' : '', hol ? 'holiday' : ''].join(' ');
    return `
      <div class="${cls}">
        <div class="wk-dtop"><span class="wk-num">${d.getDate()}</span><span class="wk-dow">${DOW_JA[dow]} · ${DOW_EN[dow]}</span></div>
        <div class="wk-hol ${hol ? '' : 'none'}">${hol ? esc(hol) : '—'}</div>
        ${w
          ? `<div class="wk-wx" title="${WX_NAME[w.code]}（${esc(w.place)}）">${wxIcon(w.code)}${tempHTML(w)}<span class="pop">${ICON.drop}${w.pop}%</span></div>`
          : `<div class="wk-wx nodata" title="天気は今日から${WEATHER_DAYS}日先まで表示">天気予報なし</div>`}
      </div>`;
  }).join('');

  // ---- all-day lane（複数日にまたがる予定はバーで表現）
  const allDay = occs.filter(o => o.ev.allDay).sort((a, b) => a.start - b.start || b.end - a.end || b.ev.imp - a.ev.imp);
  const lanes = [];
  const bars = allDay.map(o => {
    const s = Math.max(0, dayDiff(ws, o.start));
    const e = Math.min(6, dayDiff(ws, o.end));
    let lane = lanes.findIndex(end => end < s);
    if (lane === -1) { lane = lanes.length; lanes.push(e); } else lanes[lane] = e;
    const contL = o.start < ws, contR = o.end >= we;
    const repeat = o.ev.repeat && o.ev.repeat !== 'NONE' ? ICON.repeat : '';
    return `<button class="ad-bar ${contL ? 'cont-l' : ''} ${contR ? 'cont-r' : ''}" style="grid-column:${s + 1} / ${e + 2};grid-row:${lane + 1};${colorVars(evColor(o.ev))}" data-occ="${o.key}" title="${esc(o.ev.title)}（${whenText(o)}）">
      ${contL ? '<span class="arrow">◂</span>' : ''}<span class="c-title">${esc(o.ev.title)}</span>${repeat}${impBars(o.ev.imp)}${contR ? '<span class="arrow">▸</span>' : ''}</button>`;
  }).join('');

  // ---- timed
  const cols = days.map(d => {
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), HOUR_FROM);
    const dayEnd = addDays(d, 1);
    const segs = occs.filter(o => !o.ev.allDay && o.start < dayEnd && o.end > dayStart).map(o => ({
      o,
      s: (Math.max(o.start, dayStart) - dayStart) / 36e5,
      e: (Math.min(o.end, dayEnd) - dayStart) / 36e5,
    }));
    layoutDay(segs);
    const evs = segs.map(sg => {
      const top = sg.s * H, h = Math.max((sg.e - sg.s) * H - 2, 20);
      const w = 100 / sg.ncol;
      const ev = sg.o.ev;
      const short = h < 40;
      const repeat = ev.repeat && ev.repeat !== 'NONE' ? ICON.repeat : '';
      const t = `${hm(sg.o.start)}–${hm(sg.o.end)}`;
      return `<button class="ev ${short ? 'short' : ''} ${ev.imp === 3 ? 'imp-high' : ''}"
          style="top:${top + 1}px;height:${h}px;left:calc(${w * sg.col}% + 3px);width:calc(${w}% - 6px);${colorVars(evColor(ev))}"
          data-occ="${sg.o.key}" title="${esc(ev.title)}（${t}）">
        <span class="ev-top"><span class="ev-title">${esc(ev.title)}</span>${impBars(ev.imp)}</span>
        <span class="ev-time">${short ? hm(sg.o.start) : t}${repeat}</span>
        ${h >= 72 && ev.loc ? `<span class="ev-loc">${esc(ev.muni || ev.loc)}</span>` : ''}
      </button>`;
    }).join('');
    const isToday = sameDay(d, TODAY);
    const now = isToday ? `<div class="now-line" style="top:${((NOW - dayStart) / 36e5) * H}px"></div>` : '';
    return `<div class="wk-col ${isToday ? 'today' : ''} ${d.getDay() % 6 === 0 ? 'weekend' : ''}" style="height:${(HOUR_TO - HOUR_FROM) * H}px">${evs}${now}</div>`;
  }).join('');

  const times = [...Array(HOUR_TO - HOUR_FROM)].map((_, i) => `<div class="wk-time">${pad(HOUR_FROM + i)}:00</div>`).join('');
  const nowInWeek = NOW >= ws && NOW < we;
  const nowTag = nowInWeek ? `<div class="now-tag" style="top:${(NOW.getHours() + NOW.getMinutes() / 60 - HOUR_FROM) * H}px">${hm(NOW)}</div>` : '';

  return `
    <div class="week" id="weekScroll">
      <div class="wk-sticky">
        <div class="wk-row"><div class="wk-gutter" style="padding-top:12px">${ws.getMonth() + 1}月</div>${head}</div>
        <div class="wk-row wk-allday">
          <div class="wk-gutter">終日</div>
          <div class="ad-grid">${bars || '<span class="ad-empty">終日の予定はありません</span>'}</div>
        </div>
      </div>
      <div class="wk-body">
        <div class="wk-times">${times}${nowTag}</div>
        ${cols}
      </div>
    </div>`;
}

/* ============================================================
   Render
   ============================================================ */
function render({ animate = true } = {}) {
  occIndex = new Map();
  renderTitle();
  renderSidebar();
  renderTodayCard();
  const card = $('#viewCard');
  card.innerHTML = state.view === 'month' ? renderMonth() : renderWeek();
  if (animate) { card.classList.remove('view-enter'); void card.offsetWidth; card.classList.add('view-enter'); }
  if (state.view === 'week') $('#weekScroll').scrollTop = 0; // 06:00（朝のランニング）から見せる
  // 今日カードの予定もクリックできるように
  const todayOccs = occurrences(TODAY, addDays(TODAY, 1));
  remember(todayOccs);
}

/** フィルター変更時：スクロール位置を保ったまま再描画 */
function rerenderKeepScroll() {
  const sc = $('#weekScroll') || $('.month-grid');
  const top = sc ? sc.scrollTop : 0;
  render({ animate: false });
  const sc2 = $('#weekScroll') || $('.month-grid');
  if (sc2) sc2.scrollTop = top;
}

/* ============================================================
   Drawer（閲覧専用の予定詳細・その日の一覧）
   ============================================================ */
const drawer = $('#drawer');
let drawerBackTo = null;

function openDrawer(html, kicker, backTo = null) {
  $('#drawerBody').innerHTML = html;
  $('#drawerKicker').textContent = kicker;
  drawerBackTo = backTo;
  $('#drawerBack').hidden = !backTo;
  $('#drawerBody').scrollTop = 0;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
  setTimeout(() => drawer.querySelector('.drawer-top [data-close]').focus({ preventScroll: true }), 50);
}
function closeDrawer() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
}

function wxPanel(day, label = 'その日の天気') {
  const w = weatherFor(day);
  if (!w) return `<div class="wx-panel nodata">天気予報は今日から ${WEATHER_DAYS} 日先（12/28）まで表示されます</div>`;
  return `
    <div class="wx-panel">
      ${wxIcon(w.code)}
      <div>
        <div class="wxp-k">${label}</div>
        <div class="wxp-name">${WX_NAME[w.code]}</div>
        <div class="wxp-place">${esc(w.place)}（${esc(w.source)}）</div>
      </div>
      <div class="wxp-temps">
        <div>${tempHTML(w)}</div>
        <div class="wxp-pop">降水確率 ${w.pop}%</div>
      </div>
    </div>`;
}

function showDetail(key, backDay = null) {
  const o = occIndex.get(key);
  if (!o) return;
  const ev = o.ev, cal = calById(ev.cal);
  const calC = vivid(cal.color).hex;
  const repeat = ev.repeat && ev.repeat !== 'NONE';
  const repeatText = repeat
    ? `${REPEAT_LABEL[ev.repeat]}${ev.repeat === 'WEEKLY' ? `（${DOW_JA[parseDT(ev.start).getDay()]}曜日）` : ev.repeat === 'MONTHLY' ? `（${parseDT(ev.start).getDate()}日）` : ''}${ev.until ? ` · ${ev.until.replace(/-/g, '/')} まで` : ''}`
    : null;
  const remind = remindText(ev.remind);
  const html = `
    <div class="dt-hero" style="${colorVars(evColor(ev))}">
      <span class="dt-cal" style="--calc:${calC}"><span class="swatch"></span>${ICON[cal.type]}${esc(cal.name)}</span>
      <h2 class="dt-title" id="drawerTitle"><span class="bar"></span><span>${esc(ev.title)}</span></h2>
      <div class="dt-when">${whenText(o)}</div>
      <div class="dt-tags">
        <span class="tag imp-tag-${ev.imp}">${impBars(ev.imp)}重要度 ${IMP_LABEL[ev.imp]}</span>
        ${ev.allDay ? '<span class="tag">終日</span>' : ''}
        ${repeat ? `<span class="tag">${ICON.repeat}${REPEAT_LABEL[ev.repeat]}</span>` : ''}
        ${remind ? `<span class="tag">リマインダー ${remind}</span>` : ''}
      </div>
    </div>
    <div class="dt-rows">
      <div class="dt-row"><span class="dt-ic">${ICON.clock}</span><div><div class="dt-k">日時</div><div class="dt-v">${whenText(o)}${repeatText ? `<span class="muni">${repeatText}</span>` : ''}</div></div></div>
      <div class="dt-row"><span class="dt-ic">${ICON[cal.type]}</span><div><div class="dt-k">カレンダー</div><div class="dt-v">${esc(cal.name)}<span class="muni">${TYPE_LABEL[cal.type]}カレンダー · ${cal.role}${ev.by ? ` · 作成：${esc(ev.by)}` : ''}</span></div></div></div>
      <div class="dt-row"><span class="dt-ic">${ICON.pin}</span><div><div class="dt-k">場所</div><div class="dt-v ${ev.loc ? '' : 'empty'}">${ev.loc ? esc(ev.loc) : '未設定'}${ev.loc && ev.muni ? `<span class="muni">天気の地点：${esc(ev.muni)}</span>` : ev.loc ? '<span class="muni">市区町村を特定できないため、天気は既定位置を使用</span>' : ''}</div></div></div>
      <div class="dt-row"><span class="dt-ic">${ICON.note}</span><div><div class="dt-k">メモ</div><div class="dt-v ${ev.memo ? '' : 'empty'}">${ev.memo ? esc(ev.memo) : 'なし'}</div></div></div>
    </div>
    ${wxPanel(o.start < TODAY && o.end > TODAY ? TODAY : new Date(o.start.getFullYear(), o.start.getMonth(), o.start.getDate()), 'その日の天気')}
    <div class="ro-note">${ICON.lock}閲覧専用のモックアップです（編集・削除は含みません）</div>`;
  openDrawer(html, '予定の詳細', backDay);
}

function showDayList(key) {
  const [y, m, d] = key.split('-').map(Number);
  const day = new Date(y, m - 1, d);
  const list = dayEvents(occurrences(day, addDays(day, 1)), day);
  remember(list);
  const w = weatherFor(day);
  const hol = HOLIDAYS[key];
  const html = `
    <div class="dl-hero">
      <div>
        <div class="dl-date">${m}月${d}日<small>${DOW_JA[day.getDay()]}曜日</small></div>
        ${hol ? `<div class="dl-hol">${esc(hol)}</div>` : ''}
      </div>
      ${w ? `<div class="dl-wx">${wxIcon(w.code)}<div>${tempHTML(w)}<div style="font-size:11px;color:var(--muted)">${WX_NAME[w.code]} · ${w.pop}%</div></div></div>` : ''}
    </div>
    <div class="dl-count">${list.length} 件の予定 · 重要度の高い順 → 開始時刻順</div>
    <ul class="dl-list">
      ${list.map(o => {
        const cal = calById(o.ev.cal);
        const time = o.ev.allDay ? '終日' : sameDay(o.start, day) ? `${hm(o.start)}<br><span style="color:var(--dim)">〜${hm(o.end)}</span>` : `〜${hm(o.end)}`;
        return `<li><button class="dl-item" data-occ="${o.key}" data-back="${key}" style="${colorVars(evColor(o.ev))}">
          <span class="dl-bar"></span>
          <span class="dl-time">${time}</span>
          <span style="min-width:0"><span class="dl-title"><span>${esc(o.ev.title)}</span>${o.ev.repeat && o.ev.repeat !== 'NONE' ? ICON.repeat : ''}</span><span class="dl-cal">${esc(cal.name)}</span></span>
          ${impBars(o.ev.imp)}
        </button></li>`;
      }).join('')}
    </ul>`;
  openDrawer(html, 'この日の予定');
}

/* ============================================================
   Popovers
   ============================================================ */
function renderNotifications() {
  const unread = NOTIFICATIONS.filter(n => n.unread).length;
  $('#bellBadge').textContent = unread;
  $('#bellBadge').hidden = unread === 0;
  $('#notifSub').textContent = `未読 ${unread} 件`;
  $('#notifList').innerHTML = NOTIFICATIONS.map((n, i) => {
    const at = parseDT(n.at);
    return `<li class="notif ${n.unread ? 'unread' : ''} ${n.ev ? 'linkable' : ''}" data-notif="${i}">
      <span class="notif-ic t-${n.type}">${NOTIF_ICON[n.type]}</span>
      <div><div class="notif-msg">${esc(n.msg)}</div><div class="notif-time">${at.getMonth() + 1}/${at.getDate()}（${DOW_JA[at.getDay()]}）${hm(at)}</div></div>
      <span class="notif-dot"></span>
    </li>`;
  }).join('');
}

function togglePop(btn, pop, force) {
  const open = force ?? pop.hidden;
  closePops();
  if (open) { pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
}
function closePops() {
  ['#notifPop', '#menuPop'].forEach(s => $(s).hidden = true);
  ['#btnBell', '#btnMenu'].forEach(s => $(s).setAttribute('aria-expanded', 'false'));
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ============================================================
   Navigation
   ============================================================ */
function shift(dir) {
  const a = state.anchor;
  state.anchor = state.view === 'month'
    ? new Date(a.getFullYear(), a.getMonth() + dir, 1)
    : addDays(a, 7 * dir);
  render();
}
function setView(v) {
  if (v === state.view) return;
  if (v === 'week') {
    // 表示中の月に今日があれば今日の週、なければ1日の週
    const a = state.anchor;
    state.anchor = a.getMonth() === TODAY.getMonth() && a.getFullYear() === TODAY.getFullYear() ? new Date(TODAY) : new Date(a.getFullYear(), a.getMonth(), 1);
  }
  state.view = v;
  render();
}

/* ============================================================
   Events
   ============================================================ */
$('#btnPrev').addEventListener('click', () => shift(-1));
$('#btnNext').addEventListener('click', () => shift(1));
$('#btnToday').addEventListener('click', () => { state.anchor = new Date(TODAY); render(); });
document.querySelectorAll('.seg-btn').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));

$('#btnBell').addEventListener('click', e => { e.stopPropagation(); togglePop($('#btnBell'), $('#notifPop')); });
$('#btnMenu').addEventListener('click', e => { e.stopPropagation(); togglePop($('#btnMenu'), $('#menuPop')); });
document.querySelectorAll('.popover').forEach(p => p.addEventListener('click', e => e.stopPropagation()));
document.addEventListener('click', closePops);

$('#menuPop').addEventListener('click', e => {
  const item = e.target.closest('[data-dummy]');
  if (!item) return;
  closePops();
  toast(`「${item.dataset.dummy}」— モックアップのため画面遷移はしません`);
});

$('#notifList').addEventListener('click', e => {
  const li = e.target.closest('[data-notif]');
  if (!li) return;
  const n = NOTIFICATIONS[+li.dataset.notif];
  if (!n.ev) return;
  const ev = EVENTS.find(x => x.id === n.ev);
  const [y, m, d] = n.occ.split('-').map(Number);
  const day = new Date(y, m - 1, d);
  const occ = expand(ev, day, addDays(day, 1))[0];
  if (!occ) return;
  occIndex.set(occ.key, occ);
  closePops();
  showDetail(occ.key);
});

// サイドバー：カレンダー表示 ON/OFF・重要度の絞り込み（リアルタイム）
$('#sidebar').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.cal) {
    calById(+t.dataset.cal).visible = t.checked;
    const c = calById(+t.dataset.cal);
    toast(`${c.name} を${t.checked ? '表示' : '非表示'}にしました`);
  } else if (t.dataset.imp) {
    state.imp[t.dataset.imp] = t.checked;
  } else return;
  rerenderKeepScroll();
});

// 予定・他○件・日付・今日カード
document.addEventListener('click', e => {
  const occBtn = e.target.closest('[data-occ]');
  if (occBtn) {
    e.stopPropagation();
    showDetail(occBtn.dataset.occ, occBtn.dataset.back || null);
    return;
  }
  const more = e.target.closest('[data-day]');
  if (more) { showDayList(more.dataset.day); return; }
  const goWeek = e.target.closest('[data-goweek]');
  if (goWeek) {
    const [y, m, d] = goWeek.dataset.goweek.split('-').map(Number);
    state.anchor = new Date(y, m - 1, d);
    state.view = 'week';
    render();
  }
});

drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
$('#drawerBack').addEventListener('click', () => { if (drawerBackTo) showDayList(drawerBackTo); });

// サイドバー（狭い画面）
$('#sidebarToggle').addEventListener('click', () => $('#app').classList.toggle('side-open'));
$('#sideScrim').addEventListener('click', () => $('#app').classList.remove('side-open'));

// キーボード：← → / T / M / W / Esc
document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea')) return;
  if (e.key === 'Escape') { closePops(); closeDrawer(); return; }
  if (drawer.classList.contains('open')) return;
  if (e.key === 'ArrowLeft') shift(-1);
  else if (e.key === 'ArrowRight') shift(1);
  else if (e.key.toLowerCase() === 't') { state.anchor = new Date(TODAY); render(); }
  else if (e.key.toLowerCase() === 'm') setView('month');
  else if (e.key.toLowerCase() === 'w') setView('week');
});

// URL パラメータ（設計書 5.1：/calendar?view=month&date=yyyy-MM ／ view=week&date=yyyy-MM-dd）
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('view') === 'week' || q.get('view') === 'month') state.view = q.get('view');
  const m = (q.get('date') || '').match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (m) state.anchor = new Date(+m[1], +m[2] - 1, +(m[3] || 1));
})();

renderNotifications();
render();
