'use strict';

// ダミーデータは sql/02_dummy_data.sql と既存のサンプルに基づく。
const CALENDARS = [
  { id: 1,  name: 'マイカレンダー',             type: 'PERSONAL', color: '#4A90D9', visible: true,  role: 'オーナー', place: '東京都新宿区' },
  { id: 8,  name: 'ゼミ（情報システム研究室）', type: 'SHARED',   color: '#27AE60', visible: true,  role: 'オーナー', place: '東京都千代田区' },
  { id: 9,  name: 'フットサルサークル',         type: 'SHARED',   color: '#16A085', visible: true,  role: '編集者',   place: '埼玉県さいたま市大宮区' },
  { id: 12, name: '情報学部 学年暦',            type: 'PUBLIC',   color: '#7F8C8D', visible: true,  role: '購読中',   place: '東京都千代田区' },
  { id: 13, name: '新宿エリア イベント情報',    type: 'PUBLIC',   color: '#D35400', visible: false, role: '購読中',   place: '東京都新宿区' },
];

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

const TODAY = '2026-12-15';
const NOW = TODAY + 'T10:30';
const DAY = 86400000;
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const TYPES = { PERSONAL: '個人', SHARED: 'プライベート共有', PUBLIC: 'パブリック' };
const TYPE_NAMES = { オーナー: 'OWNER', 編集者: 'EDITOR', 閲覧者: 'VIEWER', 購読中: 'VIEWER' };
const IMPORTANCE = { 1: '低', 2: '中', 3: '高' };
const REPEAT = { NONE: 'なし', DAILY: '毎日', WEEKLY: '毎週', MONTHLY: '毎月' };
const REMIND = { '': 'なし', 5: '5分前', 15: '15分前', 30: '30分前', 60: '1時間前', 1440: '1日前' };
const PALETTE = ['#4A90D9', '#27AE60', '#16A085', '#7F8C8D', '#D35400', '#8563D1', '#C93B71', '#B34339'];
const ZIP_CODES = { '1600023': '東京都新宿区西新宿', '1600022': '東京都新宿区新宿', '1010062': '東京都千代田区神田駿河台', '3300803': '埼玉県さいたま市大宮区高鼻町' };
const VARIANT = document.body.dataset.variant;
const app = document.querySelector('#app');
const initial = location.hash.split('/')[0].split('?')[0];
const authEntry = ['#login', '#register', '#public', '#invitation'].includes(initial);
const state = {
  userId: authEntry ? null : 1,
  users: [
    { id: 1, name: '山田 太郎', email: 'taro.yamada@example.com', days: 14, notify: '3' },
    { id: 2, name: '佐藤 花子', email: 'hanako.sato@example.com', days: 7, notify: '3' },
    { id: 3, name: '鈴木 一郎', email: 'ichiro.suzuki@example.com', days: 7, notify: '2' },
    { id: 4, name: '高橋 美咲', email: 'misaki.takahashi@example.com', days: 7, notify: '' },
    { id: 5, name: '田中 健太', email: 'kenta.tanaka@example.com', days: 7, notify: '3' }
  ],
  calendars: CALENDARS.map(cal => ({ ...cal, description: '', defaultColor: cal.color })).concat([
    { id: 10, name: '北海道旅行', type: 'SHARED', defaultColor: '#8563D1', place: '北海道札幌市', description: '旅行の予定を共有するカレンダー' },
    { id: 14, name: '地域交流イベント', type: 'PUBLIC', defaultColor: '#C93B71', place: '東京都新宿区', description: '地域イベントの開催予定' }
  ]),
  memberships: [
    ...CALENDARS.map(cal => ({ cal: cal.id, user: 1, role: TYPE_NAMES[cal.role], subscribed: cal.role === '購読中', color: cal.color, visible: cal.visible })),
    ...[[8, 2, 'EDITOR'], [8, 3, 'VIEWER'], [9, 3, 'OWNER'], [9, 2, 'VIEWER'], [9, 4, 'EDITOR'], [10, 4, 'OWNER'], [10, 2, 'EDITOR'], [12, 5, 'OWNER'], [13, 5, 'OWNER'], [13, 4, 'VIEWER'], [14, 5, 'OWNER']].map(([cal, user, role]) => ({
      cal, user, role, visible: true, subscribed: cal === 13 && role === 'VIEWER'
    }))
  ],
  events: EVENTS.map(event => ({ ...event, creator: event.by === '佐藤 花子' ? 2 : event.by === '高橋 美咲' ? 4 : event.by === '鈴木 一郎' ? 3 : event.cal === 12 || event.cal === 13 ? 5 : 1 })).concat([
    { id: 1401, cal: 14, creator: 5, title: '冬の交流会', start: '2026-12-19 13:00', end: '2026-12-19 16:00', imp: 2, loc: '東京都新宿区西新宿2丁目', memo: '受付は12:45から。' }
  ]),
  invitations: [
    { token: 'travel-demo', cal: 10, email: 'taro.yamada@example.com', role: 'EDITOR', status: 'PENDING', expiry: '2026-12-22' },
    { token: 'seminar-demo', cal: 8, email: 'misaki.takahashi@example.com', role: 'VIEWER', status: 'PENDING', expiry: '2026-12-22' }
  ],
  notices: NOTIFICATIONS.map((notice, index) => ({ ...notice, id: index + 1, user: 1 })).concat([
    { id: 7, type: 'INVITATION', msg: '高橋 美咲さんから「北海道旅行」に招待されました', unread: true, at: '2026-12-15 09:00', token: 'travel-demo', user: 1 },
    { id: 8, type: 'INVITATION', msg: '山田 太郎さんから「ゼミ（情報システム研究室）」に招待されました', unread: true, at: '2026-12-15 09:00', token: 'seminar-demo', user: 4 }
  ]),
  date: TODAY, view: 'month', importance: new Set([1, 2, 3]), dayList: false, filtersOpen: false,
  contextAnchor: null,
  pending: null, inviteToken: null, flash: '', eventVersion: 1500, calendarVersion: 20, noticeVersion: 9
};

const user = () => state.users.find(person => person.id === state.userId);
const calendar = id => state.calendars.find(item => item.id === Number(id));
const member = (cal, id = state.userId) => state.memberships.find(item => item.cal === Number(cal) && item.user === id);
const joined = () => state.calendars.filter(item => member(item.id));
const canEdit = id => ['OWNER', 'EDITOR'].includes(member(id)?.role);
const notices = () => state.notices.filter(notice => notice.user === state.userId);
const colorOf = cal => member(cal.id)?.color || cal.defaultColor;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const pad = value => String(value).padStart(2, '0');
const iso = date => date.toISOString().slice(0, 10);
const dateObject = date => new Date(date + 'T00:00:00Z');
const addDays = (date, days) => iso(new Date(dateObject(date).getTime() + DAY * days));
const weekday = date => dateObject(date).getUTCDay();
const dayNumber = date => Number(date.slice(8));
const monthText = date => `${date.slice(0, 4)}年${Number(date.slice(5, 7))}月`;
const dayText = date => `${Number(date.slice(5, 7))}月${dayNumber(date)}日（${WEEKDAYS[weekday(date)]}）`;
const timeText = time => time.slice(11, 16);
const stamp = time => Date.parse(time.replace(' ', 'T') + ':00Z');
const dayDiff = (one, two) => (dateObject(one) - dateObject(two)) / DAY;
const daysFrom = (date, length) => Array.from({ length }, (_, index) => addDays(date, index));
const weekStart = date => addDays(date, -weekday(date));
const calendarHref = () => `#${state.view}?date=${state.date}`;
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !isNaN(dateObject(value)) && iso(dateObject(value)) === value;
const displayRole = role => ({ OWNER: 'オーナー', EDITOR: '編集者', VIEWER: '閲覧者' })[role];
const eventHref = ({ id, start }) => `#event/${id}?date=${start.slice(0, 10)}`;
const newHref = (date = state.date, time = '') => `#new?date=${date}${time ? '&time=' + time : ''}`;
const noticeNames = { IMPORTANT: '重要な予定', REMINDER: 'リマインダー', EVENT_CHANGED: '予定の変更', INVITATION: '招待' };

function readRoute() {
  const [path, query] = location.hash.slice(1).split('?');
  const [name, id] = path.split('/');
  return { name: name || 'month', id, query: new URLSearchParams(query) };
}

function go(hash, replace = false) {
  if (location.hash === hash) {
    render();
  } else if (replace) {
    history.replaceState(null, '', hash);
    render();
  } else {
    location.hash = hash;
  }
}

function tell(message) {
  state.flash = message;
}

function error(code) {
  go('#error/' + code);
}

function createMembership(cal, id, role, subscribed = false) {
  state.memberships.push({ cal: cal.id, user: id, role, subscribed, visible: true, color: cal.defaultColor });
}

function createCalendar(name, type) {
  const cal = { id: ++state.calendarVersion, name, type, defaultColor: PALETTE[0], place: '', description: '' };
  state.calendars.push(cal);
  createMembership(cal, state.userId, 'OWNER');
  return cal;
}

