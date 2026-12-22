-- TT Mobile Manager V9.4 - nâng cấp máy chủ. Chạy MỘT LẦN trong Supabase > SQL Editor, SAU các file setup-v9.sql, upgrade-v92.sql, upgrade-v93.sql.
-- An toàn khi chạy lại. Không xóa hoặc sửa dữ liệu hiện có.
-- Thêm: quyền chi tiết cho nhân viên, kho "secrets" (mật khẩu thiết bị đã mã hóa), kho "audit" (nhật ký chỉ ghi thêm).
begin;

alter table public.members add column if not exists perms jsonb not null default '{}'::jsonb;

create or replace function public.can_view_secret() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from members where user_id=auth.uid() and (role='owner' or coalesce((perms->>'secret_view')::boolean,false)))
$$;
revoke all on function public.can_view_secret() from public,anon;
grant execute on function public.can_view_secret() to authenticated;

-- Chủ cửa hàng xem danh sách và phân quyền nhân viên
create or replace function public.tt_members() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin
  if not public.is_owner() then raise exception 'Owner required'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('user_id',user_id,'name',name,'role',role,'perms',perms)) from members where shop_id=public.my_shop()),'[]'::jsonb);
end $$;
revoke all on function public.tt_members() from public,anon;
grant execute on function public.tt_members() to authenticated;

create or replace function public.tt_set_perms(p_user uuid,p_perms jsonb) returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_owner() then raise exception 'Owner required'; end if;
  if jsonb_typeof(p_perms)<>'object' then raise exception 'Invalid permissions'; end if;
  update members set perms=p_perms where user_id=p_user and shop_id=public.my_shop() and role<>'owner';
end $$;
revoke all on function public.tt_set_perms(uuid,jsonb) from public,anon;
grant execute on function public.tt_set_perms(uuid,jsonb) to authenticated;

-- Quy tắc đọc: nhật ký chỉ chủ xem; mật khẩu thiết bị chỉ người có quyền xem (bản ghi __meta chứa khóa công khai thì mọi nhân viên đọc được để GHI)
drop policy if exists r_sel on public.records;
create policy r_sel on public.records for select using (
  shop_id=public.my_shop() and (
    store not in ('days','purchases','audit','secrets')
    or (store in ('days','purchases','audit') and public.is_owner())
    or (store='secrets' and (id='__meta' or public.can_view_secret()))
  ));

-- Ghi dữ liệu vẫn chỉ qua tt_commit; bản dưới đây thêm 2 kho mới và 2 quy tắc (audit chỉ ghi thêm, __meta chỉ chủ ghi)
create or replace function public.tt_commit(batch_id uuid, rows jsonb) returns void language plpgsql security definer set search_path=public as $$
declare sh uuid; who text; own boolean; r jsonb; p text; balance numeric; change numeric; olddata jsonb; d jsonb; k text;
begin
 select shop_id,name,role='owner' into sh,who,own from members where user_id=auth.uid() limit 1;
 if sh is null then raise exception 'No shop membership'; end if;
 perform pg_advisory_xact_lock(hashtextextended(sh::text,0));
 if exists(select 1 from tt_batches where shop_id=sh and id=batch_id) then return; end if;
 if jsonb_typeof(rows)<>'array' or jsonb_array_length(rows)=0 then raise exception 'Invalid batch'; end if;
 for r in select value from jsonb_array_elements(rows) loop
 k:=r->>'store'; d:=r->'data';
 if k not in ('products','purchases','sales','ledger','journal','repairs','days','devices','secrets','audit') or r->>'id' is distinct from d->>'id' then raise exception 'Invalid record'; end if;
 if not own and k in ('days','purchases') then raise exception 'Owner required'; end if;
 if k='audit' and exists(select 1 from records where shop_id=sh and store='audit' and id=r->>'id') then raise exception 'Audit log is append-only'; end if;
 if k='secrets' and r->>'id'='__meta' and not own then raise exception 'Owner required'; end if;
 if k in ('repairs','sales','days','journal','products','purchases') then
 select data into olddata from records where shop_id=sh and store=k and id=r->>'id';
 if not (r ? 'base') or (olddata->>'_u') is distinct from (r->>'base') then raise exception 'Version conflict: % %',k,r->>'id'; end if;
 end if;
 if k='sales' and exists(select 1 from records where shop_id=sh and store=k and id=r->>'id') and exists(select 1 from jsonb_array_elements(rows) x where x->>'store'='ledger' and x->'data'->>'type'='Bán hàng') then raise exception 'Duplicate sale'; end if;
 if k='ledger' and exists(select 1 from records where shop_id=sh and store=k and id=r->>'id') then raise exception 'Duplicate ledger'; end if;
 if k='ledger' and not own and (d->>'delta')::numeric>0 and d->>'type' not in ('Hoàn hàng','Khôi phục hàng lỗi') then raise exception 'Owner required for stock intake'; end if;
 end loop;
 for p,change in select value->'data'->>'pid',sum((value->'data'->>'delta')::numeric) from jsonb_array_elements(rows) where value->>'store'='ledger' group by 1 loop
 select coalesce(sum((data->>'delta')::numeric),0) into balance from records where shop_id=sh and store='ledger' and data->>'pid'=p;
 if balance+change<0 then raise exception 'Stock conflict: % (available %, change %)',p,balance,change; end if;
 end loop;
 for r in select value from jsonb_array_elements(rows) loop
 k:=r->>'store'; d:=r->'data';
 
 d:=jsonb_set(d,'{account_actor}',to_jsonb(auth.uid()::text));
 insert into records(shop_id,store,id,data,updated) values(sh,k,r->>'id',d,(extract(epoch from clock_timestamp())*1000)::bigint)
 on conflict(shop_id,store,id) do update set data=excluded.data,updated=greatest(records.updated+1,excluded.updated);
 end loop;
 insert into tt_batches values(sh,batch_id,auth.uid());
end $$;
revoke all on function public.tt_commit(uuid,jsonb) from public;
grant execute on function public.tt_commit(uuid,jsonb) to authenticated;
commit;
