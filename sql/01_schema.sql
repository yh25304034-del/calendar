-- =============================================================================
-- コヨミン DB作成スクリプト（MVP）
--   対応文書：docs/設計書_v0.4.md、docs/DB定義書_v0.5.md（「5. DDL（MVP）」）
--   DBMS    ：MySQL 8.4
--
-- 実行方法（例）
--   mysql -u root -p < sql/01_schema.sql
--   続けてダミーデータを入れる場合：
--   mysql -u root -p < sql/02_dummy_data.sql
--
-- 注意
--   ・データベース koyomin を作り、MVP の9テーブルを作り直します。
--     すでにテーブルがある場合は、中のデータごと削除されます。
--   ・第2版以降のテーブル（jobs・work_records・money_records）は作りません。
--   ・日時はすべて UTC で保存します（DB定義書「1. 共通ルール」）。
--     このスクリプトでもセッションのタイムゾーンを UTC にしてから実行します。
-- =============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE DATABASE IF NOT EXISTS koyomin
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE koyomin;

-- 作り直すため、参照する側（子）から順に削除する
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS calendar_invitations;
DROP TABLE IF EXISTS calendar_members;
DROP TABLE IF EXISTS calendars;
DROP TABLE IF EXISTS auth_otps;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS holidays;
DROP TABLE IF EXISTS weather_caches;

