-- 会员积分：只由数据库发放。付款确认后加分，取消时扣回；会员只能看、不能改。
-- 规则：每 RM1 = 1 积分（按订单总额，含运费，舍去小数）。
begin;

-- 记录每张订单已经发了多少，避免重复发、方便扣回
alter table public.orders
  add column if not exists points_awarded integer not null default 0,
  add column if not exists spend_credited numeric not null default 0;

create or replace function public.sync_order_points() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  -- 服务器、管理员、SQL 编辑器算可信；普通会员/访客直接写订单不能影响积分
  trusted boolean := coalesce(auth.role(), '') not in ('anon', 'authenticated') or coalesce(public.is_admin(), false);
  old_user uuid; old_points integer := 0; old_spend numeric := 0;
  new_user uuid; new_points integer := 0; new_spend numeric := 0;
begin
  if tg_op <> 'INSERT' then
    old_user := old.user_id; old_points := old.points_awarded; old_spend := old.spend_credited;
  end if;

  if not trusted then
    if tg_op = 'DELETE' then return old; end if;
    new.points_awarded := old_points;
    new.spend_credited := old_spend;
    return new;
  end if;

  if tg_op <> 'DELETE' then
    new_user := new.user_id;
    if new_user is not null and new.status in ('paid', 'processing', 'shipped', 'delivered', 'completed') then
      new_spend := greatest(0, coalesce((new.totals->>'total')::numeric, 0));
      new_points := floor(new_spend);
    end if;
    new.points_awarded := new_points;
    new.spend_credited := new_spend;
  end if;

  -- 订单换了会员或被删除：从原会员扣回
  if old_user is not null and old_user is distinct from new_user then
    update public.profiles
       set points = greatest(0, coalesce(points, 0) - old_points),
           total_spent = greatest(0, coalesce(total_spent, 0) - old_spend)
     where id = old_user;
    old_points := 0; old_spend := 0;
  end if;

  -- 只处理差额，改运单号之类的更新不会动积分
  if new_user is not null and (new_points <> old_points or new_spend <> old_spend) then
    update public.profiles
       set points = greatest(0, coalesce(points, 0) + new_points - old_points),
           total_spent = greatest(0, coalesce(total_spent, 0) + new_spend - old_spend)
     where id = new_user;
    if not found then
      insert into public.profiles (id, points, total_spent, tier)
      values (new_user, new_points, new_spend, 'Classic');
    end if;
  end if;

  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists trigger_sync_order_points on public.orders;
create trigger trigger_sync_order_points
  before insert or update or delete on public.orders
  for each row execute function public.sync_order_points();

-- 会员不能自己改积分 / 累计消费 / 等级（管理员后台照常可改）
create or replace function public.protect_member_points() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated') and not coalesce(public.is_admin(), false) then
    if tg_op = 'INSERT' then
      new.points := 0; new.total_spent := 0; new.tier := 'Classic';
    else
      new.points := old.points; new.total_spent := old.total_spent; new.tier := old.tier;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trigger_protect_member_points on public.profiles;
create trigger trigger_protect_member_points
  before insert or update on public.profiles
  for each row execute function public.protect_member_points();

-- 会员不能直接塞一张“已付款”的订单进来
drop policy if exists "Users insert own orders" on public.orders;
create policy "Users insert own orders" on public.orders
  for insert with check (auth.uid() = user_id and status in ('pending', 'pending_payment'));

-- 网站订单（刷卡 / DuitNow）下单时已经扣过库存，标记“已付款”时不要再扣一次。
-- 后台手动单仍照旧由这个触发器扣。
drop trigger if exists trigger_deduct_inventory on public.orders;
create trigger trigger_deduct_inventory
  after update on public.orders
  for each row
  when (new.stripe_session_id is null and coalesce(new.payment_method, '') <> 'duitnow')
  execute function public.deduct_inventory_on_paid();

-- 补发：已付款/处理中/已发货/已送达的会员订单（目前 3 张，共 311 分）
update public.orders set status = status
 where user_id is not null and status in ('paid', 'processing', 'shipped', 'delivered', 'completed');

commit;
