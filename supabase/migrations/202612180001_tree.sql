create schema winter;
revoke all on schema winter from public,anon,authenticated;
create table winter.trees(
 id uuid primary key default gen_random_uuid(),owner_id uuid unique not null,
 public_id text unique default replace(gen_random_uuid()::text,'-',''),
 display_name text not null check(length(trim(display_name)) between 1 and 40),
 scene_config jsonb not null default '{}', originals jsonb not null default '{}',
 unlock_at timestamptz not null default '2026-12-25T05:00:00Z',
 created_at timestamptz default now(),updated_at timestamptz default now());
create table winter.tree_recovery(tree_id uuid primary key references winter.trees on delete cascade, digest bytea unique not null,updated_at timestamptz default now());
create table winter.attempts(uid uuid primary key,n int,started timestamptz);
create table winter.gifts(id uuid primary key,tree_id uuid references winter.trees on delete cascade,design jsonb not null,created_at timestamptz default now(),opened_at timestamptz);
create index on winter.gifts(tree_id,created_at);
create table winter.gift_messages(gift_id uuid primary key references winter.gifts on delete cascade,message text not null check(length(trim(message)) between 1 and 1000));
alter table winter.trees enable row level security;
alter table winter.tree_recovery enable row level security;
alter table winter.gifts enable row level security;
alter table winter.attempts enable row level security;
alter table winter.gift_messages enable row level security;

create function public.christmas(op text,p jsonb default '{}') returns jsonb language plpgsql security definer set search_path=pg_catalog,winter as $$
declare u uuid:=auth.uid(); t trees; k text; g uuid; ntries int; d jsonb:=p->'design';
begin
 if op not in ('visit','send') and u is null then raise exception 'Sesión necesaria'; end if;
 if op='recover' then
 insert into attempts values(u,1,now()) on conflict(uid) do update set
 n=case when attempts.started<now()-interval '15 minutes' then 1 else attempts.n+1 end,
 started=case when attempts.started<now()-interval '15 minutes' then now() else attempts.started end returning n into ntries;
 if ntries>5 then return '{"error":"Espera 15 minutos"}';end if;
 update trees set owner_id=u where id=(select tree_id from tree_recovery where digest=sha256(convert_to(p->>'key','UTF8')) for update) returning * into t;
 if not found then return '{"error":"Clave incorrecta"}'; end if;
 elsif op='create' then
 insert into trees(owner_id,display_name) values(u,p->>'name') returning * into t;
 elsif op in ('visit','send') then
 select * into t from trees where public_id=p->>'id';
 else
 select * into t from trees where owner_id=u for update;
 end if;
 if t.id is null then
 if op='mine' then return null;end if;
 raise exception 'Árbol no disponible';
 end if;
 if op in ('create','recover','rotate') then
 k:=upper(replace(gen_random_uuid()::text,'-','')||left(gen_random_uuid()::text,4));
 k:=left(k,36);
 insert into tree_recovery values(t.id,sha256(convert_to(k,'UTF8')),now()) on conflict(tree_id) do update set digest=excluded.digest,updated_at=now();
 elsif op='save' then
 if jsonb_typeof(p->'scene') is distinct from 'object' or jsonb_typeof(p->'originals') is distinct from 'object' or length(p::text)>60000
 or exists(select from jsonb_each(p->'scene') as s(part,v) where
 part !~ '^(bg|wall|floor|tree|lights|rug|o([0-9]|1[0-7])|g[0-3])$'
 or jsonb_typeof(v)<>'object'
 or v-array['color','ribbon','pattern','model','img','blink']<>'{}'::jsonb
 or coalesce(v->>'color','#000000')!~'^#[a-fA-F0-9]{6}$'
 or coalesce(v->>'ribbon','#000000')!~'^#[a-fA-F0-9]{6}$'
 or coalesce(v->>'model','0')!~'^[0-5]$'
 or coalesce(v->>'pattern','0')!~'^[0-2]$'
 or (v?'img' and coalesce(v->>'img','')!~'^[a-f0-9-]{36}\.jpg$'))
 then raise exception 'Escena inválida';end if;
 update trees set scene_config=p->'scene',originals=p->'originals',updated_at=now() where id=t.id;
 return 'true';
 elsif op='send' then
 if jsonb_typeof(d) is distinct from 'object' or jsonb_typeof(d->'color') is distinct from 'string' or jsonb_typeof(d->'ribbon') is distinct from 'string' or length(d::text)>600 or d-array['color','ribbon','pattern','img']<>'{}'::jsonb
 or coalesce(d->>'color','')!~'^#[a-fA-F0-9]{6}$' or coalesce(d->>'ribbon','')!~'^#[a-fA-F0-9]{6}$'
 or coalesce(d->>'pattern','')!~'^[012]$' or (d?'img' and coalesce(d->>'img','')!~'^[a-f0-9-]{36}\.jpg$')
 then raise exception 'Diseño inválido';end if;
 g:=(p->>'gid')::uuid;
 insert into gifts(id,tree_id,design) values(g,t.id,d) on conflict do nothing;
 if found then insert into gift_messages values(g,p->>'message');end if;
 return 'true';
 elsif op='open' then
 update gifts set opened_at=coalesce(opened_at,now()) where id=(p->>'gid')::uuid and tree_id=t.id and now()>=t.unlock_at returning id into g;
 if g is null then raise exception 'Regalo bloqueado';end if;
 return (select to_jsonb(message) from gift_messages where gift_id=g);
 elsif op not in ('mine','visit') then raise exception 'Operación inválida';
 end if;
 return jsonb_build_object('name',t.display_name,'id',t.public_id,'scene',t.scene_config,
 'unlock',t.unlock_at,'server',now(),'gifts',coalesce((select jsonb_agg(jsonb_build_object('id',id,'design',design,'opened',opened_at is not null) order by created_at) from gifts where tree_id=t.id),'[]')) ||
 case when op='visit' then '{}'::jsonb else jsonb_build_object('originals',t.originals,'key',k) end;
end $$;
revoke all on function public.christmas(text,jsonb) from public;
grant execute on function public.christmas(text,jsonb) to authenticated,anon;

-- Storage
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select b,b,b!='originals',5242880,array['image/jpeg'] from unnest(array['originals','scenes','wraps']) b;
create function public.owns_tree(pid text) returns boolean language sql security definer stable set search_path=pg_catalog,winter as $$
select exists(select from trees where owner_id=auth.uid() and public_id=pid) $$;
create policy read_original on storage.objects for select to authenticated using(bucket_id='originals' and public.owns_tree(split_part(name,'/',1)));
create policy remove_texture on storage.objects for delete to authenticated using(bucket_id in ('originals','scenes') and public.owns_tree(split_part(name,'/',1)));
create policy list_own on storage.objects for select to authenticated using(bucket_id='scenes' and public.owns_tree(split_part(name,'/',1)));
