-- 선지서 레벨 → 점수 전환 + 점수 랭킹
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run. 여러 번 실행해도 안전합니다.
-- 점수는 scores 표의 ep='pt' 행에 저장합니다(누적 총점, 줄어들지 않음).
-- 레벨 1 = 500점으로 옮깁니다. 레벨 행(ep='lv')은 지우지 않고 그대로 둡니다.

-- 1) 기존 레벨을 점수로 옮김. 이미 pt 행이 있으면 더 큰 값을 유지
insert into public.scores (user_id, ep, score)
select user_id, 'pt', max(score) * 500
from public.scores
where ep = 'lv'
group by user_id
on conflict (user_id, ep) do update
  set score = greatest(public.scores.score, excluded.score);

-- 2) 랭킹: 점수 순. 예전 화면이 깨지지 않도록 level 열도 함께 돌려줌
drop function if exists public.leaderboard();
create function public.leaderboard()
returns table(nickname text, points int, level int, cleared int)
language sql stable security definer set search_path = public as $$
  select p.nickname,
         coalesce(max(s.score) filter (where s.ep = 'pt'),
                  coalesce(max(s.score) filter (where s.ep = 'lv'), 0) * 500)::int as points,
         least(99, greatest(1, coalesce(max(s.score) filter (where s.ep = 'lv'), 1)))::int as level,
         count(distinct s.ep) filter (where s.ep ~ '^[rcs][0-9]+$' and s.score >= 95)::int as cleared
  from public.profiles p
  left join public.scores s on s.user_id = p.user_id
  group by p.user_id, p.nickname, p.created_at
  order by points desc, cleared desc, p.created_at asc
  limit 10
$$;
grant execute on function public.leaderboard() to anon, authenticated;