function occurrencesForDay(date, events) {
  const dayBegin = dateObject(date).getTime();
  return events.flatMap(event => {
    const origin = event.start.slice(0, 10);
    const length = Math.max(0, dayDiff(event.end.slice(0, 10), origin));
    const period = dayDiff(date, origin);
    if (period < 0) return [];
    for (let offset = 0; offset <= Math.min(period, length); offset++) {
      const occurrence = addDays(date, -offset);
      const elapsed = period - offset;
      if (event.until && occurrence > event.until) continue;
      if (event.repeat === 'MONTHLY' && dayNumber(occurrence) !== dayNumber(origin)) continue;
      if (event.repeat === 'WEEKLY' && elapsed % 7 !== 0) continue;
      if ((!event.repeat || event.repeat === 'NONE') && elapsed !== 0) continue;
      const start = occurrence + ' ' + timeText(event.start);
      const end = addDays(occurrence, length) + ' ' + timeText(event.end);
      if (stamp(end) <= dayBegin && end !== start) continue;
      return [{ ...event, start, end }];
    }
    return [];
  }).sort((one, two) => two.imp - one.imp || one.start.localeCompare(two.start) || one.id - two.id);
}

function dayEvents(date, publicCal) {
  return occurrencesForDay(date, state.events.filter(event => publicCal
    ? event.cal === publicCal.id
    : member(event.cal)?.visible && state.importance.has(event.imp)));
}

function weather(date, occurrence, publicCal) {
  const person = user();
  if (!person || publicCal || !WX_BASE[date] || dayDiff(date, TODAY) >= person.days) return '';
  const active = joined().filter(cal => member(cal.id).visible);
  const fallback = active.length === 1 ? active[0] : joined().find(cal => cal.type === 'PERSONAL');
  const localEvents = occurrencesForDay(date, state.events.filter(event => member(event.cal)?.visible && event.loc));
  localEvents.sort((a, b) => date === TODAY
    ? Math.abs(stamp(a.start) - stamp(NOW)) - Math.abs(stamp(b.start) - stamp(NOW))
    : a.start.localeCompare(b.start));
  const target = occurrence || localEvents[0];
  const place = target?.muni || (target ? calendar(target.cal).place : fallback?.place);
  if (!place || (target && member(target.cal)?.subscribed && !target.muni)) return '';
  const base = WX_EXACT[place]?.[date] || WX_BASE[date];
  const adjustment = WX_EXACT[place]?.[date] ? [0, 0] : WX_OFFSET[place] || [0, 0];
  const hi = Math.round(base[1] + adjustment[0]);
  const low = Math.round(base[2] + adjustment[1]);
  const symbol = { 0: '☀', 1: '☀', 2: '⛅', 3: '☁', 61: '☂' }[base[0]];
  return `<span class="weather" title="${escapeHtml(place)} ${WX_NAME[base[0]]}" aria-label="${escapeHtml(place)}、${WX_NAME[base[0]]}、最高${hi}度、最低${low}度"><span aria-hidden="true" class="weather-icon wx-${base[0]}">${symbol}</span><span aria-hidden="true">${hi}° <em>${low}°</em></span></span>`;
}

function displayDayLabel(date) {
  return `<span class="day-number ${date === TODAY ? 'today-number' : ''}">${dayNumber(date)}</span>`;
}

function eventChip(event, publicCal, extraClass = '', style = '') {
  const cal = calendar(event.cal);
  const hue = event.color || colorOf(cal);
  const href = publicCal ? '#public/' + cal.id + '?event=' + event.id + '&on=' + event.start.slice(0, 10) : eventHref(event);
  const time = event.allDay ? '終日' : timeText(event.start);
  return `<a class="event-chip imp-${event.imp} ${extraClass}" style="--event-color:${hue};${style}" href="${href}" title="${escapeHtml(event.title)}・${time}・重要度 ${IMPORTANCE[event.imp]}" aria-label="${escapeHtml(event.title)}、${time}、重要度 ${IMPORTANCE[event.imp]}"><span class="event-time">${time}</span><span class="event-name">${escapeHtml(event.title)}</span></a>`;
}

function monthGrid(date, publicCal) {
  const first = date.slice(0, 7) + '-01';
  const monthEnd = iso(new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0)));
  const dates = daysFrom(weekStart(first), (Math.floor(dayDiff(monthEnd, weekStart(first)) / 7) + 1) * 7);
  return `<div class="month-grid" aria-label="月間カレンダー">
    ${WEEKDAYS.map((day, index) => `<div class="weekday day-${index}">${day}</div>`).join('')}
    ${dates.map((day, index) => {
      const events = dayEvents(day, publicCal);
      const selected = day === state.date;
      return `<div class="day-cell day-${index % 7} ${day.slice(0, 7) !== date.slice(0, 7) ? 'outside' : ''} ${selected && !publicCal ? 'selected' : ''}" data-date="${day}">
        <div class="day-top">${publicCal ? displayDayLabel(day)
          : `<button type="button" class="day-open" data-action="day-list" data-date="${day}" aria-label="${dayText(day)}の予定を表示" aria-pressed="${selected && (VARIANT !== 'f' || state.dayList)}">${displayDayLabel(day)}</button><a class="cell-add" href="${newHref(day)}" aria-label="${dayText(day)}に予定を登録">+</a>`}${weather(day, null, publicCal)}</div>
        ${HOLIDAYS[day] ? `<span class="holiday">${HOLIDAYS[day]}</span>` : ''}
        <div class="cell-events">${events.slice(0, 3).map(event => eventChip(event, publicCal)).join('')}</div>
        ${events.length > 3 ? `<button class="more" type="button" data-action="day-list" data-date="${day}" ${publicCal ? `data-public="${publicCal.id}"` : ''}>他${events.length - 3}件</button>` : ''}
      </div>`;
    }).join('')}
  </div>`;
}

function clockPosition(event, day, end) {
  const start = dateObject(day).getTime();
  return Math.max(0, Math.min(1440, (stamp(end ? event.end : event.start) - start) / 60000));
}

function timedTracks(entries, day) {
  const groups = [];
  let group;
  for (const event of entries) {
    const start = clockPosition(event, day);
    const end = Math.min(1440, Math.max(start + 25, clockPosition(event, day, true)));
    if (!group || start >= group.end) {
      group = { end, ends: [], items: [] };
      groups.push(group);
    }
    const available = group.ends.findIndex(last => last <= start);
    const track = available === -1 ? group.ends.length : available;
    group.ends[track] = end;
    group.end = Math.max(group.end, end);
    group.items.push({ event, start, end, track });
  }
  return groups.flatMap(item => item.items.map(entry => ({ ...entry, lanes: item.ends.length })));
}

function weekGrid(date) {
  const dates = daysFrom(weekStart(date), 7);
  const hours = Array.from({ length: 24 }, (_, index) => pad(index) + ':00');
  return `<div class="week-grid" aria-label="週間カレンダー">
    <div class="week-head"><span class="timezone">JST</span>${dates.map((day, index) => `<div class="day-${index} ${day === state.date ? 'selected' : ''}">
      <button class="day-heading" type="button" data-action="day-list" data-date="${day}">${WEEKDAYS[index]}${displayDayLabel(day)}</button>${weather(day)}
      ${HOLIDAYS[day] ? `<span class="holiday">${HOLIDAYS[day]}</span>` : ''}</div>`).join('')}</div>
    <div class="all-day-row"><span>終日</span>${dates.map(day => `<div>${dayEvents(day).filter(event => event.allDay).map(event => eventChip(event)).join('')}</div>`).join('')}</div>
    <div class="week-scroll"><div class="time-grid">
      <div class="time-axis">${hours.map(hour => `<div>${hour}</div>`).join('')}</div>
      ${dates.map(day => {
        const entries = dayEvents(day).filter(event => !event.allDay).sort((a, b) => a.start.localeCompare(b.start));
        const tracks = timedTracks(entries, day);
        return `<div class="time-column ${day === state.date ? 'selected' : ''}">
          ${hours.map(hour => `<a class="time-slot" href="${newHref(day, hour)}" aria-label="${dayText(day)} ${hour}に予定を登録"></a>`).join('')}
          ${tracks.map(({ event, start, end, track, lanes }) => eventChip(event, null, end - start < 45 ? 'time-event short-time-event' : 'time-event',
            `--top:${start / 14.4}%;--length:${(end - start) / 14.4}%;--track:${track * 100 / lanes}%;--width:${100 / lanes}%`)).join('')}
        </div>`;
      }).join('')}
    </div></div>
  </div>`;
}

function navigation(route, utilitiesOnly = false) {
  const active = route.name;
  const unread = notices().filter(notice => notice.unread).length;
  const items = [
    [calendarHref(), 'カレンダー', 'calendar', ['month', 'week', 'new', 'edit', 'event'].includes(active)],
    ['#calendars', 'カレンダー一覧', 'layers', ['calendars', 'calendar-settings'].includes(active)],
    ['#notifications', '通知', 'bell', active === 'notifications'],
    ['#settings', 'ユーザー設定', 'settings', active === 'settings']
  ];
  return `<nav class="main-nav" aria-label="${utilitiesOnly ? '通知とアカウントの設定' : 'メインメニュー'}">${(utilitiesOnly ? items.slice(2) : items).map(([href, label, icon, selected]) => `<a href="${href}" ${selected ? 'aria-current="page"' : ''}><span class="nav-icon icon-${icon}" aria-hidden="true"></span>${label}${icon === 'bell' && unread ? `<span class="count" aria-label="未読${unread}件">${unread}</span>` : ''}</a>`).join('')}</nav>`;
}

function brand() {
  return `<a class="brand" href="${user() ? calendarHref() : '#login'}"><span class="brand-mark" aria-hidden="true"><i></i></span><span>コヨミン</span></a>`;
}

