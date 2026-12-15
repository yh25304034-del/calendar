-- =============================================================================
-- コヨミン ダミーデータ（開発・動作確認用）
--   対応文書：docs/設計書_v0.4.md、docs/DB定義書_v0.5.md
--   前提    ：sql/01_schema.sql を実行済みであること
--
-- 実行方法（例）
--   mysql -u root -p < sql/02_dummy_data.sql
--   最初に全テーブルを空にしてから入れ直すので、何度実行しても同じ状態になります。
--
-- ■ 日時の書き方
--   DB には UTC で保存します（DB定義書「1. 共通ルール」）。
--   読みやすいように、このファイルでは日本時間（JST）で書き、
--     '2026-12-15 17:00:00' - INTERVAL 9 HOUR
--   のように 9時間引いて UTC にしています。
--   DATE 型の列（repeat_until・holiday_date・forecast_date）は JST の日付をそのまま入れます。
--
-- ■ 終日予定（is_all_day = 1）
--   start_at は開始日の JST 00:00:00、end_at は終了日の JST 23:59:59 を UTC にした値です
--   （設計書 7.3・DB定義書 3.6）。
--
-- ■ データの「現在時刻」
--   2026-12-15（火）10:30 JST ごろを想定しています。
--   繰り返し予定（バイト・ゼミ・練習など）は終わりがないか長めなので、日付が過ぎても表示されます。
--
-- ■ OTP・招待トークンのハッシュ
--   code_hash・token_hash は SHA2() で作った「それらしい値」です。本物の HMAC ではないので、
--   このデータの OTP・招待リンクでログインや承諾はできません。
--   動作確認では、アプリから OTP・招待を新しく発行してください（スタブがファイルに書き出す）。
--
-- ■ テスト用アカウント（メールアドレスはすべて example.com）
--   ID | 名前        | メールアドレス                | 状態      | 主な役割
--   ---+-------------+-------------------------------+-----------+--------------------------------------------
--    1 | 山田 太郎   | taro.yamada@example.com       | ACTIVE    | メインのデモ用。ゼミ・学園祭準備の OWNER
--    2 | 佐藤 花子   | hanako.sato@example.com       | ACTIVE    | ゼミ・旅行の EDITOR、フットサルの VIEWER
--    3 | 鈴木 一郎   | ichiro.suzuki@example.com     | ACTIVE    | フットサルの OWNER。重要度「中」以上でメール通知、天気7日
--    4 | 高橋 美咲   | misaki.takahashi@example.com  | ACTIVE    | 旅行の OWNER。メール通知なし、個人カレンダーに天気の住所なし
--    5 | 田中 健太   | kenta.tanaka@example.com      | ACTIVE    | パブリックカレンダー2つの OWNER
--    6 | 中村 結衣   | yui.nakamura@example.com      | ACTIVE    | パブリックカレンダーの購読だけ。天気3日
--    7 | 渡辺 翔     | withdrawn+7@invalid           | WITHDRAWN | 退会済み（メールアドレスは書き換え済み）
--    8 | 伊藤 さくら | sakura.ito@example.com        | PENDING   | 会員登録の途中（OTP 確認前）
--
-- ■ カレンダー
--   ID | 名前                       | 種類     | OWNER | メンバー
--   ---+----------------------------+----------+-------+------------------------------------------
--   1〜7| マイカレンダー             | PERSONAL | 1〜7  | 本人のみ（7 は退会により論理削除済み）
--    8 | ゼミ（情報システム研究室） | SHARED   | 1     | 2:EDITOR、3:VIEWER（4 と未登録者に招待中）
--    9 | フットサルサークル         | SHARED   | 3     | 1:EDITOR、4:EDITOR、2:VIEWER（非表示）
--   10 | 北海道旅行                 | SHARED   | 4     | 2:EDITOR
--   11 | 学園祭準備                 | SHARED   | 1     | 2:EDITOR（論理削除済み）
--   12 | 情報学部 学年暦            | PUBLIC   | 5     | 購読：1、3（非表示）、6
--   13 | 新宿エリア イベント情報    | PUBLIC   | 5     | 購読：4、6、1（非表示）
--
--   公開URL：/public/a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f601（学年暦）
--             /public/c7d8e9f0-1a2b-4c3d-9e4f-5a6b7c8d9e02（新宿エリア）
--
-- ■ ID の付け方
--   予定ID（event_id）は「カレンダーID × 100 ＋ 連番」にしています（例：カレンダー8 の予定は 801〜）。
--   新しく登録した行は、AUTO_INCREMENT により今ある最大のID＋1から振られます。
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

USE koyomin;

-- -----------------------------------------------------------------------------
-- 全テーブルを空にする（AUTO_INCREMENT も初期化される）
-- -----------------------------------------------------------------------------
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE events;
TRUNCATE TABLE calendar_invitations;
TRUNCATE TABLE calendar_members;
TRUNCATE TABLE calendars;
TRUNCATE TABLE auth_otps;
TRUNCATE TABLE users;
TRUNCATE TABLE holidays;
TRUNCATE TABLE weather_caches;
SET FOREIGN_KEY_CHECKS = 1;

START TRANSACTION;

-- -----------------------------------------------------------------------------
-- users（ユーザー）
-- -----------------------------------------------------------------------------
INSERT INTO users
  (user_id, email, user_name, status, weather_days, notify_min_importance,
   last_login_at, created_at, updated_at, deleted_at)
VALUES
  (1, 'taro.yamada@example.com',      '山田 太郎',   'ACTIVE',    14, 3,
   '2026-12-15 09:59:00' - INTERVAL 9 HOUR, '2026-09-20 21:00:00' - INTERVAL 9 HOUR, '2026-12-15 09:59:00' - INTERVAL 9 HOUR, NULL),
  (2, 'hanako.sato@example.com',      '佐藤 花子',   'ACTIVE',    14, 3,
   '2026-12-14 20:55:00' - INTERVAL 9 HOUR, '2026-09-25 19:30:00' - INTERVAL 9 HOUR, '2026-12-14 20:55:00' - INTERVAL 9 HOUR, NULL),
  -- 重要度「中」以上をメール通知、天気は7日分
  (3, 'ichiro.suzuki@example.com',    '鈴木 一郎',   'ACTIVE',     7, 2,
   '2026-12-15 10:21:00' - INTERVAL 9 HOUR, '2026-09-28 12:10:00' - INTERVAL 9 HOUR, '2026-12-15 10:21:00' - INTERVAL 9 HOUR, NULL),
  -- メール通知しない（notify_min_importance = NULL）
  (4, 'misaki.takahashi@example.com', '高橋 美咲',   'ACTIVE',    14, NULL,
   '2026-12-13 22:30:00' - INTERVAL 9 HOUR, '2026-10-05 18:45:00' - INTERVAL 9 HOUR, '2026-12-13 22:30:00' - INTERVAL 9 HOUR, NULL),
  (5, 'kenta.tanaka@example.com',     '田中 健太',   'ACTIVE',    14, 3,
   '2026-12-12 17:40:00' - INTERVAL 9 HOUR, '2026-10-10 10:00:00' - INTERVAL 9 HOUR, '2026-12-12 17:40:00' - INTERVAL 9 HOUR, NULL),
  -- 天気は3日分だけ表示
  (6, 'yui.nakamura@example.com',     '中村 結衣',   'ACTIVE',     3, 3,
   '2026-12-11 08:15:00' - INTERVAL 9 HOUR, '2026-11-15 13:20:00' - INTERVAL 9 HOUR, '2026-12-11 08:15:00' - INTERVAL 9 HOUR, NULL),
  -- 退会済み：再登録できるよう、メールアドレスを withdrawn+<user_id>@invalid に書き換えてある（設計書 13. 未決事項 No.6）
  (7, 'withdrawn+7@invalid',          '渡辺 翔',     'WITHDRAWN', 14, 3,
   '2026-11-28 23:00:00' - INTERVAL 9 HOUR, '2026-10-20 16:00:00' - INTERVAL 9 HOUR, '2026-12-01 20:00:00' - INTERVAL 9 HOUR,
   '2026-12-01 20:00:00' - INTERVAL 9 HOUR),
  -- 仮登録（OTP の確認前）。カレンダーは本登録のときに作るので、まだない
  (8, 'sakura.ito@example.com',       '伊藤 さくら', 'PENDING',   14, 3,
   NULL, '2026-12-15 10:25:00' - INTERVAL 9 HOUR, '2026-12-15 10:25:00' - INTERVAL 9 HOUR, NULL);

