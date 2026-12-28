create table messages (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text, message text
);
create table complaints (like messages including all);
create table questions  (like messages including all);

alter table messages   enable row level security;
alter table complaints enable row level security;
alter table questions  enable row level security;