function accountMenu() {
  const person = user();
  return person ? `<details class="account"><summary><span class="avatar" aria-hidden="true">${escapeHtml(person.name.slice(0, 1))}</span>${escapeHtml(person.name)}</summary>
    <div class="account-menu"><a href="#settings">ユーザー設定</a><button type="button" data-action="logout">ログアウト</button></div></details>` : `<a class="button secondary" href="#login">ログイン</a>`;
}

function shell(route, content) {
  if (!user()) return `<header class="topbar public-bar">${brand()}${route.name === 'public' ? accountMenu() : ''}</header>${content}`;
  if (VARIANT === 'e') return `<div class="workspace">
    <aside class="workspace-rail">${brand()}${filterContent(true)}${navigation(route, true)}</aside>
    <div class="workspace-main"><header class="workspace-bar">${workspaceTabs(route)}${accountMenu()}</header>${content}</div>
  </div>`;
  return `<header class="topbar">${brand()}${navigation(route)}${accountMenu()}</header>${content}`;
}

function workspaceTabs(route) {
  const eventTab = ['new', 'edit', 'event'].includes(route.name);
  const settingsTab = route.name === 'calendar-settings';
  const activeLabel = { new: '予定を登録', edit: '予定を編集', event: '予定詳細' };
  const tab = (href, label, selected) => `<a href="${href}" ${selected ? 'aria-current="page"' : ''}>${label}</a>`;
  return `<nav class="workspace-tabs" aria-label="作業タブ">
    ${tab(calendarHref(), 'カレンダー', ['month', 'week'].includes(route.name))}
    ${tab('#calendars', 'カレンダー一覧', route.name === 'calendars')}
    ${eventTab ? tab(location.hash, activeLabel[route.name], true) : ''}
    ${settingsTab ? tab(location.hash, 'カレンダー設定', true) : ''}
  </nav>`;
}

function filterContent(grouped = false) {
  const calendars = joined();
  const check = cal => `<label class="calendar-check" title="${TYPES[cal.type]}">
    <input type="checkbox" data-toggle="calendar" data-id="${cal.id}" ${member(cal.id).visible ? 'checked' : ''}>
    <span class="color-dot" style="--swatch:${colorOf(cal)}"></span>
    <span>${escapeHtml(cal.name)}${grouped ? '' : `<small>${TYPES[cal.type]}</small>`}</span></label>`;
  const lists = grouped ? Object.entries(TYPES).map(([type, label]) => {
    const group = calendars.filter(cal => cal.type === type);
    return group.length ? `<div class="grouped-calendars"><h3>${label}</h3><div class="check-list">${group.map(check).join('')}</div></div>` : '';
  }).join('') : `<div class="check-list">${calendars.map(check).join('')}</div>`;
  return `<div class="filters">
    <section class="calendar-options"><h2>表示するカレンダー</h2>${lists}</section>
    <section class="importance-options"><h2>重要度</h2><div class="priority-options">${[3, 2, 1].map(level => `<label><input type="checkbox" data-toggle="importance" data-id="${level}" ${state.importance.has(level) ? 'checked' : ''}><span>${IMPORTANCE[level]}</span></label>`).join('')}</div></section>
  </div>`;
}

function filterPopup() {
  return `<div class="filter-control">
    <button type="button" class="button filter-trigger" data-action="toggle-filters" aria-expanded="${state.filtersOpen}" aria-controls="filter-popover"><span class="nav-icon icon-layers" aria-hidden="true"></span>表示設定</button>
    <aside class="filter-popover" id="filter-popover" ${state.filtersOpen ? '' : 'hidden'}>${filterContent()}</aside>
  </div>`;
}

function dateToolbar(date, view, publicCal) {
  const title = view === 'month' ? monthText(date) : `${dayText(weekStart(date))}〜${dayText(addDays(weekStart(date), 6))}`;
  const backLabel = view === 'month' ? '前月' : '前週';
  const nextLabel = view === 'month' ? '翌月' : '翌週';
  const pub = publicCal ? ` data-public="${publicCal.id}"` : '';
  return `<div class="date-toolbar">
    <div class="date-heading"><div class="period-nav"><button type="button" data-action="move" data-step="-1"${pub} aria-label="${backLabel}" title="${backLabel}">‹</button><button type="button" data-action="move" data-step="1"${pub} aria-label="${nextLabel}" title="${nextLabel}">›</button></div>
    <button type="button" class="button today" data-action="today"${pub}>今日</button>
    <h1 id="period-title">${title}</h1></div>
    ${publicCal ? '' : `<div class="view-actions">
      ${VARIANT === 'f' ? filterPopup() : ''}
      <div class="view-switch" aria-label="表示期間"><a href="#month?date=${date}" ${view === 'month' ? 'aria-current="true"' : ''}>月</a><a href="#week?date=${date}" ${view === 'week' ? 'aria-current="true"' : ''}>週</a></div>
      <a href="${newHref(date)}" class="button primary"><span class="plus" aria-hidden="true">+</span>予定を作成</a>
    </div>`}
  </div>`;
}

function agenda(date, publicCal) {
  const items = dayEvents(date, publicCal);
  return `<section class="day-agenda" aria-label="選択日の予定">
    <div class="section-heading"><div><p class="overline">選択日の予定</p><h2>${dayText(date)}</h2></div>${!publicCal ? weather(date) : ''}</div>
    <div class="agenda-items">${items.length ? items.map(event => {
      const cal = calendar(event.cal);
      const href = publicCal ? '#public/' + cal.id + '?event=' + event.id + '&on=' + event.start.slice(0, 10) : eventHref(event);
      return `<a class="agenda-item" style="--event-color:${event.color || colorOf(cal)}" href="${href}">
        <span class="agenda-time">${event.allDay ? '終日' : timeText(event.start) + '–' + timeText(event.end)}</span>
        <strong>${escapeHtml(event.title)}</strong>
        <small>${escapeHtml(cal.name)} · 重要度 ${IMPORTANCE[event.imp]}</small>
      </a>`;
    }).join('') : '<p class="empty">表示する予定はありません。</p>'}</div>
    ${publicCal ? '' : `<a class="subtle-link" href="${newHref(date)}">＋ この日に予定を作成</a>`}
  </section>`;
}

function calendarPage(inset = '') {
  const isWeek = state.view === 'week';
  return `<main class="calendar-page" aria-labelledby="period-title">
    ${dateToolbar(state.date, state.view)}
    <div class="calendar-content">
      ${VARIANT === 'd' ? `<aside class="calendar-filters" aria-label="表示設定">${filterContent()}</aside>` : ''}
      <section class="calendar-board" aria-label="${isWeek ? '週表示' : '月表示'}">
        ${isWeek ? weekGrid(state.date) : monthGrid(state.date)}
      </section>
      ${VARIANT === 'd' || VARIANT === 'e' ? `<section class="agenda-panel" id="day-agenda">${inset || agenda(state.date)}</section>` : ''}
    </div>
    ${VARIANT === 'f' ? inset || (state.dayList ? contextPanel(dayText(state.date) + 'の予定', agenda(state.date), '', true) : '') : ''}
  </main>`;
}

function heading(title, note = '', actions = '') {
  return `<div class="page-heading"><div><h1>${title}</h1>${note ? `<p>${note}</p>` : ''}</div>${actions}</div>`;
}

function standardPage(title, content, note = '', actions = '') {
  return `<main class="standard-page">${heading(title, note, actions)}${content}</main>`;
}

function options(values, selected) {
  const entries = Object.entries(values);
  const empty = entries.findIndex(([value]) => value === '');
  if (empty > 0) entries.unshift(...entries.splice(empty, 1));
  return entries.map(([value, label]) => `<option value="${escapeHtml(value)}" ${String(selected) === value ? 'selected' : ''}>${escapeHtml(label)}</option>`).join('');
}

function textInput(name, label, value = '', attributes = '') {
  return `<label class="field"><span>${label}</span><input name="${name}" value="${escapeHtml(value)}" ${attributes}></label>`;
}

function selectInput(name, label, values, selected, attributes = '') {
  return `<label class="field"><span>${label}</span><select name="${name}" ${attributes}>${options(values, selected)}</select></label>`;
}

function submit(label, extra = '') {
  return `<div class="form-actions"><button class="button primary" type="submit">${label}</button>${extra}</div>`;
}

const dateRange = (event, allDay = event.allDay) => {
  const first = dayText(event.start.slice(0, 10));
  const second = event.start.slice(0, 10) === event.end.slice(0, 10) ? '' : dayText(event.end.slice(0, 10));
  return allDay ? [first, second].filter(Boolean).join('〜') + ' 終日' : `${first} ${timeText(event.start)}〜${second ? second + ' ' : ''}${timeText(event.end)}`;
};

function eventInformation(event, publicOnly = false) {
  const cal = calendar(event.cal);
  return `<div class="event-detail">
    <div class="detail-header"><span class="calendar-label"><i class="color-dot" style="--swatch:${event.color || colorOf(cal)}"></i>${escapeHtml(cal.name)}</span>
    <h2>${escapeHtml(event.title)}</h2><p class="event-date">${dateRange(event)}</p></div>
    <dl class="detail-list">
      ${publicOnly ? '' : `<div><dt>重要度</dt><dd>${IMPORTANCE[event.imp]}</dd></div>
      <div><dt>天気</dt><dd>${weather(event.start.slice(0, 10), event) || '予報なし'}</dd></div>
      <div><dt>繰り返し</dt><dd>${REPEAT[event.repeat || 'NONE']}${event.until ? ' · ' + escapeHtml(event.until) + 'まで' : ''}</dd></div>
      <div><dt>リマインダー</dt><dd>${REMIND[event.remind ?? '']}</dd></div>`}
      <div><dt>場所</dt><dd>${escapeHtml(event.loc || '—')}</dd></div><div><dt>メモ</dt><dd class="memo">${escapeHtml(event.memo || '—')}</dd></div>
    </dl>
    ${!publicOnly && canEdit(cal.id) ? `<div class="form-actions"><a class="button primary" href="#edit/${event.id}?date=${event.start.slice(0, 10)}">編集する</a>
    <button class="button danger" type="button" data-action="confirm" data-operation="delete-event" data-id="${event.id}" data-version="${event.version || 0}">削除する</button></div>` : ''}
  </div>`;
}

