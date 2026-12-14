-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run 하세요. (여러 번 실행해도 안전합니다)

-- 1) 닉네임 테이블
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (nickname ~ '^[가-힣A-Za-z0-9_]{2,12}$'),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_nickname_lower on public.profiles (lower(nickname));
alter table public.profiles enable row level security;
-- 로그인한 회원이 자기 닉네임을 읽고 쓸 수 있도록 테이블 권한 부여 (없으면 'permission denied for table profiles')
grant select, insert, update on public.profiles to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 2) 해금 달성도 랭킹 (닉네임과 달성 화 수만 공개. 95점 이상 = 해금 조건 달성)
create or replace function public.leaderboard()
returns table(nickname text, cleared int)
language sql stable security definer set search_path = public as $$
  select p.nickname, count(distinct s.ep) filter (where s.score >= 95)::int as cleared
  from public.profiles p
  left join public.scores s on s.user_id = p.user_id
  group by p.user_id, p.nickname, p.created_at
  order by cleared desc, coalesce(sum(s.score), 0) desc, p.created_at asc
  limit 10
$$;
grant execute on function public.leaderboard() to anon, authenticated;

-- 닉네임 중복 확인 (입력하는 동안 바로 알려 주기 위함. 내 현재 닉네임은 중복으로 보지 않음)
create or replace function public.nickname_taken(n text)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.profiles
                where lower(nickname) = lower(n)
                  and user_id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid))
$$;
grant execute on function public.nickname_taken(text) to authenticated;

-- 3) API가 새 테이블/함수를 바로 인식하도록 캐시 갱신
notify pgrst, 'reload schema';