-- -----------------------------------------------------------------------------
-- auth_otps（認証コード）
-- -----------------------------------------------------------------------------
INSERT INTO auth_otps
  (otp_id, user_id, purpose, target_email, code_hash, attempt_count, expires_at, used_at, created_at)
VALUES
  -- 会員登録で使用済み（古いので CleanupJob の削除対象）
  (1, 2, 'REGISTER', NULL, SHA2('dummy-otp-1', 256), 0,
   '2026-09-25 19:40:00' - INTERVAL 9 HOUR, '2026-09-25 19:31:00' - INTERVAL 9 HOUR, '2026-09-25 19:30:00' - INTERVAL 9 HOUR),
  -- 使われないまま期限切れ（CleanupJob の削除対象）
  (2, 1, 'LOGIN', NULL, SHA2('dummy-otp-2', 256), 0,
   '2026-12-10 08:10:00' - INTERVAL 9 HOUR, NULL, '2026-12-10 08:00:00' - INTERVAL 9 HOUR),
  -- 5回まちがえて無効になったもの
  (3, 4, 'LOGIN', NULL, SHA2('dummy-otp-3', 256), 5,
   '2026-12-14 22:10:00' - INTERVAL 9 HOUR, NULL, '2026-12-14 22:00:00' - INTERVAL 9 HOUR),
  -- 今朝のログインで使用済み
  (4, 1, 'LOGIN', NULL, SHA2('dummy-otp-4', 256), 0,
   '2026-12-15 10:08:00' - INTERVAL 9 HOUR, '2026-12-15 09:59:00' - INTERVAL 9 HOUR, '2026-12-15 09:58:00' - INTERVAL 9 HOUR),
  -- メールアドレス変更の確認待ち（target_email に変更後のアドレス）
  (5, 3, 'EMAIL_CHANGE', 'ichiro.suzuki.new@example.com', SHA2('dummy-otp-5', 256), 0,
   '2026-12-15 10:32:00' - INTERVAL 9 HOUR, NULL, '2026-12-15 10:22:00' - INTERVAL 9 HOUR),
  -- 仮登録ユーザーの確認待ち（1回まちがえた）
  (6, 8, 'REGISTER', NULL, SHA2('dummy-otp-6', 256), 1,
   '2026-12-15 10:35:00' - INTERVAL 9 HOUR, NULL, '2026-12-15 10:25:00' - INTERVAL 9 HOUR);

-- -----------------------------------------------------------------------------
-- calendars（カレンダー）
--   天気用の緯度・経度は、区役所付近のおおよその値
-- -----------------------------------------------------------------------------
INSERT INTO calendars
  (calendar_id, calendar_name, calendar_type, owner_user_id, public_token, description,
   weather_address, weather_lat, weather_lng, created_at, updated_at, deleted_at)
VALUES
  -- 個人カレンダー（会員登録の完了時に自動で作られたもの）
  (1, 'マイカレンダー', 'PERSONAL', 1, NULL, NULL,
   '東京都新宿区',           35.693825, 139.703356,
   '2026-09-20 21:01:00' - INTERVAL 9 HOUR, '2026-09-20 21:10:00' - INTERVAL 9 HOUR, NULL),
  (2, 'マイカレンダー', 'PERSONAL', 2, NULL, NULL,
   '神奈川県横浜市西区',     35.453700, 139.618500,
   '2026-09-25 19:31:00' - INTERVAL 9 HOUR, '2026-09-25 19:40:00' - INTERVAL 9 HOUR, NULL),
  (3, 'マイカレンダー', 'PERSONAL', 3, NULL, NULL,
   '埼玉県さいたま市大宮区', 35.906300, 139.629000,
   '2026-09-28 12:11:00' - INTERVAL 9 HOUR, '2026-09-28 12:20:00' - INTERVAL 9 HOUR, NULL),
  -- 天気の住所を設定していない（場所つきの予定がない日は天気が出ない）
  (4, 'マイカレンダー', 'PERSONAL', 4, NULL, NULL,
   NULL, NULL, NULL,
   '2026-10-05 18:46:00' - INTERVAL 9 HOUR, '2026-10-05 18:46:00' - INTERVAL 9 HOUR, NULL),
  (5, 'マイカレンダー', 'PERSONAL', 5, NULL, NULL,
   '千葉県千葉市中央区',     35.607300, 140.106300,
   '2026-10-10 10:01:00' - INTERVAL 9 HOUR, '2026-10-10 10:05:00' - INTERVAL 9 HOUR, NULL),
  (6, 'マイカレンダー', 'PERSONAL', 6, NULL, NULL,
   '東京都渋谷区',           35.664000, 139.698200,
   '2026-11-15 13:21:00' - INTERVAL 9 HOUR, '2026-11-15 13:30:00' - INTERVAL 9 HOUR, NULL),
  -- 退会したユーザーの個人カレンダー（論理削除済み）
  (7, 'マイカレンダー', 'PERSONAL', 7, NULL, NULL,
   '東京都中野区',           35.707400, 139.663800,
   '2026-10-20 16:01:00' - INTERVAL 9 HOUR, '2026-12-01 20:00:00' - INTERVAL 9 HOUR, '2026-12-01 20:00:00' - INTERVAL 9 HOUR),

  -- プライベート共有カレンダー
  (8, 'ゼミ（情報システム研究室）', 'SHARED', 1, NULL, '研究室のゼミ・発表・締切を共有する',
   '東京都千代田区',         35.694003, 139.753594,
   '2026-10-01 11:30:00' - INTERVAL 9 HOUR, '2026-10-01 11:35:00' - INTERVAL 9 HOUR, NULL),
  (9, 'フットサルサークル', 'SHARED', 3, NULL, '練習と試合の予定',
   '埼玉県さいたま市大宮区', 35.906300, 139.629000,
   '2026-10-30 21:00:00' - INTERVAL 9 HOUR, '2026-10-30 21:05:00' - INTERVAL 9 HOUR, NULL),
  (10, '北海道旅行', 'SHARED', 4, NULL, '2月の卒業旅行の計画',
   '北海道札幌市中央区',     43.055400, 141.340900,
   '2026-11-20 22:00:00' - INTERVAL 9 HOUR, '2026-11-20 22:00:00' - INTERVAL 9 HOUR, NULL),
  -- 学園祭が終わったので OWNER が削除した（論理削除）
  (11, '学園祭準備', 'SHARED', 1, NULL, '学園祭の準備用',
   NULL, NULL, NULL,
   '2026-09-22 10:00:00' - INTERVAL 9 HOUR, '2026-11-10 12:00:00' - INTERVAL 9 HOUR, '2026-11-10 12:00:00' - INTERVAL 9 HOUR),

  -- パブリックカレンダー（public_token は UUID。天気の住所は公開画面には出さない）
  (12, '情報学部 学年暦', 'PUBLIC', 5, 'a3f1c2d4-5b6e-4f70-8a91-b2c3d4e5f601', '授業期間・試験・休業期間',
   '東京都千代田区',         35.694003, 139.753594,
   '2026-10-12 09:00:00' - INTERVAL 9 HOUR, '2026-10-12 09:00:00' - INTERVAL 9 HOUR, NULL),
  (13, '新宿エリア イベント情報', 'PUBLIC', 5, 'c7d8e9f0-1a2b-4c3d-9e4f-5a6b7c8d9e02', '新宿周辺のイベントをまとめたカレンダー',
   '東京都新宿区',           35.693825, 139.703356,
   '2026-11-01 15:00:00' - INTERVAL 9 HOUR, '2026-11-01 15:00:00' - INTERVAL 9 HOUR, NULL);

