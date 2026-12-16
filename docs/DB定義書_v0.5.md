---
title: コヨミン DB定義書
tags: [koyomin, DB設計, MySQL, 卒業制作]
version: 0.5
updated: 2026-12-15
---

# コヨミン DB定義書

> [!info] この文書について
> Webカレンダーアプリ「コヨミン」（仮称）のテーブル定義です。[コヨミン 基本設計書](設計書_v0.4.md)（v0.4）に対応しています。
> 機能ID（`F-xx`）・画面ID（`S-xx`）・API ID（`A-xx`）は基本設計書と同じものを使っています。テーブルと機能の対応は [7. CRUD図](#7-crud図) を見てください。
> **MVP（最初の版）** のテーブルを第1部に、**第2版以降**（実績・収支）のテーブルを第2部に分けています。

### 改訂履歴

| 版 | 日付 | 内容 |
|---|---|---|
| 0.1 | 2026-12-10 | 初版 |
| 0.2 | 2026-12-10 | 基本設計書に合わせて修正。`auth_otps.target_email`、`notifications.occurrence_start_at` と UNIQUE 制約を追加。CRUD図を追加。各テーブルに関連する機能を記載 |
| 0.3 | 2026-12-10 | 基本設計書 v0.2 に合わせて修正。MySQL 8.4 に変更。天気用のデフォルト住所（`weather_address`・`weather_lat`・`weather_lng`）を `users` から `calendars` に移動。HMAC 鍵の保管先を未定に変更。未決事項 No.5 を追加 |
| 0.4 | 2026-12-15 | 設計レビュー（v0.2）の結果を反映。`calendar_members.join_type`・`events.location_municipality`・`ck_calendars_public_token` を追加。ハッシュ／トークン列に `ascii_bin` 照合順序を指定。JDBC タイムゾーン・権限チェック SQL（論理削除・退会チェック）・終日予定の `end_at` 規約・楽観ロック・仮登録／退会／バッチの扱いを明文化。CRUD図・未決事項を修正 |
| 0.5 | 2026-12-15 | パブリックカレンダーの公開範囲と天気キャッシュ方針を整理。予定の詳細住所・メモを公開カレンダーでも表示可能に統一し、`events.location_municipality` を天気取得・キャッシュ共有用の市区町村列に変更。`PUBLIC` 購読者向け S-09 の `weather_address` 非表示を明記 |

## 1. 共通ルール

| 項目 | ルール |
|---|---|
| DBMS | MySQL 8.4（AWS RDS を想定） |
| ストレージエンジン | InnoDB |
| 文字コード | `utf8mb4` / 照合順序 `utf8mb4_0900_ai_ci`（ハッシュ値・トークン列は `ascii` / `ascii_bin` を指定し、厳密なバイト一致で比較する） |
| 命名 | テーブル名・列名は小文字のスネークケース。テーブル名は複数形 |
| 主キー | `BIGINT UNSIGNED AUTO_INCREMENT`。列名は `<単数形>_id` |
| 日時 | すべて **UTC** の `DATETIME` で保存し、画面表示のときに日本時間（JST）へ変換する。RDS のパラメータグループで `time_zone = '+00:00'` に設定し、JDBC 接続 URL には `connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true` を必ず指定する |
| 金額・時間 | 円・分の **整数**（`INT`）で保存する。表示の形式（〇時間〇分など）は画面側で決める |
| 緯度・経度 | `DECIMAL(9,6)`（約10cmの精度） |
| 共通列 | 多くのテーブルに `created_at`・`updated_at` を持たせる |
| 削除 | ユーザー・カレンダー・予定は **論理削除**（`deleted_at` に日時を入れる）。検索・権限チェック・更新のすべてで `deleted_at IS NULL` を条件にする |
| 秘密情報 | OTP・招待トークンは **ハッシュ値だけ** を保存する（HMAC-SHA256、64桁の16進数）。HMAC の鍵はソースコードに書かない。保管先は未定（基本設計書「13. 未決事項」No.9） |

### 用語

- **ENUM**：決められた値の中からしか入れられない型。例：`'OWNER','EDITOR','VIEWER'`
- **論理削除**：行を実際には消さず、「削除済み」の印をつけておく方法。間違って消したときに戻せる
- **FK（外部キー）**：ほかのテーブルの主キーを参照する列。存在しないIDは登録できなくなる

## 2. ER図

```mermaid
erDiagram
  users ||--o{ auth_otps : "認証コード"
  users ||--o{ calendars : "オーナー"
  users ||--o{ calendar_members : "参加"
  calendars ||--o{ calendar_members : "メンバー"
  calendars ||--o{ calendar_invitations : "招待"
  users ||--o{ calendar_invitations : "招待した人"
  calendars ||--o{ events : "予定"
  users ||--o{ events : "作成者"
  users ||--o{ notifications : "通知先"
  events ||--o{ notifications : "対象の予定"
  users ||--o{ jobs : "バイト先（第2版）"
  jobs ||--o{ work_records : "勤務記録（第2版）"
  users ||--o{ money_records : "収支（第2版）"
```

`holidays`（祝日）と `weather_caches`（天気キャッシュ）は、ほかのテーブルと関連を持たないマスタ・キャッシュ用のテーブルです。

## 3. テーブル一覧

| No | 物理名 | 論理名 | 区分 | 概要 |
|---|---|---|---|---|
| 1 | `users` | ユーザー | MVP | 会員情報と、天気の表示日数・通知の個人設定 |
| 2 | `auth_otps` | 認証コード | MVP | 登録・ログイン・メール変更のときに送るワンタイムパスワード |
| 3 | `calendars` | カレンダー | MVP | 個人・プライベート共有・パブリックの3種類。天気用のデフォルト位置も持つ |
| 4 | `calendar_members` | カレンダーメンバー | MVP | 誰がどのカレンダーに、どの権限・参加方法で参加しているか。ユーザーごとの色と表示ON/OFFも持つ |
| 5 | `calendar_invitations` | カレンダー招待 | MVP | 期限付きの招待リンク |
| 6 | `events` | 予定 | MVP | 予定本体（繰り返し・場所・重要度を含む） |
| 7 | `notifications` | 通知 | MVP | アプリ内通知とメール送信の記録 |
| 8 | `holidays` | 祝日 | MVP | 内閣府の祝日CSVを取り込む |
| 9 | `weather_caches` | 天気キャッシュ | MVP | Open-Meteo の取得結果を地点＋日付で共有する |
| 10 | `jobs` | バイト先 | 第2版 | 時給の初期値を持つマスタ |
| 11 | `work_records` | 勤務記録（実績） | 第2版 | 勤務時間と、その時点の時給 |
| 12 | `money_records` | 収支 | 第2版 | 予定で使った金額・バイト収入など |

---

# 第1部 MVP

## 3.1 users（ユーザー）

会員情報と個人設定を持ちます。登録の途中（OTPの確認前）は `status = 'PENDING'` で仮登録します。

**関連機能**：F-01 会員登録、F-02 ログイン、F-04 ユーザー設定、F-05 メールアドレス変更、F-06 退会、F-51 重要な予定の通知、F-52 リマインダー、F-61 天気表示

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `email` | メールアドレス | VARCHAR(255) | × | | UQ | ログインに使う。前後空白を除き小文字にそろえて保存する |
| 3 | `user_name` | ユーザー名 | VARCHAR(50) | × | | | 画面に表示する名前 |
| 4 | `status` | 状態 | ENUM('PENDING','ACTIVE','WITHDRAWN') | × | 'PENDING' | | 仮登録／有効／退会 |
| 5 | `weather_days` | 天気の表示日数 | TINYINT UNSIGNED | × | 14 | | 1〜14日。CHECK制約で範囲を制限する |
| 6 | `notify_min_importance` | メール通知する重要度 | TINYINT UNSIGNED | ○ | 3 | | この値以上の重要度の予定をメールで通知する。初期値3＝「高のみ」。NULL＝メール通知しない |
| 7 | `last_login_at` | 最終ログイン日時 | DATETIME | ○ | | | UTC |
| 8 | `created_at` | 作成日時 | DATETIME | × | CURRENT_TIMESTAMP | | UTC |
| 9 | `updated_at` | 更新日時 | DATETIME | × | CURRENT_TIMESTAMP ON UPDATE | | UTC |
| 10 | `deleted_at` | 削除日時 | DATETIME | ○ | | | 退会したときに入れる（`status = 'WITHDRAWN'` と同時に更新する） |

- **インデックス**：`uq_users_email (email)`、`idx_users_status_created (status, created_at)`（期限切れ仮登録ユーザーの削除用）
- **有効ユーザーの判定**：`status = 'ACTIVE' AND deleted_at IS NULL` を正とする。
- **仮登録（`PENDING`）の扱い**：
  - 仮登録のまま未完了のメールアドレスで再登録された場合、既存の `PENDING` 行の `user_name`・`updated_at` を上書きして OTP を再発行する（仮登録によるアドレス占有を防ぐ）。
  - 作成から24時間以上たった `PENDING` 行は、`CleanupJob` で物理削除する（`auth_otps` は `ON DELETE CASCADE` で同時削除）。
- **退会（`WITHDRAWN`）の扱い**：
  - 退会時は `status = 'WITHDRAWN'`、`deleted_at = NOW()` を同時に設定し、再登録可能にするため `email` を `withdrawn+<user_id>@invalid` へ書き換える（[6. 未決事項](#6-未決事項) No.2）。

## 3.2 auth_otps（認証コード）

登録・ログイン・メールアドレス変更のときにメールで送る6桁のコードです。**コードそのものは保存せず、ハッシュ値だけを保存します。**

**関連機能**：F-01 会員登録、F-02 ログイン、F-05 メールアドレス変更（処理の流れは基本設計書「7.1 会員登録・ログイン（OTP）」）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `otp_id` | 認証コードID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id`（ON DELETE CASCADE） |
| 3 | `purpose` | 用途 | ENUM('REGISTER','LOGIN','EMAIL_CHANGE') | × | | | |
| 4 | `target_email` | 変更後のメールアドレス | VARCHAR(255) | ○ | | | `purpose = 'EMAIL_CHANGE'` のときだけ入れる（小文字にそろえる）。認証に成功したら `users.email` をこの値に書き換える |
| 5 | `code_hash` | コードのハッシュ | CHAR(64) (`ascii_bin`) | × | | | HMAC-SHA256 の16進数 |
| 6 | `attempt_count` | 入力の試行回数 | TINYINT UNSIGNED | × | 0 | | 5回に達したら無効にする |
| 7 | `expires_at` | 有効期限 | DATETIME | × | | | 発行から10分後（UTC） |
| 8 | `used_at` | 使用日時 | DATETIME | ○ | | | 使用済みなら値が入る。使用後は再利用不可 |
| 9 | `created_at` | 発行日時 | DATETIME | × | CURRENT_TIMESTAMP | | 再送回数の制限に使う |

- **インデックス**：`idx_auth_otps_user_purpose (user_id, purpose, created_at)`
- **再送の制限**：同じユーザー・同じ用途で、直近10分間の発行数が3件以上なら発行しない。
- **試行回数の永続化**：コードが一致しないときは、**`attempt_count + 1` を必ずコミットしてから**失敗の結果を返す（例外でロールバックすると試行回数制限が無効化されるため）。
- **後片付け**：有効期限から1日以上たった行は、`CleanupJob` で物理削除する。

## 3.3 calendars（カレンダー）

3種類のカレンダーを1つのテーブルで管理します。**個人カレンダーも「メンバーがオーナー1人だけのカレンダー」として扱う** ので、権限チェックは `calendar_members` を中心に統一できます。

**関連機能**：F-01（個人カレンダーの自動作成）、F-11〜F-13 カレンダーの作成・設定・削除、F-26 オーナー譲渡、F-31 公開カレンダー閲覧、F-61 天気表示（種類ごとの違いは基本設計書「8.1 カレンダーの種類」）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `calendar_id` | カレンダーID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `calendar_name` | カレンダー名 | VARCHAR(50) | × | | | |
| 3 | `calendar_type` | 種類 | ENUM('PERSONAL','SHARED','PUBLIC') | × | | | 個人／プライベート共有／パブリック |
| 4 | `owner_user_id` | オーナーのユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id`。`calendar_members` の OWNER 行と同じ人 |
| 5 | `public_token` | 公開用トークン | CHAR(36) (`ascii_bin`) | ○ | | UQ | PUBLIC のときだけ UUID を入れる。CHECK制約で `PUBLIC` ⇔ `NOT NULL` を保証する |
| 6 | `description` | 説明 | VARCHAR(255) | ○ | | | |
| 7 | `weather_address` | 天気用の住所 | VARCHAR(255) | ○ | | | デフォルト位置。市区町村まで（例：東京都新宿区）。OWNER が S-09 で設定する |
| 8 | `weather_lat` | 天気用の緯度 | DECIMAL(9,6) | ○ | | | 住所の登録時に国土地理院APIで求める |
| 9 | `weather_lng` | 天気用の経度 | DECIMAL(9,6) | ○ | | | 同上 |
| 10 | `created_at` | 作成日時 | DATETIME | × | CURRENT_TIMESTAMP | | |
| 11 | `updated_at` | 更新日時 | DATETIME | × | CURRENT_TIMESTAMP ON UPDATE | | |
| 12 | `deleted_at` | 削除日時 | DATETIME | ○ | | | |

- **インデックス**：`uq_calendars_public_token (public_token)`、`idx_calendars_owner (owner_user_id)`
- **ルール**
  - ユーザー登録が完了したときに、`PERSONAL` のカレンダーを1つ自動で作る。通常操作では削除・オーナー譲渡できない（退会時のみ論理削除する）。
  - 画面（S-08）から作れるのは `SHARED` と `PUBLIC` だけ。
  - 種類の変更は **`PERSONAL` → `SHARED` だけ** を許可する。この変更を行うときは、同一トランザクションの中で**新しい `PERSONAL` カレンダーを1つ自動作成**し、「アクティブなユーザーには常に `PERSONAL` カレンダーが1つ存在する」不変条件を保つ（天気のデフォルト位置の参照先を失わないため）。`PUBLIC` への変更は MVP の対象外。
  - オーナー譲渡（F-26）は `SHARED` / `PUBLIC` のみ対象とし、`calendars` 行を `FOR UPDATE` でロックした上で `calendars.owner_user_id` と `calendar_members`（元 OWNER → EDITOR、新 OWNER → OWNER、`join_type = 'OWNER'`）を同一トランザクションで更新する。
  - 公開URLには、連番の `calendar_id` ではなく `public_token` を使う（推測されないようにするため）。
  - `weather_address`・`weather_lat`・`weather_lng` は公開カレンダーの画面・API（S-11・A-43）および `PUBLIC` 購読者（`join_type = 'SUBSCRIBED'`）向けの設定画面（S-09・A-11）には出さない。

## 3.4 calendar_members（カレンダーメンバー）

「誰が、どのカレンダーに、どの権限・参加方法で参加しているか」を持ちます。パブリックカレンダーの **購読者は `role = 'VIEWER'` かつ `join_type = 'SUBSCRIBED'`** として登録し、招待された VIEWER と区別できるようにします。色と表示ON/OFFは、各自が自分用に設定できるよう、このテーブルに持たせます。

**関連機能**：F-14 表示設定、F-22 招待の承諾、F-24 権限変更・メンバーを外す、F-25 退出、F-26 オーナー譲渡、F-32 購読・購読解除、および予定・カレンダーを扱うすべての機能の権限チェック

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `member_id` | メンバーID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `calendar_id` | カレンダーID | BIGINT UNSIGNED | × | | FK | → `calendars.calendar_id` |
| 3 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id` |
| 4 | `role` | 権限 | ENUM('OWNER','EDITOR','VIEWER') | × | 'VIEWER' | | OWNER：すべて可能／EDITOR：予定の編集が可能／VIEWER：閲覧のみ |
| 5 | `join_type` | 参加方法 | ENUM('OWNER','INVITED','SUBSCRIBED') | × | 'INVITED' | | 作成者／招待参加／パブリック購読。MVP では `SUBSCRIBED` を通知対象から除外する |
| 6 | `display_color` | 表示色 | CHAR(7) | × | '#4A90D9' | | このユーザーの画面での色（`#RRGGBB`） |
| 7 | `is_visible` | 表示するか | TINYINT(1) | × | 1 | | 重ね表示のON/OFF |
| 8 | `joined_at` | 参加日時 | DATETIME | × | CURRENT_TIMESTAMP | | |

- **インデックス**：`uq_members_calendar_user (calendar_id, user_id)`、`idx_members_user (user_id)`
- **権限の一覧**

| 操作 | OWNER | EDITOR | VIEWER |
|---|:-:|:-:|:-:|
| 予定を見る | ○ | ○ | ○ |
| 予定の追加・変更・削除 | ○ | ○ | × |
| メンバーを招待する・招待一覧を見る | ○ | × | × |
| 権限の変更・メンバーを外す | ○ | × | × |
| カレンダー名の変更・削除 | ○ | × | × |
| カレンダーから抜ける | ×（先にオーナーを譲る） | ○ | ○ |

- **購読（F-32）のべき等性**：すでにメンバー（OWNER / EDITOR / VIEWER）であるユーザーが購読を実行した場合は、権限を下げずそのまま成功とする。論理削除済みのカレンダーへの購読は 404 とする。
- **権限変更・メンバー削除（F-24）の禁止事項**：`role = 'OWNER'` への変更（オーナー譲渡は F-26 を使う）、および OWNER 自身に対する権限変更・メンバー削除は拒否する。

> [!warning] 権限チェック（IDOR 対策・論理削除チェック）
> 予定・カレンダーを扱う **すべての処理** で、サーバー側で次のSQLを実行し、カレンダーの有効性・ユーザーの有効性・ロールを同時に確認してください。
> ```sql
> SELECT cm.role, c.calendar_type
>   FROM calendars c
>   LEFT JOIN calendar_members cm
>     ON cm.calendar_id = c.calendar_id AND cm.user_id = ?
>   JOIN users u
>     ON u.user_id = ? AND u.status = 'ACTIVE' AND u.deleted_at IS NULL
>  WHERE c.calendar_id = ? AND c.deleted_at IS NULL;
> ```
> カレンダーが存在しない・削除済みなら 404（`NotFoundException`）、存在するが `cm.role` が NULL または不足なら 403（`ForbiddenException`）にします。基本設計書では `PermissionService#requireRole` にまとめ、すべての Service メソッドの最初で呼ぶことにしています（基本設計書「8.3 権限チェックの実装」）。

## 3.5 calendar_invitations（カレンダー招待）

プライベート共有カレンダー（`calendar_type = 'SHARED'`）への招待です。期限付きの招待リンクを送り、受け取った人が **ログインしてから承諾** します。トークンはハッシュ値だけを保存します。

**関連機能**：F-21 招待、F-22 招待の承諾・辞退、F-23 招待の取り消し（処理の流れは基本設計書「7.2 招待と承諾」）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `invitation_id` | 招待ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `calendar_id` | カレンダーID | BIGINT UNSIGNED | × | | FK | → `calendars.calendar_id`（`SHARED` カレンダーのみ招待可） |
| 3 | `inviter_user_id` | 招待した人 | BIGINT UNSIGNED | × | | FK | → `users.user_id`（OWNER のみ招待できる） |
| 4 | `invitee_email` | 招待先メールアドレス | VARCHAR(255) | × | | | 前後空白を除き小文字にそろえて保存する。承諾する人のメールアドレスと一致するか確認する |
| 5 | `role` | 付与する権限 | ENUM('EDITOR','VIEWER') | × | 'VIEWER' | | OWNER は招待で渡せない |
| 6 | `token_hash` | トークンのハッシュ | CHAR(64) (`ascii_bin`) | × | | UQ | 招待リンクのトークン（32バイト以上の乱数）のHMAC |
| 7 | `status` | 状態 | ENUM('PENDING','ACCEPTED','DECLINED','REVOKED') | × | 'PENDING' | | 期限切れは `expires_at` で判定する |
| 8 | `expires_at` | 有効期限 | DATETIME | × | | | 発行から7日後（UTC） |
| 9 | `responded_user_id` | 承諾・辞退した人 | BIGINT UNSIGNED | ○ | | FK | → `users.user_id` |
| 10 | `responded_at` | 応答日時 | DATETIME | ○ | | | |
| 11 | `created_at` | 作成日時 | DATETIME | × | CURRENT_TIMESTAMP | | |

- **インデックス**：`uq_invitations_token (token_hash)`、`idx_invitations_calendar (calendar_id, status)`、`idx_invitations_expires (status, expires_at)`
- **ルール**
  - 招待できるのは `calendar_type = 'SHARED'` かつ `deleted_at IS NULL` のカレンダーのみ（`PERSONAL`・`PUBLIC` は不可）。
  - 同一カレンダー・同一メールアドレスに対して、有効期限内の `PENDING` 招待がすでにある場合は重複発行しない（エラーにするか、既存を取り消してから再招待する）。
  - カレンダー削除（F-13）・退会（F-06）時は、該当カレンダーの `PENDING` 招待を `REVOKED` に更新する。
- **承諾の処理**：「トランザクション開始 → 招待を `FOR UPDATE` でロック → `calendars.deleted_at IS NULL`・状態が `PENDING`・期限内・メールアドレス一致を確認 → `calendar_members` に INSERT（`join_type = 'INVITED'`。すでにメンバーなら権限は下げず、より高い権限への昇格のみ許可するかそのまま維持）→ 招待を `ACCEPTED` に更新 → コミット」の順に行う。
- **後片付け**：`status = 'PENDING'` かつ `expires_at` から7日以上たった行は、`CleanupJob` で物理削除する。

## 3.6 events（予定）

予定は **カレンダーに1行だけ** 持ち、メンバー全員で共有します（参照方式）。繰り返し予定は MVP では「毎日・毎週・毎月」だけに対応し、**変更はすべての回をまとめて行う** 形にします。繰り返しは DB には規則だけを持たせ、表示するときに Java 側で1回ずつに展開します（基本設計書「7.3 予定の表示」）。

**関連機能**：F-41〜F-47 予定の表示・登録・編集・削除・入力候補・重要度での並び替え・住所入力、F-51 重要な予定の通知、F-52 リマインダー

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `event_id` | 予定ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `calendar_id` | カレンダーID | BIGINT UNSIGNED | × | | FK | → `calendars.calendar_id` |
| 3 | `created_by` | 作成者のユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id` |
| 4 | `title` | 予定名 | VARCHAR(100) | × | | | |
| 5 | `start_at` | 開始日時 | DATETIME | × | | | UTC。終日のときは開始日の JST 00:00:00 を UTC に直した値 |
| 6 | `end_at` | 終了日時 | DATETIME | × | | | UTC。`end_at >= start_at` を CHECK 制約にする。終日のときは終了日の JST 23:59:59 を UTC に直した値 |
| 7 | `is_all_day` | 終日フラグ | TINYINT(1) | × | 0 | | 1＝終日、0＝時刻指定 |
| 8 | `event_color` | 予定の色 | CHAR(7) | ○ | | | `#RRGGBB`。NULL ならカレンダーの表示色を使う |
| 9 | `importance` | 重要度 | TINYINT UNSIGNED | × | 2 | | 1＝低、2＝中、3＝高。作成者が決める |
| 10 | `location_address` | 場所の住所 | VARCHAR(255) | ○ | | | 詳細住所（公開カレンダーでも表示する。店舗・施設等のイベント場所を想定） |
| 11 | `location_municipality` | 場所の市区町村 | VARCHAR(50) | ○ | | | 天気取得・キャッシュ共有用。登録時に詳細住所・郵便番号から抽出して保存する（抽出できない場合は NULL） |
| 12 | `location_lat` | 場所の緯度 | DECIMAL(9,6) | ○ | | | 登録時に `location_municipality`（市区町村）から国土地理院APIで求める |
| 13 | `location_lng` | 場所の経度 | DECIMAL(9,6) | ○ | | | 同上 |
| 14 | `memo` | メモ | TEXT | ○ | | | |
| 15 | `repeat_rule` | 繰り返し | ENUM('NONE','DAILY','WEEKLY','MONTHLY') | × | 'NONE' | | |
| 16 | `repeat_until` | 繰り返しの終了日 | DATE | ○ | | | JST の日付。NULL なら終わりなし |
| 17 | `remind_minutes` | リマインダー | SMALLINT UNSIGNED | ○ | | | 開始の何分前に通知するか。NULL なら通知しない |
| 18 | `lock_version` | 更新バージョン | INT UNSIGNED | × | 0 | | 楽観ロック用。更新・論理削除のたびに +1 する |
| 19 | `created_at` | 作成日時 | DATETIME | × | CURRENT_TIMESTAMP | | |
| 20 | `updated_at` | 更新日時 | DATETIME | × | CURRENT_TIMESTAMP ON UPDATE | | |
| 21 | `deleted_at` | 削除日時 | DATETIME | ○ | | | |

- **インデックス**
  - `idx_events_calendar_start (calendar_id, start_at)`：月表示・週表示で期間を絞り込むため
  - `idx_events_creator_title (created_by, title)`：予定名の入力候補（前に入力した予定名）を出すため
  - `idx_events_start (start_at)`：単発予定のリマインダー・重要通知バッチ用
  - `idx_events_repeat_remind (repeat_rule, remind_minutes, repeat_until)`：繰り返し予定のバッチ抽出用
- **楽観ロック**：共有カレンダーで2人が同時に同じ予定を編集・削除したときに、後から保存した人の変更で前の人の変更が消えないようにします。画面から受け取った `lockVersion` を明示的に条件へ渡し、`deleted_at IS NULL` も必ず確認します。
  ```sql
  -- 更新時
  UPDATE events SET title = ?, ..., lock_version = lock_version + 1
   WHERE event_id = ? AND lock_version = ? AND deleted_at IS NULL;
  -- 論理削除時
  UPDATE events SET deleted_at = NOW(), lock_version = lock_version + 1
   WHERE event_id = ? AND lock_version = ? AND deleted_at IS NULL;
  -- 更新件数が 0 件なら「ほかの人が先に更新または削除しました」とする
  ```
- **入力候補の取得例**：`q` に含まれる `%`・`_`・`\` はアプリケーション側でエスケープしてから渡します。
  ```sql
  SELECT title FROM events
   WHERE created_by = ? AND title LIKE CONCAT(?, '%') ESCAPE '\\' AND deleted_at IS NULL
   GROUP BY title ORDER BY MAX(created_at) DESC LIMIT 10;
  ```
- **パブリックカレンダーでの表示**：飲食店や施設のイベント告知を用途とするため、公開カレンダー（S-11・A-43）および購読者向けの予定詳細（S-07・A-29）でも `location_address`（詳細住所）と `memo` を表示します。緯度経度（`location_lat`・`location_lng`）は公開 API には出しません。
- **天気キャッシュの共有（市区町村単位）**：詳細住所のまま座標を取得すると地点が細分化されて `weather_caches` が肥大化するため、天気用の座標（`location_lat`・`location_lng`）は `location_municipality`（市区町村）から求め、同じ市区町村の予定やカレンダーのデフォルト位置（`calendars.weather_address`）とキャッシュを共有します。

## 3.7 notifications（通知）

アプリ内通知（ポップアップ・通知一覧）と、メールを送ったかどうかの記録です。

**関連機能**：F-51 重要な予定の通知、F-52 リマインダー、F-53 変更通知、F-54 招待通知、F-55 通知一覧・既読（バッチは基本設計書「12. バッチ処理」）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `notification_id` | 通知ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `user_id` | 通知先ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id` |
| 3 | `notification_type` | 通知の種類 | ENUM('IMPORTANT','REMINDER','EVENT_CHANGED','INVITATION') | × | | | 重要な予定／リマインダー／ほかのメンバーによる予定の変更／招待 |
| 4 | `event_id` | 予定ID | BIGINT UNSIGNED | ○ | | FK | → `events.event_id` |
| 5 | `occurrence_start_at` | 対象の回の開始日時 | DATETIME | ○ | | | UTC。IMPORTANT・REMINDER のときに、繰り返し予定のどの回の通知かを入れる。それ以外は NULL |
| 6 | `calendar_id` | カレンダーID | BIGINT UNSIGNED | ○ | | FK | → `calendars.calendar_id` |
| 7 | `message` | 本文 | VARCHAR(255) | × | | | |
| 8 | `is_read` | 既読 | TINYINT(1) | × | 0 | | |
| 9 | `email_sent_at` | メール送信日時 | DATETIME | ○ | | | 送っていなければ NULL |
| 10 | `created_at` | 作成日時 | DATETIME | × | CURRENT_TIMESTAMP | | |

- **インデックス**
  - `idx_notifications_user_unread (user_id, is_read, created_at)`：未読数とポップアップ用
  - `uq_notifications_occurrence (user_id, event_id, notification_type, occurrence_start_at)`：**同じ回の通知を2回作らない** ための UNIQUE 制約。バッチが二重に動いても、2回目の INSERT が `SQLIntegrityConstraintViolationException` になるためメールが二重に送られない。`occurrence_start_at` が NULL の行（変更通知・招待通知）は、MySQL の仕様で重複チェックの対象外になる
- **通知の対象メンバーとメール条件**
  - いずれの通知も `users.status = 'ACTIVE' AND users.deleted_at IS NULL` かつ `calendars.deleted_at IS NULL` を前提とし、**`calendar_members.join_type <> 'SUBSCRIBED'`**（パブリックカレンダーの購読者は除く）を対象とする。
  - `IMPORTANT`：対象メンバーのうち `users.notify_min_importance IS NOT NULL AND events.importance >= users.notify_min_importance` の人にアプリ内通知＋メール（当日 7:00 JST のバッチ）
  - `REMINDER`：対象メンバー全員にアプリ内通知＋メール
  - `EVENT_CHANGED`・`INVITATION`：アプリ内通知のみ（招待そのもののメールは F-21 で送る）
- **既読更新の IDOR 対策**：既読化 API（A-41）では必ず `WHERE notification_id IN (...) AND user_id = ?` とし、他人の通知を更新できないようにする。

## 3.8 holidays（祝日）

内閣府の「国民の祝日」CSV（文字コード：Shift_JIS）を、年に1回取り込みます。

**関連機能**：F-71 祝日表示・取り込み

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `holiday_date` | 日付 | DATE | × | | PK | JST の日付 |
| 2 | `holiday_name` | 祝日名 | VARCHAR(50) | × | | | |

## 3.9 weather_caches（天気キャッシュ）

Open-Meteo から取得した天気予報を、**地点（丸めた座標）＋日付** をキーにして全ユーザーで共有します。同じ地点の天気をユーザーごとに取りに行かないので、APIの呼び出し回数が減ります。

**関連機能**：F-61 天気表示、F-62 天気キャッシュ（処理の流れは基本設計書「7.5 天気の表示」）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `cache_id` | キャッシュID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `lat_key` | 緯度キー | DECIMAL(5,2) | × | | | 緯度を小数第2位で丸めた値（約1km四方） |
| 3 | `lng_key` | 経度キー | DECIMAL(6,2) | × | | | 経度を小数第2位で丸めた値 |
| 4 | `forecast_date` | 予報日 | DATE | × | | | JST の日付（Open-Meteo 呼び出し時に `timezone=Asia/Tokyo` を指定する） |
| 5 | `weather_code` | 天気コード | SMALLINT UNSIGNED | × | | | Open-Meteo の WMO コード |
| 6 | `temp_max` | 最高気温 | DECIMAL(4,1) | ○ | | | ℃ |
| 7 | `temp_min` | 最低気温 | DECIMAL(4,1) | ○ | | | ℃ |
| 8 | `precip_prob` | 降水確率 | TINYINT UNSIGNED | ○ | | | % |
| 9 | `fetched_at` | 取得日時 | DATETIME | × | | | UTC。3時間たったら取り直す |

- **インデックス**：`uq_weather_point_date (lat_key, lng_key, forecast_date)`
- **天気を出す場所**：その日に場所付きの予定があれば、その予定の場所を使う（当日は現在時刻に最も近い予定、ほかの日はその日最初の予定）。なければ `calendars` のデフォルト位置を使う。表示中のカレンダーが複数あるときは、自分の個人カレンダー（`calendar_type = 'PERSONAL'`）のデフォルト位置を使う（[6. 未決事項](#6-未決事項) No.5）。
- **取得に失敗したとき**：古いキャッシュがあればそれを表示する。
- **後片付け**：予報日が過去になった行は、`CleanupJob` で物理削除する。

---

# 第2部 第2版以降（MVP対象外）

決定事項で「実績の記録」と「テンプレート」は MVP の対象外になっているため、ここでは設計案だけを示します（基本設計書の F-81）。

## 4.1 jobs（バイト先）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `job_id` | バイト先ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id` |
| 3 | `job_name` | バイト先名 | VARCHAR(50) | × | | | |
| 4 | `hourly_wage` | 現在の時給 | INT UNSIGNED | × | | | 円。勤務記録を作るときの初期値に使う |
| 5 | `created_at` / `updated_at` | 作成・更新日時 | DATETIME | × | | | |

## 4.2 work_records（勤務記録・実績）

時給は **勤務記録ごとに、その時点の値を保存** します。時給が上がっても、過去の収支が変わらないようにするためです。

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `work_record_id` | 勤務記録ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id`（カレンダーではなくユーザーに紐付ける） |
| 3 | `job_id` | バイト先ID | BIGINT UNSIGNED | × | | FK | → `jobs.job_id` |
| 4 | `event_id` | 予定ID | BIGINT UNSIGNED | ○ | | FK | → `events.event_id`。シフトの予定から作った場合 |
| 5 | `work_date` | 勤務日 | DATE | × | | | JST |
| 6 | `work_minutes` | 勤務時間 | INT UNSIGNED | × | | | 分 |
| 7 | `hourly_wage` | 時給 | INT UNSIGNED | × | | | その時点の時給（円） |
| 8 | `amount_yen` | 給与額 | INT UNSIGNED | × | | | `work_minutes × hourly_wage ÷ 60`（端数の扱いは要決定） |
| 9 | `created_at` / `updated_at` | 作成・更新日時 | DATETIME | × | | | |

## 4.3 money_records（収支）

| No | 物理名 | 論理名 | 型 | NULL | 既定値 | キー | 説明 |
|---|---|---|---|---|---|---|---|
| 1 | `money_record_id` | 収支ID | BIGINT UNSIGNED | × | AUTO_INCREMENT | PK | |
| 2 | `user_id` | ユーザーID | BIGINT UNSIGNED | × | | FK | → `users.user_id` |
| 3 | `record_type` | 区分 | ENUM('INCOME','EXPENSE') | × | | | 収入／支出 |
| 4 | `amount_yen` | 金額 | INT UNSIGNED | × | | | 円 |
| 5 | `record_date` | 日付 | DATE | × | | | JST |
| 6 | `event_id` | 予定ID | BIGINT UNSIGNED | ○ | | FK | 予定で使った金額の場合 |
| 7 | `work_record_id` | 勤務記録ID | BIGINT UNSIGNED | ○ | | FK | バイト収入を自動で反映した場合 |
| 8 | `memo` | メモ | VARCHAR(255) | ○ | | | |
| 9 | `created_at` / `updated_at` | 作成・更新日時 | DATETIME | × | | | |

> [!note] 収支を予定（`events`）に直接持たせない理由
> 予定は共有カレンダーのメンバー全員が見るため、予定にお金の情報を持たせると、ほかの人に見えてしまいます。

---

## 5. DDL（MVP）

```sql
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

CREATE TABLE holidays (
  holiday_date DATE        NOT NULL,
  holiday_name VARCHAR(50) NOT NULL,
  PRIMARY KEY (holiday_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='祝日';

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
```

## 6. 未決事項

設計全体の未決事項は、[コヨミン 基本設計書](設計書_v0.4.md) の「13. 未決事項」にまとめています。決まったら、両方の文書を更新してください。DB に影響するものは次のとおりです。

| No | テーマ | DBへの影響 | 仮置きした内容 |
|---|---|---|---|
| 1 | 招待の対象（設計書 No.1） | 1つの予定への招待になる場合は、`calendar_invitations` を `event_id` で持つ別テーブルにする | カレンダーへの招待 |
| 2 | 退会後の再登録（設計書 No.6） | `users.email` の UNIQUE 制約の扱い | 退会時にメールアドレスを `withdrawn+<user_id>@invalid` に書き換える |
| 3 | オーナーの退会（設計書 No.5） | 退会時に OWNER の共有カレンダーを論理削除するか、事前譲渡を必須にするか | 共有カレンダーは事前に譲渡してもらう（譲らない場合は論理削除）。`PERSONAL` は退会時のみ論理削除 |
| 4 | 重要度の個人設定（設計書 No.7） | 個人設定にする場合は、`calendar_members` ではなく「ユーザー×予定」のテーブルが必要 | MVPでは作成者の値のみ |
| 5 | 天気のデフォルト位置（重ね表示）（設計書 No.11） | 個人カレンダー以外も選べるようにする場合は、`users` に「天気に使うカレンダーID」の列（`calendars` への FK）が必要 | 自分の個人カレンダーのデフォルト位置を使う |
| 6 | 給与の端数（第2版） | `work_records.amount_yen` の計算方法 | 第2版で決める |

## 7. CRUD図

どの機能が、どのテーブルを登録（C）・参照（R）・更新（U）・削除（D）するかを示します。論理削除は U として数えます。機能IDは [コヨミン 基本設計書](設計書_v0.4.md) の「4. 機能一覧」と同じです。

| 機能 | users | auth_otps | calendars | calendar_members | calendar_invitations | events | notifications | holidays | weather_caches |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| F-01 会員登録 | CRU | CRU | C | C | | | | | |
| F-02 ログイン | RU | CRU | | | | | | | |
| F-03 ログアウト | | | | | | | | | |
| F-04 ユーザー設定 | RU | | | | | | | | |
| F-05 メールアドレス変更 | RU | CRU | | | | | | | |
| F-06 退会 | RU | | RU | RD | U | | | | |
| F-11 カレンダー作成 | R | | C | C | | | | | |
| F-12 カレンダー設定変更 | R | | CRU | CR | | | | | |
| F-13 カレンダー削除 | R | | RU | R | U | | | | |
| F-14 表示設定 | R | | R | RU | | | | | |
| F-21 招待 | R | | R | R | CR | | | | |
| F-22 招待の承諾・辞退 | R | | R | CR | RU | | | | |
| F-23 招待の取り消し | R | | R | R | RU | | | | |
| F-24 権限変更・メンバーを外す | R | | R | RUD | | | | | |
| F-25 退出 | R | | R | RD | | | | | |
| F-26 オーナー譲渡 | R | | RU | RU | | | | | |
| F-31 公開カレンダー閲覧 | | | R | | | R | | R | |
| F-32 購読・購読解除 | R | | R | CRD | | | | | |
| F-41 予定表示 | R | | R | R | | R | | R | |
| F-42 予定登録 | R | | R | R | | C | | | |
| F-43 予定編集 | R | | R | R | | RU | | | |
| F-44 予定削除 | R | | R | R | | RU | | | |
| F-45 予定名の入力候補 | R | | | | | R | | | |
| F-46 重要度での並び替え | | | | | | R | | | |
| F-51 重要な予定の通知 | R | | R | R | | R | CU | | |
| F-52 リマインダー | R | | R | R | | R | CU | | |
| F-53 変更通知（Observer） | R | | R | R | | | C | | |
| F-54 招待通知（Observer） | R | | | | | | C | | |
| F-55 通知一覧・既読 | R | | | | | | RU | | |
| F-61 天気表示 | R | | R | R | | R | | | CRU |
| F-71 祝日取り込み | | | | | | | | CUD | |
| CleanupJob（バッチ） | D | D | | | D | | | | D |

> [!tip] CRUD図の見方
> 列が空のテーブルが多い機能は、処理が単純です。反対に、`users`・`calendars`・`calendar_members` の R はほとんどの機能にあります。これは、権限チェックで「有効ユーザー・削除されていないカレンダー・メンバー権限」を必ず参照するためです。

## 関連ノート

- [コヨミン 基本設計書](設計書_v0.4.md)
