(() => {
  'use strict';

  // =========================================================================
  // Constants & Reference Date (2026-12-15 10:30 JST)
  // =========================================================================
  const TODAY_STR = '2026-12-15';
  const NOW_MINUTES = 10 * 60 + 30; // 10:30 JST
  const WEATHER_DAYS = 14; // 2026-12-15 .. 2026-12-28
  const WEEK_START_HOUR = 6; // 06:00 (covers 06:30 running)
  const WEEK_END_HOUR = 23;  // 23:00
  const HOUR_HEIGHT = 56;
  const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

  // =========================================================================
  // Dummy Data (based on sql/02_dummy_data.sql for 山田 太郎 user_id = 1)
  // =========================================================================
  const CALENDARS = [
    {
      id: 1,
      name: 'マイカレンダー',
      type: 'PERSONAL',
      typeLabel: '個人',
      color: '#4A90D9',
      visible: true,
      defaultLocation: '東京都新宿区',
    },
    {
      id: 8,
      name: 'ゼミ（情報システム研究室）',
      type: 'SHARED',
      typeLabel: '共有',
      color: '#27AE60',
      visible: true,
      defaultLocation: '東京都千代田区',
    },
    {
      id: 9,
      name: 'フットサルサークル',
      type: 'SHARED',
      typeLabel: '共有',
      color: '#16A085',
      visible: true,
      defaultLocation: '埼玉県さいたま市大宮区',
    },
    {
      id: 12,
      name: '情報学部 学年暦',
      type: 'PUBLIC',
      typeLabel: '公開',
      color: '#7F8C8D',
      visible: true,
      defaultLocation: '東京都千代田区',
    },
    {
      id: 13,
      name: '新宿エリア イベント情報',
      type: 'PUBLIC',
      typeLabel: '公開',
      color: '#D35400',
      visible: false, // 初期OFFでONにできる
      defaultLocation: '東京都新宿区',
    },
  ];

  const EVENTS = [
    // --- カレンダー1：マイカレンダー ---
    {
      id: 101, calendarId: 1, title: 'バイト',
      startDate: '2026-11-03', startTime: '17:00', endDate: '2026-11-03', endTime: '22:00',
      allDay: false, color: '#E67E22', importance: 2,
      locationAddress: '東京都新宿区西新宿1丁目', municipality: '東京都新宿区',
      memo: 'カフェ（新宿西口店）のシフト', repeat: 'WEEKLY', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 102, calendarId: 1, title: 'バイト',
      startDate: '2026-11-07', startTime: '10:00', endDate: '2026-11-07', endTime: '15:00',
      allDay: false, color: '#E67E22', importance: 2,
      locationAddress: '東京都新宿区西新宿1丁目', municipality: '東京都新宿区',
      memo: null, repeat: 'WEEKLY', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 103, calendarId: 1, title: 'ランニング',
      startDate: '2026-12-01', startTime: '06:30', endDate: '2026-12-01', endTime: '07:00',
      allDay: false, color: '#95A5A6', importance: 1,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'DAILY', repeatUntil: '2026-12-31', remindMinutes: null,
    },
    {
      id: 104, calendarId: 1, title: '家賃の支払い',
      startDate: '2026-10-27', startTime: null, endDate: '2026-10-27', endTime: null,
      allDay: true, color: null, importance: 3,
      locationAddress: null, municipality: null,
      memo: '口座から振り込む', repeat: 'MONTHLY', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 105, calendarId: 1, title: '家計簿の月末締め',
      startDate: '2026-10-31', startTime: '21:00', endDate: '2026-10-31', endTime: '21:30',
      allDay: false, color: null, importance: 1,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'MONTHLY', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 106, calendarId: 1, title: '健康診断',
      startDate: '2026-11-20', startTime: '09:00', endDate: '2026-11-20', endTime: '10:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区高田馬場1丁目', municipality: '東京都新宿区',
      memo: '朝食を抜いて行く', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440,
    },
    {
      id: 108, calendarId: 1, title: 'ゼミ発表準備',
      startDate: '2026-12-15', startTime: '13:00', endDate: '2026-12-15', endTime: '15:00',
      allDay: false, color: null, importance: 3,
      locationAddress: null, municipality: null,
      memo: 'スライドを最終確認する', repeat: 'NONE', repeatUntil: null, remindMinutes: 15,
    },
    {
      id: 109, calendarId: 1, title: '就活セミナー',
      startDate: '2026-12-17', startTime: '10:00', endDate: '2026-12-17', endTime: '12:00',
      allDay: false, color: '#2C3E50', importance: 3,
      locationAddress: '東京都千代田区丸の内1丁目', municipality: '東京都千代田区',
      memo: 'スーツで参加', repeat: 'NONE', repeatUntil: null, remindMinutes: 30,
    },
    {
      id: 110, calendarId: 1, title: '歯医者',
      startDate: '2026-12-18', startTime: '16:00', endDate: '2026-12-18', endTime: '16:30',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区高田馬場2丁目', municipality: '東京都新宿区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: 1440,
    },
    {
      id: 111, calendarId: 1, title: 'ライブ',
      startDate: '2026-12-20', startTime: '18:00', endDate: '2026-12-20', endTime: '21:00',
      allDay: false, color: '#8E44AD', importance: 2,
      locationAddress: 'Zepp DiverCity（東京都江東区青海1-1-10）', municipality: null,
      memo: '電子チケット', repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 112, calendarId: 1, title: '期末レポート提出（データベース論）',
      startDate: '2026-12-22', startTime: null, endDate: '2026-12-22', endTime: null,
      allDay: true, color: '#C0392B', importance: 3,
      locationAddress: null, municipality: null,
      memo: 'ER図と正規化の説明を入れる', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440,
    },
    {
      id: 113, calendarId: 1, title: 'クリスマス会',
      startDate: '2026-12-24', startTime: '18:00', endDate: '2026-12-24', endTime: '21:00',
      allDay: false, color: '#C0392B', importance: 2,
      locationAddress: '東京都渋谷区道玄坂2丁目', municipality: '東京都渋谷区',
      memo: 'プレゼント交換（1,000円まで）', repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 114, calendarId: 1, title: '大掃除',
      startDate: '2026-12-28', startTime: null, endDate: '2026-12-28', endTime: null,
      allDay: true, color: null, importance: 1,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 115, calendarId: 1, title: '帰省',
      startDate: '2026-12-29', startTime: null, endDate: '2027-01-03', endTime: null,
      allDay: true, color: null, importance: 2,
      locationAddress: '静岡県静岡市葵区', municipality: '静岡県静岡市葵区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 116, calendarId: 1, title: '初詣',
      startDate: '2027-01-01', startTime: '10:00', endDate: '2027-01-01', endTime: '12:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '静岡県静岡市葵区宮ケ崎町', municipality: '静岡県静岡市葵区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },

    // --- カレンダー8：ゼミ（情報システム研究室） ---
    {
      id: 801, calendarId: 8, title: 'ゼミ',
      startDate: '2026-10-01', startTime: '14:40', endDate: '2026-10-01', endTime: '16:20',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区',
      memo: '毎週木曜 4限', repeat: 'WEEKLY', repeatUntil: '2027-01-28', remindMinutes: null,
    },
    {
      id: 802, calendarId: 8, title: '中間発表',
      startDate: '2026-12-17', startTime: '14:40', endDate: '2026-12-17', endTime: '16:20',
      allDay: false, color: '#E74C3C', importance: 3,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区',
      memo: '1人15分＋質疑5分', repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 803, calendarId: 8, title: 'ゼミ忘年会',
      startDate: '2026-12-22', startTime: '19:00', endDate: '2026-12-22', endTime: '21:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '東京都千代田区神田須田町1丁目', municipality: '東京都千代田区',
      memo: '会費 4,000円', repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 804, calendarId: 8, title: '卒論提出締切',
      startDate: '2027-01-15', startTime: null, endDate: '2027-01-15', endTime: null,
      allDay: true, color: '#E74C3C', importance: 3,
      locationAddress: null, municipality: null,
      memo: 'PDFとWordの両方を提出', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440,
    },

    // --- カレンダー9：フットサルサークル ---
    {
      id: 901, calendarId: 9, title: '練習',
      startDate: '2026-11-01', startTime: '10:00', endDate: '2026-11-01', endTime: '12:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '埼玉県さいたま市大宮区高鼻町4丁目', municipality: '埼玉県さいたま市大宮区',
      memo: '雨天中止', repeat: 'WEEKLY', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 902, calendarId: 9, title: '練習試合 vs 他大学',
      startDate: '2026-12-20', startTime: '13:00', endDate: '2026-12-20', endTime: '16:00',
      allDay: false, color: '#E74C3C', importance: 3,
      locationAddress: '埼玉県さいたま市大宮区高鼻町4丁目', municipality: '埼玉県さいたま市大宮区',
      memo: '12:30集合', repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },
    {
      id: 903, calendarId: 9, title: 'サークル忘年会',
      startDate: '2026-12-26', startTime: '18:30', endDate: '2026-12-26', endTime: '21:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '埼玉県さいたま市大宮区宮町1丁目', municipality: '埼玉県さいたま市大宮区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: 60,
    },

    // --- カレンダー12：情報学部 学年暦 ---
    {
      id: 1201, calendarId: 12, title: '冬季休業',
      startDate: '2026-12-26', startTime: null, endDate: '2027-01-06', endTime: null,
      allDay: true, color: null, importance: 1,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1202, calendarId: 12, title: '授業再開',
      startDate: '2027-01-07', startTime: null, endDate: '2027-01-07', endTime: null,
      allDay: true, color: null, importance: 2,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1203, calendarId: 12, title: '後期定期試験',
      startDate: '2027-01-25', startTime: null, endDate: '2027-02-05', endTime: null,
      allDay: true, color: '#C0392B', importance: 3,
      locationAddress: null, municipality: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1204, calendarId: 12, title: '卒業論文発表会',
      startDate: '2027-02-15', startTime: '09:00', endDate: '2027-02-15', endTime: '17:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区',
      memo: '一般公開あり', repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },

    // --- カレンダー13：新宿エリア イベント情報（初期OFF） ---
    {
      id: 1301, calendarId: 13, title: 'イルミネーション',
      startDate: '2026-11-20', startTime: null, endDate: '2026-12-25', endTime: null,
      allDay: true, color: null, importance: 1,
      locationAddress: '東京都新宿区西新宿2丁目', municipality: '東京都新宿区',
      memo: '17:00〜23:00 点灯', repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1302, calendarId: 13, title: 'クリスマスマーケット',
      startDate: '2026-12-19', startTime: '11:00', endDate: '2026-12-19', endTime: '20:00',
      allDay: false, color: '#C0392B', importance: 2,
      locationAddress: '東京都新宿区新宿3丁目', municipality: '東京都新宿区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1303, calendarId: 13, title: 'カウントダウンイベント',
      startDate: '2026-12-31', startTime: '22:00', endDate: '2027-01-01', endTime: '01:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区歌舞伎町1丁目', municipality: '東京都新宿区',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null,
    },
    {
      id: 1304, calendarId: 13, title: '朝市',
      startDate: '2026-11-08', startTime: '08:00', endDate: '2026-11-08', endTime: '11:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '東京都新宿区新宿6丁目', municipality: '東京都新宿区',
      memo: '毎月8日', repeat: 'MONTHLY', repeatUntil: '2027-03-31', remindMinutes: null,
    },
  ];

  const HOLIDAYS = {
    '2026-01-01': '元日',
    '2026-01-12': '成人の日',
    '2026-02-11': '建国記念の日',
    '2026-02-23': '天皇誕生日',
    '2026-03-20': '春分の日',
    '2026-04-29': '昭和の日',
    '2026-05-03': '憲法記念日',
    '2026-05-04': 'みどりの日',
    '2026-05-05': 'こどもの日',
    '2026-05-06': '休日',
    '2026-07-20': '海の日',
    '2026-08-11': '山の日',
    '2026-09-21': '敬老の日',
    '2026-09-22': '休日',
    '2026-09-23': '秋分の日',
    '2026-10-12': 'スポーツの日',
    '2026-11-03': '文化の日',
    '2026-11-23': '勤労感謝の日',
    '2027-01-01': '元日',
    '2027-01-11': '成人の日',
    '2027-02-11': '建国記念の日',
    '2027-02-23': '天皇誕生日',
    '2027-03-21': '春分の日',
    '2027-03-22': '休日',
    '2027-04-29': '昭和の日',
    '2027-05-03': '憲法記念日',
    '2027-05-04': 'みどりの日',
    '2027-05-05': 'こどもの日',
    '2027-07-19': '海の日',
    '2027-08-11': '山の日',
    '2027-09-20': '敬老の日',
    '2027-09-23': '秋分の日',
    '2027-10-11': 'スポーツの日',
    '2027-11-03': '文化の日',
    '2027-11-23': '勤労感謝の日',
  };

  // 14 days from 2026-12-15 to 2026-12-28 (SQL base + realistic late-Dec continuation)
  const WEATHER_BY_MUNICIPALITY = {
    '東京都新宿区': {
      '2026-12-15': { code: 0, max: 13.2, min: 3.8, precip: 0 },
      '2026-12-16': { code: 2, max: 12.5, min: 4.5, precip: 10 },
      '2026-12-17': { code: 3, max: 10.8, min: 5.9, precip: 30 },
      '2026-12-18': { code: 61, max: 9.4, min: 6.2, precip: 70 },
      '2026-12-19': { code: 1, max: 11.6, min: 3.1, precip: 10 },
      '2026-12-20': { code: 0, max: 12.9, min: 2.7, precip: 0 },
      '2026-12-21': { code: 2, max: 11.0, min: 3.5, precip: 20 },
      '2026-12-22': { code: 1, max: 11.4, min: 3.2, precip: 10 },
      '2026-12-23': { code: 2, max: 10.2, min: 4.1, precip: 20 },
      '2026-12-24': { code: 0, max: 10.9, min: 2.4, precip: 0 },
      '2026-12-25': { code: 1, max: 11.8, min: 2.9, precip: 10 },
      '2026-12-26': { code: 3, max: 9.6, min: 4.3, precip: 30 },
      '2026-12-27': { code: 61, max: 8.5, min: 5.0, precip: 60 },
      '2026-12-28': { code: 0, max: 10.4, min: 1.9, precip: 0 },
    },
    '東京都千代田区': {
      '2026-12-15': { code: 0, max: 13.4, min: 4.1, precip: 0 },
      '2026-12-16': { code: 2, max: 12.7, min: 4.8, precip: 10 },
      '2026-12-17': { code: 3, max: 11.0, min: 6.1, precip: 30 },
      '2026-12-22': { code: 1, max: 11.6, min: 3.6, precip: 10 },
      '2026-12-24': { code: 0, max: 11.1, min: 2.8, precip: 0 },
    },
    '埼玉県さいたま市大宮区': {
      '2026-12-15': { code: 0, max: 11.8, min: 0.9, precip: 0 },
      '2026-12-16': { code: 2, max: 11.2, min: 1.6, precip: 10 },
      '2026-12-17': { code: 3, max: 9.7, min: 3.4, precip: 40 },
      '2026-12-20': { code: 0, max: 12.1, min: 1.1, precip: 0 },
      '2026-12-26': { code: 3, max: 8.9, min: 2.3, precip: 30 },
      '2026-12-27': { code: 61, max: 7.8, min: 3.2, precip: 60 },
    },
    '東京都渋谷区': {
      '2026-12-24': { code: 0, max: 11.2, min: 2.7, precip: 0 },
    },
  };

  // Notifications for 山田 太郎 (user_id = 1)
  const NOTIFICATIONS = [
    {
      id: 2, type: 'IMPORTANT', typeLabel: '重要な予定',
      message: '【重要】今日の予定：13:00〜 ゼミ発表準備',
      time: '12/15 07:00', unread: true,
    },
    {
      id: 6, type: 'EVENT_CHANGED', typeLabel: '予定の変更',
      message: '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました',
      time: '12/10 20:00', unread: true,
    },
    {
      id: 9, type: 'EVENT_CHANGED', typeLabel: '予定の変更',
      message: '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました',
      time: '12/12 09:00', unread: false,
    },
    {
      id: 4, type: 'REMINDER', typeLabel: 'リマインダー',
      message: 'リマインダー：12/8 17:00〜 バイト',
      time: '12/08 16:00', unread: false,
    },
    {
      id: 1, type: 'IMPORTANT', typeLabel: '重要な予定',
      message: '【重要】今日の予定：家賃の支払い',
      time: '11/27 07:00', unread: false,
    },
    {
      id: 13, type: 'INVITATION', typeLabel: '招待',
      message: '鈴木 一郎さんから「フットサルサークル」に招待されました',
      time: '11/01 12:00', unread: false,
    },
  ];

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    view: 'month', // 'month' | 'week'
    currentDate: parseDate(TODAY_STR), // anchor date for month/week navigation
    calendarVisibility: new Map(CALENDARS.map((c) => [c.id, c.visible])),
    importanceFilter: new Set([3, 2, 1]),
    sidebarOpen: true,
  };

  const calendarById = new Map(CALENDARS.map((c) => [c.id, c]));

  // =========================================================================
  // Date Utilities (Local JST calendar math, timezone-safe)
  // =========================================================================
  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function diffDays(a, b) {
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / 86400000);
  }

  function timeToMinutes(hhmm) {
    if (!hhmm) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function getWeekStart(date) {
    return addDays(date, -date.getDay()); // Sunday start
  }

  // =========================================================================
  // Recurrence Expansion (Design Doc 7.3)
  // =========================================================================
  function expandEventsForRange(rangeStart, rangeEnd) {
    const byDate = new Map();
    const pushOcc = (dateStr, occ) => {
      if (!byDate.has(dateStr)) byDate.set(dateStr, []);
      byDate.get(dateStr).push(occ);
    };

    const rangeStartStr = formatDate(rangeStart);
    const rangeEndStr = formatDate(rangeEnd);

    for (const ev of EVENTS) {
      if (!state.calendarVisibility.get(ev.calendarId)) continue;
      if (!state.importanceFilter.has(ev.importance)) continue;

      const cal = calendarById.get(ev.calendarId);
      const effectiveColor = ev.color || cal.color;
      const baseStart = parseDate(ev.startDate);
      const baseEnd = parseDate(ev.endDate);
      const spanDays = diffDays(baseStart, baseEnd);
      const untilDate = ev.repeatUntil ? parseDate(ev.repeatUntil) : null;

      const addSpanOccurrence = (occStartDate) => {
        const occEndDate = addDays(occStartDate, spanDays);
        const occStartStr = formatDate(occStartDate);
        const occEndStr = formatDate(occEndDate);

        if (occEndStr < rangeStartStr || occStartStr > rangeEndStr) return;

        for (let offset = 0; offset <= spanDays; offset++) {
          const cur = addDays(occStartDate, offset);
          const curStr = formatDate(cur);
          if (curStr < rangeStartStr || curStr > rangeEndStr) continue;

          // Determine day-local start/end time for timed events spanning midnight
          let dayStartTime = ev.startTime;
          let dayEndTime = ev.endTime;
          if (!ev.allDay && spanDays > 0) {
            if (offset === 0) {
              dayEndTime = '24:00';
            } else if (offset === spanDays) {
              dayStartTime = '00:00';
            } else {
              dayStartTime = '00:00';
              dayEndTime = '24:00';
            }
          }

          pushOcc(curStr, {
            event: ev,
            calendar: cal,
            color: effectiveColor,
            dateStr: curStr,
            occStartDate: occStartStr,
            occEndDate: occEndStr,
            dayStartTime,
            dayEndTime,
            isMultiDay: spanDays > 0,
            dayIndex: offset,
            totalDays: spanDays + 1,
          });
        }
      };

      if (ev.repeat === 'NONE') {
        addSpanOccurrence(baseStart);
      } else if (ev.repeat === 'DAILY') {
        const startCursor = baseStart > rangeStart ? baseStart : rangeStart;
        const limitEnd = untilDate && untilDate < rangeEnd ? untilDate : rangeEnd;
        for (let d = startCursor; d <= limitEnd; d = addDays(d, 1)) {
          addSpanOccurrence(d);
        }
      } else if (ev.repeat === 'WEEKLY') {
        const targetDow = baseStart.getDay();
        const limitEnd = untilDate && untilDate < rangeEnd ? untilDate : rangeEnd;
        let first = addDays(rangeStart, -spanDays);
        if (first < baseStart) first = baseStart;
        const diff = (targetDow - first.getDay() + 7) % 7;
        first = addDays(first, diff);
        for (let d = first; d <= limitEnd; d = addDays(d, 7)) {
          addSpanOccurrence(d);
        }
      } else if (ev.repeat === 'MONTHLY') {
        const targetDay = baseStart.getDate();
        const limitEnd = untilDate && untilDate < rangeEnd ? untilDate : rangeEnd;
        let y = rangeStart.getFullYear();
        let m = rangeStart.getMonth() - 1;
        if (m < 0) { m = 11; y -= 1; }
        const endY = limitEnd.getFullYear();
        const endM = limitEnd.getMonth();

        while (y < endY || (y === endY && m <= endM)) {
          const daysInMonth = new Date(y, m + 1, 0).getDate();
          // Design Doc 7.3: skip months that don't have the day (e.g., 31st)
          if (targetDay <= daysInMonth) {
            const candidate = new Date(y, m, targetDay);
            if (candidate >= baseStart && candidate <= limitEnd) {
              addSpanOccurrence(candidate);
            }
          }
          m += 1;
          if (m > 11) { m = 0; y += 1; }
        }
      }
    }

    // Sort each day: importance DESC -> allDay first (00:00) -> startTime ASC -> id ASC
    for (const [dateStr, list] of byDate.entries()) {
      list.sort((a, b) => {
        if (b.event.importance !== a.event.importance) {
          return b.event.importance - a.event.importance;
        }
        const aMin = a.event.allDay ? -1 : timeToMinutes(a.dayStartTime);
        const bMin = b.event.allDay ? -1 : timeToMinutes(b.dayStartTime);
        if (aMin !== bMin) return aMin - bMin;
        return a.event.id - b.event.id;
      });
      byDate.set(dateStr, list);
    }

    return byDate;
  }

  // =========================================================================
  // Weather Resolution (Design Doc 7.5)
  // =========================================================================
  function getWeatherForDate(dateStr, dayOccurrences) {
    const today = parseDate(TODAY_STR);
    const target = parseDate(dateStr);
    const delta = diffDays(today, target);
    if (delta < 0 || delta >= WEATHER_DAYS) return null;

    // Resolve location: event with municipality -> personal calendar default
    const locEvents = (dayOccurrences || []).filter((o) => o.event.municipality);
    let municipality = '東京都新宿区'; // personal calendar default

    if (locEvents.length > 0) {
      if (dateStr === TODAY_STR) {
        // Nearest event to current time (10:30)
        const sorted = [...locEvents].sort((a, b) => {
          const aDiff = Math.abs((a.event.allDay ? 0 : timeToMinutes(a.dayStartTime)) - NOW_MINUTES);
          const bDiff = Math.abs((b.event.allDay ? 0 : timeToMinutes(b.dayStartTime)) - NOW_MINUTES);
          return aDiff - bDiff;
        });
        municipality = sorted[0].event.municipality;
      } else {
        // Earliest event of that day
        const sorted = [...locEvents].sort((a, b) => {
          const aMin = a.event.allDay ? 0 : timeToMinutes(a.dayStartTime);
          const bMin = b.event.allDay ? 0 : timeToMinutes(b.dayStartTime);
          return aMin - bMin;
        });
        municipality = sorted[0].event.municipality;
      }
    }

    const muniMap = WEATHER_BY_MUNICIPALITY[municipality];
    const data = (muniMap && muniMap[dateStr]) || WEATHER_BY_MUNICIPALITY['東京都新宿区'][dateStr];
    if (!data) return null;

    return {
      municipality,
      code: data.code,
      label: weatherCodeLabel(data.code),
      max: Math.round(data.max),
      min: Math.round(data.min),
      precip: data.precip,
    };
  }

  function weatherCodeLabel(code) {
    if (code === 0) return '快晴';
    if (code === 1) return '晴れ';
    if (code === 2) return '一部くもり';
    if (code === 3) return 'くもり';
    if (code >= 60) return '雨';
    return 'くもり';
  }

  // =========================================================================
  // SVG Icon Helpers
  // =========================================================================
  function getWeatherSvg(code) {
    if (code === 0 || code === 1) {
      // Sun
      return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="10" cy="10" r="3.8" fill="#F59E0B" stroke="#D97706" stroke-width="1.2"/>
        <path d="M10 2.2v1.9M10 15.9v1.9M2.2 10h1.9M15.9 10h1.9M4.5 4.5l1.3 1.3M14.2 14.2l1.3 1.3M15.5 4.5l-1.3 1.3M5.8 14.2l-1.3 1.3" stroke="#F59E0B" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`;
    }
    if (code === 2) {
      // Partly cloudy
      return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="7.5" cy="7.5" r="2.7" fill="#F59E0B"/>
        <path d="M7.5 2.5v1.3M2.5 7.5h1.3M4 4l.9.9M11 4l-.9.9" stroke="#F59E0B" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M7.2 15.2h7.6a2.6 2.6 0 0 0 .3-5.2 3.6 3.6 0 0 0-6.8-1 2.5 2.5 0 0 0-1.1 6.2z" fill="#CBD5E1" stroke="#64748B" stroke-width="1.1" stroke-linejoin="round"/>
      </svg>`;
    }
    if (code >= 60) {
      // Rain
      return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M5.5 12.2h9a2.7 2.7 0 0 0 .4-5.4 3.8 3.8 0 0 0-7.2-1.1 2.7 2.7 0 0 0-2.2 6.5z" fill="#CBD5E1" stroke="#64748B" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M7.5 14.5l-.8 2.3M10.5 14.5l-.8 2.3M13.5 14.5l-.8 2.3" stroke="#3B82F6" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`;
    }
    // Cloudy (code 3)
    return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 14.5h9a2.8 2.8 0 0 0 .4-5.6 4 4 0 0 0-7.6-1.1 2.8 2.8 0 0 0-1.8 6.7z" fill="#CBD5E1" stroke="#64748B" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>`;
  }

  function getCalendarTypeIcon(type) {
    if (type === 'PERSONAL') {
      return `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="8" cy="5.2" r="2.5"/>
        <path d="M3.2 13.5c.8-2.3 2.5-3.5 4.8-3.5s4 1.2 4.8 3.5"/>
      </svg>`;
    }
    if (type === 'SHARED') {
      return `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="6" cy="5.5" r="2.1"/>
        <path d="M2.2 13c.6-2 2-3 3.8-3s3.2 1 3.8 3"/>
        <circle cx="11.2" cy="6.2" r="1.6"/>
        <path d="M10.5 10.2c1.4.2 2.5 1.1 3 2.8"/>
      </svg>`;
    }
    // PUBLIC
    return `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="5.5"/>
      <path d="M2.7 8h10.6M8 2.5c1.6 1.6 2.2 3.5 2.2 5.5S9.6 11.9 8 13.5M8 2.5C6.4 4.1 5.8 6 5.8 8s.6 3.9 2.2 5.5"/>
    </svg>`;
  }

  const REPEAT_SVG = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11.5 2.5l2 2-2 2"/>
    <path d="M2.5 7.5V6a1.5 1.5 0 0 1 1.5-1.5h9.5"/>
    <path d="M4.5 13.5l-2-2 2-2"/>
    <path d="M13.5 8.5V10a1.5 1.5 0 0 1-1.5 1.5H2.5"/>
  </svg>`;

  const CHECK_SVG = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2.5 6.2L5 8.7L9.5 3.5"/>
  </svg>`;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // DOM References
  // =========================================================================
  const el = {
    sidebar: document.getElementById('sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    todayBtn: document.getElementById('todayBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    currentPeriodLabel: document.getElementById('currentPeriodLabel'),
    viewMonthBtn: document.getElementById('viewMonthBtn'),
    viewWeekBtn: document.getElementById('viewWeekBtn'),
    notificationBtn: document.getElementById('notificationBtn'),
    notificationPopover: document.getElementById('notificationPopover'),
    notificationList: document.getElementById('notificationList'),
    unreadBadge: document.getElementById('unreadBadge'),
    notificationUnreadText: document.getElementById('notificationUnreadText'),
    menuBtn: document.getElementById('menuBtn'),
    menuPopover: document.getElementById('menuPopover'),
    calendarList: document.getElementById('calendarList'),
    visibleCalCount: document.getElementById('visibleCalCount'),
    importanceFilter: document.getElementById('importanceFilter'),
    monthView: document.getElementById('monthView'),
    monthGrid: document.getElementById('monthGrid'),
    weekView: document.getElementById('weekView'),
    weekDayHeaders: document.getElementById('weekDayHeaders'),
    weekAllDayCells: document.getElementById('weekAllDayCells'),
    weekTimeAxis: document.getElementById('weekTimeAxis'),
    weekDayColumns: document.getElementById('weekDayColumns'),
    weekBodyScroll: document.getElementById('weekBodyScroll'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    detailDrawer: document.getElementById('detailDrawer'),
    drawerHeaderMeta: document.getElementById('drawerHeaderMeta'),
    drawerBody: document.getElementById('drawerBody'),
    drawerCloseBtn: document.getElementById('drawerCloseBtn'),
    toast: document.getElementById('toast'),
  };

  // =========================================================================
  // Sidebar Rendering
  // =========================================================================
  function renderCalendarList() {
    const visibleCount = CALENDARS.filter((c) => state.calendarVisibility.get(c.id)).length;
    el.visibleCalCount.textContent = `${visibleCount} / ${CALENDARS.length}`;

    el.calendarList.innerHTML = CALENDARS.map((cal) => {
      const checked = state.calendarVisibility.get(cal.id) ? 'checked' : '';
      return `
        <li>
          <label class="calendar-item-label" title="${escapeHtml(cal.name)}（${cal.typeLabel}）">
            <input type="checkbox" class="cal-checkbox" data-cal-id="${cal.id}" ${checked}>
            <span class="cal-color-check" style="--cal-color: ${cal.color};">${CHECK_SVG}</span>
            <span class="cal-type-icon" title="${cal.typeLabel}">${getCalendarTypeIcon(cal.type)}</span>
            <span class="cal-name-wrap">
              <span class="cal-name">${escapeHtml(cal.name)}</span>
              <span class="cal-type-sub">${cal.typeLabel}</span>
            </span>
          </label>
        </li>
      `;
    }).join('');
  }

  function renderNotifications() {
    const unreadCount = NOTIFICATIONS.filter((n) => n.unread).length;
    el.unreadBadge.textContent = String(unreadCount);
    el.unreadBadge.hidden = unreadCount === 0;
    el.notificationUnreadText.textContent = `未読 ${unreadCount}件`;

    el.notificationList.innerHTML = NOTIFICATIONS.map((n) => `
      <li class="notification-item ${n.unread ? 'is-unread' : ''}">
        <span class="notif-indicator" aria-hidden="true"></span>
        <div class="notif-body">
          <div class="notif-tag-row">
            <span class="notif-type-tag type-${n.type}">${escapeHtml(n.typeLabel)}</span>
            <span class="notif-time">${escapeHtml(n.time)}</span>
          </div>
          <p class="notif-message">${escapeHtml(n.message)}</p>
        </div>
      </li>
    `).join('');
  }

  // =========================================================================
  // Month View (S-04) Rendering
  // =========================================================================
  function renderMonthView() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();
    el.currentPeriodLabel.textContent = `${year}年${month + 1}月`;

    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    const gridStart = addDays(firstOfMonth, -firstOfMonth.getDay());
    const gridEnd = addDays(lastOfMonth, 6 - lastOfMonth.getDay());

    const eventsByDate = expandEventsForRange(gridStart, gridEnd);
    const fragment = document.createDocumentFragment();

    for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) {
      const dateStr = formatDate(d);
      const dow = d.getDay();
      const isOutside = d.getMonth() !== month;
      const isToday = dateStr === TODAY_STR;
      const holidayName = HOLIDAYS[dateStr] || null;
      const dayOccs = eventsByDate.get(dateStr) || [];
      const weather = getWeatherForDate(dateStr, dayOccs);

      const cell = document.createElement('div');
      cell.className = 'day-cell';
      if (dow === 0) cell.classList.add('is-sun');
      if (dow === 6) cell.classList.add('is-sat');
      if (isOutside) cell.classList.add('is-outside');
      if (isToday) cell.classList.add('is-today');
      if (holidayName) cell.classList.add('is-holiday');
      cell.setAttribute('role', 'gridcell');

      // Top row: date + holiday + weather
      const top = document.createElement('div');
      top.className = 'day-cell-top';

      const dateGroup = document.createElement('div');
      dateGroup.className = 'day-date-group';

      const numSpan = document.createElement('span');
      numSpan.className = 'day-num';
      numSpan.textContent = d.getDate() === 1 && isOutside
        ? `${d.getMonth() + 1}/${d.getDate()}`
        : String(d.getDate());
      dateGroup.appendChild(numSpan);

      if (holidayName) {
        const holBadge = document.createElement('span');
        holBadge.className = 'holiday-badge';
        holBadge.textContent = holidayName;
        holBadge.title = holidayName;
        dateGroup.appendChild(holBadge);
      }

      top.appendChild(dateGroup);

      if (weather) {
        const wBadge = document.createElement('span');
        wBadge.className = 'weather-badge';
        wBadge.title = `${weather.municipality}：${weather.label}（最高 ${weather.max}℃ / 最低 ${weather.min}℃・降水確率 ${weather.precip}%）`;
        wBadge.innerHTML = `
          <span class="weather-icon">${getWeatherSvg(weather.code)}</span>
          <span class="temp-max">${weather.max}°</span><span class="temp-sep">/</span><span class="temp-min">${weather.min}°</span>
        `;
        top.appendChild(wBadge);
      }

      cell.appendChild(top);

      // Events list (max 3 + "他○件")
      const eventsWrap = document.createElement('div');
      eventsWrap.className = 'day-events';

      const maxVisible = 3;
      const visibleOccs = dayOccs.slice(0, maxVisible);
      const overflowCount = dayOccs.length - maxVisible;

      for (const occ of visibleOccs) {
        const chip = createEventChip(occ, weather);
        eventsWrap.appendChild(chip);
      }

      if (overflowCount > 0) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'more-events-btn';
        moreBtn.textContent = `他${overflowCount}件`;
        moreBtn.addEventListener('click', () => openDayListDrawer(d, holidayName, dayOccs, weather));
        eventsWrap.appendChild(moreBtn);
      }

      cell.appendChild(eventsWrap);
      fragment.appendChild(cell);
    }

    el.monthGrid.innerHTML = '';
    el.monthGrid.appendChild(fragment);
  }

  function createEventChip(occ, weather) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `event-chip ${occ.event.allDay ? 'is-allday' : 'is-timed'}`;
    btn.style.setProperty('--ev-color', occ.color);
    btn.title = `${occ.event.allDay ? '終日' : occ.dayStartTime + '〜'} ${occ.event.title}（${occ.calendar.name}）`;

    const impDot = `<span class="ev-imp-mark imp-${occ.event.importance}" aria-hidden="true"></span>`;
    const timePart = occ.event.allDay
      ? `<span class="ev-allday-tag">終日</span>`
      : `<span class="ev-time">${escapeHtml(occ.dayStartTime)}</span>`;
    const repeatPart = occ.event.repeat !== 'NONE'
      ? `<span class="ev-repeat-icon" title="繰り返し予定">${REPEAT_SVG}</span>`
      : '';

    btn.innerHTML = `${impDot}${timePart}<span class="ev-title">${escapeHtml(occ.event.title)}</span>${repeatPart}`;
    btn.addEventListener('click', () => openEventDetailDrawer(occ, weather));
    return btn;
  }

  // =========================================================================
  // Week View (S-05) Rendering
  // =========================================================================
  function renderWeekView() {
    const weekStart = getWeekStart(state.currentDate);
    const weekEnd = addDays(weekStart, 6);

    // Header label
    const sy = weekStart.getFullYear();
    const sm = weekStart.getMonth() + 1;
    const sd = weekStart.getDate();
    const ey = weekEnd.getFullYear();
    const em = weekEnd.getMonth() + 1;
    const ed = weekEnd.getDate();

    if (sy === ey && sm === em) {
      el.currentPeriodLabel.textContent = `${sy}年${sm}月 ${sd}日〜${ed}日`;
    } else if (sy === ey) {
      el.currentPeriodLabel.textContent = `${sy}年${sm}月${sd}日〜${em}月${ed}日`;
    } else {
      el.currentPeriodLabel.textContent = `${sy}年${sm}月${sd}日〜${ey}年${em}月${ed}日`;
    }

    const eventsByDate = expandEventsForRange(weekStart, weekEnd);

    // 1. Time Axis
    const axisFrag = document.createDocumentFragment();
    for (let h = WEEK_START_HOUR; h <= WEEK_END_HOUR; h++) {
      const slot = document.createElement('div');
      slot.className = 'time-slot-label';
      const span = document.createElement('span');
      span.textContent = `${String(h).padStart(2, '0')}:00`;
      slot.appendChild(span);
      axisFrag.appendChild(slot);
    }
    el.weekTimeAxis.innerHTML = '';
    el.weekTimeAxis.appendChild(axisFrag);

    // 2. Day Headers, All-day Lane, and Time Columns
    const headerFrag = document.createDocumentFragment();
    const alldayFrag = document.createDocumentFragment();
    const colsFrag = document.createDocumentFragment();

    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      const dateStr = formatDate(d);
      const dow = d.getDay();
      const isToday = dateStr === TODAY_STR;
      const holidayName = HOLIDAYS[dateStr] || null;
      const dayOccs = eventsByDate.get(dateStr) || [];
      const weather = getWeatherForDate(dateStr, dayOccs);

      // Day Header
      const dh = document.createElement('div');
      dh.className = 'week-day-header';
      if (dow === 0) dh.classList.add('is-sun');
      if (dow === 6) dh.classList.add('is-sat');
      if (isToday) dh.classList.add('is-today');
      if (holidayName) dh.classList.add('is-holiday');

      dh.innerHTML = `
        <div class="week-dow-row">
          <span class="week-dow">${DAY_NAMES[dow]}</span>
          <span class="week-date-num">${d.getDate()}</span>
        </div>
        <div class="week-header-meta">
          ${holidayName ? `<span class="holiday-badge" title="${escapeHtml(holidayName)}">${escapeHtml(holidayName)}</span>` : ''}
          ${weather ? `
            <span class="weather-badge" title="${escapeHtml(weather.municipality)}：${weather.label}（最高 ${weather.max}℃ / 最低 ${weather.min}℃・降水確率 ${weather.precip}%）">
              <span class="weather-icon">${getWeatherSvg(weather.code)}</span>
              <span class="temp-max">${weather.max}°</span><span class="temp-sep">/</span><span class="temp-min">${weather.min}°</span>
            </span>
          ` : ''}
        </div>
      `;
      headerFrag.appendChild(dh);

      // All-day lane cell
      const adCell = document.createElement('div');
      adCell.className = 'week-allday-cell';
      const allDayOccs = dayOccs.filter((o) => o.event.allDay);
      for (const occ of allDayOccs) {
        adCell.appendChild(createEventChip(occ, weather));
      }
      alldayFrag.appendChild(adCell);

      // Timed column
      const col = document.createElement('div');
      col.className = 'week-day-col';
      if (isToday) col.classList.add('is-today');

      for (let h = WEEK_START_HOUR; h <= WEEK_END_HOUR; h++) {
        const line = document.createElement('div');
        line.className = 'week-hour-line';
        col.appendChild(line);
      }

      // Current time indicator on TODAY
      if (isToday) {
        const topPx = ((NOW_MINUTES - WEEK_START_HOUR * 60) / 60) * HOUR_HEIGHT;
        if (topPx >= 0) {
          const nowLine = document.createElement('div');
          nowLine.className = 'now-indicator';
          nowLine.style.top = `${topPx}px`;
          nowLine.title = '現在時刻 10:30 JST';
          col.appendChild(nowLine);
        }
      }

      // Timed events with overlap column layout
      const timedOccs = dayOccs.filter((o) => !o.event.allDay);
      const laidOut = layoutTimedEvents(timedOccs);
      const minBound = WEEK_START_HOUR * 60;
      const maxBound = (WEEK_END_HOUR + 1) * 60;

      for (const item of laidOut) {
        const { occ, startMin, endMin, colIndex, colCount } = item;
        const clampedStart = Math.max(startMin, minBound);
        const clampedEnd = Math.min(Math.max(endMin, clampedStart + 25), maxBound);
        if (clampedEnd <= minBound || clampedStart >= maxBound) continue;

        const topPx = ((clampedStart - minBound) / 60) * HOUR_HEIGHT;
        const heightPx = Math.max(((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT - 2, 24);
        const widthPct = 100 / colCount;
        const leftPct = colIndex * widthPct;

        const block = document.createElement('button');
        block.type = 'button';
        block.className = 'week-event-block';
        block.style.setProperty('--ev-color', occ.color);
        block.style.top = `${topPx + 1}px`;
        block.style.height = `${heightPx}px`;
        block.style.left = `calc(${leftPct}% + 2px)`;
        block.style.width = `calc(${widthPct}% - 4px)`;

        const repeatHtml = occ.event.repeat !== 'NONE'
          ? `<span class="ev-repeat-icon">${REPEAT_SVG}</span>`
          : '';
        const locHtml = heightPx >= 58 && occ.event.locationAddress
          ? `<div class="week-ev-loc">${escapeHtml(occ.event.locationAddress)}</div>`
          : '';

        block.innerHTML = `
          <div class="week-ev-top">
            <span class="ev-imp-mark imp-${occ.event.importance}" aria-hidden="true"></span>
            <span class="week-ev-time">${escapeHtml(occ.dayStartTime)}–${escapeHtml(occ.dayEndTime)}</span>
            ${repeatHtml}
          </div>
          <div class="week-ev-title">${escapeHtml(occ.event.title)}</div>
          ${locHtml}
        `;
        block.addEventListener('click', () => openEventDetailDrawer(occ, weather));
        col.appendChild(block);
      }

      colsFrag.appendChild(col);
    }

    el.weekDayHeaders.innerHTML = '';
    el.weekDayHeaders.appendChild(headerFrag);
    el.weekAllDayCells.innerHTML = '';
    el.weekAllDayCells.appendChild(alldayFrag);
    el.weekDayColumns.innerHTML = '';
    el.weekDayColumns.appendChild(colsFrag);
  }

  function layoutTimedEvents(timedOccs) {
    if (timedOccs.length === 0) return [];
    const items = timedOccs.map((occ) => ({
      occ,
      startMin: timeToMinutes(occ.dayStartTime),
      endMin: timeToMinutes(occ.dayEndTime),
      colIndex: 0,
      colCount: 1,
    })).sort((a, b) => a.startMin - b.startMin || (b.endMin - b.startMin) - (a.endMin - a.startMin));

    // Group overlapping clusters
    const clusters = [];
    let currentCluster = [];
    let clusterEnd = -1;

    for (const item of items) {
      if (currentCluster.length === 0 || item.startMin < clusterEnd) {
        currentCluster.push(item);
        clusterEnd = Math.max(clusterEnd, item.endMin);
      } else {
        clusters.push(currentCluster);
        currentCluster = [item];
        clusterEnd = item.endMin;
      }
    }
    if (currentCluster.length > 0) clusters.push(currentCluster);

    for (const cluster of clusters) {
      const colEnds = [];
      for (const item of cluster) {
        let placed = false;
        for (let c = 0; c < colEnds.length; c++) {
          if (colEnds[c] <= item.startMin) {
            item.colIndex = c;
            colEnds[c] = item.endMin;
            placed = true;
            break;
          }
        }
        if (!placed) {
          item.colIndex = colEnds.length;
          colEnds.push(item.endMin);
        }
      }
      for (const item of cluster) {
        item.colCount = colEnds.length;
      }
    }

    return items;
  }

  // =========================================================================
  // Read-Only Detail Drawer (Event Detail & Day Overflow List)
  // =========================================================================
  function openEventDetailDrawer(occ, weather) {
    const ev = occ.event;
    const cal = occ.calendar;

    const impLabel = ev.importance === 3 ? '重要度：高' : ev.importance === 2 ? '重要度：中' : '重要度：低';
    const repeatLabelMap = { NONE: 'なし', DAILY: '毎日', WEEKLY: '毎週', MONTHLY: '毎月' };
    const repeatText = ev.repeat === 'NONE'
      ? '繰り返しなし'
      : `${repeatLabelMap[ev.repeat]}${ev.repeatUntil ? `（${ev.repeatUntil.replace(/-/g, '/')} まで）` : '（終了日なし）'}`;

    const remindText = formatRemindMinutes(ev.remindMinutes);
    const dateTimeText = formatEventDateTime(occ);

    el.drawerHeaderMeta.innerHTML = `
      <span class="readonly-pill">予定の詳細（閲覧専用）</span>
    `;

    el.drawerBody.innerHTML = `
      <h2 class="drawer-title" id="drawerTitle">${escapeHtml(ev.title)}</h2>

      <div class="drawer-badges">
        <span class="meta-pill">
          <span class="swatch" style="background: ${occ.color};"></span>
          ${escapeHtml(cal.name)}（${cal.typeLabel}）
        </span>
        <span class="meta-pill imp-pill-${ev.importance}">${impLabel}</span>
      </div>

      <div class="detail-list">
        <div class="detail-row">
          <span class="detail-icon">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="10" cy="10" r="7"/>
              <path d="M10 6v4l2.5 1.5"/>
            </svg>
          </span>
          <div class="detail-content">
            <div class="detail-label">日時</div>
            <div class="detail-value">${escapeHtml(dateTimeText)}</div>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 17s5.5-4.3 5.5-8.5a5.5 5.5 0 1 0-11 0C4.5 12.7 10 17 10 17z"/>
              <circle cx="10" cy="8.5" r="2"/>
            </svg>
          </span>
          <div class="detail-content">
            <div class="detail-label">場所</div>
            <div class="detail-value">${ev.locationAddress ? escapeHtml(ev.locationAddress) : '未設定'}</div>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon">${REPEAT_SVG}</span>
          <div class="detail-content">
            <div class="detail-label">繰り返し</div>
            <div class="detail-value">${escapeHtml(repeatText)}</div>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M10 3a4.5 4.5 0 0 0-4.5 4.5v2.3c0 .8-.3 1.5-.8 2.1L3.8 13h12.4l-.9-1.1c-.5-.6-.8-1.3-.8-2.1V7.5A4.5 4.5 0 0 0 10 3z"/>
              <path d="M8.3 15.5a1.8 1.8 0 0 0 3.4 0"/>
            </svg>
          </span>
          <div class="detail-content">
            <div class="detail-label">リマインダー</div>
            <div class="detail-value">${escapeHtml(remindText)}</div>
          </div>
        </div>

        <div class="detail-row">
          <span class="detail-icon">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 5h12M4 9.5h12M4 14h8"/>
            </svg>
          </span>
          <div class="detail-content">
            <div class="detail-label">メモ</div>
            ${ev.memo
              ? `<div class="detail-memo-box">${escapeHtml(ev.memo)}</div>`
              : `<div class="detail-value" style="color: var(--text-muted);">メモなし</div>`
            }
          </div>
        </div>
      </div>

      ${weather ? `
        <div class="detail-weather-card">
          <div class="dw-left">
            <span class="dw-icon">${getWeatherSvg(weather.code)}</span>
            <div>
              <div class="dw-title">${escapeHtml(occ.dateStr.replace(/-/g, '/'))} の天気（${weather.label}）</div>
              <div class="dw-sub">${escapeHtml(weather.municipality)}</div>
            </div>
          </div>
          <div class="dw-temps">
            <div class="dw-temp-main">
              <span class="temp-max">${weather.max}℃</span>
              <span class="temp-sep"> / </span>
              <span class="temp-min">${weather.min}℃</span>
            </div>
            <div class="dw-precip">降水確率 ${weather.precip}%</div>
          </div>
        </div>
      ` : ''}
    `;

    showDrawer();
  }

  function openDayListDrawer(dateObj, holidayName, dayOccs, weather) {
    const dateLabel = `${dateObj.getFullYear()}年${dateObj.getMonth() + 1}月${dateObj.getDate()}日（${DAY_NAMES[dateObj.getDay()]}）`;

    el.drawerHeaderMeta.innerHTML = `
      <span class="readonly-pill">この日の予定一覧（${dayOccs.length}件）</span>
    `;

    el.drawerBody.innerHTML = `
      <h2 class="drawer-title" id="drawerTitle">${escapeHtml(dateLabel)}</h2>
      ${holidayName ? `<div class="drawer-badges"><span class="holiday-badge">${escapeHtml(holidayName)}</span></div>` : ''}
      ${weather ? `
        <div class="detail-weather-card" style="margin-top: 0; margin-bottom: 16px;">
          <div class="dw-left">
            <span class="dw-icon">${getWeatherSvg(weather.code)}</span>
            <div>
              <div class="dw-title">${weather.label}</div>
              <div class="dw-sub">${escapeHtml(weather.municipality)}</div>
            </div>
          </div>
          <div class="dw-temps">
            <div class="dw-temp-main">
              <span class="temp-max">${weather.max}℃</span>
              <span class="temp-sep"> / </span>
              <span class="temp-min">${weather.min}℃</span>
            </div>
            <div class="dw-precip">降水確率 ${weather.precip}%</div>
          </div>
        </div>
      ` : ''}
      <div class="day-list-stack" id="dayListStack"></div>
    `;

    const stack = document.getElementById('dayListStack');
    for (const occ of dayOccs) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'day-list-card';
      card.style.setProperty('--ev-color', occ.color);

      const timeStr = occ.event.allDay ? '終日' : `${occ.dayStartTime}〜${occ.dayEndTime}`;
      const impStr = occ.event.importance === 3 ? '重要度:高' : occ.event.importance === 2 ? '重要度:中' : '重要度:低';
      card.innerHTML = `
        <span class="ev-imp-mark imp-${occ.event.importance}" aria-hidden="true"></span>
        <div class="dlc-body">
          <div class="dlc-title-row">
            <span class="dlc-title">${escapeHtml(occ.event.title)}</span>
            ${occ.event.repeat !== 'NONE' ? `<span class="ev-repeat-icon">${REPEAT_SVG}</span>` : ''}
          </div>
          <div class="dlc-meta">${escapeHtml(timeStr)} ・ ${escapeHtml(occ.calendar.name)} ・ ${impStr}</div>
        </div>
      `;
      card.addEventListener('click', () => openEventDetailDrawer(occ, weather));
      stack.appendChild(card);
    }

    showDrawer();
  }

  function showDrawer() {
    el.drawerBackdrop.hidden = false;
    el.detailDrawer.hidden = false;
    el.drawerCloseBtn.focus();
  }

  function closeDrawer() {
    el.drawerBackdrop.hidden = true;
    el.detailDrawer.hidden = true;
  }

  function formatEventDateTime(occ) {
    const startObj = parseDate(occ.occStartDate);
    const endObj = parseDate(occ.occEndDate);
    const fmt = (d) => `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${DAY_NAMES[d.getDay()]}）`;

    if (occ.event.allDay) {
      if (occ.occStartDate === occ.occEndDate) {
        return `${fmt(startObj)} 終日`;
      }
      return `${fmt(startObj)} 〜 ${fmt(endObj)}（終日）`;
    }
    if (occ.occStartDate === occ.occEndDate) {
      return `${fmt(startObj)} ${occ.event.startTime} 〜 ${occ.event.endTime}`;
    }
    return `${fmt(startObj)} ${occ.event.startTime} 〜 ${fmt(endObj)} ${occ.event.endTime}`;
  }

  function formatRemindMinutes(mins) {
    if (mins == null) return 'なし';
    if (mins === 0) return '予定時刻';
    if (mins < 60) return `${mins}分前`;
    if (mins === 60) return '1時間前';
    if (mins === 1440) return '1日前';
    return `${mins}分前`;
  }

  // =========================================================================
  // Master Render & Navigation
  // =========================================================================
  function render() {
    const isMonth = state.view === 'month';
    el.monthView.hidden = !isMonth;
    el.weekView.hidden = isMonth;

    el.viewMonthBtn.classList.toggle('is-active', isMonth);
    el.viewMonthBtn.setAttribute('aria-selected', String(isMonth));
    el.viewWeekBtn.classList.toggle('is-active', !isMonth);
    el.viewWeekBtn.setAttribute('aria-selected', String(!isMonth));

    el.prevBtn.setAttribute('aria-label', isMonth ? '前月' : '前週');
    el.nextBtn.setAttribute('aria-label', isMonth ? '翌月' : '翌週');

    if (isMonth) {
      renderMonthView();
    } else {
      renderWeekView();
    }
  }

  // =========================================================================
  // Popovers & Toast
  // =========================================================================
  function closePopovers() {
    el.notificationPopover.hidden = true;
    el.notificationBtn.setAttribute('aria-expanded', 'false');
    el.menuPopover.hidden = true;
    el.menuBtn.setAttribute('aria-expanded', 'false');
  }

  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2400);
  }

  // =========================================================================
  // Event Listeners
  // =========================================================================
  function bindEvents() {
    // Sidebar toggle
    el.sidebarToggle.addEventListener('click', () => {
      state.sidebarOpen = !state.sidebarOpen;
      el.sidebar.classList.toggle('is-collapsed', !state.sidebarOpen);
      el.sidebarToggle.setAttribute('aria-expanded', String(state.sidebarOpen));
    });

    // Period navigation
    el.todayBtn.addEventListener('click', () => {
      state.currentDate = parseDate(TODAY_STR);
      render();
    });

    el.prevBtn.addEventListener('click', () => {
      if (state.view === 'month') {
        state.currentDate = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() - 1, 1);
      } else {
        state.currentDate = addDays(state.currentDate, -7);
      }
      render();
    });

    el.nextBtn.addEventListener('click', () => {
      if (state.view === 'month') {
        state.currentDate = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() + 1, 1);
      } else {
        state.currentDate = addDays(state.currentDate, 7);
      }
      render();
    });

    // View switch
    const switchView = (nextView) => {
      if (state.view === nextView) return;
      state.view = nextView;
      render();
      if (nextView === 'week') {
        // Scroll comfortably near 08:00
        el.weekBodyScroll.scrollTop = (8 - WEEK_START_HOUR) * HOUR_HEIGHT - 12;
      }
    };
    el.viewMonthBtn.addEventListener('click', () => switchView('month'));
    el.viewWeekBtn.addEventListener('click', () => switchView('week'));

    // Calendar visibility checkboxes
    el.calendarList.addEventListener('change', (e) => {
      const input = e.target.closest('.cal-checkbox');
      if (!input) return;
      const calId = Number(input.dataset.calId);
      state.calendarVisibility.set(calId, input.checked);
      const visibleCount = CALENDARS.filter((c) => state.calendarVisibility.get(c.id)).length;
      el.visibleCalCount.textContent = `${visibleCount} / ${CALENDARS.length}`;
      render();
    });

    // Importance filter checkboxes
    el.importanceFilter.addEventListener('change', (e) => {
      const input = e.target.closest('.filter-checkbox');
      if (!input) return;
      const val = Number(input.value);
      if (input.checked) {
        state.importanceFilter.add(val);
      } else {
        state.importanceFilter.delete(val);
      }
      render();
    });

    // Notification popover
    el.notificationBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.notificationPopover.hidden;
      closePopovers();
      if (willOpen) {
        el.notificationPopover.hidden = false;
        el.notificationBtn.setAttribute('aria-expanded', 'true');
      }
    });

    // Menu popover
    el.menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.menuPopover.hidden;
      closePopovers();
      if (willOpen) {
        el.menuPopover.hidden = false;
        el.menuBtn.setAttribute('aria-expanded', 'true');
      }
    });

    el.menuPopover.addEventListener('click', (e) => {
      const btn = e.target.closest('.menu-item');
      if (!btn) return;
      closePopovers();
      showToast(`${btn.dataset.menuLabel} — 表示専用モックアップです`);
    });

    // Close popovers on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.popover-anchor')) {
        closePopovers();
      }
    });

    // Drawer close
    el.drawerCloseBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    // Escape key closes drawer or popovers
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!el.detailDrawer.hidden) closeDrawer();
        closePopovers();
      }
    });
  }

  // =========================================================================
  // Initialize
  // =========================================================================
  function init() {
    renderCalendarList();
    renderNotifications();
    bindEvents();
    render();
  }

  init();
})();