-- -----------------------------------------------------------------------------
-- calendar_members（カレンダーメンバー）
--   calendars.owner_user_id と OWNER の行は必ず同じ人にする
-- -----------------------------------------------------------------------------
INSERT INTO calendar_members
  (member_id, calendar_id, user_id, role, join_type, display_color, is_visible, joined_at)
VALUES
  -- 個人カレンダー
  ( 1,  1, 1, 'OWNER',  'OWNER',      '#4A90D9', 1, '2026-09-20 21:01:00' - INTERVAL 9 HOUR),
  ( 2,  2, 2, 'OWNER',  'OWNER',      '#E91E63', 1, '2026-09-25 19:31:00' - INTERVAL 9 HOUR),
  ( 3,  3, 3, 'OWNER',  'OWNER',      '#4A90D9', 1, '2026-09-28 12:11:00' - INTERVAL 9 HOUR),
  ( 4,  4, 4, 'OWNER',  'OWNER',      '#9B59B6', 1, '2026-10-05 18:46:00' - INTERVAL 9 HOUR),
  ( 5,  5, 5, 'OWNER',  'OWNER',      '#4A90D9', 1, '2026-10-10 10:01:00' - INTERVAL 9 HOUR),
  ( 6,  6, 6, 'OWNER',  'OWNER',      '#1ABC9C', 1, '2026-11-15 13:21:00' - INTERVAL 9 HOUR),
  ( 7,  7, 7, 'OWNER',  'OWNER',      '#4A90D9', 1, '2026-10-20 16:01:00' - INTERVAL 9 HOUR),
  -- 8 ゼミ
  ( 8,  8, 1, 'OWNER',  'OWNER',      '#27AE60', 1, '2026-10-01 11:30:00' - INTERVAL 9 HOUR),
  ( 9,  8, 2, 'EDITOR', 'INVITED',    '#F39C12', 1, '2026-10-01 20:00:00' - INTERVAL 9 HOUR),
  (10,  8, 3, 'VIEWER', 'INVITED',    '#27AE60', 1, '2026-10-02 09:00:00' - INTERVAL 9 HOUR),
  -- 9 フットサルサークル（佐藤さんは重ね表示を OFF にしている）
  (11,  9, 3, 'OWNER',  'OWNER',      '#E74C3C', 1, '2026-10-30 21:00:00' - INTERVAL 9 HOUR),
  (12,  9, 1, 'EDITOR', 'INVITED',    '#16A085', 1, '2026-11-01 12:30:00' - INTERVAL 9 HOUR),
  (13,  9, 4, 'EDITOR', 'INVITED',    '#E67E22', 1, '2026-11-01 19:00:00' - INTERVAL 9 HOUR),
  (14,  9, 2, 'VIEWER', 'INVITED',    '#8E44AD', 0, '2026-11-02 08:00:00' - INTERVAL 9 HOUR),
  -- 10 北海道旅行
  (15, 10, 4, 'OWNER',  'OWNER',      '#3498DB', 1, '2026-11-20 22:00:00' - INTERVAL 9 HOUR),
  (16, 10, 2, 'EDITOR', 'INVITED',    '#00BCD4', 1, '2026-11-20 23:10:00' - INTERVAL 9 HOUR),
  -- 11 学園祭準備（カレンダーは論理削除済み）
  (17, 11, 1, 'OWNER',  'OWNER',      '#F1C40F', 1, '2026-09-22 10:00:00' - INTERVAL 9 HOUR),
  (18, 11, 2, 'EDITOR', 'INVITED',    '#F1C40F', 1, '2026-09-26 18:00:00' - INTERVAL 9 HOUR),
  -- 12 情報学部 学年暦（購読者は VIEWER / SUBSCRIBED）
  (19, 12, 5, 'OWNER',  'OWNER',      '#34495E', 1, '2026-10-12 09:00:00' - INTERVAL 9 HOUR),
  (20, 12, 1, 'VIEWER', 'SUBSCRIBED', '#7F8C8D', 1, '2026-10-15 12:00:00' - INTERVAL 9 HOUR),
  (21, 12, 3, 'VIEWER', 'SUBSCRIBED', '#7F8C8D', 0, '2026-10-16 18:00:00' - INTERVAL 9 HOUR),
  (22, 12, 6, 'VIEWER', 'SUBSCRIBED', '#95A5A6', 1, '2026-11-16 09:00:00' - INTERVAL 9 HOUR),
  -- 13 新宿エリア イベント情報（購読者は VIEWER / SUBSCRIBED）
  (23, 13, 5, 'OWNER',  'OWNER',      '#D35400', 1, '2026-11-01 15:00:00' - INTERVAL 9 HOUR),
  (24, 13, 4, 'VIEWER', 'SUBSCRIBED', '#D35400', 1, '2026-11-05 20:00:00' - INTERVAL 9 HOUR),
  (25, 13, 6, 'VIEWER', 'SUBSCRIBED', '#C0392B', 1, '2026-11-16 09:05:00' - INTERVAL 9 HOUR),
  (26, 13, 1, 'VIEWER', 'SUBSCRIBED', '#D35400', 0, '2026-11-10 21:00:00' - INTERVAL 9 HOUR);

-- -----------------------------------------------------------------------------
-- calendar_invitations（カレンダー招待）
--   承諾済みの招待は、responded_at と calendar_members.joined_at を同じ時刻にしてある
-- -----------------------------------------------------------------------------
INSERT INTO calendar_invitations
  (invitation_id, calendar_id, inviter_user_id, invitee_email, role, token_hash, status,
   expires_at, responded_user_id, responded_at, created_at)