-- -----------------------------------------------------------------------------
-- 3.1 users（ユーザー）
-- -----------------------------------------------------------------------------
CREATE TABLE users (
  user_id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email                 VARCHAR(255)    NOT NULL,
  user_name             VARCHAR(50)     NOT NULL,
  status                ENUM('PENDING','ACTIVE','WITHDRAWN') NOT NULL DEFAULT 'PENDING',
  weather_days          TINYINT UNSIGNED NOT NULL DEFAULT 14,
  notify_min_importance TINYINT UNSIGNED NULL DEFAULT 3,
  last_login_at         DATETIME        NULL,
  created_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at            DATETIME        NULL,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_status_created (status, created_at),
  CONSTRAINT ck_users_weather_days CHECK (weather_days BETWEEN 1 AND 14),
  CONSTRAINT ck_users_notify CHECK (notify_min_importance IS NULL OR notify_min_importance BETWEEN 1 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='ユーザー';

-- -----------------------------------------------------------------------------
-- 3.2 auth_otps（認証コード）
-- -----------------------------------------------------------------------------
CREATE TABLE auth_otps (
  otp_id        BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id       BIGINT UNSIGNED  NOT NULL,
  purpose       ENUM('REGISTER','LOGIN','EMAIL_CHANGE') NOT NULL,
  target_email  VARCHAR(255)     NULL,
  code_hash     CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  attempt_count TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at    DATETIME         NOT NULL,
  used_at       DATETIME         NULL,
  created_at    DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (otp_id),
  KEY idx_auth_otps_user_purpose (user_id, purpose, created_at),
  CONSTRAINT fk_auth_otps_user FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='認証コード';

-- -----------------------------------------------------------------------------
-- 3.3 calendars（カレンダー）
-- -----------------------------------------------------------------------------
CREATE TABLE calendars (
  calendar_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  calendar_name   VARCHAR(50)     NOT NULL,
  calendar_type   ENUM('PERSONAL','SHARED','PUBLIC') NOT NULL,
  owner_user_id   BIGINT UNSIGNED NOT NULL,
  public_token    CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  description     VARCHAR(255)    NULL,
  weather_address VARCHAR(255)    NULL,
  weather_lat     DECIMAL(9,6)    NULL,
  weather_lng     DECIMAL(9,6)    NULL,
  created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME        NULL,
  PRIMARY KEY (calendar_id),
  UNIQUE KEY uq_calendars_public_token (public_token),
  KEY idx_calendars_owner (owner_user_id),
  CONSTRAINT fk_calendars_owner FOREIGN KEY (owner_user_id) REFERENCES users (user_id),
  CONSTRAINT ck_calendars_public_token CHECK (
    (calendar_type = 'PUBLIC' AND public_token IS NOT NULL)
    OR (calendar_type <> 'PUBLIC' AND public_token IS NULL)
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='カレンダー';

-- -----------------------------------------------------------------------------
-- 3.4 calendar_members（カレンダーメンバー）
-- -----------------------------------------------------------------------------
CREATE TABLE calendar_members (
  member_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  calendar_id   BIGINT UNSIGNED NOT NULL,
  user_id       BIGINT UNSIGNED NOT NULL,
  role          ENUM('OWNER','EDITOR','VIEWER') NOT NULL DEFAULT 'VIEWER',
  join_type     ENUM('OWNER','INVITED','SUBSCRIBED') NOT NULL DEFAULT 'INVITED',
  display_color CHAR(7)         NOT NULL DEFAULT '#4A90D9',
  is_visible    TINYINT(1)      NOT NULL DEFAULT 1,
  joined_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (member_id),
  UNIQUE KEY uq_members_calendar_user (calendar_id, user_id),
  KEY idx_members_user (user_id),
  CONSTRAINT fk_members_calendar FOREIGN KEY (calendar_id) REFERENCES calendars (calendar_id),
  CONSTRAINT fk_members_user     FOREIGN KEY (user_id)     REFERENCES users (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='カレンダーメンバー';

-- -----------------------------------------------------------------------------
-- 3.5 calendar_invitations（カレンダー招待）
-- -----------------------------------------------------------------------------
CREATE TABLE calendar_invitations (
  invitation_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  calendar_id       BIGINT UNSIGNED NOT NULL,
  inviter_user_id   BIGINT UNSIGNED NOT NULL,
  invitee_email     VARCHAR(255)    NOT NULL,
  role              ENUM('EDITOR','VIEWER') NOT NULL DEFAULT 'VIEWER',
  token_hash        CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  status            ENUM('PENDING','ACCEPTED','DECLINED','REVOKED') NOT NULL DEFAULT 'PENDING',
  expires_at        DATETIME        NOT NULL,
  responded_user_id BIGINT UNSIGNED NULL,
  responded_at      DATETIME        NULL,
  created_at        DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (invitation_id),
  UNIQUE KEY uq_invitations_token (token_hash),
  KEY idx_invitations_calendar (calendar_id, status),
  KEY idx_invitations_expires (status, expires_at),
  CONSTRAINT fk_invitations_calendar  FOREIGN KEY (calendar_id)       REFERENCES calendars (calendar_id),
  CONSTRAINT fk_invitations_inviter   FOREIGN KEY (inviter_user_id)   REFERENCES users (user_id),
  CONSTRAINT fk_invitations_responder FOREIGN KEY (responded_user_id) REFERENCES users (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='カレンダー招待';

-- -----------------------------------------------------------------------------
-- 3.6 events（予定）
-- -----------------------------------------------------------------------------
CREATE TABLE events (
  event_id              BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  calendar_id           BIGINT UNSIGNED   NOT NULL,
  created_by            BIGINT UNSIGNED   NOT NULL,
  title                 VARCHAR(100)      NOT NULL,
  start_at              DATETIME          NOT NULL,
  end_at                DATETIME          NOT NULL,
  is_all_day            TINYINT(1)        NOT NULL DEFAULT 0,
  event_color           CHAR(7)           NULL,
  importance            TINYINT UNSIGNED  NOT NULL DEFAULT 2,
  location_address      VARCHAR(255)      NULL,
  location_municipality VARCHAR(50)       NULL,
  location_lat          DECIMAL(9,6)      NULL,
  location_lng          DECIMAL(9,6)      NULL,
  memo                  TEXT              NULL,
  repeat_rule           ENUM('NONE','DAILY','WEEKLY','MONTHLY') NOT NULL DEFAULT 'NONE',
  repeat_until          DATE              NULL,
  remind_minutes        SMALLINT UNSIGNED NULL,
  lock_version          INT UNSIGNED      NOT NULL DEFAULT 0,
  created_at            DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at            DATETIME          NULL,
  PRIMARY KEY (event_id),
  KEY idx_events_calendar_start (calendar_id, start_at),
  KEY idx_events_creator_title (created_by, title),
  KEY idx_events_start (start_at),
  KEY idx_events_repeat_remind (repeat_rule, remind_minutes, repeat_until),
  CONSTRAINT fk_events_calendar FOREIGN KEY (calendar_id) REFERENCES calendars (calendar_id),
  CONSTRAINT fk_events_creator  FOREIGN KEY (created_by)  REFERENCES users (user_id),
  CONSTRAINT ck_events_period     CHECK (end_at >= start_at),
  CONSTRAINT ck_events_importance CHECK (importance BETWEEN 1 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='予定';

-- -----------------------------------------------------------------------------
-- 3.7 notifications（通知）
-- -----------------------------------------------------------------------------
CREATE TABLE notifications (
  notification_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id             BIGINT UNSIGNED NOT NULL,
  notification_type   ENUM('IMPORTANT','REMINDER','EVENT_CHANGED','INVITATION') NOT NULL,
  event_id            BIGINT UNSIGNED NULL,
  occurrence_start_at DATETIME        NULL,
  calendar_id         BIGINT UNSIGNED NULL,
  message             VARCHAR(255)    NOT NULL,
  is_read             TINYINT(1)      NOT NULL DEFAULT 0,
  email_sent_at       DATETIME        NULL,
  created_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (notification_id),
  UNIQUE KEY uq_notifications_occurrence (user_id, event_id, notification_type, occurrence_start_at),
  KEY idx_notifications_user_unread (user_id, is_read, created_at),
  CONSTRAINT fk_notifications_user     FOREIGN KEY (user_id)     REFERENCES users (user_id),
  CONSTRAINT fk_notifications_event    FOREIGN KEY (event_id)    REFERENCES events (event_id),
  CONSTRAINT fk_notifications_calendar FOREIGN KEY (calendar_id) REFERENCES calendars (calendar_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='通知';

-- -----------------------------------------------------------------------------
-- 3.8 holidays（祝日）
-- -----------------------------------------------------------------------------
CREATE TABLE holidays (
  holiday_date DATE        NOT NULL,
  holiday_name VARCHAR(50) NOT NULL,
  PRIMARY KEY (holiday_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='祝日';

-- -----------------------------------------------------------------------------
-- 3.9 weather_caches（天気キャッシュ）
-- -----------------------------------------------------------------------------
CREATE TABLE weather_caches (
  cache_id      BIGINT UNSIGNED   NOT NULL AUTO_INCREMENT,
  lat_key       DECIMAL(5,2)      NOT NULL,
  lng_key       DECIMAL(6,2)      NOT NULL,
  forecast_date DATE              NOT NULL,
  weather_code  SMALLINT UNSIGNED NOT NULL,
  temp_max      DECIMAL(4,1)      NULL,
  temp_min      DECIMAL(4,1)      NULL,
  precip_prob   TINYINT UNSIGNED  NULL,
  fetched_at    DATETIME          NOT NULL,
  PRIMARY KEY (cache_id),
  UNIQUE KEY uq_weather_point_date (lat_key, lng_key, forecast_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='天気キャッシュ';