function eventForm(event, date, time) {
  const available = joined().filter(cal => canEdit(cal.id));
  const actual = event || { cal: available[0]?.id, imp: 2, start: date + ' ' + (time || '09:00'), end: date + ' ' + (time ? pad(Math.min(23, Number(time.slice(0, 2)) + 1)) + (time.startsWith('23') ? ':59' : ':00') : '10:00') };
  const setNames = new Set(state.events.filter(item => item.creator === state.userId && member(item.cal)).map(item => item.title));
  const colors = { '': 'カレンダーの色', ...Object.fromEntries(PALETTE.map((color, index) => [color, ['青', '緑', '青緑', 'グレー', 'オレンジ', '紫', 'ピンク', '赤'][index]])) };
  if (actual.color && !colors[actual.color]) colors[actual.color] = actual.color;
  return `<form class="form-stack" data-form="event" data-id="${event?.id || ''}" data-version="${event?.version || 0}">
    <div class="form-error" role="alert" hidden></div>
    ${selectInput('cal', 'カレンダー', Object.fromEntries(available.map(cal => [cal.id, cal.name])), actual.cal, 'required')}
    ${textInput('title', '予定名', actual.title, 'required maxlength="100" list="event-names"')}
    <datalist id="event-names">${[...setNames].map(title => `<option value="${escapeHtml(title)}"></option>`).join('')}</datalist>
    <label class="inline-check"><input type="checkbox" name="allDay" ${actual.allDay ? 'checked' : ''}> 終日</label>
    <div class="date-fields">
      ${textInput('startDate', '開始日', actual.start.slice(0, 10), 'required type="date" min="1900-01-01" max="2199-12-31"')}
      ${textInput('startTime', '開始時刻', timeText(actual.start), 'required type="time"')}
      ${textInput('endDate', '終了日', actual.end.slice(0, 10), 'required type="date" min="1900-01-01" max="2199-12-31"')}
      ${textInput('endTime', '終了時刻', timeText(actual.end), 'required type="time"')}
    </div>
    <div class="form-columns">${selectInput('color', '色', colors, actual.color || '')}
      <fieldset class="radio-field"><legend>重要度</legend>${[1, 2, 3].map(level => `<label><input type="radio" name="importance" value="${level}" ${actual.imp === level ? 'checked' : ''}>${IMPORTANCE[level]}</label>`).join('')}</fieldset>
    </div>
    <p class="callout" data-public-warning ${calendar(actual.cal)?.type === 'PUBLIC' ? '' : 'hidden'}>住所・メモは公開URLから誰でも閲覧できます。</p>
    <div class="address-help">${textInput('zip', '郵便番号', '', 'inputmode="numeric" placeholder="160-0023" pattern="[0-9]{3}-?[0-9]{4}"')}<button type="button" class="button secondary" data-action="zip">住所を補完</button></div>
    ${textInput('address', '住所', actual.loc, 'maxlength="255"')}
    <div class="form-columns">${selectInput('repeat', '繰り返し', REPEAT, actual.repeat || 'NONE')}${textInput('until', '繰り返しの終了日', actual.until, 'type="date"')}</div>
    ${selectInput('remind', 'リマインダー', REMIND, actual.remind ?? '')}
    <label class="field"><span>メモ</span><textarea name="memo" rows="3" maxlength="2000">${escapeHtml(actual.memo)}</textarea></label>
    ${event?.repeat && event.repeat !== 'NONE' ? '<p class="form-hint">変更はすべての回に反映されます。</p>' : ''}
    ${submit(event ? '変更を保存' : '予定を保存', `<a class="button secondary" href="${event ? eventHref({ ...event, start: date + ' 00:00' }) : calendarHref()}">キャンセル</a>`)}
  </form>`;
}

function authPage(name) {
  const registering = name === 'register';
  const verifying = name === 'verify';
  const context = state.pending;
  const title = verifying ? '認証コード入力' : registering ? '会員登録' : 'ログイン';
  const emailInput = textInput('email', 'メールアドレス', registering ? '' : context?.email || 'taro.yamada@example.com',
    'type="email" required maxlength="255" autocomplete="email"');
  const body = verifying ? `<p class="auth-instructions">${escapeHtml(context.email)} 宛ての6桁の認証コードを入力してください。</p>
    <div class="demo-code">確認用コード <strong>123456</strong></div>
    <form class="form-stack" data-form="verify"><div class="form-error" role="alert" hidden></div>
      ${textInput('code', '認証コード', '', 'required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code"')}
      ${submit('認証する')}
    </form><div class="auth-links"><button class="subtle-link" data-action="resend" type="button">コードを再送する</button>
    <a href="${context.mode === 'email' ? '#settings' : context.mode === 'register' ? '#register' : '#login'}">戻る</a></div>`
    : `<form class="form-stack" data-form="${name}"><div class="form-error" role="alert" hidden></div>
    ${registering ? textInput('name', 'ユーザー名', '', 'required maxlength="50" autocomplete="name"') : ''}
    ${emailInput}${submit('認証コードを送る')}</form>
    <div class="auth-links"><a href="${registering ? '#login' : '#register'}">${registering ? 'ログインへ戻る' : '会員登録へ'}</a>
    ${state.inviteToken ? '' : '<a href="#public/13">公開カレンダーを見る</a>'}</div>`;
  return `<main class="auth-page"><section class="panel auth-panel"><h1>${title}</h1>
    ${!verifying && state.inviteToken ? '<p class="callout">カレンダーの招待に回答するには認証が必要です。</p>' : ''}
    ${body}</section></main>`;
}

function calendarsPage() {
  const controls = `<form class="panel form-stack create-calendar" data-form="create-calendar">
    <h2>カレンダーを作成</h2><div class="form-error" role="alert" hidden></div>
    <div class="create-fields">${textInput('name', 'カレンダー名', '', 'required maxlength="50"')}${selectInput('type', '種類', { SHARED: TYPES.SHARED, PUBLIC: TYPES.PUBLIC }, 'SHARED')}
      ${submit('作成する')}</div></form>`;
  const list = joined().map(cal => {
    const membership = member(cal.id);
    return `<tr><th scope="row"><span class="calendar-label"><i class="color-dot" style="--swatch:${colorOf(cal)}"></i>${escapeHtml(cal.name)}</span></th>
      <td>${TYPES[cal.type]}</td><td>${membership.subscribed ? '購読中' : displayRole(membership.role)}</td>
      <td><label class="table-control"><input data-toggle="calendar" data-id="${cal.id}" type="checkbox" ${membership.visible ? 'checked' : ''}><span>表示</span></label></td>
      <td><input class="color-input" type="color" data-toggle="color" data-id="${cal.id}" value="${colorOf(cal)}" aria-label="${escapeHtml(cal.name)}の表示色"></td>
      <td class="row-links"><a href="#calendar-settings/${cal.id}">設定</a>
      ${cal.type === 'PUBLIC' ? `<a href="#public/${cal.id}">公開ページ</a>` : ''}
      ${membership.role === 'OWNER' ? '' : `<button class="subtle-link" type="button" data-action="confirm" data-operation="leave" data-id="${cal.id}">${membership.subscribed ? '購読解除' : '退出'}</button>`}</td></tr>`;
  }).join('');
  return standardPage('カレンダー一覧', `<section class="panel table-panel"><table>
    <thead><tr><th>カレンダー</th><th>種類</th><th>権限</th><th>重ね表示</th><th>表示色</th><th>操作</th></tr></thead>
    <tbody>${list}</tbody></table></section>${controls}`, '参加中のカレンダーと重ね表示を管理できます。');
}

