create function public.rename_tree(p_name text) returns text
language plpgsql security definer set search_path=pg_catalog,winter as $$
declare result text;
begin
  if auth.uid() is null then raise exception 'Sesión necesaria'; end if;
  if p_name is null or length(trim(p_name)) not between 1 and 40
    or replace(upper(p_name), '-', '') ~ '^[A-F0-9]{36}$'
    or p_name ~* '^([a-f0-9]{4}-){6,8}[a-f0-9]{0,4}$'
  then raise exception 'Nombre inválido'; end if;
  update trees set display_name=trim(p_name), updated_at=now()
    where owner_id=auth.uid() returning display_name into result;
  if result is null then raise exception 'Árbol no disponible'; end if;
  return result;
end $$;
revoke all on function public.rename_tree(text) from public;
grant execute on function public.rename_tree(text) to authenticated;
