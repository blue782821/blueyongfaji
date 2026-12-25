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