function calendarSettingsPage(cal) {
  const membership = member(cal.id);
  const owner = membership.role === 'OWNER';
  const placeField = membership.subscribed && cal.type === 'PUBLIC' ? '' : textInput('place', '天気用デフォルト住所', cal.place, 'maxlength="255"');
  const base = owner ? `<form class="panel form-stack" data-form="calendar-settings" data-id="${cal.id}"><h2>基本設定</h2>
    <div class="form-error" role="alert" hidden></div>
    ${textInput('name', 'カレンダー名', cal.name, 'required maxlength="50"')}
    ${cal.type === 'PERSONAL' ? selectInput('type', '種類', { PERSONAL: TYPES.PERSONAL, SHARED: TYPES.SHARED }, 'PERSONAL') : `<p class="read-value"><strong>種類</strong>${TYPES[cal.type]}</p>`}
    ${cal.type === 'PERSONAL' ? '<p class="form-hint">プライベート共有に変更すると、新しい個人カレンダーが作られます。</p>' : ''}
    ${textInput('description', '説明', cal.description, 'maxlength="255"')}
    ${placeField ? `<div class="address-help">${textInput('zip', '郵便番号', '', 'inputmode="numeric" placeholder="160-0023" pattern="[0-9]{3}-?[0-9]{4}"')}<button type="button" class="button secondary" data-action="zip">住所を補完</button></div>${placeField}` : ''}
    ${submit('変更を保存')}</form>` : `<section class="panel"><h2>基本設定</h2><dl class="detail-list">
      <div><dt>種類</dt><dd>${TYPES[cal.type]}</dd></div><div><dt>説明</dt><dd>${escapeHtml(cal.description || '—')}</dd></div>
      ${placeField ? `<div><dt>天気用デフォルト住所</dt><dd>${escapeHtml(cal.place || '—')}</dd></div>` : ''}
    </dl></section>`;
  const people = state.memberships.filter(item => item.cal === cal.id);
  const canShowMembers = cal.type !== 'PERSONAL' && (cal.type !== 'PUBLIC' || owner);
  const peopleSection = canShowMembers ? `<section class="panel"><h2>メンバー</h2><ul class="member-list">${people.map(item => {
    const person = state.users.find(person => person.id === item.user);
    return `<li><div><strong>${escapeHtml(person.name)}</strong><small>${item.subscribed ? '購読中' : displayRole(item.role)}</small></div>
      ${owner && item.role !== 'OWNER' ? `<div class="row-links">
      ${item.subscribed ? '' : `<label><span class="sr-only">${escapeHtml(person.name)}の権限</span><select data-toggle="member-role" data-cal="${cal.id}" data-id="${person.id}">${options({ EDITOR: '編集者', VIEWER: '閲覧者' }, item.role)}</select></label>`}
      <button class="subtle-link" type="button" data-action="confirm" data-operation="transfer" data-id="${cal.id}" data-user="${person.id}">譲渡</button>
      <button class="subtle-link" type="button" data-action="confirm" data-operation="remove-member" data-id="${cal.id}" data-user="${person.id}">外す</button></div>` : ''}
    </li>`;
  }).join('')}</ul></section>` : '';
  const pending = state.invitations.filter(item => item.cal === cal.id && item.status === 'PENDING');
  const invite = owner && cal.type === 'SHARED' ? `<section class="panel"><h2>メンバーの招待</h2>
    <form class="form-stack" data-form="invite" data-id="${cal.id}"><div class="form-error" role="alert" hidden></div>
      ${textInput('email', '招待先メールアドレス', '', 'type="email" required maxlength="255"')}
      ${selectInput('role', '権限', { EDITOR: '編集者', VIEWER: '閲覧者' }, 'VIEWER')}${submit('招待する')}</form>
    <h3>承諾待ち</h3>${pending.length ? `<ul class="member-list">${pending.map(item => `<li><div><strong>${escapeHtml(item.email)}</strong><small>${displayRole(item.role)} · ${item.expiry}まで</small></div>
      <div class="row-links"><a href="#invitation/${item.token}">招待リンク</a><button class="subtle-link" type="button" data-action="confirm" data-operation="revoke" data-token="${item.token}">取り消し</button></div></li>`).join('')}</ul>` : '<p class="empty">承諾待ちの招待はありません。</p>'}</section>` : '';
  const publicLink = cal.type === 'PUBLIC' ? `<section class="panel"><h2>公開URL</h2><a class="public-link" href="#public/${cal.id}">${escapeHtml(location.href.split('#')[0] + '#public/' + cal.id)}</a></section>` : '';
  const remove = owner && cal.type !== 'PERSONAL' ? `<section class="panel"><h2>カレンダーを削除</h2><button class="button danger" type="button" data-action="confirm" data-operation="delete-calendar" data-id="${cal.id}">削除する</button></section>` : '';
  return standardPage('カレンダー設定', `<div class="settings-columns"><div>${base}${publicLink}${remove}</div><div>${peopleSection}${invite}</div></div>`, escapeHtml(cal.name), '<a class="button secondary" href="#calendars">一覧に戻る</a>');
}

function invitationPage() {
  const invite = state.invitations.find(item => item.token === state.inviteToken);
  const cal = calendar(invite?.cal);
  if (!invite || !cal || invite.status !== 'PENDING' || invite.expiry < TODAY)
    return errorPage('404');
  if (invite.email !== user().email) return errorPage('403');
  return standardPage('招待の承諾', `<section class="panel narrow">
    <p>カレンダーへの招待が届いています。</p><h2>${escapeHtml(cal.name)}</h2>
    <dl class="detail-list"><div><dt>参加後の権限</dt><dd>${displayRole(invite.role)}</dd></div><div><dt>回答期限</dt><dd>${invite.expiry}</dd></div></dl>
    <div class="form-actions"><button type="button" class="button primary" data-action="invite-reply" data-answer="ACCEPTED">承諾する</button>
    <button type="button" class="button secondary" data-action="invite-reply" data-answer="DECLINED">辞退する</button></div></section>`);
}

function publicPage(cal, route) {
  const chosen = route.query.get('date');
  const date = validDate(chosen) ? chosen : state.publicDate || TODAY;
  state.publicDate = date;
  const occurrence = route.query.get('on');
  const event = validDate(occurrence) && dayEvents(occurrence, cal).find(item => item.id === Number(route.query.get('event')));
  const actions = user() ? (member(cal.id) ? `<a class="button secondary" href="#calendars">${member(cal.id).subscribed ? '購読中 · 一覧へ' : '参加中 · 一覧へ'}</a>` :
    `<button class="button primary" type="button" data-action="subscribe" data-id="${cal.id}">購読する</button>`) : '';
  const day = route.query.get('day');
  return `<main class="public-page">${heading(escapeHtml(cal.name), escapeHtml(cal.description || TYPES.PUBLIC), actions)}
    ${event ? `<section class="panel public-detail" id="public-detail">${eventInformation(event, true)}
      <a href="#public/${cal.id}?date=${date}" class="button secondary">予定詳細を閉じる</a></section>` : ''}
    ${dateToolbar(date, 'month', cal)}<section class="calendar-board">${monthGrid(date, cal)}</section>
    ${validDate(day) ? `<div id="day-agenda">${agenda(day, cal)}</div>` : ''}</main>`;
}

function notificationPage() {
  const list = notices().sort((a, b) => b.at.localeCompare(a.at));
  return `<section class="notifications panel">${list.length ? `<div class="section-heading"><p>${list.filter(item => item.unread).length}件の未読</p>
    <button class="button secondary" data-action="read-all" type="button" ${list.some(item => item.unread) ? '' : 'disabled'}>すべて既読にする</button></div>
    <ul class="notice-list">${list.map(notice => `<li class="${notice.unread ? 'unread' : ''}"><span class="notice-marker" aria-hidden="true"></span><div>
      <div class="notice-meta">${noticeNames[notice.type]} · <time>${escapeHtml(notice.at)}</time>${notice.unread ? ' · 未読' : ''}</div>
      <p>${escapeHtml(notice.msg)}</p><div class="row-links">
        ${notice.token || notice.ev ? `<button class="subtle-link" type="button" data-action="notice-open" data-id="${notice.id}">${notice.token ? '招待を確認' : '予定を確認'}</button>` : ''}
        ${notice.unread ? `<button class="subtle-link" type="button" data-action="read-one" data-id="${notice.id}">既読にする</button>` : ''}</div>
    </div></li>`).join('')}</ul>` : '<p class="empty">通知はありません。</p>'}</section>`;
}

function userSettingsPage() {
  const person = user();
  const owned = joined().filter(cal => cal.type !== 'PERSONAL' && member(cal.id).role === 'OWNER');
  return standardPage('ユーザー設定', `<div class="settings-columns"><div>
    <form class="panel form-stack" data-form="user-settings"><h2>表示と通知</h2><div class="form-error" role="alert" hidden></div>
      ${textInput('name', 'ユーザー名', person.name, 'required maxlength="50" autocomplete="name"')}
      ${textInput('days', '天気の表示日数', person.days, 'type="number" min="1" max="14" required')}
      ${selectInput('notify', '重要な予定のメール通知', { '': 'メール通知しない', 3: '高のみ', 2: '中以上', 1: 'すべて' }, person.notify)}
      ${submit('変更を保存')}</form>
    <form class="panel form-stack" data-form="change-email"><h2>メールアドレス変更</h2><div class="form-error" role="alert" hidden></div>
      <p class="read-value"><strong>現在のアドレス</strong>${escapeHtml(person.email)}</p>
      ${textInput('email', '新しいメールアドレス', '', 'type="email" required maxlength="255"')}${submit('認証コードを送る')}</form>
    </div><div><section class="panel"><h2>退会</h2>
      ${owned.length ? `<p>オーナーのカレンダーがあります。引き継ぐ場合は、カレンダー設定からオーナーを譲渡してください。</p><ul>${owned.map(cal => `<li><a href="#calendar-settings/${cal.id}">${escapeHtml(cal.name)}</a></li>`).join('')}</ul>` : ''}
      <button type="button" class="button danger" data-action="confirm" data-operation="withdraw">退会する</button>
    </section></div></div>`);
}

function errorPage(code) {
  const copy = {
    403: ['アクセスできません', 'この画面を表示する権限がありません。'],
    404: ['ページが見つかりません', 'リンクが無効か、予定またはカレンダーが削除された可能性があります。'],
    409: ['変更が競合しました', '最新の情報を表示してから、もう一度操作してください。'],
    500: ['処理に失敗しました', '時間をおいてから、もう一度お試しください。']
  };
  const [title, message] = copy[code] || copy[404];
  return `<main class="error-page"><section class="panel narrow"><p class="error-code">${copy[code] ? code : '404'}</p>
    <h1>${title}</h1><p>${message}</p><a class="button primary" href="${user() ? calendarHref() : '#login'}">${user() ? 'カレンダーに戻る' : 'ログインに戻る'}</a></section></main>`;
}

