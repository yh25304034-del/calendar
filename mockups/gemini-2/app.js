(() => {
  'use strict';

  // =========================================================================
  // 基準日時（設計書・ダミーデータ準拠：2026-12-15 10:30 JST）
  // =========================================================================
  const TODAY_STR = '2026-12-15';
  const TODAY_TIME_MINUTES = 10 * 60 + 30; // 10:30
  const WEATHER_DAYS = 14; // 山田 太郎: users.weather_days = 14

  const WEEKDAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];
  const WAFU_MONTHS = [
    '睦月', '如月', '弥生', '卯月', '皐月', '水無月',
    '文月', '葉月', '長月', '神無月', '霜月', '師走'
  ];

  // =========================================================================
  // カレンダー一覧（山田 太郎：02_dummy_data.sql 準拠、和の伝統色パレット）
  // =========================================================================
  const CALENDARS = [
    {
      id: 1,
      name: 'マイカレンダー',
      type: 'PERSONAL',
      typeLabel: '個人',
      color: '#2E5C7E', // 藍色
      visible: true,
      weatherAddress: '東京都新宿区',
      weatherKey: 'shinjuku'
    },
    {
      id: 8,
      name: 'ゼミ（情報システム研究室）',
      type: 'SHARED',
      typeLabel: '共有',
      color: '#3E7052', // 常盤色
      visible: true,
      weatherAddress: '東京都千代田区',
      weatherKey: 'chiyoda'
    },
    {
      id: 9,
      name: 'フットサルサークル',
      type: 'SHARED',
      typeLabel: '共有',
      color: '#2C7A7B', // 青竹色
      visible: true,
      weatherAddress: '埼玉県さいたま市大宮区',
      weatherKey: 'omiya'
    },
    {
      id: 12,
      name: '情報学部 学年暦',
      type: 'PUBLIC',
      typeLabel: '公開',
      color: '#6B7280', // 鈍色
      visible: true,
      weatherAddress: '東京都千代田区',
      weatherKey: 'chiyoda'
    },
    {
      id: 13,
      name: '新宿エリア イベント情報',
      type: 'PUBLIC',
      typeLabel: '公開',
      color: '#C26533', // 柿色
      visible: false, // 初期OFF（オンに切り替え可能）
      weatherAddress: '東京都新宿区',
      weatherKey: 'shinjuku'
    }
  ];

  // =========================================================================
  // 予定データ（山田 太郎が閲覧可能なカレンダーの未削除予定）
  // =========================================================================
  const EVENTS = [
    // カレンダー1：マイカレンダー
    {
      id: 101, calendarId: 1, title: 'バイト',
      startDate: '2026-11-03', startTime: '17:00', endDate: '2026-11-03', endTime: '22:00',
      allDay: false, color: '#C8762C', importance: 2,
      locationAddress: '東京都新宿区西新宿1丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: 'カフェ（新宿西口店）のシフト', repeat: 'WEEKLY', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 102, calendarId: 1, title: 'バイト',
      startDate: '2026-11-07', startTime: '10:00', endDate: '2026-11-07', endTime: '15:00',
      allDay: false, color: '#C8762C', importance: 2,
      locationAddress: '東京都新宿区西新宿1丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: null, repeat: 'WEEKLY', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 103, calendarId: 1, title: 'ランニング',
      startDate: '2026-12-01', startTime: '06:30', endDate: '2026-12-01', endTime: '07:00',
      allDay: false, color: '#868076', importance: 1,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'DAILY', repeatUntil: '2026-12-31', remindMinutes: null
    },
    {
      id: 104, calendarId: 1, title: '家賃の支払い',
      startDate: '2026-10-27', startTime: '00:00', endDate: '2026-10-27', endTime: '23:59',
      allDay: true, color: null, importance: 3,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: '口座から振り込む', repeat: 'MONTHLY', repeatUntil: null, remindMinutes: null
    },
    {
      id: 105, calendarId: 1, title: '家計簿の月末締め',
      startDate: '2026-10-31', startTime: '21:00', endDate: '2026-10-31', endTime: '21:30',
      allDay: false, color: null, importance: 1,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'MONTHLY', repeatUntil: null, remindMinutes: null
    },
    {
      id: 106, calendarId: 1, title: '健康診断',
      startDate: '2026-11-20', startTime: '09:00', endDate: '2026-11-20', endTime: '10:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区高田馬場1丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: '朝食を抜いて行く', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440
    },
    {
      id: 108, calendarId: 1, title: 'ゼミ発表準備',
      startDate: '2026-12-15', startTime: '13:00', endDate: '2026-12-15', endTime: '15:00',
      allDay: false, color: null, importance: 3,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: 'スライドを最終確認する', repeat: 'NONE', repeatUntil: null, remindMinutes: 15
    },
    {
      id: 109, calendarId: 1, title: '就活セミナー',
      startDate: '2026-12-17', startTime: '10:00', endDate: '2026-12-17', endTime: '12:00',
      allDay: false, color: '#354A5E', importance: 3,
      locationAddress: '東京都千代田区丸の内1丁目', municipality: '東京都千代田区', weatherKey: 'chiyoda',
      memo: 'スーツで参加', repeat: 'NONE', repeatUntil: null, remindMinutes: 30
    },
    {
      id: 110, calendarId: 1, title: '歯医者',
      startDate: '2026-12-18', startTime: '16:00', endDate: '2026-12-18', endTime: '16:30',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区高田馬場2丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: 1440
    },
    {
      id: 111, calendarId: 1, title: 'ライブ',
      startDate: '2026-12-20', startTime: '18:00', endDate: '2026-12-20', endTime: '21:00',
      allDay: false, color: '#7A518A', importance: 2,
      locationAddress: 'Zepp DiverCity（東京都江東区青海1-1-10）', municipality: null, weatherKey: null,
      memo: '電子チケット', repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 112, calendarId: 1, title: '期末レポート提出（データベース論）',
      startDate: '2026-12-22', startTime: '00:00', endDate: '2026-12-22', endTime: '23:59',
      allDay: true, color: '#B83B32', importance: 3,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: 'ER図と正規化の説明を入れる', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440
    },
    {
      id: 113, calendarId: 1, title: 'クリスマス会',
      startDate: '2026-12-24', startTime: '18:00', endDate: '2026-12-24', endTime: '21:00',
      allDay: false, color: '#B83B32', importance: 2,
      locationAddress: '東京都渋谷区道玄坂2丁目', municipality: '東京都渋谷区', weatherKey: 'shibuya',
      memo: 'プレゼント交換（1,000円まで）', repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 114, calendarId: 1, title: '大掃除',
      startDate: '2026-12-28', startTime: '00:00', endDate: '2026-12-28', endTime: '23:59',
      allDay: true, color: null, importance: 1,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 115, calendarId: 1, title: '帰省',
      startDate: '2026-12-29', startTime: '00:00', endDate: '2027-01-03', endTime: '23:59',
      allDay: true, color: null, importance: 2,
      locationAddress: '静岡県静岡市葵区', municipality: '静岡県静岡市葵区', weatherKey: 'shizuoka',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 116, calendarId: 1, title: '初詣',
      startDate: '2027-01-01', startTime: '10:00', endDate: '2027-01-01', endTime: '12:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '静岡県静岡市葵区宮ケ崎町', municipality: '静岡県静岡市葵区', weatherKey: 'shizuoka',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },

    // カレンダー8：ゼミ（情報システム研究室）
    {
      id: 801, calendarId: 8, title: 'ゼミ',
      startDate: '2026-10-01', startTime: '14:40', endDate: '2026-10-01', endTime: '16:20',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区', weatherKey: 'chiyoda',
      memo: '毎週木曜 4限', repeat: 'WEEKLY', repeatUntil: '2027-01-28', remindMinutes: null
    },
    {
      id: 802, calendarId: 8, title: '中間発表',
      startDate: '2026-12-17', startTime: '14:40', endDate: '2026-12-17', endTime: '16:20',
      allDay: false, color: '#C84B31', importance: 3,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区', weatherKey: 'chiyoda',
      memo: '1人15分＋質疑5分', repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 803, calendarId: 8, title: 'ゼミ忘年会',
      startDate: '2026-12-22', startTime: '19:00', endDate: '2026-12-22', endTime: '21:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '東京都千代田区神田須田町1丁目', municipality: '東京都千代田区', weatherKey: 'chiyoda',
      memo: '会費 4,000円', repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 804, calendarId: 8, title: '卒論提出締切',
      startDate: '2027-01-15', startTime: '00:00', endDate: '2027-01-15', endTime: '23:59',
      allDay: true, color: '#C84B31', importance: 3,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: 'PDFとWordの両方を提出', repeat: 'NONE', repeatUntil: null, remindMinutes: 1440
    },

    // カレンダー9：フットサルサークル
    {
      id: 901, calendarId: 9, title: '練習',
      startDate: '2026-11-01', startTime: '10:00', endDate: '2026-11-01', endTime: '12:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '埼玉県さいたま市大宮区高鼻町4丁目', municipality: '埼玉県さいたま市大宮区', weatherKey: 'omiya',
      memo: '雨天中止', repeat: 'WEEKLY', repeatUntil: null, remindMinutes: null
    },
    {
      id: 902, calendarId: 9, title: '練習試合 vs 他大学',
      startDate: '2026-12-20', startTime: '13:00', endDate: '2026-12-20', endTime: '16:00',
      allDay: false, color: '#C84B31', importance: 3,
      locationAddress: '埼玉県さいたま市大宮区高鼻町4丁目', municipality: '埼玉県さいたま市大宮区', weatherKey: 'omiya',
      memo: '12:30集合', repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },
    {
      id: 903, calendarId: 9, title: 'サークル忘年会',
      startDate: '2026-12-26', startTime: '18:30', endDate: '2026-12-26', endTime: '21:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '埼玉県さいたま市大宮区宮町1丁目', municipality: '埼玉県さいたま市大宮区', weatherKey: 'omiya',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: 60
    },

    // カレンダー12：情報学部 学年暦
    {
      id: 1201, calendarId: 12, title: '冬季休業',
      startDate: '2026-12-26', startTime: '00:00', endDate: '2027-01-06', endTime: '23:59',
      allDay: true, color: null, importance: 1,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1202, calendarId: 12, title: '授業再開',
      startDate: '2027-01-07', startTime: '00:00', endDate: '2027-01-07', endTime: '23:59',
      allDay: true, color: null, importance: 2,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1203, calendarId: 12, title: '後期定期試験',
      startDate: '2027-01-25', startTime: '00:00', endDate: '2027-02-05', endTime: '23:59',
      allDay: true, color: '#B83B32', importance: 3,
      locationAddress: null, municipality: null, weatherKey: null,
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1204, calendarId: 12, title: '卒業論文発表会',
      startDate: '2027-02-15', startTime: '09:00', endDate: '2027-02-15', endTime: '17:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都千代田区神田駿河台1丁目', municipality: '東京都千代田区', weatherKey: 'chiyoda',
      memo: '一般公開あり', repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },

    // カレンダー13：新宿エリア イベント情報（初期OFF）
    {
      id: 1301, calendarId: 13, title: 'イルミネーション',
      startDate: '2026-11-20', startTime: '00:00', endDate: '2026-12-25', endTime: '23:59',
      allDay: true, color: null, importance: 1,
      locationAddress: '東京都新宿区西新宿2丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: '17:00〜23:00 点灯', repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1302, calendarId: 13, title: 'クリスマスマーケット',
      startDate: '2026-12-19', startTime: '11:00', endDate: '2026-12-19', endTime: '20:00',
      allDay: false, color: '#B83B32', importance: 2,
      locationAddress: '東京都新宿区新宿3丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1303, calendarId: 13, title: 'カウントダウンイベント',
      startDate: '2026-12-31', startTime: '22:00', endDate: '2027-01-01', endTime: '01:00',
      allDay: false, color: null, importance: 2,
      locationAddress: '東京都新宿区歌舞伎町1丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: null, repeat: 'NONE', repeatUntil: null, remindMinutes: null
    },
    {
      id: 1304, calendarId: 13, title: '朝市',
      startDate: '2026-11-08', startTime: '08:00', endDate: '2026-11-08', endTime: '11:00',
      allDay: false, color: null, importance: 1,
      locationAddress: '東京都新宿区新宿6丁目', municipality: '東京都新宿区', weatherKey: 'shinjuku',
      memo: '毎月8日', repeat: 'MONTHLY', repeatUntil: '2027-03-31', remindMinutes: null
    }
  ];

  // =========================================================================
  // 通知データ（山田 太郎：02_dummy_data.sql 準拠、閲覧専用）
  // =========================================================================
  const NOTIFICATIONS = [
    {
      id: 2,
      type: 'IMPORTANT',
      typeLabel: '重要な予定',
      message: '【重要】今日の予定：13:00〜 ゼミ発表準備',
      isRead: false,
      timeLabel: '今日 07:00',
      eventId: 108,
      targetDate: '2026-12-15'
    },
    {
      id: 6,
      type: 'EVENT_CHANGED',
      typeLabel: '予定の変更',
      message: '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました',
      isRead: false,
      timeLabel: '12/10 20:00',
      eventId: 902,
      targetDate: '2026-12-20'
    },
    {
      id: 9,
      type: 'EVENT_CHANGED',
      typeLabel: '予定の変更',
      message: '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました',
      isRead: true,
      timeLabel: '12/12 09:00',
      eventId: null,
      targetDate: '2026-12-18'
    },
    {
      id: 4,
      type: 'REMINDER',
      typeLabel: 'リマインダー',
      message: 'リマインダー：12/8 17:00〜 バイト',
      isRead: true,
      timeLabel: '12/08 16:00',
      eventId: 101,
      targetDate: '2026-12-08'
    },
    {
      id: 1,
      type: 'IMPORTANT',
      typeLabel: '重要な予定',
      message: '【重要】今日の予定：家賃の支払い',
      isRead: true,
      timeLabel: '11/27 07:00',
      eventId: 104,
      targetDate: '2026-11-27'
    },
    {
      id: 13,
      type: 'INVITATION',
      typeLabel: '招待',
      message: '鈴木 一郎さんから「フットサルサークル」に招待されました',
      isRead: true,
      timeLabel: '11/01 12:00',
      eventId: null,
      targetDate: null
    }
  ];

  // =========================================================================
  // 祝日（2026年・2027年：02_dummy_data.sql 準拠）
  // =========================================================================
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
    '2027-11-23': '勤労感謝の日'
  };

  // =========================================================================
  // 天気予報データ（今日 2026-12-15 から 14日分：〜2026-12-28）
  // WMOコード: 0=快晴, 1=晴れ, 2=一部くもり, 3=くもり, 61=弱い雨
  // =========================================================================
  const BASE_WEATHER_SHINJUKU = {
    '2026-12-15': { code: 0,  max: 13.2, min: 3.8, precip: 0  },
    '2026-12-16': { code: 2,  max: 12.5, min: 4.5, precip: 10 },
    '2026-12-17': { code: 3,  max: 10.8, min: 5.9, precip: 30 },
    '2026-12-18': { code: 61, max: 9.4,  min: 6.2, precip: 70 },
    '2026-12-19': { code: 1,  max: 11.6, min: 3.1, precip: 10 },
    '2026-12-20': { code: 0,  max: 12.9, min: 2.7, precip: 0  },
    '2026-12-21': { code: 2,  max: 11.0, min: 3.5, precip: 20 },
    '2026-12-22': { code: 1,  max: 11.8, min: 2.9, precip: 10 },
    '2026-12-23': { code: 0,  max: 12.4, min: 2.4, precip: 0  },
    '2026-12-24': { code: 2,  max: 10.6, min: 3.2, precip: 20 },
    '2026-12-25': { code: 61, max: 8.8,  min: 4.1, precip: 60 },
    '2026-12-26': { code: 1,  max: 11.2, min: 2.2, precip: 10 },
    '2026-12-27': { code: 0,  max: 12.1, min: 1.9, precip: 0  },
    '2026-12-28': { code: 2,  max: 10.5, min: 2.6, precip: 20 }
  };

  // 地点ごとの微調整（02_dummy_data.sql の千代田・大宮データに整合）
  const LOCATION_OFFSETS = {
    shinjuku: { label: '東京都新宿区', dMax: 0, dMin: 0, dPrecip: 0 },
    chiyoda:  { label: '東京都千代田区', dMax: 0.2, dMin: 0.3, dPrecip: 0 },
    omiya:    { label: '埼玉県さいたま市大宮区', dMax: -1.3, dMin: -2.6, dPrecip: 5 },
    shibuya:  { label: '東京都渋谷区', dMax: 0.1, dMin: 0.2, dPrecip: 0 },
    shizuoka: { label: '静岡県静岡市葵区', dMax: 2.4, dMin: 1.8, dPrecip: -5 }
  };

  // =========================================================================
  // アプリ状態
  // =========================================================================
  const state = {
    view: 'month', // 'month' | 'week'
    cursorDate: parseDate(TODAY_STR), // 2026-12-15
    miniCursorDate: parseDate(TODAY_STR),
    calendarVisibility: Object.fromEntries(CALENDARS.map(c => [c.id, c.visible])),
    importanceFilter: new Set([1, 2, 3])
  };

  // =========================================================================
  // 日付ユーティリティ（すべてJSTローカル日付として扱う）
  // =========================================================================
  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function diffDays(a, b) {
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcA - utcB) / 86400000);
  }

  function startOfWeekSunday(date) {
    return addDays(date, -date.getDay());
  }

  function timeToMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatWareki(year, monthIndex) {
    const reiwa = year - 2018;
    const era = reiwa >= 1 ? `令和${reiwa}年` : `${year}年`;
    return `${era}・${WAFU_MONTHS[monthIndex]}`;
  }

  function formatJapaneseFullDate(dateStr) {
    const d = parseDate(dateStr);
    const dow = WEEKDAYS_JP[d.getDay()];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${dow}）`;
  }

  // =========================================================================
  // SVG アイコン生成
  // =========================================================================
  function getCalendarTypeIconSvg(type) {
    if (type === 'PERSONAL') {
      return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>';
    }
    if (type === 'SHARED') {
      return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>';
    }
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>';
  }

  function getRepeatIconSvg() {
    return '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>';
  }

  function getWeatherInfo(code) {
    if (code === 0) return { label: '快晴', kind: 'clear' };
    if (code === 1) return { label: '晴れ', kind: 'sunny' };
    if (code === 2) return { label: '晴れ時々くもり', kind: 'partly' };
    if (code === 3) return { label: 'くもり', kind: 'cloudy' };
    return { label: '雨', kind: 'rain' };
  }

  function getWeatherIconSvg(code) {
    const info = getWeatherInfo(code);
    if (info.kind === 'clear' || info.kind === 'sunny') {
      return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="#D98E2B" stroke="#B86E14" stroke-width="1.4"/>
        <g stroke="#C98A1C" stroke-width="1.7" stroke-linecap="round">
          <line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/>
          <line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/>
          <line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/>
          <line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/>
        </g>
      </svg>`;
    }
    if (info.kind === 'partly') {
      return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9.5" cy="9" r="3.4" fill="#DDA036" stroke="#BA7C19" stroke-width="1.2"/>
        <path d="M9.5 3.2v1.4M4.3 9H5.7M5.8 5.3l1 1M13.2 5.3l-1 1" stroke="#C98A1C" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M8.5 18.5h8.2a3.3 3.3 0 0 0 .4-6.58A4.6 4.6 0 0 0 8.4 11a3.2 3.2 0 0 0 .1 7.5z" fill="#EDE7DC" stroke="#7A7266" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`;
    }
    if (info.kind === 'cloudy') {
      return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6.8 18h10.4a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 7.7 9.4 3.6 3.6 0 0 0 6.8 18z" fill="#E3DDD2" stroke="#736B60" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6.5 14.5h10.8a3.2 3.2 0 0 0 .4-6.37A4.7 4.7 0 0 0 8.5 7a3.2 3.2 0 0 0-2 7.5z" fill="#DCE4EA" stroke="#4D6A80" stroke-width="1.5" stroke-linejoin="round"/>
      <g stroke="#2E5C7E" stroke-width="1.6" stroke-linecap="round">
        <line x1="8.5" y1="17.2" x2="7.5" y2="20.4"/>
        <line x1="12.5" y1="17.2" x2="11.5" y2="20.4"/>
        <line x1="16.5" y1="17.2" x2="15.5" y2="20.4"/>
      </g>
    </svg>`;
  }

  // =========================================================================
  // 繰り返し予定の展開（設計書 7.3 準拠）
  // =========================================================================
  function getCalendarById(id) {
    return CALENDARS.find(c => c.id === id);
  }

  function expandOccurrences(fromDate, toDate) {
    const result = [];
    const fromStr = formatDateStr(fromDate);
    const toStr = formatDateStr(toDate);

    for (const ev of EVENTS) {
      if (!state.calendarVisibility[ev.calendarId]) continue;
      if (!state.importanceFilter.has(ev.importance)) continue;

      const cal = getCalendarById(ev.calendarId);
      const effectiveColor = ev.color || (cal ? cal.color : '#2E5C7E');
      const evStart = parseDate(ev.startDate);
      const evEnd = parseDate(ev.endDate);
      const spanDays = Math.max(0, diffDays(evEnd, evStart));

      if (ev.repeat === 'NONE') {
        if (ev.endDate < fromStr || ev.startDate > toStr) continue;
        result.push({
          ...ev,
          occurrenceStartDate: ev.startDate,
          occurrenceEndDate: ev.endDate,
          effectiveColor,
          calendar: cal
        });
        continue;
      }

      const untilDate = ev.repeatUntil ? parseDate(ev.repeatUntil) : null;
      const limitEnd = untilDate && untilDate < toDate ? untilDate : toDate;
      if (evStart > limitEnd) continue;

      if (ev.repeat === 'DAILY') {
        let cur = evStart < fromDate ? new Date(fromDate) : new Date(evStart);
        while (cur <= limitEnd) {
          const curStr = formatDateStr(cur);
          const endStr = formatDateStr(addDays(cur, spanDays));
          result.push({
            ...ev,
            occurrenceStartDate: curStr,
            occurrenceEndDate: endStr,
            effectiveColor,
            calendar: cal
          });
          cur = addDays(cur, 1);
        }
      } else if (ev.repeat === 'WEEKLY') {
        let cur = new Date(evStart);
        if (cur < fromDate) {
          const d = diffDays(fromDate, cur);
          const weeks = Math.floor(d / 7);
          cur = addDays(cur, weeks * 7);
          if (cur < fromDate) cur = addDays(cur, 7);
        }
        while (cur <= limitEnd) {
          const curStr = formatDateStr(cur);
          const endStr = formatDateStr(addDays(cur, spanDays));
          result.push({
            ...ev,
            occurrenceStartDate: curStr,
            occurrenceEndDate: endStr,
            effectiveColor,
            calendar: cal
          });
          cur = addDays(cur, 7);
        }
      } else if (ev.repeat === 'MONTHLY') {
        const targetDay = evStart.getDate();
        let y = evStart.getFullYear();
        let m = evStart.getMonth();
        while (true) {
          // 設計書 7.3 / 未決事項 No.4: その月にない日（31日など）はスキップ
          const lastDayOfMonth = new Date(y, m + 1, 0).getDate();
          const candidateFirst = new Date(y, m, 1);
          if (candidateFirst > limitEnd) break;

          if (targetDay <= lastDayOfMonth) {
            const cur = new Date(y, m, targetDay);
            if (cur >= evStart && cur <= limitEnd && cur >= fromDate) {
              const curStr = formatDateStr(cur);
              const endStr = formatDateStr(addDays(cur, spanDays));
              result.push({
                ...ev,
                occurrenceStartDate: curStr,
                occurrenceEndDate: endStr,
                effectiveColor,
                calendar: cal
              });
            }
          }
          m += 1;
          if (m > 11) {
            m = 0;
            y += 1;
          }
        }
      }
    }

    return result;
  }

  // 指定日の予定を取得し「重要度の高い順 → 開始時刻順」でソート（設計書 7.3）
  function getEventsForDay(dateStr, occurrences) {
    const list = occurrences.filter(
      occ => occ.occurrenceStartDate <= dateStr && occ.occurrenceEndDate >= dateStr
    );
    list.sort((a, b) => {
      if (b.importance !== a.importance) return b.importance - a.importance;
      if (a.allDay !== b.allDay) return a.allDay ? -1 : 1;
      const tA = a.occurrenceStartDate === dateStr ? a.startTime : '00:00';
      const tB = b.occurrenceStartDate === dateStr ? b.startTime : '00:00';
      if (tA !== tB) return tA.localeCompare(tB);
      return a.id - b.id;
    });
    return list;
  }

  // =========================================================================
  // 天気解決（設計書 7.5：今日から14日以内、予定の場所優先 → 個人カレンダーデフォルト）
  // =========================================================================
  function getWeatherForDay(dateStr, dayEvents) {
    const today = parseDate(TODAY_STR);
    const target = parseDate(dateStr);
    const offset = diffDays(target, today);
    if (offset < 0 || offset >= WEATHER_DAYS) return null;

    const base = BASE_WEATHER_SHINJUKU[dateStr];
    if (!base) return null;

    // 場所（市区町村座標あり）の予定から地点を決める
    const locatedEvents = dayEvents.filter(ev => ev.weatherKey);
    let chosenKey = 'shinjuku';
    let isDefaultLocation = true;

    if (locatedEvents.length > 0) {
      isDefaultLocation = false;
      if (dateStr === TODAY_STR) {
        // 当日：現在時刻（10:30）に最も近い予定の場所
        let best = locatedEvents[0];
        let bestDiff = Infinity;
        for (const ev of locatedEvents) {
          const evMin = ev.allDay ? 0 : timeToMinutes(ev.startTime);
          const diff = Math.abs(evMin - TODAY_TIME_MINUTES);
          if (diff < bestDiff) {
            bestDiff = diff;
            best = ev;
          }
        }
        chosenKey = best.weatherKey;
      } else {
        // ほかの日：その日最初の予定の場所
        const sortedByTime = [...locatedEvents].sort((a, b) => {
          const tA = a.allDay ? '00:00' : a.startTime;
          const tB = b.allDay ? '00:00' : b.startTime;
          return tA.localeCompare(tB);
        });
        chosenKey = sortedByTime[0].weatherKey;
      }
    }

    const loc = LOCATION_OFFSETS[chosenKey] || LOCATION_OFFSETS.shinjuku;
    return {
      code: base.code,
      label: getWeatherInfo(base.code).label,
      max: Math.round(base.max + loc.dMax),
      min: Math.round(base.min + loc.dMin),
      precip: Math.max(0, Math.min(100, base.precip + loc.dPrecip)),
      locationLabel: loc.label,
      isDefaultLocation
    };
  }

  // =========================================================================
  // レンダリング：ヘッダー
  // =========================================================================
  function renderHeader() {
    const titleEl = document.getElementById('periodTitle');
    const warekiEl = document.getElementById('periodWareki');

    if (state.view === 'month') {
      const y = state.cursorDate.getFullYear();
      const m = state.cursorDate.getMonth();
      titleEl.textContent = `${y}年 ${m + 1}月`;
      warekiEl.textContent = formatWareki(y, m);
    } else {
      const weekStart = startOfWeekSunday(state.cursorDate);
      const weekEnd = addDays(weekStart, 6);
      const sy = weekStart.getFullYear();
      const sm = weekStart.getMonth() + 1;
      const sd = weekStart.getDate();
      const ey = weekEnd.getFullYear();
      const em = weekEnd.getMonth() + 1;
      const ed = weekEnd.getDate();

      if (sy === ey && sm === em) {
        titleEl.textContent = `${sy}年 ${sm}月 ${sd}日〜${ed}日`;
      } else if (sy === ey) {
        titleEl.textContent = `${sy}年 ${sm}/${sd}〜${em}/${ed}`;
      } else {
        titleEl.textContent = `${sy}/${sm}/${sd}〜${ey}/${em}/${ed}`;
      }
      warekiEl.textContent = formatWareki(weekStart.getFullYear(), weekStart.getMonth());
    }

    document.getElementById('tabMonth').classList.toggle('is-active', state.view === 'month');
    document.getElementById('tabMonth').setAttribute('aria-selected', String(state.view === 'month'));
    document.getElementById('tabWeek').classList.toggle('is-active', state.view === 'week');
    document.getElementById('tabWeek').setAttribute('aria-selected', String(state.view === 'week'));
  }

  // =========================================================================
  // レンダリング：サイドバー（カレンダー一覧 & ミニカレンダー）
  // =========================================================================
  function renderCalendarFilters() {
    const listEl = document.getElementById('calendarFilterList');
    listEl.innerHTML = '';

    let visibleCount = 0;
    for (const cal of CALENDARS) {
      const isVisible = Boolean(state.calendarVisibility[cal.id]);
      if (isVisible) visibleCount += 1;

      const li = document.createElement('li');
      const label = document.createElement('label');
      label.className = `cal-filter-item${isVisible ? '' : ' is-off'}`;
      label.style.setProperty('--cal-color', cal.color);

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = isVisible;
      input.addEventListener('change', () => {
        state.calendarVisibility[cal.id] = input.checked;
        renderAll();
      });

      const swatch = document.createElement('span');
      swatch.className = 'cal-swatch-check';
      swatch.innerHTML = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

      const typeIcon = document.createElement('span');
      typeIcon.className = 'cal-type-icon';
      typeIcon.title = `${cal.typeLabel}カレンダー（${cal.type}）`;
      typeIcon.innerHTML = getCalendarTypeIconSvg(cal.type);

      const nameSpan = document.createElement('span');
      nameSpan.className = 'cal-filter-name';
      nameSpan.textContent = cal.name;
      nameSpan.title = cal.name;

      const typeBadge = document.createElement('span');
      typeBadge.className = 'cal-type-badge';
      typeBadge.textContent = cal.typeLabel;

      label.append(input, swatch, typeIcon, nameSpan, typeBadge);
      li.appendChild(label);
      listEl.appendChild(li);
    }

    document.getElementById('visibleCalCount').textContent = `${visibleCount} / ${CALENDARS.length}`;
  }

  function renderMiniCalendar() {
    const y = state.miniCursorDate.getFullYear();
    const m = state.miniCursorDate.getMonth();
    document.getElementById('miniCalTitle').textContent = `${y}年 ${m + 1}月`;

    const firstOfMonth = new Date(y, m, 1);
    const gridStart = startOfWeekSunday(firstOfMonth);
    const gridEnd = addDays(gridStart, 41);
    const occurrences = expandOccurrences(gridStart, gridEnd);

    const activeWeekStart = state.view === 'week' ? formatDateStr(startOfWeekSunday(state.cursorDate)) : null;
    const activeWeekEnd = state.view === 'week' ? formatDateStr(addDays(startOfWeekSunday(state.cursorDate), 6)) : null;

    const gridEl = document.getElementById('miniCalGrid');
    gridEl.innerHTML = '';

    for (let i = 0; i < 42; i++) {
      const d = addDays(gridStart, i);
      const dStr = formatDateStr(d);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mini-day';
      btn.textContent = String(d.getDate());

      if (d.getMonth() !== m) btn.classList.add('is-outside');
      if (d.getDay() === 0 || HOLIDAYS[dStr]) btn.classList.add('is-sun');
      if (d.getDay() === 6 && !HOLIDAYS[dStr]) btn.classList.add('is-sat');
      if (dStr === TODAY_STR) btn.classList.add('is-today');
      if (activeWeekStart && dStr >= activeWeekStart && dStr <= activeWeekEnd) {
        btn.classList.add('is-in-week');
      }
      if (getEventsForDay(dStr, occurrences).length > 0) {
        btn.classList.add('has-events');
      }

      btn.addEventListener('click', () => {
        state.cursorDate = new Date(d);
        state.miniCursorDate = new Date(d);
        renderAll();
        closeSidebarMobile();
      });

      gridEl.appendChild(btn);
    }
  }

  // =========================================================================
  // レンダリング：月表示 (S-04)
  // =========================================================================
  function renderMonthView() {
    const y = state.cursorDate.getFullYear();
    const m = state.cursorDate.getMonth();
    const firstOfMonth = new Date(y, m, 1);
    const lastOfMonth = new Date(y, m + 1, 0);

    const gridStart = startOfWeekSunday(firstOfMonth);
    const totalDays = diffDays(lastOfMonth, gridStart) + 1;
    const rows = totalDays > 35 ? 6 : 5;
    const cellCount = rows * 7;
    const gridEnd = addDays(gridStart, cellCount - 1);

    const occurrences = expandOccurrences(gridStart, gridEnd);
    const gridEl = document.getElementById('monthGrid');
    gridEl.innerHTML = '';

    for (let i = 0; i < cellCount; i++) {
      const d = addDays(gridStart, i);
      const dStr = formatDateStr(d);
      const dow = d.getDay();
      const holiday = HOLIDAYS[dStr] || null;
      const dayEvents = getEventsForDay(dStr, occurrences);
      const weather = getWeatherForDay(dStr, dayEvents);

      const cell = document.createElement('div');
      cell.className = 'day-cell';
      cell.setAttribute('role', 'gridcell');
      if (d.getMonth() !== m) cell.classList.add('is-outside');
      if (dow === 0) cell.classList.add('is-sun');
      if (dow === 6) cell.classList.add('is-sat');
      if (holiday) cell.classList.add('is-holiday');
      if (dStr === TODAY_STR) cell.classList.add('is-today');

      // 上段：日付・祝日・天気
      const topRow = document.createElement('div');
      topRow.className = 'day-cell-top';

      const dateGroup = document.createElement('div');
      dateGroup.className = 'day-date-group';

      const numSpan = document.createElement('span');
      numSpan.className = 'day-number';
      numSpan.textContent = d.getDate() === 1 && d.getMonth() !== m
        ? `${d.getMonth() + 1}/${d.getDate()}`
        : String(d.getDate());
      dateGroup.appendChild(numSpan);

      if (holiday) {
        const holSpan = document.createElement('span');
        holSpan.className = 'holiday-name';
        holSpan.textContent = holiday;
        holSpan.title = holiday;
        dateGroup.appendChild(holSpan);
      }

      topRow.appendChild(dateGroup);

      if (weather) {
        const wChip = document.createElement('div');
        wChip.className = 'weather-chip';
        wChip.title = `${weather.locationLabel}${weather.isDefaultLocation ? '（デフォルト）' : ''}：${weather.label} / 最高 ${weather.max}℃・最低 ${weather.min}℃（降水確率 ${weather.precip}%）`;
        wChip.innerHTML = `${getWeatherIconSvg(weather.code)}<span class="temp-max">${weather.max}°</span><span class="temp-slash">/</span><span class="temp-min">${weather.min}°</span>`;
        topRow.appendChild(wChip);
      }

      cell.appendChild(topRow);

      // 予定リスト（最大3件 + 他○件）
      const eventsWrap = document.createElement('div');
      eventsWrap.className = 'day-events';

      const maxVisible = 3;
      const shown = dayEvents.slice(0, maxVisible);
      for (const ev of shown) {
        eventsWrap.appendChild(createEventPill(ev, dStr, weather));
      }

      if (dayEvents.length > maxVisible) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'more-events-btn';
        moreBtn.textContent = `他 ${dayEvents.length - maxVisible}件`;
        moreBtn.addEventListener('click', () => {
          openDayAgendaDrawer(dStr, dayEvents, holiday, weather);
        });
        eventsWrap.appendChild(moreBtn);
      }

      cell.appendChild(eventsWrap);
      gridEl.appendChild(cell);
    }
  }

  function createEventPill(ev, dateStr, weather) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `event-pill ${ev.allDay ? 'event-pill--allday' : 'event-pill--timed'}`;
    btn.style.setProperty('--ev-color', ev.effectiveColor);
    btn.title = `${ev.allDay ? '終日' : ev.startTime} ${ev.title}（${ev.calendar.name}）`;

    const impDot = document.createElement('span');
    impDot.className = `event-imp-dot event-imp-dot--${ev.importance}`;
    impDot.setAttribute('aria-hidden', 'true');
    btn.appendChild(impDot);

    if (ev.allDay) {
      const tag = document.createElement('span');
      tag.className = 'event-allday-tag';
      tag.textContent = '終日';
      btn.appendChild(tag);
    } else {
      const timeSpan = document.createElement('span');
      timeSpan.className = 'event-time';
      timeSpan.textContent = ev.occurrenceStartDate === dateStr ? ev.startTime : '〜';
      btn.appendChild(timeSpan);
    }

    const titleSpan = document.createElement('span');
    titleSpan.className = 'event-title-text';
    titleSpan.textContent = ev.title;
    btn.appendChild(titleSpan);

    if (ev.repeat !== 'NONE') {
      const repSpan = document.createElement('span');
      repSpan.className = 'event-repeat-icon';
      repSpan.title = '繰り返し予定';
      repSpan.innerHTML = getRepeatIconSvg();
      btn.appendChild(repSpan);
    }

    btn.addEventListener('click', () => {
      openEventDetailDrawer(ev, dateStr, weather);
    });

    return btn;
  }

  // =========================================================================
  // レンダリング：週表示 (S-05)
  // =========================================================================
  const WEEK_START_HOUR = 6;
  const WEEK_END_HOUR = 24;
  const HOUR_HEIGHT = 60; // 1時間 = 60px

  function renderWeekView() {
    const weekStart = startOfWeekSunday(state.cursorDate);
    const weekEnd = addDays(weekStart, 6);
    const occurrences = expandOccurrences(weekStart, weekEnd);

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      const dStr = formatDateStr(d);
      const dayEvents = getEventsForDay(dStr, occurrences);
      const weather = getWeatherForDay(dStr, dayEvents);
      weekDays.push({
        date: d,
        dateStr: dStr,
        dow: d.getDay(),
        holiday: HOLIDAYS[dStr] || null,
        events: dayEvents,
        weather
      });
    }

    // 1. 週ヘッダー
    const headerEl = document.getElementById('weekHeader');
    headerEl.innerHTML = '<div class="week-gutter-head">時刻</div>';

    for (const day of weekDays) {
      const head = document.createElement('div');
      head.className = 'week-day-head';
      if (day.dow === 0) head.classList.add('is-sun');
      if (day.dow === 6) head.classList.add('is-sat');
      if (day.holiday) head.classList.add('is-holiday');
      if (day.dateStr === TODAY_STR) head.classList.add('is-today');

      const top = document.createElement('div');
      top.className = 'week-day-head-top';

      const label = document.createElement('div');
      label.className = 'week-day-label';
      label.innerHTML = `<span class="week-dow">${WEEKDAYS_JP[day.dow]}</span><span class="week-date-num">${day.date.getDate()}</span>`;
      top.appendChild(label);

      if (day.weather) {
        const wChip = document.createElement('div');
        wChip.className = 'weather-chip';
        wChip.title = `${day.weather.locationLabel}${day.weather.isDefaultLocation ? '（デフォルト）' : ''}：${day.weather.label} / 最高 ${day.weather.max}℃・最低 ${day.weather.min}℃`;
        wChip.innerHTML = `${getWeatherIconSvg(day.weather.code)}<span class="temp-max">${day.weather.max}°</span><span class="temp-slash">/</span><span class="temp-min">${day.weather.min}°</span>`;
        top.appendChild(wChip);
      }

      head.appendChild(top);

      const sub = document.createElement('div');
      sub.className = 'week-day-sub';
      if (day.holiday) {
        const hol = document.createElement('span');
        hol.className = 'holiday-name';
        hol.textContent = day.holiday;
        sub.appendChild(hol);
      }
      head.appendChild(sub);

      headerEl.appendChild(head);
    }

    // 2. 終日予定レーン
    const alldayEl = document.getElementById('weekAllday');
    alldayEl.innerHTML = '<div class="week-allday-label">終日</div>';

    for (const day of weekDays) {
      const cell = document.createElement('div');
      cell.className = `week-allday-cell${day.dateStr === TODAY_STR ? ' is-today' : ''}`;
      const allDayEvents = day.events.filter(ev => ev.allDay);
      for (const ev of allDayEvents) {
        cell.appendChild(createEventPill(ev, day.dateStr, day.weather));
      }
      alldayEl.appendChild(cell);
    }

    // 3. タイムグリッド (06:00〜24:00)
    const gridEl = document.getElementById('weekTimegrid');
    gridEl.innerHTML = '';
    const totalHours = WEEK_END_HOUR - WEEK_START_HOUR;
    gridEl.style.minHeight = `${totalHours * HOUR_HEIGHT}px`;

    const axis = document.createElement('div');
    axis.className = 'week-time-axis';
    for (let h = WEEK_START_HOUR; h < WEEK_END_HOUR; h++) {
      const slot = document.createElement('div');
      slot.className = 'time-axis-slot';
      const span = document.createElement('span');
      span.textContent = `${String(h).padStart(2, '0')}:00`;
      slot.appendChild(span);
      axis.appendChild(slot);
    }
    gridEl.appendChild(axis);

    for (const day of weekDays) {
      const col = document.createElement('div');
      col.className = `week-day-col${day.dateStr === TODAY_STR ? ' is-today' : ''}`;

      // 現在時刻ライン（2026-12-15 10:30）
      if (day.dateStr === TODAY_STR) {
        const topPx = ((TODAY_TIME_MINUTES - WEEK_START_HOUR * 60) / 60) * HOUR_HEIGHT;
        if (topPx >= 0 && topPx <= totalHours * HOUR_HEIGHT) {
          const line = document.createElement('div');
          line.className = 'now-indicator';
          line.style.top = `${topPx}px`;
          line.title = '現在時刻（10:30）';
          col.appendChild(line);
        }
      }

      const timedEvents = day.events
        .filter(ev => !ev.allDay)
        .map(ev => {
          const startMin = ev.occurrenceStartDate === day.dateStr ? timeToMinutes(ev.startTime) : 0;
          const endMin = ev.occurrenceEndDate === day.dateStr ? timeToMinutes(ev.endTime) : 24 * 60;
          return {
            ev,
            startMin: Math.max(WEEK_START_HOUR * 60, startMin),
            endMin: Math.min(WEEK_END_HOUR * 60, Math.max(startMin + 30, endMin))
          };
        })
        .filter(item => item.endMin > WEEK_START_HOUR * 60 && item.startMin < WEEK_END_HOUR * 60);

      // 重なり計算（列割り当て）
      const laidOut = layoutOverlappingEvents(timedEvents);

      for (const item of laidOut) {
        const topPx = ((item.startMin - WEEK_START_HOUR * 60) / 60) * HOUR_HEIGHT;
        const heightPx = Math.max(26, ((item.endMin - item.startMin) / 60) * HOUR_HEIGHT - 2);
        const widthPct = 100 / item.colCount;
        const leftPct = item.colIndex * widthPct;

        const block = document.createElement('button');
        block.type = 'button';
        block.className = 'week-event';
        block.style.setProperty('--ev-color', item.ev.effectiveColor);
        block.style.top = `${topPx}px`;
        block.style.height = `${heightPx}px`;
        block.style.left = `calc(${leftPct}% + 2px)`;
        block.style.width = `calc(${widthPct}% - 4px)`;

        const topMeta = document.createElement('div');
        topMeta.className = 'week-event-top';

        const imp = document.createElement('span');
        imp.className = `event-imp-dot event-imp-dot--${item.ev.importance}`;
        topMeta.appendChild(imp);

        const timeTxt = document.createElement('span');
        timeTxt.textContent = `${item.ev.startTime}–${item.ev.endTime}`;
        topMeta.appendChild(timeTxt);

        if (item.ev.repeat !== 'NONE') {
          const rep = document.createElement('span');
          rep.className = 'event-repeat-icon';
          rep.innerHTML = getRepeatIconSvg();
          topMeta.appendChild(rep);
        }

        const titleDiv = document.createElement('div');
        titleDiv.className = 'week-event-title';
        titleDiv.textContent = item.ev.title;

        block.append(topMeta, titleDiv);

        if (item.ev.locationAddress && heightPx >= 58) {
          const locDiv = document.createElement('div');
          locDiv.className = 'week-event-loc';
          locDiv.textContent = item.ev.locationAddress;
          block.appendChild(locDiv);
        }

        block.addEventListener('click', () => {
          openEventDetailDrawer(item.ev, day.dateStr, day.weather);
        });

        col.appendChild(block);
      }

      gridEl.appendChild(col);
    }

    // 週表示に切り替えた際、08:00付近が見える位置にスクロール
    const scrollEl = document.getElementById('weekBodyScroll');
    if (scrollEl.scrollTop === 0) {
      scrollEl.scrollTop = 2 * HOUR_HEIGHT - 16;
    }
  }

  function layoutOverlappingEvents(items) {
    const sorted = [...items].sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);
    const clusters = [];
    let currentCluster = [];
    let clusterEnd = -1;

    for (const item of sorted) {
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

    const output = [];
    for (const cluster of clusters) {
      const colEnds = [];
      const placed = [];
      for (const item of cluster) {
        let colIndex = colEnds.findIndex(end => end <= item.startMin);
        if (colIndex === -1) {
          colIndex = colEnds.length;
          colEnds.push(item.endMin);
        } else {
          colEnds[colIndex] = item.endMin;
        }
        placed.push({ ...item, colIndex });
      }
      const colCount = colEnds.length;
      for (const p of placed) {
        output.push({ ...p, colCount });
      }
    }
    return output;
  }

  // =========================================================================
  // 通知ポップオーバー（閲覧専用）
  // =========================================================================
  function renderNotifications() {
    const unreadCount = NOTIFICATIONS.filter(n => !n.isRead).length;
    const badge = document.getElementById('unreadBadge');
    badge.textContent = String(unreadCount);
    badge.hidden = unreadCount === 0;

    document.getElementById('notificationSummary').textContent = `未読 ${unreadCount}件（閲覧専用）`;

    const listEl = document.getElementById('notificationList');
    listEl.innerHTML = '';

    for (const n of NOTIFICATIONS) {
      const li = document.createElement('li');
      li.className = `notification-item${n.isRead ? '' : ' is-unread'}`;

      const tagClass =
        n.type === 'IMPORTANT' ? 'notif-tag--important' :
        n.type === 'EVENT_CHANGED' ? 'notif-tag--changed' :
        n.type === 'REMINDER' ? 'notif-tag--reminder' : 'notif-tag--invitation';

      const dot = document.createElement('span');
      dot.className = 'notif-dot';
      dot.setAttribute('aria-hidden', 'true');

      const content = document.createElement('div');
      content.className = 'notif-content';

      const top = document.createElement('div');
      top.className = 'notif-top';

      const tag = document.createElement('span');
      tag.className = `notif-tag ${tagClass}`;
      tag.textContent = n.typeLabel;

      const time = document.createElement('span');
      time.className = 'notif-time';
      time.textContent = n.timeLabel;

      top.append(tag, time);

      const msg = document.createElement('p');
      msg.className = 'notif-message';
      msg.textContent = n.message;

      content.append(top, msg);
      li.append(dot, content);

      li.addEventListener('click', () => {
        closeAllPopovers();
        if (n.targetDate) {
          state.cursorDate = parseDate(n.targetDate);
          state.miniCursorDate = parseDate(n.targetDate);
          renderAll();

          if (n.eventId) {
            const d = parseDate(n.targetDate);
            const occs = expandOccurrences(d, d);
            const dayEvs = getEventsForDay(n.targetDate, occs);
            const targetEv = dayEvs.find(e => e.id === n.eventId);
            if (targetEv) {
              const weather = getWeatherForDay(n.targetDate, dayEvs);
              openEventDetailDrawer(targetEv, n.targetDate, weather);
            }
          }
        }
      });

      listEl.appendChild(li);
    }
  }

  // =========================================================================
  // 閲覧専用ドロワー（予定詳細 & 1日の予定一覧）
  // =========================================================================
  function formatRepeatLabel(ev) {
    if (ev.repeat === 'NONE') return 'なし';
    const d = parseDate(ev.startDate);
    const map = {
      DAILY: '毎日',
      WEEKLY: `毎週${WEEKDAYS_JP[d.getDay()]}曜日`,
      MONTHLY: `毎月${d.getDate()}日`
    };
    const base = map[ev.repeat] || ev.repeat;
    return ev.repeatUntil ? `${base}（〜${ev.repeatUntil.replaceAll('-', '/')}）` : base;
  }

  function formatRemindLabel(mins) {
    if (!mins) return 'なし';
    if (mins === 1440) return '1日前';
    if (mins >= 60) return `${mins / 60}時間前`;
    return `${mins}分前`;
  }

  function formatImportanceLabel(imp) {
    if (imp === 3) return '重要度：高';
    if (imp === 2) return '重要度：中';
    return '重要度：低';
  }

  function buildWeatherCard(dateStr, weather) {
    const card = document.createElement('div');
    card.className = 'weather-card';
    card.innerHTML = `
      <div class="weather-card-head">
        <span>${formatJapaneseFullDate(dateStr)} の天気</span>
        <span>${weather.locationLabel}${weather.isDefaultLocation ? '（デフォルト）' : ''}</span>
      </div>
      <div class="weather-card-main">
        <div class="weather-card-icon">${getWeatherIconSvg(weather.code)}</div>
        <div>
          <div class="weather-card-temps">
            <span class="temp-max">${weather.max}℃</span>
            <span class="temp-slash">/</span>
            <span class="temp-min">${weather.min}℃</span>
          </div>
          <div class="weather-card-meta">${weather.label}・降水確率 ${weather.precip}%</div>
        </div>
      </div>
    `;
    return card;
  }

  function openEventDetailDrawer(ev, dateStr, weather) {
    document.getElementById('drawerKicker').textContent = '予定の詳細（S-07 閲覧専用）';
    document.getElementById('drawerTitle').textContent = ev.title;

    const body = document.getElementById('drawerBody');
    body.innerHTML = '';

    // バッジ行（カレンダー・重要度）
    const badges = document.createElement('div');
    badges.className = 'detail-badges';

    const calBadge = document.createElement('span');
    calBadge.className = 'detail-badge';
    calBadge.innerHTML = `<span class="swatch-dot" style="background:${ev.effectiveColor}"></span>`;
    const calName = document.createElement('span');
    calName.textContent = `${ev.calendar.name}（${ev.calendar.typeLabel}）`;
    calBadge.appendChild(calName);

    const impBadge = document.createElement('span');
    impBadge.className = `detail-badge detail-badge--imp-${ev.importance}`;
    impBadge.textContent = formatImportanceLabel(ev.importance);

    badges.append(calBadge, impBadge);
    body.appendChild(badges);

    // 詳細項目リスト
    const dl = document.createElement('dl');
    dl.className = 'detail-list';

    const dateText = ev.occurrenceStartDate === ev.occurrenceEndDate
      ? (ev.allDay
        ? `${formatJapaneseFullDate(ev.occurrenceStartDate)}（終日）`
        : `${formatJapaneseFullDate(ev.occurrenceStartDate)} ${ev.startTime}〜${ev.endTime}`)
      : (ev.allDay
        ? `${formatJapaneseFullDate(ev.occurrenceStartDate)} 〜 ${formatJapaneseFullDate(ev.occurrenceEndDate)}（終日）`
        : `${formatJapaneseFullDate(ev.occurrenceStartDate)} ${ev.startTime} 〜 ${formatJapaneseFullDate(ev.occurrenceEndDate)} ${ev.endTime}`);

    const rows = [
      ['日時', dateText],
      ['繰り返し', formatRepeatLabel(ev)],
      ['場所', ev.locationAddress || '未設定'],
      ['リマインダー', formatRemindLabel(ev.remindMinutes)],
      ['メモ', ev.memo || '（メモはありません）']
    ];

    for (const [label, value] of rows) {
      const row = document.createElement('div');
      row.className = 'detail-row';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      row.append(dt, dd);
      dl.appendChild(row);
    }

    body.appendChild(dl);

    // その日の天気
    if (weather) {
      body.appendChild(buildWeatherCard(dateStr, weather));
    }

    // 閲覧専用バナー
    const note = document.createElement('div');
    note.className = 'readonly-banner';
    note.textContent = 'このモックアップは閲覧専用です。予定の編集・削除操作は含まれていません。';
    body.appendChild(note);

    showDrawer();
  }

  function openDayAgendaDrawer(dateStr, dayEvents, holiday, weather) {
    document.getElementById('drawerKicker').textContent = holiday ? `祝日：${holiday}` : '1日の予定一覧（重要度順）';
    document.getElementById('drawerTitle').textContent = formatJapaneseFullDate(dateStr);

    const body = document.getElementById('drawerBody');
    body.innerHTML = '';

    if (weather) {
      body.appendChild(buildWeatherCard(dateStr, weather));
    }

    const list = document.createElement('div');
    list.className = 'agenda-list';

    for (const ev of dayEvents) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'agenda-card';
      card.style.setProperty('--ev-color', ev.effectiveColor);

      const top = document.createElement('div');
      top.className = 'agenda-card-top';
      const timeSpan = document.createElement('span');
      timeSpan.textContent = ev.allDay ? '終日' : `${ev.startTime}〜${ev.endTime}`;
      const impSpan = document.createElement('span');
      impSpan.textContent = formatImportanceLabel(ev.importance);
      top.append(timeSpan, impSpan);

      const title = document.createElement('div');
      title.className = 'agenda-card-title';
      title.textContent = ev.title;

      const sub = document.createElement('div');
      sub.className = 'agenda-card-sub';
      const calTxt = document.createElement('span');
      calTxt.textContent = ev.calendar.name;
      sub.appendChild(calTxt);
      if (ev.locationAddress) {
        const locTxt = document.createElement('span');
        locTxt.textContent = `・${ev.locationAddress}`;
        sub.appendChild(locTxt);
      }

      card.append(top, title, sub);
      card.addEventListener('click', () => {
        openEventDetailDrawer(ev, dateStr, weather);
      });
      list.appendChild(card);
    }

    body.appendChild(list);
    showDrawer();
  }

  function showDrawer() {
    document.getElementById('drawerOverlay').hidden = false;
    document.getElementById('detailDrawer').hidden = false;
  }

  function closeDrawer() {
    document.getElementById('drawerOverlay').hidden = true;
    document.getElementById('detailDrawer').hidden = true;
  }

  // =========================================================================
  // ポップオーバー・サイドバー・トースト制御
  // =========================================================================
  function closeAllPopovers() {
    const notif = document.getElementById('notificationPopover');
    const menu = document.getElementById('menuPopover');
    notif.hidden = true;
    menu.hidden = true;
    document.getElementById('btnNotifications').setAttribute('aria-expanded', 'false');
    document.getElementById('btnMenu').setAttribute('aria-expanded', 'false');
  }

  function togglePopover(popoverId, btnId) {
    const target = document.getElementById(popoverId);
    const willOpen = target.hidden;
    closeAllPopovers();
    if (willOpen) {
      target.hidden = false;
      document.getElementById(btnId).setAttribute('aria-expanded', 'true');
    }
  }

  function closeSidebarMobile() {
    document.getElementById('sidebar').classList.remove('is-open');
    document.getElementById('sidebarBackdrop').hidden = true;
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  // =========================================================================
  // 全体レンダリング
  // =========================================================================
  function renderAll() {
    renderHeader();
    renderCalendarFilters();
    renderMiniCalendar();

    const monthView = document.getElementById('monthView');
    const weekView = document.getElementById('weekView');

    if (state.view === 'month') {
      monthView.hidden = false;
      weekView.hidden = true;
      renderMonthView();
    } else {
      monthView.hidden = true;
      weekView.hidden = false;
      renderWeekView();
    }
  }

  // =========================================================================
  // イベントリスナー登録
  // =========================================================================
  function initEvents() {
    // 今日
    document.getElementById('btnToday').addEventListener('click', () => {
      state.cursorDate = parseDate(TODAY_STR);
      state.miniCursorDate = parseDate(TODAY_STR);
      renderAll();
    });

    // 前へ / 次へ
    document.getElementById('btnPrev').addEventListener('click', () => {
      if (state.view === 'month') {
        state.cursorDate = new Date(state.cursorDate.getFullYear(), state.cursorDate.getMonth() - 1, 1);
      } else {
        state.cursorDate = addDays(state.cursorDate, -7);
      }
      state.miniCursorDate = new Date(state.cursorDate);
      renderAll();
    });

    document.getElementById('btnNext').addEventListener('click', () => {
      if (state.view === 'month') {
        state.cursorDate = new Date(state.cursorDate.getFullYear(), state.cursorDate.getMonth() + 1, 1);
      } else {
        state.cursorDate = addDays(state.cursorDate, 7);
      }
      state.miniCursorDate = new Date(state.cursorDate);
      renderAll();
    });

    // ミニカレンダー月送り
    document.getElementById('miniPrev').addEventListener('click', () => {
      state.miniCursorDate = new Date(state.miniCursorDate.getFullYear(), state.miniCursorDate.getMonth() - 1, 1);
      renderMiniCalendar();
    });

    document.getElementById('miniNext').addEventListener('click', () => {
      state.miniCursorDate = new Date(state.miniCursorDate.getFullYear(), state.miniCursorDate.getMonth() + 1, 1);
      renderMiniCalendar();
    });

    // 月 / 週 切り替え
    for (const tab of document.querySelectorAll('.view-tab')) {
      tab.addEventListener('click', () => {
        const nextView = tab.dataset.view;
        if (nextView && nextView !== state.view) {
          state.view = nextView;
          renderAll();
        }
      });
    }

    // 重要度フィルタ
    document.getElementById('importanceFilterList').addEventListener('change', (e) => {
      const input = e.target;
      if (input.tagName !== 'INPUT') return;
      const val = Number(input.value);
      if (input.checked) {
        state.importanceFilter.add(val);
      } else {
        state.importanceFilter.delete(val);
      }
      renderAll();
    });

    // 通知・メニューポップオーバー
    document.getElementById('btnNotifications').addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover('notificationPopover', 'btnNotifications');
    });

    document.getElementById('btnMenu').addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover('menuPopover', 'btnMenu');
    });

    for (const btn of document.querySelectorAll('[data-close-popover]')) {
      btn.addEventListener('click', closeAllPopovers);
    }

    for (const item of document.querySelectorAll('[data-dummy-menu]')) {
      item.addEventListener('click', () => {
        const label = item.dataset.dummyMenu;
        closeAllPopovers();
        showToast(`「${label}」は閲覧専用モックアップのため遷移しません`);
      });
    }

    // ドロワー閉じる
    document.getElementById('btnCloseDrawer').addEventListener('click', closeDrawer);
    document.getElementById('drawerOverlay').addEventListener('click', closeDrawer);

    // モバイルサイドバー
    document.getElementById('sidebarToggle').addEventListener('click', () => {
      const sb = document.getElementById('sidebar');
      const open = !sb.classList.contains('is-open');
      sb.classList.toggle('is-open', open);
      document.getElementById('sidebarBackdrop').hidden = !open;
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', closeSidebarMobile);

    // 外側クリック・Escキーで閉じる
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.popover-anchor')) {
        closeAllPopovers();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllPopovers();
        closeDrawer();
        closeSidebarMobile();
      }
    });
  }

  // =========================================================================
  // 初期化
  // =========================================================================
  initEvents();
  renderNotifications();
  renderAll();
})();
