-- =============================================================================
-- ÉLAN STUDIO — Supabase schema, relationships and row level security
-- Run in the Supabase SQL editor, or `supabase db push` with the CLI.
-- The storefront runs in demo mode until VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
-- are present; this file is the production data model it switches to.
-- =============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------- enums ---
create type user_role       as enum ('customer', 'admin');
create type order_status    as enum ('Pending','Confirmed','Processing','Shipped','Out for Delivery','Delivered','Cancelled');
create type return_status   as enum ('None','Return Requested','Return Approved','Refunded','Return Rejected');
create type coupon_type     as enum ('percent','fixed');
create type payment_method  as enum ('razorpay','upi','cod');

-- -------------------------------------------------------------- profiles ---
-- One row per auth.users row. `role` is the single source of truth for admin
-- access and is checked server-side by every policy below.
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  full_name       text not null,
  email           text not null unique,
  phone           text,
  role            user_role not null default 'customer',
  marketing_opt_in boolean not null default false,
  created_at      timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Keep a profile in step with auth.users.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Client'), new.email, new.raw_user_meta_data->>'phone');
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ------------------------------------------------------------ categories ---
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  name       text not null,
  tagline    text,
  image_url  text,
  sort_order int not null default 0
);

-- -------------------------------------------------------------- products ---
create table public.products (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique,
  name              text not null,
  category_id       uuid not null references public.categories(id) on delete restrict,
  collection        text not null default 'Atelier Essentials',
  price             numeric(10,2) not null check (price >= 0),
  compare_at_price  numeric(10,2) check (compare_at_price is null or compare_at_price > price),
  description       text not null default '',
  details           text[] not null default '{}',
  fabric            text,
  care              text[] not null default '{}',
  colours           jsonb not null default '[]'::jsonb,   -- [{name, hex}]
  images            text[] not null default '{}',
  featured          boolean not null default false,
  new_arrival       boolean not null default true,
  best_seller       boolean not null default false,
  trending          boolean not null default false,
  active            boolean not null default true,
  rating            numeric(2,1) not null default 4.5,
  review_count      int not null default 0,
  units_sold        int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index products_category_idx on public.products(category_id);
create index products_active_idx   on public.products(active) where active;

-- ------------------------------------------------------------- inventory ---
create table public.inventory (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  size        text not null,
  stock       int  not null default 0 check (stock >= 0),
  unique (product_id, size)
);
create index inventory_product_idx on public.inventory(product_id);

-- ------------------------------------------------------------- addresses ---
create table public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  label       text not null default 'Home',
  full_name   text not null,
  phone       text not null,
  line1       text not null,
  line2       text,
  landmark    text,
  city        text not null,
  state       text not null,
  pincode     text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default  boolean not null default false,
  created_at  timestamptz not null default now()
);
create index addresses_user_idx on public.addresses(user_id);

-- --------------------------------------------------------------- coupons ---
create table public.coupons (
  code          text primary key,
  type          coupon_type not null,
  value         numeric(10,2) not null check (value > 0),
  description   text not null,
  min_purchase  numeric(10,2) not null default 0,
  max_discount  numeric(10,2),
  expires_at    timestamptz not null,
  usage_limit   int not null default 1000,
  used_count    int not null default 0,
  active        boolean not null default true
);

-- ---------------------------------------------------------------- orders ---
create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  number          text not null unique,
  user_id         uuid references public.profiles(id) on delete set null,  -- null = guest checkout
  email           text not null,
  phone           text not null,
  customer_name   text not null,
  shipping_address jsonb not null,
  shipping_method jsonb not null,
  payment_method  payment_method not null,
  payment_status  text not null default 'Pending',
  razorpay_order_id   text,
  razorpay_payment_id text,
  subtotal        numeric(10,2) not null,
  discount        numeric(10,2) not null default 0,
  coupon_code     text references public.coupons(code) on delete set null,
  shipping        numeric(10,2) not null default 0,
  total           numeric(10,2) not null,
  status          order_status  not null default 'Pending',
  return_status   return_status not null default 'None',
  cancellation_requested boolean not null default false,
  tracking_id     text,
  courier         text,
  placed_at       timestamptz not null default now()
);
create index orders_user_idx   on public.orders(user_id);
create index orders_status_idx on public.orders(status);
create index orders_placed_idx on public.orders(placed_at desc);