function inlineWork(title, content) {
  return `<div class="inline-work"><div class="inset-heading"><h1 data-screen-heading>${title}</h1>
    <a class="button secondary" href="${calendarHref()}">カレンダーに戻る</a></div><div class="inset-body">${content}</div></div>`;
}

function contextPanel(title, content, back, day = false) {
  const close = day ? '<button class="icon-button" type="button" data-action="close-context" aria-label="閉じる">×</button>'
    : `<a class="icon-button" href="${back}" aria-label="閉じる">×</a>`;
  return `<section class="context-panel" id="context-panel" data-back="${back}" aria-labelledby="context-title">
    <div class="context-heading"><h2 id="context-title" data-screen-heading>${title}</h2>${close}</div>
    <div class="context-body">${content}</div>
  </section>`;
}

function calendarAnchor() {
  const anchor = state.contextAnchor;
  if (anchor?.href) {
    const link = [...app.querySelectorAll('.calendar-page a[href]')].find(link => !link.closest('.context-panel') && link.getAttribute('href') === anchor.href);
    if (link) return link;
  }
  if (anchor?.date) {
    const day = app.querySelector(`.day-open[data-date="${anchor.date}"], .day-heading[data-date="${anchor.date}"]`);
    if (day) return day;
  }
  return app.querySelector('.date-toolbar .primary');
}

function placeContext() {
  const panel = app.querySelector('.context-panel');
  if (!panel) return;
  const anchor = calendarAnchor();
  if (!anchor) return;
  const target = anchor.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  const panelHeight = panel.offsetHeight;
  const panelWidth = panel.offsetWidth;
  const gap = 10;
  const toolbar = anchor.closest('.date-toolbar');
  const side = toolbar ? 'below' : target.right + gap + panelWidth <= width - gap ? 'right' : target.left >= panelWidth + 2 * gap ? 'left' : 'below';
  const x = side === 'right' ? target.right + gap : side === 'left' ? target.left - panelWidth - gap : target.right - panelWidth;
  const y = side === 'below' ? target.bottom + gap : target.top - 12;
  const top = Math.max(gap, Math.min(y, height - panelHeight - gap));
  panel.style.left = Math.max(gap, Math.min(x, width - panelWidth - gap)) + 'px';
  panel.style.top = top + 'px';
  panel.style.setProperty('--pointer-top', Math.max(16, Math.min(target.top + target.height / 2 - top, panelHeight - 16)) + 'px');
  panel.dataset.side = side;
}

function setFilterPopup(open) {
  state.filtersOpen = open;
  const trigger = app.querySelector('.filter-trigger');
  trigger?.setAttribute('aria-expanded', String(open));
  const popup = app.querySelector('#filter-popover');
  if (popup) popup.hidden = !open;
}

function refreshCalendarFilters() {
  const board = app.querySelector('.calendar-page .calendar-board');
  if (!board && VARIANT === 'e') return;
  if (!board || !app.querySelector('[data-form="event"]')) {
    render();
    return;
  }
  // 表示条件だけを反映し、編集中の予定フォームは組み直さない。
  const scroll = board.querySelector('.week-scroll')?.scrollTop;
  board.innerHTML = state.view === 'week' ? weekGrid(state.date) : monthGrid(state.date);
  if (scroll !== undefined) board.querySelector('.week-scroll').scrollTop = scroll;
  placeContext();
}

function eventScreen(route) {
  const writing = route.name !== 'event';
  const existing = state.events.find(event => event.id === Number(route.id));
  if (route.name !== 'new' && !existing) return { content: errorPage('404'), screen: 'S-14' };
  const cal = calendar(existing?.cal);
  if ((existing && !member(cal.id)) || (route.name === 'edit' && !canEdit(cal.id)) || (!existing && !joined().some(item => canEdit(item.id)))) {
    return { content: errorPage('403'), screen: 'S-14' };
  }
  const chosen = route.query.get('date');
  const date = validDate(chosen) ? chosen : existing?.start.slice(0, 10) || state.date;
  const maybeTime = route.query.get('time') || '';
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(maybeTime) ? maybeTime : '';
  const current = existing && (occurrencesForDay(date, [existing])[0] || existing);
  const content = writing ? eventForm(existing, date, time) : eventInformation(current);
  const title = route.name === 'new' ? '予定を登録' : writing ? '予定を編集' : '予定詳細';
  const close = `<a class="button secondary" href="${calendarHref()}">カレンダーに戻る</a>`;
  const result = VARIANT === 'd' ? calendarPage(inlineWork(title, content))
    : VARIANT === 'e' ? standardPage(title, `<div class="panel event-page">${content}</div>`, '', close)
    : calendarPage(contextPanel(title, content, calendarHref()));
  return { content: result, screen: writing ? 'S-06' : 'S-07' };
}

function render() {
  const route = readRoute();
  if (route.name === 'invitation' && route.id) {
    state.inviteToken = route.id;
    go('#invitation', true);
    return;
  }
  const open = ['login', 'register', 'verify', 'public', 'error'];
  if (!open.includes(route.name) && !user()) {
    go('#login', true);
    return;
  }
  if (route.name === 'verify' && (!state.pending || (state.pending.mode === 'email' && !user()))) {
    go('#login', true);
    return;
  }
  let content;
  let screen;
  switch (route.name) {
    case 'login': case 'register': case 'verify':
      content = authPage(route.name);
      screen = { login: 'S-01', verify: 'S-02', register: 'S-03' }[route.name];
      break;
    case 'month': case 'week': {
      state.view = route.name;
      const date = route.query.get('date');
      if (validDate(date)) state.date = date;
      content = calendarPage();
      screen = state.view === 'month' ? 'S-04' : 'S-05';
      break;
    }
    case 'new': case 'edit': case 'event':
      ({ content, screen } = eventScreen(route));
      break;
    case 'calendars':
      content = calendarsPage();
      screen = 'S-08';
      break;
    case 'calendar-settings': {
      const cal = calendar(route.id);
      const visible = cal && member(cal.id);
      content = visible ? calendarSettingsPage(cal) : errorPage(cal ? '403' : '404');
      screen = visible ? 'S-09' : 'S-14';
      break;
    }
    case 'invitation': {
      content = invitationPage();
      screen = content.includes('class="error-page"') ? 'S-14' : 'S-10';
      break;
    }
    case 'public': {
      const cal = calendar(route.id);
      content = cal?.type === 'PUBLIC' ? publicPage(cal, route) : errorPage('404');
      screen = cal?.type === 'PUBLIC' ? 'S-11' : 'S-14';
      break;
    }
    case 'notifications':
      content = standardPage('通知一覧', notificationPage());
      screen = 'S-12';
      break;
    case 'settings':
      content = userSettingsPage();
      screen = 'S-13';
      break;
    default:
      content = errorPage(route.name === 'error' ? route.id : '404');
      screen = 'S-14';
  }

  const priorScreen = app.dataset.activeScreen;
  const priorContext = app.querySelector('.context-panel');
  const previousScroll = app.querySelector('.week-scroll')?.scrollTop;
  const focus = document.activeElement?.dataset;
  const banner = state.flash ? `<div class="status-message" aria-hidden="true">${escapeHtml(state.flash)}</div>` : '';
  app.dataset.activeScreen = screen;
  app.innerHTML = shell(route, banner + content);
  document.querySelector('#announcer').textContent = state.flash;
  state.flash = '';
  const scroller = app.querySelector('.week-scroll');
  if (scroller) scroller.scrollTop = previousScroll ?? scroller.querySelector('.time-slot').offsetHeight * 8;
  updateEventForm();
  placeContext();
  const context = app.querySelector('.context-panel');
  if (focus?.toggle) {
    [...app.querySelectorAll('[data-toggle]')].find(item => item.dataset.toggle === focus.toggle && item.dataset.id === focus.id)?.focus();
  } else if (priorContext && !context && ['S-04','S-05'].includes(screen)) {
    calendarAnchor()?.focus({ preventScroll: true });
  } else if ((context && !priorContext) || (priorScreen && priorScreen !== screen)) {
    const title = app.querySelector('[data-screen-heading], main h1:not(#period-title)') || app.querySelector('main h1');
    title?.setAttribute('tabindex', '-1');
    title?.focus({ preventScroll: true });
    if (VARIANT === 'd' && ['S-06', 'S-07'].includes(screen)) {
      title?.scrollIntoView({ block: 'nearest' });
    } else if (!context) {
      window.scrollTo(0, 0);
    }
  }
}

function updateEventForm() {
  const form = app.querySelector('[data-form="event"]');
  if (!form) return;
  const { allDay, startTime, endTime, repeat, until, cal } = form.elements;
  for (const field of [startTime, endTime]) {
    field.disabled = allDay.checked;
    field.closest('label').hidden = allDay.checked;
  }
  until.disabled = repeat.value === 'NONE';
  until.closest('label').hidden = until.disabled;
  form.querySelector('[data-public-warning]').hidden = calendar(cal.value)?.type !== 'PUBLIC';
}

function showFormError(form, message) {
  const box = form.querySelector('.form-error');
  if (!box) return;
  box.textContent = message;
  box.hidden = !message;
}

