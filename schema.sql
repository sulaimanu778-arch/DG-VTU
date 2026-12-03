-- Run in Supabase: SQL Editor > New query
create table profiles(id uuid primary key references auth.users on delete cascade, name text, phone text, role text default 'customer', balance numeric(12,2) not null default 0 check (balance >= 0));
create table plans(id serial primary key, network text, size text, validity text, supplier_code text, supplier_price numeric, selling_price numeric, active boolean default true);
create table transactions(id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id), type text, amount numeric, status text, reference text unique, detail jsonb, created_at timestamptz default now());

alter table profiles enable row level security;
alter table plans enable row level security;
alter table transactions enable row level security;
create policy "own profile" on profiles for select using (auth.uid() = id);
create policy "own transactions" on transactions for select using (auth.uid() = user_id);
create policy "read plans" on plans for select using (true);

create function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into profiles(id,name,phone) values(new.id,new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'phone'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();

create function credit_wallet(p_user uuid, p_amount numeric, p_ref text) returns boolean language plpgsql security definer as $$
begin
  insert into transactions(user_id,type,amount,status,reference) values(p_user,'funding',p_amount,'success',p_ref) on conflict(reference) do nothing;
  if not found then return false; end if;
  update profiles set balance = balance + p_amount where id = p_user;
  return true;
end $$;

create function debit_wallet(p_user uuid, p_amount numeric, p_ref text, p_detail jsonb) returns boolean language plpgsql security definer as $$
begin
  update profiles set balance = balance - p_amount where id = p_user and balance >= p_amount;
  if not found then return false; end if;
  insert into transactions(user_id,type,amount,status,reference,detail) values(p_user,'data',p_amount,'pending',p_ref,p_detail);
  return true;
end $$;

create function finish_order(p_ref text, p_ok boolean) returns void language plpgsql security definer as $$
declare t transactions;
begin
  select * into t from transactions where reference = p_ref and status = 'pending' for update;
  if not found then return; end if;
  if p_ok then update transactions set status = 'success' where id = t.id;
  else update transactions set status = 'refunded' where id = t.id; update profiles set balance = balance + t.amount where id = t.user_id; end if;
end $$;

revoke execute on all functions in schema public from public, anon, authenticated;

-- Sample plans: replace codes and prices with your supplier's real ones
insert into plans(network,size,validity,supplier_code,supplier_price,selling_price) values
('MTN','1GB','1 day','MTN_1GB_1D',250,300),('MTN','2GB','7 days','MTN_2GB_7D',460,520),
('MTN','2GB','30 days','MTN_2GB_30D',470,550),('MTN','5GB','30 days','MTN_5GB_30D',1200,1300),
('Airtel','1GB','7 days','AIR_1GB_7D',250,280),('Glo','3GB','30 days','GLO_3GB_30D',720,800);