VALUES
  -- 8 ゼミ
  ( 1,  8, 1, 'hanako.sato@example.com',      'EDITOR', SHA2('dummy-invitation-1', 256),  'ACCEPTED',
   '2026-10-08 12:00:00' - INTERVAL 9 HOUR, 2,    '2026-10-01 20:00:00' - INTERVAL 9 HOUR, '2026-10-01 12:00:00' - INTERVAL 9 HOUR),
  ( 2,  8, 1, 'ichiro.suzuki@example.com',    'VIEWER', SHA2('dummy-invitation-2', 256),  'ACCEPTED',
   '2026-10-08 12:05:00' - INTERVAL 9 HOUR, 3,    '2026-10-02 09:00:00' - INTERVAL 9 HOUR, '2026-10-01 12:05:00' - INTERVAL 9 HOUR),
  -- 登録済みユーザーへの招待（承諾待ち）→ INVITATION の通知あり
  ( 3,  8, 1, 'misaki.takahashi@example.com', 'EDITOR', SHA2('dummy-invitation-3', 256),  'PENDING',
   '2026-12-20 15:00:00' - INTERVAL 9 HOUR, NULL, NULL,                                    '2026-12-13 15:00:00' - INTERVAL 9 HOUR),
  -- 未登録の人への招待（承諾待ち）→ アプリ内通知はなし
  ( 4,  8, 1, 'newcomer@example.com',         'VIEWER', SHA2('dummy-invitation-4', 256),  'PENDING',
   '2026-12-21 18:00:00' - INTERVAL 9 HOUR, NULL, NULL,                                    '2026-12-14 18:00:00' - INTERVAL 9 HOUR),
  -- 9 フットサルサークル
  ( 5,  9, 3, 'taro.yamada@example.com',      'EDITOR', SHA2('dummy-invitation-5', 256),  'ACCEPTED',
   '2026-11-08 12:00:00' - INTERVAL 9 HOUR, 1,    '2026-11-01 12:30:00' - INTERVAL 9 HOUR, '2026-11-01 12:00:00' - INTERVAL 9 HOUR),
  ( 6,  9, 3, 'misaki.takahashi@example.com', 'EDITOR', SHA2('dummy-invitation-6', 256),  'ACCEPTED',
   '2026-11-08 12:01:00' - INTERVAL 9 HOUR, 4,    '2026-11-01 19:00:00' - INTERVAL 9 HOUR, '2026-11-01 12:01:00' - INTERVAL 9 HOUR),
  ( 7,  9, 3, 'hanako.sato@example.com',      'VIEWER', SHA2('dummy-invitation-7', 256),  'ACCEPTED',
   '2026-11-08 12:02:00' - INTERVAL 9 HOUR, 2,    '2026-11-02 08:00:00' - INTERVAL 9 HOUR, '2026-11-01 12:02:00' - INTERVAL 9 HOUR),
  -- 辞退
  ( 8,  9, 3, 'kenta.tanaka@example.com',     'VIEWER', SHA2('dummy-invitation-8', 256),  'DECLINED',
   '2026-11-08 12:03:00' - INTERVAL 9 HOUR, 5,    '2026-11-03 10:00:00' - INTERVAL 9 HOUR, '2026-11-01 12:03:00' - INTERVAL 9 HOUR),
  -- OWNER が取り消した
  ( 9,  9, 3, 'old.friend@example.com',       'VIEWER', SHA2('dummy-invitation-9', 256),  'REVOKED',
   '2026-11-08 12:04:00' - INTERVAL 9 HOUR, NULL, NULL,                                    '2026-11-01 12:04:00' - INTERVAL 9 HOUR),
  -- PENDING のまま期限切れ（CleanupJob の整理対象）
  (10,  9, 3, 'late.reply@example.com',       'VIEWER', SHA2('dummy-invitation-10', 256), 'PENDING',
   '2026-11-27 20:00:00' - INTERVAL 9 HOUR, NULL, NULL,                                    '2026-11-20 20:00:00' - INTERVAL 9 HOUR),
  -- 10 北海道旅行
  (11, 10, 4, 'hanako.sato@example.com',      'EDITOR', SHA2('dummy-invitation-11', 256), 'ACCEPTED',
   '2026-11-27 22:05:00' - INTERVAL 9 HOUR, 2,    '2026-11-20 23:10:00' - INTERVAL 9 HOUR, '2026-11-20 22:05:00' - INTERVAL 9 HOUR),
  -- 11 学園祭準備
  (12, 11, 1, 'hanako.sato@example.com',      'EDITOR', SHA2('dummy-invitation-12', 256), 'ACCEPTED',
   '2026-10-03 17:00:00' - INTERVAL 9 HOUR, 2,    '2026-09-26 18:00:00' - INTERVAL 9 HOUR, '2026-09-26 17:00:00' - INTERVAL 9 HOUR);

-- -----------------------------------------------------------------------------
-- events（予定）
--   列の順番：
--   event_id, calendar_id, created_by, title, start_at, end_at, is_all_day, event_color, importance,
--   location_address, location_municipality, location_lat, location_lng, memo, repeat_rule, repeat_until,
--   remind_minutes, lock_version, created_at, updated_at, deleted_at
--   ※ location_lat・location_lng は location_municipality（市区町村）の代表座標（キャッシュ共有用）
-- -----------------------------------------------------------------------------
INSERT INTO events
  (event_id, calendar_id, created_by, title, start_at, end_at, is_all_day, event_color, importance,
   location_address, location_municipality, location_lat, location_lng, memo, repeat_rule, repeat_until,
   remind_minutes, lock_version, created_at, updated_at, deleted_at)
