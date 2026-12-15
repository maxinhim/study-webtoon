-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 하세요. (여러 번 실행해도 안전합니다)

-- 1) 화별 조회수 표 (ep: r1~, c1~, s1~)
create table if not exists public.ep_views (
  ep text primary key check (ep ~ '^[rcs][0-9]{1,3}$'),
  views bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.ep_views enable row level security;
grant select on public.ep_views to anon, authenticated;
drop policy if exists "ep_views_read" on public.ep_views;
create policy "ep_views_read" on public.ep_views for select using (true);

-- 2) 조회 1회 올리기 (로그인한 회원만, 표에 직접 쓰기는 막고 이 함수로만 +1)
create or replace function public.hit_view(e text)
returns bigint
language plpgsql volatile security definer set search_path = public as $$
declare v bigint;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  insert into public.ep_views(ep, views) values (e, 1)
  on conflict (ep) do update set views = public.ep_views.views + 1, updated_at = now()
  returning views into v;
  return v;
end $$;
revoke all on function public.hit_view(text) from public, anon;
grant execute on function public.hit_view(text) to authenticated;
