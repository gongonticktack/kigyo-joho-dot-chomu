-- 企業情報どっとちょむ — Supabase (job_post) テーブル
create table if not exists public.company_research_companies (
  slug text primary key,
  name text not null, name_en text,
  industry text, industry_en text,
  hq text, founded text, employees text, capital text, representative text, listing text,
  business text, business_en text,
  financials text, financials_en text,
  avg_salary text, overtime text, paid_leave text,
  hiring text, hiring_en text,
  tech_stack text, tech_stack_en text,
  interview_memo text, interview_memo_en text,
  url_corporate text, url_recruit text, url_ir text, url_press text,
  sources jsonb default '[]'::jsonb,
  updated_at timestamptz default now()
);
create table if not exists public.company_research_press (
  id bigint generated always as identity primary key,
  company_slug text references public.company_research_companies(slug) on delete cascade,
  title text not null, title_en text, date date, url text not null,
  unique(company_slug, url)
);
create table if not exists public.company_research_jobs (
  id bigint generated always as identity primary key,
  company_slug text references public.company_research_companies(slug) on delete cascade,
  title text not null, title_en text, location text, salary text, url text not null,
  unique(company_slug, url)
);
alter table public.company_research_companies enable row level security;
alter table public.company_research_press enable row level security;
alter table public.company_research_jobs enable row level security;
drop policy if exists "public read" on public.company_research_companies;
drop policy if exists "public read" on public.company_research_press;
drop policy if exists "public read" on public.company_research_jobs;
drop policy if exists "public write" on public.company_research_companies;
create policy "public read" on public.company_research_companies for select using (true);
create policy "public read" on public.company_research_press for select using (true);
create policy "public read" on public.company_research_jobs for select using (true);
create policy "public write" on public.company_research_companies for insert with check (true);
create policy "public update" on public.company_research_companies for update using (true) with check (true);

-- 2026-12-25 プレスリリース要約カラム
alter table public.company_research_press add column if not exists summary text;
alter table public.company_research_press add column if not exists summary_en text;
alter table public.company_research_press add column if not exists outlook text;
alter table public.company_research_press add column if not exists outlook_en text;
alter table public.company_research_press add column if not exists unique_approach text;
alter table public.company_research_press add column if not exists unique_approach_en text;
drop policy if exists "public update" on public.company_research_press;
create policy "public update" on public.company_research_press for update using (true) with check (true);

-- 2026-12-25 求人必要条件カラム（未実行。現状は viz.js の JOB_REQ で表示）
alter table public.company_research_jobs add column if not exists requirements text;
alter table public.company_research_jobs add column if not exists requirements_en text;
