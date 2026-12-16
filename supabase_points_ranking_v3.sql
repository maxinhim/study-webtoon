-- 현대교회사 RPG 점수를 메인 화면 점수 랭킹에 합산
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- 랭킹 점수 = 선지서 레벨 x 10 + RPG 누적 점수

-- 1) RPG 누적 점수 표 (로그인한 사용자별 1행). 직접 읽기/쓰기는 막고 아래 함수로만 다룹니다.
create table if not exists public.rpg_scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total int not null default 0 check (total >= 0),
  updated_at timestamptz not null default now()
);
alter table public.rpg_scores enable row level security;

-- 2) 내 RPG 점수 올리기: 로그인한 본인 것만, 더 높은 값일 때만 갱신
create or replace function public.submit_rpg_score(p_total int)
returns int
language plpgsql security definer set search_path = public as $$
declare v int;
begin
  if auth.uid() is null then return 0; end if;
  insert into public.rpg_scores(user_id, total)
  values (auth.uid(), greatest(0, least(coalesce(p_total, 0), 100000000)))
  on conflict (user_id) do update
    set total = greatest(public.rpg_scores.total, excluded.total), updated_at = now()
  returning total into v;
  return v;
end $$;
revoke all on function public.submit_rpg_score(int) from public, anon;
grant execute on function public.submit_rpg_score(int) to authenticated;

-- 3) 랭킹: 점수 = 레벨 x 10 + RPG 점수
drop function if exists public.leaderboard();
create function public.leaderboard()
returns table(nickname text, points int, level int, cleared int)
language sql stable security definer set search_path = public as $$
  select p.nickname,
         (coalesce(max(s.score) filter (where s.ep = 'lv'), 0) * 10 + coalesce(max(r.total), 0))::int as points,
         least(99, greatest(1, coalesce(max(s.score) filter (where s.ep = 'lv'), 1)))::int as level,
         count(distinct s.ep) filter (where s.ep ~ '^[rcs][0-9]+$' and s.score >= 95)::int as cleared
  from public.profiles p
  left join public.scores s on s.user_id = p.user_id
  left join public.rpg_scores r on r.user_id = p.user_id
  group by p.user_id, p.nickname, p.created_at
  order by points desc, cleared desc, p.created_at asc
  limit 10
$$;
grant execute on function public.leaderboard() to anon, authenticated;
