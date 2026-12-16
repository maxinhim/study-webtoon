-- 선지서 점수 환산 수정: 레벨 1 = 10점 (이전 SQL 은 500점으로 옮겼음)
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- 이제 점수는 scores 표의 ep='lv'(레벨) 하나에서 계산합니다. 레벨 행은 그대로 둡니다.

-- 1) 이전 SQL 이 만든 500점 환산 총점 행(ep='pt')을 지움
delete from public.scores where ep = 'pt';

-- 2) 랭킹: 점수 = 레벨 × 10, 점수 순
drop function if exists public.leaderboard();
create function public.leaderboard()
returns table(nickname text, points int, level int, cleared int)
language sql stable security definer set search_path = public as $$
  select p.nickname,
         (coalesce(max(s.score) filter (where s.ep = 'lv'), 0) * 10)::int as points,
         least(99, greatest(1, coalesce(max(s.score) filter (where s.ep = 'lv'), 1)))::int as level,
         count(distinct s.ep) filter (where s.ep ~ '^[rcs][0-9]+$' and s.score >= 95)::int as cleared
  from public.profiles p
  left join public.scores s on s.user_id = p.user_id
  group by p.user_id, p.nickname, p.created_at
  order by points desc, cleared desc, p.created_at asc
  limit 10
$$;
grant execute on function public.leaderboard() to anon, authenticated;