VALUES
  -- ===== カレンダー1：山田 太郎のマイカレンダー =====
  -- 毎週火曜のバイト（設計書 6.3 A-33 のレスポンス例と同じ内容）
  (101, 1, 1, 'バイト', '2026-11-03 17:00:00' - INTERVAL 9 HOUR, '2026-11-03 22:00:00' - INTERVAL 9 HOUR, 0, '#E67E22', 2,
   '東京都新宿区西新宿1丁目', '東京都新宿区', 35.693825, 139.703356, 'カフェ（新宿西口店）のシフト', 'WEEKLY', NULL, 60,
   0, '2026-11-01 20:00:00' - INTERVAL 9 HOUR, '2026-11-01 20:00:00' - INTERVAL 9 HOUR, NULL),
  -- 毎週土曜のバイト（同じ予定名が2つ → 入力候補では1つにまとまる）
  (102, 1, 1, 'バイト', '2026-11-07 10:00:00' - INTERVAL 9 HOUR, '2026-11-07 15:00:00' - INTERVAL 9 HOUR, 0, '#E67E22', 2,
   '東京都新宿区西新宿1丁目', '東京都新宿区', 35.693825, 139.703356, NULL, 'WEEKLY', NULL, 60,
   0, '2026-11-01 20:05:00' - INTERVAL 9 HOUR, '2026-11-01 20:05:00' - INTERVAL 9 HOUR, NULL),
  -- 毎日（12月末まで）
  (103, 1, 1, 'ランニング', '2026-12-01 06:30:00' - INTERVAL 9 HOUR, '2026-12-01 07:00:00' - INTERVAL 9 HOUR, 0, '#95A5A6', 1,
   NULL, NULL, NULL, NULL, NULL, 'DAILY', '2026-12-31', NULL,
   0, '2026-11-30 22:00:00' - INTERVAL 9 HOUR, '2026-11-30 22:00:00' - INTERVAL 9 HOUR, NULL),
  -- 毎月27日の終日予定（重要度：高 → IMPORTANT 通知の対象）
  (104, 1, 1, '家賃の支払い', '2026-10-27 00:00:00' - INTERVAL 9 HOUR, '2026-10-27 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 3,
   NULL, NULL, NULL, NULL, '口座から振り込む', 'MONTHLY', NULL, NULL,
   0, '2026-10-01 21:00:00' - INTERVAL 9 HOUR, '2026-10-01 21:00:00' - INTERVAL 9 HOUR, NULL),
  -- 毎月31日：31日がない月（11月・2月など）はスキップされる（設計書 13. 未決事項 No.4）
  (105, 1, 1, '家計簿の月末締め', '2026-10-31 21:00:00' - INTERVAL 9 HOUR, '2026-10-31 21:30:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   NULL, NULL, NULL, NULL, NULL, 'MONTHLY', NULL, NULL,
   0, '2026-10-01 21:05:00' - INTERVAL 9 HOUR, '2026-10-01 21:05:00' - INTERVAL 9 HOUR, NULL),
  -- 過去の予定
  (106, 1, 1, '健康診断', '2026-11-20 09:00:00' - INTERVAL 9 HOUR, '2026-11-20 10:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都新宿区高田馬場1丁目', '東京都新宿区', 35.693825, 139.703356, '朝食を抜いて行く', 'NONE', NULL, 1440,
   0, '2026-11-05 12:00:00' - INTERVAL 9 HOUR, '2026-11-05 12:00:00' - INTERVAL 9 HOUR, NULL),
  -- 論理削除済み（画面に出てはいけない。論理削除で lock_version = 1）
  (107, 1, 1, '映画', '2026-12-12 18:00:00' - INTERVAL 9 HOUR, '2026-12-12 20:30:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '東京都新宿区歌舞伎町1丁目', '東京都新宿区', 35.693825, 139.703356, NULL, 'NONE', NULL, NULL,
   1, '2026-12-05 22:00:00' - INTERVAL 9 HOUR, '2026-12-11 23:00:00' - INTERVAL 9 HOUR, '2026-12-11 23:00:00' - INTERVAL 9 HOUR),
  -- 今日の予定。2回編集されている（lock_version = 2）
  (108, 1, 1, 'ゼミ発表準備', '2026-12-15 13:00:00' - INTERVAL 9 HOUR, '2026-12-15 15:00:00' - INTERVAL 9 HOUR, 0, NULL, 3,
   NULL, NULL, NULL, NULL, 'スライドを最終確認する', 'NONE', NULL, 15,
   2, '2026-12-08 21:00:00' - INTERVAL 9 HOUR, '2026-12-14 23:00:00' - INTERVAL 9 HOUR, NULL),
  (109, 1, 1, '就活セミナー', '2026-12-17 10:00:00' - INTERVAL 9 HOUR, '2026-12-17 12:00:00' - INTERVAL 9 HOUR, 0, '#2C3E50', 3,
   '東京都千代田区丸の内1丁目', '東京都千代田区', 35.694003, 139.753594, 'スーツで参加', 'NONE', NULL, 30,
   0, '2026-12-03 19:00:00' - INTERVAL 9 HOUR, '2026-12-03 19:00:00' - INTERVAL 9 HOUR, NULL),
  (110, 1, 1, '歯医者', '2026-12-18 16:00:00' - INTERVAL 9 HOUR, '2026-12-18 16:30:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都新宿区高田馬場2丁目', '東京都新宿区', 35.693825, 139.703356, NULL, 'NONE', NULL, 1440,
   0, '2026-12-01 12:30:00' - INTERVAL 9 HOUR, '2026-12-01 12:30:00' - INTERVAL 9 HOUR, NULL),
  -- 住所から市区町村・緯度経度を求められなかった例（NULL → 天気はデフォルト位置を使う）
  (111, 1, 1, 'ライブ', '2026-12-20 18:00:00' - INTERVAL 9 HOUR, '2026-12-20 21:00:00' - INTERVAL 9 HOUR, 0, '#8E44AD', 2,
   'Zepp DiverCity（東京都江東区青海1-1-10）', NULL, NULL, NULL, '電子チケット', 'NONE', NULL, 60,
   0, '2026-11-25 23:00:00' - INTERVAL 9 HOUR, '2026-11-25 23:00:00' - INTERVAL 9 HOUR, NULL),
  -- 1日だけの終日予定
  (112, 1, 1, '期末レポート提出（データベース論）', '2026-12-22 00:00:00' - INTERVAL 9 HOUR, '2026-12-22 23:59:59' - INTERVAL 9 HOUR, 1, '#C0392B', 3,
   NULL, NULL, NULL, NULL, 'ER図と正規化の説明を入れる', 'NONE', NULL, 1440,
   0, '2026-11-28 10:00:00' - INTERVAL 9 HOUR, '2026-11-28 10:00:00' - INTERVAL 9 HOUR, NULL),
  (113, 1, 1, 'クリスマス会', '2026-12-24 18:00:00' - INTERVAL 9 HOUR, '2026-12-24 21:00:00' - INTERVAL 9 HOUR, 0, '#C0392B', 2,
   '東京都渋谷区道玄坂2丁目', '東京都渋谷区', 35.664000, 139.698200, 'プレゼント交換（1,000円まで）', 'NONE', NULL, 60,
   0, '2026-12-06 20:00:00' - INTERVAL 9 HOUR, '2026-12-06 20:00:00' - INTERVAL 9 HOUR, NULL),
  (114, 1, 1, '大掃除', '2026-12-28 00:00:00' - INTERVAL 9 HOUR, '2026-12-28 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 1,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-12-10 22:05:00' - INTERVAL 9 HOUR, '2026-12-10 22:05:00' - INTERVAL 9 HOUR, NULL),
  -- 年をまたぐ複数日の終日予定（この期間の天気は静岡の場所で出る）
  (115, 1, 1, '帰省', '2026-12-29 00:00:00' - INTERVAL 9 HOUR, '2027-01-03 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 2,
   '静岡県静岡市葵区', '静岡県静岡市葵区', 34.975600, 138.382800, NULL, 'NONE', NULL, NULL,
   0, '2026-11-15 21:00:00' - INTERVAL 9 HOUR, '2026-11-15 21:00:00' - INTERVAL 9 HOUR, NULL),
  (116, 1, 1, '初詣', '2027-01-01 10:00:00' - INTERVAL 9 HOUR, '2027-01-01 12:00:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '静岡県静岡市葵区宮ケ崎町', '静岡県静岡市葵区', 34.975600, 138.382800, NULL, 'NONE', NULL, NULL,
   0, '2026-12-10 22:00:00' - INTERVAL 9 HOUR, '2026-12-10 22:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー2：佐藤 花子のマイカレンダー =====
  (201, 2, 2, '塾講師バイト', '2026-11-02 18:00:00' - INTERVAL 9 HOUR, '2026-11-02 21:00:00' - INTERVAL 9 HOUR, 0, '#E67E22', 2,
   '神奈川県横浜市西区南幸1丁目', '神奈川県横浜市西区', 35.453700, 139.618500, NULL, 'WEEKLY', NULL, 60,
   0, '2026-10-30 21:00:00' - INTERVAL 9 HOUR, '2026-10-30 21:00:00' - INTERVAL 9 HOUR, NULL),
  (202, 2, 2, '美容院', '2026-12-19 11:00:00' - INTERVAL 9 HOUR, '2026-12-19 12:00:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '神奈川県横浜市西区北幸1丁目', '神奈川県横浜市西区', 35.453700, 139.618500, NULL, 'NONE', NULL, 60,
   0, '2026-12-05 12:00:00' - INTERVAL 9 HOUR, '2026-12-05 12:00:00' - INTERVAL 9 HOUR, NULL),
  (203, 2, 2, 'TOEIC', '2027-01-17 12:30:00' - INTERVAL 9 HOUR, '2027-01-17 15:00:00' - INTERVAL 9 HOUR, 0, NULL, 3,
   '神奈川県横浜市港北区', '神奈川県横浜市港北区', 35.519100, 139.633100, '受験票と写真を忘れない', 'NONE', NULL, 1440,
   0, '2026-11-10 22:00:00' - INTERVAL 9 HOUR, '2026-11-10 22:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー3：鈴木 一郎のマイカレンダー =====
  (301, 3, 3, '面接（一次）', '2026-12-16 10:00:00' - INTERVAL 9 HOUR, '2026-12-16 11:00:00' - INTERVAL 9 HOUR, 0, '#2C3E50', 3,
   '東京都港区芝浦3丁目', '東京都港区', 35.658068, 139.751599, '受付は15分前', 'NONE', NULL, 1440,
   0, '2026-12-09 18:00:00' - INTERVAL 9 HOUR, '2026-12-09 18:00:00' - INTERVAL 9 HOUR, NULL),
  (302, 3, 3, 'ジム', '2026-11-06 19:00:00' - INTERVAL 9 HOUR, '2026-11-06 20:30:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '埼玉県さいたま市大宮区桜木町1丁目', '埼玉県さいたま市大宮区', 35.906300, 139.629000, NULL, 'WEEKLY', NULL, NULL,
   0, '2026-11-05 21:00:00' - INTERVAL 9 HOUR, '2026-11-05 21:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー4：高橋 美咲のマイカレンダー（天気の住所なし） =====
  -- 場所なし → この日は天気が出ない
  (401, 4, 4, 'レポート作成', '2026-12-16 13:00:00' - INTERVAL 9 HOUR, '2026-12-16 17:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-12-12 20:00:00' - INTERVAL 9 HOUR, '2026-12-12 20:00:00' - INTERVAL 9 HOUR, NULL),
  -- 場所あり → この日は予定の場所の天気が出る
  (402, 4, 4, '友達とランチ', '2026-12-19 12:00:00' - INTERVAL 9 HOUR, '2026-12-19 13:30:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '東京都世田谷区三軒茶屋2丁目', '東京都世田谷区', 35.646572, 139.653247, NULL, 'NONE', NULL, 30,
   0, '2026-12-12 20:10:00' - INTERVAL 9 HOUR, '2026-12-12 20:10:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー5：田中 健太のマイカレンダー =====
  (501, 5, 5, 'イベント運営ミーティング', '2026-12-16 18:00:00' - INTERVAL 9 HOUR, '2026-12-16 19:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '千葉県千葉市中央区富士見2丁目', '千葉県千葉市中央区', 35.607300, 140.106300, NULL, 'NONE', NULL, 15,
   0, '2026-12-10 09:00:00' - INTERVAL 9 HOUR, '2026-12-10 09:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー6：中村 結衣のマイカレンダー =====
  (601, 6, 6, 'ヨガ教室', '2026-11-18 19:00:00' - INTERVAL 9 HOUR, '2026-11-18 20:00:00' - INTERVAL 9 HOUR, 0, '#1ABC9C', 1,
   '東京都渋谷区神南1丁目', '東京都渋谷区', 35.664000, 139.698200, NULL, 'WEEKLY', '2027-03-31', 30,
   0, '2026-11-16 09:30:00' - INTERVAL 9 HOUR, '2026-11-16 09:30:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー8：ゼミ（SHARED、OWNER：山田） =====
  -- 毎週木曜。終了日あり
  (801, 8, 1, 'ゼミ', '2026-10-01 14:40:00' - INTERVAL 9 HOUR, '2026-10-01 16:20:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都千代田区神田駿河台1丁目', '東京都千代田区', 35.694003, 139.753594, '毎週木曜 4限', 'WEEKLY', '2027-01-28', NULL,
   0, '2026-10-01 11:45:00' - INTERVAL 9 HOUR, '2026-10-01 11:45:00' - INTERVAL 9 HOUR, NULL),
  (802, 8, 1, '中間発表', '2026-12-17 14:40:00' - INTERVAL 9 HOUR, '2026-12-17 16:20:00' - INTERVAL 9 HOUR, 0, '#E74C3C', 3,
   '東京都千代田区神田駿河台1丁目', '東京都千代田区', 35.694003, 139.753594, '1人15分＋質疑5分', 'NONE', NULL, 60,
   0, '2026-11-26 16:30:00' - INTERVAL 9 HOUR, '2026-11-26 16:30:00' - INTERVAL 9 HOUR, NULL),
  -- 佐藤さん（EDITOR）が作り、山田さんが変更した（lock_version = 1）→ EVENT_CHANGED の通知あり
  (803, 8, 2, 'ゼミ忘年会', '2026-12-22 19:00:00' - INTERVAL 9 HOUR, '2026-12-22 21:00:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '東京都千代田区神田須田町1丁目', '東京都千代田区', 35.694003, 139.753594, '会費 4,000円', 'NONE', NULL, 60,
   1, '2026-12-07 21:00:00' - INTERVAL 9 HOUR, '2026-12-14 21:00:00' - INTERVAL 9 HOUR, NULL),
  (804, 8, 2, '卒論提出締切', '2027-01-15 00:00:00' - INTERVAL 9 HOUR, '2027-01-15 23:59:59' - INTERVAL 9 HOUR, 1, '#E74C3C', 3,
   NULL, NULL, NULL, NULL, 'PDFとWordの両方を提出', 'NONE', NULL, 1440,
   0, '2026-10-08 18:00:00' - INTERVAL 9 HOUR, '2026-10-08 18:00:00' - INTERVAL 9 HOUR, NULL),
  -- 佐藤さんが削除した（論理削除、lock_version = 1）→ EVENT_CHANGED の通知あり
  (805, 8, 2, '輪読会', '2026-12-18 10:00:00' - INTERVAL 9 HOUR, '2026-12-18 12:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都千代田区神田駿河台1丁目', '東京都千代田区', 35.694003, 139.753594, NULL, 'NONE', NULL, NULL,
   1, '2026-12-01 18:00:00' - INTERVAL 9 HOUR, '2026-12-12 09:00:00' - INTERVAL 9 HOUR, '2026-12-12 09:00:00' - INTERVAL 9 HOUR),

  -- ===== カレンダー9：フットサルサークル（SHARED、OWNER：鈴木） =====
  (901, 9, 3, '練習', '2026-11-01 10:00:00' - INTERVAL 9 HOUR, '2026-11-01 12:00:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '埼玉県さいたま市大宮区高鼻町4丁目', '埼玉県さいたま市大宮区', 35.906300, 139.629000, '雨天中止', 'WEEKLY', NULL, NULL,
   0, '2026-10-30 21:10:00' - INTERVAL 9 HOUR, '2026-10-30 21:10:00' - INTERVAL 9 HOUR, NULL),
  -- 高橋さん（EDITOR）が追加 → ほかのメンバーに EVENT_CHANGED の通知あり
  (902, 9, 4, '練習試合 vs 他大学', '2026-12-20 13:00:00' - INTERVAL 9 HOUR, '2026-12-20 16:00:00' - INTERVAL 9 HOUR, 0, '#E74C3C', 3,
   '埼玉県さいたま市大宮区高鼻町4丁目', '埼玉県さいたま市大宮区', 35.906300, 139.629000, '12:30集合', 'NONE', NULL, 60,
   0, '2026-12-10 20:00:00' - INTERVAL 9 HOUR, '2026-12-10 20:00:00' - INTERVAL 9 HOUR, NULL),
  (903, 9, 3, 'サークル忘年会', '2026-12-26 18:30:00' - INTERVAL 9 HOUR, '2026-12-26 21:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '埼玉県さいたま市大宮区宮町1丁目', '埼玉県さいたま市大宮区', 35.906300, 139.629000, NULL, 'NONE', NULL, 60,
   0, '2026-12-01 21:00:00' - INTERVAL 9 HOUR, '2026-12-01 21:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー10：北海道旅行（SHARED、OWNER：高橋） =====
  (1001, 10, 4, '北海道旅行', '2027-02-10 00:00:00' - INTERVAL 9 HOUR, '2027-02-13 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 2,
   '北海道札幌市中央区', '北海道札幌市中央区', 43.055400, 141.340900, '3泊4日', 'NONE', NULL, NULL,
   0, '2026-11-20 22:10:00' - INTERVAL 9 HOUR, '2026-11-20 22:10:00' - INTERVAL 9 HOUR, NULL),
  (1002, 10, 2, '航空券の予約', '2026-12-19 00:00:00' - INTERVAL 9 HOUR, '2026-12-19 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 3,
   NULL, NULL, NULL, NULL, '早割の締切日', 'NONE', NULL, 1440,
   0, '2026-11-21 08:00:00' - INTERVAL 9 HOUR, '2026-11-21 08:00:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー11：学園祭準備（論理削除済みのカレンダー） =====
  (1101, 11, 1, '学園祭', '2026-11-01 00:00:00' - INTERVAL 9 HOUR, '2026-11-03 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 3,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-09-22 10:10:00' - INTERVAL 9 HOUR, '2026-09-22 10:10:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー12：情報学部 学年暦（PUBLIC） =====
  (1201, 12, 5, '冬季休業', '2026-12-26 00:00:00' - INTERVAL 9 HOUR, '2027-01-06 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 1,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-10-12 09:10:00' - INTERVAL 9 HOUR, '2026-10-12 09:10:00' - INTERVAL 9 HOUR, NULL),
  (1202, 12, 5, '授業再開', '2027-01-07 00:00:00' - INTERVAL 9 HOUR, '2027-01-07 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 2,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-10-12 09:11:00' - INTERVAL 9 HOUR, '2026-10-12 09:11:00' - INTERVAL 9 HOUR, NULL),
  (1203, 12, 5, '後期定期試験', '2027-01-25 00:00:00' - INTERVAL 9 HOUR, '2027-02-05 23:59:59' - INTERVAL 9 HOUR, 1, '#C0392B', 3,
   NULL, NULL, NULL, NULL, NULL, 'NONE', NULL, NULL,
   0, '2026-10-12 09:12:00' - INTERVAL 9 HOUR, '2026-10-12 09:12:00' - INTERVAL 9 HOUR, NULL),
  -- 公開画面でも詳細住所・メモを表示する（天気用座標は市区町村単位で共有）
  (1204, 12, 5, '卒業論文発表会', '2027-02-15 09:00:00' - INTERVAL 9 HOUR, '2027-02-15 17:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都千代田区神田駿河台1丁目', '東京都千代田区', 35.694003, 139.753594, '一般公開あり', 'NONE', NULL, NULL,
   0, '2026-10-12 09:13:00' - INTERVAL 9 HOUR, '2026-10-12 09:13:00' - INTERVAL 9 HOUR, NULL),

  -- ===== カレンダー13：新宿エリア イベント情報（PUBLIC） =====
  (1301, 13, 5, 'イルミネーション', '2026-11-20 00:00:00' - INTERVAL 9 HOUR, '2026-12-25 23:59:59' - INTERVAL 9 HOUR, 1, NULL, 1,
   '東京都新宿区西新宿2丁目', '東京都新宿区', 35.693825, 139.703356, '17:00〜23:00 点灯', 'NONE', NULL, NULL,
   0, '2026-11-01 15:10:00' - INTERVAL 9 HOUR, '2026-11-01 15:10:00' - INTERVAL 9 HOUR, NULL),
  (1302, 13, 5, 'クリスマスマーケット', '2026-12-19 11:00:00' - INTERVAL 9 HOUR, '2026-12-19 20:00:00' - INTERVAL 9 HOUR, 0, '#C0392B', 2,
   '東京都新宿区新宿3丁目', '東京都新宿区', 35.693825, 139.703356, NULL, 'NONE', NULL, NULL,
   0, '2026-11-01 15:20:00' - INTERVAL 9 HOUR, '2026-11-01 15:20:00' - INTERVAL 9 HOUR, NULL),
  -- 日付をまたぐ予定
  (1303, 13, 5, 'カウントダウンイベント', '2026-12-31 22:00:00' - INTERVAL 9 HOUR, '2027-01-01 01:00:00' - INTERVAL 9 HOUR, 0, NULL, 2,
   '東京都新宿区歌舞伎町1丁目', '東京都新宿区', 35.693825, 139.703356, NULL, 'NONE', NULL, NULL,
   0, '2026-11-01 15:30:00' - INTERVAL 9 HOUR, '2026-11-01 15:30:00' - INTERVAL 9 HOUR, NULL),
  -- 毎月8日（終了日あり）
  (1304, 13, 5, '朝市', '2026-11-08 08:00:00' - INTERVAL 9 HOUR, '2026-11-08 11:00:00' - INTERVAL 9 HOUR, 0, NULL, 1,
   '東京都新宿区新宿6丁目', '東京都新宿区', 35.693825, 139.703356, '毎月8日', 'MONTHLY', '2027-03-31', NULL,
   0, '2026-11-01 15:40:00' - INTERVAL 9 HOUR, '2026-11-01 15:40:00' - INTERVAL 9 HOUR, NULL);

-- -----------------------------------------------------------------------------
-- notifications（通知）
--   IMPORTANT・REMINDER は occurrence_start_at（対象の回の開始日時）を入れる
--   EVENT_CHANGED・INVITATION は occurrence_start_at = NULL、メールは送らない
-- -----------------------------------------------------------------------------
INSERT INTO notifications
  (notification_id, user_id, notification_type, event_id, occurrence_start_at, calendar_id,
   message, is_read, email_sent_at, created_at)
VALUES
  -- 重要な予定（当日 7:00 のバッチ）。山田さんは重要度「高」だけ
  ( 1, 1, 'IMPORTANT', 104, '2026-11-27 00:00:00' - INTERVAL 9 HOUR, 1,
   '【重要】今日の予定：家賃の支払い', 1,
   '2026-11-27 07:00:00' - INTERVAL 9 HOUR, '2026-11-27 07:00:00' - INTERVAL 9 HOUR),
  ( 2, 1, 'IMPORTANT', 108, '2026-12-15 13:00:00' - INTERVAL 9 HOUR, 1,
   '【重要】今日の予定：13:00〜 ゼミ発表準備', 0,
   '2026-12-15 07:00:00' - INTERVAL 9 HOUR, '2026-12-15 07:00:00' - INTERVAL 9 HOUR),
  -- 鈴木さんは重要度「中」以上なので、ゼミ（重要度2）も通知される
  ( 3, 3, 'IMPORTANT', 801, '2026-12-10 14:40:00' - INTERVAL 9 HOUR, 8,
   '【重要】今日の予定：14:40〜 ゼミ', 1,
   '2026-12-10 07:00:00' - INTERVAL 9 HOUR, '2026-12-10 07:00:00' - INTERVAL 9 HOUR),

  -- リマインダー（予定の remind_minutes 分前）
  ( 4, 1, 'REMINDER', 101, '2026-12-08 17:00:00' - INTERVAL 9 HOUR, 1,
   'リマインダー：12/8 17:00〜 バイト', 1,
   '2026-12-08 16:00:00' - INTERVAL 9 HOUR, '2026-12-08 16:00:00' - INTERVAL 9 HOUR),
  ( 5, 3, 'REMINDER', 301, '2026-12-16 10:00:00' - INTERVAL 9 HOUR, 3,
   'リマインダー：12/16 10:00〜 面接（一次）', 0,
   '2026-12-15 10:00:00' - INTERVAL 9 HOUR, '2026-12-15 10:00:00' - INTERVAL 9 HOUR),

  -- 予定の変更（操作した人以外のメンバーへ）
  ( 6, 1, 'EVENT_CHANGED', 902, NULL, 9,
   '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました', 0,
   NULL, '2026-12-10 20:00:00' - INTERVAL 9 HOUR),
  ( 7, 2, 'EVENT_CHANGED', 902, NULL, 9,
   '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました', 1,
   NULL, '2026-12-10 20:00:00' - INTERVAL 9 HOUR),
  ( 8, 3, 'EVENT_CHANGED', 902, NULL, 9,
   '高橋 美咲さんが「フットサルサークル」に「練習試合 vs 他大学」を追加しました', 1,
   NULL, '2026-12-10 20:00:00' - INTERVAL 9 HOUR),
  ( 9, 1, 'EVENT_CHANGED', 805, NULL, 8,
   '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました', 1,
   NULL, '2026-12-12 09:00:00' - INTERVAL 9 HOUR),
  (10, 3, 'EVENT_CHANGED', 805, NULL, 8,
   '佐藤 花子さんが「ゼミ（情報システム研究室）」の「輪読会」を削除しました', 0,
   NULL, '2026-12-12 09:00:00' - INTERVAL 9 HOUR),
  (11, 2, 'EVENT_CHANGED', 803, NULL, 8,
   '山田 太郎さんが「ゼミ（情報システム研究室）」の「ゼミ忘年会」を変更しました', 0,
   NULL, '2026-12-14 21:00:00' - INTERVAL 9 HOUR),
  (12, 3, 'EVENT_CHANGED', 803, NULL, 8,
   '山田 太郎さんが「ゼミ（情報システム研究室）」の「ゼミ忘年会」を変更しました', 0,
   NULL, '2026-12-14 21:00:00' - INTERVAL 9 HOUR),

  -- 招待（登録済みのユーザーだけ）
  (13, 1, 'INVITATION', NULL, NULL, 9,
   '鈴木 一郎さんから「フットサルサークル」に招待されました', 1,
   NULL, '2026-11-01 12:00:00' - INTERVAL 9 HOUR),
  (14, 5, 'INVITATION', NULL, NULL, 9,
   '鈴木 一郎さんから「フットサルサークル」に招待されました', 1,
   NULL, '2026-11-01 12:03:00' - INTERVAL 9 HOUR),
  (15, 2, 'INVITATION', NULL, NULL, 10,
   '高橋 美咲さんから「北海道旅行」に招待されました', 1,
   NULL, '2026-11-20 22:05:00' - INTERVAL 9 HOUR),
  (16, 4, 'INVITATION', NULL, NULL, 8,
   '山田 太郎さんから「ゼミ（情報システム研究室）」に招待されました', 0,
   NULL, '2026-12-13 15:00:00' - INTERVAL 9 HOUR);

-- -----------------------------------------------------------------------------
-- holidays（祝日）2026年・2027年
--   内閣府「国民の祝日」CSV と同じく、振替休日・国民の休日は「休日」としている。
--   正式な値は、祝日の取り込み（設計書 12. バッチ処理）で内閣府の CSV から入れ直すこと。
-- -----------------------------------------------------------------------------
INSERT INTO holidays (holiday_date, holiday_name) VALUES
  ('2026-01-01', '元日'),
  ('2026-01-12', '成人の日'),
  ('2026-02-11', '建国記念の日'),
  ('2026-02-23', '天皇誕生日'),
  ('2026-03-20', '春分の日'),
  ('2026-04-29', '昭和の日'),
  ('2026-05-03', '憲法記念日'),
  ('2026-05-04', 'みどりの日'),
  ('2026-05-05', 'こどもの日'),
  ('2026-05-06', '休日'),
  ('2026-07-20', '海の日'),
  ('2026-08-11', '山の日'),
  ('2026-09-21', '敬老の日'),
  ('2026-09-22', '休日'),
  ('2026-09-23', '秋分の日'),
  ('2026-10-12', 'スポーツの日'),
  ('2026-11-03', '文化の日'),
  ('2026-11-23', '勤労感謝の日'),
  ('2027-01-01', '元日'),
  ('2027-01-11', '成人の日'),
  ('2027-02-11', '建国記念の日'),
  ('2027-02-23', '天皇誕生日'),
  ('2027-03-21', '春分の日'),
  ('2027-03-22', '休日'),
  ('2027-04-29', '昭和の日'),
  ('2027-05-03', '憲法記念日'),
  ('2027-05-04', 'みどりの日'),
  ('2027-05-05', 'こどもの日'),
  ('2027-07-19', '海の日'),
  ('2027-08-11', '山の日'),
  ('2027-09-20', '敬老の日'),
  ('2027-09-23', '秋分の日'),
  ('2027-10-11', 'スポーツの日'),
  ('2027-11-03', '文化の日'),
  ('2027-11-23', '勤労感謝の日');

-- -----------------------------------------------------------------------------
-- weather_caches（天気キャッシュ）
--   lat_key・lng_key は緯度経度を小数第2位で丸めた値（ROUND(緯度, 2)）
--   weather_code は WMO コード（0：快晴、1：晴れ、2：一部くもり、3：くもり、61：弱い雨）
-- -----------------------------------------------------------------------------
INSERT INTO weather_caches
  (lat_key, lng_key, forecast_date, weather_code, temp_max, temp_min, precip_prob, fetched_at)
VALUES
  -- 新宿（カレンダー1・13 のデフォルト位置、西新宿のバイト先）
  -- 予報日が過去になった行（CleanupJob の削除対象）
  (35.69, 139.70, '2026-12-14',  1, 12.1, 4.0,  0, '2026-12-14 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-15',  0, 13.2, 3.8,  0, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-16',  2, 12.5, 4.5, 10, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-17',  3, 10.8, 5.9, 30, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-18', 61,  9.4, 6.2, 70, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-19',  1, 11.6, 3.1, 10, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-20',  0, 12.9, 2.7,  0, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  (35.69, 139.70, '2026-12-21',  2, 11.0, 3.5, 20, '2026-12-15 09:00:00' - INTERVAL 9 HOUR),
  -- 千代田（カレンダー8・12 のデフォルト位置）
  (35.69, 139.75, '2026-12-15',  0, 13.4, 4.1,  0, '2026-12-15 08:30:00' - INTERVAL 9 HOUR),
  (35.69, 139.75, '2026-12-16',  2, 12.7, 4.8, 10, '2026-12-15 08:30:00' - INTERVAL 9 HOUR),
  (35.69, 139.75, '2026-12-17',  3, 11.0, 6.1, 30, '2026-12-15 08:30:00' - INTERVAL 9 HOUR),
  -- 大宮（カレンダー3・9 のデフォルト位置）。取得から3時間以上たっている → 次の表示で取り直す
  (35.91, 139.63, '2026-12-15',  0, 11.8, 0.9,  0, '2026-12-15 06:00:00' - INTERVAL 9 HOUR),
  (35.91, 139.63, '2026-12-16',  2, 11.2, 1.6, 10, '2026-12-15 06:00:00' - INTERVAL 9 HOUR),
  (35.91, 139.63, '2026-12-17',  3,  9.7, 3.4, 40, '2026-12-15 06:00:00' - INTERVAL 9 HOUR);

COMMIT;