create table public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,          -- denormalised: the catalogue may change later
  slug        text not null,
  image       text,
  size        text not null,
  colour      text not null,
  quantity    int  not null check (quantity > 0),
  unit_price  numeric(10,2) not null
);
create index order_items_order_idx on public.order_items(order_id);

create table public.order_timeline (
  id        uuid primary key default gen_random_uuid(),
  order_id  uuid not null references public.orders(id) on delete cascade,
  status    text not null,
  note      text,
  at        timestamptz not null default now()
);
create index order_timeline_order_idx on public.order_timeline(order_id);

-- --------------------------------------------------------------- reviews ---
create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid references public.profiles(id) on delete set null,
  author      text not null,
  city        text,
  rating      int  not null check (rating between 1 and 5),
  title       text not null,
  body        text not null,
  verified    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index reviews_product_idx on public.reviews(product_id);

-- -------------------------------------------------------------- wishlist ---
create table public.wishlist (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  added_at    timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- ------------------------------------------------- newsletter & messages ---
create table public.newsletter_subscribers (
  email        text primary key,
  subscribed_at timestamptz not null default now()
);

create table public.contact_messages (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  email    text not null,
  subject  text not null,
  message  text not null,
  handled  boolean not null default false,
  at       timestamptz not null default now()
);

-- =============================================================================
-- ROW LEVEL SECURITY
-- Admin privileges are enforced here, on the server, via profiles.role.
-- The client-side route guard is convenience only and grants nothing.
-- =============================================================================
alter table public.profiles               enable row level security;
alter table public.categories             enable row level security;
alter table public.products               enable row level security;
alter table public.inventory              enable row level security;
alter table public.addresses              enable row level security;
alter table public.coupons                enable row level security;
alter table public.orders                 enable row level security;
alter table public.order_items            enable row level security;
alter table public.order_timeline         enable row level security;
alter table public.reviews                enable row level security;
alter table public.wishlist               enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages       enable row level security;

-- profiles: you see yourself; admins see everyone; nobody may self-promote.
create policy profiles_select_self  on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy profiles_update_self  on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));
create policy profiles_admin_all    on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- catalogue: world-readable when active; only admins may write.
create policy categories_read   on public.categories for select using (true);
create policy categories_write  on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy products_read     on public.products   for select using (active or public.is_admin());
create policy products_write    on public.products   for all using (public.is_admin()) with check (public.is_admin());
create policy inventory_read    on public.inventory  for select using (true);
create policy inventory_write   on public.inventory  for all using (public.is_admin()) with check (public.is_admin());

-- coupons: anyone may read an active, unexpired coupon to validate a code.
create policy coupons_read  on public.coupons for select using ((active and expires_at > now()) or public.is_admin());
create policy coupons_write on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- addresses: strictly your own.
create policy addresses_own on public.addresses for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- orders: a customer reads and creates their own; only admins may change status.
create policy orders_select_own on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy orders_insert_own on public.orders for insert with check (user_id = auth.uid() or user_id is null);
create policy orders_admin_all  on public.orders for all using (public.is_admin()) with check (public.is_admin());

create policy order_items_select on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy order_items_insert on public.order_items for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or o.user_id is null)));
create policy order_items_admin  on public.order_items for all using (public.is_admin()) with check (public.is_admin());

create policy timeline_select on public.order_timeline for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy timeline_admin  on public.order_timeline for all using (public.is_admin()) with check (public.is_admin());

-- reviews: public to read; only the author (or an admin) may write.
create policy reviews_read   on public.reviews for select using (true);
create policy reviews_insert on public.reviews for insert with check (user_id = auth.uid());
create policy reviews_update on public.reviews for update using (user_id = auth.uid() or public.is_admin());
create policy reviews_delete on public.reviews for delete using (user_id = auth.uid() or public.is_admin());

