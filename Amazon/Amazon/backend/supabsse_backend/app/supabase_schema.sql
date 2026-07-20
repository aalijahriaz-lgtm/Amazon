-- ==========================================
-- AMAZON CLONE - SUPABASE SCHEMA
-- Run this in the Supabase SQL editor
-- ==========================================

-- Products (public catalog)
create table products (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  price numeric(10,2) not null,
  image text not null,
  description text default '',
  stock int default 100,
  rating numeric(2,1) default 4.5,
  rating_count int default 100
);

alter table products enable row level security;
create policy "Products are viewable by everyone"
  on products for select using (true);

-- Cart items (per user)
create table cart_items (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  product_id bigint references products(id) not null,
  quantity int default 1,
  created_at timestamptz default now()
);

alter table cart_items enable row level security;
create policy "Users manage their own cart"
  on cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Orders
create table orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  total numeric(10,2) not null,
  status text default 'Processing',
  created_at timestamptz default now()
);

alter table orders enable row level security;
create policy "Users view their own orders"
  on orders for select using (auth.uid() = user_id);
create policy "Users create their own orders"
  on orders for insert with check (auth.uid() = user_id);

-- Order items
create table order_items (
  id bigint generated always as identity primary key,
  order_id bigint references orders(id) on delete cascade not null,
  product_id bigint references products(id) not null,
  product_name text not null,
  product_image text not null,
  price numeric(10,2) not null,
  quantity int default 1
);

alter table order_items enable row level security;
create policy "Users view their own order items"
  on order_items for select
  using (order_id in (select id from orders where user_id = auth.uid()));
create policy "Users insert their own order items"
  on order_items for insert
  with check (order_id in (select id from orders where user_id = auth.uid()));

-- Profile extras (phone/address) - extends auth.users
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  phone text default '',
  address text default ''
);

alter table profiles enable row level security;
create policy "Users manage their own profile"
  on profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ==========================================
-- SEED PRODUCTS
-- ==========================================

insert into products (name, category, price, image, description) values
('Wireless Headphones','electronics',89,'https://picsum.photos/seed/amzclone-product1/500/500','Premium wireless headphones with noise cancellation, long battery life, and a comfortable over-ear design.'),
('Gaming Laptop','gaming',999,'https://picsum.photos/seed/amzclone-product2/500/500','High-performance gaming laptop with a fast processor and dedicated graphics card.'),
('Smart Watch','electronics',149,'https://picsum.photos/seed/amzclone-product3/500/500','Fitness-tracking smart watch with heart rate monitor and long battery life.'),
('Bluetooth Speaker','electronics',59,'https://picsum.photos/seed/amzclone-product4/500/500','Portable Bluetooth speaker with rich bass and 12-hour battery life.'),
('Running Shoes','fashion',69,'https://picsum.photos/seed/amzclone-product5/500/500','Lightweight running shoes with breathable mesh and cushioned sole.'),
('LED Monitor','electronics',199,'https://picsum.photos/seed/amzclone-product6/500/500','27-inch LED monitor with crisp resolution and slim bezels.'),
('Office Chair','home',129,'https://picsum.photos/seed/amzclone-product7/500/500','Ergonomic office chair with lumbar support and adjustable height.'),
('iPhone 16','mobiles',1099,'https://picsum.photos/seed/amzclone-product8/500/500','Latest Apple iPhone with an advanced camera system and all-day battery.');
