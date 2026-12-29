-- 訂閱名單。欄位跟舊站的 subscribers 表一樣，之後搬名單可以直接對上。
create table if not exists subscribers (
  id integer primary key autoincrement,
  email text not null unique,
  source text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 擋灌水用的計數。bucket_key 是來源 IP 雜湊過的值，不存 IP 原文。
create table if not exists rate_limits (
  bucket_key text primary key,
  count integer not null,
  reset_at integer not null
);

-- 確認信的狀態，一個信箱一列。連結裡的代碼只存雜湊值，資料庫外流也拼不回可用的連結。
create table if not exists confirmations (
  email text primary key,
  token_hash text not null unique,   -- 最近一封確認信的代碼
  sent_at integer not null,          -- 最近一次寄確認信的時間（毫秒）
  expires_at integer not null,       -- 確認連結的期限（毫秒）
  used_at integer,                   -- 這個代碼按過確認的時間；重新寄確認信時清空
  confirmed_at integer,              -- 最近一次完成確認的時間；沒有值代表還沒確認過
  unsubscribe_hash text              -- 歡迎信裡退訂連結的代碼
);
create index if not exists confirmations_unsubscribe on confirmations (unsubscribe_hash);