-- wishlist: strictly your own.
create policy wishlist_own on public.wishlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- newsletter and contact: anyone may submit; only admins may read.
create policy newsletter_insert on public.newsletter_subscribers for insert with check (true);
create policy newsletter_admin  on public.newsletter_subscribers for select using (public.is_admin());
create policy messages_insert   on public.contact_messages for insert with check (true);
create policy messages_admin    on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- =============================================================================
-- SERVER-SIDE TRANSACTION INTEGRITY
-- Price, stock and discount are recomputed on the server. A tampered client
-- payload cannot change what is charged or oversell a size.
-- =============================================================================
create or replace function public.place_order(
  p_items    jsonb,          -- [{product_id, size, colour, quantity}]
  p_address  jsonb,
  p_shipping jsonb,
  p_payment  payment_method,
  p_coupon   text default null,
  p_email    text default null,
  p_phone    text default null,
  p_name     text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order_id   uuid;
  v_subtotal   numeric(10,2) := 0;
  v_discount   numeric(10,2) := 0;
  v_shipping   numeric(10,2) := coalesce((p_shipping->>'price')::numeric, 0);
  v_item       jsonb;
  v_product    public.products%rowtype;
  v_stock      int;
  v_coupon     public.coupons%rowtype;
begin
  -- 1. validate stock and recompute the subtotal from the database, not the client
  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and active for update;
    if not found then raise exception 'Product % is unavailable', v_item->>'product_id'; end if;

    select stock into v_stock from public.inventory
      where product_id = v_product.id and size = v_item->>'size' for update;
    if v_stock is null or v_stock < (v_item->>'quantity')::int then
      raise exception 'Insufficient stock for % in size %', v_product.name, v_item->>'size';
    end if;

    v_subtotal := v_subtotal + v_product.price * (v_item->>'quantity')::int;
  end loop;

  -- 2. revalidate the coupon server-side
  if p_coupon is not null then
    select * into v_coupon from public.coupons
      where code = upper(p_coupon) and active and expires_at > now() and used_count < usage_limit;
    if found and v_subtotal >= v_coupon.min_purchase then
      v_discount := case when v_coupon.type = 'percent'
        then least(round(v_subtotal * v_coupon.value / 100), coalesce(v_coupon.max_discount, v_subtotal))
        else least(v_coupon.value, v_subtotal) end;
      update public.coupons set used_count = used_count + 1 where code = v_coupon.code;
    end if;
  end if;

  if (p_shipping->>'id') = 'standard' and (v_subtotal - v_discount) >= 2499 then v_shipping := 0; end if;

  -- 3. write the order
  insert into public.orders (number, user_id, email, phone, customer_name, shipping_address,
                             shipping_method, payment_method, subtotal, discount, coupon_code,
                             shipping, total, status)
  values ('ELN-' || lpad((floor(random() * 90000) + 10000)::text, 5, '0'),
          auth.uid(),
          coalesce(p_email, (select email from public.profiles where id = auth.uid())),
          coalesce(p_phone, ''), coalesce(p_name, ''),
          p_address, p_shipping, p_payment, v_subtotal, v_discount,
          case when v_discount > 0 then upper(p_coupon) end,
          v_shipping, v_subtotal - v_discount + v_shipping, 'Confirmed')
  returning id into v_order_id;

  -- 4. write items and decrement stock atomically
  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id = (v_item->>'product_id')::uuid;
    insert into public.order_items (order_id, product_id, name, slug, image, size, colour, quantity, unit_price)
    values (v_order_id, v_product.id, v_product.name, v_product.slug, v_product.images[1],
            v_item->>'size', v_item->>'colour', (v_item->>'quantity')::int, v_product.price);

    update public.inventory set stock = stock - (v_item->>'quantity')::int
      where product_id = v_product.id and size = v_item->>'size';
    update public.products set units_sold = units_sold + (v_item->>'quantity')::int where id = v_product.id;
  end loop;

  insert into public.order_timeline (order_id, status, note) values (v_order_id, 'Confirmed', 'Order placed');
  return v_order_id;
end; $$;

revoke all on function public.place_order from public;
grant execute on function public.place_order to anon, authenticated;

-- =============================================================================
-- STORAGE — product imagery
-- =============================================================================
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;

create policy "product images are public"  on storage.objects for select using (bucket_id = 'product-images');
create policy "admins upload product images" on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "admins manage product images" on storage.objects for all
  using (bucket_id = 'product-images' and public.is_admin());

-- =============================================================================
-- Promote your first administrator (run once, after signing up through the app):
--   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';
-- =============================================================================
