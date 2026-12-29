-- The Super Admin decides how many new AI car pictures may be made in a day, because every new picture costs money. 0 stops new pictures.
create table public.studio_settings (
  id smallint primary key default 1 check (id = 1),
  daily_limit int not null default 15 check (daily_limit between 0 and 500),
  visitor_limit int not null default 12 check (visitor_limit between 1 and 100),
  updated_at timestamptz not null default now()
);
insert into public.studio_settings (id) values (1);
alter table public.studio_settings enable row level security;
revoke all on public.studio_settings from anon, authenticated;
grant select, update (daily_limit, visitor_limit) on public.studio_settings to authenticated;
grant all on public.studio_settings to service_role;
create policy "super admin reads picture limit" on public.studio_settings for select to authenticated using ((select app.is_super_admin()));
create policy "super admin edits picture limit" on public.studio_settings for update to authenticated using ((select app.is_super_admin())) with check ((select app.is_super_admin()));
create trigger touch before update on public.studio_settings for each row execute function app.touch();
create trigger log_change after update on public.studio_settings for each row execute function app.log_change('AI car picture limit', 'daily_limit');

notify pgrst, 'reload schema';