function startVerification(mode, email, name = '') {
  state.pending = { mode, email, name, attempts: 0, sends: 1, started: Date.now(), time: Date.now() };
  go('#verify');
}

function addNotice(userId, type, msg, link = {}) {
  state.notices.push({ id: state.noticeVersion++, user: userId, type, msg, unread: true, fresh: true, at: NOW.replace('T', ' '), ...link });
}

function peekNotification() {
  const next = notices().find(notice => notice.fresh && notice.unread);
  if (!next) return;
  next.fresh = false;
  const popup = document.createElement('aside');
  popup.className = 'notice-peek';
  popup.setAttribute('aria-label', '新しい通知');
  popup.innerHTML = `<strong>${noticeNames[next.type]}</strong><p>${escapeHtml(next.msg)}</p>
    <a href="#notifications">通知一覧を開く</a><button class="icon-button" type="button" data-action="close-peek" aria-label="閉じる">×</button>`;
  app.append(popup);
}

function verify(form, code) {
  const pending = state.pending;
  const reject = message => showFormError(form, message);
  if (Date.now() - pending.time > 600000) return reject('認証コードの有効期限が切れています。再送してください。');
  if (pending.attempts >= 5) return reject('試行回数の上限に達しました。再送してください。');
  if (code !== '123456') {
    pending.attempts++;
    return reject(pending.attempts === 5 ? '試行回数の上限に達しました。再送してください。' : '認証コードが一致しません。');
  }
  if (pending.mode === 'email') {
    if (state.users.some(person => person.email === pending.email && person.id !== state.userId)) return reject('メールアドレスを変更できませんでした。');
    user().email = pending.email;
    state.pending = null;
    tell('メールアドレスを変更しました。');
    go('#settings');
    return;
  }
  if (pending.mode === 'register') {
    if (state.users.some(person => person.email === pending.email)) return reject('登録手続きを完了できませんでした。');
    const id = Math.max(...state.users.map(person => person.id)) + 1;
    state.users.push({ id, name: pending.name, email: pending.email, days: 14, notify: '3' });
    state.userId = id;
    createCalendar('マイカレンダー', 'PERSONAL');
    tell('会員登録が完了しました。');
  } else {
    const person = state.users.find(person => person.email === pending.email && !person.withdrawn);
    if (!person) return reject('ログインできませんでした。メールアドレスを確認してください。');
    state.userId = person.id;
    if (!joined().some(cal => cal.type === 'PERSONAL')) createCalendar('マイカレンダー', 'PERSONAL');
    tell('ログインしました。');
  }
  state.pending = null;
  state.date = TODAY;
  state.view = 'month';
  state.importance = new Set([1, 2, 3]);
  state.dayList = false;
  state.filtersOpen = false;
  go(state.inviteToken ? '#invitation' : calendarHref());
}

function notifyEvent(event, verb, calId = event.cal) {
  if (calendar(calId)?.type !== 'SHARED') return;
  state.memberships.filter(item => item.cal === calId && item.user !== state.userId && !item.subscribed).forEach(item => {
    addNotice(item.user, 'EVENT_CHANGED', `${user().name}さんが「${event.title}」を${verb}しました。`, verb === '削除' ? {} : { ev: event.id, occ: event.start.slice(0, 10) });
  });
}

function saveEvent(form, data) {
  const existing = state.events.find(item => item.id === Number(form.dataset.id));
  if (form.dataset.id && (!existing || (existing.version || 0) !== Number(form.dataset.version))) return error('409');
  if (!canEdit(data.cal) || (existing && !canEdit(existing.cal))) return error('403');
  if (!data.title.trim()) return showFormError(form, '予定名を入力してください。');
  if (!validDate(data.startDate) || !validDate(data.endDate)) return showFormError(form, '開始日と終了日を入力してください。');
  const start = data.startDate + ' ' + (data.allDay ? '00:00' : data.startTime);
  const end = data.endDate + ' ' + (data.allDay ? '23:59' : data.endTime);
  const duration = stamp(end) - stamp(start);
  const sameMonthNext = new Date(Date.UTC(Number(data.startDate.slice(0, 4)), Number(data.startDate.slice(5, 7)), dayNumber(data.startDate)));
  const limit = { NONE: 366, DAILY: 1, WEEKLY: 7, MONTHLY: dayDiff(iso(sameMonthNext), data.startDate) }[data.repeat];
  if (duration < 0 || duration >= limit * DAY) return showFormError(form, '終了は開始以降にし、予定の長さは1年以内かつ繰り返し間隔より短くしてください。');
  if (data.until && data.until < data.startDate) return showFormError(form, '繰り返しの終了日は開始日以降にしてください。');
  const municipality = Object.values(ZIP_CODES).find(place => data.address.startsWith(place));
  const muni = municipality?.match(/^(.+?(?:市.+?区|区))/)?.[1] || (existing?.loc === data.address ? existing?.muni : '');
  const updated = {
    id: existing?.id || ++state.eventVersion, cal: Number(data.cal), creator: existing?.creator || state.userId,
    title: data.title.trim(), start, end, allDay: Boolean(data.allDay), color: data.color, imp: Number(data.importance),
    loc: data.address.trim(), muni, memo: data.memo.trim(), repeat: data.repeat, until: data.until || '',
    remind: data.remind, version: (existing?.version || 0) + 1
  };
  if (existing) {
    if (existing.cal !== updated.cal) notifyEvent(existing, '削除');
    Object.assign(existing, updated);
  } else state.events.push(updated);
  notifyEvent(updated, existing ? '変更' : '追加');
  state.date = data.startDate;
  tell(existing ? '予定を更新しました。' : '予定を登録しました。');
  go(calendarHref());
}

function handleSubmit(event) {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const action = form.dataset.form;
  const email = data.email?.trim().toLowerCase();
  const cal = calendar(form.dataset.id);
  const name = data.name?.trim();
  showFormError(form, '');
  if (['register', 'create-calendar', 'calendar-settings', 'user-settings'].includes(action) && !name) return showFormError(form, '名前を入力してください。');
  switch (action) {
    case 'login': case 'register':
      startVerification(action, email, name);
      break;
    case 'verify':
      verify(form, data.code);
      break;
    case 'event':
      saveEvent(form, data);
      break;
    case 'create-calendar': {
      const created = createCalendar(name, data.type);
      tell('カレンダーを作成しました。');
      go('#calendar-settings/' + created.id);
      break;
    }
    case 'calendar-settings':
      if (member(cal.id)?.role !== 'OWNER') return error('403');
      Object.assign(cal, { name, description: data.description.trim(), place: data.place.trim() });
      if (cal.type === 'PERSONAL' && data.type === 'SHARED') {
        cal.type = 'SHARED';
        createCalendar('マイカレンダー', 'PERSONAL');
      }
      tell('カレンダー設定を保存しました。');
      render();
      break;
    case 'invite': {
      if (member(cal.id)?.role !== 'OWNER' || cal.type !== 'SHARED') return error('403');
      const recipient = state.users.find(person => person.email === email && !person.withdrawn);
      if (recipient && member(cal.id, recipient.id)) return showFormError(form, 'このユーザーはすでに参加しています。');
      if (state.invitations.some(item => item.cal === cal.id && item.email === email && item.status === 'PENDING')) return showFormError(form, 'このアドレスへの招待は承諾待ちです。');
      const token = 'demo-' + (state.invitations.length + 1);
      state.invitations.push({ token, cal: cal.id, email, role: data.role, expiry: addDays(TODAY, 7), status: 'PENDING' });
      if (recipient) addNotice(recipient.id, 'INVITATION', `${user().name}さんから「${cal.name}」への招待が届きました。`, { token });
      tell('招待リンクを作成しました。');
      render();
      break;
    }
    case 'user-settings':
      Object.assign(user(), { name, days: Number(data.days), notify: data.notify });
      tell('ユーザー設定を保存しました。');
      render();
      break;
    case 'change-email':
      if (email === user().email) return showFormError(form, '現在と異なるメールアドレスを入力してください。');
      startVerification('email', email);
      break;
  }
}

const confirmationText = {
  'delete-event': ['予定を削除しますか？', '繰り返し予定の場合、すべての回が削除されます。', '削除する'],
  'delete-calendar': ['カレンダーを削除しますか？', 'このカレンダーの予定と未承諾の招待も削除されます。', '削除する'],
  'leave': ['カレンダーから外れますか？', '重ね表示とカレンダー一覧から外れます。', '確定する'],
  'transfer': ['オーナー権限を譲渡しますか？', '譲渡後のあなたの権限は編集者になります。', '譲渡する'],
  'remove-member': ['メンバーを外しますか？', 'このカレンダーの一覧から外れます。', '外す'],
  'revoke': ['招待を取り消しますか？', '発行済みの招待リンクが無効になります。', '取り消す'],
  'withdraw': ['退会しますか？', '自身がオーナーのカレンダーも削除されます。事前に引き継ぐ場合はカレンダー設定をご利用ください。', '退会する']
};

function askConfirmation(control) {
  const [title, copy, label] = confirmationText[control.dataset.operation];
  const dialog = document.createElement('dialog');
  dialog.className = 'confirm-dialog';
  dialog.setAttribute('aria-labelledby', 'confirm-title');
  dialog.innerHTML = `<h2 id="confirm-title">${title}</h2><p>${copy}</p><form method="dialog" class="form-actions">
    <button value="cancel" class="button secondary" autofocus>キャンセル</button><button value="confirm" class="button danger">${label}</button>
  </form>`;
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (dialog.returnValue === 'confirm') confirmOperation(control.dataset);
  });
  app.append(dialog);
  dialog.showModal();
}

function removeCalendar(id) {
  state.calendars = state.calendars.filter(cal => cal.id !== id);
  state.events = state.events.filter(event => event.cal !== id);
  state.memberships = state.memberships.filter(item => item.cal !== id);
  state.invitations.filter(item => item.cal === id && item.status === 'PENDING').forEach(item => { item.status = 'REVOKED'; });
}

function logout() {
  state.userId = null;
  state.pending = null;
  state.inviteToken = null;
  go('#login');
}

function confirmOperation(data) {
  const id = Number(data.id);
  const membership = member(id);
  const invite = state.invitations.find(item => item.token === data.token);
  switch (data.operation) {
    case 'delete-event': {
      const event = state.events.find(item => item.id === id);
      if (!event || (event.version || 0) !== Number(data.version)) return error('409');
      if (!canEdit(event.cal)) return error('403');
      notifyEvent(event, '削除');
      state.events = state.events.filter(item => item.id !== id);
      tell('予定を削除しました。');
      go(calendarHref());
      return;
    }
    case 'delete-calendar':
      if (membership?.role !== 'OWNER' || calendar(id).type === 'PERSONAL') return error('403');
      removeCalendar(id);
      tell('カレンダーを削除しました。');
      go('#calendars');
      return;
    case 'leave':
      if (!membership || membership.role === 'OWNER') return error('403');
      state.memberships = state.memberships.filter(item => item !== membership);
      tell(membership.subscribed ? '購読を解除しました。' : 'カレンダーから退出しました。');
      break;
    case 'transfer': {
      const recipient = member(id, Number(data.user));
      if (membership?.role !== 'OWNER' || !recipient || recipient === membership || calendar(id).type === 'PERSONAL') return error('403');
      membership.role = 'EDITOR';
      recipient.role = 'OWNER';
      recipient.subscribed = false;
      tell('オーナー権限を譲渡しました。');
      break;
    }
    case 'remove-member': {
      const removed = member(id, Number(data.user));
      if (membership?.role !== 'OWNER' || !removed || removed === membership) return error('403');
      state.memberships = state.memberships.filter(item => item !== removed);
      tell('メンバーを外しました。');
      break;
    }
    case 'revoke':
      if (!invite || member(invite.cal)?.role !== 'OWNER' || invite.status !== 'PENDING') return error('403');
      invite.status = 'REVOKED';
      tell('招待を取り消しました。');
      break;
    case 'withdraw': {
      const person = user();
      joined().filter(cal => member(cal.id).role === 'OWNER').forEach(cal => removeCalendar(cal.id));
      state.memberships = state.memberships.filter(item => item.user !== person.id);
      Object.assign(person, { email: 'withdrawn+' + person.id + '@invalid', withdrawn: true });
      tell('退会しました。');
      logout();
      return;
    }
  }
  render();
}

function handleClick(event) {
  const link = event.target.closest('a[href]');
  if (link && VARIANT === 'f' && /^#(?:new|event|edit)(?:[/?]|$)/.test(link.getAttribute('href'))) {
    state.dayList = false;
    if (!link.closest('.context-panel')) {
      const href = link.getAttribute('href');
      const date = link.closest('.day-cell')?.dataset.date;
      state.contextAnchor = { href, date };
      state.filtersOpen = false;
    }
  }
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, date, id, step, answer } = control.dataset;
  const publicId = control.dataset.public;
  switch (action) {
    case 'today': case 'move': {
      let destination = publicId ? state.publicDate : state.date;
      if (action === 'today') destination = TODAY;
      else if (publicId || state.view === 'month') {
        const next = new Date(Date.UTC(Number(destination.slice(0, 4)), Number(destination.slice(5, 7)) - 1 + Number(step), 1));
        if (!validDate(iso(next))) return;
        destination = iso(next);
      } else destination = addDays(destination, Number(step) * 7);
      state.dayList = false;
      go(publicId ? '#public/' + publicId + '?date=' + destination : '#' + state.view + '?date=' + destination);
      break;
    }
    case 'day-list':
      if (publicId) {
        go('#public/' + publicId + '?date=' + state.publicDate + '&day=' + date);
      } else {
        state.dayList = VARIANT === 'f' ? date !== state.date || !state.dayList : true;
        state.date = date;
        state.contextAnchor = { date };
        state.filtersOpen = false;
        go(calendarHref());
        if (VARIANT === 'd') requestAnimationFrame(() => {
          const agenda = document.querySelector('#day-agenda h2');
          agenda?.setAttribute('tabindex', '-1');
          agenda?.focus({ preventScroll: true });
          agenda?.scrollIntoView({ block: 'nearest' });
        });
      }
      break;
    case 'close-context':
      state.dayList = false;
      render();
      break;
    case 'toggle-filters':
      if (state.dayList) {
        state.dayList = false;
        state.filtersOpen = true;
        render();
      } else setFilterPopup(!state.filtersOpen);
      app.querySelector('.filter-trigger')?.focus();
      break;
    case 'logout':
      logout();
      break;
    case 'resend': {
      const pending = state.pending;
      if (Date.now() - pending.started > 600000) {
        pending.sends = 0;
        pending.started = Date.now();
      }
      if (pending.sends >= 3) return showFormError(app.querySelector('[data-form="verify"]'), '再送回数の上限に達しました。10分後にお試しください。');
      pending.sends++;
      pending.attempts = 0;
      pending.time = Date.now();
      tell('デモ用の認証コードを再表示しました。');
      render();
      break;
    }
    case 'zip': {
      const form = control.closest('form');
      const zip = form.elements.zip.value.replaceAll('-', '');
      const address = ZIP_CODES[zip];
      if (!address) return showFormError(form, 'デモで補完できる郵便番号の例は160-0023です。住所は手入力もできます。');
      showFormError(form, '');
      const field = form.elements.address || form.elements.place;
      field.value = address;
      field.focus();
      break;
    }
    case 'confirm':
      askConfirmation(control);
      break;
    case 'invite-reply': {
      const invite = state.invitations.find(item => item.token === state.inviteToken);
      const cal = calendar(invite?.cal);
      if (!invite || !cal || invite.status !== 'PENDING' || invite.email !== user().email) return error('403');
      invite.status = answer;
      if (answer === 'ACCEPTED' && !member(cal.id)) createMembership(cal, state.userId, invite.role);
      notices().filter(notice => notice.token === invite.token).forEach(notice => { notice.unread = false; });
      state.inviteToken = null;
      tell(answer === 'ACCEPTED' ? '招待を承諾しました。' : '招待を辞退しました。');
      go(calendarHref());
      break;
    }
    case 'subscribe': {
      const cal = calendar(id);
      if (!user() || cal?.type !== 'PUBLIC') return error('403');
      if (!member(cal.id)) createMembership(cal, state.userId, 'VIEWER', true);
      tell('カレンダーを購読しました。');
      go(calendarHref());
      break;
    }
    case 'read-all':
      notices().forEach(notice => { notice.unread = false; });
      render();
      break;
    case 'read-one': case 'notice-open': {
      const notice = notices().find(item => item.id === Number(id));
      if (!notice) return;
      notice.unread = false;
      if (action === 'notice-open') {
        go(notice.token ? '#invitation/' + notice.token : '#event/' + notice.ev + '?date=' + notice.occ);
      } else render();
      break;
    }
    case 'close-peek':
      control.closest('.notice-peek').remove();
      break;
  }
}

function handleChange(event) {
  const input = event.target;
  const { toggle, id, cal } = input.dataset;
  switch (toggle) {
    case 'calendar':
      member(id).visible = input.checked;
      refreshCalendarFilters();
      break;
    case 'importance':
      if (input.checked) state.importance.add(Number(id));
      else state.importance.delete(Number(id));
      refreshCalendarFilters();
      break;
    case 'color':
      member(id).color = input.value;
      render();
      break;
    case 'member-role': {
      const changed = member(cal, Number(id));
      if (member(cal)?.role !== 'OWNER' || !changed || changed.role === 'OWNER' || changed.subscribed) return error('403');
      changed.role = input.value;
      tell('権限を変更しました。');
      render();
      break;
    }
    default:
      if (input.closest('[data-form="event"]')) updateEventForm();
  }
}

app.addEventListener('click', handleClick);
app.addEventListener('change', handleChange);
app.addEventListener('submit', handleSubmit);
if (VARIANT === 'f') {
  window.addEventListener('resize', placeContext);
  window.addEventListener('scroll', event => {
    if (!event.target.closest?.('.context-panel')) placeContext();
  }, true);
  app.addEventListener('keydown', event => {
    const context = app.querySelector('.context-panel');
    if (event.key !== 'Escape' || app.querySelector('.confirm-dialog[open]')) return;
    if (state.filtersOpen) {
      setFilterPopup(false);
      app.querySelector('.filter-trigger')?.focus();
    } else if (context?.dataset.back) go(context.dataset.back);
    else if (context) {
      state.dayList = false;
      render();
    } else return;
    event.preventDefault();
  });
}
window.addEventListener('hashchange', () => {
  render();
  if (/^#(?:month|week)(?:\?|$)/.test(location.hash)) peekNotification();
  if (readRoute().query.has('event')) document.querySelector('#public-detail')?.scrollIntoView({ block: 'nearest' });
});
render();
